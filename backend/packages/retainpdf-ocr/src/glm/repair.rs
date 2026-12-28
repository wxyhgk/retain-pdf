//! GLM 偶尔把左右两栏框成一块，用原文 PDF 的文字层拆回两块。
//!
//! 只拆证据确凿的：本页两栏都有正常宽度的正文，而这一块宽过页宽的 70%；原文这一块中间有一条没有词跨过的竖缝，
//! 两边都有足够多的词；右栏开头几个词在 GLM 的文字里找得到。扫描件没有文字层，不拆。
use super::{bbox, label, side};
use crate::{Job, Result};
use retainpdf_json::{array, object, Value};
use retainpdf_normalize::passes::pdf::{Pdf, Word};
use retainpdf_normalize::source_pdf::SourcePdf;
use retainpdf_py::{is_space, repr, str_or_empty, Py};

const NARROW: f64 = 0.55;
const SPANNING: f64 = 0.7;
const MIN_GUTTER: f64 = 8.0;
const MIN_WORDS_PER_SIDE: usize = 10;
/// GLM 的框常比文字略小，上下各放宽一行左右。
const MARGIN: f64 = 14.0;

fn width(bbox: [f64; 4]) -> f64 {
    bbox[2] - bbox[0]
}

fn center_x(bbox: [f64; 4]) -> f64 {
    (bbox[0] + bbox[2]) / 2.0
}

/// 横跨两栏的正文块，是第几块。
fn spanning(blocks: &[Value], side: f64) -> Result<Vec<usize>> {
    let mut body = Vec::new();
    for (at, block) in blocks.iter().enumerate() {
        if matches!(&*label(block), "text" | "abstract") {
            body.push((at, bbox(block)?));
        }
    }
    let narrow = || body.iter().map(|(_, bbox)| *bbox).filter(|bbox| width(*bbox) < NARROW * side);
    let is_two_column =
        narrow().any(|bbox| center_x(bbox) < side / 2.0) && narrow().any(|bbox| center_x(bbox) >= side / 2.0);
    let wide = body.iter().filter(|(_, bbox)| is_two_column && width(*bbox) > SPANNING * side);
    Ok(wide.map(|(at, _)| *at).collect())
}

/// 块中间那段里最宽的竖缝。
fn gutter(words: &[Word], x1: f64, x2: f64) -> Option<(f64, f64)> {
    let (low, high) = (x1 + 0.3 * (x2 - x1), x1 + 0.7 * (x2 - x1));
    let mut spans: Vec<_> = words.iter().map(|word| (word.bbox[0], word.bbox[2])).collect();
    spans.sort_by(|a, b| a.partial_cmp(b).unwrap_or(std::cmp::Ordering::Equal));
    let (mut best, mut reach) = (None::<(f64, f64)>, x1);
    for (start, end) in spans {
        if start > reach {
            let gap = (reach.max(low), start.min(high));
            if gap.1 - gap.0 >= MIN_GUTTER && best.is_none_or(|best| gap.1 - gap.0 > best.1 - best.0) {
                best = Some(gap);
            }
        }
        reach = reach.max(end);
    }
    best
}

/// `words` 连起来（只比字母）在 `content` 里第一次出现在哪个字节。
fn find_words(content: &str, words: &[&Word]) -> Option<usize> {
    let key: String = words.iter().flat_map(|word| word.text.chars()).flat_map(char::to_lowercase).filter(char::is_ascii_lowercase).collect();
    if key.len() < 8 {
        return None;
    }
    let letters = || content.char_indices().filter(|(_, char)| char.is_alphabetic());
    let joined: String = letters().flat_map(|(_, char)| char.to_lowercase()).collect();
    let at = joined[..joined.find(&key)?].chars().count();
    letters().nth(at).map(|(at, _)| at)
}

fn split(block: &Value, others: &[[f64; 4]], words: &[Word], scale: [f64; 2]) -> Result<Option<(Value, Value)>> {
    let [sx, sy] = scale;
    let to_points = |bbox: [f64; 4]| [bbox[0] * sx, bbox[1] * sy, bbox[2] * sx, bbox[3] * sy];
    let own = bbox(block)?;
    let [x1, y1, x2, y2] = to_points(own);
    let others: Vec<_> = others.iter().map(|other| to_points(*other)).collect();
    let is_mine = |word: &&Word| {
        let [left, top, right, bottom] = word.bbox;
        let (x, y) = ((left + right) / 2.0, (top + bottom) / 2.0);
        left >= x1 - 2.0
            && right <= x2 + 2.0
            && top >= y1 - MARGIN
            && bottom <= y2 + MARGIN
            && !others.iter().any(|other| other[0] <= x && x <= other[2] && other[1] <= y && y <= other[3])
    };
    let words: Vec<_> = words.iter().filter(is_mine).cloned().collect();
    let Some(gutter) = gutter(&words, x1, x2) else { return Ok(None) };
    let left: Vec<_> = words.iter().filter(|word| word.bbox[2] <= gutter.0 + 0.5).collect();
    let mut right: Vec<_> = words.iter().filter(|word| word.bbox[0] >= gutter.1 - 0.5).collect();
    // 先行后列：右栏的几行在 PDF 里可能不在一个文字块里，不能按 PDF 里的先后
    right.sort_by(|a, b| {
        let key = |word: &Word| ((word.bbox[1] / 3.0).round_ties_even(), word.bbox[0]);
        key(a).partial_cmp(&key(b)).unwrap_or(std::cmp::Ordering::Equal)
    });
    if left.len() < MIN_WORDS_PER_SIDE || right.len() < MIN_WORDS_PER_SIDE {
        return Ok(None);
    }
    let content = str_or_empty(&block["content"]);
    let cut = find_words(&content, &right[..5]).filter(|cut| *cut > 0 && content[*cut..].chars().nth(1).is_some());
    let Some(cut) = cut else { return Ok(None) };
    let bottom = |words: &[&Word]| words.iter().map(|word| word.bbox[3]).fold(f64::NEG_INFINITY, f64::max) / sy;
    let top = right.iter().map(|word| word.bbox[1]).fold(f64::INFINITY, f64::min) / sy;
    let part = |bbox: Value, content: &str| -> Result<Value> {
        let mut part = block.clone();
        part.set("bbox_2d", bbox)?;
        part.set("content", content)?;
        Ok(part)
    };
    Ok(Some((
        part(array![own[0], own[1], gutter.0 / sx, bottom(&left)], content[..cut].trim_end_matches(is_space))?,
        part(array![gutter.1 / sx, top, own[2], bottom(&right)], content[cut..].trim_start_matches(is_space))?,
    )))
}

/// 就地拆开各页横跨两栏的正文块，返回拆过的记录。
pub fn split_cross_column_blocks(job: &Job, pages: &mut [Value], metas: &[Value], pdf: &SourcePdf) -> Result<Vec<Value>> {
    let mut splits = Vec::new();
    for (at, (page, meta)) in pages.iter_mut().zip(metas).enumerate().take(pdf.page_count()) {
        if let Some(blocks) = page.as_array_mut() {
            split_page(blocks, at, meta, pdf, &mut splits)?;
        }
    }
    if !splits.is_empty() {
        let shown = repr(&splits.clone().into());
        job.log.say(&format!("glm-ocr: split {} cross-column blocks: {shown}", splits.len()));
    }
    Ok(splits)
}

fn split_page(blocks: &mut Vec<Value>, at: usize, meta: &Value, pdf: &SourcePdf, splits: &mut Vec<Value>) -> Result<()> {
    let [width, height] = [side(meta, "width")?, side(meta, "height")?];
    if width <= 0.0 || height <= 0.0 {
        return Ok(());
    }
    let candidates = spanning(blocks, width)?;
    if candidates.is_empty() {
        return Ok(());
    }
    let size = pdf.page_size(at)?;
    let words = pdf.words(at)?;
    let boxes = blocks.iter().map(bbox).collect::<Result<Vec<_>>>()?;
    let mut replaced: Vec<Option<(Value, Value)>> = vec![None; blocks.len()];
    for candidate in candidates {
        let mut others = boxes.clone();
        others.remove(candidate);
        let parts = split(&blocks[candidate], &others, &words, [size[0] / width, size[1] / height])?;
        if let Some((left, right)) = &parts {
            splits.push(object! {
                "page" => at + 1,
                "bbox" => boxes[candidate].to_vec(),
                "left" => left["bbox_2d"].clone(),
                "right" => right["bbox_2d"].clone(),
            });
        }
        replaced[candidate] = parts;
    }
    if replaced.iter().all(Option::is_none) {
        return Ok(());
    }
    let mut ordered: Vec<_> = std::mem::take(blocks).into_iter().zip(replaced).collect();
    ordered.sort_by(|(a, _), (b, _)| {
        let key = |block: &Value| (block["index"].is_null(), block["index"].as_f64().unwrap_or(0.0));
        key(a).partial_cmp(&key(b)).unwrap_or(std::cmp::Ordering::Equal)
    });
    let mut rights = Vec::new();
    for (block, parts) in ordered {
        match parts {
            Some((left, right)) => {
                blocks.push(left);
                rights.push(right);
            }
            None => blocks.push(block),
        }
    }
    // 右块排进右栏：放在右栏里、在它下面的第一个块前面，没有就放最后
    for right in rights {
        let top = bbox(&right)?[1];
        let boxes = blocks.iter().map(bbox).collect::<Result<Vec<_>>>()?;
        let is_below = |other: &[f64; 4]| {
            center_x(*other) >= width / 2.0 && self::width(*other) < NARROW * width && other[1] >= top
        };
        blocks.insert(boxes.iter().position(is_below).unwrap_or(boxes.len()), right);
    }
    for (index, block) in blocks.iter_mut().enumerate() {
        block.set("index", index)?;
    }
    Ok(())
}
