//! 最简单的通用格式：每页一串 `blocks`，字段名和 `document.v1` 差不多。
use super::common::{block_id, document_record, policy, Roles};
use super::Source;
use crate::py::{dict, float_or_zero, list, prefix, str, strip, truthy, Py, Result};
use crate::schema::defaults::{default_block_derived, normalize_block_continuation_hint, zero_bbox};
use retainpdf_json::{object, Object, Value};

pub(super) const NAME: &str = "generic_flat_ocr";

pub(super) fn detect(payload: &Value) -> Result<bool> {
    let named = payload.get("provider").is_some_and(|provider| *str(provider) == *NAME);
    Ok(named && payload["pages"].as_array().is_some())
}

/// `str(block.get(key, default) or default)`
fn text_or(block: &Value, key: &str, default: &str) -> Result<String> {
    let text = block.text(key)?;
    Ok(if text.is_empty() { default.into() } else { text.into_owned() })
}

fn label_or(block: &Value, key: &str, default: &str) -> Result<String> {
    let label = strip(&text_or(block, key, default)?).to_lowercase();
    Ok(if label.is_empty() { default.into() } else { label })
}

fn roles(kind: &str, sub_type: &str) -> Roles {
    if kind != "text" {
        return Roles { layout: "unknown", semantic: "unknown", structure: "" };
    }
    let layout = match sub_type {
        "title" => "title",
        "heading" => "heading",
        "abstract" | "body" => "paragraph",
        "header" => "header",
        "footer" => "footer",
        "page_number" => "page_number",
        "footnote" => "footnote",
        _ => "unknown",
    };
    let semantic = match sub_type {
        "abstract" => "abstract",
        "header" | "footer" | "page_number" | "footnote" | "metadata" => "metadata",
        "reference_entry" => "reference",
        "body" => "body",
        _ => "unknown",
    };
    let structure = match sub_type {
        "title" => "title",
        "heading" => "heading",
        "abstract" | "body" => "body",
        "reference_entry" => "reference_entry",
        "footnote" => "footnote",
        _ => "",
    };
    Roles { layout, semantic, structure }
}

fn block_policy(kind: &str, sub_type: &str) -> Value {
    match sub_type {
        _ if kind != "text" => policy(false, format!("provider_non_text:{kind}")),
        "abstract" | "body" | "heading" => policy(true, format!("provider_body_whitelist:{sub_type}")),
        _ => policy(false, format!("provider_non_body:{sub_type}")),
    }
}

fn block_derived(block: &Value) -> Result<Object> {
    let derived = block.field("derived")?;
    if truthy(derived) {
        dict(derived)
    } else {
        dict(&default_block_derived())
    }
}

/// `derived` 里写了角色就用它，不然用 `sub_type`。永远不空。
fn explicit_sub_type(block: &Value) -> Result<String> {
    let role = Value::from(block_derived(block)?).label("role")?;
    if role.is_empty() {
        label_or(block, "sub_type", "body")
    } else {
        Ok(role)
    }
}

/// 标题和摘要（或小标题）中间的正文是作者、单位，不翻。
fn is_author_gap(blocks: &[Value], index: usize) -> Result<bool> {
    let block = &blocks[index];
    if label_or(block, "type", "text")? != "text" || label_or(block, "sub_type", "body")? != "body" {
        return Ok(false);
    }
    let (Some(previous), next) = (index.checked_sub(1), blocks.get(index + 1)) else { return Ok(false) };
    if explicit_sub_type(&blocks[previous])? != "title" {
        return Ok(false);
    }
    let next = next.map(explicit_sub_type).transpose()?;
    Ok(matches!(next.as_deref(), Some("abstract" | "heading")))
}

fn build_block(blocks: &[Value], page_index: usize, order: usize) -> Result<Value> {
    let block = &blocks[order];
    let raw_bbox = block.field("bbox")?;
    let raw_bbox = if truthy(raw_bbox) { Value::Array(list(raw_bbox)?) } else { zero_bbox() };
    let bbox = if raw_bbox.as_array().is_some_and(|items| items.len() == 4) { raw_bbox.clone() } else { zero_bbox() };
    let kind = label_or(block, "type", "text")?;
    let sub_type = label_or(block, "sub_type", "body")?;
    let mut roles = roles(&kind, &sub_type);
    let mut block_policy = block_policy(&kind, &sub_type);
    if is_author_gap(blocks, order)? {
        roles.semantic = "metadata";
        block_policy = policy(false, "provider_front_matter:title_abstract_gap");
    }
    let raw_type = text_or(block, "type", "text")?;
    let raw_sub_type = text_or(block, "sub_type", "body")?;
    let text = block.text("text")?;
    Ok(object! {
        "block_id" => block_id(page_index, order),
        "page_index" => page_index,
        "order" => order,
        "type" => raw_type.as_str(),
        "sub_type" => raw_sub_type.as_str(),
        "bbox" => bbox.clone(),
        "geometry" => object! { "bbox" => bbox },
        "content" => object! { "kind" => kind, "text" => &*text },
        "text" => &*text,
        "lines" => list(block.field("lines")?)?,
        "segments" => list(block.field("segments")?)?,
        "tags" => list(block.field("tags")?)?,
        "derived" => block_derived(block)?,
        "layout_role" => roles.layout,
        "semantic_role" => roles.semantic,
        "structure_role" => roles.structure,
        "policy" => block_policy,
        "continuation_hint" => normalize_block_continuation_hint(block.field("continuation_hint")?)?,
        "metadata" => dict(block.field("metadata")?)?,
        "source" => object! {
            "provider" => NAME,
            "raw_page_index" => page_index,
            "raw_type" => raw_type,
            "raw_sub_type" => raw_sub_type,
            "raw_bbox" => raw_bbox,
            "raw_text_excerpt" => prefix(&text, 200),
        },
    })
}

pub(super) fn build(source: Source) -> Result<Value> {
    let mut pages = Vec::new();
    for (page_index, page) in source.payload.children("pages")?.iter().enumerate() {
        let raw_blocks = page.children("blocks")?;
        let blocks = (0..raw_blocks.len()).map(|order| build_block(&raw_blocks, page_index, order));
        let blocks = blocks.collect::<Result<Vec<_>>>()?;
        pages.push(object! {
            "page_index" => page_index,
            "width" => float_or_zero(page.field("width")?)?,
            "height" => float_or_zero(page.field("height")?)?,
            "unit" => text_or(page, "unit", "pt")?,
            "blocks" => blocks,
        });
    }
    let notes = "Adapted from generic_flat_ocr sample payload.";
    Ok(document_record(&source, NAME, "source_json", pages, notes))
}
