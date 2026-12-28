//! 这一问的出处：`session/prompt` 的 `_meta.retainpdf.selection`，写法见 `docs/api/16-AI/02-主对话和记忆.md`，只有 `page` 必填。
//! 读书的工具认旧的 `_meta.retainpdf.anchor`，没有时按 `selection` 补一份。
use crate::backend::strict_int;
use crate::py::{prefix, strip};
use crate::text::longer;
use retainpdf_json::{object, Value};

/// 前端写在问题前面的那段可读出处里的字。
pub(crate) const TEXT_MARKERS: [&str; 3] = ["我选中的这段：", "这一块的原文：", "这一块的译文："];
const MAX_QUOTE_CHARS: usize = 4_000;

pub(crate) fn selection_from_meta(meta: &Value) -> Option<&Value> {
    let selection = &meta["retainpdf"]["selection"];
    selection.as_object()?;
    strict_int(&selection["page"]).filter(|page| *page >= 1).map(|_| selection)
}

fn text<'a>(selection: &'a Value, key: &str) -> &'a str {
    strip(selection[key].as_str().unwrap_or_default())
}

fn item_ids(selection: &Value) -> Vec<&str> {
    let items = selection["item_ids"].as_array().unwrap_or_default();
    items.iter().filter_map(Value::as_str).filter(|item| !strip(item).is_empty()).collect()
}

pub(crate) fn with_anchor(mut meta: Value) -> Value {
    let Some(selection) = selection_from_meta(&meta).filter(|_| meta["retainpdf"]["anchor"].as_object().is_none()) else { return meta };
    let anchor = object! {
        "page" => selection["page"].clone(),
        "item_id" => item_ids(selection).first().copied(),
        "selection" => text(selection, "selected_text"),
        "source_text" => text(selection, "source_text"),
        "translated_text" => text(selection, "translated_text"),
    };
    if let Some(retainpdf) = meta.get_mut("retainpdf").and_then(Value::as_object_mut) {
        retainpdf.insert("anchor", anchor);
    }
    meta
}

pub(crate) fn has_preamble(texts: &[String]) -> bool {
    let has = |marker: &str| texts.iter().any(|text| text.contains(marker));
    TEXT_MARKERS.into_iter().any(has) || has("（RetainPDF 任务 ")
}

/// 出处写成一段字，前端没写那段可读出处时放在问题前面。
pub(crate) fn selection_text(selection: &Value) -> String {
    let section = text(selection, "section");
    let mut out = format!("【这一问的出处（RetainPDF）】第 {} 页", strict_int(&selection["page"]).unwrap_or(0));
    if !section.is_empty() {
        out += &format!("「{section}」");
    }
    out += match text(selection, "pane") {
        "source" => "（原文栏）",
        "translated" => "（译文栏）",
        _ => "",
    };
    for (key, label) in [("selected_text", "选中的字"), ("source_text", "这一块的原文"), ("translated_text", "这一块的译文")] {
        let value = text(selection, key);
        if !value.is_empty() {
            let more = if longer(value, MAX_QUOTE_CHARS) { "…" } else { "" };
            out += &format!("\n\n{label}：\n{}{more}", prefix(value, MAX_QUOTE_CHARS));
        }
    }
    let items = item_ids(selection);
    if !items.is_empty() {
        out += &format!("\n\n（块 {}）", items[..items.len().min(10)].join("、"));
    }
    out
}
