//! Anthropic Messages 和 OpenAI Chat 互转：一本书翻到一半换到另一种接口的备用时用，客户端那边看不出来换过。
//!
//! 只管我们客户端会发的那些：文字、图片、强制用一个工具交回、要 JSON、流式。换不过来的（多轮工具）回 `None`，就不换那一家。
//! 思考字段各家不同，一律不带过去，按新的那家重新定。

use serde_json::{json, Map, Value};

use crate::keys::quiet_thinking;
use crate::proxy::Upstream;
use crate::store::Route;

type Body = Map<String, Value>;

const MAX_TOKENS: i64 = 16384;
/// Claude 的思考算在 `max_tokens` 里，客户端给的上限没算这一份。
const ROOM_TO_THINK: i64 = 8192;
/// 太短的缓存不上，白付写入的加价（和客户端同一条线）。
const CACHE_CHARS: usize = 800;

/// 换好的请求，和把回答换回去要记得的事。
#[derive(Debug)]
pub struct Converted {
    pub body: Body,
    back: Back,
}

#[derive(Debug, PartialEq)]
enum Back {
    /// 客户端说的是 Anthropic；要它用哪个工具交回。
    Anthropic { tool: Option<String> },
    /// 客户端说的是 OpenAI Chat。
    Chat { stream: bool, json: bool },
}

pub fn request(from: Upstream, route: &Route, body: &Body) -> Option<Converted> {
    let mut converted = match (from, route.protocol.as_str()) {
        (Upstream::AnthropicMessages, "openai") => to_chat(&route.base_url, body)?,
        (Upstream::OpenAiChat, "anthropic") => to_anthropic(&route.model, body)?,
        _ => return None,
    };
    converted.body.insert("model".into(), route.model.clone().into());
    if route.protocol == "openai" {
        quiet_thinking(&route.base_url, &mut converted.body);
    }
    Some(converted)
}

fn is_type(value: &Value, kind: &str) -> bool {
    value["type"] == kind
}

/// 一段文字，或者只有文字的几块。
fn plain(content: &Value, separator: &str) -> Option<String> {
    match content {
        Value::Null => Some(String::new()),
        Value::String(text) => Some(text.clone()),
        Value::Array(parts) => {
            let texts: Option<Vec<_>> = parts.iter().map(|part| is_type(part, "text").then(|| part["text"].as_str())?).collect();
            Some(texts?.join(separator))
        }
        _ => None,
    }
}

fn json_only(schema: &Value) -> String {
    let only = "只输出一个 JSON 对象，不要输出 JSON 以外的任何内容，也不要包在代码块里。";
    if schema.is_object() { format!("{only}这个对象必须符合下面的 JSON Schema：\n{schema}") } else { only.into() }
}

/// 去掉包在外面的代码块。
fn unfenced(text: &str) -> &str {
    let text = text.trim();
    let inner = text.strip_prefix("```").and_then(|rest| rest.strip_suffix("```"));
    inner.map_or(text, |inner| inner.strip_prefix("json").unwrap_or(inner).trim())
}

// ── Anthropic → OpenAI Chat ─────────────────────────────────────────────────

fn to_chat(base_url: &str, body: &Body) -> Option<Converted> {
    let get = |key: &str| body.get(key).unwrap_or(&Value::Null);
    let mut system = plain(get("system"), "\n\n")?;
    let tool = match get("tools").as_array().map(Vec::as_slice).unwrap_or_default() {
        [] => None,
        // 智谱不支持指定用哪个工具，所以都改成要一个 JSON
        [tool] if is_type(get("tool_choice"), "tool") => {
            system += &format!("\n\n交回方式：{}", json_only(&tool["input_schema"]));
            Some(tool["name"].as_str()?.to_owned())
        }
        _ => return None,
    };
    let mut messages = Vec::new();
    if !system.trim().is_empty() {
        messages.push(json!({ "role": "system", "content": system.trim() }));
    }
    for message in get("messages").as_array()? {
        let content = match plain(&message["content"], "\n\n") {
            Some(text) => Value::String(text),
            None => message["content"].as_array()?.iter().map(chat_part).collect::<Option<Vec<_>>>()?.into(),
        };
        messages.push(json!({ "role": message["role"], "content": content }));
    }
    let mut out = Body::new();
    out.insert("messages".into(), messages.into());
    let is_openai = base_url.contains("//api.openai.com/");
    let limit = if is_openai { "max_completion_tokens" } else { "max_tokens" };
    out.insert(limit.into(), get("max_tokens").as_i64().unwrap_or(MAX_TOKENS).into());
    // OpenAI 的推理模型不收 temperature
    if let (Some(temperature), false) = (body.get("temperature"), is_openai) {
        out.insert("temperature".into(), temperature.clone());
    }
    if tool.is_some() {
        out.insert("response_format".into(), json!({ "type": "json_object" }));
    }
    Some(Converted { body: out, back: Back::Anthropic { tool } })
}

fn chat_part(part: &Value) -> Option<Value> {
    let source = &part["source"];
    let url = match (part["type"].as_str()?, source["type"].as_str()) {
        ("text", _) => return Some(json!({ "type": "text", "text": part["text"] })),
        ("image", Some("base64")) => format!("data:{};base64,{}", source["media_type"].as_str()?, source["data"].as_str()?),
        ("image", Some("url")) => source["url"].as_str()?.to_owned(),
        _ => return None,
    };
    Some(json!({ "type": "image_url", "image_url": { "url": url } }))
}

// ── OpenAI Chat → Anthropic ─────────────────────────────────────────────────

fn to_anthropic(model: &str, body: &Body) -> Option<Converted> {
    let get = |key: &str| body.get(key).unwrap_or(&Value::Null);
    if body.contains_key("tools") {
        return None;
    }
    let (mut system, mut messages) = (Vec::new(), Vec::new());
    for message in get("messages").as_array()? {
        match message["role"].as_str()? {
            "system" | "developer" => system.push(plain(&message["content"], "\n\n")?),
            role @ ("user" | "assistant") => {
                let content = match plain(&message["content"], "\n\n") {
                    Some(text) => Value::String(text),
                    None => message["content"].as_array()?.iter().map(anthropic_part).collect::<Option<Vec<_>>>()?.into(),
                };
                messages.push(json!({ "role": role, "content": content }));
            }
            _ => return None,
        }
    }
    if messages.first().is_none_or(|first| first["role"] != "user") {
        messages.insert(0, json!({ "role": "user", "content": "请按系统说明处理。" }));
    }
    let format = get("response_format");
    let wants_json = is_type(format, "json_object") || is_type(format, "json_schema");
    if wants_json {
        system.push(json_only(&format["json_schema"]["schema"]));
    }
    let mut system: Vec<Value> = system.iter().filter(|text| !text.trim().is_empty()).map(|text| json!({ "type": "text", "text": text })).collect();
    if let Some(first) = system.first_mut().filter(|first| first["text"].as_str().is_some_and(|text| text.chars().count() >= CACHE_CHARS)) {
        first["cache_control"] = json!({ "type": "ephemeral" });
    }
    let mut out = Body::new();
    if !system.is_empty() {
        out.insert("system".into(), system.into());
    }
    out.insert("messages".into(), messages.into());
    let limit = get("max_tokens").as_i64().or(get("max_completion_tokens").as_i64());
    out.insert("max_tokens".into(), limit.map_or(MAX_TOKENS, |limit| limit + ROOM_TO_THINK).into());
    // 和客户端直接用它时同一档；temperature 不带，思考时只收默认的
    if model.contains("claude-haiku-5-5") {
        out.insert("thinking".into(), json!({ "type": "adaptive" }));
        out.insert("output_config".into(), json!({ "effort": "low" }));
    }
    Some(Converted { body: out, back: Back::Chat { stream: get("stream") == true, json: wants_json } })
}

fn anthropic_part(part: &Value) -> Option<Value> {
    if is_type(part, "text") {
        return Some(json!({ "type": "text", "text": part["text"] }));
    }
    let url = is_type(part, "image_url").then(|| part["image_url"]["url"].as_str().or(part["image_url"].as_str()))??;
    let inline = url.strip_prefix("data:").and_then(|rest| rest.split_once(";base64,"));
    let source = match inline {
        Some((media_type, data)) => json!({ "type": "base64", "media_type": media_type, "data": data }),
        None => json!({ "type": "url", "url": url }),
    };
    Some(json!({ "type": "image", "source": source }))
}

// ── 回答换回去 ──────────────────────────────────────────────────────────────

/// 换回客户端那种写法：内容类型和正文。读不懂的是 `None`。
pub fn answer(converted: &Converted, model: &str, bytes: &[u8]) -> Option<(&'static str, Vec<u8>)> {
    let reply: Value = serde_json::from_slice(bytes).ok()?;
    match &converted.back {
        Back::Anthropic { tool } => Some(("application/json", from_chat(&reply, tool.as_deref(), model)?.to_string().into_bytes())),
        Back::Chat { stream, json } => {
            let (text, finish, usage) = from_anthropic(&reply, *json)?;
            let shell = |object: &str, choices: Value, usage: &Value| {
                json!({ "id": reply["id"], "object": object, "created": 0, "model": model, "choices": choices, "usage": usage })
            };
            if !stream {
                let choice = json!([{ "index": 0, "message": { "role": "assistant", "content": text }, "finish_reason": finish }]);
                return Some(("application/json", shell("chat.completion", choice, &usage).to_string().into_bytes()));
            }
            let choice = json!([{ "index": 0, "delta": { "role": "assistant", "content": text }, "finish_reason": finish }]);
            let events = [shell("chat.completion.chunk", choice, &Value::Null), shell("chat.completion.chunk", json!([]), &usage)];
            let events: String = events.iter().map(|event| format!("data: {event}\n\n")).collect();
            Some(("text/event-stream; charset=utf-8", format!("{events}data: [DONE]\n\n").into_bytes()))
        }
    }
}

fn from_chat(reply: &Value, tool: Option<&str>, model: &str) -> Option<Value> {
    let choice = reply["choices"].get(0)?;
    let text = choice["message"]["content"].as_str().unwrap_or_default();
    let input = tool.and_then(|name| Some((name, serde_json::from_str::<Value>(unfenced(text)).ok().filter(Value::is_object)?)));
    let stop = match choice["finish_reason"].as_str().unwrap_or("stop") {
        "length" | "model_context_window_exceeded" => "max_tokens",
        "content_filter" | "sensitive" => "refusal",
        // 对方自己断了：当没写完，不能当成写完了
        "insufficient_system_resource" | "network_error" => "max_tokens",
        _ if input.is_some() => "tool_use",
        _ => "end_turn",
    };
    let content = match input {
        Some((name, input)) => json!([{ "type": "tool_use", "id": "toolu_relay", "name": name, "input": input }]),
        None => json!([{ "type": "text", "text": text }]),
    };
    let usage = &reply["usage"];
    let count = |value: &Value| value.as_i64().unwrap_or(0);
    let cached = count(&usage["prompt_tokens_details"]["cached_tokens"]).max(count(&usage["prompt_cache_hit_tokens"]));
    Some(json!({
        "id": reply["id"], "type": "message", "role": "assistant", "model": model, "content": content, "stop_reason": stop, "stop_sequence": null,
        "usage": {
            "input_tokens": (count(&usage["prompt_tokens"]) - cached).max(0), "cache_read_input_tokens": cached, "cache_creation_input_tokens": 0,
            "output_tokens": count(&usage["completion_tokens"]),
        },
    }))
}

/// 文字、`finish_reason`、用量。
fn from_anthropic(reply: &Value, json: bool) -> Option<(String, &'static str, Value)> {
    let parts = reply["content"].as_array()?;
    let text: String = parts.iter().filter(|part| is_type(part, "text")).filter_map(|part| part["text"].as_str()).collect();
    let text = if json { unfenced(&text).to_owned() } else { text };
    let finish = match reply["stop_reason"].as_str().unwrap_or("end_turn") {
        "max_tokens" | "model_context_window_exceeded" => "length",
        "refusal" => "content_filter",
        _ => "stop",
    };
    let count = |key: &str| reply["usage"][key].as_i64().unwrap_or(0);
    let cached = count("cache_read_input_tokens");
    let (prompt, output) = (count("input_tokens") + count("cache_creation_input_tokens") + cached, count("output_tokens"));
    let usage = json!({
        "prompt_tokens": prompt, "completion_tokens": output, "total_tokens": prompt + output, "prompt_tokens_details": { "cached_tokens": cached },
    });
    Some((text, finish, usage))
}

#[cfg(test)]
mod tests {
    use super::*;

    const ZHIPU: &str = "https://open.bigmodel.cn/api/paas/v4";

    fn convert(from: Upstream, protocol: &str, base_url: &str, model: &str, body: Value) -> Option<Converted> {
        let route = Route {
            tier: "classic".into(), protocol: protocol.into(), base_url: base_url.into(), model: model.into(), key_env: "K".into(), per_page_tokens: 1,
        };
        request(from, &route, body.as_object().unwrap())
    }

    fn back(converted: &Converted, reply: Value) -> Value {
        serde_json::from_slice(&answer(converted, "m", reply.to_string().as_bytes()).unwrap().1).unwrap()
    }

    #[test]
    fn a_claude_request_becomes_a_chat_one() {
        let body = json!({
            "model": "claude-haiku-5-5", "max_tokens": 16384, "thinking": { "type": "adaptive" }, "output_config": { "effort": "low" },
            "system": [{ "type": "text", "text": "规则", "cache_control": { "type": "ephemeral" } }, { "type": "text", "text": "再一条" }],
            "messages": [{ "role": "user", "content": [
                { "type": "text", "text": "看图" }, { "type": "image", "source": { "type": "base64", "media_type": "image/png", "data": "QUJD" } },
            ] }],
        });
        let converted = convert(Upstream::AnthropicMessages, "openai", ZHIPU, "glm-5.3-flash", body).unwrap();
        assert_eq!(Value::Object(converted.body.clone()), json!({
            "model": "glm-5.3-flash", "max_tokens": 16384, "reasoning_effort": "low",
            "messages": [{ "role": "system", "content": "规则\n\n再一条" }, { "role": "user", "content": [
                { "type": "text", "text": "看图" }, { "type": "image_url", "image_url": { "url": "data:image/png;base64,QUJD" } },
            ] }],
        }));
        let reply = json!({ "choices": [{ "message": { "content": "译文" }, "finish_reason": "length" }],
            "usage": { "prompt_tokens": 100, "completion_tokens": 7, "prompt_tokens_details": { "cached_tokens": 60 } } });
        let reply = back(&converted, reply);
        assert_eq!((&reply["content"][0]["text"], &reply["stop_reason"]), (&json!("译文"), &json!("max_tokens")));
        assert_eq!((&reply["usage"]["input_tokens"], &reply["usage"]["cache_read_input_tokens"], &reply["usage"]["output_tokens"]), (&json!(40), &json!(60), &json!(7)));
    }

    #[test]
    fn a_forced_tool_is_asked_for_as_json_and_handed_back_as_the_tool() {
        let body = |choice: Value| json!({
            "system": "审校", "messages": [{ "role": "user", "content": "一页" }], "tool_choice": choice,
            "tools": [{ "name": "submit_review", "input_schema": { "type": "object", "required": ["issues"] } }],
        });
        let converted = convert(Upstream::AnthropicMessages, "openai", ZHIPU, "g", body(json!({ "type": "tool", "name": "submit_review" }))).unwrap();
        assert_eq!(converted.body["response_format"], json!({ "type": "json_object" }));
        assert!(converted.body["messages"][0]["content"].as_str().unwrap().contains(r#""required":["issues"]"#));
        assert!(!converted.body.contains_key("tools"));
        let said = |text: &str| back(&converted, json!({ "choices": [{ "message": { "content": text }, "finish_reason": "stop" }] }));
        for text in ["{\"issues\": []}", "```json\n{\"issues\": []}\n```"] {
            let reply = said(text);
            assert_eq!((&reply["stop_reason"], &reply["content"][0]["name"]), (&json!("tool_use"), &json!("submit_review")));
            assert_eq!(reply["content"][0]["input"], json!({ "issues": [] }));
        }
        assert_eq!(said("不会")["content"][0]["type"], "text");
        assert!(convert(Upstream::AnthropicMessages, "openai", ZHIPU, "g", body(json!({ "type": "auto" }))).is_none(), "多轮工具换不过来");
    }

    #[test]
    fn a_chat_request_becomes_a_claude_one() {
        let long = "规".repeat(CACHE_CHARS);
        let body = json!({
            "model": "glm-5.3-flash", "temperature": 0.0, "stream": true, "stream_options": { "include_usage": true }, "enable_thinking": false,
            "messages": [{ "role": "system", "content": long }, { "role": "user", "content": "hi" }],
            "response_format": { "type": "json_schema", "json_schema": { "name": "r", "schema": { "type": "object" } } },
        });
        let converted = convert(Upstream::OpenAiChat, "anthropic", "https://api.anthropic.com/v1", "claude-haiku-5-5", body).unwrap();
        let system = &converted.body["system"];
        assert_eq!(system[0]["cache_control"]["type"], "ephemeral");
        assert!(system[1]["text"].as_str().unwrap().ends_with("JSON Schema：\n{\"type\":\"object\"}"));
        assert_eq!(converted.body["output_config"]["effort"], "low");
        for gone in ["temperature", "stream", "stream_options", "enable_thinking", "response_format"] {
            assert!(!converted.body.contains_key(gone), "{gone}");
        }
        let reply = json!({ "content": [{ "type": "thinking", "thinking": "" }, { "type": "text", "text": "```json\n{\"a\": 1}\n```" }], "stop_reason": "end_turn",
            "usage": { "input_tokens": 5, "cache_read_input_tokens": 90, "cache_creation_input_tokens": 10, "output_tokens": 3 } });
        let (kind, bytes) = answer(&converted, "m", reply.to_string().as_bytes()).unwrap();
        assert!(kind.starts_with("text/event-stream"));
        let text = String::from_utf8(bytes).unwrap();
        let events: Vec<&str> = text.split("\n\n").filter_map(|event| event.strip_prefix("data: ")).collect();
        let [first, last, "[DONE]"] = events[..] else { panic!("{text}") };
        let (first, last): (Value, Value) = (serde_json::from_str(first).unwrap(), serde_json::from_str(last).unwrap());
        assert_eq!((&first["choices"][0]["delta"]["content"], &first["choices"][0]["finish_reason"]), (&json!("{\"a\": 1}"), &json!("stop")));
        assert_eq!((&last["usage"]["prompt_tokens"], &last["usage"]["prompt_tokens_details"]["cached_tokens"]), (&json!(105), &json!(90)));
    }

    #[test]
    fn only_claude_and_chat_convert() {
        let body = json!({ "messages": [{ "role": "user", "content": "hi" }] });
        assert!(convert(Upstream::OpenAiResponses, "anthropic", "", "m", body.clone()).is_none());
        assert!(convert(Upstream::GlmOcr, "openai", "", "m", body.clone()).is_none());
        let openai = convert(Upstream::AnthropicMessages, "openai", "https://api.openai.com/v1", "gpt-5.5", body).unwrap();
        assert_eq!(openai.body["max_completion_tokens"], MAX_TOKENS);
    }
}
