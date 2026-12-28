//! 旧任务里的写法（`sub_type`、`tags`、`derived.role`、原始标签），只在没有合同字段时用。
use retainpdf_json::Value;
use retainpdf_py::{items_or_empty, or_empty, str_or_empty, strip, Py, Result};
use std::collections::BTreeSet;

/// `str(value or "").strip().lower()`
pub fn normalized(value: &Value) -> String {
    strip(&str_or_empty(value)).to_lowercase()
}

/// `content.kind` 的旧写法换成现在的。
pub fn canonical_kind(value: &str) -> &str {
    match value {
        "" => "unknown",
        "image_body" | "figure" | "chart" => "image",
        "table_body" | "table_html" => "table",
        "display_formula" => "formula",
        "code_body" | "code_block" | "algorithm" => "code",
        other => other,
    }
}

/// `x[key]`，不是 dict 就当没有。
pub fn dict_child<'a>(source: &'a Value, key: &str) -> Result<&'a Value> {
    let child = source.child(key)?;
    Ok(if child.as_object().is_some() { child } else { or_empty(&Value::Null) })
}

pub fn sub_type(source: &Value) -> Result<String> {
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

fn derived_role(source: &Value) -> Result<String> {
    let role = dict_child(source, "derived")?.label("role")?;
    if !role.is_empty() {
        return Ok(role);
    }
    dict_child(dict_child(source, "metadata")?, "derived")?.label("role")
}

pub fn tags(source: &Value) -> Result<BTreeSet<String>> {
    let mut tags = BTreeSet::new();
    for container in [source, dict_child(source, "metadata")?] {
        tags.extend(items_or_empty(container.field("tags")?)?.iter().map(normalized));
    }
    tags.remove("");
    Ok(tags)
}

pub fn raw_type(source: &Value) -> Result<String> {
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

/// 旧字段里所有能说明「这是什么」的写法，按可信的先后；没写的不列。
pub fn aliases(source: &Value) -> Result<Vec<String>> {
    let mut aliases = vec![sub_type(source)?, derived_role(source)?];
    aliases.extend(tags(source)?);
    aliases.push(raw_type(source)?);
    aliases.retain(|alias| !alias.is_empty());
    Ok(aliases)
}

pub fn block_class(alias: &str) -> Option<&'static str> {
    Some(match alias {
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
