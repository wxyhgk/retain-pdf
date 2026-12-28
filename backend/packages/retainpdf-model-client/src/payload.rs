//! 一块的翻译结果，和日志里的摘录。
use retainpdf_json::{object, Value};
use retainpdf_py::{prefix, squeeze, str_or_empty, strip};

pub const KEEP_ORIGIN_LABEL: &str = "keep_origin";
/// 占位符怎么也对不上，内部先保留原文。
pub const INTERNAL_PLACEHOLDER_DEGRADED_REASON: &str = "placeholder_unstable";

/// 模型写的「翻不翻」，说法不统一。
pub fn normalize_decision(value: &str) -> &'static str {
    match &*strip(value).to_lowercase().replace('-', "_") {
        "keep" | "skip" | "no_translate" | "keeporigin" | KEEP_ORIGIN_LABEL => KEEP_ORIGIN_LABEL,
        _ => "translate",
    }
}

pub fn result_entry(decision: &str, translated_text: &str) -> Value {
    let decision = normalize_decision(decision);
    let (text, status) = if decision == KEEP_ORIGIN_LABEL { ("", "kept_origin") } else { (strip(translated_text), "translated") };
    object! { "decision" => decision, "translated_text" => text, "final_status" => status }
}

pub fn is_internal_placeholder_degraded(result: &Value) -> bool {
    str_or_empty(&result["_internal_reason"]) == INTERNAL_PLACEHOLDER_DEGRADED_REASON
}

/// 压成一行，最多 `limit` 个字。
pub fn text_preview(text: &str, limit: usize) -> String {
    let text = squeeze(text);
    if prefix(&text, limit).len() == text.len() {
        return text;
    }
    format!("{}…", prefix(&text, limit.saturating_sub(1)).trim_end())
}
