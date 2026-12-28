//! 条目和页码小块写成文档里的块。
use super::super::support::{self, item, max, min, overlap_area, Bbox};
use super::entries::TocEntry;
use super::{is_split, ENTRY_STRUCTURE_ROLE, PAGE_LABEL_STRUCTURE_ROLE};
use crate::py::{self, Py, Result};
use retainpdf_json::{array, object, Object, Value};
use std::collections::HashMap;

/// 页码小块压着别的块超过自己面积的这么多就不要，原图上的页码留着。
const LABEL_OVERLAP_SHARE: f64 = 0.2;

/// 块里的一段字：`spans`、`segments` 里都这么写。
pub fn small_piece(role: &str, text: &str, bbox: Value) -> Value {
    object! {
        "type" => "text",
        "raw_type" => role,
        "text" => text,
        "bbox" => bbox,
        "score" => Value::Null,
        "bbox_precision" => "line",
    }
}

/// 照原目录块复制一份，换上自己的框、文字和类别。
fn small_block(
    parent: &Value, block_id: &str, role: &str, bbox: &[f64], line_boxes: &[impl AsRef<[f64]>], text: &str,
) -> Result<(Value, Object)> {
    let bbox = numbers(bbox);
    let line = |(index, line): (usize, &_)| {
        let line = numbers(AsRef::as_ref(line));
        let spans = array![small_piece(role, if index == 0 { text } else { "" }, line.clone())];
        object! { "bbox" => line, "bbox_precision" => "provider_layout", "spans" => spans }
    };
    let mut block = parent.clone();
    let fields = block.object_mut()?;
    fields.retain(|key, _| !matches!(key, "lines" | "segments" | "content" | "text"));
    fields.insert("block_id", block_id);
    fields.insert("bbox", bbox.clone());
    fields.insert("text", text);
    fields.insert("sub_type", "table_of_contents");
    fields.insert("layout_role", "toc");
    fields.insert("semantic_role", "unknown");
    fields.insert("structure_role", role);
    fields.insert("block_class", "body");
    fields.insert("geometry", object! { "bbox" => bbox.clone() });
    fields.insert("lines", line_boxes.iter().enumerate().map(line).collect::<Value>());
    fields.insert("segments", array![small_piece(role, text, bbox)]);
    fields.insert("content", object! { "kind" => "text", "text" => text, "line_texts" => array![text] });
    fields.insert("tags", array!["table_of_contents", "toc", role]);
    let metadata = py::dict(py::or_empty(fields.get("metadata").unwrap_or(&Value::Null)))?;
    Ok((block, metadata))
}

fn numbers(values: &[f64]) -> Value {
    values.iter().copied().collect()
}

fn rounded(values: &[f64]) -> Vec<f64> {
    values.iter().map(|value| py::round(*value, 2)).collect()
}

/// 一条目录：框从标题（有章号时从章号）起，一直到页码列前面。章号放进文字里一起重画：
/// 擦原文按内容流里的整段文字删，章号和标题常在同一段里。
pub fn entry_block(parent: &Value, entry: &TocEntry, block_id: &str, right_edge: f64) -> Result<Value> {
    let [mut x0, y0, x1, y1] = entry.bbox;
    let mut text = entry.title.clone();
    if let Some(number_x0) = entry.number_x0.filter(|_| !entry.number.is_empty()) {
        x0 = min(x0, number_x0);
        text = format!("{} {}", entry.number, entry.title);
    }
    let bbox = [x0, y0, max(x1, right_edge), y1];
    let mut line_boxes: Vec<Bbox> = entry.line_boxes.iter().map(|line| [x0, line[1], bbox[2], line[3]]).collect();
    if line_boxes.is_empty() {
        line_boxes.push(bbox);
    }
    let (mut block, mut metadata) = small_block(parent, block_id, ENTRY_STRUCTURE_ROLE, &bbox, &line_boxes, &text)?;
    metadata.insert("toc_entry_number", entry.number.as_str());
    metadata.insert("toc_entry_page_label", entry.page_label.as_str());
    metadata.insert("toc_entry_level", entry.level);
    metadata.insert("toc_entry_source_font_size", py::round(entry.font_size, 2));
    metadata.insert("toc_entry_line_count", entry.line_count);
    metadata.insert("toc_entry_page_bbox", page_box(entry).map(|bbox| numbers(&rounded(bbox))));
    metadata.insert("toc_entry_title", entry.title_only.as_str());
    metadata.insert("toc_entry_title_lines", entry.title_lines.iter().map(|line| line.to_value()).collect::<Value>());
    metadata.insert("toc_entry_number_bbox", entry.number_box.as_deref().map(numbers));
    metadata.insert("toc_entry_label", entry.label.as_str());
    metadata.insert("toc_entry_label_bbox", entry.label_box.as_ref().map(support::value));
    metadata.insert("toc_split_parent_block_id", parent.text("block_id")?.as_ref());
    let region = support::floats(parent.child("bbox")?)?;
    let region: Vec<Value> = region.into_iter().map(|value| py::round(value, 2).into()).collect();
    metadata.insert("toc_split_parent_bbox", if region.is_empty() { Value::Null } else { region.into() });
    metadata.insert("structure_role", ENTRY_STRUCTURE_ROLE);
    metadata.insert("layout_role", "toc");
    metadata.insert("semantic_role", "unknown");
    block.object_mut()?.insert("metadata", metadata);
    Ok(block)
}

/// 空的框当没有。
fn page_box(entry: &TocEntry) -> Option<&[f64]> {
    entry.page_box.as_deref().filter(|bbox| !bbox.is_empty())
}

/// 条目的页码小块：框是页码在原图上的位置，定译就是页码本身。
pub fn page_label_block(parent: &Value, entry: &TocEntry, block_id: &str) -> Result<Option<Value>> {
    let Some(bbox) = page_box(entry).filter(|_| !entry.page_label.is_empty()) else { return Ok(None) };
    let (bbox, label) = (rounded(bbox), entry.page_label.as_str());
    let (mut block, mut metadata) = small_block(parent, block_id, PAGE_LABEL_STRUCTURE_ROLE, &bbox, &[&bbox], label)?;
    metadata.retain(|key, _| !key.starts_with("toc_entry_"));
    let font_size = entry.page_font_size.filter(|size| *size != 0.0).unwrap_or(entry.font_size);
    metadata.insert("toc_page_label", label);
    metadata.insert("toc_page_label_source_font_size", py::round(font_size, 2));
    metadata.insert("toc_split_parent_block_id", parent.text("block_id")?.as_ref());
    metadata.insert("fixed_translation", label);
    metadata.insert("fixed_translation_source", super::PAGE_LABEL_FIXED_TRANSLATION_SOURCE);
    metadata.insert("structure_role", PAGE_LABEL_STRUCTURE_ROLE);
    metadata.insert("layout_role", "toc");
    metadata.insert("semantic_role", "unknown");
    block.object_mut()?.insert("metadata", metadata);
    Ok(Some(block))
}

/// 去掉压着别的块的页码小块：标题折行、页码紧跟在最后一行后面时，排版为了不压字会把译文缩得很小。
pub fn drop_crowded_page_labels(blocks: Vec<Value>) -> Result<Vec<Value>> {
    let mut boxes: Vec<Option<Vec<f64>>> = vec![None; blocks.len()];
    let mut crowded = vec![false; blocks.len()];
    for (at, block) in blocks.iter().enumerate() {
        if !support::is(block, "structure_role", PAGE_LABEL_STRUCTURE_ROLE)? {
            continue;
        }
        let own = support::floats(item(block, "bbox")?)?;
        let own = corners(&own)?;
        let area = max((own[2] - own[0]) * (own[3] - own[1]), 1e-6);
        for (index, other) in blocks.iter().enumerate().filter(|(index, _)| *index != at) {
            if boxes[index].is_none() {
                let bbox = other.field("bbox")?;
                boxes[index] = Some(if py::truthy(bbox) { support::floats(bbox)? } else { vec![0.0; 4] });
            }
            let other = corners(boxes[index].as_deref().unwrap_or_default())?;
            if overlap_area(&own, &other) > LABEL_OVERLAP_SHARE * area {
                crowded[at] = true;
                break;
            }
        }
    }
    let mut crowded = crowded.into_iter();
    Ok(blocks.into_iter().filter(|_| !crowded.next().unwrap_or(false)).collect())
}

/// 前四个数；不够就报错。
fn corners(values: &[f64]) -> Result<Bbox> {
    let error = || py::Error { kind: "IndexError", message: "list index out of range".into() };
    values.first_chunk().copied().ok_or_else(error)
}

/// 块号的数字要等于块在本页的位置，拆开以后整页重编，文档里别处写着的旧块号一起换掉。
/// 页码小块记下它跟着的条目。
pub fn renumber_page_blocks(document: &mut Value, page_index: usize) -> Result<()> {
    let mut renamed = HashMap::new();
    let mut last_entry = String::new();
    let mut labels = Vec::new();
    for (index, block) in page_blocks(document, page_index)?.iter_mut().enumerate() {
        let new_id = format!("p{:03}-b{index:04}", page_index + 1);
        let old_id = block.text("block_id")?.into_owned();
        if !is_split(block)? && !old_id.is_empty() && old_id != new_id {
            renamed.insert(old_id, new_id.clone());
        }
        if support::is(block, "structure_role", PAGE_LABEL_STRUCTURE_ROLE)? {
            labels.push((index, last_entry.clone()));
        } else if support::is(block, "structure_role", ENTRY_STRUCTURE_ROLE)? {
            last_entry.clone_from(&new_id);
        }
        let fields = block.object_mut()?;
        fields.insert("block_id", new_id);
        fields.insert("order", index);
        fields.insert("reading_order", index);
    }
    if !renamed.is_empty() {
        replace_ids(document, &renamed);
    }
    // 新号可能和别的块的旧号同名，换完再写。
    let blocks = page_blocks(document, page_index)?;
    for (index, entry_id) in labels {
        item(&blocks[index], "metadata")?;
        support::child_object(&mut blocks[index], "metadata")?.insert("toc_page_label_entry_block_id", entry_id);
    }
    Ok(())
}

pub fn page_blocks(document: &mut Value, page_index: usize) -> Result<&mut [Value]> {
    let pages = support::children_mut(document, "pages")?;
    match pages.get_mut(page_index) {
        Some(page) => support::children_mut(page, "blocks"),
        None => Ok(&mut []),
    }
}

pub fn replace_ids(value: &mut Value, renamed: &HashMap<String, String>) {
    let swap = |item: &mut Value, fixed: bool| match item.as_str() {
        Some(text) => {
            if let Some(new) = renamed.get(text).filter(|_| !fixed) {
                *item = new.as_str().into();
            }
        }
        None => replace_ids(item, renamed),
    };
    match value {
        Value::Object(fields) => fields.iter_mut().for_each(|(key, item)| swap(item, key == "block_id")),
        Value::Array(items) => items.iter_mut().for_each(|item| swap(item, false)),
        _ => {}
    }
}
