//! 译文写回块。
use super::policy::{mark_keep_origin, mark_translation_failed, result_diagnostics, set_final_status};
use super::protect::restore_protected_tokens;
use super::results::{degraded, normalize_result_entry, result_metadata, with_sanitized_translation};
use super::split::{inline_math, split_group_protected_translation};
use super::units::{clear_translation_fields, effective_translation_unit_id, existing_group_unit_id, refresh_translation_units};
use crate::item::{is_group_unit_id, own_source, should_translate, source_text};
use crate::status::{FAILED, TRANSLATED};
use crate::value::{first, grouped};
use retainpdf_json::{Object, Value};
use retainpdf_py::{is_space, strip, Py, Result};
use retainpdf_regex::regex;
use std::borrow::BorrowMut;
use std::collections::HashMap;

const UNIT_MAPS: &[&str] = &["translation_unit_protected_map", "translation_unit_formula_map", "protected_map", "formula_map"];
const OWN_MAPS: &[&str] = &["protected_map", "formula_map"];

fn restore(text: &str, item: &Value, maps: &[&str]) -> Result<String> {
    restore_protected_tokens(text, first(item, maps)?)
}

// ── 模型的结果 ──────────────────────────────────────────────────────────────

/// 一个结果要怎么写回。
enum Verdict {
    Failed,
    KeepOrigin,
    Translated(String),
}

/// 读出结果，顺手清掉思考过程、裁掉漏进来的后一段；`metadata` 里是诊断。
fn read_result(result: &Value, source: &str, next_source: &str) -> Result<(Verdict, Value)> {
    let (decision, text) = normalize_result_entry(result)?;
    let (text, metadata) = with_sanitized_translation(text, result_metadata(result))?;
    let (text, metadata) = trim_next_block(text, metadata, source, next_source)?;
    let verdict = if metadata.trimmed("final_status")? == FAILED {
        Verdict::Failed
    } else if decision == "keep_origin" {
        Verdict::KeepOrigin
    } else {
        Verdict::Translated(text)
    };
    Ok((verdict, metadata))
}

fn set_result_diagnostics(item: &mut Value, metadata: &Value) -> Result<()> {
    match result_diagnostics(metadata, item)? {
        Some(diagnostics) => item.set("translation_diagnostics", diagnostics),
        None => Ok(()),
    }
}

fn finish(item: &mut Value, metadata: &Value) -> Result<()> {
    set_result_diagnostics(item, metadata)?;
    let status = metadata.text("final_status")?;
    set_final_status(item, if status.is_empty() { TRANSLATED } else { &status })
}

/// 原文在半句处断开时，模型会把后一块的内容接着写出来。后一块才有的公式出现在译文里，就从那里截断。
fn trim_next_block(text: String, metadata: Value, source: &str, next_source: &str) -> Result<(String, Value)> {
    const LEAST_CHARS: usize = 8;
    const ENDS: &[char] = &[
        '.', '!', '?', '。', '！', '？', '；', ';', ':', '：', ')', ']', '）', '】', '”', '’', '"', '\'',
    ];
    let source = strip(source);
    if text.is_empty() || next_source.is_empty() || source.is_empty() || source.ends_with(ENDS) {
        return Ok((text, metadata));
    }
    let own = math_spans(source)?;
    let mut leaked = math_spans(next_source)?;
    leaked.retain(|formula| !own.contains(formula) && text.contains(formula));
    let Some(hit) = leaked.iter().filter_map(|formula| text.find(formula)).min() else {
        return Ok((text, metadata));
    };
    let is_long = |text: &str| text.chars().count() >= LEAST_CHARS;
    let before = text[..hit].trim_end_matches(is_space);
    let kept = regex!(r"[，,、\s]*(?:在|为|是|等于|对于)\s*$").sub("", before)?;
    let mut kept = kept.trim_end_matches(is_space).to_owned();
    if !is_long(&kept) {
        let sentence = before_last_sentence(&text[..hit]);
        kept = sentence.trim_end_matches(is_space).into();
    }
    if !is_long(&kept) {
        return Ok((text, metadata));
    }
    leaked.truncate(3);
    let metadata = degraded(metadata, "neighbor_continuation_leak_trimmed", Some(("trimmed_next_math", leaked.into())))?;
    Ok((kept, metadata))
}

/// 到最后一个句末标点为止。
fn before_last_sentence(text: &str) -> &str {
    let end = text.rfind(['。', '！', '？', '；']).map_or(0, |at| at + '。'.len_utf8());
    &text[..end]
}

fn math_spans(text: &str) -> Result<Vec<&str>> {
    inline_math().finditer(text).map(|found| Ok(strip(found?.as_str()))).collect()
}

/// 一组的结果写回各块。`members` 是组里各块在 `payload` 里的下标，`next_source` 是组后面那一块的原文，没有就给空串。
///
/// 发给模型的整段只拼了要翻的成员，切分也只算它们；不翻的成员清掉译文。
pub fn apply_group_translated_entry<T: BorrowMut<Value>>(
    payload: &mut [T], members: &[usize], result: &Value, next_source: &str,
) -> Result<()> {
    let mut active = Vec::new();
    for &index in members {
        let item = payload[index].borrow_mut();
        if should_translate(item)? {
            active.push(index);
        } else {
            clear_translation_fields(item)?;
        }
    }
    let Some(&head) = active.first() else { return Ok(()) };
    // 裁不裁看整组的原文，和校验判「漏进后文」用的是同一段。
    let source = source_text(payload[head].borrow())?;
    let (verdict, metadata) = read_result(result, &source, next_source)?;
    let text = match verdict {
        Verdict::Translated(text) => text,
        verdict => {
            for index in active {
                write_untranslated(payload[index].borrow_mut(), &verdict, &metadata)?;
            }
            return Ok(());
        }
    };
    let map = first(payload[head].borrow(), GROUP_MAPS)?.clone();
    let restored = restore_protected_tokens(&text, &map)?;
    let items: Vec<&Value> = active.iter().map(|&index| payload[index].borrow()).collect();
    let chunks = split_group_protected_translation(&text, &items)?;
    for (index, chunk) in active.into_iter().zip(chunks) {
        let item = payload[index].borrow_mut();
        set_unit_text(item, &text, &restored)?;
        let own = restore_protected_tokens(&chunk, &map)?;
        item.set("protected_translated_text", chunk)?;
        item.set("translated_text", own)?;
        finish(item, &metadata)?;
    }
    Ok(())
}

const GROUP_MAPS: &[&str] =
    &["translation_unit_protected_map", "group_protected_map", "translation_unit_formula_map", "group_formula_map"];

fn set_unit_text(item: &mut Value, protected: &str, restored: &str) -> Result<()> {
    item.set("translation_unit_protected_translated_text", protected)?;
    item.set("translation_unit_translated_text", restored)?;
    item.set("group_protected_translated_text", protected)?;
    item.set("group_translated_text", restored)
}

fn write_untranslated(item: &mut Value, verdict: &Verdict, metadata: &Value) -> Result<()> {
    if matches!(verdict, Verdict::Failed) {
        return mark_translation_failed(item, metadata);
    }
    mark_keep_origin(item)?;
    set_result_diagnostics(item, metadata)
}

/// 单块的结果写回。`next_source` 是后一块的原文，没有就给空串；`group_unit_id` 不空时保留这个组号。
pub fn apply_single_translated_entry(item: &mut Value, result: &Value, next_source: &str, group_unit_id: &str) -> Result<()> {
    let (verdict, metadata) = read_result(result, &own_source(item)?, next_source)?;
    let Verdict::Translated(text) = verdict else {
        return write_untranslated(item, &verdict, &metadata);
    };
    // 只翻了后半截的，前面不翻的那一截接回去。
    let is_tail = item.text("mixed_literal_action")? == "translate_tail";
    let prefix = item.text("mixed_literal_prefix")?;
    let whole = |text: String| if is_tail { join_prefix(&prefix, &text) } else { text };
    let unit = whole(restore(&text, item, UNIT_MAPS)?);
    let own = whole(restore(&text, item, OWN_MAPS)?);
    let protected = whole(text);
    item.set("translation_unit_protected_translated_text", protected.as_str())?;
    item.set("translation_unit_translated_text", unit)?;
    item.set("protected_translated_text", protected)?;
    item.set("translated_text", own)?;
    if !group_unit_id.is_empty() {
        let item_id = item.text("item_id")?.into_owned();
        item.set("translation_unit_id", group_unit_id)?;
        item.set("translation_unit_kind", "group")?;
        item.set("translation_unit_member_ids", vec![item_id])?;
    }
    finish(item, &metadata)
}

fn join_prefix(prefix: &str, tail: &str) -> String {
    let (prefix, tail) = (prefix.trim_end_matches(is_space), strip(tail));
    let is_tight = prefix.is_empty() || tail.is_empty() || tail.starts_with([',', '.', ';', ':', '!', '?', ')', ']', '}']);
    format!("{prefix}{}{tail}", if is_tight { "" } else { " " })
}

/// 一页的结果（块编号或组的单元编号 → 结果）全部写回。
pub fn apply_translated_text_map<T: BorrowMut<Value>>(payload: &mut [T], translated: &Object) -> Result<()> {
    let mut next_source = HashMap::new();
    let mut group_units = HashMap::new();
    for (index, item) in payload.iter().enumerate() {
        let item = (*item).borrow();
        let item_id = item.text("item_id")?.into_owned();
        let unit_id = existing_group_unit_id(item)?;
        if !unit_id.is_empty() && translated.contains_key(&item_id) {
            group_units.insert(item_id.clone(), unit_id);
        }
        next_source.insert(item_id, payload.get(index + 1).map(|next| own_source(next.borrow())).transpose()?.unwrap_or_default());
    }
    refresh_translation_units(payload, false)?;
    let mut in_groups = Vec::new();
    for (index, item) in payload.iter().enumerate() {
        let unit_id = effective_translation_unit_id((*item).borrow())?;
        if is_group_unit_id(&unit_id) {
            in_groups.push((unit_id, index));
        }
    }
    let groups: HashMap<_, _> = grouped(in_groups).into_iter().collect();
    for (unit_id, result) in translated.iter().filter(|(id, _)| is_group_unit_id(id)) {
        let Some(members) = groups.get(unit_id) else { continue };
        let last = members.last().map(|&index| payload[index].borrow().text("item_id")).transpose()?.unwrap_or_default().into_owned();
        apply_group_translated_entry(payload, members, result, &next_source[&last])?;
    }
    for item in payload {
        let item = item.borrow_mut();
        let Some(item_id) = item.field("item_id")?.as_str().map(str::to_owned) else { continue };
        if let Some(result) = translated.get(&item_id) {
            let unit_id = group_units.get(&item_id).map_or("", |id| id);
            apply_single_translated_entry(item, result, &next_source[&item_id], unit_id)?;
        }
    }
    Ok(())
}

// ── 成品译文 ────────────────────────────────────────────────────────────────

/// 乱码重建的结果：已经是成品，整个单元每块都写同一段。
pub fn apply_reconstructed_unit_text(item: &mut Value, text: &str) -> Result<()> {
    item.set("protected_translated_text", text)?;
    item.set("translated_text", text)?;
    set_unit_text(item, text, text)
}

/// 修订一块（人工、agent、精修），给的是成品译文。`is_single_unit` 时单元的译文一起改；
/// 组里的一块改完，要再用 [`join_unit_text`] 拼出整组译文、对每一块调 [`apply_revised_unit_text`]。
pub fn apply_revised_member_text(item: &mut Value, protected: &str, is_single_unit: bool) -> Result<()> {
    item.set("protected_translated_text", protected)?;
    let own = restore(protected, item, OWN_MAPS)?;
    item.set("translated_text", own)?;
    if is_single_unit {
        let unit = restore(protected, item, UNIT_MAPS)?;
        item.set("translation_unit_protected_translated_text", protected)?;
        item.set("translation_unit_translated_text", unit)?;
    }
    set_final_status(item, TRANSLATED)
}

/// 整组译文写进组里的一块。
pub fn apply_revised_unit_text(item: &mut Value, unit_protected: &str) -> Result<()> {
    let restored = restore(unit_protected, item, GROUP_MAPS)?;
    set_unit_text(item, unit_protected, &restored)
}

/// 挪出接续组的块：单元译文换成它自己那一段。还挂着整组译文的话，排版会把同一段排两遍。
pub fn apply_detached_member_text(item: &mut Value) -> Result<()> {
    let protected = item.text("protected_translated_text")?.into_owned();
    let own = item.text("translated_text")?.into_owned();
    item.set("translation_unit_protected_translated_text", protected)?;
    item.set("translation_unit_translated_text", own)?;
    item.set("group_protected_translated_text", "")?;
    item.set("group_translated_text", "")
}

/// 各块的译文拼成整组的：两边都是中文就直接接上，否则加一个空格。
pub fn join_unit_text<T: AsRef<str>>(texts: &[T]) -> String {
    let is_cjk = |char: Option<char>| char.is_some_and(|char| matches!(char, '\u{2e80}'..='\u{9fff}' | '\u{ff00}'..='\u{ffef}'));
    let mut joined = String::new();
    for text in texts.iter().map(|text| strip(text.as_ref())).filter(|text| !text.is_empty()) {
        let is_tight = is_cjk(joined.chars().next_back()) && is_cjk(text.chars().next());
        if !joined.is_empty() && !is_tight {
            joined.push(' ');
        }
        joined += text;
    }
    joined
}
