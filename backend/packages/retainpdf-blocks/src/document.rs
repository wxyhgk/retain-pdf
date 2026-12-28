//! 读归一化文档 `document.v1`：下游只从这里取字段，不直接认字段名。
use crate::text_flow::TEXT_FLOW_PRESERVE_LINES;
use retainpdf_json::Value;
use retainpdf_py::{filled_lines, is_int, list, str, strip, truthy, Error, Py, Result};
use std::borrow::Cow;

/// `data` 不是对象就报错。
pub fn is_normalized(data: &Value) -> Result<bool> {
    Ok(data.text("schema")?.starts_with("normalized_document_v"))
}

pub fn pages(data: &Value) -> Result<Cow<'_, [Value]>> {
    if !is_normalized(data)? {
        return Err(Error::runtime("expected normalized_document_v1 JSON data"));
    }
    data.children("pages")
}

/// 页里的块，或者块里的子块。
pub fn blocks(page: &Value) -> Result<Cow<'_, [Value]>> {
    page.children("blocks")
}

pub fn raw_type(block: &Value) -> Result<String> {
    let raw_type = block.child("source")?.field("raw_type")?;
    let label = block.child("provenance")?.find("raw_label")?.unwrap_or(raw_type);
    Ok(if truthy(label) { str(label).into_owned() } else { "unknown".into() })
}

/// 四个数，照原样；没有就是四个 0。
pub fn bbox(block: &Value) -> Result<Vec<Value>> {
    let mut bbox = list(block.field("bbox")?)?;
    if bbox.len() != 4 {
        bbox = list(block.child("geometry")?.field("bbox")?)?;
    }
    Ok(if bbox.len() == 4 { bbox } else { vec![Value::Int(0); 4] })
}

pub fn text(block: &Value) -> Result<Cow<'_, str>> {
    block.child("content")?.text("text")
}

pub fn line_texts(block: &Value) -> Result<Vec<String>> {
    let text = text(block)?;
    let explicit: Vec<String> = filled_lines(&text).map(Into::into).collect();
    if explicit.len() >= 2 {
        return Ok(explicit);
    }
    let values = block.child("content")?.field("line_texts")?.as_array().unwrap_or_default();
    Ok(values.iter().map(|value| strip(&str(value)).to_owned()).filter(|line| !line.is_empty()).collect())
}

pub fn text_flow(block: &Value) -> Result<String> {
    if filled_lines(&text(block)?).count() >= 2 {
        return Ok(TEXT_FLOW_PRESERVE_LINES.into());
    }
    block.child("content")?.label("text_flow")
}

pub fn toc_entries(block: &Value) -> Result<&[Value]> {
    Ok(block.child("content")?.field("toc_entries")?.as_array().unwrap_or_default())
}

/// `content.kind` 原样（小写），不换旧写法。
pub fn kind(block: &Value) -> Result<String> {
    let kind = block.child("content")?.field("kind")?;
    Ok(if truthy(kind) { strip(&str(kind)).to_lowercase() } else { "unknown".into() })
}

pub fn asset_id(block: &Value) -> Result<String> {
    block.child("content")?.trimmed("asset_id")
}

/// 不小于 0 的整数；写坏了是 0。
pub fn reading_order(block: &Value) -> Result<i64> {
    let order = match block.find("reading_order")? {
        Some(order) => order,
        None => block.field("order")?,
    };
    let is_plain = is_int(order) && order.as_bool().is_none();
    Ok(order.as_i64().filter(|order| is_plain && *order > 0).unwrap_or(0))
}

pub fn policy_translate(block: &Value) -> Result<Option<bool>> {
    Ok(block.child("policy")?.field("translate")?.as_bool())
}
