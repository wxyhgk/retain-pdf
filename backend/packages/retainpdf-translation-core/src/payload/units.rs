//! 翻译单元：一块自己翻，或几块合成一组（`__cg__:组号`）一起翻。
use crate::item::{is_aggregate_geometry_member, is_group_unit_id, GROUP_ITEM_PREFIX};
use crate::reading_order::continuation_reading_order;
use crate::status::KEPT_ORIGIN;
use crate::value::{first, first_text, get_or, grouped, put, text};
use retainpdf_json::{object, Value};
use retainpdf_py::{items, items_or_empty, list, str_or_empty, strip, truthy, Py, Result};
use std::borrow::BorrowMut;
use std::collections::HashMap;

fn translation_unit_id(item: &Value) -> Result<String> {
    first_text(item, &["translation_unit_id", "item_id"])
}

pub fn translation_unit_member_ids(item: &Value) -> Result<Vec<String>> {
    trimmed_ids(item.field("translation_unit_member_ids")?)
}

fn trimmed_ids(members: &Value) -> Result<Vec<String>> {
    let ids = items_or_empty(members)?;
    Ok(ids.iter().map(|id| strip(&str_or_empty(id)).to_owned()).filter(|id| !id.is_empty()).collect())
}

/// 组的单元编号；单块的是空串。
pub fn existing_group_unit_id(item: &Value) -> Result<String> {
    Ok(Some(item.trimmed("translation_unit_id")?).filter(|id| is_group_unit_id(id)).unwrap_or_default())
}

/// 只剩一个成员的组不算组，按单块的编号。
pub fn effective_translation_unit_id(item: &Value) -> Result<String> {
    let unit_id = translation_unit_id(item)?;
    if is_group_unit_id(&unit_id) && translation_unit_member_ids(item)?.len() >= 2 {
        return Ok(unit_id);
    }
    first_text(item, &["item_id", "translation_unit_id"])
}

fn has_multi_member_group_unit(item: &Value) -> Result<bool> {
    Ok(is_group_unit_id(&translation_unit_id(item)?) && translation_unit_member_ids(item)?.len() >= 2)
}

/// 摘要组里，而且这一组真有两块以上。
pub fn is_aggregate_geometry_group_unit(item: &Value) -> Result<bool> {
    Ok(is_aggregate_geometry_member(item)? && has_multi_member_group_unit(item)?)
}

/// 这一块和谁一起翻：（来源，组号）。摘要组优先，其次接续组。分桶、起单元号都只认这一个先后。
fn effective_group(item: &Value) -> Result<Option<(&'static str, String)>> {
    for (source, key) in [("translation", "translation_group_id"), ("continuation", "continuation_group")] {
        let group = item.trimmed(key)?;
        if !group.is_empty() {
            return Ok(Some((source, group)));
        }
    }
    Ok(None)
}

fn group_unit_id(group: &str) -> String {
    format!("{GROUP_ITEM_PREFIX}{group}")
}

/// 同一组的键相同；自成一个单元的是空串。
fn group_key(item: &Value) -> Result<String> {
    if let Some((source, group)) = effective_group(item)? {
        return Ok(format!("{source}:{group}"));
    }
    let unit_id = existing_group_unit_id(item)?;
    Ok(if unit_id.is_empty() { unit_id } else { format!("unit:{unit_id}") })
}

// ── 有没有译文 ──────────────────────────────────────────────────────────────

fn has_text(item: &Value, keys: &[&str]) -> Result<bool> {
    Ok(!strip(text(first(item, keys)?, "strip")?).is_empty())
}

pub(crate) fn has_group_translation(item: &Value) -> Result<bool> {
    has_text(item, &["translation_unit_protected_translated_text", "group_protected_translated_text"])
}

pub(crate) fn has_item_translation(item: &Value) -> Result<bool> {
    has_text(item, &["translation_unit_protected_translated_text", "protected_translated_text", "translated_text"])
}

fn has_any_translation(item: &Value) -> Result<bool> {
    if has_multi_member_group_unit(item)? { has_group_translation(item) } else { has_item_translation(item) }
}

pub(super) fn clear_translation_fields(item: &mut Value) -> Result<()> {
    for key in [
        "translation_unit_protected_translated_text", "translation_unit_translated_text", "protected_translated_text",
        "translated_text", "group_protected_translated_text", "group_translated_text",
    ] {
        item.set(key, "")?;
    }
    Ok(())
}

/// 一页的计数，写进进度和总结。
pub fn summarize_payload(payload: &[Value], path: &str, page_idx: i64, classified_items: usize) -> Result<Value> {
    let (mut translated, mut skipped, mut pending) = (0i64, 0i64, 0i64);
    for item in payload {
        let is_done = has_any_translation(item)? || item.trimmed("final_status")? == KEPT_ORIGIN;
        let is_skipped = !crate::item::should_translate(item)?;
        translated += i64::from(is_done);
        skipped += i64::from(is_skipped);
        pending += i64::from(!is_done && !is_skipped);
    }
    Ok(object! {
        "translation_path" => path,
        "page_idx" => page_idx,
        "total_items" => payload.len() as i64,
        "translated_items" => translated,
        "pending_items" => pending,
        "classified_items" => classified_items as i64,
        "skipped_items" => skipped,
    })
}

// ── 单元字段 ────────────────────────────────────────────────────────────────

/// 自成一个单元。返回字段变了没有。
fn seed_single_unit(item: &mut Value) -> Result<bool> {
    let item_id = item.text("item_id")?.into_owned();
    let members: Vec<Value> = if item_id.is_empty() { Vec::new() } else { vec![item_id.as_str().into()] };
    let source = get_or(item, "protected_source_text", "")?;
    let formula_map = get_or(item, "formula_map", Vec::<Value>::new())?;
    let protected_map = get_or(item, "protected_map", formula_map.clone())?;
    let mut is_changed = put(item, "translation_unit_id", item_id)?;
    is_changed |= put(item, "translation_unit_kind", "single")?;
    is_changed |= put(item, "translation_unit_member_ids", members)?;
    is_changed |= put(item, "translation_unit_protected_source_text", source)?;
    is_changed |= put(item, "translation_unit_formula_map", formula_map)?;
    is_changed |= put(item, "translation_unit_protected_map", protected_map)?;
    Ok(is_changed)
}

/// 整组共有的字段，组里每一块都写一份。
#[derive(Clone)]
pub(super) struct GroupUnit {
    pub id: String,
    pub member_ids: Vec<Value>,
    pub source: String,
    pub formula_map: Vec<Value>,
    pub protected_map: Vec<Value>,
}

/// 返回字段变了没有。
pub(super) fn seed_group_unit(item: &mut Value, unit: GroupUnit) -> Result<bool> {
    let mut is_changed = put(item, "translation_unit_id", unit.id)?;
    is_changed |= put(item, "translation_unit_kind", "group")?;
    is_changed |= put(item, "translation_unit_member_ids", unit.member_ids)?;
    is_changed |= put(item, "translation_unit_protected_source_text", unit.source.as_str())?;
    is_changed |= put(item, "translation_unit_formula_map", unit.formula_map.clone())?;
    is_changed |= put(item, "translation_unit_protected_map", unit.protected_map.clone())?;
    is_changed |= put(item, "group_protected_source_text", unit.source)?;
    is_changed |= put(item, "group_formula_map", unit.formula_map)?;
    is_changed |= put(item, "group_protected_map", unit.protected_map)?;
    Ok(is_changed)
}

/// 按组号、单元号重新算出每块的单元字段，返回有没有变化。
///
/// `keep_external_groups`：手上只有一页时用。跨页的组在这一页只有一个成员，不能当单块把整组译文清掉。
pub fn refresh_translation_units<T: BorrowMut<Value>>(payload: &mut [T], keep_external_groups: bool) -> Result<bool> {
    struct Group {
        unit_id: String,
        member_ids: Vec<Value>,
    }
    let keys = payload.iter().map(|item| group_key((*item).borrow())).collect::<Result<Vec<_>>>()?;
    let filled = keys.iter().enumerate().filter(|(_, key)| !key.is_empty()).map(|(index, key)| (key.clone(), index));
    let mut groups = HashMap::new();
    for (key, members) in grouped(filled) {
        if members.len() < 2 {
            continue;
        }
        let mut members: Vec<&Value> = members.iter().map(|&index| payload[index].borrow()).collect();
        if key.starts_with("continuation:") {
            members = continuation_reading_order(&members)?.into_iter().map(|index| members[index]).collect();
        }
        let member_ids = members.iter().map(|item| Ok(item.text("item_id")?.into_owned().into())).collect::<Result<_>>()?;
        groups.insert(key, Group { unit_id: shared_unit_id(&members)?, member_ids });
    }

    let mut is_changed = false;
    for (item, key) in payload.iter_mut().zip(&keys) {
        let item = item.borrow_mut();
        if let Some(group) = groups.get(key) {
            let formula_map = list(first(item, &["translation_unit_formula_map", "formula_map"])?)?;
            let own_map = match item.field("translation_unit_protected_map")? {
                map if truthy(map) => map.clone(),
                _ => get_or(item, "protected_map", formula_map.clone())?,
            };
            let unit = GroupUnit {
                id: group.unit_id.clone(),
                member_ids: group.member_ids.clone(),
                source: first_text(item, &["translation_unit_protected_source_text", "protected_source_text"])?,
                formula_map,
                protected_map: list(&own_map)?,
            };
            is_changed |= seed_group_unit(item, unit)?;
            continue;
        }
        if keep_external_groups && !key.is_empty() && has_external_members(item)? {
            continue;
        }
        is_changed |= seed_single_unit(item)?;
        for (key, empty) in [
            ("group_protected_source_text", Value::from("")),
            ("group_formula_map", Value::Array(Vec::new())),
            ("group_protected_map", Value::Array(Vec::new())),
            ("group_protected_translated_text", "".into()),
            ("group_translated_text", "".into()),
        ] {
            if truthy(item.field(key)?) {
                item.set(key, empty)?;
                is_changed = true;
            }
        }
    }
    Ok(is_changed)
}

/// 组里只有一个现成的单元号就用它；没有或不止一个，按组号起。
fn shared_unit_id(members: &[&Value]) -> Result<String> {
    let mut existing: Vec<String> = Vec::new();
    for member in members {
        let id = existing_group_unit_id(member)?;
        if !id.is_empty() && !existing.contains(&id) {
            existing.push(id);
        }
    }
    if existing.len() != 1 {
        for member in members {
            if let Some((_, group)) = effective_group(member)? {
                return Ok(group_unit_id(&group));
            }
        }
    }
    Ok(existing.into_iter().next().unwrap_or_default())
}

fn has_external_members(item: &Value) -> Result<bool> {
    let item_id = item.text("item_id")?;
    // 写着 null 的照 Python 报错，不当成空的。
    let members = item.find("translation_unit_member_ids")?.map(items).transpose()?.unwrap_or_default();
    let is_external = trimmed_ids(&Value::Array(members.into_owned()))?.iter().any(|id| *id != item_id);
    Ok(!item_id.is_empty() && is_external)
}

/// 分完组以后补齐单元号、种类、候选的前后块。
pub(crate) fn seed_orchestration_metadata(item: &mut Value) -> Result<()> {
    if !crate::item::should_translate(item)? {
        // 策略阶段写的详细原因不盖掉，只补缺。
        if item.trimmed("skip_reason")?.is_empty() {
            let label = item.text("classification_label")?.into_owned();
            item.set("skip_reason", label)?;
        }
    } else {
        item.set("skip_reason", "")?;
    }
    let item_id = item.text("item_id")?.into_owned();
    let unit_id = effective_group(item)?.map_or(item_id, |(_, group)| group_unit_id(&group));
    let is_group = is_group_unit_id(&unit_id);
    item.set("translation_unit_id", unit_id)?;
    item.set("translation_unit_kind", if is_group { "group" } else { "single" })?;
    if !is_group {
        seed_single_unit(item)?;
    }
    for (key, from) in [
        ("candidate_pair_prev_id", "continuation_candidate_prev_id"),
        ("candidate_pair_next_id", "continuation_candidate_next_id"),
    ] {
        let id = item.text(from)?.into_owned();
        item.set(key, id)?;
    }
    Ok(())
}
