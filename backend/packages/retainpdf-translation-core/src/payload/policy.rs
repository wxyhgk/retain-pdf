//! 一块要不要翻、翻成什么样了：标签、`final_status`、诊断。
use super::units::clear_translation_fields;
use crate::hash::sha256;
use crate::status::{FAILED, KEPT_ORIGIN, PARTIALLY_TRANSLATED, TRANSLATED};
use retainpdf_json::{object, to_string, Object, Style, Value};
use retainpdf_py::{dict, list, or_empty, strip, truthy, Py, Result};

pub const KEEP_ORIGIN_LABEL: &str = "skip_model_keep_origin";
/// 精翻在页面策略之后自己标的保留原文。页面策略不会再标它们，续跑时不能打回「要翻」，不然断点会报 regressed。
pub const ENGINE_KEEP_ORIGIN_LABELS: &[&str] =
    &["skip_no_prose", "skip_citation_only", "skip_running_header", "skip_back_matter_index"];
/// 以它们开头的标签，重新定策略时先清掉。
pub const RESETTABLE_LABEL_PREFIXES: &[&str] = &["skip_", "code", "review", "translate"];

pub fn preserve_source_as_translation(item: &mut Value) -> Result<()> {
    let source = item.trimmed("source_text")?;
    let protected = item.trimmed("protected_source_text")?;
    let protected = if truthy(item.field("protected_source_text")?) { protected } else { source.clone() };
    item.set("translation_unit_protected_translated_text", protected.as_str())?;
    item.set("translation_unit_translated_text", source.as_str())?;
    item.set("protected_translated_text", protected)?;
    item.set("translated_text", source)
}

/// 按策略不翻，清掉译文，状态是保留原文。
pub fn mark_policy_skip(item: &mut Value, label: &str, skip_reason: &str) -> Result<()> {
    item.set("classification_label", strip(label))?;
    item.set("should_translate", false)?;
    item.set("skip_reason", skip_reason)?;
    clear_translation_fields(item)?;
    set_final_status(item, KEPT_ORIGIN)
}

/// 模型说保留原文。
pub fn mark_keep_origin(item: &mut Value) -> Result<()> {
    mark_policy_skip(item, KEEP_ORIGIN_LABEL, KEEP_ORIGIN_LABEL)
}

pub fn mark_translation_required(item: &mut Value, label: &str) -> Result<()> {
    item.set("classification_label", label)?;
    item.set("should_translate", true)?;
    item.set("skip_reason", "")
}

/// `metadata` 是模型那边带回来的诊断，没有就给 null。
pub fn mark_translation_failed(item: &mut Value, metadata: &Value) -> Result<()> {
    mark_translation_required(item, "")?;
    set_final_status(item, FAILED)?;
    clear_translation_fields(item)?;
    if let Some(mut diagnostics) = result_diagnostics(metadata, item)? {
        diagnostics.insert("final_status", FAILED);
        item.set("translation_diagnostics", diagnostics)?;
    }
    Ok(())
}

/// 结果里带的诊断，补上块号、页码；没有是 `None`。
pub(super) fn result_diagnostics(metadata: &Value, item: &Value) -> Result<Option<Object>> {
    let mut diagnostics = dict(or_empty(metadata).field("translation_diagnostics")?)?;
    if diagnostics.is_empty() {
        return Ok(None);
    }
    diagnostics.insert("item_id", item.find("item_id")?.cloned().unwrap_or_else(|| "".into()));
    let page = item.field("page_idx")?;
    if !page.is_null() {
        diagnostics.insert("page_idx", page.clone());
    }
    Ok(Some(diagnostics))
}

/// `final_status` 只从这里改。成功的译文不该再变成失败；真这样写了也照写，在诊断里留一笔。
pub fn set_final_status(item: &mut Value, status: &str) -> Result<()> {
    let previous = item.text("final_status")?;
    let violation = if !matches!(status, "" | TRANSLATED | PARTIALLY_TRANSLATED | FAILED | KEPT_ORIGIN) {
        Some(format!("unknown_status:{status}"))
    } else if status == FAILED && matches!(&*previous, TRANSLATED | PARTIALLY_TRANSLATED) {
        Some(format!("demotion:{previous}->{status}"))
    } else {
        None
    };
    if let Some(violation) = violation {
        let mut diagnostics = Value::from(dict(item.field("translation_diagnostics")?)?);
        let mut violations = list(diagnostics.field("final_status_violations")?)?;
        violations.push(violation.into());
        diagnostics.set("final_status_violations", violations)?;
        item.set("translation_diagnostics", diagnostics)?;
    }
    item.set("final_status", status)
}

/// 补进诊断：同名的盖掉，同时在 `history` 里按阶段留一条，前面的经过不丢。
pub fn record_translation_diagnostics(item: &mut Value, stage: &str, updates: &Object) -> Result<()> {
    let mut diagnostics = Value::from(dict(item.field("translation_diagnostics")?)?);
    let mut step = object! { "stage" => stage };
    for (key, value) in updates.iter() {
        diagnostics.set(key, value.clone())?;
        step.set(key, value.clone())?;
    }
    let mut history = list(diagnostics.field("history")?)?;
    history.push(step);
    diagnostics.set("history", history)?;
    item.set("translation_diagnostics", diagnostics)
}

/// 译文状态的指纹，断点靠它认出改过的块。诊断、提示词不算在内。
pub fn translation_item_fingerprint(item: &Value) -> Result<String> {
    let mut fields = Object::new();
    for key in [
        "decision", "final_status", "group_protected_translated_text", "group_translated_text", "protected_translated_text",
        "should_translate", "translated_text", "translation_unit_protected_translated_text", "translation_unit_translated_text",
    ] {
        fields.insert(key, item.field(key)?.clone());
    }
    let style = Style { sort_keys: true, separators: Style::COMPACT, ..Style::utf8(None) };
    Ok(sha256(to_string(&fields.into(), &style)))
}
