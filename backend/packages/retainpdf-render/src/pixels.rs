//! 看页面画出来的样子：底色是什么、哪里有墨迹。

use retainpdf_image::Image;
use retainpdf_pdf::{Document, Picturing, Ref, Result};
use retainpdf_py::round;

use crate::rect::Rect;
use crate::picturing;

const SCALE: f64 = 2.0;
/// 和底色任一通道差过这么多算墨迹。
const INK: u8 = 80;
/// 任一通道差过这么多算变了；变了的不到这个比例算没变。
const CHANGED: u8 = 40;
const CHANGED_SHARE: f64 = 0.01;

pub type Rgb = [u8; 3];

/// 整页画一次（2 倍）。
pub struct Pixels(Image);

/// 出现最多的颜色（每个通道分 16 档），一样多的取先出现的；回这一档的平均。
fn commonest(colors: impl Iterator<Item = Rgb>) -> Option<([u8; 3], Rgb)> {
    let mut bins: Vec<(usize, [u64; 3], usize)> = vec![(0, [0; 3], 0); 4096];
    for (order, color) in colors.enumerate() {
        let [r, g, b] = color.map(|part| usize::from(part >> 4));
        let bin = &mut bins[r << 8 | g << 4 | b];
        if bin.0 == 0 {
            bin.2 = order;
        }
        bin.0 += 1;
        bin.1.iter_mut().zip(color).for_each(|(sum, part)| *sum += u64::from(part));
    }
    let (key, bin) = bins.iter().enumerate().filter(|(_, bin)| bin.0 > 0).max_by_key(|(_, bin)| (bin.0, std::cmp::Reverse(bin.2)))?;
    let mean = bin.1.map(|sum| round(sum as f64 / bin.0 as f64, 0) as u8);
    Some(([key >> 8, key >> 4 & 15, key & 15].map(|part| part as u8), mean))
}

fn is_ink(color: Rgb, background: Rgb) -> bool {
    color.iter().zip(background).any(|(a, b)| a.abs_diff(b) > INK)
}

impl Pixels {
    pub fn of(document: &Document, page: Ref) -> Result<Self> {
        document.picture(page, &Picturing { scale: SCALE, ..picturing() }).map(Self)
    }

    fn at(&self, x: usize, y: usize) -> Rgb {
        let at = (y * self.0.width + x) * 3;
        [self.0.data[at], self.0.data[at + 1], self.0.data[at + 2]]
    }

    /// 这一块的每个像素；太小的没有。
    fn inside(&self, rect: &Rect) -> Option<impl Iterator<Item = Rgb> + Clone + '_> {
        let (width, height) = (self.0.width as f64, self.0.height as f64);
        let shown = [rect.x0.max(0.0) * SCALE, rect.y0.max(0.0) * SCALE, (rect.x1 * SCALE).min(width), (rect.y1 * SCALE).min(height)];
        if shown[2] - shown[0] < 0.5 * SCALE || shown[3] - shown[1] < 0.5 * SCALE {
            return None;
        }
        let low = |side: f64| (side + 1e-3).floor() as usize;
        let high = |side: f64| (side - 1e-3).ceil() as usize;
        let (columns, rows) = (low(shown[0])..high(shown[2]), low(shown[1])..high(shown[3]));
        Some(rows.flat_map(move |y| columns.clone().map(move |x| self.at(x, y))))
    }

    /// 墨迹占多少。`background` 没给就用这一块最多的颜色。
    pub fn ink_ratio(&self, rect: &Rect, background: Option<Rgb>) -> f64 {
        let Some(colors) = self.inside(rect) else { return 0.0 };
        let Some(background) = background.or_else(|| commonest(colors.clone()).map(|(_, mean)| mean)) else { return 0.0 };
        let (ink, all) = colors.fold((0, 0), |(ink, all), color| (ink + usize::from(is_ink(color, background)), all + 1));
        ink as f64 / all.max(1) as f64
    }

    /// 这一块里最多的颜色，0–1：底色就是字和线以外最多的那种。
    pub fn fill(&self, rect: &Rect) -> [f64; 3] {
        let found = self.inside(rect).and_then(commonest);
        found.map_or([1.0; 3], |(_, mean)| mean.map(|part| round(f64::from(part) / 255.0, 3)))
    }

    /// 两张图在这一块看着不一样。
    pub fn differs(&self, other: &Self, rect: &Rect) -> bool {
        let (Some(before), Some(after)) = (self.inside(rect), other.inside(rect)) else { return false };
        let is_changed = |(a, b): (Rgb, Rgb)| a.iter().zip(b).any(|(a, b)| a.abs_diff(b) > CHANGED);
        let (changed, all) = before.zip(after).fold((0, 0), |(changed, all), pair| (changed + usize::from(is_changed(pair)), all + 1));
        changed as f64 > (all as f64 * CHANGED_SHARE).max(2.0)
    }

    /// 从 `start` 起往四边长，直到连着的墨迹到头（左右可以跳过不超过 `gap` 的空），不超出 `limit`。
    pub fn grow_to_ink(&self, start: &Rect, limit: &Rect, gap: f64) -> Rect {
        let near = |value: f64, size: usize| round(value * SCALE, 0).clamp(0.0, size.saturating_sub(1) as f64) as usize;
        let of = |rect: &Rect| [near(rect.x0, self.0.width), near(rect.y0, self.0.height), near(rect.x1, self.0.width), near(rect.y1, self.0.height)];
        let [left, top, right, bottom] = of(limit);
        let [mut x0, mut y0, mut x1, mut y1] = of(start);
        let sampled = (top..=bottom).step_by(2).flat_map(|y| (left..=right).step_by(2).map(move |x| self.at(x, y)));
        let background = commonest(sampled).map_or([255; 3], |(bin, _)| bin.map(|part| part * 16 + 8));
        let gap = ((gap * SCALE) as usize).max(1);

        let has_column = |x: usize| (y0..=y1).any(|y| is_ink(self.at(x, y), background));
        let reach = |steps: &mut dyn Iterator<Item = usize>, edge: usize| {
            let (mut reach, mut empty) = (edge, 0);
            for x in steps {
                if has_column(x) {
                    (reach, empty) = (x, 0);
                } else {
                    empty += 1;
                    if empty > gap {
                        break;
                    }
                }
            }
            reach
        };
        let (new_x1, new_x0) = (reach(&mut (x1 + 1..=right), x1), reach(&mut (left..x0).rev(), x0));
        (x0, x1) = (new_x0, new_x1);
        let has_row = |y: &usize| (x0..=x1).any(|x| is_ink(self.at(x, *y), background));
        y1 = (y1 + 1..=bottom).take_while(has_row).last().unwrap_or(y1);
        y0 = (top..y0).rev().take_while(has_row).last().unwrap_or(y0);
        // 盖住字边的半个像素
        let pad = 0.5;
        Rect::new(
            limit.x0.max(x0 as f64 / SCALE - pad),
            limit.y0.max(y0 as f64 / SCALE - pad),
            limit.x1.min((x1 + 1) as f64 / SCALE + pad),
            limit.y1.min((y1 + 1) as f64 / SCALE + pad),
        )
    }
}
