//! MinerU 的 `content_list_v2.json`：每页一个列表，坐标在 1000 × 1000 的画布上。
use super::common::{derived_for_roles, document_record, page_record, policy, BlockSpec};
use super::mineru::projection::project;
use super::Source;
use crate::passes::normalize::{build_line_records, build_text_segments, inherit_missing_segment_bboxes, normalize_bbox};
use crate::py::{items, items_or_empty, prefix, strip, Py, Result};
use crate::schema::text_flow::{classify_text_flow, explicit_or_line_texts};
use retainpdf_json::{object, Object, Value};

pub(super) const NAME: &str = "mineru_content_list_v2";

pub(super) fn detect(payload: &Value) -> Result<bool> {
    let Some(pages) = payload.as_array() else { return Ok(false) };
    Ok(match pages.first().map(Value::as_array) {
        None => true,
        Some(None) => false,
        Some(Some(first_page)) => first_page
            .first()
            .is_none_or(|block| block.get("type").is_some() && block.get("content").is_some()),
    })
}

pub(super) fn build(source: Source) -> Result<Value> {
    // 每页的画布固定是 1000 × 1000，后面按 PDF 的真实大小缩放。
    let canvas = Value::Float(1000.0);
    let mut pages = Vec::new();
    for (page_index, page) in items(source.payload)?.iter().enumerate() {
        let mut blocks = Vec::new();
        for (order, block) in items_or_empty(page)?.iter().enumerate() {
            blocks.push(build_block(block, page_index, order)?.into_record()?);
        }
        pages.push(page_record(page_index, &canvas, &canvas, blocks, Object::new())?);
    }
    let notes = "Adapted from MinerU content_list_v2 experimental payload.";
    Ok(document_record(&source, NAME, "content_list_v2", pages, notes))
}

fn build_block(block: &Value, page_index: usize, order: usize) -> Result<BlockSpec> {
    let raw_type = block.text("type")?.into_owned();
    let raw_sub_type = block.text("sub_type")?.into_owned();
    let bbox = normalize_bbox(block.field("bbox")?)?;
    let mut segments = read_segments(block, &raw_type)?;
    let texts: Vec<&str> = segments.iter().filter_map(|segment| segment["text"].as_str()).collect();
    let text = strip(&texts.join(" ")).to_owned();
    let mut lines = build_line_records(&bbox, &segments)?;
    inherit_missing_segment_bboxes(&bbox, &mut segments, &mut lines)?;
    let lines = Value::from(lines);
    let label = match raw_type.as_str() {
        "paragraph" => "text",
        "equation_interline" => "interline_equation",
        "page_header" => "header",
        "page_footer" => "footer",
        "page_aside_text" => "aside_text",
        other => other,
    };
    let projection = project(label, &raw_sub_type, !text.is_empty());

    let mut content = Object::new();
    content.insert("kind", projection.kind);
    content.insert("text", text.as_str());
    let line_texts = explicit_or_line_texts(&text, &lines)?;
    let text_flow = classify_text_flow(&text, &lines)?;
    if !line_texts.is_empty() {
        content.insert("line_texts", line_texts);
        content.insert("text_flow", text_flow);
    }
    let mut metadata = Object::new();
    metadata.insert("raw_sub_type", raw_sub_type.as_str());
    metadata.insert("parent_block_id", "");
    Ok(BlockSpec {
        page_index,
        order,
        kind: projection.kind,
        sub_type: projection.sub_type,
        content,
        lines,
        segments: segments.into(),
        tags: projection.tags.into(),
        derived: derived_for_roles(projection.roles),
        roles: projection.roles,
        policy: policy(projection.translate, projection.reason),
        provenance: None,
        metadata,
        source: object! {
            "provider" => NAME,
            "raw_page_index" => page_index,
            "raw_type" => raw_type,
            "raw_sub_type" => raw_sub_type,
            "raw_bbox" => bbox.clone(),
            "raw_text_excerpt" => prefix(&text, 200),
            "raw_unit" => "normalized_1000",
            "raw_origin" => "top_left",
        },
        bbox,
        text,
    })
}

fn read_segments(block: &Value, raw_type: &str) -> Result<Vec<Value>> {
    let mut out = Vec::new();
    let content = block.child("content")?;
    let key = match raw_type {
        "list" | "index" => {
            for item in content.children("list_items")?.iter() {
                match item {
                    Value::String(text) => out.extend(build_text_segments(strip(text), "text", "text")),
                    Value::Object(_) => push_segments(item.field("item_content")?, &mut out)?,
                    _ => {}
                }
            }
            return Ok(out);
        }
        "equation_interline" => return single_value(content.field("math_content")?, raw_type, "formula"),
        "code" => return single_value(content.field("code_content")?, raw_type, "text"),
        "algorithm" => return single_value(content.field("algorithm_content")?, raw_type, "text"),
        "title" => "title_content",
        "paragraph" => "paragraph_content",
        "page_header" => "page_header_content",
        "page_footer" => "page_footer_content",
        "page_number" => "page_number_content",
        "page_aside_text" => "page_aside_text_content",
        "page_footnote" => "page_footnote_content",
        _ => return Ok(out),
    };
    push_segments(content.field(key)?, &mut out)?;
    Ok(out)
}

fn single_value(value: &Value, raw_type: &str, segment_type: &str) -> Result<Vec<Value>> {
    if value.as_array().is_none() {
        return Ok(build_text_segments(strip(&crate::py::str_or_empty(value)), raw_type, segment_type));
    }
    let mut segments = Vec::new();
    push_segments(value, &mut segments)?;
    if segment_type != "text" {
        for segment in &mut segments {
            segment.set("type", segment_type)?;
        }
    }
    Ok(segments)
}

/// 超链接里的片段摊平。
fn push_segments(raw_segments: &Value, out: &mut Vec<Value>) -> Result<()> {
    for raw in items_or_empty(raw_segments)?.iter().filter(|raw| raw.as_object().is_some()) {
        let raw_type = raw.text("type")?;
        let raw_type = if raw_type.is_empty() { "text" } else { &*raw_type };
        if raw_type == "hyperlink" && raw["children"].as_array().is_some() {
            push_segments(&raw["children"], out)?;
            continue;
        }
        let segment_type = if raw_type == "equation_inline" { "inline_formula" } else { "text" };
        out.extend(build_text_segments(&raw.trimmed("content")?, raw_type, segment_type));
    }
    Ok(())
}
