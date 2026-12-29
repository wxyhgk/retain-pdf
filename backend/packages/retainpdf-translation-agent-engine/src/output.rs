//! agent 的结果写回每页的记录。
use crate::input::{block_source, should_translate, Marks};
use retainpdf_json::{array, Object, Value};
use retainpdf_language::{is_copy, judge, Need};
use retainpdf_py::{Py, Result};
use retainpdf_regex::regex;
use retainpdf_translation_agent::{BlockResult, Results, Status};
use retainpdf_translation_core::item::is_group_unit_id;
use retainpdf_translation_core::payload::{
    apply_revised_member_text, apply_revised_unit_text, flat, join_unit_text, mark_keep_origin, mark_translation_failed, record_translation_diagnostics,
};
use retainpdf_translation_core::Pages;
use std::collections::{BTreeMap, BTreeSet, HashMap};

fn issue_codes(result: Option<&BlockResult>) -> Value {
    let codes: BTreeSet<&str> = result.iter().flat_map(|result| &result.issues).map(|issue| &*issue.code).collect();
    codes.into_iter().collect()
}

/// 翻不成：保留原文，不卡发布，任务完成时提示有几块没翻。
fn mark_dead_letter(item: &mut Value, reason: &str, result: Option<&BlockResult>) -> Result<()> {
    mark_translation_failed(item, &Value::Null)?;
    let updates: Object = [
        ("item_id", item.find("item_id")?.cloned().unwrap_or_else(|| "".into())),
        ("page_idx", item.field("page_idx")?.clone()),
        ("route_path", array!["agent", "dead_letter"]),
        ("fallback_to", "dead_letter_queue".into()),
        ("degradation_reason", reason.into()),
        ("final_status", "failed".into()),
        ("dead_letter", true.into()),
        ("agent_attempts", result.map_or(0, |result| result.attempts).into()),
        ("agent_issue_codes", issue_codes(result)),
    ]
    .into_iter()
    .collect();
    record_translation_diagnostics(item, "agent", &updates)
}

/// 返回改了的页。
pub fn write_back(book: &mut Pages, results: &Results, marks: &Marks) -> Result<BTreeSet<i64>> {
    let pages: Vec<i64> = book.iter().flat_map(|(page, items)| items.iter().map(|_| *page)).collect();
    let mut items = flat(book);
    let mut places = HashMap::new();
    for (at, item) in items.iter().enumerate() {
        places.insert(item.text("item_id")?.into_owned(), at);
    }
    let (mut changed, mut groups) = (BTreeSet::new(), BTreeMap::new());
    for result in results.iter() {
        let Some(at) = places.get(&result.id).copied() else { continue };
        let item = &mut *items[at];
        if !should_translate(item)? {
            continue;
        }
        changed.insert(pages[at]);
        let Some(translation) = result.translation.as_deref().filter(|text| !text.is_empty() && result.status != Status::FallbackSource)
        else {
            mark_dead_letter(item, "agent_fallback_source", Some(result))?;
            continue;
        };
        let source = block_source(item)?;
        let is_alone = item.children("translation_unit_member_ids")?.len() <= 1;
        if is_alone && is_copy(&source, translation) && judge(&source) != Need::Prose {
            let note = result.issues.iter().find(|issue| issue.code == "kept_origin");
            let reason = note.map_or("模型原样交回", |issue| &*issue.message).to_owned();
            mark_keep_origin(item)?;
            let updates: Object = [
                ("route_path", array!["agent", "keep_origin"]),
                ("final_status", "kept_origin".into()),
                ("keep_reason", reason.into()),
                ("agent_attempts", result.attempts.into()),
                ("agent_issue_codes", issue_codes(Some(result))),
            ]
            .into_iter()
            .collect();
            record_translation_diagnostics(item, "agent", &updates)?;
            continue;
        }
        let unit_id = item.text("translation_unit_id")?.into_owned();
        let members = item.children("translation_unit_member_ids")?.into_owned();
        let is_member = is_group_unit_id(&unit_id) && members.len() > 1;
        let members: Vec<&str> = members.iter().filter(|_| is_member).filter_map(Value::as_str).collect();
        // 中文语序会把角标挪过切点，自己的表里没有的查整组的
        let tables: Vec<_> = std::iter::once(&*result.id).chain(members.iter().copied()).filter_map(|id| marks.get(id)).collect();
        let text = restore_marks(translation, &tables)?;
        apply_revised_member_text(item, &text, !is_member)?;
        let updates: Object = [
            ("route_path", array!["agent"]),
            ("agent_status", result.status.name().into()),
            ("agent_attempts", result.attempts.into()),
            ("agent_issue_codes", issue_codes(Some(result))),
        ]
        .into_iter()
        .collect();
        record_translation_diagnostics(item, "agent", &updates)?;
        if is_member {
            groups.insert(unit_id, members.iter().filter_map(|id| places.get(*id).copied()).collect::<Vec<_>>());
        }
    }
    // 每块的写好了，再拼成整组的
    for members in groups.into_values() {
        let texts = members.iter().map(|at| items[*at].text("protected_translated_text")).collect::<Result<Vec<_>>>()?;
        let whole = join_unit_text(&texts);
        for at in members {
            apply_revised_unit_text(items[at], &whole)?;
            changed.insert(pages[at]);
        }
    }
    Ok(changed)
}

/// 脚注标记换回原来的写法。表里没有的（模型把 `13, 33` 写成 `13,33`）写成上标公式，不能把标记露在译文里。
pub fn restore_marks(text: &str, tables: &[&HashMap<String, String>]) -> Result<String> {
    Ok(regex!(r"\{\{fn:([^{}]+)\}\}").sub_with(text, 0, |found| {
        let number = found.group(1).unwrap_or_default();
        let known = tables.iter().find_map(|table| table.get(number));
        known.cloned().unwrap_or_else(|| format!("$ ^{{{number}}} $"))
    })?)
}

/// 要翻却没拿到结果的块。不该有，标成死信免得卡住整份文档。返回改了的页。
pub fn mark_unanswered(book: &mut Pages) -> Result<BTreeSet<i64>> {
    let mut changed = BTreeSet::new();
    for (page, items) in book {
        for item in items {
            if should_translate(item)? && item.text("final_status")?.is_empty() && !block_source(item)?.is_empty() {
                mark_dead_letter(item, "agent_no_result", None)?;
                changed.insert(*page);
            }
        }
    }
    Ok(changed)
}
