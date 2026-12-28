//! 从原页上量出来、交给引擎的几样：原文字号、首行缩进、盖住原文的框。

use retainpdf_blocks::Block;
use retainpdf_json::Value;
use retainpdf_math::normalize::aggressively_simplify_formula_for_latex_math;
use retainpdf_pdf::{Document, Picturing, Ref, TextPage};
use retainpdf_py::{filled_lines, is_space, round, strip, truthy, Py, Result};
use retainpdf_regex::regex;

use crate::rect::Rect;
use crate::tokens::{tokenize, Kind};
use crate::picturing;

/// 译文文件里的一块，和量它要用的东西。
pub struct Item<'a> {
    pub source: &'a Value,
    pub block: Block<'a>,
    pub bbox: Option<Rect>,
    /// 原文不算空白有几个字。
    letters: usize,
    lines: Vec<Rect>,
}

impl<'a> Item<'a> {
    pub fn of(source: &'a Value) -> Result<Self> {
        let lines = source.children("lines")?.iter().filter_map(|line| rect(&line["bbox"])).collect();
        let letters = letters(&source.text("source_text")?);
        Ok(Self { source, block: Block::of(source)?, bbox: rect(&source["bbox"]), letters, lines })
    }

    fn is_annotation(&self) -> bool {
        self.block.is_caption_like() || self.block.is_footnote_like()
    }
}

fn rect(value: &Value) -> Option<Rect> {
    Rect::of(value).filter(|rect| !rect.is_empty())
}

fn letters(text: &str) -> usize {
    text.chars().filter(|char| !is_space(*char)).count()
}

pub(crate) fn median(mut values: Vec<f64>) -> Option<f64> {
    values.sort_by(f64::total_cmp);
    let middle = values.len() / 2;
    match values.len() {
        0 => None,
        count if count % 2 == 1 => Some(values[middle]),
        _ => Some((values[middle - 1] + values[middle]) / 2.0),
    }
}

// ── 盖住原文的框 ────────────────────────────────────────────────────────────

/// 比原文框大一圈，免得边上露出原文；公式附近少放一点。
pub fn cover(item: &Item<'_>) -> Result<Option<Rect>> {
    let Some(bbox) = item.bbox else { return Ok(None) };
    let block = &item.block;
    let is_body = block.kind() == "text" && (block.is_bodylike() || item.source.label("layout_role")? == "paragraph");
    let (ratio, most) = match () {
        _ if block.is_title_like() => (0.004, 1.5),
        _ if !item.is_annotation() && is_body => (0.01, 3.0),
        _ => (0.006, 2.0),
    };
    let grow = |side: f64| (side * ratio).max(1.0).min(most);
    let (x, y) = if has_formula(item)? { (0.75, 0.35) } else { (1.0, 1.0) };
    let grown = bbox.pad(grow(bbox.width()) * x, grow(bbox.height()) * y);
    Ok(Some(Rect::new(round(grown.x0, 3), round(grown.y0, 3), round(grown.x1, 3), round(grown.y1, 3))))
}

fn has_formula(item: &Item<'_>) -> Result<bool> {
    for key in ["formula_map", "translation_unit_formula_map", "group_formula_map"] {
        if truthy(item.source.field(key)?) {
            return Ok(true);
        }
    }
    for key in ["source_text", "protected_source_text", "protected_translated_text", "translated_text"] {
        let text = item.source.text(key)?;
        if text.contains('$') || text.contains(r"\frac") || text.contains(r"\sqrt") {
            return Ok(true);
        }
    }
    Ok(block_is_formula(item))
}

fn block_is_formula(item: &Item<'_>) -> bool {
    item.block.kind() == "formula"
}

// ── 原文字号 ────────────────────────────────────────────────────────────────

/// 标题、正文、图注、脚注的原文字号。标题在文字层里量不到时，按原文正好填满原来的框反推；别的量不到就不给。
pub fn source_size(item: &Item<'_>, text: &TextPage) -> Result<Option<f64>> {
    let is_title = item.block.is_title_like();
    if !is_title && !item.is_annotation() && !item.block.is_rendered_plain_bodylike()? {
        return Ok(None);
    }
    match text_layer_size(item, text) {
        None if is_title => fitted_size(item),
        size => Ok(size),
    }
}

/// 中心落在框里的字，按字数取中位数。字数和原文差太多，说明文字层和 OCR 对不上。
fn text_layer_size(item: &Item<'_>, text: &TextPage) -> Option<f64> {
    let bbox = item.bbox?;
    let mut sizes = Vec::new();
    for span in text.blocks.iter().flat_map(|block| &block.lines).flat_map(|line| &line.spans) {
        let (x, y) = ((span.bbox[0] + span.bbox[2]) / 2.0, (span.bbox[1] + span.bbox[3]) / 2.0);
        if span.size > 0.0 && (bbox.x0..=bbox.x1).contains(&x) && (bbox.y0..=bbox.y1).contains(&y) {
            let count = span.chars.iter().filter(|char| !is_space(char.c)).count();
            sizes.extend(std::iter::repeat_n(span.size, count));
        }
    }
    if sizes.is_empty() || item.letters == 0 || !(0.5..=2.0).contains(&(sizes.len() as f64 / item.letters as f64)) {
        return None;
    }
    median(sizes).map(|size| round(size, 2))
}

/// 原文排回原来的框，放得下的最大字号。
fn fitted_size(item: &Item<'_>) -> Result<Option<f64>> {
    let (Some(bbox), text) = (item.bbox, item.source.trimmed("source_text")?) else { return Ok(None) };
    if text.is_empty() {
        return Ok(None);
    }
    let mut demand = 0.0;
    for token in tokenize(&text) {
        demand += token_width(token.kind, token.text)?;
    }
    let (mut low, mut high, mut best) = (3.0, 96.0, None);
    for _ in 0..30 {
        let size: f64 = (low + high) / 2.0;
        let per_line = (bbox.width().max(8.0) / (size * 0.92).max(1.0)).max(4.0);
        let lines = (demand / (per_line * 0.98)).ceil().max(1.0);
        if lines * size + (lines - 1.0) * size * 0.25 <= bbox.height() {
            best = Some(round(size, 2));
            low = size;
        } else {
            high = size;
        }
    }
    Ok(best)
}

/// 大约几个汉字宽。
fn token_width(kind: Kind, text: &str) -> Result<f64> {
    let count = text.chars().count() as f64;
    Ok(match kind {
        Kind::Space => (count * 0.25).max(0.2),
        Kind::Han => 1.0,
        Kind::Word => (count * 0.55).max(1.0),
        Kind::Other => 0.45,
        Kind::Display | Kind::Inline | Kind::Placeholder => {
            let formula = text.trim_matches('$');
            let mut shown = letters(&visible_formula(formula)?);
            if shown == 0 {
                shown = letters(formula);
            }
            (shown as f64 * 0.42).max(1.35)
        }
    })
}

/// 公式里看得见的字：样式命令不算，别的命令算一个字。
pub(crate) fn visible_formula(formula: &str) -> Result<String> {
    let text = aggressively_simplify_formula_for_latex_math(formula)?;
    let style = regex!(r"\\(?:left|right|mathrm|mathbf|mathit|mathsf|mathtt|text|operatorname|displaystyle|textstyle|scriptstyle|scriptscriptstyle)\b");
    let text = regex!(r"\\[A-Za-z]+").sub("x", &style.sub("", &text)?)?;
    Ok(text.replace(['{', '}', '~'], ""))
}

// ── 首行缩进 ────────────────────────────────────────────────────────────────

/// 一页最多有多少块去看像素。
const MAX_LOOKS: usize = 40;
const LOOK_SCALE: f64 = 2.0;

/// 每块首行缩进多少点，没有缩进是 0。先看 OCR 的行框，再看文字层，都没有才看像素。
pub fn indents(document: &Document, page: Ref, items: &[Item<'_>], text: &TextPage) -> Result<Vec<f64>> {
    let widths = items.iter().filter(|item| item.block.kind() == "text" && !item.is_annotation());
    let usual_width = median(widths.map(|item| item.bbox.map_or(0.0, |bbox| bbox.width())).collect()).unwrap_or(0.0);
    let size = usual_size(items);
    let rows: Vec<Row> = text
        .blocks
        .iter()
        .flat_map(|block| &block.lines)
        .filter(|line| line.spans.iter().any(|span| span.chars.iter().any(|char| !is_space(char.c))))
        .filter(|line| line.bbox[0] < line.bbox[2] && line.bbox[1] < line.bbox[3])
        .map(|line| {
            let chars = line.spans.iter().flat_map(|span| &span.chars).filter(|char| !is_space(char.c));
            let middle = median(chars.map(|char| (char.bbox[1] + char.bbox[3]) / 2.0).collect()).unwrap_or_default();
            Row { left: line.bbox[0], right: line.bbox[2], top: line.bbox[1], middle }
        })
        .collect();
    let (mut found, mut looks) = (vec![0.0; items.len()], Vec::new());
    for (index, item) in items.iter().enumerate() {
        let Some(bbox) = item.bbox.filter(|bbox| bbox.width() >= 80.0 && bbox.height() >= 20.0) else { continue };
        if !is_paragraph(item, usual_width)? {
            continue;
        }
        let rough = (size * 0.75).clamp(4.0, 8.0);
        let lefts: Vec<f64> = item.lines.iter().map(|line| line.x0).collect();
        found[index] = accepted(&lefts, rough, size);
        if found[index] > 0.0 {
            continue;
        }
        match row_lefts(&bbox, &rows) {
            Some(lefts) => found[index] = accepted(&lefts, (size * 0.5).max(3.0), size),
            None => looks.push((index, bbox, rough)),
        }
    }
    if looks.is_empty() {
        return Ok(found);
    }
    looks.truncate(MAX_LOOKS);
    // 画不出来就当没有缩进，不耽误排版
    let Ok(picture) = document.picture(page, &Picturing { scale: LOOK_SCALE, ..picturing() }) else { return Ok(found) };
    for (index, bbox, least) in looks {
        let lefts: Vec<f64> = ink_lefts(&picture, &bbox).into_iter().map(|left| left as f64 / LOOK_SCALE).collect();
        found[index] = accepted(&lefts, least, size);
    }
    Ok(found)
}

/// 这一页正文大约多大，从 OCR 的行高估；只用来判断多宽才算缩进。
fn usual_size(items: &[Item<'_>]) -> f64 {
    let heights = items.iter().filter(|item| item.lines.len() >= 2).flat_map(|item| &item.lines).map(Rect::height);
    median(heights.collect()).map_or(10.0, |height| height * 0.9).clamp(8.4, 11.6)
}

fn is_paragraph(item: &Item<'_>, usual_width: f64) -> Result<bool> {
    let block = &item.block;
    if item.is_annotation() || block.is_title_like() || !matches!(block.semantic_role(), "" | "unknown" | "body" | "abstract") {
        return Ok(false);
    }
    if matches!(block.layout_role(), "paragraph" | "list_item") {
        return Ok(true);
    }
    if !block.is_rendered_plain_text()? || item.letters < 40 || formula_share(item) > 0.5 {
        return Ok(false);
    }
    let is_narrow = item.bbox.map_or(0.0, |bbox| bbox.width()) < usual_width * 0.75;
    let line_count = match item.source.children("lines")?.len() {
        0 => filled_lines(&item.source.text("source_text")?).count(),
        count => count,
    };
    Ok(!is_narrow || line_count >= 2 && block.is_rendered_plain_bodylike()?)
}

/// 原文的小段里有多少是公式。
fn formula_share(item: &Item<'_>) -> f64 {
    let lines = item.source["lines"].as_array().unwrap_or_default();
    let kinds: Vec<&str> = lines.iter().flat_map(|line| line["spans"].as_array().unwrap_or_default()).filter_map(|span| span["type"].as_str()).collect();
    let count = |kind: &str| kinds.iter().filter(|other| **other == kind).count() as f64;
    let (formulas, texts) = (count("inline_equation"), count("text"));
    formulas / (formulas + texts).max(1.0)
}

/// 第一行比别的行（取中间的）往里多少；不到 `least` 不算，太大的封顶。
fn accepted(lefts: &[f64], least: f64, size: f64) -> f64 {
    let Some((first, rest)) = lefts.split_first() else { return 0.0 };
    let indent = median(rest.to_vec()).map_or(0.0, |rest| first - rest);
    if indent < least { 0.0 } else { round(indent.min((size * 2.2).max(8.0)), 2) }
}

/// 文字层里的一行。
struct Row {
    left: f64,
    right: f64,
    top: f64,
    /// 多数字的中线：行里有大求和号时，上下沿的中点会跑到别处。
    middle: f64,
}

/// 文字层里这一块每行从哪开始；不到两行是没盖住这一块。
fn row_lefts(bbox: &Rect, rows: &[Row]) -> Option<Vec<f64>> {
    let area = bbox.pad(2.0, 2.0);
    let is_inside = |row: &&Row| (area.x0..=area.x1).contains(&((row.left + row.right) / 2.0)) && (area.y0..=area.y1).contains(&row.middle);
    let mut inside: Vec<&Row> = rows.iter().filter(is_inside).collect();
    inside.sort_by(|a, b| a.top.total_cmp(&b.top).then(a.left.total_cmp(&b.left)));
    let mut lefts: Vec<(f64, f64)> = Vec::new();
    for row in inside {
        match lefts.last_mut() {
            // 同一行换了字体、有上下标会断成几段
            Some((left, top)) if (*top - row.top).abs() < 2.0 => *left = left.min(row.left),
            _ => lefts.push((row.left, row.top)),
        }
    }
    (lefts.len() >= 2).then(|| lefts.into_iter().map(|(left, _)| left).collect())
}

/// 从像素里认出一行一行的字，各从第几列开始。
fn ink_lefts(picture: &retainpdf_image::Image, bbox: &Rect) -> Vec<usize> {
    let side = |value: f64, most: usize| (value.max(0.0) as usize).min(most);
    let (x0, y0) = (side(bbox.x0 * LOOK_SCALE, picture.width), side(bbox.y0 * LOOK_SCALE, picture.height));
    let (x1, y1) = (side((bbox.x1 * LOOK_SCALE).ceil(), picture.width), side((bbox.y1 * LOOK_SCALE).ceil(), picture.height));
    if x0 >= x1 || y0 >= y1 {
        return Vec::new();
    }
    let gray = |x: usize, y: usize| {
        let at = &picture.data[(y * picture.width + x) * picture.channels..];
        (i32::from(at[0]) * 77 + i32::from(at[1]) * 151 + i32::from(at[2]) * 28) >> 8
    };
    let edge = (x0..x1).flat_map(|x| [(x, y0), (x, y1 - 1)]).chain((y0..y1).flat_map(|y| [(x0, y), (x1 - 1, y)]));
    let background = median(edge.map(|(x, y)| f64::from(gray(x, y))).collect()).unwrap_or(255.0) as i32;
    let is_ink = |x: usize, y: usize| background - gray(x, y) >= 26;
    let least = (((x1 - x0) as f64 * 0.012) as usize).max(2);
    let inked: Vec<bool> = (y0..y1).map(|y| (x0..x1).filter(|x| is_ink(*x, y)).count() >= least).collect();
    let (mut lefts, mut top) = (Vec::new(), y0);
    for band in inked.chunk_by(|a, b| a == b) {
        let bottom = top + band.len();
        if band[0] && band.len() >= 3 {
            let least = ((band.len() as f64 * 0.035) as usize).max(1);
            lefts.extend((x0..x1).find(|x| (top..bottom).filter(|y| is_ink(*x, *y)).count() >= least));
        }
        top = bottom;
    }
    lefts
}

/// 给别的模块用：去掉两头空白的编号。
pub(crate) fn id(item: &Value) -> Result<String> {
    Ok(strip(&item.text("item_id")?).to_owned())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_tall_sign_does_not_push_its_row_out_of_the_block() {
        let row = |left: f64, top: f64, middle: f64| Row { left, right: left + 340.0, top, middle };
        let rows = [row(174.6, 294.3, 316.0), row(156.8, 321.4, 328.0), row(174.6, 334.8, 340.0)];
        let lefts = row_lefts(&Rect::new(154.0, 311.0, 519.0, 334.0), &rows).unwrap();
        assert_eq!(lefts, [174.6, 156.8]);
        assert_eq!(accepted(&lefts, 5.0, 10.0), 17.8);
    }
}
