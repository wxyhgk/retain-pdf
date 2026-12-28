//! 原页上译文不该压到的东西：线条、色块、图片，扫描页还有像素里的墨迹。交给排版引擎当障碍物。
//!
//! 只看原 PDF 和识别出来的块，和译文无关。产物的格式引擎那边定的（`vector-obstacles.js`）：每页
//! `{width, height, drawings, images, words, raster, dense}`。

use retainpdf_image::Image;
use retainpdf_json::{array, object, Value};
use retainpdf_pdf::{Document, Drawing, Picturing, Ref, Result, ShapeKind};

use crate::analysis::page_rect;
use crate::rect::Rect;
use crate::picturing;

/// 最大的一张图盖住这么多页面就是扫描页：题框、表格线都在像素里，得从画出来的图里找。
const RASTER_COVERAGE: f64 = 0.5;
/// 找墨迹时一点画成几个像素。再小的话细的彩色框线会淡得认不出来。
const RASTER_SCALE: f64 = 0.5;
/// 线条或图片多过这个数（CAD 图纸一页十来万条）不逐条给，引擎读不下；改成粗格子墨迹。
const DENSE: usize = 2000;
/// 粗格子的长边有几格。
const DENSE_LONG_SIDE: f64 = 160.0;
/// 比纸暗这么多才算墨迹。
const INK_DELTA: i32 = 18;
/// 框和框差这么一点仍算在里面。
const TOLERANCE: f64 = 0.5;

/// 一页上识别出来的块。
#[derive(Debug, Clone, Default)]
pub struct PageBlocks {
    /// 文字块：里面的原文墨迹不算障碍。
    pub texts: Vec<Rect>,
    /// 图、表、公式：里面的线条只留一个总的外框。
    pub obstacles: Vec<Rect>,
}

impl PageBlocks {
    /// 识别结果 `document.v1` 里的一页。
    pub fn of(page: &Value) -> Self {
        let mut blocks = Self::default();
        for block in page["blocks"].as_array().unwrap_or_default() {
            let side: Vec<f64> = block["bbox"].as_array().unwrap_or_default().iter().filter_map(Value::as_f64).collect();
            let [x0, y0, x1, y1] = side[..] else { continue };
            let list = if block["type"].as_str() == Some("text") { &mut blocks.texts } else { &mut blocks.obstacles };
            list.push(Rect::new(x0, y0, x1, y1));
        }
        blocks
    }
}

pub fn scan(document: &Document, page: Ref, blocks: &PageBlocks) -> Result<Value> {
    let (shapes, drawings) = document.drawings(page)?;
    let whole = page_rect(document, page);
    let boxes = |wanted: &[ShapeKind]| -> Vec<Rect> {
        let found = shapes.iter().filter(|shape| wanted.contains(&shape.kind));
        found.map(|shape| Rect::new(shape.bbox[0], shape.bbox[1], shape.bbox[2], shape.bbox[3])).collect()
    };
    let words = boxes(&[ShapeKind::Text, ShapeKind::HiddenText]);
    let images = boxes(&[ShapeKind::Image]);
    let largest = images.iter().map(|image| image.intersect(&whole).area()).fold(0.0, f64::max);
    let raster = largest >= RASTER_COVERAGE * whole.area().max(1.0);

    let known: Vec<Rect> = blocks.texts.iter().chain(&blocks.obstacles).copied().collect();
    let mut entries = outside(&drawings, &blocks.obstacles);
    let dense = entries.len() > DENSE || images.len() > DENSE;
    if dense {
        let scale = DENSE_LONG_SIDE / whole.width().max(whole.height()).max(1.0);
        entries = ink(document, page, scale, &known)?;
    } else if raster {
        entries.extend(ink(document, page, RASTER_SCALE, &known)?);
    }
    // 图片在粗格子里已经有了
    let images = if dense { Vec::new() } else { images };
    let list = |boxes: Vec<Rect>| Value::from(boxes.iter().filter(|bbox| !bbox.is_empty()).map(sides).collect::<Vec<_>>());
    Ok(object! {
        "width" => whole.width(),
        "height" => whole.height(),
        "drawings" => entries,
        "images" => list(images),
        "words" => list(words),
        "raster" => raster,
        "dense" => dense,
    })
}

fn tidy(value: f64) -> f64 {
    (value * 1e3).round() / 1e3
}

fn sides(bbox: &Rect) -> Value {
    array![tidy(bbox.x0), tidy(bbox.y0), tidy(bbox.x1), tidy(bbox.y1)]
}

fn contains(outer: &Rect, inner: &Rect, tolerance: f64) -> bool {
    let outer = outer.pad(tolerance, tolerance);
    inner.x0 >= outer.x0 && inner.y0 >= outer.y0 && inner.x1 <= outer.x1 && inner.y1 <= outer.y1
}

/// 看得见的那部分：按线宽放宽（细线两边至少各半点），再按裁剪范围裁。
fn visible(drawing: &Drawing) -> Option<Rect> {
    let [mut x0, mut y0, mut x1, mut y1] = drawing.bbox;
    let pad = if drawing.stroke.is_some() { (drawing.width / 2.0).max(0.5) } else { 0.0 };
    let widen = |low: &mut f64, high: &mut f64| {
        if *high - *low < 2.0 * pad {
            let middle = (*low + *high) / 2.0;
            (*low, *high) = (low.min(middle - pad), high.max(middle + pad));
        }
    };
    widen(&mut x0, &mut x1);
    widen(&mut y0, &mut y1);
    let clip = drawing.clip.map_or(Rect::new(x0, y0, x1, y1), |[a, b, c, d]| Rect::new(x0.max(a), y0.max(b), x1.min(c), y1.min(d)));
    (clip.x1 - clip.x0 > 0.01 && clip.y1 - clip.y0 > 0.01).then_some(clip)
}

/// 整个落在已知障碍里的线条，每个障碍只留一个总的外框：一张图里常有几万条。别的逐条给。
fn outside(drawings: &[Drawing], obstacles: &[Rect]) -> Vec<Value> {
    let mut inside: Vec<Option<Rect>> = vec![None; obstacles.len()];
    let mut entries = Vec::new();
    for drawing in drawings {
        let shown = visible(drawing);
        let owner = shown.and_then(|shown| obstacles.iter().position(|obstacle| contains(obstacle, &shown, TOLERANCE)).zip(Some(shown)));
        match owner {
            None => entries.push(entry(drawing)),
            Some((owner, shown)) if drawing.stroke.is_some() || drawing.fill_opacity != 0.0 => {
                inside[owner] = Some(inside[owner].map_or(shown, |ink| ink.union(&shown)));
            }
            Some(_) => {}
        }
    }
    entries.extend(inside.iter().flatten().map(|bbox| solid(bbox, "obstacle-ink")));
    entries
}

fn entry(drawing: &Drawing) -> Value {
    let color = |color: Option<[u8; 3]>| color.map(|color| color.map(|part| Value::from(tidy(f64::from(part) / 255.0))).to_vec());
    let [x0, y0, x1, y1] = drawing.bbox;
    let line = |line: Vec<(f64, f64)>| Value::from(line.into_iter().map(|(x, y)| array![tidy(x), tidy(y)]).collect::<Vec<_>>());
    let kind = format!("{}{}", if drawing.fill.is_some() { "f" } else { "" }, if drawing.stroke.is_some() { "s" } else { "" });
    object! {
        "rect" => sides(&Rect::new(x0, y0, x1, y1)),
        "type" => kind,
        "width" => tidy(drawing.width),
        "fill" => color(drawing.fill),
        "stroke" => color(drawing.stroke),
        "clip" => drawing.clip.map(|[x0, y0, x1, y1]| sides(&Rect::new(x0, y0, x1, y1))),
        "fillOpacity" => drawing.fill.map(|_| drawing.fill_opacity),
        "polylines" => drawing.polylines().into_iter().map(line).collect::<Vec<_>>(),
    }
}

/// 一块实心的障碍。
fn solid(bbox: &Rect, origin: &str) -> Value {
    object! {
        "rect" => sides(bbox),
        "type" => "f",
        "width" => 0,
        "fill" => array![0, 0, 0],
        "stroke" => Value::Null,
        "clip" => Value::Null,
        "fillOpacity" => 1,
        "polylines" => Vec::<Value>::new(),
        "synthetic" => origin,
    }
}

/// 把页面画小了找墨迹。整格落在 `known` 里的不算；跨在边上的留着，题框线、表格线就在那种格子里。
fn ink(document: &Document, page: Ref, scale: f64, known: &[Rect]) -> Result<Vec<Value>> {
    let picture = document.picture(page, &Picturing { scale, ..picturing() })?;
    let whole = page_rect(document, page);
    let origin = if scale == RASTER_SCALE { "raster-ink" } else { "dense-ink" };
    Ok(ink_boxes(&picture, whole.width(), whole.height(), known).iter().map(|bbox| solid(bbox, origin)).collect())
}

/// 每行连着的墨迹是一段，上下相邻、左右一样的几段并成一块。
fn ink_boxes(picture: &Image, width: f64, height: f64, known: &[Rect]) -> Vec<Rect> {
    if picture.width == 0 || picture.height == 0 {
        return Vec::new();
    }
    let gray = |pixel: &[u8]| (i32::from(pixel[0]) * 77 + i32::from(pixel[1]) * 151 + i32::from(pixel[2]) * 28) >> 8;
    let pixels: Vec<i32> = picture.data.chunks_exact(picture.channels).map(gray).collect();
    // 纸的亮度：抽几千个像素，取从暗到亮九成处
    let mut sample: Vec<i32> = pixels.iter().step_by((pixels.len() / 4096).max(1)).copied().collect();
    sample.sort_unstable();
    let threshold = sample[sample.len() * 9 / 10] - INK_DELTA;
    let (sx, sy) = (width / picture.width as f64, height / picture.height as f64);
    let mut boxes: Vec<Rect> = Vec::new();
    // 上一行的段：从第几格到第几格，是第几块
    let mut above: Vec<(usize, usize, usize)> = Vec::new();
    for (row, line) in pixels.chunks_exact(picture.width).enumerate() {
        let (y0, y1) = (row as f64 * sy, (row + 1) as f64 * sy);
        let near: Vec<&Rect> = known.iter().filter(|bbox| bbox.y0 <= y0 && y1 <= bbox.y1).collect();
        let is_ink = |col: usize| {
            let (x0, x1) = (col as f64 * sx, (col + 1) as f64 * sx);
            line[col] < threshold && !near.iter().any(|bbox| bbox.x0 <= x0 && x1 <= bbox.x1)
        };
        let mut runs = Vec::new();
        let mut col = 0;
        while col < line.len() {
            let start = col;
            while col < line.len() && is_ink(col) {
                col += 1;
            }
            if col > start {
                let index = match above.iter().find(|(from, to, _)| (*from, *to) == (start, col)) {
                    Some((_, _, index)) => *index,
                    None => {
                        boxes.push(Rect::new(start as f64 * sx, y0, col as f64 * sx, y1));
                        boxes.len() - 1
                    }
                };
                boxes[index].y1 = y1;
                runs.push((start, col, index));
            }
            col += 1;
        }
        above = runs;
    }
    boxes
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn ink_keeps_what_sticks_out_of_known_boxes() {
        // 8×4 格，每格 10 点；第 1、2 行中间一段黑，第 3 行有一格在已知的框里
        let mut data = vec![255u8; 8 * 4 * 3];
        for (row, col) in [(1, 2), (1, 3), (2, 2), (2, 3), (3, 6)] {
            data[(row * 8 + col) * 3..][..3].fill(0);
        }
        let picture = Image { width: 8, height: 4, channels: 3, data };
        let found = ink_boxes(&picture, 80.0, 40.0, &[Rect::new(60.0, 30.0, 70.0, 40.0)]);
        assert_eq!(found, [Rect::new(20.0, 10.0, 40.0, 30.0)]);
        let cut = ink_boxes(&picture, 80.0, 40.0, &[Rect::new(25.0, 0.0, 80.0, 40.0)]);
        assert_eq!(cut, [Rect::new(20.0, 10.0, 30.0, 30.0)], "跨在边上的格子留着");
    }
}
