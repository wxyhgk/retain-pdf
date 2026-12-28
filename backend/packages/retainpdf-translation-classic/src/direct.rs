//! 公式由模型自己写 `$…$` 的块：多一步修公式，漏了后半段、原样交回的带着提示再问一次。
use retainpdf_json::{object, Value};
use retainpdf_model_client::payload::result_entry;
use retainpdf_model_client::structured::unwrap_translation_shell;
use retainpdf_py::{self as py, squeeze, str_or_empty, strip, truthy, Py};
use retainpdf_regex::{regex, Flags};
use retainpdf_stage_base::log;
use retainpdf_translation_core::item::source_text;
use retainpdf_translation_core::payload::set_final_status;
use retainpdf_translation_core::prompts;
use retainpdf_translation_services::validation::{
    must_translate, self_correction_leak, text_after_self_correction, unit_source_text, Reason, Rejection,
};
use std::time::Instant;

use crate::ask::How;
use crate::canonicalize::{canonicalize, is_kept, validate};
use crate::error::{Error, Result};
use crate::judge;
use crate::outcome::{attach, protected_source, Ending, Route};
use crate::placeholders::restore_terms;
use crate::single::{since, Single};

impl Single<'_> {
    pub fn direct(&self) -> Result<Value> {
        let (label, item) = (self.label, self.item);
        if let Some(payload) = self.split_long()? {
            let reason = str_or_empty(&payload["translation_diagnostics"]["degradation_reason"]).into_owned();
            let path = &["block_level", "direct_typst", "long_text_split"];
            return self.finish(payload, Route { path, mode: &["plain_text"], reason: &reason, ..Default::default() });
        }
        let attempts = self.cx.retry.plain_text;
        let guidance = self.cx.system_guidance();
        let timeout = self.timeout()?;
        let done = |payload, hint: Option<&'static str>| {
            let path: Vec<_> = ["block_level", "direct_typst"].into_iter().chain(hint).collect();
            self.finish(payload, Route { path: &path, mode: &["plain_text"], ..Default::default() })
        };
        // 重翻时带的提示写在条目上；`half` 是漏了后半段的那次译文，重翻还是不行就收下它
        let mut asked = item.clone();
        let mut hint: Option<&'static str> = None;
        let mut half: Option<Value> = None;
        for attempt in 1..=attempts {
            let started = Instant::now();
            log!("{label}: direct_typst plain-text attempt {attempt}/{attempts} item={}", str_or_empty(&item["item_id"]));
            let can_hint = attempt < attempts && hint.is_none();
            let error = match self.to.plain(&asked, &guidance, self.cx, self.how(&format!("{label} req#{attempt}"), timeout)) {
                Ok(payload) if can_hint && judge::is_echo(item, &payload)? => {
                    log!("{label}: direct_typst plain-text returned the source unchanged, retrying with a hint");
                    let target = &*self.cx.target_language_name;
                    let target = if target.is_empty() { "简体中文" } else { target };
                    asked = judge::with_hint(item, &format!("注意：这段原文是要翻译的英文（短句、标题也要翻），请译成{target}；只有人名、代号、软件名、公式这类本来不翻的内容才原样返回。"))?;
                    hint = Some("identical_copy_retry");
                    continue;
                }
                Ok(payload) => {
                    let lost = if can_hint || half.is_some() { judge::lost_citations(item, &payload)? } else { Vec::new() };
                    if can_hint && !lost.is_empty() {
                        log!(
                            "{label}: direct_typst plain-text lost the second half (citations {}), retrying with a hint",
                            lost.join(" ")
                        );
                        let mut names: Vec<&str> = Vec::new();
                        lost.iter().for_each(|name| if !names.contains(&&**name) { names.push(name) });
                        asked = judge::with_hint(item, &format!("注意：这段原文很长，要从头译到尾，不能只译前半段；原文后面的句子和文献引用（{}）都要出现在译文里。", names.join("、")))?;
                        hint = Some("missing_tail_retry");
                        half = Some(payload);
                        continue;
                    }
                    let size = |payload: &Value| str_or_empty(&payload["translated_text"]).chars().count();
                    let best = match half {
                        Some(half) if !lost.is_empty() && size(&half) >= size(&payload) => half,
                        _ => payload,
                    };
                    let payload = done(best, hint)?;
                    log!("{label}: direct_typst plain-text ok in {}", since(started));
                    return Ok(payload);
                }
                Err(error) => error,
            };
            if let Some(half) = half {
                log!("{label}: direct_typst retry for the lost half failed, keep the first translation: {}", error.described());
                return done(half, hint);
            }
            let reason = error.reason();
            let is_known = matches!(
                reason,
                Some(Reason::Empty | Reason::EnglishResidue | Reason::Math { .. } | Reason::Protocol | Reason::Truncated { .. })
            );
            if !is_known && error.is_value() {
                log!(
                    "{label}: direct_typst plain-text parse failed attempt {attempt}/{attempts} after {}: {}",
                    since(started),
                    error.described()
                );
                if attempt >= attempts {
                    return Err(error);
                }
                self.to.sleep_before_retry(attempt);
                continue;
            }
            if !is_known {
                if !error.is_transport() {
                    return Err(error);
                }
                log!("{label}: direct_typst transport failure after {}, mark failed: {}", since(started), error.described());
                self.defer(&error, false)?;
                return self.transport_failed(&["block_level", "direct_typst", "failed"], "transport_timeout_budget_exceeded");
            }
            log!("{label}: direct_typst plain-text failed attempt {attempt}/{attempts} after {}: {}", since(started), error.described());
            if attempt >= attempts {
                return self.recover(&error, &guidance);
            }
            match reason {
                Some(Reason::Protocol) => {
                    if let Some(payload) = self.salvage(&error, &["block_level", "direct_typst", "protocol_shell_unwrap"])? {
                        log!("{label}: direct_typst protocol shell salvaged successfully");
                        return Ok(payload);
                    }
                }
                Some(Reason::Math { .. }) => {
                    let what = "direct_typst math delimiter";
                    let path = &["block_level", "direct_typst", "typst_repair"];
                    if let Some(payload) = self.try_repair(&error, path, what, &format!(" attempt {attempt}/{attempts}")) {
                        return Ok(payload);
                    }
                }
                _ => {}
            }
            self.to.sleep_before_retry(attempt);
        }
        Err(Error::runtime("Direct Typst plain-text translation failed without an exception."))
    }

    /// 几次都不合格：抢救、修公式，再原样问一次，按那次的错收场。
    fn recover(&self, error: &Error, guidance: &str) -> Result<Value> {
        let label = self.label;
        log!("{label}: direct_typst plain-text failed: {}", error.described());
        match error.reason() {
            Some(Reason::Protocol) => {
                if let Some(payload) = self.salvage(error, &["block_level", "direct_typst", "protocol_shell_unwrap"])? {
                    log!("{label}: direct_typst protocol shell salvaged successfully");
                    return Ok(payload);
                }
            }
            Some(Reason::Math { .. }) => {
                let path = &["block_level", "direct_typst", "typst_repair"];
                if let Some(payload) = self.try_repair(error, path, "direct_typst math delimiter", "") {
                    return Ok(payload);
                }
            }
            _ => {}
        }
        let started = Instant::now();
        log!("{label}: direct_typst retrying with raw plain-text fallback");
        let how = How { label: &format!("{label} raw"), timeout_s: self.timeout()?, attempts: None };
        let error = match self.to.plain(self.item, guidance, self.cx, how) {
            Ok(payload) => {
                let payload = restore_terms(payload, self.item)?;
                log!("{label}: direct_typst raw plain-text ok in {}", since(started));
                let path = &["block_level", "direct_typst", "plain_text_raw"];
                return Ok(attach(payload, self.item, self.cx, Route { path, mode: &["plain_text"], ..Default::default() })?);
            }
            Err(error) => error,
        };
        let failure = match error.reason() {
            Some(Reason::EnglishResidue) => ("english_residue_repeated", "ENGLISH_RESIDUE"),
            Some(Reason::Math { .. }) => ("math_delimiter_unbalanced", "MATH_DELIMITER_UNBALANCED"),
            Some(Reason::Protocol) => ("protocol_shell_repeated", "PROTOCOL_SHELL"),
            Some(Reason::Empty) => ("empty_translation_repeated", "EMPTY_TRANSLATION"),
            _ if error.is_transport() => {
                log!("{label}: direct_typst raw transport failure after {}, mark failed: {}", since(started), error.described());
                self.defer(&error, false)?;
                let path = &["block_level", "direct_typst", "plain_text_raw", "failed"];
                return self.transport_failed(path, "transport_timeout_budget_exceeded");
            }
            _ => return Err(error),
        };
        log!("{label}: direct_typst raw plain-text failed after {}: {}", since(started), error.described());
        self.end(&error, failure)
    }

    /// 最后那次也不合格。`failure` 是（原因，代码）。
    fn end(&self, error: &Error, failure: (&str, &str)) -> Result<Value> {
        let (label, item) = (self.label, self.item);
        let must = must_translate(item)?;
        let is_alone = !judge::is_continued(item)?;
        let mut reason = failure.0;
        let mut by_sentence = must && is_alone;
        match error.reason() {
            Some(Reason::EnglishResidue) => by_sentence = false,
            Some(Reason::Math { .. }) => {
                let path = &["block_level", "direct_typst", "plain_text_raw", "typst_repair"];
                if let Some(payload) = self.try_repair(error, path, "direct_typst raw math delimiter", "") {
                    return Ok(payload);
                }
            }
            Some(Reason::Protocol) => {
                let path = &["block_level", "direct_typst", "plain_text_raw", "protocol_shell_unwrap"];
                if let Some(payload) = self.salvage(error, path)? {
                    log!("{label}: direct_typst protocol shell salvaged successfully");
                    log!("{label}: direct_typst raw protocol shell salvaged successfully");
                    return Ok(payload);
                }
                if must && !is_alone && !judge::is_cjk_body(item)? {
                    reason = "protocol_shell_group_repeated";
                }
            }
            _ => {
                if !must || judge::keeps_when_empty(item)? {
                    let path = &["block_level", "direct_typst", "keep_origin"];
                    return Ok(Ending::validation(path, reason, failure.1).kept(item)?);
                }
                if let Some(payload) = self.retry_short()? {
                    return Ok(payload);
                }
            }
        }
        let mut path = vec!["block_level", "direct_typst"];
        if by_sentence {
            match self.by_sentence(&self.cx.merged_guidance()?) {
                Ok(payload) => return Ok(payload),
                Err(error) => log!("{label}: sentence-level fallback failed, mark failed: {}", error.described()),
            }
            path.extend(["validation", "sentence_level"]);
        }
        path.push("failed");
        let ending = Ending::validation(&path, reason, failure.1);
        Ok(if must { ending.failed(item)? } else { ending.kept(item)? })
    }

    // ── 抢救 ────────────────────────────────────────────────────────────────

    /// 译文裹在 JSON、代码块里，或者边想边改：取出能用的那一版。
    fn salvage(&self, error: &Error, path: &[&str]) -> Result<Option<Value>> {
        let Error::Rejected(rejection) = error else { return Ok(None) };
        let item = self.item;
        let text = unwrap_protocol(strip(&rejection.translated_text), &item.text("item_id")?)?;
        if text.is_empty() {
            return Ok(None);
        }
        let route = |reason| Route { path, mode: &["plain_text"], reason, ..Default::default() };
        let source = source_text(item)?;
        if !self_correction_leak(&source, &text)?.is_empty() {
            let fixed = text_after_self_correction(&source, &text)?;
            return Ok(if fixed.is_empty() { None } else { self.accept(fixed, route("self_correction_salvaged")).ok() });
        }
        if let Ok(payload) = self.accept(&text, route("protocol_shell_salvaged")) {
            return Ok(Some(payload));
        }
        if !judge::is_continued(item)? || !judge::is_acceptable(item, &text)? {
            return Ok(None);
        }
        let payload = canonicalize(item, &result_entry("translate", &text))?;
        self.finish(payload, route("protocol_shell_partial_accept")).map(Some)
    }

    /// 把坏译文和错在哪交给模型改；改不成返回 `None`。
    fn try_repair(&self, error: &Error, path: &[&str], what: &str, attempt: &str) -> Option<Value> {
        let Error::Rejected(rejection) = error else { return None };
        match self.repair(rejection, path) {
            Ok(payload) if payload.is_null() => None,
            Ok(payload) => {
                log!("{}: {what} repaired successfully", self.label);
                Some(payload)
            }
            Err(error) => {
                log!("{}: {what} repair failed{attempt}: {}", self.label, error.described());
                None
            }
        }
    }

    fn repair(&self, rejection: &Rejection, path: &[&str]) -> Result<Value> {
        let broken = strip(&rejection.translated_text);
        let guidance = self.cx.merged_guidance()?;
        // 要重写整段，时限按最后重来的那档给，长段 20 秒不够
        let timeout_s = self.timeout()?.max(self.cx.timeouts.tail);
        self.to.one(self.item, |unit| {
            if broken.is_empty() {
                return Ok(Value::Null);
            }
            let mut system = prompts::TRANSLATION_TYPST_REPAIR.to_owned();
            if !strip(&guidance).is_empty() {
                system = format!("{system}\n\n文档术语和风格约束：\n{}", strip(&guidance));
            }
            let source = unit_source_text(self.item)?;
            let user = format!("原文：\n{source}\n\n当前译文：\n{broken}\n\n校验错误：\n{}\n\n请只输出修复后的译文正文：", strip(&rejection.to_string()));
            let messages = [object! { "role" => "system", "content" => system }, object! { "role" => "user", "content" => user }];
            let label = format!("{} repair", self.label);
            let content = self.to.request(&messages, 0.0, None, How { label: &label, timeout_s, attempts: None }, unit)?;
            if strip(&content).is_empty() {
                return Ok(Value::Null);
            }
            self.accept(&content, Route { path, mode: &["plain_text"], reason: "typst_math_repaired", ..Default::default() })
        })
    }

    /// 短句老是回空的，换一个最短的提示词再问。
    fn retry_short(&self) -> Result<Option<Value>> {
        let source = strip(unit_source_text(self.item)?);
        let words = regex!(r"[A-Za-z]+(?:[-'][A-Za-z]+)?", Flags::NONE).findall(source)?.len();
        if source.chars().count() > 120 || !(3..=14).contains(&words) {
            return Ok(None);
        }
        let target = &*self.cx.target_language_name;
        let target = if target.is_empty() { "简体中文" } else { target };
        let system = format!(
            "把给定的这句科技短句翻译成{target}。\n行内 LaTeX 公式逐字保留，包括美元符号。\n只输出译文本身，不要输出空内容。"
        );
        let messages = [object! { "role" => "system", "content" => system }, object! { "role" => "user", "content" => source }];
        let label = format!("{} short-empty-retry", self.label);
        let how = How { label: &label, timeout_s: self.cx.timeouts.plain_text, attempts: Some(2) };
        let payload = self.to.one(self.item, |unit| {
            let content = self.to.request(&messages, 0.0, None, how, unit)?;
            if strip(&content).is_empty() {
                return Ok(Value::Null);
            }
            let payload = restore_terms(result_entry("translate", &content), self.item)?;
            validate(self.item, &payload)?;
            let path = &["block_level", "direct_typst", "validation", "short_text_retry"];
            let reason = "empty_translation_short_text_retry";
            Ok(attach(payload, self.item, self.cx, Route { path, mode: &["plain_text"], reason, ..Default::default() })?)
        })?;
        Ok(Some(payload).filter(|payload| !payload.is_null()))
    }

    // ── 太长的块先拆开 ──────────────────────────────────────────────────────

    /// 不用拆返回 `None`。翻不成的那几截留原文；一截都没翻成才算没翻成。
    fn split_long(&self) -> Result<Option<Value>> {
        let (item, label) = (self.item, self.label);
        let source = protected_source(item)?;
        if truthy(item.field("_direct_typst_long_split_applied")?)
            || retainpdf_blocks::Block::of(item)?.kind() != "text"
            || squeeze(source).chars().count() <= 4000
        {
            return Ok(None);
        }
        log!("{label}: direct_typst long-text split before remote translation");
        let sentences = judge::sentences(source)?;
        let chunks = if sentences.len() <= 1 {
            judge::chunks(source, 120)?
        } else {
            judge::pack(sentences, |current, next| {
                let chars: usize = current.iter().map(|text| text.chars().count() + 1).sum();
                Ok(chars + next.chars().count() > 2200)
            })?
        };
        if chunks.len() <= 1 {
            return Ok(None);
        }
        let (mut parts, mut missing) = (Vec::new(), Vec::new());
        for (index, chunk) in chunks.iter().enumerate() {
            let near = |index: Option<usize>| index.and_then(|index| chunks.get(index)).map_or("", String::as_str);
            let mut part = judge::with_source(item, chunk)?;
            part.set("_direct_typst_long_split_applied", true)?;
            part.set("continuation_prev_text", near(index.checked_sub(1)))?;
            part.set("continuation_next_text", near(Some(index + 1)))?;
            let label = format!("{label} long#{}", index + 1);
            let text = match self.to.single(&part, self.cx, &label, false) {
                Ok(payload) if !is_kept(&payload) => payload.trimmed("translated_text")?.to_string(),
                _ => String::new(),
            };
            if text.is_empty() {
                log!("{label}: long direct_typst chunk failed");
                missing.push(index + 1);
                parts.push(chunk.clone());
            } else {
                parts.push(text);
            }
        }
        let count = chunks.len();
        if missing.len() == count {
            let path = ["block_level", "direct_typst", "long_text_split", "failed"];
            let reason = "direct_typst_long_text_split_chunk_failed";
            let mut payload = self.failed(&path, reason, "CHUNK_TRANSLATION_FAILED")?;
            self.add_chunk_stats(&mut payload, &path, reason, "failed", count, &missing)?;
            return Ok(Some(payload));
        }
        let mut payload = result_entry("translate", &parts.join(" "));
        let (reason, status) = if missing.is_empty() {
            ("direct_typst_long_text_split", "translated")
        } else {
            log!("{label}: long direct_typst partial accept, {}/{count} chunks kept as source", missing.len());
            // 顶层也要写：缓存只看顶层，漏了就会把夹着英文的译文存下来
            set_final_status(&mut payload, "partially_translated")?;
            ("direct_typst_long_text_split_partial", "partially_translated")
        };
        self.add_chunk_stats(&mut payload, &["block_level", "direct_typst", "long_text_split"], reason, status, count, &missing)?;
        Ok(Some(payload))
    }
}

const TEXT_KEYS: [&str; 8] = ["translated_text", "translation", "text", "target", "content", "answer", "result", "output"];

/// 剥掉代码块、一层层的 JSON；剥不出来是空的。
fn unwrap_protocol(raw: &str, id: &str) -> Result<String> {
    let mut text = strip(raw).to_owned();
    if text.is_empty() {
        return Ok(text);
    }
    let unwrapped = unwrap_translation_shell(&text, id);
    if !unwrapped.is_empty() {
        text = strip(&unwrapped).into();
    }
    if text.starts_with("```") {
        let mut lines: Vec<&str> = py::lines(&text).skip(1).collect();
        if lines.last().is_some_and(|line| strip(line).starts_with("```")) {
            lines.pop();
        }
        text = strip(&lines.join("\n")).into();
    }
    if !text.starts_with('{') {
        return Ok(text);
    }
    let mut probe = text.clone();
    for _ in 0..3 {
        let parsed = retainpdf_json::parse(&probe).or_else(|_| retainpdf_json::parse(probe.find('{').map_or("", |at| &probe[at..])));
        let Ok(payload) = parsed else { break };
        let found = text_in(&payload, id);
        if found.is_empty() {
            break;
        }
        if found == probe || !found.starts_with('{') {
            return Ok(found);
        }
        probe = found;
    }
    Ok(if probe == text { String::new() } else { probe })
}

fn text_in(payload: &Value, id: &str) -> String {
    let direct = TEXT_KEYS.iter().copied().chain(Some(id).filter(|id| !id.is_empty()));
    let found = direct.filter_map(|key| payload.get(key)?.as_str()).map(strip).find(|text| !text.is_empty());
    if let Some(text) = found {
        return text.into();
    }
    let lists = ["translations", "items"].iter().find_map(|key| payload.get(key)?.as_array());
    let mut first = String::new();
    for entry in lists.unwrap_or_default().iter().filter(|entry| entry.as_object().is_some()) {
        let texts = TEXT_KEYS.iter().map(|key| str_or_empty(&entry[*key]));
        let Some(text) = texts.map(|text| strip(&text).to_owned()).find(|text| !text.is_empty()) else { continue };
        if strip(&str_or_empty(&entry["item_id"])) == id {
            return text;
        }
        if first.is_empty() {
            first = text;
        }
    }
    first
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn unwraps_shells() {
        let text = |raw| unwrap_protocol(raw, "p001-b002").unwrap();
        assert_eq!(text("```json\n{\"answer\": \"能量\"}\n```"), "能量");
        assert_eq!(text(r#"{"translations": [{"item_id": "x", "text": "甲"}, {"item_id": "p001-b002", "text": "乙"}]}"#), "乙");
        assert_eq!(text(r#"{"note": 1}"#), "");
        assert_eq!(text("直接就是译文"), "直接就是译文");
    }
}
