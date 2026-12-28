//! 译文块的底色和字色：底色从原页的像素里取，字色先看原文的字是什么颜色，标题再看像素。

use std::collections::HashMap;

use retainpdf_image::Image;
use retainpdf_pdf::{Document, Picturing, Ref, Result};

use crate::analysis::page_rect;
use crate::rect::Rect;
use crate::picturing;

/// 0 到 1 的红绿蓝。
pub type Color = [f64; 3];

pub const WHITE: Color = [1.0; 3];
pub const BLACK: Color = [0.0; 3];

/// 往框外看多远。
const MARGIN: f64 = 6.0;
/// 像素少于这个数看不出什么。
const MIN_PIXELS: usize = 24;
/// 一块最多看这么多像素，多了隔着取。
const MAX_PIXELS: usize = 4096;
/// 亮处（九成）和暗处（一成）差得比这多，就是花的，不是一块底色。
const MAX_SPREAD: i32 = 72;
/// 框里同一种颜色占到这么多，就是色块。
const DOMINANT_SHARE: f64 = 0.35;
/// 比这亮的算白。
const NONWHITE: f64 = 0.98;
/// 标题的字色：画成几倍大来看，和底色至少差多少。
const TITLE_SCALE: f64 = 3.0;
const TITLE_DISTANCE: i32 = 36;
/// 原文的字和底色至少差多少才算数。
const GLYPH_DISTANCE: i32 = 24;
/// 底色暗到这个程度，字用白的。
const DARK: f64 = 0.42;

/// 要取颜色的一块。
#[derive(Debug, Clone)]
pub struct Sample {
    /// 盖住原文的框。
    pub bbox: Rect,
    /// 底色按像素取；不取就是白的。
    pub background: bool,
    /// 文档的大标题：底色、字色都取。
    pub title: bool,
}

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Colors {
    pub background: Color,
    pub text: Color,
}

/// 按 `samples` 的顺序给出每块的颜色。
pub fn sample_colors(document: &Document, page: Ref, samples: &[Sample]) -> Result<Vec<Colors>> {
    let wanted = |sample: &Sample| sample.background || sample.title;
    if !samples.iter().any(wanted) {
        return Ok(vec![Colors { background: WHITE, text: BLACK }; samples.len()]);
    }
    let whole = page_rect(document, page);
    let pixels = Pixels { image: document.picture(page, &picturing())?, page: whole };
    let glyphs: Vec<(Rect, Pixel)> = document.glyph_colors(page)?.into_iter().map(|([x0, y0, x1, y1], color)| (Rect::new(x0, y0, x1, y1), color)).collect();
    let one = |sample: &Sample| -> Result<Colors> {
        if !wanted(sample) {
            return Ok(Colors { background: WHITE, text: BLACK });
        }
        let background = pixels.fill(&sample.bbox);
        let mut text = source_color(&glyphs, &sample.bbox, background);
        if text.is_none() && sample.title {
            text = title_color(document, page, &sample.bbox.intersect(&whole), background)?;
        }
        Ok(Colors { background, text: text.unwrap_or_else(|| readable_on(background)) })
    };
    samples.iter().map(one).collect()
}

/// 在这个底色上看得清的字色。
fn readable_on([red, green, blue]: Color) -> Color {
    if 0.299 * red + 0.587 * green + 0.114 * blue <= DARK { WHITE } else { BLACK }
}

type Pixel = [u8; 3];

fn distance(a: Pixel, b: Pixel) -> i32 {
    a.iter().zip(b).map(|(a, b)| (i32::from(*a) - i32::from(b)).pow(2)).sum()
}

fn to_pixel(color: Color) -> Pixel {
    color.map(|part| (part * 255.0).round_ties_even().clamp(0.0, 255.0) as u8)
}

/// 整页一点画一个像素。
struct Pixels {
    image: Image,
    page: Rect,
}

impl Pixels {
    /// 框里的像素，`except` 里的不要。
    fn within(&self, bbox: &Rect, except: Option<&Rect>) -> Vec<Pixel> {
        let bounds = |bbox: &Rect| {
            let bbox = bbox.intersect(&self.page);
            let column = |x: f64| (x.max(0.0) as usize).min(self.image.width);
            let row = |y: f64| (y.max(0.0) as usize).min(self.image.height);
            // 只沾到千分之一格的不算
            [column(bbox.x0 + 1e-3), row(bbox.y0 + 1e-3), column((bbox.x1 - 1e-3).ceil()), row((bbox.y1 - 1e-3).ceil())]
        };
        let [x0, y0, x1, y1] = bounds(bbox);
        if x0 >= x1 || y0 >= y1 {
            return Vec::new();
        }
        let hole = except.map_or([0; 4], bounds);
        let step = (((x1 - x0) * (y1 - y0)) as f64 / MAX_PIXELS as f64).sqrt().max(1.0) as usize;
        let mut out = Vec::new();
        for y in (y0..y1).step_by(step) {
            for x in (x0..x1).step_by(step) {
                if !(hole[1]..hole[3]).contains(&y) || !(hole[0]..hole[2]).contains(&x) {
                    let at = (y * self.image.width + x) * self.image.channels;
                    out.push([self.image.data[at], self.image.data[at + 1], self.image.data[at + 2]]);
                }
            }
        }
        out
    }

    fn fill(&self, bbox: &Rect) -> Color {
        if let Some(fill) = panel(&self.within(bbox, None)) {
            return fill;
        }
        let around = bbox.pad(MARGIN, MARGIN).intersect(&self.page);
        if around.width() > 1.0 && around.height() > 1.0 {
            let ring = self.within(&around, Some(bbox));
            if ring.len() >= MIN_PIXELS {
                return if spread(&ring) > MAX_SPREAD { paper(&ring) } else { median(&ring) };
            }
        }
        self.beside(bbox).unwrap_or(WHITE)
    }

    /// 紧贴着的四块里最干净的一块。
    fn beside(&self, bbox: &Rect) -> Option<Color> {
        let margin = (bbox.width().min(bbox.height()) * 0.35).clamp(4.0, 18.0).max(MARGIN);
        let Rect { x0, y0, x1, y1 } = *bbox;
        let around = [Rect::new(x0 - margin, y0, x0, y1), Rect::new(x1, y0, x1 + margin, y1), Rect::new(x0, y0 - margin, x1, y0), Rect::new(x0, y1, x1, y1 + margin)];
        let mut best: Option<(i32, f64, Color)> = None;
        for patch in around.iter().map(|patch| patch.intersect(&self.page)).filter(|patch| patch.width() > 1.0 && patch.height() > 1.0) {
            let pixels = self.within(&patch, None);
            if pixels.len() < MIN_PIXELS || has_text(&pixels) {
                continue;
            }
            let score = (spread(&pixels), -patch.area());
            if score.0 <= MAX_SPREAD && best.is_none_or(|(spread, area, _)| score < (spread, area)) {
                best = Some((score.0, score.1, paper(&pixels)));
            }
        }
        best.map(|(_, _, color)| color)
    }
}

fn brightness(pixel: &Pixel) -> i32 {
    pixel.iter().map(|part| i32::from(*part)).sum::<i32>() / 3
}

/// 排好序的里面从小到大几成处的那个。
fn quantile<T: Copy>(sorted: &[T], share: f64) -> T {
    sorted[((sorted.len() - 1) as f64 * share).round_ties_even() as usize]
}

fn sorted_brightness(pixels: &[Pixel]) -> Vec<i32> {
    let mut all: Vec<i32> = pixels.iter().map(brightness).collect();
    all.sort_unstable();
    all
}

fn spread(pixels: &[Pixel]) -> i32 {
    let all = sorted_brightness(pixels);
    quantile(&all, 0.9) - quantile(&all, 0.1)
}

fn median(pixels: &[Pixel]) -> Color {
    std::array::from_fn(|part| {
        let mut all: Vec<u8> = pixels.iter().map(|pixel| pixel[part]).collect();
        all.sort_unstable();
        f64::from(quantile(&all, 0.5)) / 255.0
    })
}

/// 去掉最暗的两成（多半是字）再取中间的。
fn paper(pixels: &[Pixel]) -> Color {
    let mut all = pixels.to_vec();
    all.sort_by_key(brightness);
    median(&all[all.len() / 5..])
}

/// 白纸上有字。
fn has_text(pixels: &[Pixel]) -> bool {
    let all = sorted_brightness(pixels);
    if quantile(&all, 0.5) < 245 || quantile(&all, 0.9) < 250 {
        return false;
    }
    all.partition_point(|value| *value < 220) as f64 / all.len() as f64 >= 0.015
}

/// 框里有一种不白的颜色占了大头，就是它。
fn panel(pixels: &[Pixel]) -> Option<Color> {
    if pixels.len() < MIN_PIXELS {
        return None;
    }
    let bins = group(pixels.iter().map(|pixel| (*pixel, 1)), 8);
    let (count, key) = bins.iter().map(|(key, bin)| (bin.count, *key)).max_by_key(|(count, key)| (*count, std::cmp::Reverse(bins[key].first)))?;
    if (count as f64) < DOMINANT_SHARE * pixels.len() as f64 {
        return None;
    }
    let same: Vec<Pixel> = pixels.iter().copied().filter(|pixel| pixel.map(|part| part / 8) == key).collect();
    let fill = median(&same);
    // 纯黄、纯红有一个分量是满的，也不是白
    fill.iter().any(|part| *part < NONWHITE).then_some(fill)
}

#[derive(Default)]
struct Bin {
    sum: [u64; 3],
    count: u64,
    /// 第几个出现的；一样多时先出现的算。
    first: usize,
}

/// 相近的颜色归到一起，各带多少份量。
fn group(pixels: impl Iterator<Item = (Pixel, u64)>, size: u8) -> HashMap<Pixel, Bin> {
    let mut bins: HashMap<Pixel, Bin> = HashMap::new();
    for (index, (pixel, weight)) in pixels.enumerate() {
        let bin = bins.entry(pixel.map(|part| part / size)).or_insert_with(|| Bin { first: index, ..Bin::default() });
        bin.count += weight;
        for (sum, part) in bin.sum.iter_mut().zip(pixel) {
            *sum += u64::from(part) * weight;
        }
    }
    bins
}

/// 份量最大的那种颜色的平均。
fn commonest(bins: &HashMap<Pixel, Bin>) -> Option<Color> {
    let bin = bins.values().max_by_key(|bin| (bin.count, std::cmp::Reverse(bin.first)))?;
    Some(bin.sum.map(|sum| sum as f64 / bin.count as f64 / 255.0))
}

/// 框里原文的字是什么颜色。
fn source_color(glyphs: &[(Rect, Pixel)], bbox: &Rect, background: Color) -> Option<Color> {
    let background = to_pixel(background);
    let near = glyphs.iter().filter(|(at, color)| !at.intersect(bbox).is_empty() && distance(*color, background) >= GLYPH_DISTANCE.pow(2));
    commonest(&group(near.map(|(_, color)| (*color, 1)), 16)).map(|color| to_pixel(color).map(|part| f64::from(part) / 255.0))
}

/// 标题没有文字层时，从像素里找字的颜色：和底色不一样、连成一片、大小像字的。
fn title_color(document: &Document, page: Ref, bbox: &Rect, background: Color) -> Result<Option<Color>> {
    if bbox.is_empty() {
        return Ok(None);
    }
    let clip = [bbox.x0, bbox.y0, bbox.x1, bbox.y1];
    let image = document.picture(page, &Picturing { scale: TITLE_SCALE, clip: Some(clip), ..picturing() })?;
    let (width, height) = (image.width, image.height);
    let background = to_pixel(background);
    let pixels: Vec<Pixel> = image.data.chunks_exact(image.channels).map(|pixel| [pixel[0], pixel[1], pixel[2]]).collect();
    let mut open: Vec<bool> = pixels.iter().map(|pixel| distance(*pixel, background) >= TITLE_DISTANCE.pow(2)).collect();
    let sizes = ((pixels.len() as f64 * 0.00025) as usize).max(2)..=((pixels.len() as f64 * 0.45) as usize).max(32);
    let mut kept: Vec<usize> = Vec::new();
    for start in 0..pixels.len() {
        if !std::mem::take(&mut open[start]) {
            continue;
        }
        let from = kept.len();
        kept.push(start);
        let (mut left, mut right, mut top, mut bottom) = (width, 0, height, 0);
        let mut next = from;
        while let Some(&at) = kept.get(next) {
            next += 1;
            let (x, y) = (at % width, at / width);
            (left, right, top, bottom) = (left.min(x), right.max(x), top.min(y), bottom.max(y));
            let around = [(x > 0).then(|| at - 1), (x + 1 < width).then_some(at + 1), (y > 0).then(|| at - width), (y + 1 < height).then_some(at + width)];
            for beside in around.into_iter().flatten() {
                if std::mem::take(&mut open[beside]) {
                    kept.push(beside);
                }
            }
        }
        let (wide, tall) = ((right - left + 1) as f64 / width as f64, (bottom - top + 1) as f64);
        // 横贯整块的是框线、色条
        let frame = wide >= 0.92 && tall >= height as f64 * 0.55 || wide >= 0.86 && tall <= (height as f64 * 0.07).max(3.0);
        if frame || !sizes.contains(&(kept.len() - from)) {
            kept.truncate(from);
        }
    }
    Ok(commonest(&group(kept.into_iter().map(|at| (pixels[at], 1)), 16)))
}
