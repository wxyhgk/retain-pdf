//! 旧识别结果补拆目录：重新翻译用旧的整理结果时，目录还没按现在的规则拆成条目的，按原文 PDF 再拆一遍。
//!
//! 两种要补：一整块的目录；旧拆法拆出的条目（没有 `toc_entry_title_lines`，原位替换用不上），合回一块再拆，
//! 重拆出的条目比原来少的那组不动。文字层读不出条目时什么都不改。
use super::pdf::Pdf;
use super::support::{self, child_object, rounded};
use super::toc_pages::{
    group_region, is_split, is_toc_block, page_blocks, split_toc_blocks_with_text_layer, ENTRY_STRUCTURE_ROLE,
};
use crate::py::{Py, Result};
use retainpdf_json::{array, object, Object, Value};
use std::collections::{BTreeMap, BTreeSet};

/// 现在的拆法每条都记这个字段，旧拆法的条目没有。
pub const TITLE_LINES_KEY: &str = "toc_entry_title_lines";

/// 第几页、原目录块的号。
type Key = (usize, String);

/// 块的 `metadata`，不是 dict 当空的。
fn metadata(block: &Value) -> Result<Option<&Object>> {
    Ok(block.field("metadata")?.as_object())
}

fn parent_id(block: &Value) -> Result<String> {
    let Some(metadata) = metadata(block)? else { return Ok(String::new()) };
    Ok(metadata.get("toc_split_parent_block_id").map(|id| crate::py::str_or_empty(id).into_owned()).unwrap_or_default())
}

fn is_entry(block: &Value) -> Result<bool> {
    support::is(block, "structure_role", ENTRY_STRUCTURE_ROLE)
}

fn has_title_lines(block: &Value) -> Result<bool> {
    Ok(metadata(block)?.is_some_and(|metadata| metadata.contains_key(TITLE_LINES_KEY)))
}

/// 旧拆法拆出的每一组：条目和页码小块在页上的位置。
fn legacy_groups(document: &Value) -> Result<BTreeMap<Key, Vec<usize>>> {
    let mut groups: BTreeMap<Key, Vec<usize>> = BTreeMap::new();
    for (page_index, page) in document.children("pages")?.iter().enumerate() {
        let blocks = page.children("blocks")?;
        let mut parents = BTreeSet::new();
        for block in blocks.iter() {
            if is_entry(block)? && !has_title_lines(block)? {
                parents.insert(parent_id(block)?);
            }
        }
        parents.remove("");
        for (index, block) in blocks.iter().enumerate() {
            let parent = parent_id(block)?;
            if is_split(block)? && parents.contains(&parent) {
                groups.entry((page_index, parent)).or_default().push(index);
            }
        }
    }
    Ok(groups)
}

/// 要不要补拆：一整块的目录有几块、旧拆法的条目有几组。都是 0 就不用补。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct TocUpgradeNeeds {
    pub whole_blocks: usize,
    pub legacy_groups: usize,
}

pub fn toc_upgrade_needs(document: &Value) -> Result<TocUpgradeNeeds> {
    let mut whole_blocks = 0;
    for page in document.children("pages")?.iter() {
        for block in page.children("blocks")?.iter() {
            whole_blocks += usize::from(is_toc_block(block)?);
        }
    }
    Ok(TocUpgradeNeeds { whole_blocks, legacy_groups: legacy_groups(document)?.len() })
}

/// 把旧拆法的一组条目合回一块目录：照条目抄，去掉条目自己的字段。
fn restored_parent(group: &[&Value], id: &str) -> Result<Option<Value>> {
    let Some(region) = group_region(group.iter().copied())? else { return Ok(None) };
    let mut base = group[0];
    let mut texts = Vec::new();
    for block in group {
        if is_entry(block)? {
            if !is_entry(base)? {
                base = block;
            }
            let text = block.text("text")?;
            if !text.is_empty() {
                texts.push(text.into_owned());
            }
        }
    }
    let mut metadata = metadata(base)?.cloned().unwrap_or_default();
    metadata.retain(|key, _| !key.starts_with("toc_") && !key.starts_with("fixed_translation"));
    metadata.insert("structure_role", "table_of_contents");
    metadata.insert("layout_role", "toc");
    metadata.insert("semantic_role", "table_of_contents");
    let (bbox, text) = (support::value(&rounded(&region, 3)), texts.join("\n"));
    let mut parent = base.clone();
    let fields = parent.object_mut()?;
    fields.retain(|key, _| !matches!(key, "lines" | "segments"));
    fields.insert("block_id", id);
    fields.insert("bbox", bbox.clone());
    fields.insert("geometry", object! { "bbox" => bbox });
    fields.insert("text", text.as_str());
    fields.insert("sub_type", "table_of_contents");
    fields.insert("structure_role", "table_of_contents");
    fields.insert("layout_role", "toc");
    fields.insert("semantic_role", "table_of_contents");
    fields.insert("tags", array!["table_of_contents", "toc"]);
    fields.insert("content", object! { "kind" => "text", "text" => text, "line_texts" => texts });
    fields.insert("metadata", metadata);
    Ok(Some(parent))
}

/// 把要重拆的组换回一整块目录，放在这组第一块的位置；给出每组的临时块号。
fn restore_groups(
    document: &mut Value, groups: &BTreeMap<Key, Vec<usize>>, attempt: &BTreeSet<Key>,
) -> Result<BTreeMap<Key, String>> {
    let mut temp_ids = BTreeMap::new();
    // 每一页：第几块换成什么，哪几块去掉。
    let mut plans: BTreeMap<usize, BTreeMap<usize, Option<Value>>> = BTreeMap::new();
    for (number, key) in attempt.iter().enumerate() {
        let Some(members) = groups.get(key) else { continue };
        let blocks = page_blocks(document, key.0)?;
        let group: Vec<&Value> = members.iter().map(|index| &blocks[*index]).collect();
        let id = format!("toc-upgrade-parent-{number}");
        let Some(parent) = restored_parent(&group, &id)? else { continue };
        let plan = plans.entry(key.0).or_default();
        plan.extend(members.iter().map(|index| (*index, None)));
        plan.insert(members[0], Some(parent));
        temp_ids.insert(key.clone(), id);
    }
    for (page_index, mut plan) in plans {
        let blocks = page_blocks(document, page_index)?.iter_mut().enumerate();
        let rebuilt = blocks.filter_map(|(index, block)| plan.remove(&index).unwrap_or_else(|| Some(block.take())));
        let rebuilt: Vec<Value> = rebuilt.collect();
        support::children_mut(document, "pages")?[page_index].object_mut()?.insert("blocks", rebuilt);
    }
    Ok(temp_ids)
}

fn resplit_entries(document: &mut Value, page_index: usize, id: &str) -> Result<usize> {
    let mut count = 0;
    for block in page_blocks(document, page_index)? {
        let own = metadata(block)?.and_then(|metadata| metadata.get("toc_split_parent_block_id"));
        let is_own = own.and_then(Value::as_str) == Some(id);
        count += usize::from(is_entry(block)? && is_own && has_title_lines(block)?);
    }
    Ok(count)
}

/// 补拆的结果。`split` 是 0 时文档一点没动。
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub struct TocUpgrade {
    /// 拆了几块目录，含重拆的旧组。
    pub split: usize,
    pub legacy_groups: usize,
    pub legacy_resplit: usize,
}

/// 按原文 PDF 的文字层补拆目录，直接改 `document`。
///
/// 旧组先全部合回去拆一遍，重拆出的条目变少的组放回旧条目，剩下的从头再试（块号整页重编，不能单独撤回一组）。
pub fn upgrade_toc_blocks(document: &mut Value, pdf: &dyn Pdf) -> Result<TocUpgrade> {
    let groups = legacy_groups(document)?;
    let mut old_counts = BTreeMap::new();
    for (key, members) in &groups {
        let blocks = page_blocks(document, key.0)?;
        let mut count = 0;
        for index in members {
            count += usize::from(is_entry(&blocks[*index])?);
        }
        old_counts.insert(key, count);
    }
    let mut attempt: BTreeSet<Key> = groups.keys().cloned().collect();
    let (mut trial, temp_ids, split) = loop {
        let mut trial = document.clone();
        let temp_ids = restore_groups(&mut trial, &groups, &attempt)?;
        let split = split_toc_blocks_with_text_layer(&mut trial, pdf)?;
        let mut kept = BTreeSet::new();
        for key in &attempt {
            if let Some(id) = temp_ids.get(key) {
                if resplit_entries(&mut trial, key.0, id)? >= old_counts[key] {
                    kept.insert(key.clone());
                }
            }
        }
        if kept.len() == attempt.len() {
            break (trial, temp_ids, split);
        }
        attempt = kept;
    };
    if split == 0 {
        return Ok(TocUpgrade { legacy_groups: groups.len(), ..TocUpgrade::default() });
    }
    // 临时块号换回原目录块的号：认上下文按它把一页的条目分组。
    for ((page_index, parent), id) in &temp_ids {
        for block in page_blocks(&mut trial, *page_index)? {
            let own = metadata(block)?.and_then(|metadata| metadata.get("toc_split_parent_block_id"));
            if own.and_then(Value::as_str) == Some(id) {
                child_object(block, "metadata")?.insert("toc_split_parent_block_id", parent.as_str());
            }
        }
    }
    *document = trial;
    Ok(TocUpgrade { split, legacy_groups: groups.len(), legacy_resplit: temp_ids.len() })
}
