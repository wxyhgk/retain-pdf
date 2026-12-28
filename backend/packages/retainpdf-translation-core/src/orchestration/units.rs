//! 接续组定下来以后收尾，单元字段写齐。
use super::annotate_abstract_translation_groups;
use crate::item::should_translate;
use crate::payload::{
    apply_detached_member_text, flat, group_translation_complete, has_group_translation, has_item_translation, member_translation,
    refresh_translation_units, seed_orchestration_metadata, unit_translation,
};
use crate::reading_order::continuation_reading_order;
use crate::value::grouped;
use crate::Pages;
use retainpdf_json::Value;
use retainpdf_py::{eq, Py, Result};
use std::borrow::BorrowMut;
use std::collections::{BTreeSet, HashMap};

/// 整本重新算单元字段。
pub fn refresh_pages(pages: &mut Pages) -> Result<()> {
    refresh_translation_units(&mut flat(pages), false).map(drop)
}

/// 同上，返回哪几页变了。要整本复制一份来比，只在按页写盘时用。
pub fn refresh_pages_and_collect_changed(pages: &mut Pages) -> Result<BTreeSet<i64>> {
    let before = pages.clone();
    refresh_pages(pages)?;
    let is_same = |page: &i64, items: &Vec<Value>| items.iter().zip(&before[page]).all(|(new, old)| eq(new, old));
    Ok(pages.iter().filter(|(page, items)| !is_same(page, items)).map(|(page, _)| *page).collect())
}

/// 接续组、摘要组定下来以后写齐每块的单元字段。
///
/// 跨页的组只有整本一起看才完整：一页一页地调会把跨页的组当孤儿拆掉。整本用 [`flat`] 摊开。
pub fn finalize_orchestration_metadata<T: BorrowMut<Value>>(payload: &mut [T]) -> Result<()> {
    keep_translated_out_of_mixed_groups(payload)?;
    let mut sizes: HashMap<String, usize> = HashMap::new();
    for item in payload.iter() {
        *sizes.entry((*item).borrow().trimmed("continuation_group")?).or_default() += 1;
    }
    for item in payload.iter_mut() {
        let item = item.borrow_mut();
        // 只剩自己、也没有候选的前后块，就不是组。
        let group = item.trimmed("continuation_group")?;
        let mut is_orphan = !group.is_empty() && sizes.get(&group) == Some(&1);
        for key in ["continuation_candidate_prev_id", "continuation_candidate_next_id", "ocr_continuation_group_id"] {
            is_orphan = is_orphan && item.trimmed(key)?.is_empty();
        }
        if is_orphan {
            item.set("continuation_group", "")?;
        }
    }
    annotate_abstract_translation_groups(payload)?;
    for item in payload.iter_mut() {
        seed_orchestration_metadata(item.borrow_mut())?;
    }
    refresh_translation_units(payload, false).map(drop)
}

/// 续跑重新分组时，已有译文的块不和还没译的块拼在一起，返回挪出去几块。
///
/// 混着的组算没译完，整组都会重翻，已完成的块变回待办，断点守卫就判整本失败。所以这样拆：
/// - 上次整组一起译完、又都还在这一组里的，留在一起另成一组；
/// - 别的有译文的块挪出去，单元译文换成它自己那一段（那一段是空的就照旧留着整组译文，内容在别的成员身上）；
/// - 没译的块被隔成几段，各自成组，要翻的不到两块就不成组。不翻的块跟着所在的那一段走。
///
/// 全都译完、全都没译的组不动。
fn keep_translated_out_of_mixed_groups<T: BorrowMut<Value>>(payload: &mut [T]) -> Result<usize> {
    let mut in_groups = Vec::new();
    // 整组译文 → 整本书里记着它的块。
    let mut holders: HashMap<String, Vec<usize>> = HashMap::new();
    for (index, item) in payload.iter().enumerate() {
        let item = (*item).borrow();
        let group = item.trimmed("continuation_group")?;
        if !group.is_empty() {
            in_groups.push((group, index));
        }
        if should_translate(item)? {
            let shared = unit_translation(item)?;
            if !shared.is_empty() {
                holders.entry(shared).or_default().push(index);
            }
        }
    }
    let mut detached = 0;
    for (group, members) in grouped(in_groups) {
        let items: Vec<&Value> = members.iter().map(|&index| payload[index].borrow()).collect();
        let mut active = Vec::new();
        let mut translated = Vec::new();
        for (&index, item) in members.iter().zip(&items) {
            if should_translate(item)? {
                active.push(*item);
                if has_item_translation(item)? || has_group_translation(item)? {
                    translated.push(index);
                }
            }
        }
        if translated.is_empty() || group_translation_complete(&active)? {
            continue;
        }
        let mut shared_texts = Vec::new();
        for &index in &translated {
            shared_texts.push((unit_translation(payload[index].borrow())?, index));
        }
        shared_texts.retain(|(shared, _)| !shared.is_empty());
        // 块 → 它所在的、不拆的那一组。
        let mut kept: HashMap<usize, usize> = HashMap::new();
        for (unit, (shared, same)) in grouped(shared_texts).into_iter().enumerate() {
            let is_whole = holders.get(&shared).is_none_or(|holders| holders.iter().all(|holder| members.contains(holder)));
            if same.len() >= 2 && is_whole {
                kept.extend(same.into_iter().map(|index| (index, unit)));
            }
        }

        struct Segment {
            unit: Option<usize>,
            members: Vec<usize>,
        }
        let run = || Segment { unit: None, members: Vec::new() };
        let mut segments = vec![run()];
        for position in continuation_reading_order(&items)? {
            let index = members[position];
            if let Some(&unit) = kept.get(&index) {
                match segments.iter_mut().find(|segment| segment.unit == Some(unit)) {
                    Some(segment) => segment.members.push(index),
                    None => segments.extend([Segment { unit: Some(unit), members: vec![index] }, run()]),
                }
            } else if translated.contains(&index) {
                let item = payload[index].borrow_mut();
                item.set("continuation_group", "")?;
                item.set("continuation_decision", "kept_translated")?;
                if !member_translation(item)?.is_empty() {
                    apply_detached_member_text(item)?;
                }
                detached += 1;
                segments.push(run());
            } else if let Some(segment) = segments.last_mut() {
                segment.members.push(index);
            }
        }
        // 第一组沿用原来的组号，后面的加 `-r2`、`-r3`。
        let mut count = 0;
        for segment in segments {
            let mut wanted = 0;
            for &index in &segment.members {
                wanted += usize::from(should_translate(payload[index].borrow())?);
            }
            let mut name = String::new();
            if segment.unit.is_some() || wanted >= 2 {
                count += 1;
                name = if count == 1 { group.clone() } else { format!("{group}-r{count}") };
            }
            for index in segment.members {
                payload[index].borrow_mut().set("continuation_group", name.as_str())?;
            }
        }
    }
    Ok(detached)
}
