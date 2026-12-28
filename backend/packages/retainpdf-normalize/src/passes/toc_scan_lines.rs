//! 扫描件的目录页：渲染成图，用小模型找出每一行的框；框里的字先用 PDF 里看不见的 OCR 层，没有再认。
use super::formula_number_ocr::{grow, render_page};
use super::ocr_model::{detect, recognize, Loader};
use super::pdf::{Pdf, TextBlock};
use super::support::{self, max, min, Bbox};
use crate::py::{self, Error, Result};

/// 检测框比字大一圈，换回 PDF 的点时四边各收进框高的这么多。
const INSET_RATIO: f64 = 0.15;
/// 字号、基线按没收边的检测框高估：在有文字层的 6 本书上量出来的。
const SIZE_PER_BOX_HEIGHT: f64 = 0.79;
const BASELINE_UP_PER_BOX_HEIGHT: f64 = 0.26;
const MIN_TEXT_SCORE: f64 = 0.5;
const RECOGNIZE_PAD_PX: f64 = 4.0;

/// 图上的一行字，坐标是 PDF 的点。
#[derive(Clone, Debug, PartialEq)]
pub struct ScanLine {
    pub bbox: Bbox,
    pub text: String,
    /// 字从哪来：`ocr_layer`（PDF 里看不见的字）或 `rapidocr`（现认的）。
    pub text_source: &'static str,
    pub size: f64,
    pub baseline: f64,
}

/// 这一页里落在这个框里的字，按字的中心算。
fn layer_text(blocks: &[TextBlock], bbox: &Bbox) -> String {
    let [x0, y0, x1, y1] = *bbox;
    let mut found = Vec::new();
    for char in blocks.iter().flat_map(|block| &block.lines).flat_map(|line| &line.spans).flat_map(|span| &span.chars) {
        let (x, y) = ((char.bbox[0] + char.bbox[2]) / 2.0, (char.bbox[1] + char.bbox[3]) / 2.0);
        if x0 <= x && x <= x1 && y0 <= y && y <= y1 {
            found.push(([char.bbox[1].round_ties_even(), char.bbox[0]], char.c));
        }
    }
    let found = support::sort_by_floats(found, |(place, _)| *place);
    py::squeeze(&found.into_iter().map(|(_, char)| char).collect::<String>())
}

/// 目录区域里的文字行；没有时原因说为什么。
pub fn detect_scan_lines(pdf: &dyn Pdf, page: usize, region: &Bbox, load: &Loader<'_>) -> Result<(Vec<ScanLine>, String)> {
    let model = match load() {
        Ok(model) => model,
        Err(error) => return Ok((Vec::new(), error.reason)),
    };
    let (image, zoom) = match render_page(pdf, page) {
        Ok(rendered) => rendered,
        Err(error) => return Ok((Vec::new(), format!("render_failed: {}", error.kind))),
    };
    let failed = |message: String| Error::runtime(message);
    let [x0, y0, x1, y1] = region.map(|value| value * zoom);
    let area = [max(0.0, x0), max(0.0, y0), min(image.width as f64, x1), min(image.height as f64, y1)];
    let boxes = detect(model, &image, &area).map_err(failed)?;
    let layer = if boxes.is_empty() { Vec::new() } else { pdf.text(page, None)? };
    let mut lines = Vec::new();
    for own in support::sort_by_floats(boxes, |b| [(b[1] + b[3]) / 2.0, b[0]]) {
        let inset = (own[3] - own[1]) * INSET_RATIO;
        let bbox = [own[0] + inset, own[1] + inset, own[2] - inset, own[3] - inset];
        let bbox = bbox.map(|value| py::round(value / zoom, 2));
        let (mut text, mut text_source) = (layer_text(&layer, &bbox), "ocr_layer");
        if text.is_empty() {
            let (read, score) = recognize(model, &image, &grow(&own, RECOGNIZE_PAD_PX, &image)).map_err(failed)?;
            text_source = "rapidocr";
            if !(score < MIN_TEXT_SCORE) {
                text = py::squeeze(&read);
            }
        }
        if !text.is_empty() {
            let height = (own[3] - own[1]) / zoom;
            let size = py::round(height * SIZE_PER_BOX_HEIGHT, 2);
            let baseline = py::round(own[3] / zoom - height * BASELINE_UP_PER_BOX_HEIGHT, 2);
            lines.push(ScanLine { bbox, text, text_source, size, baseline });
        }
    }
    let reason = if lines.is_empty() { "no_lines" } else { "" };
    Ok((lines, reason.into()))
}
