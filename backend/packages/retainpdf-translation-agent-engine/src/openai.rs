//! OpenAI 两种协议：agent 发的 Anthropic 请求体换成共用请求层的一次请求，回答再包回 Anthropic 的样子。
//!
//! 各家服务的差异、重试、用量台账都在 `retainpdf-model-client` 里，这里只换算。Anthropic 才有的字段不往下传；
//! 强制用工具交回的请求（通读、审校）换成 `response_format`，系统提示末尾再附上 schema，因为有的服务只能靠提示。
use crate::connection::stop_message;
use retainpdf_json::{array, object, parse, to_string, Object, Style, Value};
use retainpdf_model_client::{Call, Client, Error, Result};
use retainpdf_model_wire::strict_json_schema;
use retainpdf_py::hash::sha256_hex;
use retainpdf_py::{str_or_empty, strip, Py};
use retainpdf_regex::{regex, Flags};
use retainpdf_stage_base::log;
use retainpdf_translation_agent::Stop;
use retainpdf_translation_core::artifacts::{RunDiagnostics, RunSettings};
use retainpdf_translation_workflow::engine::Endpoint;

const TIMEOUT_S: u64 = 300;

pub struct Chat<'a> {
    pub client: &'a Client,
    pub endpoint: &'a Endpoint,
}

impl Chat<'_> {
    pub fn send(&self, body: &Value) -> Result<Value> {
        let Question { messages, format, label, tool } = Question::read(body)?;
        let Endpoint { model, base_url, api_key } = self.endpoint;
        // 每次请求一份，才分得清这一次用了多少 token
        let diagnostics = RunDiagnostics::new(
            RunSettings { provider_family: "agent".into(), model: model.clone(), base_url: base_url.clone(), workers: 1, ..Default::default() },
            None,
        );
        let digest = sha256_hex(to_string(body, &Style { sort_keys: true, ..Style::utf8(None) }).as_bytes());
        let answer = self.client.scoped("agent", array![digest], |unit| {
            self.client.request(&Call {
                messages: &messages,
                api_key,
                model,
                base_url,
                temperature: 0.0,
                format: format.as_ref(),
                timeout_s: TIMEOUT_S,
                label,
                diagnostics: Some(&diagnostics),
                unit,
                ..Default::default()
            })
        });
        let (content, stop_reason) = match answer {
            Ok(content) => (content, "end_turn"),
            // 半截照样交回，agent 把最后一块当没交
            Err(error) => match error.incomplete() {
                Some(incomplete) => {
                    log!("{label}: {error}");
                    (incomplete.partial.clone(), "max_tokens")
                }
                None => return Err(error),
            },
        };
        let summary = Value::from(diagnostics.build_summary());
        let used = |key: &str| summary["token_usage"][key].as_i64().unwrap_or_default();
        let cached = used("prompt_cache_hit_tokens");
        let part = match tool.and_then(|name| Some((name, read_json(&content)?))) {
            Some((name, input)) => object! { "type" => "tool_use", "name" => name, "input" => input },
            None => object! { "type" => "text", "text" => content },
        };
        Ok(object! {
            "content" => array![part],
            "stop_reason" => stop_reason,
            "usage" => object! {
                "input_tokens" => (used("prompt_tokens") - cached).max(0),
                "cache_read_input_tokens" => cached,
                "output_tokens" => used("completion_tokens"),
            },
        })
    }
}

/// 换算好的一次请求。
struct Question {
    messages: Vec<Value>,
    format: Option<Value>,
    label: &'static str,
    /// 要它用哪个工具交回。
    tool: Option<String>,
}

impl Question {
    fn read(body: &Value) -> Result<Self> {
        let tools = body.children("tools")?;
        // 多轮的只读工具换不过来，不能悄悄当成强制交回
        if !tools.is_empty() && (tools.len() != 1 || body["tool_choice"]["type"].as_str() != Some("tool")) {
            return Err(Error::value("agent tool loop (search_book / lookup_term) is not supported over the OpenAI protocol"));
        }
        let mut system = joined(&body["system"], "\n\n");
        let (mut format, mut label, mut name) = (None, "agent-translate", None);
        if let [tool] = &*tools {
            let tool_name = str_or_empty(&tool["name"]).into_owned();
            let empty = Value::from(Object::new());
            let schema = if retainpdf_py::truthy(&tool["input_schema"]) { &tool["input_schema"] } else { &empty };
            if !system.is_empty() {
                system += "\n\n";
            }
            system += &format!(
                "交回方式：不要写别的文字，只输出一个 JSON 对象（不要包在代码块里），它就是 `{tool_name}` 的参数，\
                 符合下面的 JSON Schema：\n{}",
                to_string(schema, &Style::utf8(None))
            );
            // strict 要求每个字段都必填；原样发，OpenAI Responses 会整个拒掉
            let mut schema = strict_json_schema(schema);
            cap_review_reasons(&mut schema);
            let schema = object! { "name" => tool_name.as_str(), "schema" => schema, "strict" => true };
            format = Some(object! { "type" => "json_schema", "json_schema" => schema });
            label = match &*tool_name {
                "submit_reading" => "agent-read",
                "submit_review" => "agent-review",
                _ => label,
            };
            name = Some(tool_name);
        }
        let mut messages = Vec::new();
        if !system.is_empty() {
            messages.push(object! { "role" => "system", "content" => system });
        }
        for message in body.children("messages")?.iter() {
            let role = str_or_empty(&message["role"]);
            let role = if role.is_empty() { "user" } else { &*role };
            messages.push(object! { "role" => role, "content" => joined(&message["content"], "") });
        }
        Ok(Self { messages, format, label, tool: name })
    }
}

/// 一段文字，或者几个文字块接起来。
fn joined(content: &Value, separator: &str) -> String {
    match content {
        Value::String(text) => text.to_string(),
        Value::Array(parts) => {
            let texts: Vec<_> = parts.iter().filter(|part| part.as_object().is_some()).map(|part| str_or_empty(&part["text"])).collect();
            texts.join(separator)
        }
        _ => String::new(),
    }
}

/// 审校的理由限长：小模型拿不准时会在理由里把一句话重复到输出上限，一次白等一分多钟，这一页的审校也作废。
fn cap_review_reasons(schema: &mut Value) {
    const MAX_REASON_CHARS: i64 = 200;
    let path = ["properties", "issues", "items", "properties", "reason"];
    let reason = path.iter().try_fold(schema, |node, key| node.get_mut(key));
    if let Some(reason) = reason.and_then(Value::as_object_mut) {
        reason.insert("maxLength", MAX_REASON_CHARS);
    }
}

/// 回答里的 JSON 对象，去掉写成 null 的字段：strict 下没写的可选字段交回来就是 null。
fn read_json(text: &str) -> Option<Value> {
    let mut text = strip(text);
    let fence = regex!(r"^\s*```(?:json)?\s*(.*?)\s*```\s*$", Flags::DOTALL);
    if let Some(inner) = fence.match_(text).ok().flatten().and_then(|found| found.group(1)) {
        text = inner;
    }
    let data = parse(text).or_else(|error| match (text.find('{'), text.rfind('}')) {
        (Some(start), Some(end)) if start < end => parse(&text[start..=end]),
        _ => Err(error),
    });
    data.ok().filter(|data| data.as_object().is_some()).map(drop_nulls)
}

fn drop_nulls(value: Value) -> Value {
    match value {
        Value::Object(fields) => {
            let kept: Object = fields.into_iter().filter(|(_, value)| !value.is_null()).map(|(key, value)| (key, drop_nulls(value))).collect();
            kept.into()
        }
        Value::Array(items) => items.into_iter().map(drop_nulls).collect(),
        other => other,
    }
}

/// 再发也没用、该停下存进度的错误。
pub fn stop_of(error: &Error) -> Option<(Stop, String)> {
    let status = error.http_status();
    // 先看业务码：429 里的余额用完不是限流
    let stop = if error.is_quota() {
        Stop::QuotaExhausted
    } else if error.is_model_unavailable() {
        Stop::ModelUnavailable
    } else if error.is_region() {
        Stop::RegionUnsupported
    } else if error.is_auth() {
        Stop::AuthFailed
    } else if status.is_none() && error.is_connection() {
        Stop::NetworkFailed
    } else if error.is_connection() || matches!(status, Some(429 | 500 | 502..=504 | 529)) {
        Stop::RateLimited
    } else {
        return None;
    };
    Some((stop, stop_message(status, error, stop)))
}
