//! 目录页拆块：有文字层时，把 OCR 给的一整块目录拆成一条条只框住标题的小块。
//!
//! - 每条标题按原位置、原缩进放译文，框一直到页码列前面；章号放进条目的文字里跟着重画；页眉不在任何块里，留在原图上；
//! - 每条是独立的短块（`structure_role = toc_entry`）；读出页码的条目后面跟一个页码小块（`toc_page_label`），
//!   定译就是页码本身，排版时擦掉原来的页码、在原处重画；
//! - 每条另记标题每一行的框、章号的框、标签列（「Chapter 1」），原位替换用。
//!
//! 一行怎么读见 `lines`，几行怎么算一条见 `entries`。文字层读不出条目（扫描件、页码倒退、条目太少）时什么都不改，
//! 还是一整块。`context` 给目录 agent 出草稿、把它改过的草稿写回来。
mod adjacent;
mod blocks;
mod context;
mod entries;
mod lines;
mod spans;

pub use context::{apply_toc_context, context_drafts, page_draft, text_layer_kind, ScanLines};
pub use entries::{Role, TocEntry, TocPageSplit};
pub use lines::TitleLine;
pub use spans::{PageText, Span};
pub(super) use blocks::{page_blocks, replace_ids, small_piece};
pub(super) use context::group_region;
pub(super) use spans::{clean, contains, visual_lines, LazyText, Line, SCRIPT_SIZE_RATIO};

use super::pdf::Pdf;
use super::support::{self, four_or_zero, lower, Bbox};
use crate::py::{Py, Result};
use blocks::{drop_crowded_page_labels, entry_block, page_label_block, renumber_page_blocks};
use retainpdf_json::Value;
use std::collections::HashMap;

pub const ENTRY_STRUCTURE_ROLE: &str = "toc_entry";
pub const PAGE_LABEL_STRUCTURE_ROLE: &str = "toc_page_label";
pub const PAGE_LABEL_FIXED_TRANSLATION_SOURCE: &str = "toc_page_label";
pub const SPLIT_STRUCTURE_ROLES: [&str; 2] = [ENTRY_STRUCTURE_ROLE, PAGE_LABEL_STRUCTURE_ROLE];

/// 条目的框右边和页码列隔这么远。
const TITLE_RIGHT_GAP: f64 = 6.0;

/// 还没拆开的目录块。
pub fn is_toc_block(block: &Value) -> Result<bool> {
    let role = lower(block, "structure_role")?;
    if SPLIT_STRUCTURE_ROLES.contains(&role.as_str()) {
        return Ok(false);
    }
    let is_toc = |role: String| matches!(role.as_str(), "toc" | "table_of_contents");
    Ok(is_toc(role) || is_toc(lower(block, "sub_type")?) || is_toc(lower(block, "layout_role")?))
}

/// 已经拆出来的条目或页码小块。
pub(super) fn is_split(block: &Value) -> Result<bool> {
    support::in_set(block.field("structure_role")?, &SPLIT_STRUCTURE_ROLES)
}

/// 从文字层读出这一块目录的条目；读不出（没有文字层、条目太少、页码倒退）是 `None`。
pub fn split_toc_page(text: &PageText, region: &Bbox) -> Result<Option<TocPageSplit>> {
    let Some(parsed) = entries::parse_block(text.within(region), region, text.size[1])? else { return Ok(None) };
    let mut result = parsed.result;
    if !result.reject_reason()?.is_empty() {
        return Ok(None);
    }
    entries::assign_levels(&mut result.entries);
    Ok(Some(result))
}

/// 一块目录读出来的结果。
struct Split {
    result: TocPageSplit,
    /// 并进了漏在块外的行时，扩大以后的框。
    region: Option<Bbox>,
}

/// 把每页的目录块拆成条目小块，返回拆了几块。坐标要已经是 PDF 的点。
pub fn split_toc_blocks_with_text_layer(document: &mut Value, pdf: &dyn Pdf) -> Result<usize> {
    let mut split = 0;
    let pages = support::children_mut(document, "pages")?.len().min(pdf.page_count());
    for page_index in 0..pages {
        let page = &mut support::children_mut(document, "pages")?[page_index];
        let page_blocks = support::children_mut(page, "blocks")?;
        let (splits, absorbed) = read_page(page_blocks, pdf, page_index)?;
        if splits.is_empty() {
            continue;
        }
        split += splits.len();
        let mut rebuilt = Vec::new();
        for (index, block) in page_blocks.iter_mut().enumerate() {
            if absorbed.contains(&index) {
                continue;
            }
            match splits.get(&index) {
                Some(split) => write_entries(block, split, &mut rebuilt)?,
                None => rebuilt.push(block.take()),
            }
        }
        page.object_mut()?.insert("blocks", drop_crowded_page_labels(rebuilt)?);
        renumber_page_blocks(document, page_index)?;
    }
    Ok(split)
}

/// 先读这一页的每个目录块：OCR 漏在块外的目录行并进来，被框成一段正文的整块并进来（给出那些块的位置）。
fn read_page(blocks: &[Value], pdf: &dyn Pdf, page: usize) -> Result<(HashMap<usize, Split>, Vec<usize>)> {
    let (mut splits, mut absorbed) = (HashMap::new(), Vec::new());
    let text = LazyText::new(pdf, page);
    for (index, block) in blocks.iter().enumerate() {
        if !is_toc_block(block)? {
            continue;
        }
        let text = text.get()?;
        let raw = block.field("bbox")?;
        if !text.touches(raw)? {
            continue;
        }
        let region = four_or_zero(block, "bbox")?;
        let Some(mut result) = split_toc_page(text, &region)? else { continue };
        let others: Vec<usize> = (0..blocks.len()).filter(|at| *at != index && !absorbed.contains(at)).collect();
        let (grown, taken) = adjacent::adjacent_toc_lines(text, &region, &result, blocks, &others)?;
        let mut grown_region = None;
        if grown != region {
            if let Some(bigger) = split_toc_page(text, &grown)?.filter(|bigger| keeps_all(&result, bigger)) {
                result = bigger;
                grown_region = Some(grown);
                absorbed.extend(taken);
            }
        }
        splits.insert(index, Split { result, region: grown_region });
    }
    Ok((splits, absorbed))
}

/// 框变大以后，原来读出的条目一条不差、还多了新的；原来没读出页码、现在读出来的算对。
fn keeps_all(before: &TocPageSplit, after: &TocPageSplit) -> bool {
    let key = |entry: &TocEntry| (entry.number.clone(), entry.title.clone());
    let pages: HashMap<_, _> = after.entries.iter().map(|entry| (key(entry), entry.page_label.as_str())).collect();
    after.entries.len() > before.entries.len()
        && before.entries.iter().all(|entry| {
            pages.get(&key(entry)).is_some_and(|page| entry.page_label.is_empty() || entry.page_label == *page)
        })
}

fn write_entries(block: &Value, split: &Split, out: &mut Vec<Value>) -> Result<()> {
    let block_id = block.text("block_id")?;
    let right_edge = match split.result.page_column_x0 {
        Some(x0) if x0 != 0.0 => x0 - TITLE_RIGHT_GAP,
        _ => four_or_zero(block, "bbox")?[2],
    };
    for entry in &split.result.entries {
        let mut entry_block = entry_block(block, entry, &block_id, right_edge)?;
        if let Some(region) = &split.region {
            // 重读（认上下文）要按并进来以后的框读。
            let region = support::value(&support::rounded(region, 2));
            support::child_object(&mut entry_block, "metadata")?.insert("toc_split_parent_bbox", region);
        }
        out.push(entry_block);
        out.extend(page_label_block(block, entry, &block_id)?);
    }
    Ok(())
}
