//! 还没翻的单元，接续组在这里拼成一整段。
use super::split::formulas_between;
use super::units::{effective_translation_unit_id, has_item_translation, refresh_translation_units, seed_group_unit, GroupUnit};
use crate::item::{is_aggregate_geometry_member, is_group_unit_id, should_translate};
use crate::reading_order::continuation_reading_order;
use crate::value::{first, get_or, grouped, text};
use retainpdf_blocks::Block;
use retainpdf_json::{object, Value};
use retainpdf_py::{int, squeeze, strip, truthy, type_name, unicode::is_alpha, Error, Py, Result};
use retainpdf_regex::regex;
use std::borrow::BorrowMut;
use std::collections::HashSet;

/// 一个待翻的单元。
#[derive(Clone, Debug)]
pub enum Pending {
    /// 单块，在传进来的那一列里的下标。
    Block(usize),
    /// 一组拼成的一段，写法和块一样，`item_id` 是 `__cg__:组号`。
    Group(Value),
}

/// 待翻的单元，单块在前。顺带把每块的单元字段算好；拼不成一段的组（太长、公式太多、没有原文）拆回单块。
///
/// `deferred` 里的块这一轮先不翻，组里有一块先不翻，整组都不翻（边 OCR 边翻时，最后一段还不知道接不接下一页）。
pub fn pending_translation_items<T: BorrowMut<Value>>(payload: &mut [T], deferred: &HashSet<String>) -> Result<Vec<Pending>> {
    refresh_translation_units(payload, false)?;
    let mut deferred_units = HashSet::new();
    if !deferred.is_empty() {
        for item in payload.iter() {
            let item = (*item).borrow();
            if deferred.contains(&*item.text("item_id")?) {
                deferred_units.insert(effective_translation_unit_id(item)?);
            }
        }
    }
    let mut units = Vec::new();
    let mut in_groups = Vec::new();
    for (index, item) in payload.iter().enumerate() {
        let item = (*item).borrow();
        if !should_translate(item)? {
            continue;
        }
        let unit_id = effective_translation_unit_id(item)?;
        if deferred_units.contains(&unit_id) {
            continue;
        }
        if is_group_unit_id(&unit_id) {
            in_groups.push((unit_id, index));
        } else if !has_item_translation(item)? {
            units.push(Pending::Block(index));
        }
    }
    for (unit_id, mut members) in grouped(in_groups) {
        let items: Vec<&Value> = members.iter().map(|&index| payload[index].borrow()).collect();
        if group_translation_complete(&items)? {
            continue;
        }
        if truthy(items[0].field("continuation_group")?) && !truthy(items[0].field("translation_group_id")?) {
            // 要在找夹着的公式之前排，公式和块才对得上。
            members = continuation_reading_order(&items)?.into_iter().map(|index| members[index]).collect();
        }
        match build_group(payload, &unit_id, &members)? {
            Some(unit) => units.push(Pending::Group(unit)),
            None => {
                for index in members {
                    if !has_item_translation(payload[index].borrow())? {
                        units.push(Pending::Block(index));
                    }
                }
            }
        }
    }
    Ok(units)
}

// ── 译完没有 ────────────────────────────────────────────────────────────────

/// 整组一起译的那一段，空白并成一个，用来认「是同一个单元一起译的」。
pub(crate) fn unit_translation(item: &Value) -> Result<String> {
    let keys = &["translation_unit_protected_translated_text", "group_protected_translated_text"];
    Ok(squeeze(text(first(item, keys)?, "split")?))
}

/// 这一块自己分到的译文，不看整组的：整组字段里可能是上次单独译时留下的。
pub(crate) fn member_translation(item: &Value) -> Result<String> {
    Ok(squeeze(text(first(item, &["protected_translated_text", "translated_text"])?, "split")?))
}

/// 组里每块身上是同一段整组译文，或者每块都有自己的译文，才算译完。
pub fn group_translation_complete(items: &[&Value]) -> Result<bool> {
    let Some(first) = items.first() else { return Ok(false) };
    let shared = unit_translation(first)?;
    if !shared.is_empty() && all(items, |item| Ok(unit_translation(item)? == shared))? {
        return Ok(true);
    }
    all(items, |item| Ok(!member_translation(item)?.is_empty()))
}

fn all(items: &[&Value], is_ok: impl Fn(&Value) -> Result<bool>) -> Result<bool> {
    for item in items {
        if !is_ok(item)? {
            return Ok(false);
        }
    }
    Ok(true)
}

// ── 拼组 ────────────────────────────────────────────────────────────────────

/// 几块拼成一段，占位符重新编号，写回每块的单元字段。拼不成的拆回单块，返回 `None`。
fn build_group<T: BorrowMut<Value>>(payload: &mut [T], unit_id: &str, members: &[usize]) -> Result<Option<Value>> {
    let items: Vec<&Value> = members.iter().map(|&index| payload[index].borrow()).collect();
    let mut chunks = Vec::new();
    let (mut formula_map, mut protected_map) = (Vec::new(), Vec::new());
    let mut next = Numbers { formula: 1, term: 1 };
    for item in &items {
        let source = renumber(item, unit_id, &mut next, &mut formula_map, &mut protected_map)?;
        chunks.push(strip(&source).to_owned());
    }
    let mut is_direct = false;
    for item in &items {
        is_direct = is_direct || item.trimmed("math_mode")? == "direct_typst";
    }
    let formulas = if is_direct { formulas_between(payload, members)? } else { vec![String::new(); members.len()] };
    let source = join_member_sources(&chunks, &formulas)?;
    let reason = if source.is_empty() { Some("empty_continuation_group") } else { too_heavy(&source, &items)? };
    if let Some(reason) = reason {
        for &index in members {
            reset_to_single(payload[index].borrow_mut(), reason)?;
        }
        return Ok(None);
    }

    let member_ids = items.iter().map(|item| get_or(item, "item_id", "")).collect::<Result<Vec<_>>>()?;
    let member = |((id, chunk), formula): ((&Value, &String), &String)| {
        let mut member = object! { "item_id" => retainpdf_py::str_or_empty(id).into_owned(), "protected_source_text" => chunk.as_str() };
        if !formula.is_empty() {
            member.object_mut()?.insert("formula_before", formula.as_str());
        }
        Ok(member)
    };
    let member_records = member_ids.iter().zip(&chunks).zip(&formulas).map(member).collect::<Result<Vec<Value>>>()?;
    let head = items[0];
    let block = Block::of(head)?;
    let kind = Some(block.own_kind()).filter(|kind| !kind.is_empty()).unwrap_or_else(|| "text".into());
    let or = |text: String, fallback: &str| if text.is_empty() { fallback.to_owned() } else { text };
    let order = match head.find("reading_order")? {
        Some(order) => order,
        None => head.field("block_idx")?,
    };
    let unit = object! {
        "item_id" => unit_id,
        "translation_unit_id" => unit_id,
        "translation_unit_kind" => "group",
        "translation_unit_member_ids" => member_ids.clone(),
        "translation_unit_members" => member_records,
        "block_type" => kind.as_str(),
        "block_kind" => or(head.text("block_kind")?.into_owned(), &kind),
        "block_class" => block.class(),
        "layout_role" => head.text("layout_role")?.into_owned(),
        "semantic_role" => head.text("semantic_role")?.into_owned(),
        "structure_role" => head.text("structure_role")?.into_owned(),
        "policy_translate" => head.field("policy_translate")?.clone(),
        "asset_id" => head.text("asset_id")?.into_owned(),
        "reading_order" => if truthy(order) { int(order)? } else { Value::Int(0) },
        "raw_block_type" => crate::value::first_text(head, &["raw_block_type", "block_type"])?.to_lowercase(),
        "normalized_sub_type" => head.text("normalized_sub_type")?.to_lowercase(),
        "math_mode" => or(head.text("math_mode")?.into_owned(), "placeholder"),
        "metadata" => object! {},
        "formula_map" => formula_map.clone(),
        "protected_map" => protected_map.clone(),
        "continuation_group" => head.text("continuation_group")?.into_owned(),
        "translation_group_id" => head.text("translation_group_id")?.into_owned(),
        "translation_group_kind" => head.text("translation_group_kind")?.into_owned(),
        "translation_group_strategy" => head.text("translation_group_strategy")?.into_owned(),
        "translation_style_hint" => head.text("translation_style_hint")?.into_owned(),
        "protected_source_text" => source.as_str(),
    };
    let shared = GroupUnit { id: unit_id.into(), member_ids, source, formula_map, protected_map };
    for (&index, formula) in members.iter().zip(formulas) {
        let item = payload[index].borrow_mut();
        item.set("translation_unit_formula_before", formula)?;
        seed_group_unit(item, shared.clone())?;
    }
    Ok(Some(unit))
}

/// 组里下一个占位符的编号。
struct Numbers {
    formula: usize,
    term: usize,
}

/// 一块的占位符换成组里的编号，对照表接到组的后面；返回换过的原文。
fn renumber(
    item: &Value, unit_id: &str, next: &mut Numbers, formula_map: &mut Vec<Value>, protected_map: &mut Vec<Value>,
) -> Result<String> {
    struct Tag {
        old: String,
        temporary: String,
        new: String,
    }
    let tag = |entry| first(entry, &["token_tag", "placeholder"]);
    let mut source = item.text("protected_source_text")?.into_owned();
    let entries = item.children("protected_map")?;
    // 先换成临时的再换成新的：新编号可能正好是后面某个旧编号。
    let mut tags: Vec<Tag> = Vec::new();
    for (index, entry) in entries.iter().enumerate() {
        let old = tag(entry)?;
        let number = match &*entry.text("token_type")? {
            _ if !truthy(old) => continue,
            "" | "formula" => (&mut next.formula, 'f'),
            "term" => (&mut next.term, 't'),
            _ => continue,
        };
        let checksum = Some(entry.text("checksum")?).filter(|checksum| !checksum.is_empty()).unwrap_or("000".into());
        let new = format!("<{}{}-{checksum}/>", number.1, number.0);
        *number.0 += 1;
        let Some(old) = old.as_str() else {
            return Err(Error::type_error(format!("replace() argument 1 must be str, not {}", type_name(old))));
        };
        let temporary = format!("[[GROUP_TMP_{unit_id}_{}]]", index + 1);
        source = source.replace(old, &temporary);
        match tags.iter_mut().find(|tag| tag.old == old) {
            Some(tag) => (tag.temporary, tag.new) = (temporary, new),
            None => tags.push(Tag { old: old.into(), temporary, new }),
        }
    }
    for tag in &tags {
        source = source.replace(&tag.temporary, &tag.new);
    }
    for entry in entries.iter() {
        let old = tag(entry)?.as_str();
        let Some(tag) = tags.iter().find(|tag| Some(&*tag.old) == old) else { continue };
        let mut renamed = entry.clone();
        renamed.set("token_tag", tag.new.as_str())?;
        protected_map.push(renamed);
        if matches!(&*entry.text("token_type")?, "" | "formula") {
            let formula = first(entry, &["restore_text", "formula_text", "original_text"])?;
            let formula = if truthy(formula) { formula.clone() } else { "".into() };
            formula_map.push(object! { "placeholder" => tag.new.as_str(), "formula_text" => formula });
        }
    }
    Ok(source)
}

/// 一组的原文拼成一段话。前一块以连字符收尾的直接接上；两块之间夹着独立公式的，公式放中间、各占一行。
fn join_member_sources(chunks: &[String], formulas: &[String]) -> Result<String> {
    let mut joined = String::new();
    for (chunk, formula) in chunks.iter().zip(formulas) {
        let formula = strip(formula);
        if joined.is_empty() || chunk.is_empty() {
            joined += chunk;
        } else if !formula.is_empty() {
            joined = format!("{joined}\n{formula}\n{chunk}");
        } else {
            let (keep, chunk) = drop_repeated_word_tail(&joined, chunk)?;
            joined.truncate(keep);
            let Some(next) = chunk.chars().next() else { continue };
            if !(joined.ends_with('-') && is_alphanumeric(next)) {
                joined.push(' ');
            }
            joined += chunk;
        }
    }
    Ok(joined)
}

fn is_alphanumeric(char: char) -> bool {
    is_alpha(char) || char.is_numeric()
}

/// 跨栏断词时 OCR 有时把前一块末尾的词补全还加了句号，后一块开头却仍留着后半截（"calculations." + "tions in…"）。
/// 原样拼起来模型会把后一块当成残片，所以删掉残片和多出来的句号。返回前一块留到哪里、后一块剩下的。
fn drop_repeated_word_tail<'a>(previous: &str, next: &'a str) -> Result<(usize, &'a str)> {
    let word = regex!(r"([A-Za-z]+)(\.?)$").search(previous)?;
    let fragment = regex!(r"([a-z]+)(?=[\s,;:]|$)").match_(next)?;
    if let (Some(word), Some(fragment)) = (word, fragment) {
        let (whole, tail) = (word.group(1).unwrap_or_default(), fragment.as_str());
        if tail.len() >= 3 && whole.len() >= tail.len() + 3 && whole.to_ascii_lowercase().ends_with(tail) {
            return Ok((word.start() + whole.len(), next[tail.len()..].trim_start_matches(retainpdf_py::is_space)));
        }
    }
    Ok((previous.len(), next))
}

/// 太重的组不合着翻，返回原因。
fn too_heavy(source: &str, items: &[&Value]) -> Result<Option<&'static str>> {
    let segments = formula_segments(source)?;
    if segments > 12 {
        return Ok(Some("formula_heavy_group"));
    }
    if segments > 8 {
        return Ok(Some("formula_windowed_group"));
    }
    if !items[0].trimmed("continuation_group")?.is_empty() || is_aggregate_geometry_member(items[0])? {
        return Ok(None);
    }
    Ok(if source.chars().count() > 1600 {
        Some("long_continuation_group")
    } else if items.len() > 3 {
        Some("large_continuation_group")
    } else {
        None
    })
}

/// 占位符隔出来的几段文字，`and the` 这种零碎不算（全是零碎就都算）。没有占位符是 0。
fn formula_segments(source: &str) -> Result<usize> {
    let mut segments = regex!(r"<[ft]\d+-[0-9a-z]{3}/>|\[\[FORMULA_\d+]]").split(source, 0)?;
    if segments.len() == 1 {
        return Ok(0);
    }
    segments.retain(|segment| segment.is_some_and(|text| text.chars().any(is_alpha)));
    let mut meaningful = 0;
    for segment in segments.iter().flatten() {
        meaningful += usize::from(!is_connector(segment)?);
    }
    Ok(if meaningful > 0 { meaningful } else { segments.len() })
}

fn is_connector(text: &str) -> Result<bool> {
    const CONNECTORS: &[&str] = &[
        "a", "an", "and", "as", "at", "be", "by", "but", "can", "for", "from", "in", "into", "is", "it", "its", "of", "on", "or",
        "that", "the", "their", "this", "to", "was", "which", "with",
    ];
    let text = squeeze(text).to_lowercase();
    let words = regex!(r"[a-z]+(?:[-'][a-z]+)?").findall(&text)?;
    let is_connector = |word: &Vec<&str>| CONNECTORS.contains(&word[0]);
    let (Some(first), Some(last)) = (words.first(), words.last()) else { return Ok(true) };
    let is_short = words.len() <= 3 && text.chars().count() <= 24;
    Ok((words.len() <= 4 && words.iter().all(is_connector)) || (is_short && (is_connector(first) || is_connector(last))))
}

fn reset_to_single(item: &mut Value, reason: &str) -> Result<()> {
    let item_id = item.text("item_id")?.into_owned();
    let empty = || Value::Array(Vec::new());
    item.set("continuation_group", "")?;
    item.set("translation_unit_id", item_id.as_str())?;
    item.set("translation_unit_kind", "single")?;
    item.set("translation_unit_member_ids", vec![item_id])?;
    for (key, from, default) in [
        ("translation_unit_protected_source_text", "protected_source_text", Value::from("")),
        ("translation_unit_formula_map", "formula_map", empty()),
        ("translation_unit_protected_map", "protected_map", empty()),
    ] {
        let value = get_or(item, from, default)?;
        item.set(key, value)?;
    }
    item.set("group_protected_source_text", "")?;
    item.set("group_formula_map", empty())?;
    item.set("group_protected_map", empty())?;
    item.set("translation_unit_formula_before", "")?;
    item.set("group_split_reason", reason)
}
