//! 同一页连着的几块摘要合成一组翻，每块各留自己的原文和位置。
use crate::item::{own_source, should_translate, AGGREGATE_GEOMETRY_GROUP_STRATEGY};
use crate::value::{bbox, put};
use retainpdf_blocks::Block;
use retainpdf_json::Value;
use retainpdf_py::{int, strip, truthy, Py, Result};
use std::borrow::BorrowMut;
use std::collections::HashSet;

const KIND: &str = "abstract";
const KEYS: [&str; 3] = ["translation_group_id", "translation_group_kind", "translation_group_strategy"];

/// 返回新编进组的块数。已经单独译过的不动；译文还没有、又不再成组的，组的标记清掉。
pub fn annotate_abstract_translation_groups<T: BorrowMut<Value>>(payload: &mut [T]) -> Result<usize> {
    let mut annotated = 0;
    let mut active = HashSet::new();
    for run in runs(payload)? {
        let item = |index: usize| -> &Value { payload[index].borrow() };
        let group = format!("abstract:{}", item(run.start).trimmed("item_id")?);
        let values = [&*group, KIND, AGGREGATE_GEOMETRY_GROUP_STRATEGY];
        let (mut is_grouped, mut is_translated) = (true, false);
        for index in run.clone() {
            for (key, value) in KEYS.into_iter().zip(values) {
                is_grouped = is_grouped && item(index).trimmed(key)? == value;
            }
            is_translated = is_translated || has_translation(item(index))?;
        }
        if is_translated && !is_grouped {
            continue;
        }
        for item in &mut payload[run] {
            let item = item.borrow_mut();
            let mut is_changed = false;
            for (key, value) in KEYS.into_iter().zip(values) {
                is_changed |= put(item, key, value)?;
            }
            annotated += usize::from(is_changed);
            active.insert(item.trimmed("item_id")?);
        }
    }
    active.remove("");
    for item in payload {
        let item = item.borrow_mut();
        if !active.contains(&item.trimmed("item_id")?) && item.trimmed("translation_group_kind")? == KIND && !has_translation(item)? {
            KEYS.into_iter().try_for_each(|key| item.set(key, ""))?;
        }
    }
    Ok(annotated)
}

/// 同一页连着两块以上的摘要。
fn runs<T: BorrowMut<Value>>(payload: &[T]) -> Result<Vec<std::ops::Range<usize>>> {
    let mut runs: Vec<(std::ops::Range<usize>, i64)> = Vec::new();
    for (index, item) in payload.iter().enumerate() {
        let item = (*item).borrow();
        if !is_abstract(item)? {
            continue;
        }
        let page = int(item.field("page_idx")?).ok().and_then(|page| page.as_i64()).unwrap_or(-1);
        match runs.last_mut() {
            Some((run, run_page)) if run.end == index && *run_page == page => run.end += 1,
            _ => runs.push((index..index + 1, page)),
        }
    }
    Ok(runs.into_iter().map(|(run, _)| run).filter(|run| run.len() >= 2).collect())
}

fn is_abstract(item: &Value) -> Result<bool> {
    let block = Block::of(item)?;
    Ok(block.own_semantic_role() == KIND
        && matches!(&*block.own_layout_role(), "" | "paragraph" | "list_item")
        && matches!(&*block.own_structure_role(), "" | "body" | "abstract")
        && should_translate(item)?
        && !strip(&own_source(item)?).is_empty()
        && truthy(item.field("bbox")?)
        && bbox(item)?.is_some())
}

fn has_translation(item: &Value) -> Result<bool> {
    for key in [
        "translation_unit_protected_translated_text", "translation_unit_translated_text", "group_protected_translated_text",
        "group_translated_text", "protected_translated_text", "translated_text",
    ] {
        if !item.trimmed(key)?.is_empty() {
            return Ok(true);
        }
    }
    Ok(false)
}
