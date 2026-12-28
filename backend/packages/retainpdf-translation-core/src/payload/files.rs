//! 一页一个译文文件。
use super::results::unwrap_json_translated_text;
use super::template::{build_translation_record, sync_translation_record};
use super::units::refresh_translation_units;
use crate::value::{first_text, raw_text};
use retainpdf_blocks::items::TextItem;
use retainpdf_json::Value;
use retainpdf_math::spans::has_balanced_inline_math_delimiters;
use retainpdf_py::{list, path_text, read_json, strip, Error, Py, Result};
use retainpdf_stage_base::io::{save_json_atomic, Layout};
use std::collections::{HashMap, HashSet};
use std::path::Path;

/// 读一页，不改数据也不写盘。`is_strict` 时块的语义字段缺一个都算坏文件。
pub fn load_translations(path: &Path, is_strict: bool) -> Result<Vec<Value>> {
    let payload = list(&read_json(path)?)?;
    if is_strict {
        validate(&payload, path)?;
    }
    Ok(payload)
}

pub fn save_translations(path: &Path, payload: &[Value]) -> Result<()> {
    save_json_atomic(path, &Value::Array(payload.to_vec()), Layout::Indent(2), true)
}

/// 建好这一页的译文文件；已经有了就和 OCR 结果对齐：没了的块删掉，新的块补上，译文留着。
///
/// 读不出 JSON、缺语义字段的旧文件整个重建。
pub fn ensure_translation_template(items: &[TextItem], path: &Path, math_mode: &str) -> Result<()> {
    let build = |items: &mut dyn Iterator<Item = &TextItem>| -> Result<Vec<Value>> {
        items.map(|item| build_translation_record(item, math_mode)).collect()
    };
    if !path.exists() {
        return save_translations(path, &build(&mut items.iter())?);
    }
    let mut payload = match migrate(path) {
        Err(error) if error.kind == "JSONDecodeError" || error.message.contains("missing strict contract fields") => {
            return save_translations(path, &build(&mut items.iter())?);
        }
        loaded => loaded?,
    };
    let by_id: HashMap<&str, &TextItem> = items.iter().map(|item| (&*item.item_id, item)).collect();
    let count = payload.len();
    let mut existing = HashSet::new();
    let mut is_changed = false;
    let mut kept = Vec::with_capacity(count);
    for mut record in payload.drain(..) {
        let item_id = record.text("item_id")?.into_owned();
        if let Some(item) = by_id.get(&*item_id) {
            is_changed |= sync_translation_record(&mut record, item, math_mode)?;
            existing.insert(item_id);
            kept.push(record);
        }
    }
    is_changed |= kept.len() != count;
    let missing = build(&mut items.iter().filter(|item| !existing.contains(&item.item_id)))?;
    is_changed |= !missing.is_empty();
    kept.extend(missing);
    is_changed |= refresh_translation_units(&mut kept, true)?;
    if is_changed { save_translations(path, &kept) } else { Ok(()) }
}

/// 整理旧文件的翻译单元，有变化就存。译文看着不对的只打一行日志，不动它。
fn migrate(path: &Path) -> Result<Vec<Value>> {
    let mut payload = load_translations(path, false)?;
    log_suspects(path, &payload)?;
    let is_changed = refresh_translation_units(&mut payload, true)?;
    validate(&payload, path)?;
    if is_changed {
        save_translations(path, &payload)?;
    }
    Ok(payload)
}

fn validate(payload: &[Value], path: &Path) -> Result<()> {
    const REQUIRED: &[&str] = &[
        "block_kind", "layout_role", "semantic_role", "structure_role", "policy_translate", "asset_id", "reading_order",
        "raw_block_type", "normalized_sub_type",
    ];
    let prefix = format!("invalid translation payload at {}", path_text(path));
    for (index, record) in payload.iter().enumerate() {
        if record.as_object().is_none() {
            return Err(Error::runtime(format!("{prefix}: record[{index}] is not an object")));
        }
        let missing: Vec<&str> = REQUIRED.iter().copied().filter(|key| record.get(key).is_none()).collect();
        if !missing.is_empty() {
            let item_id = record.text("item_id")?;
            let name = if item_id.is_empty() { format!("record[{index}]") } else { item_id.into_owned() };
            return Err(Error::runtime(format!("{prefix}: {name} missing strict contract fields: {}", missing.join(", "))));
        }
    }
    Ok(())
}

/// 老版本留下的可疑译文：译文是模型的 JSON 壳，或者 `$` 不成对。
fn suspects(record: &Value) -> Result<Vec<&'static str>> {
    let mut found = Vec::new();
    for key in [
        "translation_unit_protected_translated_text", "translation_unit_translated_text", "protected_translated_text",
        "translated_text", "group_protected_translated_text", "group_translated_text",
    ] {
        if unwrap_json_translated_text(&record.text(key)?).is_some() {
            found.push("json_shell");
            break;
        }
    }
    if record.trimmed("math_mode")? == "direct_typst" {
        let keys = [
            "translation_unit_protected_translated_text", "group_protected_translated_text", "protected_translated_text",
            "translated_text",
        ];
        if !has_balanced_inline_math_delimiters(strip(&first_text(record, &keys)?)) {
            found.push("math_delimiter_unbalanced");
        }
    }
    Ok(found)
}

fn log_suspects(path: &Path, payload: &[Value]) -> Result<()> {
    let mut found = Vec::new();
    for record in payload.iter().filter(|record| record.as_object().is_some()) {
        let kinds = suspects(record)?;
        if !kinds.is_empty() {
            found.push(format!("{}({})", raw_text(record, "item_id")?, kinds.join(",")));
        }
    }
    if found.is_empty() {
        return Ok(());
    }
    let more = if found.len() > 8 { format!(" … (+{})", found.len() - 8) } else { String::new() };
    let name = path.file_name().unwrap_or_default().to_string_lossy();
    let shown = found[..found.len().min(8)].join(", ");
    retainpdf_stage_base::log!("translation load: {name} keeps {} suspect translations as is: {shown}{more}", found.len());
    Ok(())
}
