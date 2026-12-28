//! 整段收的回答：文字、用量（一律换成 OpenAI Chat 的样子）、服务商拒了哪个字段。
use crate::Result;
use retainpdf_json::{object, Value};
use retainpdf_py::{int, is_number, items_or_empty, prefix, str, str_or_empty, strip, Error, Py};

/// 计数；没给、不是数的算 0。
fn count(value: &Value) -> Result<i64> {
    Ok(if is_number(value) { int(value)?.as_i64().unwrap_or(i64::MAX) } else { 0 })
}

fn texts(parts: &Value, kind: &str, key: &str) -> Result<Vec<String>> {
    let parts = items_or_empty(parts)?;
    let wanted = parts.iter().filter(|part| part["type"].as_str() == Some(kind));
    wanted.map(|part| Ok(part.text(key)?.into_owned())).collect()
}

/// `output` 里各条消息的某种片段。
fn message_texts(reply: &Value, kind: &str, key: &str) -> Result<Vec<String>> {
    let mut out = Vec::new();
    for item in items_or_empty(&reply["output"])?.iter().filter(|item| item["type"].as_str() == Some("message")) {
        out.extend(texts(&item["content"], kind, key)?);
    }
    Ok(out)
}

/// 已经写出来的文字，没写完的也算。
pub fn responses_text(reply: &Value) -> Result<String> {
    Ok(message_texts(reply, "output_text", "text")?.concat())
}

/// 回答的文字；拒答、出错、没有文字是 `ValueError`。
pub fn responses_reply(reply: &Value) -> Result<String> {
    let error = reply.field("error")?;
    if error.as_object().is_some_and(|error| !error.is_empty()) {
        let text = format!("Responses API error: {} {}", str_or_empty(&error["code"]), str_or_empty(&error["message"]));
        return Err(Error::value(strip(&text)));
    }
    let text = responses_text(reply)?;
    if !strip(&text).is_empty() {
        return Ok(text);
    }
    let refusals = message_texts(reply, "refusal", "refusal")?;
    if !refusals.is_empty() {
        return Err(Error::value(format!("Responses API refused: {}", prefix(&refusals.join(" "), 200))));
    }
    let (status, reason) = (str(&reply["status"]), str(&reply["incomplete_details"]["reason"]));
    Err(Error::value(format!("Responses API returned no text (status={status}, reason={reason}).")))
}

/// 没报用量是 `None`。
pub fn responses_usage(reply: &Value) -> Result<Option<Value>> {
    let usage = reply.field("usage")?;
    if usage.as_object().is_none() {
        return Ok(None);
    }
    let (prompt, completion) = (count(&usage["input_tokens"])?, count(&usage["output_tokens"])?);
    let cached = count(&usage["input_tokens_details"]["cached_tokens"])?;
    let total = count(&usage["total_tokens"])?;
    let mut out = object! {
        "prompt_tokens" => prompt,
        "completion_tokens" => completion,
        "total_tokens" => if total == 0 { prompt.saturating_add(completion) } else { total },
        "prompt_cache_hit_tokens" => cached,
        "prompt_cache_miss_tokens" => prompt.saturating_sub(cached),
    };
    let reasoning = count(&usage["output_tokens_details"]["reasoning_tokens"])?;
    if reasoning != 0 {
        out.set("completion_tokens_details", object! { "reasoning_tokens" => reasoning })?;
    }
    Ok(Some(out))
}

pub fn anthropic_text(reply: &Value) -> Result<String> {
    Ok(texts(&reply["content"], "text", "text")?.concat())
}

/// 回答的文字；没有文字是 `ValueError`。
pub fn anthropic_reply(reply: &Value) -> Result<String> {
    if reply.field("content")?.as_array().is_none() {
        return Err(Error::value("Anthropic response has no content blocks."));
    }
    let text = anthropic_text(reply)?;
    if strip(&text).is_empty() {
        let reason = str(&reply["stop_reason"]);
        return Err(Error::value(format!("Anthropic response contained no text (stop_reason={reason}).")));
    }
    Ok(text)
}

/// 没报用量是 `None`。输入加上了读写缓存的那些。
pub fn anthropic_usage(reply: &Value) -> Result<Option<Value>> {
    let usage = reply.field("usage")?;
    if usage.as_object().is_none() {
        return Ok(None);
    }
    let (read, write) = (count(&usage["cache_read_input_tokens"])?, count(&usage["cache_creation_input_tokens"])?);
    let prompt = count(&usage["input_tokens"])?.saturating_add(write).saturating_add(read);
    let completion = count(&usage["output_tokens"])?;
    Ok(Some(object! {
        "prompt_tokens" => prompt,
        "completion_tokens" => completion,
        "total_tokens" => prompt.saturating_add(completion),
        "prompt_cache_hit_tokens" => read,
        "prompt_cache_miss_tokens" => prompt.saturating_sub(read),
        "prompt_cache_write_tokens" => write,
    }))
}

/// 400 是不是在说不收 `temperature`。光出现这个词不算：网关会把支持的参数列一遍，误判一次这个模型就再也不带它了。
pub fn looks_like_temperature_rejection(text: &str) -> bool {
    let text = text.to_lowercase();
    let refused = ["deprecat", "unsupported", "not supported", "does not support", "not allowed", "only the default", "cannot"];
    text.contains("temperature") && refused.iter().any(|word| text.contains(word))
}

/// 400 是不是在说不收思考字段。
pub fn looks_like_thinking_rejection(text: &str) -> bool {
    let text = text.to_lowercase();
    // 严格的服务只报字段名，所以 chat_template_kwargs 也算
    ["thinking", "reasoning", "effort", "output_config", "budget", "chat_template_kwargs"].iter().any(|word| text.contains(word))
}

#[cfg(test)]
mod tests {
    use super::*;
    use retainpdf_json::parse;

    #[test]
    fn a_refusal_is_an_error_with_the_reason() {
        let reply = parse(r#"{"output": [{"type": "message", "content": [{"type": "refusal", "refusal": "no"}]}]}"#).unwrap();
        assert_eq!(responses_reply(&reply).unwrap_err().message, "Responses API refused: no");
        let empty = parse(r#"{"status": "incomplete"}"#).unwrap();
        assert_eq!(responses_reply(&empty).unwrap_err().message, "Responses API returned no text (status=incomplete, reason=None).");
    }

    #[test]
    fn usage_counts_the_cache_as_input() {
        let reply = parse(r#"{"usage": {"input_tokens": 5, "output_tokens": 2, "cache_read_input_tokens": 100}}"#).unwrap();
        let usage = anthropic_usage(&reply).unwrap().unwrap();
        assert_eq!((usage["prompt_tokens"].as_i64(), usage["prompt_cache_miss_tokens"].as_i64()), (Some(105), Some(5)));
    }

    #[test]
    fn listing_the_parameters_is_not_a_rejection() {
        assert!(looks_like_temperature_rejection("`temperature` is deprecated for this model"));
        assert!(!looks_like_temperature_rejection("supported: temperature, top_p"));
    }
}
