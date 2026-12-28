//! 翻一批：先看缓存，再并在一起问，不行的拆成单块；没成的放到最后再来。
use retainpdf_json::{object, Object, Value};
use retainpdf_model_client::{ControlContext, TailItem};
use retainpdf_py::{str_or_empty, strip, Py};
use retainpdf_stage_base::log;
use retainpdf_translation_services::context::guidance_with_memory;
use retainpdf_translation_services::memory::TranslationMemory;
use retainpdf_translation_services::validation::Reason;
use std::sync::Arc;

use crate::ask::{How, Job, Translator};
use crate::canonicalize::{canonicalize, validate};
use crate::error::{Deferred, Error, Result};
use crate::judge;
use crate::outcome::{attach, is_cacheable, Ending, Route};
use crate::placeholders::{restore_terms, with_protected_terms};
use crate::pool::{in_parallel, is_on};

/// 单块失败的先后次序。
fn priority(reason: &str) -> i64 {
    match reason {
        "transport" => 20,
        "batched_plain_fallback" => 40,
        _ => 60,
    }
}

/// 拆成单块以后还没着落的。
#[derive(Default)]
struct Left {
    result: Object,
    transport: Vec<Value>,
    validation: Vec<Value>,
}

impl Translator<'_> {
    /// 翻一批，返回块号 → 结果；放到最后再来的不在里面。网络不通时整批记失败，不报错。
    pub fn translate(
        &self, items: &[Value], cx: &ControlContext, memory: Option<&dyn TranslationMemory>, label: &str,
    ) -> Result<Object> {
        self.client.check_executor()?;
        let guidance = if strip(&cx.domain_guidance).is_empty() { cx.merged_guidance()? } else { cx.domain_guidance.clone() };
        let mut cx = cx.clone();
        cx.domain_guidance = guidance_with_memory(&guidance, memory, items, self.memory_mode)?;
        cx.request_label = label.into();
        let error = match self.batch_or_singles(items, &cx, label) {
            Ok(result) => {
                self.client.check_batch(items)?;
                return Ok(result);
            }
            Err(error) if error.is_transport() => error,
            Err(error) => return Err(error),
        };
        log!("{label}: transport failure, mark batch failed: {}", error.described());
        let path = ["block_level", "batched_plain", "failed"];
        failed(items, &Ending::transport(&path, "batch_transport_timeout_budget_exceeded", "BATCH_TRANSPORT_ERROR"))
    }

    /// 单独翻一块，不是翻一本书里的一批：没有「最后再来」，要放到最后的（网络不通、译文一直不合格）就当没翻成。
    pub fn translate_alone(&self, item: &Value, cx: &ControlContext, label: &str) -> Result<Value> {
        let mut cx = cx.for_item(item)?.into_owned();
        cx.request_label = label.into();
        let id = item.text("item_id")?;
        let (mut cached, left) = self.cached(vec![with_protected_terms(item, &cx.glossary)?], &cx, label)?;
        let Some(item) = left.first() else { return Ok(cached.remove(&id).unwrap_or_default()) };
        // 术语换成占位符以后，还命中哪几条要重新算
        let cx = &*cx.for_item(item)?;
        let payload = self.single(item, cx, &format!("{label} item 1/1 {id}"), true)?;
        self.store(item, &payload, cx)?;
        Ok(payload)
    }

    fn batch_or_singles(&self, items: &[Value], cx: &ControlContext, label: &str) -> Result<Object> {
        let cx = &*cx.for_batch(items)?;
        let items = items.iter().map(|item| with_protected_terms(item, &cx.glossary));
        let (mut result, mut left) = self.cached(items.collect::<std::result::Result<_, _>>()?, cx, label)?;
        if left.len() > 1 {
            let accepted;
            (accepted, left) = self.together(left, cx, label)?;
            extend(&mut result, accepted);
            if !left.is_empty() && !is_on("RETAIN_TRANSLATION_INLINE_BATCH_FALLBACK", false) && self.queue(&left, cx, label, "batched_plain_fallback") {
                return Ok(result);
            }
        }
        if left.is_empty() {
            return Ok(result);
        }
        let singles = self.one_by_one(&left, cx, label)?;
        extend(&mut result, singles.result);
        self.queue(&singles.validation, cx, label, "validation");
        if !self.queue(&singles.transport, cx, label, "transport") {
            extend(&mut result, self.retry_transport(&singles.transport, cx, label)?);
        }
        Ok(result)
    }

    /// 缓存里有的，和还要问的。
    fn cached(&self, items: Vec<Value>, cx: &ControlContext, label: &str) -> Result<(Object, Vec<Value>)> {
        let (mut hits, mut left) = (Vec::new(), Vec::new());
        let total = items.len();
        for item in items {
            match self.cache.load(&item, cx)? {
                Some(payload) => hits.push((item, payload)),
                None => left.push(item),
            }
        }
        if !hits.is_empty() {
            log!("{label}: plain-text cache hit {}/{total}", hits.len());
        }
        let mut result = Object::new();
        for (item, payload) in hits {
            let id = item.text("item_id")?.into_owned();
            let checked = canonicalize(&item, &payload).map_err(Error::from).and_then(|payload| validate(&item, &payload).map(|()| payload));
            match checked {
                Ok(payload) if judge::lost_citations(&item, &payload)?.is_empty() => {
                    result.insert(id, payload);
                    continue;
                }
                Ok(_) => log!("{label}: dropped half-translated cached translation for {id}"),
                Err(error) => log!("{label}: dropped invalid cached translation for {id}: {}", error.described()),
            }
            left.push(item);
        }
        Ok((result, left))
    }

    /// 并在一起问。返回能要的，和要一块一块重翻的。
    fn together(&self, items: Vec<Value>, cx: &ControlContext, label: &str) -> Result<(Object, Vec<Value>)> {
        log!("{label}: batched plain path items={}", items.len());
        let how = How { label, timeout_s: cx.timeouts.batch, attempts: Some(cx.retry.http_attempts.max(1)) };
        let route = || Route { path: &["block_level", "batched_plain"], mode: &["tagged"], ..Default::default() };
        let finish = |item: &Value, payload: Value| attach(restore_terms(payload, item)?, item, cx, route());
        let (mut accepted, mut left) = (Object::new(), Vec::new());
        match self.batch(&items, &cx.merged_guidance()?, cx, how) {
            Ok(mut result) => {
                for item in items {
                    let id = item.text("item_id")?.into_owned();
                    let payload = finish(&item, result.remove(&id).unwrap_or_default())?;
                    if judge::is_echo(&item, &payload)?
                        || judge::is_misplaced(&item, &payload)?
                        || !judge::lost_citations(&item, &payload)?.is_empty()
                    {
                        left.push(item);
                    } else {
                        self.store(&item, &payload, cx)?;
                        accepted.insert(id, payload);
                    }
                }
                if !left.is_empty() {
                    let count = left.len();
                    log!("{label}: batched plain returned {count} item(s) unchanged, half translated or misplaced, retrying them one by one");
                }
            }
            Err(Error::Rejected(rejection)) if matches!(rejection.reason, Reason::PartialBatch { .. }) => {
                let Reason::PartialBatch { mut result, .. } = rejection.reason else { unreachable!() };
                for item in items {
                    let id = item.text("item_id")?.into_owned();
                    let payload = result.remove(&id).map(|payload| {
                        let payload = canonicalize(&item, &payload)?;
                        validate(&item, &payload)?;
                        Ok::<_, Error>(finish(&item, payload)?)
                    });
                    match payload {
                        Some(Ok(payload)) if !judge::is_misplaced(&item, &payload)? => {
                            self.store(&item, &payload, cx)?;
                            accepted.insert(id, payload);
                        }
                        Some(Err(error)) if !error.is_value() => return Err(error),
                        _ => left.push(item),
                    }
                }
                log!("{label}: batched plain partial fallback, keep={} retry_items={}", accepted.len(), left.len());
            }
            Err(error) => {
                if error.is_request_too_long() || error.incomplete().is_some() {
                    log!("{label}: batched plain {}, split into single items: {error}", error.kind());
                }
                if error.is_transport() {
                    log!("{label}: batched plain transport failure, fallback to single-item path: {}", error.described());
                }
                log!("{label}: batched plain fallback to single-item path: {}", error.described());
                left = items;
            }
        }
        Ok((accepted, left))
    }

    fn one_by_one(&self, items: &[Value], cx: &ControlContext, label: &str) -> Result<Left> {
        let jobs: Vec<_> = items.iter().enumerate().collect();
        let mut done: Vec<Option<Result<Value>>> = items.iter().map(|_| None).collect();
        let work = |(index, item): &(usize, &Value)| -> Result<Value> {
            let cx = &*cx.for_item(item)?;
            let label = format!("{label} item {}/{} {}", index + 1, items.len(), item.text("item_id")?);
            let payload = self.single(item, cx, &label, cx.retry.tail_passes > 0)?;
            self.store(item, &payload, cx)?;
            Ok(payload)
        };
        in_parallel(&jobs, 4, work, |results| {
            results.into_iter().for_each(|((index, _), result)| done[*index] = Some(result));
            Ok(())
        })?;
        let mut left = Left::default();
        for (item, result) in items.iter().zip(done.into_iter().flatten()) {
            match result {
                Ok(payload) => _ = left.result.insert(item.text("item_id")?, payload),
                Err(Error::Deferred(Deferred { is_validation: true, .. })) => left.validation.push(item.clone()),
                Err(Error::Deferred(_)) => left.transport.push(item.clone()),
                // 怎么问回答都不能用：只算这一块没翻成，不停下整本
                Err(error) if error.is_value() => {
                    log!("{label}: item failed without blocking batch: {}", error.described());
                    let path = ["block_level", "failed"];
                    left.result.insert(item.text("item_id")?, exception(&path, "item_exception", "validation", &error).failed(item)?);
                }
                Err(error) => return Err(error),
            }
        }
        Ok(left)
    }

    fn store(&self, item: &Value, payload: &Value, cx: &ControlContext) -> Result<()> {
        if is_cacheable(payload) { self.cache.store(item, payload, cx) } else { Ok(()) }
    }

    // ── 最后再来 ────────────────────────────────────────────────────────────

    /// 排到最后；没有要排的、说好了不重来的返回假。
    fn queue(&self, items: &[Value], cx: &ControlContext, label: &str, reason: &str) -> bool {
        if items.is_empty() || cx.retry.tail_passes == 0 {
            return false;
        }
        let cx = Arc::new(cx.clone());
        for item in items {
            let job = Job { item: item.clone(), cx: cx.clone(), label: label.into() };
            let item_id = str_or_empty(&item["item_id"]).into_owned();
            self.tail.push(TailItem { item_id, reason: reason.into(), attempt: 1, priority: priority(reason), job });
        }
        log!("{label}: queued tail retry items={} reason={reason}", items.len());
        true
    }

    /// 重来一块，不再往后放；还是不成就进死信，保留原文。
    pub fn retry(&self, tail: &TailItem<Job>) -> Result<Object> {
        let Job { item, cx, label } = &tail.job;
        log!("{label}: run translation tail item reason={} item={}", tail.reason, tail.item_id);
        if tail.reason == "transport" {
            return self.retry_transport(std::slice::from_ref(item), cx, label);
        }
        let cx = &*cx.for_item(item)?;
        let label = format!("{label} tail {} {}", tail.reason, tail.item_id);
        let payload = match self.single(item, cx, &label, false) {
            Ok(payload) => {
                self.store(item, &payload, cx)?;
                payload
            }
            Err(error) => {
                log!("{label}: translation tail item failed without blocking batch: {}", error.described());
                let path = ["block_level", &tail.reason, "tail_retry", "failed"];
                let reason = format!("{}_tail_retry_item_exception", tail.reason);
                let taxonomy = if tail.reason == "validation" { "validation" } else { "protocol" };
                exception(&path, &reason, taxonomy, &error).dead().failed(item)?
            }
        };
        Ok([(&*tail.item_id, payload)].into_iter().collect())
    }

    fn retry_transport(&self, items: &[Value], cx: &ControlContext, label: &str) -> Result<Object> {
        if items.is_empty() || cx.retry.tail_passes == 0 {
            return Ok(Object::new());
        }
        let mut cx = cx.clone();
        cx.retry.plain_text = cx.retry.plain_text.max(3);
        cx.retry.http_attempts = cx.retry.http_attempts.max(cx.retry.tail_http_attempts);
        cx.timeouts.plain_text = cx.timeouts.plain_text.max(cx.timeouts.tail);
        let (count, timeout) = (items.len(), cx.timeouts.plain_text);
        log!("{label}: start transport tail retry pass items={count} timeout={timeout}s");
        let mut result = Object::new();
        for (index, item) in items.iter().enumerate() {
            let cx = &*cx.for_item(item)?;
            let id = item.text("item_id")?;
            let label = format!("{label} tail item {}/{count} {id}", index + 1);
            let done = self.single(item, cx, &label, false).and_then(|payload| Ok(bury(item, payload)?));
            let payload = match done {
                Ok(payload) => payload,
                Err(error) => {
                    log!("{label}: tail retry item failed without blocking batch: {}", error.described());
                    let path = ["block_level", "plain_text", "tail_retry", "failed"];
                    exception(&path, "transport_tail_retry_item_exception", "transport", &error).dead().failed(item)?
                }
            };
            self.store(item, &payload, cx)?;
            result.insert(id, payload);
        }
        Ok(result)
    }
}

fn extend(result: &mut Object, more: Object) {
    more.iter().for_each(|(id, payload)| _ = result.insert(id, payload.clone()));
}

/// 每块都按 `ending` 记失败。
pub fn failed(items: &[Value], ending: &Ending) -> Result<Object> {
    items.iter().map(|item| Ok((item.text("item_id")?.into_owned(), ending.clone().failed(item)?))).collect()
}

/// 意外出错，错误照记。
pub fn exception<'a>(path: &'a [&'a str], reason: &'a str, taxonomy: &'a str, error: &Error) -> Ending<'a> {
    let trace = object! { "type" => taxonomy, "code" => error.kind(), "message" => error.to_string() };
    Ending { path, reason, taxonomy, trace, fallback: "retry_required", is_dead: false }
}

/// 重来还是网络不通的，进死信。
fn bury(item: &Value, payload: Value) -> retainpdf_model_client::Result<Value> {
    let diagnostics = &payload["translation_diagnostics"];
    let trace = diagnostics["error_trace"].as_array().unwrap_or_default();
    if !trace.iter().any(|entry| entry["type"].as_str() == Some("transport")) {
        return Ok(payload);
    }
    let mut path: Vec<_> = diagnostics["route_path"].as_array().unwrap_or_default().iter().filter_map(Value::as_str).collect();
    if path.is_empty() {
        path.extend(["block_level", "plain_text"]);
    }
    if !path.contains(&"dlq") {
        path.push("dlq");
    }
    let code = trace.last().map(|entry| str_or_empty(&entry["code"])).filter(|code| !code.is_empty());
    Ending::transport(&path, "transport_retry_queue_exhausted", code.as_deref().unwrap_or("TRANSPORT_ERROR")).dead().failed(item)
}
