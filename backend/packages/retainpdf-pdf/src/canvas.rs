//! 画布：预乘的 RGBA，和把颜色、图层盖上去的办法。

use retainpdf_image::resize::{resize, Filter};
use retainpdf_image::Image;

use retainpdf_font::{apply, Matrix};

use crate::color::Rgb;
use crate::picture::Picture;
use crate::raster::{scale, Area, Mask};

#[derive(Debug, Clone)]
pub(crate) struct Canvas {
    pub area: Area,
    /// 每像素 4 字节，颜色已经乘过不透明度。
    pub data: Vec<u8>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Default)]
pub(crate) enum Blend {
    #[default]
    Normal,
    Multiply,
    Screen,
    Overlay,
    Darken,
    Lighten,
    ColorDodge,
    ColorBurn,
    HardLight,
    SoftLight,
    Difference,
    Exclusion,
    Hue,
    Saturation,
    Color,
    Luminosity,
}

impl Blend {
    pub fn from_name(name: &[u8]) -> Option<Self> {
        Some(match name {
            b"Normal" | b"Compatible" => Self::Normal,
            b"Multiply" => Self::Multiply,
            b"Screen" => Self::Screen,
            b"Overlay" => Self::Overlay,
            b"Darken" => Self::Darken,
            b"Lighten" => Self::Lighten,
            b"ColorDodge" => Self::ColorDodge,
            b"ColorBurn" => Self::ColorBurn,
            b"HardLight" => Self::HardLight,
            b"SoftLight" => Self::SoftLight,
            b"Difference" => Self::Difference,
            b"Exclusion" => Self::Exclusion,
            b"Hue" => Self::Hue,
            b"Saturation" => Self::Saturation,
            b"Color" => Self::Color,
            b"Luminosity" => Self::Luminosity,
            _ => return None,
        })
    }

    /// 规范里的 B(底, 面)，都是没乘不透明度的 0..=1。
    fn mix(self, under: [f32; 3], over: [f32; 3]) -> [f32; 3] {
        let each = |f: fn(f32, f32) -> f32| std::array::from_fn(|i| f(under[i], over[i]));
        fn hard(b: f32, s: f32) -> f32 {
            if s <= 0.5 { b * 2.0 * s } else { b + (2.0 * s - 1.0) - b * (2.0 * s - 1.0) }
        }
        match self {
            Self::Normal => over,
            Self::Multiply => each(|b, s| b * s),
            Self::Screen => each(|b, s| b + s - b * s),
            Self::Overlay => each(|b, s| hard(s, b)),
            Self::Darken => each(f32::min),
            Self::Lighten => each(f32::max),
            Self::ColorDodge => each(|b, s| if b == 0.0 { 0.0 } else if b >= 1.0 - s { 1.0 } else { b / (1.0 - s) }),
            Self::ColorBurn => each(|b, s| if b >= 1.0 { 1.0 } else if 1.0 - b >= s { 0.0 } else { 1.0 - (1.0 - b) / s }),
            Self::HardLight => each(hard),
            Self::SoftLight => each(|b, s| {
                if s <= 0.5 {
                    return b - (1.0 - 2.0 * s) * b * (1.0 - b);
                }
                let d = if b <= 0.25 { ((16.0 * b - 12.0) * b + 4.0) * b } else { b.sqrt() };
                b + (2.0 * s - 1.0) * (d - b)
            }),
            Self::Difference => each(|b, s| (b - s).abs()),
            Self::Exclusion => each(|b, s| b + s - 2.0 * b * s),
            Self::Hue => with_light(with_saturation(over, saturation(under)), light(under)),
            Self::Saturation => with_light(with_saturation(under, saturation(over)), light(under)),
            Self::Color => with_light(over, light(under)),
            Self::Luminosity => with_light(under, light(over)),
        }
    }
}

fn light(c: [f32; 3]) -> f32 {
    0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]
}

fn range(c: [f32; 3]) -> (f32, f32) {
    (c[0].min(c[1]).min(c[2]), c[0].max(c[1]).max(c[2]))
}

fn saturation(c: [f32; 3]) -> f32 {
    let (low, high) = range(c);
    high - low
}

fn with_light(c: [f32; 3], target: f32) -> [f32; 3] {
    let shift = target - light(c);
    let c = c.map(|v| v + shift);
    let (low, high) = range(c);
    c.map(|v| {
        if low < 0.0 {
            target + (v - target) * target / (target - low)
        } else if high > 1.0 {
            target + (v - target) * (1.0 - target) / (high - target)
        } else {
            v
        }
    })
}

fn with_saturation(c: [f32; 3], target: f32) -> [f32; 3] {
    let (low, high) = range(c);
    if high > low { c.map(|v| (v - low) * target / (high - low)) } else { [0.0; 3] }
}

/// 怎么盖上去。
#[derive(Clone, Copy, Default)]
pub(crate) struct Style<'a> {
    pub opacity: f64,
    pub blend: Blend,
    /// 裁剪范围，和图形状态里的软遮罩。
    pub clips: [Option<&'a Mask>; 2],
}

impl Canvas {
    pub fn new(area: Area) -> Self {
        Self { area, data: vec![0; area.width() * area.height() * 4] }
    }

    fn row(&mut self, y: i32, x0: i32, x1: i32) -> &mut [u8] {
        let start = (y - self.area.y0) as usize * self.area.width();
        let (from, to) = (start + (x0 - self.area.x0) as usize, start + (x1 - self.area.x0) as usize);
        &mut self.data[from * 4..to * 4]
    }

    /// 一种颜色，按覆盖率盖上去。
    pub fn paint(&mut self, mask: &Mask, color: Rgb, style: &Style<'_>) {
        self.cover(mask, style, |_, _| [color[0], color[1], color[2], 255]);
    }

    /// 另一张画布盖上来。
    pub fn compose(&mut self, layer: &Canvas, mask: Option<&Mask>, style: &Style<'_>) {
        let whole = Mask::full(layer.area);
        let mask = match mask {
            Some(mask) => mask.intersect(&whole),
            None => whole,
        };
        let width = layer.area.width();
        self.cover(&mask, style, |x, y| {
            let at = ((y - layer.area.y0) as usize * width + (x - layer.area.x0) as usize) * 4;
            [layer.data[at], layer.data[at + 1], layer.data[at + 2], layer.data[at + 3]]
        });
    }

    /// `source` 给的是预乘过的颜色。
    fn cover(&mut self, mask: &Mask, style: &Style<'_>, source: impl Fn(i32, i32) -> [u8; 4]) {
        let mut area = mask.area.intersect(&self.area);
        for clip in style.clips.into_iter().flatten() {
            area = area.intersect(&clip.area);
        }
        let opacity = (style.opacity.clamp(0.0, 1.0) * 255.0 + 0.5) as u8;
        if area.is_empty() || opacity == 0 {
            return;
        }
        let mut parts = vec![0u8; area.width()];
        for y in area.y0..area.y1 {
            // 先把这一行各处盖多少算好
            parts.fill(opacity);
            for mask in [Some(mask), style.clips[0], style.clips[1]].into_iter().flatten() {
                if let Some(row) = mask.row(y, area.x0, area.x1) {
                    parts.iter_mut().zip(row).for_each(|(part, cover)| *part = scale(*part, *cover));
                }
            }
            let out = self.row(y, area.x0, area.x1);
            for (i, (under, part)) in out.chunks_exact_mut(4).zip(&parts).enumerate() {
                if *part == 0 {
                    continue;
                }
                let over = source(area.x0 + i as i32, y).map(|value| scale(value, *part));
                if over[3] == 255 && style.blend == Blend::Normal {
                    under.copy_from_slice(&over);
                } else if style.blend != Blend::Normal && over[3] > 0 {
                    blend(under, over, style.blend);
                } else if over[3] > 0 {
                    let rest = 255 - over[3];
                    for (under, over) in under.iter_mut().zip(over) {
                        *under = over.saturating_add(scale(*under, rest));
                    }
                }
            }
        }
    }

    /// 把另一张画布挪开整数个像素叠上来。
    pub fn stamp(&mut self, tile: &Canvas, dx: i32, dy: i32) {
        let shift = |side: i32, by: i32| side.saturating_add(by);
        let old = tile.area;
        let moved = Area { x0: shift(old.x0, dx), y0: shift(old.y0, dy), x1: shift(old.x1, dx), y1: shift(old.y1, dy) };
        let area = moved.intersect(&self.area);
        if area.is_empty() {
            return;
        }
        for y in area.y0..area.y1 {
            let start = ((y - moved.y0) as usize * moved.width() + (area.x0 - moved.x0) as usize) * 4;
            let source = &tile.data[start..start + area.width() * 4];
            for (under, over) in self.row(y, area.x0, area.x1).chunks_exact_mut(4).zip(source.chunks_exact(4)) {
                for (under, over_part) in under.iter_mut().zip(over) {
                    *under = over_part.saturating_add(scale(*under, 255 - over[3]));
                }
            }
        }
    }

    /// 预乘的 RGBA 压到白底上，只留 RGB。
    pub fn into_rgb(self) -> Vec<u8> {
        self.data.chunks_exact(4).flat_map(|p| [0, 1, 2].map(|i| p[i].saturating_add(255 - p[3]))).collect()
    }

    /// 画一张图。`matrix` 把单位正方形（y 向上）放到画布上；`color` 是印版的颜色。
    pub fn picture(&mut self, picture: &Picture, matrix: &Matrix, color: Rgb, style: &Style<'_>) {
        if let Some((layer, mask)) = place(picture, matrix, color, &self.area) {
            self.compose(&layer, mask.as_ref(), style);
        }
    }
}

fn blend(under: &mut [u8], over: [u8; 4], mode: Blend) {
    let part = |value: u8| f32::from(value) / 255.0;
    let (under_alpha, over_alpha) = (part(under[3]), part(over[3]));
    let plain = |value: u8, alpha: f32| if alpha > 0.0 { (part(value) / alpha).min(1.0) } else { 0.0 };
    let under_color = [0, 1, 2].map(|i| plain(under[i], under_alpha));
    let over_color = [0, 1, 2].map(|i| plain(over[i], over_alpha));
    let mixed = mode.mix(under_color, over_color);
    for i in 0..3 {
        let value = part(under[i]) * (1.0 - over_alpha) + over_alpha * ((1.0 - under_alpha) * over_color[i] + under_alpha * mixed[i]);
        under[i] = (value.clamp(0.0, 1.0) * 255.0 + 0.5) as u8;
    }
    under[3] = ((under_alpha + over_alpha - under_alpha * over_alpha) * 255.0 + 0.5) as u8;
}

/// 一张图最多先放大到这么大一边。
const MAX_PLACED: f64 = 20_000.0;

/// 把图摆成一层，和它的边（斜着放的才有）。
fn place(picture: &Picture, matrix: &Matrix, color: Rgb, limit: &Area) -> Option<(Canvas, Option<Mask>)> {
    let corners = [(0.0, 0.0), (1.0, 0.0), (1.0, 1.0), (0.0, 1.0)].map(|(x, y)| apply(matrix, x, y));
    let low = |pick: fn(&(f64, f64)) -> f64| corners.iter().map(pick).fold(f64::INFINITY, f64::min);
    let high = |pick: fn(&(f64, f64)) -> f64| corners.iter().map(pick).fold(f64::NEG_INFINITY, f64::max);
    let bounds = [low(|p| p.0), low(|p| p.1), high(|p| p.0), high(|p| p.1)];
    if bounds.iter().any(|value| !value.is_finite()) {
        return None;
    }
    // 差一点点就在整像素上的，不多占一格
    let area = Area::new(bounds[0] + 1e-3, bounds[1] + 1e-3, bounds[2] - 1e-3, bounds[3] - 1e-3);
    let area = Area { x1: area.x1.max(area.x0 + 1), y1: area.y1.max(area.y0 + 1), ..area };
    let visible = area.intersect(limit);
    if visible.is_empty() {
        return None;
    }
    let straight = matrix[1].abs() < 1e-3 && matrix[2].abs() < 1e-3;
    let turned = matrix[0].abs() < 1e-3 && matrix[3].abs() < 1e-3;
    // 画布上的一格 → 单位正方形（图片的第一行在 y = 1）
    let unit: Matrix = if straight {
        let (w, h) = (area.width() as f64, area.height() as f64);
        let (a, e) = if matrix[0] >= 0.0 { (1.0 / w, -f64::from(area.x0) / w) } else { (-1.0 / w, f64::from(area.x1) / w) };
        let (d, f) = if matrix[3] < 0.0 { (1.0 / h, -f64::from(area.y0) / h) } else { (-1.0 / h, f64::from(area.y1) / h) };
        [a, 0.0, 0.0, d, e, f]
    } else if turned {
        let (w, h) = (area.width() as f64, area.height() as f64);
        // x 由画布的 y 决定，反过来也是
        let (b, e) = if matrix[1] >= 0.0 { (1.0 / h, -f64::from(area.y0) / h) } else { (-1.0 / h, f64::from(area.y1) / h) };
        let (c, f) = if matrix[2] < 0.0 { (1.0 / w, -f64::from(area.x0) / w) } else { (-1.0 / w, f64::from(area.x1) / w) };
        [0.0, c, b, 0.0, e, f]
    } else {
        let inverse = invert(matrix)?;
        [inverse[0], -inverse[1], inverse[2], -inverse[3], inverse[4], 1.0 - inverse[5]]
    };
    // 图片横竖各占多少像素：先缩到这么大，再逐点取
    let target = (matrix[0].hypot(matrix[1]).ceil().clamp(1.0, MAX_PLACED), matrix[2].hypot(matrix[3]).ceil().clamp(1.0, MAX_PLACED));
    let shrink = |image: &Image| -> Option<Image> {
        let side = |size: usize, target: f64| if (size as f64) > target { target as usize } else { size };
        let (width, height) = (side(image.width, target.0), side(image.height, target.1));
        if (width, height) == (image.width, image.height) { None } else { resize(image, width, height, Filter::Box).ok() }
    };
    let (small_color, small_alpha) = (picture.color.as_ref().and_then(shrink), picture.alpha.as_ref().and_then(shrink));
    let color_image = small_color.as_ref().or(picture.color.as_ref());
    let alpha_image = small_alpha.as_ref().or(picture.alpha.as_ref());
    // 放大不到两倍的平滑过渡，再大就照原样一格一格的，除非文件要求平滑
    let smooth = |image: Option<&Image>| {
        image.is_some_and(|image| picture.smooth || target.0 < 2.0 * image.width as f64 && target.1 < 2.0 * image.height as f64)
    };
    let (smooth_color, smooth_alpha) = (smooth(picture.color.as_ref()), smooth(picture.alpha.as_ref()));
    let mut layer = Canvas::new(visible);
    let width = visible.width();
    for (i, out) in layer.data.chunks_exact_mut(4).enumerate() {
        let (x, y) = (visible.x0 + (i % width) as i32, visible.y0 + (i / width) as i32);
        let (u, v) = apply(&unit, f64::from(x) + 0.5, f64::from(y) + 0.5);
        let rgb = color_image.map_or(color, |image| pick::<3>(image, u, v, smooth_color));
        let alpha = alpha_image.map_or(255, |image| pick::<1>(image, u, v, smooth_alpha)[0]);
        out.copy_from_slice(&[scale(rgb[0], alpha), scale(rgb[1], alpha), scale(rgb[2], alpha), alpha]);
    }
    let mask = (!straight && !turned).then(|| {
        let outline = crate::raster::Line { points: corners.to_vec(), closed: true };
        crate::raster::fill(&[outline], false, &visible)
    });
    Some((layer, mask))
}

/// `u`、`v` 是 0..=1，左上角是原点。`smooth` 是在相邻像素之间过渡，不然取落在的那一个。
fn pick<const N: usize>(image: &Image, u: f64, v: f64, smooth: bool) -> [u8; N] {
    if !smooth {
        let locate = |t: f64, size: usize| ((t * size as f64).max(0.0) as usize).min(size - 1);
        let start = (locate(v, image.height) * image.width + locate(u, image.width)) * image.channels;
        return std::array::from_fn(|channel| image.data[start + channel.min(image.channels - 1)]);
    }
    let locate = |t: f64, size: usize| {
        let at = (t * size as f64 - 0.5).clamp(0.0, (size - 1) as f64);
        let low = at as usize;
        (low, (low + 1).min(size - 1), ((at - low as f64) * 256.0) as u32)
    };
    let (x0, x1, right) = locate(u, image.width);
    let (y0, y1, down) = locate(v, image.height);
    let at = |x: usize, y: usize, channel: usize| u32::from(image.data[(y * image.width + x) * image.channels + channel]);
    std::array::from_fn(|channel| {
        let channel = channel.min(image.channels - 1);
        let top = at(x0, y0, channel) * (256 - right) + at(x1, y0, channel) * right;
        let bottom = at(x0, y1, channel) * (256 - right) + at(x1, y1, channel) * right;
        ((top * (256 - down) + bottom * down + (1 << 15)) >> 16) as u8
    })
}

pub(crate) fn invert(m: &Matrix) -> Option<Matrix> {
    let det = m[0] * m[3] - m[1] * m[2];
    if det == 0.0 || !det.is_finite() {
        return None;
    }
    let (a, b, c, d) = (m[3] / det, -m[1] / det, -m[2] / det, m[0] / det);
    Some([a, b, c, d, -(m[4] * a + m[5] * c), -(m[4] * b + m[5] * d)])
}
