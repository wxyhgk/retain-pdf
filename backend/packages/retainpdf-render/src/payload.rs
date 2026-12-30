//! 排版引擎的输入：每块要排的字、字号、缩进、跨框的整段，和每块的底色、字色。

use std::collections::HashMap;

use retainpdf_json::{object, Object, Value};
use retainpdf_pdf::{Document, Ref};
use retainpdf_py::{is_space, round, Py, Result};

use crate::colors::{sample_colors, Sample};
use crate::item_text::ItemText;
use crate::measure::{cover, id, indents, source_size, Item};
use crate::page::Page;
use crate::parallel;

/// 原样交给引擎的字段。
const FIELDS: [&str; 6] = ["page_idx", "block_idx", "item_id", "policy_translate", "source_text", "lines"];

pub struct Payload {
    /// `translations.json`
    pub translations: Vec<Object>,
    /// `visual_profile`：引擎只看每块的 `bbox`、`background_rgb`、`text_rgb`。
    pub profile: Value,
}

/// 字号、缩进、颜色都从原件上量，`document` 是没擦过字的。
pub fn payload(document: &Document, pages: &[Page]) -> Result<Payload> {
    prepared(document, pages, &Default::default())
}

pub(crate) fn prepared(document: &Document, pages: &[Page], cache: &crate::incremental::Cache) -> Result<Payload> {
    let ids = document.page_ids().unwrap_or_default();
    let (mut translations, mut profile) = (Vec::new(), Object::new());
    for (page, made) in
        pages.iter().zip(parallel::map(pages, |page| measure_page(document, ids.get(page.index).copied(), page, cache.get(&page.index), false)))
    {
        let (entries, colors) = made?;
        translations.extend(entries);
        if let Some(colors) = colors {
            profile.insert(&*page.index.to_string(), object! { "items" => colors });
        }
    }
    join_pages(pages.iter(), &mut translations)?;
    Ok(Payload { translations, profile: object! { "pages" => profile } })
}

/// 一页的条目和颜色；这一页读不了就只是少了字号、缩进和颜色。
pub(crate) fn measure_page(
    document: &Document,
    id: Option<Ref>,
    page: &Page,
    warm: Option<&crate::incremental::Prepared>,
    all: bool,
) -> Result<(Vec<Object>, Option<Object>)> {
    let items = &page.items;
    let measured: Vec<Item<'_>> = items.iter().map(Item::of).collect::<Result<_>>()?;
    let mut sizes = vec![None; items.len()];
    let mut indent = vec![0.0; items.len()];
    let mut colors = None;
    if let Some(m) = warm.and_then(|p| p.measurements(page)) {
        sizes = m.0;
        indent = m.1;
        let mut measured_colors = m.2;
        if !all {
            for (item, text) in items.iter().zip(&page.texts) {
                if text.text.is_empty() {
                    measured_colors.remove(&crate::measure::id(item)?);
                }
            }
        }
        colors = Some(measured_colors);
    } else if let Some((id, text)) = id.and_then(|id| Some((id, document.text_page(id).ok()?))) {
        for (size, item) in sizes.iter_mut().zip(&measured) {
            *size = source_size(item, &text)?;
        }
        indent = indents(document, id, &measured, &text)?;
        colors = Some(item_colors(document, id, page, &measured, all)?);
    }
    entries(page, &sizes, &indent).map(|v| (v, colors))
}

fn entries(page: &Page, sizes: &[Option<f64>], indent: &[f64]) -> Result<Vec<Object>> {
    let items = &page.items;
    let mut entries = Vec::with_capacity(items.len());
    for (index, item) in items.iter().enumerate() {
        let mut entry = Object::new();
        for key in FIELDS {
            entry.insert(key, item.field(key)?.clone());
        }
        if item.field("page_idx")?.is_null() {
            entry.insert("page_idx", page.index as i64);
        }
        entry.insert("source_text", item.text("source_text")?.into_owned());
        entry.insert("translated_text", &*page.texts[index].text);
        if let Some(size) = sizes[index] {
            entry.insert("source_font_size_pt", size);
        }
        if indent[index] > 0.0 {
            entry.insert("first_line_indent_pt", indent[index]);
        }
        entries.push(entry);
    }
    Ok(entries)
}

/// 要排字的每一块盖多大、用什么底色和字色。
fn item_colors(document: &Document, id: Ref, page: &Page, measured: &[Item<'_>], all: bool) -> Result<Object> {
    let (mut names, mut samples) = (Vec::new(), Vec::new());
    for ((item, text), name) in measured.iter().zip(&page.texts).zip(&page.items) {
        if let Some(bbox) = cover(item)?.filter(|_| all || !text.text.is_empty()) {
            names.push(self::id(name)?);
            samples.push(Sample { bbox, background: item.block.kind() == "text", title: item.block.is_document_title()? });
        }
    }
    let rgb = |color: [f64; 3]| color.iter().map(|part| Value::from(round(*part, 5))).collect::<Value>();
    let found = sample_colors(document, id, &samples).unwrap_or_default();
    let entries = names.into_iter().zip(&samples).zip(found).map(|((name, sample), found)| {
        let bbox: Value = [sample.bbox.x0, sample.bbox.y0, sample.bbox.x1, sample.bbox.y1].into_iter().map(Value::from).collect();
        (name, object! { "bbox" => bbox, "background_rgb" => rgb(found.background), "text_rgb" => rgb(found.text) })
    });
    let mut colors = Object::new();
    entries.for_each(|(name, entry)| _ = colors.insert(&*name, entry));
    Ok(colors)
}

struct Part<'a> {
    item: &'a Value,
    text: &'a ItemText,
}

pub(crate) fn join_pages<'a>(pages: impl Iterator<Item = &'a Page>, translations: &mut [Object]) -> Result<()> {
    let parts: Vec<Part<'_>> = pages.flat_map(|page| page.items.iter().zip(&page.texts)).map(|(item, text)| Part { item, text }).collect();
    join_paragraphs(&parts, translations)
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
            let text = &part.text.text;
            let is_cut = order > 0 && !part.item.trimmed("translation_unit_formula_before")?.is_empty();
            is_whole &= !part.text.keep_lines && !text.is_empty() && !text.contains('\n') && !is_cut;
            // 两边都是西文才加空格，挨着汉字、中文标点不加
            let is_western = |char: Option<char>| char.is_some_and(|char| char.is_ascii() && !is_space(char));
            if is_western(whole.chars().next_back()) && is_western(text.chars().next()) {
                whole.push(' ');
            }
            whole.push_str(text);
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
