//! 模型回来的结果：可能是对象、一段文字，也可能是文字里裹着 JSON 壳。
use crate::status::PARTIALLY_TRANSLATED;
use retainpdf_json::{Object, Value};
use retainpdf_py::{dict, str_or_empty, strip, truthy, Py, Result};
use retainpdf_regex::{regex, Flags};

fn is_json_shell(text: &str) -> bool {
    text.starts_with('{') && (text.contains("translated_text") || text.contains("translations"))
}

/// `{"translated_text": …}` 或 `{"translations": [只有一条]}` 剥成（决定，译文）；不是这种壳是 `None`。
pub(super) fn unwrap_json_translated_text(text: &str) -> Option<(String, String)> {
    let text = strip(text);
    let shell = retainpdf_json::parse(text).ok().filter(|_| is_json_shell(text))?;
    let entry = match shell.as_object()?.get("translated_text") {
        Some(_) => &shell,
        None => match shell.get("translations")?.as_array()? {
            [only] if only.as_object().is_some() => only,
            _ => return None,
        },
    };
    entry_fields(entry).ok()
}

fn entry_fields(entry: &Value) -> Result<(String, String)> {
    let decision = entry.trimmed("decision")?;
    Ok((if decision.is_empty() { "translate".into() } else { decision }, entry.trimmed("translated_text")?))
}

/// （决定，译文）；决定没写就是 `translate`。
pub fn normalize_result_entry(result: &Value) -> Result<(String, String)> {
    if result.as_object().is_some() {
        return entry_fields(result);
    }
    let text = str_or_empty(result);
    Ok(unwrap_json_translated_text(&text).unwrap_or_else(|| ("translate".into(), strip(&text).into())))
}

/// 结果里译文以外的东西，总是对象。
pub(super) fn result_metadata(result: &Value) -> Value {
    if result.as_object().is_some() {
        return result.clone();
    }
    let text = str_or_empty(result);
    let text = strip(&text);
    let shell = if is_json_shell(text) { retainpdf_json::parse(text).ok() } else { None };
    shell.filter(|shell| shell.as_object().is_some()).unwrap_or_else(|| Object::new().into())
}

/// 模型把想的过程写进了译文：找出它最后定的那一句。不像这种情况是 `None`。
pub fn salvage_reasoning_leak(text: &str) -> Result<Option<String>> {
    const MARKERS: &[&str] = &[
        "保持简洁", "按照规则", "因此输出", "综上，输出", "注意：原文", "译文也应保留", "为保准确", "更简洁", "我选择", "可以译为", "可译为",
    ];
    let text = strip(text);
    if MARKERS.iter().filter(|marker| text.contains(*marker)).count() < 2 {
        return Ok(None);
    }
    let length = text.chars().count() as f64;
    for pattern in [
        regex!(r"(?:综上，输出。?|因此输出：?)\s*(?P<text>.+?)\s*$", Flags::DOTALL),
        regex!(r"输出[:：]\s*(?P<text>.+?)\s*$", Flags::DOTALL),
        regex!("我选择[:：]\\s*[\"“](?P<text>[^\"”\\n]+)[\"”]", Flags::DOTALL),
        regex!(r"我选择[:：]\s*(?P<text>[^\n。]+)", Flags::DOTALL),
    ] {
        let Some(found) = pattern.search(text)? else { continue };
        let line = retainpdf_py::lines(strip(found.name("text").unwrap_or_default())).next().unwrap_or_default();
        let line = strip(line).trim_matches(['"', '“', '”']);
        if !line.is_empty() && (line.chars().count() as f64) < (length * 0.35).max(180.0) {
            return Ok(Some(line.into()));
        }
    }
    for quoted in regex!("[\"“]([^\"”\\n]{4,180})[\"”]").findall(text)?.iter().rev() {
        let quoted = strip(quoted[1..].first().copied().unwrap_or(quoted[0]));
        if quoted.contains(|char| ('\u{4e00}'..='\u{9fff}').contains(&char)) && regex!(r"[A-Za-z]{4,}").search(quoted)?.is_none() {
            return Ok(Some(quoted.into()));
        }
    }
    Ok(None)
}

/// 清掉译文里漏出来的思考过程；清过的在 `metadata` 里记成部分译出。
pub fn with_sanitized_translation(text: String, metadata: Value) -> Result<(String, Value)> {
    match salvage_reasoning_leak(&text)? {
        Some(cleaned) => Ok((cleaned, degraded(metadata, "reasoning_leak_salvaged", None)?)),
        None => Ok((text, metadata)),
    }
}

/// 记下译文打了折扣、为什么。
pub(super) fn degraded(mut metadata: Value, reason: &str, detail: Option<(&str, Value)>) -> Result<Value> {
    let recorded = metadata.field("translation_diagnostics")?;
    let mut diagnostics = if truthy(recorded) { dict(recorded)? } else { Object::new() };
    diagnostics.insert("degradation_reason", reason);
    diagnostics.insert("final_status", PARTIALLY_TRANSLATED);
    if let Some((key, value)) = detail {
        diagnostics.insert(key, value);
    }
    metadata.set("translation_diagnostics", diagnostics)?;
    metadata.set("final_status", PARTIALLY_TRANSLATED)?;
    Ok(metadata)
}
