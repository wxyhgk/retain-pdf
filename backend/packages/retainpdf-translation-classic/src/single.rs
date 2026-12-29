//! 翻一块：选路，一条路走不通换下一条。
use retainpdf_json::{array, object, to_string, Object, Style, Value};
use retainpdf_model_client::payload::result_entry;
use retainpdf_model_client::structured::unwrap_translation_shell;
use retainpdf_model_client::{schemas, ControlContext, Limits, Unit};
use retainpdf_model_wire::extend;
use retainpdf_py::{self as py, prefix, repr, squeeze, str_or_empty, strip, truthy, Py};
use retainpdf_regex::{regex, Flags};
use retainpdf_stage_base::log;
use retainpdf_translation_core::placeholders::{placeholder_sequence, strip_placeholders};
use retainpdf_translation_services::validation::{is_direct_math, must_translate, unit_source_text, Reason, Rejection};
use std::time::Instant;

use crate::ask::{How, Translator};
use crate::canonicalize::{canonicalize, validate, validate_placeholders};
use crate::error::{Deferred, Error, Result};
use crate::judge;
use crate::outcome::{self, attach, protected_source, Ending, Route};
use crate::placeholders::{self, formula_count, has_formulas, restore_terms};
use crate::segments::{translates_by_segment, Split};

/// 手上这一块。
pub struct Single<'a> {
    pub to: &'a Translator<'a>,
    pub item: &'a Value,
    pub cx: &'a ControlContext,
    pub label: &'a str,
    /// 网络断了、译文不合格时先放下，排到最后再来；不然就在这里试到底。
    pub can_defer: bool,
}

impl Translator<'_> {
    /// 翻一块。内容审核没过、回答不完整、请求太长都变成结果，不往上报错。
    pub fn single(&self, item: &Value, cx: &ControlContext, label: &str, can_defer: bool) -> Result<Value> {
        let error = match self.route(item, cx, label, can_defer) {
            Err(Error::Model(error)) => error,
            other => return other,
        };
        if error.is_request_too_long() {
            log!("{label}: single item request still too long, keep origin: {}", error.info.provider_code);
            return Ok(outcome::request_too_long(item, &error)?);
        }
        if let Some(incomplete) = error.incomplete() {
            log!("{label}: model output incomplete, mark item failed: {error}");
            return Ok(outcome::output_incomplete(item, &error.to_string(), incomplete)?);
        }
        if !error.is_content_rejected() {
            return Err(error.into());
        }
        log!("{label}: upstream content moderation rejected this block, keep source text: {error}");
        Ok(outcome::content_rejected(item, &error)?)
    }

    fn route(&self, item: &Value, cx: &ControlContext, label: &str, can_defer: bool) -> Result<Value> {
        let cx = &*cx.for_item(item)?;
        let mut item = placeholders::with_protected_terms(item, &cx.glossary)?;
        let terms = cx.terms_guidance()?;
        if !terms.is_empty() {
            item.set("_scoped_terms_guidance", terms)?;
        }
        let one = Single { to: self, item: &item, cx, label, can_defer };
        if is_direct_math(&item)? {
            return one.direct();
        }
        let is_split = truthy(item.field("_heavy_formula_split_applied")?);
        if !is_split && judge::is_heavy(&item)? {
            log!("{label}: split heavy formula block before formula routing reason=heavy_formula_density");
            if let Some(payload) = one.split_heavy()? {
                let route = Route {
                    path: &["block_level", "heavy_formula_split"],
                    mode: &["plain_text"],
                    reason: "heavy_formula_density",
                    ..Default::default()
                };
                return one.finish(payload, route);
            }
        }
        if translates_by_segment(&item)? {
            if let Some(payload) = one.by_segment()? {
                return Ok(payload);
            }
        }
        if !is_split && cx.retry.with_tags && judge::prefers_tags(&item)? {
            let started = Instant::now();
            match one.tagged_first() {
                // 内容审核没过的，换条路再发也一样被拦
                Err(error) if !error.is_content_rejected() => log!(
                    "{label}: tagged-first path failed after {}, fallback to plain-text path: {}",
                    since(started),
                    error.described()
                ),
                other => return other,
            }
        }
        one.plain_text()
    }
}

pub fn since(started: Instant) -> String {
    format!("{:.2}s", started.elapsed().as_secs_f64())
}

impl Single<'_> {
    pub fn finish(&self, payload: Value, route: Route) -> Result<Value> {
        Ok(attach(restore_terms(payload, self.item)?, self.item, self.cx, route)?)
    }

    pub fn failed(&self, path: &[&str], reason: &str, code: &str) -> Result<Value> {
        Ok(Ending::validation(path, reason, code).failed(self.item)?)
    }

    pub fn transport_failed(&self, path: &[&str], reason: &str) -> Result<Value> {
        Ok(Ending::transport(path, reason, "TRANSPORT_ERROR").failed(self.item)?)
    }

    pub fn how<'a>(&self, label: &'a str, timeout_s: u64) -> How<'a> {
        How { label, timeout_s, attempts: Some(self.cx.retry.http_attempts.max(1)) }
    }

    /// 长文多等一会儿；不能放下再来的，也多等一会儿。
    pub fn timeout(&self) -> Result<u64> {
        let timeouts = &self.cx.timeouts;
        let long = if judge::is_long(self.item)? { timeouts.long_plain_text } else { 0 };
        let tail = if self.can_defer { 0 } else { timeouts.tail };
        Ok(timeouts.plain_text.max(long).max(tail))
    }

    /// 能放下就放下（报 [`Error::Deferred`]），不能就什么都不做。
    pub fn defer(&self, cause: &Error, is_validation: bool) -> Result<()> {
        if !self.can_defer {
            return Ok(());
        }
        let (what, queue) = if is_validation { ("validation", "tail queue") } else { ("transport", "tail retry queue") };
        log!("{}: {what} failure deferred to {queue}: {}", self.label, cause.described());
        let id = self.item.text("item_id")?;
        let message = format!("deferred {what} retry for {id}: {}", cause.described());
        Err(Error::Deferred(Deferred { is_validation, message }))
    }

    // ── 一段纯文本 ──────────────────────────────────────────────────────────

    fn plain_text(&self) -> Result<Value> {
        let (label, attempts) = (self.label, self.cx.retry.plain_text);
        let guidance = self.cx.merged_guidance()?;
        let timeout = self.timeout()?;
        for attempt in 1..=attempts {
            let started = Instant::now();
            log!("{label}: plain-text attempt {attempt}/{attempts} item={}", str_or_empty(&self.item["item_id"]));
            let error = match self.to.plain(self.item, &guidance, self.cx, self.how(&format!("{label} req#{attempt}"), timeout)) {
                Ok(payload) => {
                    let payload = self.finish(payload, Route { path: &["block_level"], mode: &["plain_text"], ..Default::default() })?;
                    log!("{label}: plain-text ok in {}", since(started));
                    return Ok(payload);
                }
                Err(error) => error,
            };
            if !error.is_value() {
                if !error.is_transport() {
                    return Err(error);
                }
                log!("{label}: transport failure after {}, mark failed: {}", since(started), error.described());
                self.defer(&error, false)?;
                return self.transport_failed(&["block_level", "plain_text", "failed"], "transport_timeout_budget_exceeded");
            }
            if !is_plain_rejection(&error) {
                log!(
                    "{label}: plain-text parse failed attempt {attempt}/{attempts} after {}: {}",
                    since(started),
                    error.described()
                );
                if attempt >= attempts {
                    return Err(error);
                }
                self.to.sleep_before_retry(attempt);
                continue;
            }
            log!(
                "{label}: plain-text placeholder failed attempt {attempt}/{attempts} after {}: {}",
                since(started),
                error.described()
            );
            placeholders::log_mismatch(label, self.item, &error)?;
            self.defer(&error, true)?;
            match self.rescue(error, attempt, &guidance, timeout)? {
                Ok(payload) => return Ok(payload),
                Err(error) if attempt >= attempts => {
                    let payload = self.give_up(&error, &guidance)?;
                    if matches!(error.reason(), Some(Reason::UnexpectedPlaceholder { .. } | Reason::PlaceholderInventory { .. })) {
                        placeholders::log_mismatch(label, self.item, &error)?;
                    }
                    return Ok(payload);
                }
                Err(_) => self.to.sleep_before_retry(attempt),
            }
        }
        Err(Error::runtime("Plain-text translation failed without an exception."))
    }

    /// 译文不合格，换几种问法。里层的错是最后那次的，还可以再来一轮。
    fn rescue(&self, error: Error, attempt: u32, guidance: &str, timeout: u64) -> Result<std::result::Result<Value, Error>> {
        let (label, attempts) = (self.label, self.cx.retry.plain_text);
        if let (Some(Reason::Protocol), Some(payload)) = (error.reason(), self.unwrap_shell(&error)) {
            log!("{label}: protocol shell unwrapped successfully");
            return Ok(Ok(payload));
        }
        let mut last = error;
        if has_formulas(self.item)? && self.cx.retry.with_tags {
            log!("{label}: retrying with tagged single-item format for placeholder stability");
            match self.with_aliases("tagged") {
                Ok(payload) => {
                    let route = Route { path: &["block_level", "tagged_placeholder_retry"], mode: &["tagged"], ..Default::default() };
                    return self.finish(payload, route).map(Ok);
                }
                Err(error) if error.is_value() => {
                    log!("{label}: tagged single-item failed attempt {attempt}/{attempts}: {}", error.described());
                    last = error;
                }
                Err(error) if error.is_transport() => {
                    self.defer(&error, false)?;
                    let path = ["block_level", "tagged_placeholder_retry", "failed"];
                    return self.transport_failed(&path, "tagged_transport_failure").map(Ok);
                }
                Err(error) => return Err(error),
            }
        }
        let is_raw_worthy =
            matches!(last.reason(), Some(Reason::Empty | Reason::EnglishResidue | Reason::Math { .. } | Reason::Protocol));
        if attempt >= attempts && is_raw_worthy {
            let started = Instant::now();
            log!("{label}: retrying with raw plain-text single-item fallback");
            match self.to.plain(self.item, guidance, self.cx, self.how(&format!("{label} raw"), timeout)) {
                Ok(payload) => {
                    log!("{label}: raw plain-text single-item ok in {}", since(started));
                    let route = Route { path: &["block_level", "plain_text_raw"], mode: &["plain_text"], ..Default::default() };
                    return self.finish(payload, route).map(Ok);
                }
                Err(error) if error.is_value() => {
                    log!("{label}: raw plain-text single-item failed after {}: {}", since(started), error.described());
                    last = error;
                }
                Err(error) => return Err(error),
            }
        }
        Ok(Err(last))
    }

    /// 还裹着一层 JSON 的译文，剥开看能不能要。
    fn unwrap_shell(&self, error: &Error) -> Option<Value> {
        let Error::Rejected(rejection) = error else { return None };
        let raw = strip(&rejection.translated_text);
        let text = unwrap_translation_shell(raw, &rejection.item_id);
        if text.is_empty() || text == raw {
            return None;
        }
        let route = Route { path: &["block_level", "protocol_shell_unwrap"], mode: &["plain_text"], ..Default::default() };
        self.accept(&text, route).ok()
    }

    /// 抢救出来的译文，和正常的一样查。
    pub fn accept(&self, text: &str, route: Route) -> Result<Value> {
        let payload = canonicalize(self.item, &result_entry("translate", text))?;
        validate(self.item, &payload)?;
        self.finish(payload, route)
    }

    /// 几次都不合格：逐句翻，再不行就记失败或保留原文。
    fn give_up(&self, last: &Error, guidance: &str) -> Result<Value> {
        let (label, item) = (self.label, self.item);
        if matches!(last.reason(), Some(Reason::Empty)) && judge::keeps_when_empty(item)? {
            log!("{label}: degraded to keep_origin for short non-body empty translation");
            let path = &["block_level", "keep_origin"];
            return Ok(Ending::validation(path, "empty_translation_non_body_label", "EMPTY_TRANSLATION").kept(item)?);
        }
        if judge::is_continued(item)? {
            log!("{label}: skip sentence-level fallback for continuation/group unit");
        } else {
            match self.by_sentence(guidance) {
                Ok(payload) => return Ok(payload),
                Err(error) => log!("{label}: sentence-level fallback failed: {}", error.described()),
            }
        }
        let failed = ["block_level", "failed"];
        let kept = ["block_level", "keep_origin"];
        match last.reason() {
            Some(Reason::EnglishResidue) => {
                if let Some(payload) = self.accept_residue(last) {
                    log!("{label}: accepted partially translated output after repeated English-residue validation failure");
                    return Ok(payload);
                }
                log!("{label}: degraded to keep_origin after repeated English-residue validation failure");
                self.failed(&failed, "english_residue_repeated", "ENGLISH_RESIDUE")
            }
            Some(Reason::Protocol) if judge::keeps_on_shell(item)? => {
                log!("{label}: degraded to keep_origin after repeated protocol/json shell output");
                Ok(Ending::validation(&kept, "protocol_shell_repeated", "PROTOCOL_SHELL").kept(item)?)
            }
            Some(Reason::Protocol) => self.failed(&failed, "protocol_shell_repeated", "PROTOCOL_SHELL"),
            Some(Reason::Math { .. }) if !must_translate(item)? => {
                log!("{label}: degraded to keep_origin after repeated inline math delimiter failure");
                Ok(Ending::validation(&kept, "math_delimiter_unbalanced", "MATH_DELIMITER_UNBALANCED").kept(item)?)
            }
            Some(Reason::Empty) if !must_translate(item)? => {
                log!("{label}: degraded to keep_origin after repeated empty translation output");
                Ok(Ending::validation(&kept, "empty_translation_repeated", "EMPTY_TRANSLATION").kept(item)?)
            }
            Some(Reason::Empty) => self.failed(&failed, "empty_translation_repeated", "EMPTY_TRANSLATION"),
            Some(Reason::UnexpectedPlaceholder { .. } | Reason::PlaceholderInventory { .. })
                if has_formulas(item)? && self.cx.retry.keep_origin =>
            {
                log!("{label}: degraded to keep_origin after repeated placeholder instability");
                self.failed(&failed, "placeholder_unstable", "PLACEHOLDER_UNSTABLE")
            }
            _ => Err(last.clone()),
        }
    }

    /// 总有几个英文词去不掉：占位符没坏就收下。
    fn accept_residue(&self, error: &Error) -> Option<Value> {
        let Error::Rejected(rejection) = error else { return None };
        let accept = || -> Result<Option<Value>> {
            let text = strip(&rejection.translated_text);
            if judge::cjk_count(text) < 4 || !(judge::is_continued(self.item)? || has_formulas(self.item)?) {
                return Ok(None);
            }
            let payload = canonicalize(self.item, &result_entry("translate", text))?;
            validate_placeholders(self.item, &payload.text("translated_text")?)?;
            let route = Route {
                path: &["block_level", "english_residue_salvage"],
                mode: &["plain_text"],
                reason: "english_residue_partial_accept",
                ..Default::default()
            };
            self.finish(payload, route).map(Some)
        };
        accept().ok().flatten()
    }

    // ── 一句一句翻 ──────────────────────────────────────────────────────────

    /// 翻不成的句子留原文。连着几句都是网络不通就不再发了。
    pub fn by_sentence(&self, guidance: &str) -> Result<Value> {
        let item = self.item;
        let source = protected_source(item)?;
        let mut sentences = judge::sentences(source)?;
        if sentences.len() <= 1 {
            sentences = judge::chunks(source, 48)?;
        }
        if sentences.len() <= 1 {
            return Err(Rejection::new(item.text("item_id")?, Reason::Empty).into());
        }
        let limit = env_number("RETAIN_SENTENCE_LEVEL_TRANSPORT_FAILURE_LIMIT", 3.0, true).max(1.0);
        let backoff = env_number("RETAIN_SENTENCE_LEVEL_RETRY_BACKOFF_SECONDS", 0.5, false).max(0.0);
        let (mut parts, mut missing, mut broken) = (Vec::new(), Vec::new(), 0.0);
        for (index, sentence) in sentences.iter().enumerate() {
            let translated = if broken >= limit { Ok(String::new()) } else { self.sentence(sentence, index + 1, guidance) };
            match &translated {
                Ok(text) if !text.is_empty() => {
                    parts.push(text.clone());
                    broken = 0.0;
                    continue;
                }
                Err(error) if error.is_transport() => {
                    broken += 1.0;
                    if broken < limit && index + 1 < sentences.len() {
                        self.to.sleep((backoff * broken).min(5.0));
                    }
                }
                _ if broken >= limit => {}
                _ => broken = 0.0,
            }
            parts.push(sentence.clone());
            missing.push(index + 1);
        }
        if missing.len() == sentences.len() {
            let wanted = placeholder_sequence(source)?.into_iter().map(String::from).collect();
            let reason = Reason::PlaceholderInventory { source: wanted, translated: Vec::new() };
            return Err(Rejection::new(item.text("item_id")?, reason).with_texts(source, "").into());
        }
        let mut payload = result_entry("translate", &parts.join(" "));
        payload.set("final_status", "partially_translated")?;
        let mut diagnostics = object! {
            "item_id" => item.find("item_id")?.cloned().unwrap_or("".into()), "page_idx" => item.field("page_idx")?.clone(),
            "route_path" => array!["block_level", "sentence_level"],
            "error_trace" => array![object! { "type" => "validation", "code" => "SENTENCE_FALLBACK" }],
            "fallback_to" => "sentence_level", "degradation_reason" => "validation_failed_sentence_level_fallback",
            "final_status" => "partially_translated", "segment_stats" => segment_stats(sentences.len(), &missing), "latency_ms" => 0,
        };
        if let Some(diagnostics) = diagnostics.as_object_mut() {
            extend(diagnostics, &outcome::formula_diagnostics(item)?);
        }
        payload.set("translation_diagnostics", diagnostics)?;
        // 先查再还原；留了原文的句子里也有占位符。没翻成的那几句已经记成 `partially_translated`，不再当英文残留退掉
        match validate(item, &payload) {
            Err(error) if !missing.is_empty() && judge::cjk_count(&parts.join("")) > 0 && matches!(error.reason(), Some(Reason::EnglishResidue)) => {
                validate_placeholders(item, &payload.text("translated_text")?)?;
            }
            other => other?,
        }
        Ok(restore_terms(payload, item)?)
    }

    fn sentence(&self, sentence: &str, number: usize, guidance: &str) -> Result<String> {
        let item = judge::with_source(self.item, sentence)?;
        let ask = |label: &str| {
            self.to.plain(&item, guidance, self.cx, How { label, timeout_s: self.cx.timeouts.plain_text, attempts: None })
        };
        let label = format!("{} sent#{number}", self.label);
        let payload = match ask(&label) {
            Err(error) if matches!(error.reason(), Some(Reason::Empty | Reason::EnglishResidue)) => ask(&format!("{label} raw"))?,
            other => other?,
        };
        Ok(payload.trimmed("translated_text")?.to_string())
    }

    // ── 公式太多的块先拆小 ──────────────────────────────────────────────────

    /// 拆不开返回 `None`；有一截没翻成，整块算没翻成。
    fn split_heavy(&self) -> Result<Option<Value>> {
        let source = protected_source(self.item)?;
        let mut sentences = judge::sentences(source)?;
        if sentences.len() <= 1 {
            sentences = judge::chunks(source, 40)?;
        }
        let chunks = judge::pack(sentences, |current, next| {
            let chars: usize = current.iter().map(|text| text.chars().count()).sum();
            let mut formulas = formula_count(next)?;
            for text in current {
                formulas += formula_count(text)?;
            }
            Ok(formulas > 8 || chars + next.chars().count() > 900)
        })?;
        if chunks.len() <= 1 {
            return Ok(None);
        }
        let (mut parts, mut missing) = (Vec::new(), Vec::new());
        for (index, chunk) in chunks.iter().enumerate() {
            let mut item = judge::with_source(self.item, chunk)?;
            item.set("_heavy_formula_split_applied", true)?;
            for (key, near) in [("continuation_prev_text", index.checked_sub(1)), ("continuation_next_text", Some(index + 1))] {
                if let Some(text) = near.and_then(|near| chunks.get(near)) {
                    item.set(key, text.as_str())?;
                }
            }
            let label = format!("{} split#{}", self.label, index + 1);
            let text = match self.to.single(&item, self.cx, &label, false) {
                Ok(payload) => payload.trimmed("translated_text")?.to_string(),
                Err(error) if matches!(error.reason(), Some(Reason::Empty)) => String::new(),
                Err(error) => return Err(error),
            };
            if text.is_empty() {
                missing.push(index + 1);
                log!("{label}: formula-heavy chunk failed");
            }
            parts.push(text);
        }
        let mut payload = if missing.is_empty() {
            result_entry("translate", &parts.join(" "))
        } else {
            let path = ["block_level", "heavy_formula_split", "failed"];
            self.failed(&path, "heavy_formula_density_chunk_failed", "CHUNK_TRANSLATION_FAILED")?
        };
        self.add_chunk_stats(&mut payload, &["block_level", "heavy_formula_split"], "heavy_formula_density", "translated", chunks.len(), &missing)?;
        Ok(Some(payload))
    }

    /// 拆开翻的块，记下拆成几截、少了哪几截。没有诊断的先写上。
    pub fn add_chunk_stats(
        &self, payload: &mut Value, path: &[&str], reason: &str, status: &str, expected: usize, missing: &[usize],
    ) -> Result<()> {
        let mut out: Object = match payload.child("translation_diagnostics")?.as_object() {
            Some(out) if !out.is_empty() => out.clone(),
            _ => [
                ("item_id", self.item.find("item_id")?.cloned().unwrap_or("".into())),
                ("page_idx", self.item.field("page_idx")?.clone()),
                ("route_path", path.iter().copied().collect()),
                ("output_mode_path", array!["plain_text"]),
                ("fallback_to", "".into()),
                ("degradation_reason", reason.into()),
                ("final_status", status.into()),
            ]
            .into_iter()
            .collect(),
        };
        out.insert("segment_stats", segment_stats(expected, missing));
        out.insert("degraded_chunk_count", missing.len() as i64);
        extend(&mut out, &outcome::formula_diagnostics(self.item)?);
        payload.set("translation_diagnostics", out)?;
        Ok(())
    }

    // ── 按占位符翻 ──────────────────────────────────────────────────────────

    fn tagged_first(&self) -> Result<Value> {
        let started = Instant::now();
        let path = ["block_level", "tagged_placeholder_first"];
        match self.with_aliases("tagged-first") {
            Ok(payload) => self.finish(payload, Route { path: &path, mode: &["tagged"], ..Default::default() }),
            Err(error) if error.is_transport() => {
                log!("{}: tagged transport failure after {}, mark failed: {}", self.label, since(started), error.described());
                self.defer(&error, false)?;
                self.transport_failed(&[path[0], path[1], "failed"], "tagged_transport_failure")
            }
            Err(error) => Err(error),
        }
    }

    /// 占位符换成模型不容易改坏的写法再问。
    fn with_aliases(&self, name: &str) -> Result<Value> {
        let (label, started) = (self.label, Instant::now());
        log!("{label}: direct tagged single-item path for placeholder stability");
        let item = placeholders::with_protected_terms(self.item, &self.cx.glossary)?;
        let aliases = placeholders::aliases(&item)?;
        let aliased = placeholders::with_aliases(&item, &aliases)?;
        let sequence: Vec<_> = placeholder_sequence(unit_source_text(&aliased)?)?.into_iter().map(String::from).collect();
        let rules = placeholders::stability_rules(&sequence);
        let guidance = [self.cx.merged_guidance()?, rules].into_iter().filter(|part| !part.is_empty()).collect::<Vec<_>>().join("\n\n");
        // 这一问的时限不看能不能放下
        let timeout = Single { can_defer: true, item: &item, ..*self }.timeout()?;
        let payload = self.to.tagged(&aliased, &guidance, self.cx, self.how(&format!("{label} {name}"), timeout))?;
        let payload = canonicalize(&item, &placeholders::restore_aliases(&payload, &aliases)?)?;
        // 先查再还原：还原以后占位符就没了，查必然不过
        validate(&item, &payload)?;
        let payload = restore_terms(payload, &item)?;
        log!("{label}: tagged single-item ok in {}", since(started));
        Ok(payload)
    }

    // ── 公式之间的文字一段一段翻 ────────────────────────────────────────────

    /// 走不通返回 `None`，换整段纯文本。
    fn by_segment(&self) -> Result<Option<Value>> {
        let label = self.label;
        let done = self.segments().and_then(|payload| {
            self.finish(payload, Route { path: &["block_level", "segmented"], mode: &["tagged"], ..Default::default() })
        });
        match done {
            Ok(payload) => Ok(Some(payload)),
            Err(error) if error.is_content_rejected() => Err(error),
            Err(error) if error.is_transport() => {
                log!("{label}: formula route transport failure, mark failed: {}", error.described());
                self.defer(&error, false)?;
                self.transport_failed(&["block_level", "segmented", "failed"], "segmented_transport_failure").map(Some)
            }
            Err(error) => {
                log!("{label}: segmented-formula route failed, fallback to plain-text path: {}", error.described());
                Ok(None)
            }
        }
    }

    fn segments(&self) -> Result<Value> {
        let (label, item) = (self.label, self.item);
        let split = Split::new(unit_source_text(item)?)?;
        let (count, limit) = (split.segments.len(), Limits::default().formula_segments);
        if count > limit {
            return Err(format_error(format!("{}: too many formula segments ({count} > {limit})", item.text("item_id")?)));
        }
        let guidance = self.cx.merged_guidance()?;
        let attempts = self.cx.retry.formula_segments.max(1);
        let mut attempt = 1;
        loop {
            let started = Instant::now();
            log!("{label}: segmented-formula attempt {attempt}/{attempts} segments={count}");
            let done = self.ask_segments(&split, &guidance, &format!("{label} seg#{attempt}")).and_then(|texts| {
                let payload = canonicalize(item, &result_entry("translate", &split.rebuild(&texts)?))?;
                validate(item, &payload).map(|()| payload)
            });
            match done {
                Ok(payload) => {
                    log!("{label}: segmented-formula ok in {}", since(started));
                    return Ok(payload);
                }
                Err(error) if error.is_value() => {
                    log!(
                        "{label}: segmented-formula failed attempt {attempt}/{attempts} after {}: {}",
                        since(started),
                        error.described()
                    );
                    if attempt >= attempts {
                        return Err(error);
                    }
                }
                Err(error) => return Err(error),
            }
            self.to.sleep_before_retry(attempt);
            attempt += 1;
        }
    }

    /// 先要带标签的回答，解析不了再要 JSON。
    fn ask_segments(&self, split: &Split, guidance: &str, label: &str) -> Result<Vec<String>> {
        let how = How { label, timeout_s: self.cx.timeouts.formula_segments, attempts: None };
        let ask = |unit: Option<&Unit>| -> Result<Value> {
            let name = format!("{label} tagged");
            let tagged = self
                .to
                .request(&segment_messages(self.item, split, SEGMENTS_TAGGED, guidance)?, 0.0, None, How { label: &name, ..how }, unit)
                .and_then(|content| read_segments(&content, &split.segments));
            let error = match tagged {
                Err(Error::Segment { kind: "SegmentTranslationSemanticError", message }) => {
                    return Err(Error::Segment { kind: "SegmentTranslationSemanticError", message })
                }
                Err(error) if error.is_value() => error,
                other => return other,
            };
            let messages = segment_messages(self.item, split, SEGMENTS_JSON, guidance)?;
            let name = format!("{label} json");
            let content = self.to.request(&messages, 0.0, Some(schemas::formula_segment_response()), How { label: &name, ..how }, unit)?;
            read_segments(&content, &split.segments).map_err(|json_error| {
                if json_error.is_value() { format_error(format!("tagged_failed={error}; json_failed={json_error}")) } else { json_error }
            })
        };
        let texts = self.to.one(self.item, ask)?;
        Ok(texts.as_array().unwrap_or_default().iter().map(|text| str_or_empty(text).into_owned()).collect())
    }
}

/// 不合格、但还能抢救的那几种；译文短得不正常的不算，原样再问。
fn is_plain_rejection(error: &Error) -> bool {
    matches!(
        error.reason(),
        Some(
            Reason::UnexpectedPlaceholder { .. }
                | Reason::PlaceholderInventory { .. }
                | Reason::Empty
                | Reason::EnglishResidue
                | Reason::Math { .. }
                | Reason::Protocol
        )
    )
}

fn segment_stats(expected: usize, missing: &[usize]) -> Value {
    object! {
        "expected" => expected as i64, "received" => (expected - missing.len()) as i64,
        "missing_ids" => missing.iter().map(ToString::to_string).collect::<Value>(),
    }
}

fn env_number(name: &str, default: f64, is_int: bool) -> f64 {
    let text: Value = std::env::var(name).unwrap_or_default().into();
    let number = if is_int { py::int(&text).ok().and_then(|number| number.as_f64()) } else { py::float(&text).ok() };
    number.unwrap_or(default)
}

fn format_error(message: String) -> Error {
    Error::Segment { kind: "SegmentTranslationFormatError", message }
}

const SEGMENTS_JSON: &str = r#"你在翻译从同一个科技 OCR 条目里切出来的固定文本段。
每一段都是夹在受保护公式或字面记号之间的自然语言跨度。
那些受保护的公式和字面量没有出现在请求里，翻译完成后由程序自动插回。
你不是把整个条目当成一句话翻译。你要逐段独立翻译，并保持原有的段序。
使用适合科技写作的、凝练的出版体简体中文。
缩写、符号和标准模型名保持其通行的技术写法。
如果某一段只是连接词或不完整的短语，中文也要同样简短、同样不完整。
不要从相邻段落借内容来补全被截断的语法。
不要输出任何公式占位符、公式标记、拼回的整条文本、评论、markdown 或代码块围栏。
只返回符合 {"segments":[{"segment_id":"1","translated_text":"..."}]} 的 JSON。
硬性规则：
- 每个请求中的 segment_id 必须且只能出现一次。
- 不要合并、拆分、遗漏、重新编号、调序或凭空新增段。
- 不要以任何形式把隐藏的公式抄回输出。
- 'and'、'for'、'with'、'by considering the possible' 这类短连接词必须保持简短，不要扩写成完整句子。"#;

const SEGMENTS_TAGGED: &str = "你在翻译从同一个科技 OCR 条目里切出来的固定文本段。
每一段都是夹在受保护公式或字面量之间、彼此独立的自然语言跨度。
受保护的公式没有出现在请求里，翻译完成后由程序插回。
逐段独立翻译成凝练的出版体简体中文。
不要合并、拆分、遗漏、调序或重新编号。
不要输出公式、markdown、评论、代码块围栏，或拼回的整条文本。
每一段返回一个标记块，格式严格如下：
<<<SEG id=1>>>
translated text
<<<END>>>
请求中的每个 segment_id 都要输出一个块，且只输出一次。";

fn segment_messages(item: &Value, split: &Split, system: &str, guidance: &str) -> Result<Vec<Value>> {
    let guidance = strip(guidance);
    let system = if guidance.is_empty() { system.into() } else { format!("{system}\n本文档专属的翻译指引：\n{guidance}") };
    let segments = split.segments.iter().enumerate();
    let segments = segments.map(|(index, text)| object! { "segment_id" => (index + 1).to_string(), "source_text" => text.as_str() });
    let mut user = object! {
        "item_id" => item["item_id"].clone(), "segment_count" => split.segments.len() as i64,
        "segment_structure" => split.outline(), "segments" => segments.collect::<Value>(),
    };
    if item.label("translation_context_mode")? != "off" {
        for (key, field) in [("context_before", "continuation_prev_text"), ("context_after", "continuation_next_text")] {
            let text = squeeze(&strip_placeholders(&item.text(field)?)?);
            if text.chars().count() > 280 {
                user.set(key, format!("{}…", prefix(&text, 279).trim_end()))?;
            } else if !text.is_empty() {
                user.set(key, text)?;
            }
        }
    }
    let user = to_string(&user, &Style::utf8(None));
    Ok(vec![object! { "role" => "system", "content" => system }, object! { "role" => "user", "content" => user }])
}

/// 每一段的译文，按段号排好。
fn read_segments(content: &str, sources: &[String]) -> Result<Value> {
    let semantic = |message| Error::Segment { kind: "SegmentTranslationSemanticError", message };
    let parse = |message| Error::Segment { kind: "SegmentTranslationParseError", message };
    let mut found = Object::new();
    let mut add = |id: &str, text: &str| match strip(id) {
        "" => Ok(()),
        id if found.contains_key(id) => Err(format_error(format!("duplicate segment_id: {id}"))),
        id => {
            found.insert(id, strip(text));
            Ok(())
        }
    };
    let tagged = regex!(
        r"<<<SEG(?:MENT)?(?:\s+id=|\s+)(?P<segment_id>\d+)\s*>>>\s*(?P<content>.*?)\s*<<<END>>>",
        Flags::DOTALL
    );
    let mut is_tagged = false;
    for segment in tagged.finditer(content) {
        let segment = segment?;
        add(segment.name("segment_id").unwrap_or(""), segment.name("content").unwrap_or(""))?;
        is_tagged = true;
    }
    if !is_tagged {
        let payload = retainpdf_json::parse(content).or_else(|_| {
            let found = regex!(r"\{.*\}", Flags::DOTALL).search(content)?;
            let found = found.ok_or_else(|| py::Error::attribute("'NoneType' object has no attribute 'group'"))?;
            Ok::<_, py::Error>(retainpdf_json::parse(found.as_str())?)
        });
        let payload = payload.map_err(|error| parse(format!("segment payload is not valid tagged text or JSON: {error}")))?;
        if let Some(segments) = payload.get("segments") {
            for segment in py::items(segments)?.iter().filter(|segment| segment.as_object().is_some()) {
                add(&segment.text("segment_id")?, &segment.text("translated_text")?)?;
            }
        }
    }
    let mut missing: Vec<String> = (1..=sources.len()).map(|id| id.to_string()).filter(|id| !found.contains_key(id)).collect();
    let mut extra: Vec<&str> =
        found.iter().map(|(id, _)| id).filter(|id| !(1..=sources.len()).any(|wanted| wanted.to_string() == *id)).collect();
    if !missing.is_empty() || !extra.is_empty() {
        missing.sort_unstable();
        extra.sort_unstable();
        let (missing, extra) = (repr(&missing.into_iter().collect()), repr(&extra.into_iter().collect()));
        return Err(parse(format!("segment_id mismatch: missing={missing} extra={extra}")));
    }
    for (id, text) in found.iter() {
        let text = str_or_empty(text);
        if text.is_empty() {
            return Err(semantic(format!("empty translated segment: {id}")));
        }
        if formula_count(&text)? > 0 {
            return Err(semantic(format!("unexpected placeholder in segment output: {id}")));
        }
    }
    Ok((1..=sources.len()).map(|id| found.remove(&id.to_string()).unwrap_or_default()).collect())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn reads_segments() {
        let sources = ["and the".to_owned(), "of".to_owned()];
        let read = |content: &str| read_segments(content, &sources).map(|texts| repr(&texts)).unwrap_or_else(|error| error.described());
        assert_eq!(read("<<<SEG id=2>>>\n的\n<<<END>>>\n<<<SEGMENT 1>>>和<<<END>>>"), "['和', '的']");
        assert_eq!(read(r#"好的 {"segments":[{"segment_id":"1","translated_text":"和"},{"segment_id":2,"translated_text":"的"}]}"#), "['和', '的']");
        assert_eq!(read("<<<SEG 1>>>和<<<END>>>"), "SegmentTranslationParseError: segment_id mismatch: missing=['2'] extra=[]");
        assert_eq!(read("<<<SEG 1>>>和<<<END>>><<<SEG 2>>><<<END>>>"), "SegmentTranslationSemanticError: empty translated segment: 2");
    }
}
