//! 问模型，读回答。每个问法走后端执行器时都是一个翻译单元。
use retainpdf_json::{Object, Value};
use retainpdf_model_client::payload::result_entry;
use retainpdf_model_client::structured::{extract_single_translation, parse_structured_json, unwrap_translation_shell};
use retainpdf_model_client::{self as mc, Call, Client, ControlContext, IncompleteKind, TailQueue, Translated, Unit};
use retainpdf_py::{items, repr, str, str_or_empty, strip, truthy, Py};
use retainpdf_regex::{regex, Flags};
use retainpdf_stage_base::log;
use retainpdf_translation_core::artifacts::RunDiagnostics;
use retainpdf_translation_services::validation::{Reason, Rejection};
use retainpdf_translation_workflow::engine::Endpoint;
use std::collections::HashSet;
use std::sync::Arc;
use std::time::Duration;

use crate::cache::Cache;
use crate::canonicalize::{canonicalize, validate};
use crate::error::{Error, Result};
use crate::prompts;

/// 放到最后重来的一块：原文，和那一批的说明、日志名。
#[derive(Clone)]
pub struct Job {
    pub item: Value,
    pub cx: Arc<ControlContext>,
    pub label: String,
}

/// 翻一本书时各线程共用的东西。
pub struct Translator<'a> {
    pub client: &'a Client,
    pub endpoint: &'a Endpoint,
    pub run: &'a RunDiagnostics,
    pub cache: Cache,
    /// 任务记忆写多少进提示词：`matched`、`broad`、`off`。
    pub memory_mode: &'a str,
    pub tail: TailQueue<Job>,
}

/// 一次请求里各处不同的几样。
#[derive(Clone, Copy)]
pub struct How<'a> {
    pub label: &'a str,
    pub timeout_s: u64,
    pub attempts: Option<u32>,
}

impl Translator<'_> {
    pub fn sleep_before_retry(&self, attempt: u32) {
        self.sleep(f64::from((2 * attempt).min(8)));
    }

    pub fn sleep(&self, seconds: f64) {
        self.client.clock.sleep(Duration::from_secs_f64(seconds), &self.client.cancel);
    }

    pub fn request(
        &self, messages: &[Value], temperature: f64, format: Option<&Value>, how: How, unit: Option<&Unit>,
    ) -> Result<String> {
        let call = Call {
            messages,
            api_key: &self.endpoint.api_key,
            model: &self.endpoint.model,
            base_url: &self.endpoint.base_url,
            temperature,
            format,
            timeout_s: how.timeout_s,
            label: how.label,
            max_attempts: how.attempts,
            diagnostics: Some(self.run),
            unit,
            ..Default::default()
        };
        Ok(self.client.request(&call)?)
    }

    /// 只问一块。`run` 交回的是这一块的结果；没有结果是 `null`。
    pub fn one(&self, item: &Value, mut run: impl FnMut(Option<&Unit>) -> Result<Value>) -> Result<Value> {
        if !self.client.uses_executor() {
            return run(None);
        }
        let items = std::slice::from_ref(item);
        let result = self.client.translate_unit(None, items, |_, unit| {
            Ok(Translated::All([("", run(unit).map_err(to_executor)?)].into_iter().collect()))
        })?;
        match result {
            Translated::All(mut result) | Translated::Part(mut result, _) => Ok(result.remove("").unwrap_or_default()),
        }
    }

    /// 回答就是译文。
    pub fn plain(&self, item: &Value, guidance: &str, cx: &ControlContext, how: How) -> Result<Value> {
        self.one(item, |unit| {
            let messages = prompts::single(item, guidance, &cx.target_language_name)?;
            let content = self.request(&messages, 0.0, None, how, unit)?;
            let text = extract_single_translation(&content, &item.text("item_id")?)?;
            let payload = canonicalize(item, &result_entry("translate", &text))?;
            validate(item, &payload)?;
            Ok(payload)
        })
    }

    /// 回答带 `<<<ITEM …>>>` 标签。
    pub fn tagged(&self, item: &Value, guidance: &str, cx: &ControlContext, how: How) -> Result<Value> {
        self.one(item, |unit| {
            let messages = prompts::batch(std::slice::from_ref(item), guidance, &cx.target_language_name)?;
            let mut result = parse(&self.request(&messages, 0.0, None, how, unit)?)?;
            check_members(std::slice::from_ref(item), &result)?;
            let payload = canonicalize(item, &result.remove(&item.text("item_id")?).unwrap_or_default())?;
            validate(item, &payload)?;
            Ok(payload)
        })
    }

    /// 一次问几块；有不能要的，报 [`Reason::PartialBatch`]，带上能要的。
    pub fn batch(&self, items: &[Value], guidance: &str, cx: &ControlContext, how: How) -> Result<Object> {
        if !self.client.uses_executor() {
            return self.batch_once(items, guidance, cx, how, None);
        }
        let result = self.client.translate_unit(None, items, |items, unit| {
            match self.batch_once(items, guidance, cx, how, unit) {
                Err(Error::Rejected(rejection)) if matches!(rejection.reason, Reason::PartialBatch { .. }) => {
                    let Reason::PartialBatch { result, retry_items } = rejection.reason else { unreachable!() };
                    Ok(Translated::Part(result, retry_items))
                }
                other => Ok(Translated::All(other.map_err(to_executor)?)),
            }
        });
        match result? {
            Translated::All(result) => Ok(result),
            Translated::Part(result, retry_items) => {
                let id = retry_items.first().map(|item| str(&item["item_id"]).into_owned()).unwrap_or_default();
                Err(Rejection::new(id, Reason::PartialBatch { result, retry_items }).into())
            }
        }
    }

    fn batch_once(&self, items: &[Value], guidance: &str, cx: &ControlContext, how: How, unit: Option<&Unit>) -> Result<Object> {
        let messages = prompts::batch(items, guidance, &cx.target_language_name)?;
        let mut truncated = None;
        let content = match self.request(&messages, 0.2, None, how, unit) {
            Ok(content) => content,
            Err(error) => {
                // 写到上限被截断：写完了的块照收，写了一半的拆成单块重翻
                let partial = error.incomplete().filter(|incomplete| incomplete.kind == IncompleteKind::Truncated);
                let closed = partial.map(|incomplete| closed_prefix(&incomplete.partial)).transpose()?.unwrap_or_default();
                if closed.is_empty() {
                    return Err(error);
                }
                log!("{}: batch output truncated, keep fully closed items and retry the rest: {error}", how.label);
                truncated = Some(error);
                closed
            }
        };
        let result = parse(&content)?;
        if result.iter().any(|(id, _)| !items.iter().any(|item| str(&item["item_id"]) == id)) {
            // 冒出没问过的块，整个回答都不能信
            check_members(items, &result)?;
        }
        let (mut accepted, mut retry_items) = (Object::new(), Vec::new());
        for item in items {
            let id = item.text("item_id")?;
            let checked = result.get(&id).map(|payload| {
                let payload = canonicalize(item, payload)?;
                validate(item, &payload).map(|()| payload)
            });
            match checked {
                Some(Ok(payload)) => _ = accepted.insert(&*id, payload),
                Some(Err(error)) if !error.is_value() => return Err(error),
                _ => retry_items.push(item.clone()),
            }
        }
        let Some(first) = retry_items.first() else { return Ok(accepted) };
        let id = first.text("item_id")?.into_owned();
        if let Some(error) = truncated.filter(|_| accepted.is_empty()) {
            return Err(error);
        }
        Err(Rejection::new(id, Reason::PartialBatch { result: accepted, retry_items }).into())
    }
}

/// 执行器只认 `ValueError` 是回答有问题、可以再问一次。
fn to_executor(error: Error) -> retainpdf_model_client::Error {
    if error.is_value() { retainpdf_model_client::Error::value(error.to_string()) } else { error.into() }
}

/// 该有的块一个不少、一个不多。
fn check_members(items: &[Value], result: &Object) -> Result<()> {
    let wanted: Vec<_> = items.iter().map(|item| str(&item["item_id"]).into_owned()).collect();
    let sorted = |mut names: Vec<&str>| {
        names.sort_unstable();
        names.dedup();
        repr(&names.into_iter().collect())
    };
    let missing: Vec<&str> = wanted.iter().map(String::as_str).filter(|id| !result.contains_key(id)).collect();
    let extra: Vec<&str> = result.iter().map(|(id, _)| id).filter(|id| !wanted.iter().any(|wanted| wanted == id)).collect();
    if missing.is_empty() && extra.is_empty() {
        return Ok(());
    }
    let message = format!("translation item_id mismatch: missing={} extra={}", sorted(missing), sorted(extra));
    Err(mc::Error::value(message).into())
}

macro_rules! item_open {
    () => {
        regex!(r"<<<ITEM\s+item_id=(?P<item_id>[^\s>]+)(?:\s+decision=(?P<decision>[A-Za-z_-]+))?\s*>>>", Flags::NONE)
    };
}

/// 到最后一个写完整的 `<<<END>>>` 为止；一个完整的都没有就是空的。
fn closed_prefix(content: &str) -> Result<String> {
    let Some(end) = content.rfind("<<<END>>>") else { return Ok(String::new()) };
    Ok(if item_open!().search(content)?.is_some() { content[..end + 9].into() } else { String::new() })
}

/// 块号 → 结果。同一个块号出现两次，两次都不要。
fn parse(content: &str) -> Result<Object> {
    let (mut result, mut seen) = (Object::new(), HashSet::new());
    let mut add = |id: String, decision: &str, text: &str| {
        if seen.insert(id.clone()) {
            result.insert(id, result_entry(decision, text));
        } else {
            result.remove(&id);
        }
    };
    let opens = item_open!().finditer(content).collect::<std::result::Result<Vec<_>, _>>()?;
    for (index, open) in opens.iter().enumerate() {
        let end = opens.get(index + 1).map_or(content.len(), |next| next.start());
        let body = &content[open.end()..end];
        // 没写结尾、结尾写坏了的，到下一块开头为止都算
        let text = match body.split_once("<<<END>>>") {
            Some((text, _)) => text.to_owned(),
            None => regex!(r"\s*<{1,3}END>{0,4}\s*$", Flags::NONE).sub("", body)?,
        };
        add(open.name("item_id").unwrap_or("").into(), open.name("decision").unwrap_or("translate"), strip(&text));
    }
    if !opens.is_empty() {
        return Ok(result);
    }
    let payload = parse_structured_json(content)?;
    let empty = Value::Array(Vec::new());
    for entry in items(payload.get("translations").unwrap_or(&empty))?.iter() {
        let id = entry.field("item_id")?;
        let id = str_or_empty(id);
        let text = unwrap_translation_shell(&entry.text("translated_text")?, &id);
        let decision = entry.find("decision")?.map_or("translate".into(), str);
        if truthy(entry.field("item_id")?) {
            add(id.into_owned(), &decision, &text);
        }
    }
    Ok(result)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn reads_tagged_answers() {
        let parsed = |content| retainpdf_json::to_string(&parse(content).unwrap().into(), &retainpdf_json::Style::utf8(None));
        let one = |id: &str, text: &str| format!(r#""{id}": {{"decision": "translate", "translated_text": "{text}", "final_status": "translated"}}"#);
        // 第二块结尾写坏了，第三块没有结尾
        let content = "<<<ITEM item_id=a>>>\n甲\n<<<END>>>\n<<<ITEM item_id=b>>>\n乙\n<<<END>>\n<<<ITEM item_id=c>>>\n丙";
        assert_eq!(parsed(content), format!("{{{}, {}, {}}}", one("a", "甲"), one("b", "乙"), one("c", "丙")));
        assert_eq!(parsed("<<<ITEM item_id=a>>>甲<<<END>>><<<ITEM item_id=a>>>乙<<<END>>>"), "{}");
        assert_eq!(parsed(r#"{"translations": [{"item_id": "a", "translated_text": "甲"}]}"#), format!("{{{}}}", one("a", "甲")));
        assert!(parse("不是 JSON").is_err());
    }

    #[test]
    fn keeps_only_finished_items_of_a_truncated_answer() {
        let content = "<<<ITEM item_id=a>>>\n甲\n<<<END>>>\n<<<ITEM item_id=b>>>\n乙写了一";
        assert_eq!(closed_prefix(content).unwrap(), "<<<ITEM item_id=a>>>\n甲\n<<<END>>>");
        assert_eq!(closed_prefix("<<<ITEM item_id=a>>>\n甲写了一").unwrap(), "");
    }
}
