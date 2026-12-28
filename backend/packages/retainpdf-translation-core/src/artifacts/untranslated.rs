//! 哪些块没译出来、还不该算完成。
use crate::status::{FAILED, KEPT_ORIGIN, TRANSLATED};
use crate::value::first_text;
use crate::Pages;
use retainpdf_blocks::Block;
use retainpdf_json::{object, Value};
use retainpdf_py::{int, or_empty, str_or_empty, strip, truthy, Py, Result};

/// 本来就不翻的理由。最后一个不是：重试、补救都用尽了仍没有译文，保留原文、单独统计——
/// 一块救不回来，不值得让同一份文档里别的都作废。
const ALLOWED_REASONS: &[&str] = &[
    "code", "keep_origin", "no_trans", "short_non_body_label", "skip_interline_equation", "skip_display_formula",
    "skip_model_keep_origin", "dead_letter_queue",
];

pub fn translation_artifact_text(item: &Value) -> Result<String> {
    let text = first_text(
        item,
        &["translated_text", "protected_translated_text", "translation_unit_translated_text", "translation_unit_protected_translated_text"],
    )?;
    Ok(strip(&text).to_owned())
}

pub fn has_translation_artifact(item: &Value) -> Result<bool> {
    Ok(!translation_artifact_text(item)?.is_empty())
}

/// 译文是后来补救出来的，诊断里可能还留着之前的失败。`diagnostics` 是空的就看块自己的。
pub fn has_repaired_translation_artifact(item: &Value, diagnostics: &Value) -> Result<bool> {
    if !has_translation_artifact(item)? {
        return Ok(false);
    }
    let diagnostics = if truthy(diagnostics) { diagnostics } else { item.child("translation_diagnostics")? };
    Ok(diagnostics.field("garbled_reconstructed")?.as_bool() == Some(true)
        || item.trimmed("classification_label")? == "llm_reconstructed_garbled"
        || diagnostics.field("agent_repaired")?.as_bool() == Some(true))
}

/// 没有译文也没关系：策略定了保留原文、行间公式、或者已经放弃。`diagnostics` 可以是 null。
pub fn is_allowed_untranslated(item: &Value, diagnostics: &Value) -> Result<bool> {
    if policy_keeps_origin(item)? || Block::of(item)?.class() == "formula" {
        return Ok(true);
    }
    let diagnostics = or_empty(diagnostics);
    for route in diagnostics.children("route_path")?.iter() {
        if matches!(strip(&str_or_empty(route)), "fast_path_keep_origin" | "dlq") {
            return Ok(true);
        }
    }
    let reasons = [
        item.trimmed("skip_reason")?,
        item.trimmed("classification_label")?,
        diagnostics.trimmed("degradation_reason")?,
        diagnostics.trimmed("fallback_to")?,
    ];
    Ok(reasons.iter().any(|reason| ALLOWED_REASONS.contains(&reason.as_str())))
}

/// 诊断里的优先。
pub fn item_final_status(item: &Value, diagnostics: &Value) -> Result<String> {
    let own = or_empty(diagnostics).trimmed("final_status")?;
    let has_own = truthy(or_empty(diagnostics).field("final_status")?);
    if has_own { Ok(own) } else { item.trimmed("final_status") }
}

/// 该有译文却没有。
pub fn is_blocking_untranslated(item: &Value, diagnostics: &Value) -> Result<bool> {
    if has_repaired_translation_artifact(item, diagnostics)? {
        return Ok(false);
    }
    let is_missing = match item_final_status(item, diagnostics)?.as_str() {
        KEPT_ORIGIN | FAILED => true,
        TRANSLATED => !has_translation_artifact(item)?,
        _ => false,
    };
    Ok(is_missing && !is_allowed_untranslated(item, diagnostics)?)
}

/// `{item_id, page_idx, final_status, reason}`
pub fn blocking_untranslated_items(pages: &Pages) -> Result<Vec<Value>> {
    let mut blocked = Vec::new();
    for (page_idx, items) in pages {
        for item in items {
            let mut diagnostics = Value::from(retainpdf_py::dict(item.field("translation_diagnostics")?)?);
            if item.trimmed("final_status")? == TRANSLATED && has_translation_artifact(item)? {
                diagnostics.set("final_status", TRANSLATED)?;
            }
            if !is_blocking_untranslated(item, &diagnostics)? {
                continue;
            }
            let reason = first_text(&diagnostics, &["degradation_reason", "fallback_to"])?;
            let page = item.field("page_idx")?;
            blocked.push(object! {
                "item_id" => item.text("item_id")?.into_owned(),
                "page_idx" => if truthy(page) { int(page)? } else { Value::Int(*page_idx) },
                "final_status" => item_final_status(item, &diagnostics)?,
                "reason" => if reason.is_empty() { "untranslated".into() } else { reason },
            });
        }
    }
    Ok(blocked)
}

/// 策略写明了这块保留原文。
pub(super) fn policy_keeps_origin(item: &Value) -> Result<bool> {
    let is_false = match item.field("policy_translate")? {
        Value::Bool(translate) => !translate,
        _ => item.label("policy_translate")? == "false",
    };
    let keeps = |label: String| matches!(label.as_str(), "code" | "keep_origin" | "no_trans" | "skip_model_keep_origin");
    Ok(item.field("should_translate")?.as_bool() == Some(false)
        || is_false
        || keeps(item.trimmed("skip_reason")?)
        || keeps(item.trimmed("classification_label")?))
}
