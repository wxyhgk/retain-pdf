//! 块的大类（标题、正文、图注……）怎么从合同里的几个角色字段算出来。
use super::legacy_compat::{normalize_content_kind_alias, normalized, resolve_legacy_block_class};
use super::vocabulary::BLOCK_CLASSES;
use crate::py::{or_empty, str_or_empty, strip, Py, Result};
use retainpdf_json::Value;

/// 从 `content.kind` 和三个角色字段算大类。不看服务商的标签。
pub fn derive_block_class(content_kind: &str, layout_role: &str, semantic_role: &str, structure_role: &str) -> &'static str {
    let lower = |text: &str| strip(text).to_lowercase();
    match normalize_content_kind_alias(content_kind).as_str() {
        "formula" => return "formula",
        "image" => return "image",
        "table" => return "table",
        "code" => return "code",
        "text" => {}
        _ => return "unknown",
    }
    let (layout, semantic, structure) = (lower(layout_role), lower(semantic_role), lower(structure_role));
    let (layout, semantic, structure) = (layout.as_str(), semantic.as_str(), structure.as_str());
    if semantic == "abstract"
        || matches!(layout, "title" | "heading")
        || matches!(structure, "title" | "heading" | "section_heading" | "reference_heading")
    {
        "title"
    } else if layout == "caption"
        || matches!(structure, "caption" | "figure_caption" | "image_caption" | "table_caption" | "code_caption")
    {
        "caption"
    } else if layout == "footnote" || matches!(structure, "footnote" | "image_footnote" | "table_footnote") {
        "footnote"
    } else if matches!(semantic, "metadata" | "affiliation" | "acknowledgement")
        || matches!(layout, "header" | "footer" | "page_number")
        || matches!(structure, "header" | "footer" | "metadata" | "formula_number")
    {
        "metadata"
    } else {
        "body"
    }
}

pub fn is_known_block_class(value: &Value) -> bool {
    BLOCK_CLASSES.contains(&normalized(value).as_str())
}

/// 新写法 `content.kind`；没有就是 `None`。
fn canonical_kind(source: &Value) -> Result<Option<&Value>> {
    Ok(source.child("content")?.get("kind"))
}

/// 有 `content.kind` 就以它为准（哪怕是 `unknown`），没有才看旧字段。
pub fn resolve_content_kind(block: &Value) -> Result<String> {
    let source = or_empty(block);
    if let Some(kind) = canonical_kind(source)? {
        return Ok(normalize_content_kind_alias(&str_or_empty(kind)));
    }
    for key in ["block_kind", "type", "block_type"] {
        let value = source.trimmed(key)?;
        if !value.is_empty() {
            return Ok(normalize_content_kind_alias(&value));
        }
    }
    Ok("unknown".into())
}

pub fn resolve_block_class(block: &Value) -> Result<String> {
    let source = or_empty(block);
    let metadata = source.child("metadata")?;
    let explicit = source.label("block_class")?;
    if BLOCK_CLASSES.contains(&explicit.as_str()) {
        return Ok(explicit);
    }
    let has_kind = canonical_kind(source)?.is_some();
    let kind = resolve_content_kind(source)?;
    if matches!(kind.as_str(), "formula" | "image" | "table" | "code") {
        return Ok(kind);
    }
    let role = |key: &str| normalized(source.get(key).or_else(|| metadata.get(key)).unwrap_or(&Value::Null));
    let roles = [role("layout_role"), role("semantic_role"), role("structure_role")];
    if !has_kind && roles.iter().all(|role| matches!(role.as_str(), "" | "unknown")) {
        if let Some(class) = resolve_legacy_block_class(source)? {
            return Ok(class.into());
        }
    }
    Ok(derive_block_class(&kind, &roles[0], &roles[1], &roles[2]).into())
}
