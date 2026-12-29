//! 不用问模型就知道该保留原文的块。
use retainpdf_blocks::Block;
use retainpdf_json::Value;
use retainpdf_language::{judge, Need};
use retainpdf_py::unicode::is_alnum;
use retainpdf_py::{squeeze, str_or_empty, strip, Py, Result};
use retainpdf_translation_core::placeholders::strip_placeholders;
use retainpdf_translation_core::value::{first_text, text};

/// 为什么保留原文；要翻的是 `None`。
pub fn keep_origin_reason(item: &Value) -> Result<Option<&'static str>> {
    const KEYS: &[&str] =
        &["translation_unit_protected_source_text", "group_protected_source_text", "protected_source_text", "source_text"];
    let source = first_text(item, KEYS)?;
    let source = strip(&source);
    let compact = squeeze(&strip_placeholders(source)?);
    let translate = policy_translate(item)?;
    let labels = labels(item)?;
    let block = Block::of(item)?;
    let raw_type = block.own_raw_type();

    if source.is_empty() {
        return Ok(Some("empty_source_text"));
    }
    if compact.is_empty() {
        return Ok(Some("placeholder_only"));
    }
    if translate == Some(false) {
        return Ok(Some("policy_skip"));
    }
    if labels.iter().any(|label| matches!(label.as_str(), "code" | "keep_origin" | "no_trans" | "skip_model_keep_origin")) {
        return Ok(Some("skip_model_keep_origin"));
    }
    if matches!(block.class(), "formula" | "image" | "table")
        || (block.class() == "unknown"
            && matches!(raw_type.as_str(), "display_formula" | "formula" | "image" | "table" | "chart"))
    {
        return Ok(Some("non_textual_raw_block"));
    }
    // 单块看没换过占位符的原文：换过以后 Tcl 的 `$var` 就看不出来了。接续组看整组的。
    let raw = text(item.field("source_text")?, "split")?;
    let is_group = !item.trimmed("continuation_group")?.is_empty() || item.children("translation_unit_member_ids")?.len() > 1;
    if let (true, Need::Nothing(kind)) = (block.is_textual(), judge(if is_group || raw.is_empty() { &compact } else { raw })) {
        return Ok(Some(kind.label()));
    }
    let is_label = compact.chars().count() <= 4 && compact.replace(' ', "").chars().all(is_alnum);
    if is_label
        && (block.is_caption_like()
            || (translate != Some(true) && item.trimmed("layout_zone")?.to_lowercase() == "non_flow"))
    {
        return Ok(Some("short_non_body_label"));
    }
    Ok(None)
}

/// 策略说翻不翻：块上写的 `should_translate: false` 最大，其次 `policy_translate`。没说是 `None`。
fn policy_translate(item: &Value) -> Result<Option<bool>> {
    let as_bool = |key: &str| -> Result<Option<bool>> {
        let value = item.field(key)?;
        Ok(value.as_bool().or_else(|| match strip(&str_or_empty(value)).to_lowercase().as_str() {
            "true" => Some(true),
            "false" => Some(false),
            _ => None,
        }))
    };
    if as_bool("should_translate")? == Some(false) {
        return Ok(Some(false));
    }
    match as_bool("policy_translate")? {
        Some(translate) => Ok(Some(translate)),
        None => Ok(Block::of(item)?.policy_translate()),
    }
}

fn labels(item: &Value) -> Result<Vec<String>> {
    let mut labels = vec![item.trimmed("skip_reason")?, item.trimmed("classification_label")?];
    let diagnostics = item.field("translation_diagnostics")?;
    if diagnostics.as_object().is_some() {
        labels.extend([diagnostics.trimmed("degradation_reason")?, diagnostics.trimmed("fallback_to")?]);
    }
    Ok(labels)
}
