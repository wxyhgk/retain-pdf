//! 符号表拆条目：Nomenclature、Notation、Abbreviations 这类「符号 = 说明, 单位」的清单，有文字层时拆成一条条只框说明的小块。
//! 符号、分隔符、单位留在原图不动，只换说明的字；说明的译文还当这本书的术语。
//!
//! 标题认得出是符号表的，标题后面、下一个标题之前的正文、表格、列表块是候选；上一页认出了的，下一页开头也试一次（跨页没有标题）。
//! 有认不出的行的块整块不动，一处认出来不到 3 条也不动，扫描件（没有文字层）不拆。
mod entries;
mod rows;

use super::pdf::Pdf;
use super::support::{self, item, Bbox};
use super::toc_pages::{self, contains, page_blocks, replace_ids, small_piece, visual_lines, LazyText};
use crate::py::{self, Error, Py, Result};
use entries::{build_entries, SymbolEntry};
use retainpdf_json::{array, object, Value};
use retainpdf_regex::regex;
use rows::{classify, group_name, parse_rows, visible, RowKind};
use std::collections::{BTreeSet, HashMap};

pub const ENTRY_STRUCTURE_ROLE: &str = "symbol_entry";
const KEEP_TRANSLATE_REASON: &str = "symbol_entry";
/// 一处认出来的条目少于这么多就不动。
const MIN_ENTRIES: usize = 3;
/// 认出符号表以后，后面最多这么多页的开头也试。
const CONTINUE_PAGES: usize = 6;

/// `(str(x.get(key) or "").strip().lower() for key in …)`
fn roles(block: &Value) -> Result<[String; 3]> {
    Ok([block.label("structure_role")?, block.label("sub_type")?, block.label("layout_role")?])
}

fn block_text(block: &Value) -> Result<String> {
    let own = block.field("content")?.get("text").filter(|text| py::truthy(text));
    Ok(match own {
        Some(text) => py::squeeze(&py::str(text)),
        None => py::squeeze(&block.text("text")?),
    })
}

/// 是符号表的标题就给出标题的字。
pub fn heading_text(block: &Value) -> Result<Option<String>> {
    let heading = regex!(concat!(
        r"(?i)^\s*(?:(?:\d+(?:\.\d+)*|[IVXL]+|[A-Z])[.)]?\s+)?",
        r"(nomenclature|notations?|list\s+of\s+(?:symbols|notations?|abbreviations|acronyms)(?:\s+and\s+\w+)?",
        r"|symbols(?:\s+and\s+(?:abbreviations|acronyms|notations?|units))?|(?:list\s+of\s+)?abbreviations(?:\s+and\s+(?:acronyms|symbols))?",
        r"|acronyms(?:\s+and\s+abbreviations)?|glossary\s+of\s+(?:symbols|terms|abbreviations)|principal\s+(?:symbols|notation)",
        r"|主要符号(?:说明|表)?|符号说明|符号表|符号与缩写|符号和缩写|缩略语(?:表|说明)?|缩写(?:表|说明)?|缩略词(?:表)?)",
        r"\s*(?:\(continued\)|（续）)?\s*[.:：]?\s*$"
    ));
    let text = block_text(block)?;
    let is_heading = !text.is_empty() && support::width(&text) <= 60 && heading.match_(&text)?.is_some();
    Ok(is_heading.then_some(text))
}

/// 下一节开始了：标题、参考文献区。
fn is_stop(block: &Value) -> Result<bool> {
    let stop = |role: &String| {
        matches!(
            role.as_str(),
            "heading" | "title" | "document_title" | "section_title" | "paragraph_title" | "doc_title" | "metadata"
                | "reference_entry" | "references"
        )
    };
    let references = block.field("metadata")?.get("reference_section_heading").is_some_and(py::truthy);
    Ok(roles(block)?.iter().any(stop) || references)
}

fn is_candidate(block: &Value) -> Result<bool> {
    let role = block.text("structure_role")?;
    if role == ENTRY_STRUCTURE_ROLE || toc_pages::SPLIT_STRUCTURE_ROLES.contains(&role.as_ref()) {
        return Ok(false);
    }
    if !matches!(support::lower(block, "type")?.as_str(), "text" | "table" | "list" | "") {
        return Ok(false);
    }
    let skip = |role: &String| {
        matches!(
            role.as_str(),
            "header" | "footer" | "page_header" | "page_footer" | "page_number" | "footnote" | "table_footnote"
                | "image_footnote" | "caption" | "figure_caption" | "table_caption" | "image_caption" | "aside_text"
                | "formula" | "image" | "seal" | "toc" | "table_of_contents"
        )
    };
    let bbox = block.field("bbox")?;
    Ok(!roles(block)?.iter().any(skip) && py::truthy(bbox) && py::len(bbox)? == 4)
}

/// 一处符号表读出来的结果。
struct PageSplit {
    entries: Vec<SymbolEntry>,
    /// 要拆掉的块在这一页的位置。
    blocks: Vec<usize>,
    region: Bbox,
    heading: String,
    /// 接着上一页的符号表，没有标题。
    continued: bool,
}

/// 读这几块；认不出是 `None`。
fn split_region(text: &LazyText<'_>, blocks: &[Value], candidates: &[usize], heading: &str) -> Result<Option<PageSplit>> {
    let mut boxes = Vec::with_capacity(candidates.len());
    for index in candidates {
        let bbox = support::floats(item(&blocks[*index], "bbox")?)?;
        let error = || Error { kind: "IndexError", message: "list index out of range".into() };
        boxes.push(*bbox.first_chunk::<4>().ok_or_else(error)?);
    }
    let Some(mut region) = support::union(boxes.iter().copied()) else { return Ok(None) };
    let mut spans = text.get()?.within(&region);
    spans.retain(|span| boxes.iter().any(|bbox| contains(bbox, span.center(), 2.0)));
    if spans.is_empty() {
        return Ok(None);
    }
    for span in &spans {
        region[0] = support::min(region[0], span.x0);
        region[2] = support::max(region[2], span.x1);
    }
    let inline = regex!("(?i)abbreviation|acronym|缩略|缩写").search(heading)?.is_some();
    let lines = visual_lines(spans);
    let (mut rows, columns) = parse_rows(&lines, &region, inline);
    let Some(mode) = classify(&mut rows, inline)? else { return Ok(None) };
    // 每一行压着哪几块。
    let owners: Vec<Vec<usize>> = rows
        .iter()
        .map(|row| {
            let inside = |bbox: &Bbox| {
                visible(&row.chars).any(|char| {
                    contains(bbox, [(char.x0 + char.x1) / 2.0, (char.span.y0 + char.span.y1) / 2.0], 2.0)
                })
            };
            (0..boxes.len()).filter(|index| inside(&boxes[*index])).collect()
        })
        .collect();
    // 有认不出的行的块整块不动；条目跨到不动的块上的，那条也不要，一直到不再变。
    let bad = rows.iter().zip(&owners).filter(|(row, _)| row.kind == RowKind::Bad);
    let mut rejected: BTreeSet<usize> = bad.flat_map(|(_, owners)| owners.iter().copied()).collect();
    let mut entries = build_entries(&rows, mode, &columns)?;
    let owned = |entry: &SymbolEntry| entry.rows.iter().flat_map(|row| owners[*row].iter().copied()).collect::<Vec<_>>();
    loop {
        let (bad, good): (Vec<_>, Vec<_>) =
            entries.into_iter().partition(|entry| owned(entry).iter().any(|index| rejected.contains(index)));
        entries = good;
        if bad.is_empty() {
            break;
        }
        rejected.extend(bad.iter().flat_map(owned));
    }
    let used: BTreeSet<usize> = entries.iter().flat_map(owned).collect();
    if entries.iter().filter(|entry| !entry.is_group).count() < MIN_ENTRIES || used.is_empty() {
        return Ok(None);
    }
    Ok(Some(PageSplit {
        entries,
        blocks: used.into_iter().map(|index| candidates[index]).collect(),
        region: support::rounded(&region, 2),
        heading: heading.to_owned(),
        continued: false,
    }))
}

/// 从第 `start` 块起，到下一个标题为止。
fn split_from(text: &LazyText<'_>, blocks: &[Value], start: usize, heading: &str) -> Result<Option<PageSplit>> {
    let mut candidates = Vec::new();
    for (index, block) in blocks.iter().enumerate().skip(start) {
        let is_heading = heading_text(block)?.is_some();
        // 「Greek」「Subscripts」这类组名常被标成小标题，照样算进来。
        if !is_heading && group_name().match_(&block_text(block)?)?.is_some() {
            candidates.push(index);
            continue;
        }
        if is_stop(block)? || is_heading {
            break;
        }
        if is_candidate(block)? {
            candidates.push(index);
        }
    }
    split_region(text, blocks, &candidates, heading)
}

fn policy(parent: &Value, keep_reason: &str) -> Result<Value> {
    let mut policy = py::dict(parent.child("policy")?)?;
    let reason = policy.get("translate_reason").map(py::str_or_empty).unwrap_or_default().into_owned();
    if policy.get("translate") == Some(&Value::Bool(false)) && !reason.starts_with("provider_non_text") {
        // 别的原因不翻的（参考文献区）照旧不翻。
        return Ok(policy.into());
    }
    policy.insert("translate", keep_reason.is_empty());
    policy.insert("translate_reason", if keep_reason.is_empty() { KEEP_TRANSLATE_REASON } else { keep_reason });
    Ok(policy.into())
}

fn entry_block(parent: &Value, entry: &SymbolEntry, split: &PageSplit, parent_ids: &[String]) -> Result<Value> {
    let bbox = support::value(&support::rounded(&entry.bbox(), 2));
    let text = entry.description.as_str();
    let optional = |bbox: Option<Bbox>| Value::from(bbox.map(|bbox| support::value(&bbox)));
    let boxes = |boxes: &[Bbox]| boxes.iter().map(support::value).collect::<Value>();
    let lines = entry.description_lines.iter().map(|line| {
        let spans = array![small_piece(ENTRY_STRUCTURE_ROLE, &line.text, support::value(&line.bbox))];
        object! { "bbox" => support::value(&line.bbox), "bbox_precision" => "provider_layout", "spans" => spans }
    });
    let line_texts: Value = entry.description_lines.iter().map(|line| line.text.as_str()).collect();
    let mut block = parent.clone();
    let fields = block.object_mut()?;
    fields.retain(|key, _| !matches!(key, "lines" | "segments" | "content" | "text"));
    fields.insert("type", "text");
    fields.insert("bbox", bbox.clone());
    fields.insert("text", text);
    fields.insert("sub_type", "nomenclature");
    fields.insert("layout_role", "list_item");
    fields.insert("semantic_role", "unknown");
    fields.insert("structure_role", ENTRY_STRUCTURE_ROLE);
    fields.insert("block_class", "body");
    fields.insert("geometry", object! { "bbox" => bbox.clone() });
    fields.insert("lines", lines.collect::<Value>());
    fields.insert("segments", array![small_piece(ENTRY_STRUCTURE_ROLE, text, bbox)]);
    fields.insert("content", object! { "kind" => "text", "text" => text, "line_texts" => line_texts });
    fields.insert("policy", policy(parent, entry.keep_reason)?);
    fields.insert("tags", array!["nomenclature", ENTRY_STRUCTURE_ROLE]);
    let mut metadata = py::dict(parent.child("metadata")?)?;
    let own = ["symbol_entry_", "symbol_split_", "fixed_translation"];
    metadata.retain(|key, _| !own.iter().any(|prefix| key.starts_with(prefix)));
    metadata.insert("symbol_entry_kind", if entry.is_group { "group" } else { "symbol" });
    metadata.insert("symbol_entry_mode", entry.mode.name());
    metadata.insert("symbol_entry_symbol", entry.symbol.as_str());
    metadata.insert("symbol_entry_symbol_bbox", optional(entry.symbol_box));
    metadata.insert("symbol_entry_separator", entry.separator.as_str());
    metadata.insert("symbol_entry_separator_bbox", optional(entry.separator_box));
    metadata.insert("symbol_entry_description", text);
    let lines = entry.description_lines.iter().map(|line| line.to_value());
    metadata.insert("symbol_entry_description_lines", lines.collect::<Value>());
    metadata.insert("symbol_entry_unit", entry.unit.as_str());
    metadata.insert("symbol_entry_unit_bboxes", boxes(&entry.unit_boxes));
    metadata.insert("symbol_entry_formula", entry.formula.as_str());
    metadata.insert("symbol_entry_formula_bboxes", boxes(&entry.formula_boxes));
    metadata.insert("symbol_entry_line_count", entry.rows.len());
    metadata.insert("symbol_entry_right_limit", entry.right_limit);
    metadata.insert("symbol_entry_keep_original", !entry.keep_reason.is_empty());
    metadata.insert("symbol_entry_keep_reason", entry.keep_reason);
    metadata.insert("symbol_entry_source_text", entry.source_text.as_str());
    metadata.insert("symbol_entry_heading", split.heading.as_str());
    metadata.insert("symbol_split_parent_block_id", parent_ids.first().map_or("", String::as_str));
    metadata.insert("symbol_split_parent_block_ids", parent_ids.iter().map(String::as_str).collect::<Value>());
    metadata.insert("symbol_split_parent_bbox", support::value(&split.region));
    metadata.insert("structure_role", ENTRY_STRUCTURE_ROLE);
    metadata.insert("layout_role", "list_item");
    metadata.insert("semantic_role", "unknown");
    if !entry.is_group && entry.keep_reason.is_empty() {
        // 说明原文和译名当这本书的术语。
        metadata.insert("fixed_translation_term_source", text);
    }
    block.object_mut()?.insert("metadata", metadata);
    Ok(block)
}

/// 把每页的符号表拆成条目小块，返回拆出几条。坐标要已经是 PDF 的点。
pub fn split_symbol_blocks_with_text_layer(document: &mut Value, pdf: &dyn Pdf) -> Result<usize> {
    let mut total = 0;
    // 上一页认出来的符号表：标题、后面还试几页。
    let mut open: Option<(String, usize)> = None;
    let pages = support::children_mut(document, "pages")?.len().min(pdf.page_count());
    for page_index in 0..pages {
        let blocks = page_blocks(document, page_index)?;
        let mut starts = Vec::new();
        if let Some((heading, 1..)) = &open {
            starts.push((0, heading.clone()));
        }
        for (index, block) in blocks.iter().enumerate() {
            starts.extend(heading_text(block)?.map(|heading| (index + 1, heading)));
        }
        let mut splits: Vec<PageSplit> = Vec::new();
        let text = LazyText::new(pdf, page_index);
        for (start, heading) in starts {
            let Some(mut split) = split_from(&text, blocks, start, &heading)? else { continue };
            if !split.blocks.iter().any(|block| splits.iter().any(|done| done.blocks.contains(block))) {
                split.continued = start == 0;
                splits.push(split);
            }
        }
        let Some(last) = splits.last() else {
            open = None;
            continue;
        };
        let left = match open {
            Some((_, left)) if splits.iter().all(|split| split.continued) => left - 1,
            _ => CONTINUE_PAGES,
        };
        open = Some((last.heading.clone(), left));
        let mut rebuilt = Vec::new();
        let mut removed = Vec::new();
        for split in &splits {
            for index in &split.blocks {
                removed.push(blocks[*index].text("block_id")?.into_owned());
            }
        }
        for index in 0..blocks.len() {
            let Some(split) = splits.iter().find(|split| split.blocks.contains(&index)) else {
                rebuilt.push(blocks[index].take());
                continue;
            };
            if index != split.blocks[0] {
                continue;
            }
            let ids = split.blocks.iter().map(|index| Ok(blocks[*index].text("block_id")?.into_owned()));
            let ids = ids.collect::<Result<Vec<_>>>()?;
            for entry in &split.entries {
                rebuilt.push(entry_block(&blocks[index], entry, split, &ids)?);
            }
            total += split.entries.len();
        }
        support::children_mut(document, "pages")?[page_index].object_mut()?.insert("blocks", rebuilt);
        renumber(document, page_index, &removed)?;
    }
    Ok(total)
}

/// 块号等于块在本页的位置；拆掉的块的旧号只留在条目的 `symbol_split_parent_block_ids` 里。
fn renumber(document: &mut Value, page_index: usize, removed: &[String]) -> Result<()> {
    let mut renamed = HashMap::new();
    let blocks = page_blocks(document, page_index)?;
    for (index, block) in blocks.iter_mut().enumerate() {
        let new_id = format!("p{:03}-b{index:04}", page_index + 1);
        let old_id = block.text("block_id")?.into_owned();
        let is_entry = support::is(block, "structure_role", ENTRY_STRUCTURE_ROLE)?;
        if !is_entry && !old_id.is_empty() && old_id != new_id && !removed.contains(&old_id) {
            renamed.insert(old_id, new_id.clone());
        }
        let fields = block.object_mut()?;
        fields.insert("block_id", new_id);
        fields.insert("order", index);
        fields.insert("reading_order", index);
    }
    if renamed.is_empty() {
        return Ok(());
    }
    // 条目里记的旧号不换：先拿出来，换完再放回去。
    let mut kept = Vec::new();
    for block in blocks {
        if support::is(block, "structure_role", ENTRY_STRUCTURE_ROLE)? {
            item(block, "metadata")?;
            let metadata = support::child_dict(block, "metadata", "pop")?.object_mut()?;
            let ids = metadata.remove("symbol_split_parent_block_ids").unwrap_or_default();
            kept.push((ids, metadata.get("symbol_split_parent_block_id").cloned().unwrap_or_default()));
        }
    }
    replace_ids(document, &renamed);
    let mut kept = kept.into_iter();
    for block in page_blocks(document, page_index)? {
        if support::is(block, "structure_role", ENTRY_STRUCTURE_ROLE)? {
            let (ids, id) = kept.next().unwrap_or_default();
            let metadata = support::child_object(block, "metadata")?;
            metadata.insert("symbol_split_parent_block_ids", ids);
            metadata.insert("symbol_split_parent_block_id", id);
        }
    }
    Ok(())
}
