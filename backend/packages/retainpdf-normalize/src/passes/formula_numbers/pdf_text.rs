//! 从原文 PDF 的文字层找编号。坐标已经是 PDF 的点。
use super::super::pdf::{Pdf, Word};
use super::super::support::{loose_children_mut, overlap_area, union};
use super::*;

/// 编号在公式的哪一侧。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Side {
    Left,
    Right,
}

impl Side {
    /// 公式和编号之间的横向范围。
    pub fn between(self, formula: &Bbox, number: &Bbox) -> (f64, f64) {
        match self {
            Side::Right => (formula[2], number[0]),
            Side::Left => (number[2], formula[0]),
        }
    }
}

struct Line {
    key: (i64, i64),
    bbox: Bbox,
    words: Vec<(f64, String)>,
}

/// 词按（块号，行号）拼成行，行里从左到右、不加空格。
fn word_lines<'a>(words: impl Iterator<Item = &'a Word>) -> Result<Vec<(Bbox, String)>> {
    let mut lines: Vec<Line> = Vec::new();
    for word in words {
        let key = (word.block, word.line);
        let part = (word.bbox[0], word.text.clone());
        match lines.iter_mut().find(|line| line.key == key) {
            Some(line) => {
                line.bbox = union([line.bbox, word.bbox]).unwrap_or(line.bbox);
                line.words.push(part);
            }
            None => lines.push(Line { key, bbox: word.bbox, words: vec![part] }),
        }
    }
    let join = |mut line: Line| {
        py::sort(&mut line.words, |a, b| Ok(a.0 < b.0))?;
        Ok((line.bbox, line.words.into_iter().map(|(_, text)| text).collect()))
    };
    lines.into_iter().map(join).collect()
}

/// 页上的一块：第几块、内容、框（不合法是 `None`）。
type Placed<'a> = (usize, &'a Value, Option<Bbox>);

fn candidates(
    formula: &Bbox, index: usize, blocks: &[Value], words: &[Word], page_size: [f64; 2],
) -> Result<Vec<(Number, Bbox)>> {
    let [fx0, fy0, fx1, fy1] = *formula;
    let height = fy1 - fy0;
    let (top, bottom) = (fy0 - 0.2 * height, fy1 + 0.2 * height);
    let middle = |word: &Word| (word.bbox[1] + word.bbox[3]) / 2.0;
    let band: Vec<&Word> = words.iter().filter(|word| top <= middle(word) && middle(word) <= bottom).collect();
    // 只看公式框外的字：框里的是公式本身，上标 `(2)` 之类会误认。
    let outside = band.iter().copied().filter(|word| word.bbox[0] >= fx1 - 1.0 || word.bbox[2] <= fx0 + 1.0);
    let mut found = Vec::new();
    for (bbox, text) in word_lines(outside)? {
        let Some(number) = parse_number_text(&text, true)? else { continue };
        let side = if bbox[0] >= fx1 - 1.0 { Side::Right } else { Side::Left };
        let (from, to) = side.between(formula, &bbox);
        if to - from > MAX_GAP_RATIO * page_size[0] {
            continue;
        }
        let y = (bbox[1] + bbox[3]) / 2.0;
        let half = max(1e-6, (bbox[3] - bbox[1]) / 2.0);
        let same_row = |word: &&&Word| (middle(word) - y).abs() < half;
        // 公式和编号之间还有别的字：跨栏或者是别的内容。左边的「(1)」、公式右边同一行还有字：是列表的序号。
        let between = |word: &&Word| word.bbox[0] >= from - 0.5 && word.bbox[2] <= to + 0.5;
        let after = |word: &&Word| side == Side::Left && word.bbox[0] >= fx1 - 1.0;
        if band.iter().filter(same_row).any(|word| between(word) || after(word)) {
            continue;
        }
        if !position_blocked(&bbox, side, index, blocks, page_size[1])? {
            found.push((number, bbox));
        }
    }
    Ok(found)
}

/// 页上找到的一串编号（在第 `formula` 块的 `side` 一侧）该不该放弃：
///
/// - 编号块已经框着它：由编号块那一步管，那里没配上就是有歧义；
/// - 落在别的块里（正文里引用 `(1)`），整块就是这个编号的文字块除外；
/// - 和公式之间隔着别的块，或者不在同一栏。
pub fn position_blocked(bbox: &Bbox, side: Side, formula: usize, blocks: &[Value], page_height: f64) -> Result<bool> {
    let Some(own) = block_bbox(&blocks[formula])? else { return Ok(true) };
    let dicts = blocks.iter().enumerate().filter(|(_, block)| block.as_object().is_some());
    let mut others: Vec<Placed> = Vec::new();
    for (index, block) in dicts {
        let other = block_bbox(block)?;
        if is_formula_number_block(block)? {
            if other.is_some_and(|other| inside(bbox, &other) || overlap_area(bbox, &other) > 0.0) {
                return Ok(true);
            }
        } else if index != formula {
            others.push((index, block, other));
        }
    }
    let (mut apart, mut paragraphs) = (Vec::new(), Vec::new());
    for (_, block, other) in others {
        let Some(other) = other else { continue };
        if overlap_area(bbox, &other) > 0.0 {
            if parse_number_text(&block_text(block)?, true)?.is_none() {
                return Ok(true);
            }
        } else {
            apart.push(other);
        }
        if is_paragraph(block, &other, bbox)? {
            paragraphs.push(other);
        }
    }
    let (from, to) = side.between(&own, bbox);
    let half = max(1e-6, (bbox[3] - bbox[1]) / 2.0);
    Ok(crosses(&apart, from, to, (bbox[1] + bbox[3]) / 2.0, max(1e-6, half / 2.0))
        || different_column(bbox, &own, &paragraphs, COLUMN_EVIDENCE_RATIO * page_height))
}

fn inside(bbox: &Bbox, container: &Bbox) -> bool {
    bbox[0] >= container[0] - 1.0
        && bbox[1] >= container[1] - 1.0
        && bbox[2] <= container[2] + 1.0
        && bbox[3] <= container[3] + 1.0
}

/// 页面宽高；没写就按块的最右、最下边估。
pub fn page_size(page: &Value) -> Result<[f64; 2]> {
    let mut boxes = Vec::new();
    for block in page.children("blocks")?.iter().filter(|block| block.as_object().is_some()) {
        boxes.extend(block_bbox(block)?);
    }
    size_of(page, boxes.into_iter())
}

/// 还没有编号的公式是第几块。
pub fn pending_formulas(blocks: &[Value]) -> Result<Vec<usize>> {
    let mut out = Vec::new();
    for (index, block) in blocks.iter().enumerate().filter(|(_, block)| block.as_object().is_some()) {
        if is_formula_block(block)? && !has_number(block)? {
            out.push(index);
        }
    }
    Ok(out)
}

/// 页上找到的编号挂到公式上。
pub fn attach_found_number(formula: &mut Value, number: Number, source: &str) -> Result<()> {
    let in_latex = latex_tag_number(&block_text(formula)?)?.is_some();
    attach(formula, number, source, in_latex, None)
}

/// 统计里这个来源加上 `count`。
pub fn count_numbered(document: &mut Value, source: &str, count: usize) -> Result<()> {
    let known = document.child("derived")?.field("formula_numbers")?.as_object().is_some();
    if count > 0 && known {
        if let Some(summary) = document.get_mut("derived").and_then(|derived| derived.get_mut("formula_numbers")) {
            support::count(summary, "numbered", source, count as i64)?;
        }
    }
    Ok(())
}

/// 还没有编号的公式，在同一行左右找 `(1)`、`(2.19)`。返回补了几个。没有文字层的页不做；
/// 两边都找到、或者两个公式找到同一串字的都不配。
pub fn attach_formula_numbers_from_pdf_text(document: &mut Value, pdf: &dyn Pdf) -> Result<usize> {
    let mut attached = 0;
    for (index, page) in support::children_mut(document, "pages")?.iter_mut().enumerate().take(pdf.page_count()) {
        let blocks = page.children("blocks")?;
        let pending = pending_formulas(&blocks)?;
        if pending.is_empty() {
            continue;
        }
        let words = pdf.words(index)?;
        if words.is_empty() {
            continue;
        }
        let size = page_size(page)?;
        let mut claims: Vec<(Bbox, Vec<(usize, Number)>)> = Vec::new();
        for formula in pending {
            let Some(own) = block_bbox(&blocks[formula])? else { continue };
            let Ok([(number, bbox)]) = <[_; 1]>::try_from(candidates(&own, formula, &blocks, &words, size)?) else {
                continue;
            };
            let key = support::rounded(&bbox, 1);
            match claims.iter_mut().find(|(other, _)| *other == key) {
                Some((_, claimed)) => claimed.push((formula, number)),
                None => claims.push((key, vec![(formula, number)])),
            }
        }
        let blocks = loose_children_mut(page, "blocks")?;
        for (_, claimed) in claims {
            if let Ok([(formula, number)]) = <[_; 1]>::try_from(claimed) {
                attach_found_number(&mut blocks[formula], number, SOURCE_PDF_TEXT_LAYER)?;
                attached += 1;
            }
        }
    }
    count_numbered(document, SOURCE_PDF_TEXT_LAYER, attached)?;
    Ok(attached)
}
