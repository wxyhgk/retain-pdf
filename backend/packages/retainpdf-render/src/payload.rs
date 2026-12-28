//! 排版引擎的输入：每块要排的字、字号、缩进、跨框的整段，和每块的底色、字色。

use std::collections::HashMap;

use retainpdf_json::{object, Object, Value};
use retainpdf_pdf::Document;
use retainpdf_py::{is_space, round, Py, Result};

use crate::colors::{sample_colors, Sample};
use crate::engine_text::engine_text;
use crate::item_text::item_text;
use crate::measure::{cover, id, indents, source_size, Item};

/// 原样交给引擎的字段。
const FIELDS: [&str; 6] = ["page_idx", "block_idx", "item_id", "policy_translate", "source_text", "lines"];

pub struct Payload {
    /// `translations.json`
    pub translations: Vec<Object>,
    /// `visual_profile`：引擎只看每块的 `bbox`、`background_rgb`、`text_rgb`。
    pub profile: Value,
}

/// `pages`：第几页（从 0 起）和这一页的译文块。
pub fn payload(document: &Document, pages: &[(usize, Vec<Value>)]) -> Result<Payload> {
    let ids = document.page_ids().unwrap_or_default();
    let (mut translations, mut parts, mut profile) = (Vec::new(), Vec::new(), Object::new());
    for (page, items) in pages {
        let measured: Vec<Item<'_>> = items.iter().map(Item::of).collect::<Result<_>>()?;
        let mut texts = Vec::with_capacity(items.len());
        for item in items {
            let found = item_text(item)?;
            // 公式坏到整理不了的块留着原文，不连累整本
            texts.push((engine_text(&found.text, found.keep_lines).unwrap_or_default(), found.keep_lines));
        }
        // 这一页读不了就只是少了字号、缩进和颜色
        let on_page = ids.get(*page).and_then(|id| Some((*id, document.text_page(*id).ok()?)));
        let mut sizes = vec![None; items.len()];
        let mut indent = vec![0.0; items.len()];
        if let Some((id, text)) = &on_page {
            for (size, item) in sizes.iter_mut().zip(&measured) {
                *size = source_size(item, text)?;
            }
            indent = indents(document, *id, &measured, text)?;
        }
        let mut samples = Vec::new();
        for (index, item) in measured.iter().enumerate() {
            if let Some(bbox) = cover(item)?.filter(|_| !texts[index].0.is_empty()) {
                samples.push((index, Sample { bbox, background: item.block.kind() == "text", title: item.block.is_document_title()? }));
            }
        }
        if let Some((page_id, _)) = &on_page {
            let wanted: Vec<Sample> = samples.iter().map(|(_, sample)| sample.clone()).collect();
            let mut colors = Object::new();
            for ((index, sample), found) in samples.iter().zip(sample_colors(document, *page_id, &wanted).unwrap_or_default()) {
                let rgb = |color: [f64; 3]| color.iter().map(|part| Value::from(round(*part, 5))).collect::<Value>();
                let bbox: Value = [sample.bbox.x0, sample.bbox.y0, sample.bbox.x1, sample.bbox.y1].into_iter().map(Value::from).collect();
                let entry = object! { "bbox" => bbox, "background_rgb" => rgb(found.background), "text_rgb" => rgb(found.text) };
                colors.insert(&*id(&items[*index])?, entry);
            }
            profile.insert(&*page.to_string(), object! { "items" => colors });
        }
        for (index, item) in items.iter().enumerate() {
            let (text, keep_lines) = std::mem::take(&mut texts[index]);
            let mut entry = Object::new();
            for key in FIELDS {
                entry.insert(key, item.field(key)?.clone());
            }
            if item.field("page_idx")?.is_null() {
                entry.insert("page_idx", *page as i64);
            }
            entry.insert("source_text", item.text("source_text")?.into_owned());
            entry.insert("translated_text", &*text);
            if let Some(size) = sizes[index] {
                entry.insert("source_font_size_pt", size);
            }
            if indent[index] > 0.0 {
                entry.insert("first_line_indent_pt", indent[index]);
            }
            translations.push(entry);
            parts.push(Part { item, text, keep_lines });
        }
    }
    join_paragraphs(&parts, &mut translations)?;
    Ok(Payload { translations, profile: object! { "pages" => profile } })
}

struct Part<'a> {
    item: &'a Value,
    text: String,
    keep_lines: bool,
}

/// 跨栏、跨页的一段：接成整段标在每一块上，引擎按各框的大小在行末重新切。
///
/// 有一块不在这次渲染里、没有译文、逐行排、自己分了段，或者中间夹着独立公式的，照翻译时切好的排。
fn join_paragraphs(parts: &[Part<'_>], translations: &mut [Object]) -> Result<()> {
    let mut places = HashMap::new();
    for (index, part) in parts.iter().enumerate() {
        places.insert(part.item.text("item_id")?, index);
    }
    let mut groups: Vec<(String, Vec<Option<usize>>)> = Vec::new();
    for part in parts {
        let group = part.item.text("continuation_group")?;
        let members = part.item.children("translation_unit_member_ids")?;
        if !group.is_empty() && members.len() >= 2 && groups.iter().all(|(other, _)| *other != group) {
            groups.push((group.into_owned(), members.iter().map(|member| places.get(&retainpdf_py::str_or_empty(member)).copied()).collect()));
        }
    }
    for (group, members) in groups {
        let Some(members) = members.into_iter().collect::<Option<Vec<usize>>>() else { continue };
        let mut whole = String::new();
        let mut is_whole = true;
        for (order, index) in members.iter().enumerate() {
            let part = &parts[*index];
            let is_cut = order > 0 && !part.item.trimmed("translation_unit_formula_before")?.is_empty();
            is_whole &= !part.keep_lines && !part.text.is_empty() && !part.text.contains('\n') && !is_cut;
            // 两边都是西文才加空格，挨着汉字、中文标点不加
            let is_western = |char: Option<char>| char.is_some_and(|char| char.is_ascii() && !is_space(char));
            if is_western(whole.chars().next_back()) && is_western(part.text.chars().next()) {
                whole.push(' ');
            }
            whole.push_str(&part.text);
        }
        if is_whole {
            for (order, index) in members.iter().enumerate() {
                let flow = object! { "group" => &*group, "index" => order as i64, "count" => members.len() as i64, "text" => &*whole };
                translations[*index].insert("flow", flow);
            }
        }
    }
    Ok(())
}
