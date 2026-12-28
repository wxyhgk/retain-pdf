//! 读 `document.v1` 的小函数：下游只从这里取字段，不直接认字段名。
use super::contract_v1::trimmed_strings;
use super::defaults::zero_bbox;
use super::text_flow::TEXT_FLOW_PRESERVE_LINES;
use crate::py::{filled_lines, is_int, less, list, str, str_or_empty, strip, truthy, Error, Py, Result};
use retainpdf_json::Value;
use std::borrow::Cow;

pub use super::classification::resolve_block_class as block_class;

pub const SCHEMA_PREFIX: &str = "normalized_document_v";

pub fn is_normalized_document(data: &Value) -> Result<bool> {
    Ok(data.text("schema")?.starts_with(SCHEMA_PREFIX))
}

pub fn ensure_normalized_document(data: &Value) -> Result<()> {
    if is_normalized_document(data)? {
        Ok(())
    } else {
        Err(Error::runtime("expected normalized_document_v1 JSON data"))
    }
}

pub fn pages(data: &Value) -> Result<Cow<'_, [Value]>> {
    ensure_normalized_document(data)?;
    data.children("pages")
}

/// 页里的块，或者块里的子块。
pub fn blocks(page: &Value) -> Result<Cow<'_, [Value]>> {
    page.children("blocks")
}

pub fn raw_block_type(block: &Value) -> Result<String> {
    let source = block.child("source")?;
    let label = match block.child("provenance")?.find("raw_label")? {
        Some(label) => label,
        None => source.field("raw_type")?,
    };
    Ok(if truthy(label) { str(label).into_owned() } else { "unknown".into() })
}

pub fn block_bbox(block: &Value) -> Result<Value> {
    let own = list(block.field("bbox")?)?;
    if own.len() == 4 {
        return Ok(Value::Array(own));
    }
    let geometry = list(block.child("geometry")?.field("bbox")?)?;
    Ok(if geometry.len() == 4 { Value::Array(geometry) } else { zero_bbox() })
}

pub fn block_text(block: &Value) -> Result<Cow<'_, str>> {
    block.child("content")?.text("text")
}

pub fn block_line_texts(block: &Value) -> Result<Vec<String>> {
    let text = block_text(block)?;
    let explicit: Vec<String> = filled_lines(&text).map(String::from).collect();
    if explicit.len() >= 2 {
        return Ok(explicit);
    }
    Ok(trimmed_strings(block.child("content")?.field("line_texts")?))
}

pub fn block_text_flow(block: &Value) -> Result<String> {
    if filled_lines(&block_text(block)?).count() >= 2 {
        return Ok(TEXT_FLOW_PRESERVE_LINES.into());
    }
    block.child("content")?.label("text_flow")
}

pub fn block_toc_entries(block: &Value) -> Result<&[Value]> {
    Ok(block.child("content")?.field("toc_entries")?.as_array().unwrap_or_default())
}

pub fn block_kind(block: &Value) -> Result<String> {
    let kind = block.child("content")?.field("kind")?;
    Ok(if truthy(kind) { strip(&str(kind)).to_lowercase() } else { "unknown".into() })
}

pub fn block_asset_id(block: &Value) -> Result<String> {
    block.child("content")?.trimmed("asset_id")
}

pub fn block_asset_ids(block: &Value) -> Result<Vec<String>> {
    let mut ids = trimmed_strings(block.child("content")?.field("asset_ids")?);
    let primary = block_asset_id(block)?;
    if !primary.is_empty() && !ids.contains(&primary) {
        ids.insert(0, primary);
    }
    Ok(ids)
}

/// 整数（不算 True、False）。
pub(crate) fn plain_int(value: &Value) -> Option<&Value> {
    Some(value).filter(|value| is_int(value) && value.as_bool().is_none())
}

/// 不小于 0 的整数。
pub fn block_reading_order(block: &Value) -> Result<Value> {
    let order = match block.find("reading_order")? {
        Some(order) => order,
        None => block.field("order")?,
    };
    match plain_int(order) {
        Some(order) if !less(order, &Value::Int(0))? => Ok(order.clone()),
        _ => Ok(Value::Int(0)),
    }
}

pub fn block_layout_role(block: &Value) -> Result<String> {
    block.label("layout_role")
}

pub fn block_semantic_role(block: &Value) -> Result<String> {
    block.label("semantic_role")
}

pub fn block_structure_role(block: &Value) -> Result<String> {
    block.label("structure_role")
}

pub fn block_policy_translate(block: &Value) -> Result<Option<bool>> {
    Ok(block.child("policy")?.field("translate")?.as_bool())
}

pub fn block_sub_type(block: &Value) -> Result<String> {
    Ok(str_or_empty(block.field("sub_type")?).into_owned())
}
