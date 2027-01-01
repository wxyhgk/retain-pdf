//! 译文叠在上面的底稿：原件去掉要重画的字、扫描页后面藏着的字、画不出来的坏图。

use std::collections::{BTreeMap, BTreeSet};

use retainpdf_blocks::{document, Block};
use retainpdf_json::Value;
use retainpdf_pdf::Document;
use retainpdf_py::{float_or_zero, Py, Result};
use retainpdf_regex::regex;

use crate::analysis::{analyze, strip_hidden_layers, PageKind};
use crate::cleanup::{plan_with, Action, Item, PagePlan, Skip};
use crate::page::{is_kept, Page};
use crate::parallel;
use crate::rect::Rect;

/// 这些小块擦不干净时可以垫一块底色。
const COVERABLE: [&str; 10] = [
    "caption", "figure_caption", "image_caption", "table_caption", "code_caption", "footnote", "table_footnote", "image_footnote", "vision_footnote", "metadata",
];
const DISPLAY_MATH: [&str; 7] = ["$$", r"\[", r"\]", r"\begin{equation", r"\begin{align", r"\begin{gather", r"\begin{multline"];
const FORMULA_SPANS: [&str; 4] = ["formula", "math", "inline_formula", "display_formula"];

pub struct Base {
    pub document: Document,
    /// 和原件不一样。
    pub is_changed: bool,
    pub kinds: BTreeMap<usize, PageKind>,
    /// 真的擦掉了字的页。
    pub stripped: BTreeSet<usize>,
    /// 没擦的页和为什么；没有原因的是一个字都没删到。
    pub skipped: BTreeMap<usize, Option<Skip>>,
    /// 擦不干净、得靠底色盖住的块。
    pub uncovered: BTreeSet<String>,
}

/// `ocr` 是归一化的识别结果，里面标了不翻的块不许擦；`strips_hidden`：扫描页的隐藏文字也去掉。
pub fn build(source: &Document, pages: &[Page], ocr: &Value, strips_hidden: bool) -> Result<Base> {
    build_warm(source, pages, ocr, strips_hidden, &Default::default())
}

pub(crate) fn build_warm(source: &Document, pages: &[Page], ocr: &Value, strips_hidden: bool, cache: &crate::incremental::Cache) -> Result<Base> {
    let ids = source.page_ids().unwrap_or_default();
    let known: Vec<(&Page, u32)> = pages.iter().filter_map(|page| Some((page, *ids.get(page.index)?))).collect();
    let kinds: BTreeMap<usize, PageKind> = known
        .iter()
        .map(|(page, _)| page.index)
        .zip(parallel::map(&known, |(page, id)| cache.get(&page.index).map_or_else(|| analyze(source, *id).kind, |x| x.kind)))
        .collect();

    let mut document = source.clone();
    let mut is_changed = document.replace_broken_images() > 0;
    if strips_hidden && kinds.values().any(|kind| kind.has_hidden_text()) {
        let ids: Vec<u32> = known.iter().map(|(_, id)| *id).collect();
        is_changed |= strip_hidden_layers(&mut document, &ids) > 0;
    }

    let protected = protected(ocr)?;
    let mut wanted = Vec::new();
    for (page, id) in &known {
        if kinds[&page.index].strips_text() && !page.items.is_empty() {
            wanted.push((page.index, *id, items(page)?));
        }
    }
    let none = Vec::new();
    let plans = parallel::map(&wanted, |(index, id, items)| {
        let drawn = cache.get(index).filter(|_| !is_changed).map(|p| &p.drawn);
        plan_with(&document, *id, items, protected.get(index).unwrap_or(&none), drawn)
    });
    let mut base = Base { document, is_changed, kinds, stripped: BTreeSet::new(), skipped: BTreeMap::new(), uncovered: BTreeSet::new() };
    for ((index, id, _), plan) in wanted.iter().zip(plans) {
        base.uncovered.extend(plan.cover.iter().cloned());
        match plan {
            PagePlan { skip: Some(skip), .. } => _ = base.skipped.insert(*index, Some(skip)),
            PagePlan { ref remove, .. } if remove.is_empty() => {}
            plan => {
                let done = base.document.strip_text(*id, &plan.areas(), true);
                if done.removed + done.forms > 0 {
                    base.stripped.insert(*index);
                    base.is_changed = true;
                } else {
                    base.skipped.insert(*index, None);
                }
            }
        }
    }
    Ok(base)
}

fn items(page: &Page) -> Result<Vec<Item>> {
    let one = |(item, text): (&Value, &crate::item_text::ItemText)| {
        let block = Block::of(item)?;
        let is_text = block.kind() == "text";
        let is_drawn = !text.text.is_empty() && !is_kept(item)?;
        let action = match () {
            _ if is_text && is_drawn && has_loose_formula(item)? => Action::Protect,
            _ if is_text && is_drawn => Action::Strip,
            _ if is_text => Action::Leave,
            // 识别成公式、其实是一句话的，译文会盖上去
            _ if block.class() == "formula" && is_drawn && has_words(item)? => Action::Strip,
            _ if block.class() == "formula" => Action::Protect,
            _ => Action::Leave,
        };
        let may_cover = is_text && block.role_values()?.iter().any(|role| COVERABLE.contains(&&**role));
        Ok(Item { id: item.trimmed("item_id")?, bbox: rect(item.field("bbox")?)?, action, may_cover })
    };
    page.items.iter().zip(&page.texts).map(one).collect()
}

fn rect(value: &Value) -> Result<Rect> {
    match value.as_array().unwrap_or_default() {
        [x0, y0, x1, y1] => Ok(Rect::new(float_or_zero(x0)?, float_or_zero(y0)?, float_or_zero(x1)?, float_or_zero(y1)?)),
        _ => Ok(Rect::new(0.0, 0.0, 0.0, 0.0)),
    }
}

fn source_text(item: &Value) -> Result<String> {
    for key in ["source_text", "protected_source_text", "translation_unit_protected_source_text"] {
        let text = item.text(key)?;
        if !text.is_empty() {
            return Ok(text.into_owned());
        }
    }
    Ok(String::new())
}

/// 文字块里夹着单独成行的公式，不知道它在哪，擦了就没了。
fn has_loose_formula(item: &Value) -> Result<bool> {
    let text = source_text(item)?;
    if DISPLAY_MATH.iter().any(|mark| text.contains(mark)) {
        return Ok(true);
    }
    let word = regex!(r"[A-Za-z]{3,}");
    for line in retainpdf_py::filled_lines(&text) {
        if line.chars().count() >= 3 && line.starts_with('$') && line.ends_with('$') && word.finditer(line).count() <= 2 {
            return Ok(true);
        }
    }
    let is_formula = |part: &Value| -> bool {
        let named = ["type", "kind", "role"].iter().find_map(|key| part[*key].as_str().filter(|name| !name.is_empty()));
        named.is_some_and(|name| FORMULA_SPANS.contains(&&*name.trim().to_lowercase()))
    };
    let lines = item["lines"].as_array().unwrap_or_default();
    Ok(lines.iter().any(|line| is_formula(line) || line["spans"].as_array().unwrap_or_default().iter().any(is_formula)))
}

fn has_words(item: &Value) -> Result<bool> {
    let text = regex!(r"\\[A-Za-z]+").sub(" ", &source_text(item)?)?;
    Ok(regex!(r"[A-Za-z]{3,}").search(&text)?.is_some())
}

/// 识别结果里标了不翻的文字块在哪，按页。
fn protected(ocr: &Value) -> Result<BTreeMap<usize, Vec<Rect>>> {
    let mut found: BTreeMap<usize, Vec<Rect>> = BTreeMap::new();
    for page in document::pages(ocr)?.iter() {
        let index = page["page_index"].as_i64().unwrap_or(0).max(0) as usize;
        for block in document::blocks(page)?.iter() {
            if document::kind(block)? != "text" || document::policy_translate(block)? != Some(false) || document::text(block)?.trim().is_empty() {
                continue;
            }
            let bbox = rect(&Value::Array(document::bbox(block)?))?;
            if !bbox.is_empty() {
                found.entry(index).or_default().push(bbox);
            }
        }
    }
    Ok(found)
}
