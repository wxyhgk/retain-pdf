//! 旧字段的写法（`sub_type`、`tags`、`derived.role`、原始标签）怎么认，只给没有新字段的旧数据用。
use crate::py::{items_or_empty, or_empty, str_or_empty, strip, Py, Result};
use retainpdf_json::Value;
use std::collections::BTreeSet;

pub const CAPTION_ALIASES: &[&str] =
    &["caption", "figure_caption", "figure_title", "image_caption", "table_caption", "code_caption"];
pub const FOOTNOTE_ALIASES: &[&str] = &["footnote", "image_footnote", "table_footnote", "vision_footnote"];
pub const REFERENCE_HEADING_ALIASES: &[&str] = &["reference_heading"];
pub const REFERENCE_ENTRY_ALIASES: &[&str] = &["reference_entry", "reference_content", "reference_zone", "ref_text"];
pub const ALGORITHM_ALIASES: &[&str] = &["algorithm"];
pub const METADATA_ALIASES: &[&str] =
    &["metadata", "header", "footer", "page_number", "number", "formula_number", "aside_text"];

/// `str(value or "").strip().lower()`
pub(crate) fn normalized(value: &Value) -> String {
    strip(&str_or_empty(value)).to_lowercase()
}

pub fn normalize_content_kind_alias(value: &str) -> String {
    let normalized = strip(value).to_lowercase();
    match normalized.as_str() {
        "" => "unknown",
        "image_body" | "figure" | "chart" => "image",
        "table_body" | "table_html" => "table",
        "display_formula" => "formula",
        "code_body" | "code_block" | "algorithm" => "code",
        _ => return normalized,
    }
    .to_owned()
}

pub fn normalize_tags(tags: &Value) -> Result<BTreeSet<String>> {
    Ok(items_or_empty(tags)?.iter().map(normalized).filter(|tag| !tag.is_empty()).collect())
}

fn is_dict(value: &Value) -> bool {
    value.as_object().is_some()
}

/// `x[key]`，不是 dict 就当没有。
fn dict_child<'a>(payload: &'a Value, key: &str) -> Result<&'a Value> {
    let child = payload.child(key)?;
    Ok(if is_dict(child) { child } else { or_empty(&Value::Null) })
}

pub fn normalized_sub_type(payload: &Value) -> Result<String> {
    let source = or_empty(payload);
    let metadata = dict_child(source, "metadata")?;
    for key in ["normalized_sub_type", "sub_type"] {
        for container in [source, metadata] {
            if let Some(value) = container.find(key)? {
                return Ok(normalized(value));
            }
        }
    }
    Ok(String::new())
}

pub fn derived_role(payload: &Value) -> Result<String> {
    let source = or_empty(payload);
    let role = dict_child(source, "derived")?.label("role")?;
    if !role.is_empty() {
        return Ok(role);
    }
    dict_child(dict_child(source, "metadata")?, "derived")?.label("role")
}

pub fn legacy_tags(payload: &Value) -> Result<BTreeSet<String>> {
    let source = or_empty(payload);
    let mut tags = normalize_tags(source.field("tags")?)?;
    tags.extend(normalize_tags(dict_child(source, "metadata")?.field("tags")?)?);
    Ok(tags)
}

pub fn raw_type_alias(payload: &Value) -> Result<String> {
    let source = or_empty(payload);
    let metadata = dict_child(source, "metadata")?;
    let provenance = dict_child(source, "provenance")?;
    let trace = dict_child(source, "source")?;
    for (container, key) in [
        (source, "raw_block_type"),
        (source, "raw_label"),
        (metadata, "raw_block_type"),
        (metadata, "raw_label"),
        (provenance, "raw_label"),
        (trace, "raw_type"),
        (trace, "raw_label"),
        (source, "block_type"),
        (source, "type"),
    ] {
        let value = container.label(key)?;
        if !value.is_empty() {
            return Ok(value);
        }
    }
    Ok(String::new())
}

pub fn legacy_aliases(payload: &Value) -> Result<BTreeSet<String>> {
    let mut aliases = legacy_tags(payload)?;
    aliases.extend([normalized_sub_type(payload)?, derived_role(payload)?, raw_type_alias(payload)?]);
    aliases.remove("");
    Ok(aliases)
}

fn legacy_block_class(role: &str) -> Option<&'static str> {
    Some(match role {
        "abstract" | "doc_title" | "title" | "heading" | "paragraph_title" => "title",
        "body" | "table_of_contents" => "body",
        "caption" | "figure_caption" | "figure_title" | "image_caption" | "table_caption" | "code_caption" => "caption",
        "footnote" | "image_footnote" | "table_footnote" | "vision_footnote" => "footnote",
        "header" | "footer" | "page_number" | "metadata" | "aside_text" | "number" | "formula_number" => "metadata",
        "formula" | "display_formula" => "formula",
        "image" | "image_body" | "chart" => "image",
        "table" | "table_body" | "table_html" => "table",
        "code" | "code_body" | "code_block" | "algorithm" => "code",
        _ => return None,
    })
}

pub fn resolve_legacy_block_class(payload: &Value) -> Result<Option<&'static str>> {
    let mut roles = vec![normalized_sub_type(payload)?, derived_role(payload)?];
    roles.extend(legacy_tags(payload)?);
    roles.push(raw_type_alias(payload)?);
    Ok(roles.iter().find_map(|role| legacy_block_class(role)))
}

pub fn has_legacy_alias(payload: &Value, aliases: &[&str]) -> Result<bool> {
    let found = legacy_aliases(payload)?;
    Ok(aliases.iter().any(|alias| found.contains(*alias)))
}

pub fn is_legacy_caption(payload: &Value) -> Result<bool> {
    has_legacy_alias(payload, CAPTION_ALIASES)
}

pub fn is_legacy_footnote(payload: &Value) -> Result<bool> {
    has_legacy_alias(payload, FOOTNOTE_ALIASES)
}

pub fn is_legacy_reference_heading(payload: &Value) -> Result<bool> {
    has_legacy_alias(payload, REFERENCE_HEADING_ALIASES)
}

pub fn is_legacy_reference_entry(payload: &Value) -> Result<bool> {
    has_legacy_alias(payload, REFERENCE_ENTRY_ALIASES)
}

/// 算法块归在 `code` 类里，这里认得出它原来是算法。
pub fn is_legacy_algorithm(payload: &Value) -> Result<bool> {
    has_legacy_alias(payload, ALGORITHM_ALIASES)
}

pub fn is_legacy_metadata(payload: &Value) -> Result<bool> {
    has_legacy_alias(payload, METADATA_ALIASES)
}
