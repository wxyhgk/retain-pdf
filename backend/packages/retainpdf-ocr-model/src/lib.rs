//! 扫描件上找字、认字的小模型：rapidocr 包里那两个 PP-OCRv6 small（ONNX），在 CPU 上自己推理。
//!
//! 前处理、后处理和 rapidocr 3.10.0 一样，结果只差浮点误差：
//! - `onnx` 读模型文件，`graph` 照着算，`conv`、`tensor` 是各种运算；
//! - `scale` 缩放图片，`geometry` 从概率图上框出字。
#![forbid(unsafe_code)]

mod conv;
mod geometry;
mod graph;
mod onnx;
mod scale;
mod tensor;

use graph::Graph;
use onnx::Model;
use retainpdf_image::Image;
use retainpdf_normalize::passes::ocr_model::{OcrModel, Unavailable};
use scale::resize;
use std::path::Path;
use tensor::Tensor;

type Result<T> = std::result::Result<T, String>;

/// 模型文件在哪个目录。
pub const MODEL_DIR_ENV: &str = "RETAINPDF_OCR_MODEL_DIR";

/// 钉住 sha256：换了版本、文件不对就不用。
const DETECT: (&str, &str) =
    ("PP-OCRv6_det_small.onnx", "090f04abcd9d9a7498bc4ebf677e4cb9bdce1fe4197ddb7e529f1ef44e1ff94f");
const RECOGNIZE: (&str, &str) =
    ("PP-OCRv6_rec_small.onnx", "6f327246b50388f3c176ae304bd95767ea6dc0c9ae92153ef8cbe210b3c14884");

/// 图先缩放到短边至少、长边至多这么多像素。
const MIN_SIDE: usize = 30;
const MAX_SIDE: usize = 2000;
/// 找字时长边至多这么多；网络要求边长是 32 的倍数。
const DETECT_SIDE: usize = 960;
/// 宽高比超过这个，上下补黑边。
const WIDTH_HEIGHT_RATIO: f64 = 8.0;
/// 概率超过 `INK` 的像素算字，框里的平均概率不到 `BOX_SCORE` 的不要。
const INK: f32 = 0.3;
const BOX_SCORE: f64 = 0.5;
const MAX_BOXES: usize = 1000;
/// 网络圈的是字的中间，要往外扩这么多。
const UNCLIP_RATIO: f64 = 1.6;
/// 认字时图缩放到这么高，宽至少这么多（不够的右边补灰）。
const LINE_HEIGHT: usize = 48;
const LINE_WIDTH: usize = 320;

/// 找字、认字两个模型。
pub struct SmallOcr {
    detect: Graph,
    recognize: Graph,
    /// 认字结果的每一类是哪个字；0 类是空。
    characters: Vec<String>,
}

impl SmallOcr {
    /// 从 `RETAINPDF_OCR_MODEL_DIR` 加载；没设这个变量就当没装。
    pub fn load() -> std::result::Result<Self, Unavailable> {
        let unavailable = |reason: &str, detail: String| Unavailable { reason: reason.into(), detail };
        let dir = std::env::var_os(MODEL_DIR_ENV).filter(|dir| !dir.is_empty());
        let dir = dir.ok_or_else(|| unavailable("ocr_engine_unavailable", format!("{MODEL_DIR_ENV} is not set")))?;
        let read = |(name, sha256): (&str, &str)| {
            let data = std::fs::read(Path::new(&dir).join(name)).ok();
            let hex = |data: &Vec<u8>| retainpdf_pdf::sha256(data).iter().map(|byte| format!("{byte:02x}")).collect::<String>();
            data.filter(|data| hex(data) == sha256)
                .ok_or_else(|| unavailable("ocr_model_unavailable", format!("{name} missing or sha256 mismatch")))
        };
        let (detect, recognize) = (read(DETECT)?, read(RECOGNIZE)?);
        Self::new(&detect, &recognize).map_err(|error| unavailable("ocr_engine_failed", error))
    }

    fn new(detect: &[u8], recognize: &[u8]) -> Result<Self> {
        let mut detect = Model::parse(detect)?;
        let mut recognize = Model::parse(recognize)?;
        let listed = recognize.metadata.get("character").ok_or("认字模型里没有字表")?;
        let characters = [""].into_iter().chain(listed.lines()).chain([" "]).map(String::from).collect();
        Ok(Self { detect: Graph::new(&mut detect)?, recognize: Graph::new(&mut recognize)?, characters })
    }
}

impl OcrModel for SmallOcr {
    fn detect(&self, image: &Image) -> Result<Vec<Vec<[f64; 2]>>> {
        let page = fit(image)?;
        let ratio = [image.width as f64 / page.width as f64, image.height as f64 / page.height as f64];
        let (page, margin) = add_margins(page)?;
        let shrink = (DETECT_SIDE as f64 / page.width.max(page.height) as f64).min(1.0);
        let [width, height] = [page.width, page.height].map(|size| to_multiple((size as f64 * shrink) as usize));
        if width == 0 || height == 0 {
            return Ok(Vec::new());
        }
        let input = normalized(&resize(&page, width, height)?, width);
        let scores = self.detect.run(input)?;
        if scores.shape != [1, 1, height, width] {
            return Err(format!("找字模型的输出形状不对：{:?}", scores.shape));
        }
        let back = |point: [f32; 2]| {
            let x = (point[0] * ratio[0] as f32).clamp(0.0, image.width as f32);
            let y = ((point[1] - margin as f32) * ratio[1] as f32).clamp(0.0, image.height as f32);
            [f64::from(x), f64::from(y)]
        };
        let boxes = text_boxes(&scores.data, [width, height], [page.width, page.height]);
        Ok(boxes.iter().map(|corners| corners.map(back).to_vec()).collect())
    }

    fn recognize(&self, image: &Image) -> Result<Vec<(String, f64)>> {
        let line = fit(image)?;
        let ratio = line.width as f64 / line.height as f64;
        let full = (LINE_HEIGHT as f64 * ratio.max(LINE_WIDTH as f64 / LINE_HEIGHT as f64)) as usize;
        let width = ((LINE_HEIGHT as f64 * ratio).ceil() as usize).min(full);
        let scores = self.recognize.run(normalized(&resize(&line, width, LINE_HEIGHT)?, full))?;
        match scores.shape[..] {
            [1, _, classes] if classes == self.characters.len() => Ok(vec![self.read(&scores.data)]),
            _ => Err(format!("认字模型的输出形状不对：{:?}", scores.shape)),
        }
    }
}

impl SmallOcr {
    /// 每一列取最可能的字，连着重复的只算一个；把握是这些字的平均。
    fn read(&self, scores: &[f32]) -> (String, f64) {
        let round = |value: f64| (value * 1e5).round_ties_even() / 1e5;
        let (mut text, mut total, mut count, mut last) = (String::new(), 0.0, 0, 0);
        for column in scores.chunks_exact(self.characters.len()) {
            let best = (1..column.len()).fold(0, |best, at| if column[at] > column[best] { at } else { best });
            if best != 0 && best != last {
                text.push_str(&self.characters[best]);
                total += round(f64::from(column[best]));
                count += 1;
            }
            last = best;
        }
        (text, round(total / f64::from(count.max(1))))
    }
}

/// 最近的 32 的倍数；正好在中间取偶数倍，和 Python 的 `round` 一样。
fn to_multiple(size: usize) -> usize {
    (size as f64 / 32.0).round_ties_even() as usize * 32
}

/// 太大的缩小、太小的放大，边长都凑成 32 的倍数；其余原样。
fn fit(image: &Image) -> Result<Image> {
    if image.data.is_empty() || image.channels != 1 || image.data.len() != image.width * image.height {
        return Err("要一张不空的灰度图".into());
    }
    let scaled = |image: &Image, ratio: f64| {
        let [width, height] = [image.width, image.height].map(|size| to_multiple((size as f64 * ratio) as usize));
        resize(image, width, height)
    };
    let mut out = image.clone();
    let longest = out.width.max(out.height);
    if longest > MAX_SIDE {
        out = scaled(&out, MAX_SIDE as f64 / longest as f64)?;
    }
    let shortest = out.width.min(out.height);
    if shortest < MIN_SIDE {
        out = scaled(&out, MIN_SIDE as f64 / shortest as f64)?;
    }
    Ok(out)
}

/// 很扁的图上下补黑边，返回上边补了多少。
fn add_margins(image: Image) -> Result<(Image, usize)> {
    let (width, height) = (image.width as f64, image.height as f64);
    if image.height > MIN_SIDE && width / height <= WIDTH_HEIGHT_RATIO {
        return Ok((image, 0));
    }
    let wanted = 2 * ((width / WIDTH_HEIGHT_RATIO) as usize).max(MIN_SIDE);
    let margin = wanted.abs_diff(image.height) / 2;
    let mut out = Image::new(image.width, image.height + 2 * margin, 1).map_err(|error| error.to_string())?;
    out.data[margin * image.width..][..image.data.len()].copy_from_slice(&image.data);
    Ok((out, margin))
}

/// 像素换成 -1 到 1，三个通道一样；右边补 0 到 `width` 宽。
fn normalized(image: &Image, width: usize) -> Tensor {
    let mut plane = Vec::with_capacity(width * image.height);
    for row in image.data.chunks_exact(image.width) {
        plane.extend(row.iter().map(|pixel| (f32::from(*pixel) / 255.0 - 0.5) / 0.5));
        plane.resize(plane.len() + width - image.width, 0.0);
    }
    Tensor { shape: vec![1, 3, image.height, width], data: plane.repeat(3) }
}

/// 概率图上的字框，换成 `page` 的像素，按行从上到下、行里从左到右排。
fn text_boxes(scores: &[f32], [width, height]: [usize; 2], page: [usize; 2]) -> Vec<[[f32; 2]; 4]> {
    let is_ink = |x: usize, y: usize| scores[y * width + x] > INK;
    // 每个点往右、往下多涂一格，断开的笔画连起来
    let mask: Vec<bool> = (0..width * height)
        .map(|at| {
            let (x, y) = (at % width, at / width);
            [y.saturating_sub(1), y].iter().any(|y| is_ink(x.saturating_sub(1), *y) || is_ink(x, *y))
        })
        .collect();
    let mut boxes = Vec::new();
    for contour in geometry::contours(&mask, width).iter().take(MAX_BOXES) {
        let (corners, side) = geometry::min_area_box(contour, false);
        if side < 3.0 || box_score(scores, [width, height], &corners) < BOX_SCORE {
            continue;
        }
        let (corners, side) = geometry::min_area_box(&geometry::unclip(&corners, UNCLIP_RATIO), true);
        if side < 5.0 {
            continue;
        }
        let corners = geometry::clockwise(corners.map(|[x, y]| {
            let place = |at: f32, from: usize, to: usize| {
                (at / from as f32 * to as f32).round_ties_even().clamp(0.0, to as f32 - 1.0)
            };
            [place(x, width, page[0]), place(y, height, page[1])]
        }));
        let length = |a: [f32; 2], b: [f32; 2]| ((a[0] - b[0]).powi(2) + (a[1] - b[1]).powi(2)).sqrt() as usize;
        if length(corners[0], corners[1]) > 3 && length(corners[0], corners[3]) > 3 {
            boxes.push(corners);
        }
    }
    boxes.sort_by(|a, b| a[0][1].total_cmp(&b[0][1]));
    // 上下差不到 10 像素的算同一行
    let mut line = 0;
    let mut lines = Vec::new();
    for (at, corners) in boxes.iter().enumerate() {
        line += usize::from(at > 0 && corners[0][1] - boxes[at - 1][0][1] >= 10.0);
        lines.push((line, *corners));
    }
    lines.sort_by(|a, b| a.0.cmp(&b.0).then(a.1[0][0].total_cmp(&b.1[0][0])));
    lines.into_iter().map(|(_, corners)| corners).collect()
}

/// 框里的平均概率。
fn box_score(scores: &[f32], [width, height]: [usize; 2], corners: &[[f32; 2]; 4]) -> f64 {
    let range = |axis: usize, size: usize| {
        let values = corners.iter().map(|corner| corner[axis]);
        let clamp = |at: f32| at.clamp(0.0, size as f32 - 1.0) as i64;
        let first = values.clone().fold(f32::INFINITY, f32::min).floor();
        (clamp(first), clamp(values.fold(0.0, f32::max).ceil()))
    };
    let ((left, right), (top, bottom)) = (range(0, width), range(1, height));
    let local = corners.map(|[x, y]| [(x - left as f32) as i64, (y - top as f32) as i64]);
    let (mut total, mut count) = (0.0, 0);
    for (y, (from, to)) in (top..=bottom).zip(geometry::fill(&local)) {
        let (from, to) = (from.saturating_add(left).max(left), to.saturating_add(left).min(right));
        for x in from..=to {
            total += f64::from(scores[y as usize * width + x as usize]);
            count += 1;
        }
    }
    total / f64::from(count.max(1))
}

#[cfg(test)]
mod tests;
