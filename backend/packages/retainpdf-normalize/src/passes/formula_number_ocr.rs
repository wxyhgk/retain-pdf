//! 扫描件的行间公式编号：在公式右边（没有字再看左边）同一行截一条窄图，用小模型找字、认字。
//!
//! 只做「页上一个字都取不出来、又有东西」的页，只做前几步都没配上编号的公式。宁可不配也不配错：挨着别的字、落在别的块里、
//! 跨栏、两个公式认到同一个字框的都不收。点认丢了的交给 `repair_formula_number_separators` 补，补不上的去掉。
use super::formula_numbers::{
    attach_found_number, block_bbox, count_numbered, page_size, pending_formulas, position_blocked, Number, Side,
    SOURCE_OCR_CROP,
};
use super::ocr_model::{detect, recognize, Loader, OcrModel};
use super::pdf::Pdf;
use super::support::{self, add, max, min, width, Bbox};
use crate::py::{self, Py, Result};
use retainpdf_image::Image;
use retainpdf_json::{object, Object, Value};
use retainpdf_regex::regex;
use std::time::Instant;

/// 渲染成页宽约这么多像素；不按固定 dpi，开本小的书字太小、检测不到。
const PAGE_WIDTH_PX: f64 = 2000.0;
/// 窄条：上下各放宽公式高度的这个比例（至少 4 像素），离公式边缘 4 像素起，到页宽的 97% 为止；太窄就不截。
const STRIP_PAD_RATIO: f64 = 0.15;
const STRIP_MIN_PAD_PX: f64 = 4.0;
const STRIP_GAP_PX: f64 = 4.0;
const STRIP_EDGE_RATIO: f64 = 0.97;
const STRIP_MIN_WIDTH_PX: f64 = 16.0;
/// 识别时字框四边各扩这么多像素。
const CROP_PAD_PX: f64 = 6.0;
/// 离公式最近的字框，和别的字框横向间隔不到「框高 × 这个比例」：挨着别的字，不收。
const CROWDED_GAP_RATIO: f64 = 1.5;
const MIN_TEXT_SCORE: f64 = 0.5;
/// 检测出来的字框比字大一圈：和别的块比位置前，四边各收进「框高 × 这个比例」。
const GLYPH_INSET_RATIO: f64 = 0.2;

/// 设成 `0`、`off`、`false`、`no` 就跳过这一步。
pub const ENV_SWITCH: &str = "RETAINPDF_FORMULA_NUMBER_OCR";

/// 认出来的一段字读成编号；要带圆括号。两段数字中间只有空格或逗号的记成 `(5 20)`：点多半没认出来，留给后面补。
pub fn parse_ocr_number(text: &str) -> Result<Option<Number>> {
    let raw = py::strip(text);
    let (Some(open), Some(close)) = (raw.chars().next(), raw.chars().next_back()) else { return Ok(None) };
    if !(3..=24).contains(&width(raw)) || !matches!(open, '(' | '（') || !matches!(close, ')' | '）') {
        return Ok(None);
    }
    let inner = py::strip(&raw[open.len_utf8()..raw.len() - close.len_utf8()]);
    let inner = inner.replace(['·', '．'], ".").replace(['–', '—', '－'], "-");
    let wrap = |label: String| Some(Number { text: format!("{open}{label}{close}"), label });
    let certain = regex!(r"\s*([.\-])\s*").sub(r"\1", &inner)?;
    if regex!(r"^(?:[A-Z]{1,3}[.\-]?)?\d{1,4}(?:[.\-]\d{1,4}){0,3}[a-z]?$").match_(&certain)?.is_some() {
        return Ok(wrap(certain));
    }
    let uncertain = regex!(r"^(\d{1,3})(?:\s*,\s*|\s+)(\d{1,4})([a-z]?)$").match_(&inner)?;
    Ok(uncertain.and_then(|found| {
        let part = |group| found.group(group).unwrap_or("");
        wrap(format!("{} {}{}", part(1), part(2), part(3)))
    }))
}

/// 整页的灰度图。
pub(super) fn render_page(pdf: &dyn Pdf, page: usize) -> Result<(Image, f64)> {
    let zoom = PAGE_WIDTH_PX / max(pdf.page_size(page)?[0], 1.0);
    Ok((pdf.render_gray(page, zoom)?, zoom))
}

fn is_crowded(nearest: usize, boxes: &[Bbox]) -> bool {
    let own = boxes[nearest];
    let height = own[3] - own[1];
    boxes.iter().enumerate().filter(|(index, _)| *index != nearest).any(|(_, other)| {
        let overlap = min(other[3], own[3]) - max(other[1], own[1]);
        let gap = max(max(other[0] - own[2], own[0] - other[2]), 0.0);
        !(overlap <= 0.5 * min(height, other[3] - other[1])) && gap < CROWDED_GAP_RATIO * height
    })
}

/// 公式一侧要截的窄条；太窄是 `None`。
fn strip(side: Side, formula: &Bbox, image: &Image) -> Option<Bbox> {
    let (page_width, page_height) = (image.width as f64, image.height as f64);
    let pad = max(STRIP_MIN_PAD_PX, STRIP_PAD_RATIO * (formula[3] - formula[1]));
    let (top, bottom) = (max(0.0, formula[1] - pad), min(page_height, formula[3] + pad));
    let (left, right) = match side {
        Side::Right => (formula[2] + STRIP_GAP_PX, STRIP_EDGE_RATIO * page_width),
        Side::Left => ((1.0 - STRIP_EDGE_RATIO) * page_width, formula[0] - STRIP_GAP_PX),
    };
    (!(right - left < STRIP_MIN_WIDTH_PX) && !(bottom - top < 1.0)).then_some([left, top, right, bottom])
}

/// 看一侧的结果：找到了编号，或者不收的原因。
enum Found {
    Number(Bbox, Number),
    Nothing(&'static str),
}

const NO_TEXT: Found = Found::Nothing("no_text");

fn read_side(model: &dyn OcrModel, image: &Image, side: Side, formula: &Bbox) -> std::result::Result<Found, String> {
    let Some(region) = strip(side, formula, image) else { return Ok(NO_TEXT) };
    let boxes = detect(model, image, &region)?;
    let closer = |a: &Bbox, b: &Bbox| match side {
        Side::Right => a[0] < b[0],
        Side::Left => a[2] > b[2],
    };
    let nearest = (0..boxes.len()).reduce(|best, index| if closer(&boxes[index], &boxes[best]) { index } else { best });
    let Some(nearest) = nearest else { return Ok(NO_TEXT) };
    if is_crowded(nearest, &boxes) {
        return Ok(Found::Nothing("crowded"));
    }
    let own = boxes[nearest];
    let (text, score) = recognize(model, image, &grow(&own, CROP_PAD_PX, image))?;
    let number = if score >= MIN_TEXT_SCORE { parse_ocr_number(&text).map_err(|error| error.message)? } else { None };
    Ok(number.map_or(Found::Nothing("not_a_number"), |number| Found::Number(own, number)))
}

/// 四边各扩几个像素，不出图。
pub(super) fn grow(bbox: &Bbox, pad: f64, image: &Image) -> Bbox {
    [
        max(0.0, bbox[0] - pad),
        max(0.0, bbox[1] - pad),
        min(image.width as f64, bbox[2] + pad),
        min(image.height as f64, bbox[3] + pad),
    ]
}

fn glyph_box(bbox: &Bbox) -> Bbox {
    let y = GLYPH_INSET_RATIO * (bbox[3] - bbox[1]);
    let x = min(y, 0.25 * (bbox[2] - bbox[0]));
    [bbox[0] + x, bbox[1] + y, bbox[2] - x, bbox[3] - y]
}

/// 返回补了几个。统计记在 `derived.formula_numbers.ocr_crop`，模型用不了记原因。
pub fn attach_formula_numbers_from_page_images(
    document: &mut Value, pdf: &dyn Pdf, load: &Loader<'_>, log: &dyn Fn(&str),
) -> Result<usize> {
    document.child("derived")?.field("formula_numbers")?;
    let (mut pages, mut formulas, mut attached) = (0, 0, 0);
    let mut rejected = Object::new();
    let mut skipped: Option<String> = None;
    let mut model: Option<&dyn OcrModel> = None;
    let started = Instant::now();
    for (index, page) in support::children_mut(document, "pages")?.iter_mut().enumerate().take(pdf.page_count()) {
        let mut pending = Vec::new();
        {
            let blocks = page.children("blocks")?;
            for formula in pending_formulas(&blocks)? {
                pending.extend(block_bbox(&blocks[formula])?.map(|bbox| (formula, bbox)));
            }
        }
        // 取得出字就是有文字层，前一步管。
        if pending.is_empty() || !pdf.words(index)?.is_empty() {
            continue;
        }
        if skipped.is_some() {
            pages += 1;
            formulas += pending.len();
            continue;
        }
        let (image, _) = render_page(pdf, index)?;
        if image.data.iter().all(|pixel| *pixel == 255) {
            continue;
        }
        pages += 1;
        formulas += pending.len();
        let ready = match model {
            Some(model) => model,
            None => {
                let switch = std::env::var(ENV_SWITCH).unwrap_or_default();
                if matches!(py::strip(&switch).to_lowercase().as_str(), "0" | "off" | "false" | "no") {
                    skipped = Some("disabled".into());
                    continue;
                }
                match load() {
                    Ok(loaded) => loaded,
                    Err(error) => {
                        log(&format!("normalize: formula number OCR skipped ({error})"));
                        skipped = Some(error.reason);
                        continue;
                    }
                }
            }
        };
        model = Some(ready);
        attached += attach_on_page(ready, &image, page, &pending, &mut rejected)?;
    }
    let summary = document.get_mut("derived").and_then(|derived| derived.get_mut("formula_numbers"));
    if let (1.., Some(summary)) = (pages, summary.and_then(Value::as_object_mut)) {
        let mut stats = object! { "pages" => pages, "formulas" => formulas, "rejected" => rejected };
        match skipped {
            Some(reason) => {
                stats.object_mut()?.insert("skipped", reason);
            }
            None => log(&format!(
                "normalize: formula number OCR read {attached} of {formulas} formulas on {pages} scanned pages in {:.1}s",
                started.elapsed().as_secs_f64()
            )),
        }
        summary.insert(SOURCE_OCR_CROP, stats);
    }
    count_numbered(document, SOURCE_OCR_CROP, attached)?;
    Ok(attached)
}

fn attach_on_page(
    model: &dyn OcrModel, image: &Image, page: &mut Value, pending: &[(usize, Bbox)], rejected: &mut Object,
) -> Result<usize> {
    let [page_width, page_height] = page_size(page)?;
    let scale = image.width as f64 / max(page_width, 1e-6);
    let mut found: Vec<(usize, Bbox, Number)> = Vec::new();
    for (formula, bbox) in pending {
        let formula_px = bbox.map(|value| value * scale);
        // 右边一个字都没有才看左边。
        let read = read_side(model, image, Side::Right, &formula_px).and_then(|result| match result {
            Found::Nothing("no_text") => Ok((read_side(model, image, Side::Left, &formula_px)?, Side::Left)),
            result => Ok((result, Side::Right)),
        });
        let reason = match read {
            Ok((Found::Number(own, number), side)) => {
                let own = glyph_box(&own.map(|value| value / scale));
                if !position_blocked(&own, side, *formula, &page.children("blocks")?, page_height)? {
                    found.push((*formula, own, number));
                    continue;
                }
                "other_block"
            }
            Ok((Found::Nothing(reason), _)) => reason,
            Err(_) => "ocr_error",
        };
        add(rejected, reason, 1)?;
    }
    let overlaps = |a: &Bbox, b: &Bbox| min(a[2], b[2]) > max(a[0], b[0]) && min(a[3], b[3]) > max(a[1], b[1]);
    let mut attached = 0;
    for (index, (formula, own, number)) in found.iter().enumerate() {
        if found.iter().enumerate().any(|(other, (_, bbox, _))| other != index && overlaps(own, bbox)) {
            // 编号在两个公式中间：都不收。
            add(rejected, "contested", 1)?;
            continue;
        }
        attach_found_number(&mut support::loose_children_mut(page, "blocks")?[*formula], number.clone(), SOURCE_OCR_CROP)?;
        attached += 1;
    }
    Ok(attached)
}
