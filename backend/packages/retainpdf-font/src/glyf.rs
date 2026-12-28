//! TrueType 轮廓（`glyf` / `loca`）。
use crate::outline::{Matrix, Outline, Segment};
use crate::read::{from, i16, slice, u16, u32, u8};

pub(crate) const MORE_COMPONENTS: u16 = 0x20;
pub(crate) const HAVE_INSTRUCTIONS: u16 = 0x100;
/// 组合字形套组合字形最多几层；一个字形最多展开多少个部件、多少个点。
const MAX_DEPTH: usize = 16;
const MAX_COMPONENTS: usize = 4096;
const MAX_POINTS: usize = 1 << 18;

#[derive(Clone, Copy)]
pub(crate) struct Glyf<'a> {
    pub glyf: &'a [u8],
    pub loca: &'a [u8],
    pub long: bool,
}

#[derive(Clone, Copy, Debug, PartialEq)]
pub(crate) struct Point {
    pub x: f64,
    pub y: f64,
    pub on: bool,
    /// 一圈的最后一点。
    pub last: bool,
}

pub(crate) struct Component {
    pub flags: u16,
    pub glyph: u16,
    /// 字形号在数据里的位置（子集改号用）。
    pub at: usize,
    pub args: [i32; 2],
    pub scale: [f64; 4],
}

impl<'a> Glyf<'a> {
    /// 一个字形的原始数据；空字形是空的。
    pub fn data(&self, glyph: usize) -> &'a [u8] {
        let offset = |i: usize| match self.long {
            true => u32(self.loca, i * 4).map(|v| v as usize),
            false => u16(self.loca, i * 2).map(|v| usize::from(v) * 2),
        };
        let Some(start) = offset(glyph) else { return &[] };
        // 最后一项缺了就读到表尾
        let end = offset(glyph + 1).unwrap_or(self.glyf.len()).min(self.glyf.len());
        self.glyf.get(start..end).filter(|d| d.len() >= 10).unwrap_or(&[])
    }

    pub fn outline(&self, glyph: usize) -> Option<Outline> {
        let mut points = Vec::new();
        self.collect(glyph, 0, &mut 0, &mut points)?;
        Some(Outline { segments: segments(&points) })
    }

    /// 左边距看哪个字形的：组合字形可以声明用某个部件的（USE_MY_METRICS）。
    pub fn metrics_owner(&self, mut glyph: usize) -> usize {
        for _ in 0..MAX_DEPTH {
            let data = self.data(glyph);
            let parts = if i16(data, 0) < Some(0) { components(data) } else { None };
            match parts.unwrap_or_default().iter().rev().find(|c| c.flags & 0x200 != 0) {
                Some(part) => glyph = usize::from(part.glyph),
                None => break,
            }
        }
        glyph
    }

    fn collect(&self, glyph: usize, depth: usize, used: &mut usize, out: &mut Vec<Point>) -> Option<()> {
        let data = self.data(glyph);
        let Some(contours) = i16(data, 0) else { return Some(()) };
        if contours >= 0 {
            simple_points(data, contours as usize, out)?;
            return (out.len() <= MAX_POINTS).then_some(());
        }
        let parent = out.len();
        for component in components(data)? {
            *used += 1;
            if depth >= MAX_DEPTH || *used > MAX_COMPONENTS {
                return None;
            }
            let start = out.len();
            self.collect(usize::from(component.glyph), depth + 1, used, out)?;
            let [a, b, c, d] = component.scale;
            let mut m: Matrix = [a, b, c, d, 0.0, 0.0];
            for p in &mut out[start..] {
                (p.x, p.y) = crate::outline::apply(&m, p.x, p.y);
            }
            let [x, y] = component.args;
            let (dx, dy) = if component.flags & 2 != 0 {
                // 只有写明「偏移也缩放」、又没写「不缩放」才缩放（苹果的老写法）
                let scaled = component.flags & 0x1800 == 0x800;
                let (sx, sy) = if scaled { (a.hypot(c), b.hypot(d)) } else { (1.0, 1.0) };
                (f64::from(x) * sx, f64::from(y) * sy)
            } else {
                // 按点对齐：把新部件的点 y 挪到已有的点 x 上
                match (out.get(parent + x as usize), out.get(start + y as usize)) {
                    (Some(to), Some(from)) => (to.x - from.x, to.y - from.y),
                    _ => (0.0, 0.0),
                }
            };
            (m[4], m[5]) = (dx, dy);
            for p in &mut out[start..] {
                (p.x, p.y) = (p.x + m[4], p.y + m[5]);
            }
        }
        Some(())
    }
}

/// 组合字形的部件。
pub(crate) fn components(data: &[u8]) -> Option<Vec<Component>> {
    let mut out = Vec::new();
    let mut at = 10;
    loop {
        let (flags, glyph) = (u16(data, at)?, u16(data, at + 2)?);
        let start = at + 2;
        at += 4;
        let args = match (flags & 1 != 0, flags & 2 != 0) {
            (true, true) => [i32::from(i16(data, at)?), i32::from(i16(data, at + 2)?)],
            (true, false) => [i32::from(u16(data, at)?), i32::from(u16(data, at + 2)?)],
            (false, true) => [i32::from(u8(data, at)? as i8), i32::from(u8(data, at + 1)? as i8)],
            (false, false) => [i32::from(u8(data, at)?), i32::from(u8(data, at + 1)?)],
        };
        at += if flags & 1 != 0 { 4 } else { 2 };
        let fixed = |i: usize| i16(data, at + i * 2).map(|v| f64::from(v) / 16384.0);
        let (scale, size) = match flags {
            f if f & 0x08 != 0 => ([fixed(0)?, 0.0, 0.0, fixed(0)?], 2),
            f if f & 0x40 != 0 => ([fixed(0)?, 0.0, 0.0, fixed(1)?], 4),
            f if f & 0x80 != 0 => ([fixed(0)?, fixed(1)?, fixed(2)?, fixed(3)?], 8),
            _ => ([1.0, 0.0, 0.0, 1.0], 0),
        };
        at += size;
        out.push(Component { flags, glyph, at: start, args, scale });
        if flags & MORE_COMPONENTS == 0 {
            return Some(out);
        }
    }
}

/// 组合字形里部件表结束的位置（后面是指令）。
pub(crate) fn components_end(components: &[Component]) -> usize {
    components.last().map_or(10, |c| {
        let scale = if c.flags & 8 != 0 { 2 } else if c.flags & 0x40 != 0 { 4 } else if c.flags & 0x80 != 0 { 8 } else { 0 };
        c.at + 2 + if c.flags & 1 != 0 { 4 } else { 2 } + scale
    })
}

/// 简单字形的点，接在 `out` 后面。返回指令的位置和全部数据的长度。
pub(crate) fn simple_points(data: &[u8], contours: usize, out: &mut Vec<Point>) -> Option<(std::ops::Range<usize>, usize)> {
    if contours == 0 {
        return Some((10..10, 10));
    }
    let base = out.len();
    let count = usize::from(u16(data, 10 + (contours - 1) * 2)?) + 1;
    let hints = 12 + contours * 2;
    let mut at = hints + usize::from(u16(data, hints - 2)?);
    let hints = hints..at;
    let mut flags = Vec::with_capacity(count);
    while flags.len() < count {
        let flag = u8(data, at)?;
        at += 1;
        let mut repeat = 1;
        if flag & 8 != 0 {
            repeat += usize::from(u8(data, at)?);
            at += 1;
        }
        flags.extend(std::iter::repeat_n(flag, repeat.min(count - flags.len())));
    }
    out.extend(flags.iter().map(|f| Point { x: 0.0, y: 0.0, on: f & 1 != 0, last: false }));
    for (short, same, axis) in [(2, 0x10, 0), (4, 0x20, 1)] {
        let mut value = 0i32;
        for (flag, point) in flags.iter().zip(&mut out[base..]) {
            if flag & short != 0 {
                let delta = i32::from(u8(data, at)?);
                value += if flag & same != 0 { delta } else { -delta };
                at += 1;
            } else if flag & same == 0 {
                value += i32::from(i16(data, at)?);
                at += 2;
            }
            *(if axis == 0 { &mut point.x } else { &mut point.y }) = f64::from(value);
        }
    }
    let mut previous = None;
    for i in 0..contours {
        let end = usize::from(u16(data, 10 + i * 2)?);
        if end >= count || previous.is_some_and(|p| end < p) {
            return None;
        }
        out[base + end].last = true;
        previous = Some(end);
    }
    Some((hints, at))
}

fn segments(points: &[Point]) -> Vec<Segment> {
    let mut out = Vec::with_capacity(points.len() + points.len() / 4);
    for contour in points.split_inclusive(|p| p.last) {
        // 单独一个点是给组合字形对齐用的，画不出东西
        if contour.len() < 2 {
            continue;
        }
        let middle = |a: Point, b: Point| Point { x: (a.x + b.x) / 2.0, y: (a.y + b.y) / 2.0, ..a };
        let first = contour.iter().position(|p| p.on);
        let start = first.map_or(middle(contour[contour.len() - 1], contour[0]), |i| contour[i]);
        out.push(Segment::Move(start.x, start.y));
        let mut control: Option<Point> = None;
        let skip = first.map_or(0, |i| i + 1);
        let rest = contour.iter().cycle().skip(skip).take(contour.len() - usize::from(first.is_some()));
        for &point in rest {
            match (control, point.on) {
                (None, true) => out.push(Segment::Line(point.x, point.y)),
                (None, false) => control = Some(point),
                (Some(c), true) => {
                    out.push(Segment::Quad([c.x, c.y, point.x, point.y]));
                    control = None;
                }
                (Some(c), false) => {
                    let end = middle(c, point);
                    out.push(Segment::Quad([c.x, c.y, end.x, end.y]));
                    control = Some(point);
                }
            }
        }
        if let Some(c) = control {
            out.push(Segment::Quad([c.x, c.y, start.x, start.y]));
        }
        out.push(Segment::Close);
    }
    out
}

/// 数据里是不是真有东西可画（子集判断空字形用）。
pub(crate) fn is_drawn(data: &[u8]) -> bool {
    i16(data, 0).is_some_and(|contours| contours != 0) && !from(data, 10).is_empty() && slice(data, 0, 10).is_some()
}
