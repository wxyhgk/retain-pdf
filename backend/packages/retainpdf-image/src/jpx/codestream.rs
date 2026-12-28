//! 码流（T.800 附录 A、B）：标记、分块、包，以及一个分块从码块到样本的全过程。
use super::blocks::{segment_passes, Tier1};
use super::wavelet::{synthesize, Band, Sample};
use super::{be16, be32};
use crate::{Error, Result, MAX_BYTES};
use std::collections::BTreeMap;

/// 一个分量解出来的样本，已经加回直流偏移，都不小于 0。
#[derive(Clone)]
pub(super) struct Component {
    pub data: Vec<i32>,
    pub width: usize,
    pub height: usize,
    pub precision: u32,
    /// 横竖每隔几个参考点取一个样本。
    pub dx: usize,
    pub dy: usize,
    /// 图在参考网格上的左上角和右下角。
    pub origin: (usize, usize),
    pub end: (usize, usize),
}

impl Component {
    /// 参考网格上的横坐标落在哪一列。
    pub fn column(&self, x: usize) -> usize {
        (x / self.dx).saturating_sub(self.origin.0.div_ceil(self.dx)).min(self.width - 1)
    }

    pub fn row(&self, y: usize) -> usize {
        (y / self.dy).saturating_sub(self.origin.1.div_ceil(self.dy)).min(self.height - 1)
    }
}

/// 一个分量在一个分块里怎么编的。
#[derive(Clone, Default)]
struct Coding {
    levels: usize,
    block_x: u32,
    block_y: u32,
    style: u8,
    reversible: bool,
    /// 各级分辨率的区域大小（2 的几次方）。
    precincts: Vec<(u32, u32)>,
    quant_style: u8,
    guard: u32,
    /// 各子带的指数和尾数。
    steps: Vec<(u32, u32)>,
    /// 感兴趣区域抬高了几位。
    shift: u32,
    /// 编码方式、量化是不是单独指定的：单独指定的不受后来的统一指定影响。
    own_coding: bool,
    own_quant: bool,
}

#[derive(Clone, Default)]
struct Settings {
    order: u8,
    layers: usize,
    transform: bool,
    components: Vec<Coding>,
    changes: Vec<Change>,
}

/// 一段包的次序（POC 标记的一条，或者整个分块的默认次序）。
#[derive(Clone)]
struct Change {
    order: u8,
    layers: usize,
    resolutions: std::ops::Range<usize>,
    components: std::ops::Range<usize>,
}

struct Tile<'a> {
    settings: Settings,
    body: Vec<&'a [u8]>,
}

struct Size {
    end: (usize, usize),
    origin: (usize, usize),
    tile: (usize, usize),
    tile_origin: (usize, usize),
    /// 每个分量：位数、横竖间隔。
    components: Vec<(u32, usize, usize)>,
}

/// 解码；第二个值是数据是否完整。
pub(super) fn decode(data: &[u8]) -> Result<(Vec<Component>, bool)> {
    let mut size: Option<Size> = None;
    let mut settings = Settings::default();
    let mut tiles: BTreeMap<usize, Tile<'_>> = BTreeMap::new();
    // 正在读哪个分块的头，这个分块段到哪里结束。
    let mut current: Option<(usize, usize)> = None;
    let mut complete = true;
    let mut pos = 2;
    loop {
        if data[pos.min(data.len())..].starts_with(&[0xff, 0xd9]) {
            break;
        }
        let Some(head) = data.get(pos..pos + 4) else {
            complete = false;
            break;
        };
        let (code, length) = (be16(head), be16(&head[2..]));
        if code == 0xff93 {
            let Some((index, end)) = current.take() else { return Err(Error::Invalid("JPEG 2000 标记次序")) };
            let end = if end == 0 { data.len() } else { end };
            complete &= end <= data.len();
            let body = data.get(pos + 2..end.min(data.len())).unwrap_or(&[]);
            if let Some(tile) = tiles.get_mut(&index) {
                tile.body.push(body);
            }
            pos = end.max(pos + 2);
            continue;
        }
        let Some(body) = data.get(pos + 4..pos + 2 + length.max(2)) else {
            complete = false;
            break;
        };
        pos += 2 + length.max(2);
        if code == 0xff51 {
            let parsed = Size::parse(body)?;
            settings.components = vec![Coding::default(); parsed.components.len()];
            size = Some(parsed);
            continue;
        }
        let first = size.as_ref().ok_or(Error::Invalid("JPEG 2000 没有尺寸"))?;
        if code == 0xff90 {
            if body.len() < 8 {
                return Err(Error::Truncated);
            }
            let (index, length) = (be16(body), be32(&body[2..]));
            if index >= first.tiles().0 * first.tiles().1 {
                complete = false;
                break;
            }
            tiles.entry(index).or_insert_with(|| {
                let mut settings = settings.clone();
                settings.components.iter_mut().for_each(|c| (c.own_coding, c.own_quant) = (false, false));
                Tile { settings, body: Vec::new() }
            });
            // 长度从 SOT 标记算起；0 是一直到码流结束。
            current = Some((index, if length == 0 { 0 } else { pos - 12 + length }));
            continue;
        }
        let target = match current.and_then(|(index, _)| tiles.get_mut(&index)) {
            Some(tile) => &mut tile.settings,
            None => &mut settings,
        };
        match target.read(code, body) {
            Err(error @ Error::Unsupported(_)) => return Err(error),
            Err(error) if current.is_none() => return Err(error),
            result => complete &= result.is_ok(),
        }
    }
    let size = size.ok_or(Error::Truncated)?;
    complete &= tiles.len() == size.tiles().0 * size.tiles().1;
    let mut out = size.blank()?;
    for (index, tile) in &tiles {
        // 一个分块坏了，其他的照样要。
        match size.decode_tile(*index, tile, &mut out) {
            Ok(whole) => complete &= whole,
            Err(Error::TooLarge) => return Err(Error::TooLarge),
            Err(_) => complete = false,
        }
    }
    Ok((out, complete))
}

impl Size {
    fn parse(body: &[u8]) -> Result<Self> {
        if body.len() < 36 {
            return Err(Error::Truncated);
        }
        let pair = |at: usize| (be32(&body[at..]), be32(&body[at + 4..]));
        let count = be16(&body[34..]);
        let specs = body.get(36..36 + 3 * count).ok_or(Error::Truncated)?;
        let components: Vec<_> = specs
            .chunks_exact(3)
            .map(|c| (u32::from(c[0] & 0x7f) + 1, usize::from(c[1]), usize::from(c[2])))
            .collect();
        let size = Self { end: pair(2), origin: pair(10), tile: pair(18), tile_origin: pair(26), components };
        let valid = size.end.0 > size.origin.0
            && size.end.1 > size.origin.1
            && size.tile.0 > 0
            && size.tile.1 > 0
            && size.tile_origin.0 <= size.origin.0
            && size.tile_origin.1 <= size.origin.1
            && size.tile_origin.0 + size.tile.0 > size.origin.0
            && size.tile_origin.1 + size.tile.1 > size.origin.1
            && !size.components.is_empty()
            && size.components.iter().all(|c| c.1 > 0 && c.2 > 0);
        if !valid {
            return Err(Error::Invalid("JPEG 2000 尺寸"));
        }
        if size.components.len() > 16 || size.components.iter().any(|c| c.0 > 24) {
            return Err(Error::Unsupported("JPEG 2000 分量数或位数"));
        }
        Ok(size)
    }

    /// 横竖各多少个分块。
    fn tiles(&self) -> (usize, usize) {
        ((self.end.0 - self.tile_origin.0).div_ceil(self.tile.0), (self.end.1 - self.tile_origin.1).div_ceil(self.tile.1))
    }

    /// 先铺一张空图，每个分量初值是中间的灰。
    fn blank(&self) -> Result<Vec<Component>> {
        let mut total = 0usize;
        let mut list = Vec::new();
        for &(precision, dx, dy) in &self.components {
            let width = self.end.0.div_ceil(dx) - self.origin.0.div_ceil(dx);
            let height = self.end.1.div_ceil(dy) - self.origin.1.div_ceil(dy);
            if width == 0 || height == 0 {
                return Err(Error::Invalid("JPEG 2000 尺寸"));
            }
            let size = width.checked_mul(height).ok_or(Error::TooLarge)?;
            total = total.saturating_add(size);
            if total > MAX_BYTES / 2 {
                return Err(Error::TooLarge);
            }
            let data = vec![0; size];
            list.push(Component { data, width, height, precision, dx, dy, origin: self.origin, end: self.end });
        }
        Ok(list)
    }

    fn decode_tile(&self, index: usize, tile: &Tile<'_>, out: &mut [Component]) -> Result<bool> {
        let columns = self.tiles().0;
        let corner = |at: usize, origin: usize, step: usize, low: usize, high: usize| {
            ((origin + at * step).max(low), (origin + (at + 1) * step).min(high))
        };
        let (tx0, tx1) = corner(index % columns, self.tile_origin.0, self.tile.0, self.origin.0, self.end.0);
        let (ty0, ty1) = corner(index / columns, self.tile_origin.1, self.tile.1, self.origin.1, self.end.1);
        let settings = &tile.settings;
        let mut parts = Vec::with_capacity(self.components.len());
        let mut work = 0usize;
        for (&(precision, dx, dy), coding) in self.components.iter().zip(&settings.components) {
            if coding.precincts.is_empty() || coding.steps.is_empty() {
                return Err(Error::Invalid("JPEG 2000 缺编码参数"));
            }
            let area = Area { x0: tx0.div_ceil(dx), y0: ty0.div_ceil(dy), x1: tx1.div_ceil(dx), y1: ty1.div_ceil(dy) };
            work = work.saturating_add(area.width().saturating_mul(area.height()));
            if work > MAX_BYTES / 4 {
                return Err(Error::TooLarge);
            }
            parts.push(Part::new(area, coding, precision)?);
        }
        let mut precincts = Vec::new();
        for (c, (part, coding)) in parts.iter().zip(&settings.components).enumerate() {
            let (_, dx, dy) = self.components[c];
            part.precincts(c, coding, (dx, dy), (tx0, ty0), &mut precincts)?;
        }

        let body = tile.body.concat();
        let whole = read_packets(&body, settings, &mut precincts);
        let mut planes: Vec<Plane> = Vec::with_capacity(parts.len());
        let mut scratch = (Tier1::default(), Vec::new());
        for (c, (part, coding)) in parts.iter().zip(&settings.components).enumerate() {
            let own = precincts.iter().filter(|p| p.component == c);
            planes.push(if coding.reversible {
                Plane::Whole(part.samples(coding, own, &body, &mut scratch, |v, _| (v >> 1) as i32, |v| -v))
            } else {
                Plane::Real(part.samples(coding, own, &body, &mut scratch, |v, step| v as f32 * 0.5 * step, |v| -v))
            });
        }
        if settings.transform {
            if let [a, b, c, ..] = &mut planes[..] {
                mix(a, b, c);
            }
        }
        for ((part, plane), (out, &(precision, ..))) in parts.iter().zip(planes).zip(out.iter_mut().zip(&self.components)) {
            // 有符号的也抬到 0 以上，和无符号的一样处理。
            let (width, shift, high) = (part.area.width(), 1 << (precision - 1), (1 << precision) - 1);
            if width == 0 {
                continue;
            }
            let left = part.area.x0 - self.origin.0.div_ceil(out.dx);
            let top = part.area.y0 - self.origin.1.div_ceil(out.dy);
            let rows = out.data.chunks_exact_mut(out.width).skip(top).map(|row| &mut row[left..left + width]);
            match plane {
                Plane::Whole(data) => rows.zip(data.chunks_exact(width)).for_each(|(row, line)| {
                    row.iter_mut().zip(line).for_each(|(o, v)| *o = v.saturating_add(shift).clamp(0, high))
                }),
                Plane::Real(data) => rows.zip(data.chunks_exact(width)).for_each(|(row, line)| {
                    row.iter_mut().zip(line).for_each(|(o, v)| *o = (v.round_ties_even() as i32).saturating_add(shift).clamp(0, high))
                }),
            }
        }
        Ok(whole)
    }
}

/// 一个分块里一个分量的样本。
enum Plane {
    Whole(Vec<i32>),
    Real(Vec<f32>),
}

/// 分量变换反过来（T.800 附录 G）：可逆的一组整数算，不可逆的浮点算。
fn mix(a: &mut Plane, b: &mut Plane, c: &mut Plane) {
    match (a, b, c) {
        (Plane::Whole(a), Plane::Whole(b), Plane::Whole(c)) => {
            for ((a, b), c) in a.iter_mut().zip(b).zip(c) {
                let (y, u, v) = (*a, *b, *c);
                let green = y.wrapping_sub(u.wrapping_add(v) >> 2);
                (*a, *b, *c) = (v.wrapping_add(green), green, u.wrapping_add(green));
            }
        }
        (Plane::Real(a), Plane::Real(b), Plane::Real(c)) => {
            for ((a, b), c) in a.iter_mut().zip(b).zip(c) {
                let (y, u, v) = (*a, *b, *c);
                (*a, *b, *c) = (y + 1.402 * v, y - 0.344_13 * u - 0.714_14 * v, y + 1.772 * u);
            }
        }
        _ => {}
    }
}

impl Settings {
    fn read(&mut self, code: usize, body: &[u8]) -> Result<()> {
        let wide = self.components.len() > 256;
        let number = |at: usize| -> Result<usize> {
            let part = body.get(at..at + 1 + usize::from(wide)).ok_or(Error::Truncated)?;
            Ok(part.iter().fold(0, |v, b| v << 8 | usize::from(*b)))
        };
        let after = 1 + usize::from(wide);
        match code {
            // COD
            0xff52 => {
                let (head, tail) = body.split_at_checked(5).ok_or(Error::Truncated)?;
                (self.order, self.layers, self.transform) = (head[1], be16(&head[2..]), head[4] == 1);
                let coding = Coding::parse(head[0], tail)?;
                self.components.iter_mut().filter(|c| !c.own_coding).for_each(|c| c.adopt(&coding));
            }
            // COC
            0xff53 => {
                let index = number(0)?;
                let (head, tail) = body.get(after..).and_then(<[u8]>::split_first).ok_or(Error::Truncated)?;
                let coding = Coding::parse(*head, tail)?;
                let target = self.components.get_mut(index).ok_or(Error::Invalid("JPEG 2000 分量编号"))?;
                target.adopt(&coding);
                target.own_coding = true;
            }
            // RGN
            0xff5e => {
                let shift = *body.get(after + 1).ok_or(Error::Truncated)?;
                let target = self.components.get_mut(number(0)?).ok_or(Error::Invalid("JPEG 2000 分量编号"))?;
                target.shift = u32::from(shift);
            }
            // QCD
            0xff5c => {
                let quant = parse_quant(body)?;
                self.components.iter_mut().filter(|c| !c.own_quant).for_each(|c| {
                    (c.quant_style, c.guard, c.steps) = quant.clone();
                });
            }
            // QCC
            0xff5d => {
                let target = self.components.get_mut(number(0)?).ok_or(Error::Invalid("JPEG 2000 分量编号"))?;
                (target.quant_style, target.guard, target.steps) = parse_quant(body.get(after..).unwrap_or(&[]))?;
                target.own_quant = true;
            }
            // POC
            0xff5f => {
                for entry in body.chunks_exact(5 + 2 * after) {
                    let index = |at: usize| entry[at..at + after].iter().fold(0, |v, b| v << 8 | usize::from(*b));
                    let mut last = index(4 + after);
                    if last == 0 {
                        last = 1 << (8 * after);
                    }
                    self.changes.push(Change {
                        order: entry[4 + 2 * after],
                        layers: be16(&entry[1 + after..]),
                        resolutions: usize::from(entry[0])..usize::from(entry[3 + after]),
                        components: index(1)..last,
                    });
                }
            }
            0xff60 | 0xff61 => return Err(Error::Unsupported("JPEG 2000 集中存放的包头")),
            _ => {}
        }
        Ok(())
    }
}

/// 量化参数：写法、保护位、各子带的步长。
fn parse_quant(body: &[u8]) -> Result<(u8, u32, Vec<(u32, u32)>)> {
    let (head, tail) = body.split_first().ok_or(Error::Truncated)?;
    let steps: Vec<(u32, u32)> = match head & 31 {
        0 => tail.iter().map(|b| (u32::from(b >> 3), 0)).collect(),
        1 | 2 => tail.chunks_exact(2).map(|p| (u32::from(p[0] >> 3), be16(p) as u32 & 0x7ff)).collect(),
        _ => return Err(Error::Invalid("JPEG 2000 量化方式")),
    };
    if steps.is_empty() {
        return Err(Error::Truncated);
    }
    Ok((head & 31, u32::from(head >> 5), steps))
}

impl Coding {
    fn parse(flags: u8, body: &[u8]) -> Result<Self> {
        let (head, tail) = body.split_at_checked(5).ok_or(Error::Truncated)?;
        let levels = usize::from(head[0]);
        let (block_x, block_y) = (u32::from(head[1] & 15) + 2, u32::from(head[2] & 15) + 2);
        if levels > 32 || block_x > 10 || block_y > 10 || block_x + block_y > 12 || head[4] > 1 {
            return Err(Error::Invalid("JPEG 2000 编码参数"));
        }
        if head[3] & 0x40 != 0 {
            return Err(Error::Unsupported("高吞吐量 JPEG 2000"));
        }
        let precincts = if flags & 1 == 0 {
            vec![(15, 15); levels + 1]
        } else {
            tail.get(..levels + 1).ok_or(Error::Truncated)?.iter().map(|b| (u32::from(b & 15), u32::from(b >> 4))).collect()
        };
        // 最低一级以上的区域至少 2×2，不然子带里分不下。
        if precincts[1..].iter().any(|p| p.0 == 0 || p.1 == 0) {
            return Err(Error::Invalid("JPEG 2000 区域大小"));
        }
        Ok(Self { levels, block_x, block_y, style: head[3], reversible: head[4] == 1, precincts, ..Self::default() })
    }

    fn adopt(&mut self, other: &Coding) {
        let old = std::mem::replace(self, other.clone());
        (self.quant_style, self.guard, self.steps) = (old.quant_style, old.guard, old.steps);
        (self.shift, self.own_coding, self.own_quant) = (old.shift, old.own_coding, old.own_quant);
    }
}

#[derive(Clone, Copy, Default)]
struct Area {
    x0: usize,
    y0: usize,
    x1: usize,
    y1: usize,
}

impl Area {
    fn width(&self) -> usize {
        self.x1.saturating_sub(self.x0)
    }

    fn height(&self) -> usize {
        self.y1.saturating_sub(self.y0)
    }

    fn is_empty(&self) -> bool {
        self.width() == 0 || self.height() == 0
    }

    fn shrink(&self, level: usize) -> Self {
        let f = |v: usize| if level >= 40 { usize::from(v > 0) } else { v.div_ceil(1 << level) };
        Self { x0: f(self.x0), y0: f(self.y0), x1: f(self.x1), y1: f(self.y1) }
    }

    /// 第 `level` 次分解出来的子带；`x`、`y` 是哪个方向取高频。
    fn band(&self, level: usize, x: usize, y: usize) -> Self {
        let f = |v: usize, high: usize| {
            let half = if high == 1 { 1usize << (level - 1) } else { 0 };
            v.saturating_sub(half).div_ceil(1 << level)
        };
        Self { x0: f(self.x0, x), y0: f(self.y0, y), x1: f(self.x1, x), y1: f(self.y1, y) }
    }
}

/// 一个子带在这个分块里的位置和量化。
struct Subband {
    area: Area,
    /// 查上下文用的方向：0 是 LL、LH，1 是 HL，2 是 HH。
    kind: usize,
    planes: u32,
    step: f32,
}

/// 一个分量在一个分块里的部分。
struct Part {
    area: Area,
    /// 各级分辨率的范围，和它带来的子带（最低一级一个 LL，其余 HL、LH、HH）。
    resolutions: Vec<(Area, Vec<Subband>)>,
}

/// 一个码块。
struct Block {
    x: usize,
    y: usize,
    width: usize,
    height: usize,
    seen: bool,
    zero_planes: u32,
    length_bits: u32,
    /// 每段码字：遍数，数据在包体里的若干截。
    segments: Vec<(u32, Vec<(usize, usize)>)>,
}

/// 一个区域在一个子带里的码块。
struct Group {
    band: usize,
    columns: usize,
    blocks: Vec<Block>,
    included: Tree,
    zeros: Tree,
}

struct Precinct {
    component: usize,
    resolution: usize,
    index: usize,
    /// 左上角在参考网格上的位置，按位置排包的次序时用。
    x: usize,
    y: usize,
    groups: Vec<Group>,
    /// 已经读了几层。
    layers: usize,
}

/// 一个分块里的区域和码块总数上限。
const MAX_PIECES: usize = 1 << 22;

impl Part {
    fn new(area: Area, coding: &Coding, precision: u32) -> Result<Self> {
        let mut resolutions = Vec::with_capacity(coding.levels + 1);
        for r in 0..=coding.levels {
            let level = if r == 0 { coding.levels } else { coding.levels - r + 1 };
            // 太深的分解级早就没有样本了。
            let kinds: &[(usize, usize)] = if r == 0 { &[(0, 0)] } else { &[(1, 0), (0, 1), (1, 1)] };
            let mut bands = Vec::with_capacity(kinds.len());
            for (i, &(x, y)) in kinds.iter().enumerate() {
                let index = if r == 0 { 0 } else { 3 * (r - 1) + 1 + i };
                let (exponent, mantissa) = if coding.quant_style == 1 {
                    let (exponent, mantissa) = coding.steps[0];
                    ((exponent + level as u32).saturating_sub(coding.levels as u32), mantissa)
                } else {
                    *coding.steps.get(index).ok_or(Error::Invalid("JPEG 2000 量化步长"))?
                };
                let range = precision + (x + y) as u32;
                bands.push(Subband {
                    area: if level == 0 { area } else { area.band(level, x, y) },
                    kind: if x == 1 { x + y } else { 0 },
                    planes: (coding.guard + exponent + coding.shift).saturating_sub(1),
                    step: 2f32.powi(range as i32 - exponent as i32) * (1.0 + mantissa as f32 / 2048.0),
                });
            }
            resolutions.push((area.shrink(coding.levels - r), bands));
        }
        Ok(Self { area, resolutions })
    }

    /// 把每级分辨率分成区域，区域里再分码块。
    fn precincts(&self, component: usize, coding: &Coding, (dx, dy): (usize, usize), tile: (usize, usize), out: &mut Vec<Precinct>) -> Result<()> {
        let mut pieces = out.len();
        for (r, (area, bands)) in self.resolutions.iter().enumerate() {
            if area.is_empty() {
                continue;
            }
            let (px, py) = coding.precincts[r];
            let depth = coding.levels - r;
            let (left, top) = (area.x0 >> px, area.y0 >> py);
            let (columns, rows) = (area.x1.div_ceil(1 << px) - left, area.y1.div_ceil(1 << py) - top);
            pieces = pieces.saturating_add(columns.saturating_mul(rows));
            if pieces > MAX_PIECES {
                return Err(Error::TooLarge);
            }
            // 子带里的坐标是分辨率坐标的一半。
            let half = u32::from(r > 0);
            let (bx, by) = (px - half, py - half);
            let (cx, cy) = (coding.block_x.min(bx), coding.block_y.min(by));
            for index in 0..columns * rows {
                let (i, j) = (left + index % columns, top + index / columns);
                let mut groups = Vec::with_capacity(bands.len());
                for (band, sub) in bands.iter().enumerate() {
                    let x0 = sub.area.x0.max(i << bx);
                    let x1 = sub.area.x1.min((i + 1) << bx);
                    let y0 = sub.area.y0.max(j << by);
                    let y1 = sub.area.y1.min((j + 1) << by);
                    if x0 >= x1 || y0 >= y1 {
                        continue;
                    }
                    let (first_x, first_y) = (x0 >> cx, y0 >> cy);
                    let (across, down) = (x1.div_ceil(1 << cx) - first_x, y1.div_ceil(1 << cy) - first_y);
                    pieces = pieces.saturating_add(across.saturating_mul(down));
                    if pieces > MAX_PIECES {
                        return Err(Error::TooLarge);
                    }
                    let mut blocks = Vec::with_capacity(across * down);
                    for k in 0..across * down {
                        let (u, v) = (first_x + k % across, first_y + k / across);
                        let (left, right) = ((u << cx).max(x0), ((u + 1) << cx).min(x1));
                        let (top, bottom) = ((v << cy).max(y0), ((v + 1) << cy).min(y1));
                        blocks.push(Block {
                            x: left - sub.area.x0,
                            y: top - sub.area.y0,
                            width: right - left,
                            height: bottom - top,
                            seen: false,
                            zero_planes: 0,
                            length_bits: 3,
                            segments: Vec::new(),
                        });
                    }
                    let tree = Tree::new(across, down);
                    groups.push(Group { band, columns: across, blocks, included: tree.clone(), zeros: tree });
                }
                let place = |at: usize, bits: u32, step: usize, low: usize| {
                    (at as u128 * step as u128).checked_shl(bits + depth as u32).map_or(low, |v| v.min(1 << 40) as usize).max(low)
                };
                let (x, y) = (place(i, px, dx, tile.0), place(j, py, dy, tile.1));
                out.push(Precinct { component, resolution: r, index, x, y, groups, layers: 0 });
            }
        }
        Ok(())
    }

    /// 解码块、反量化、逐级合成。`magnitude` 把带 1 位小数的绝对值换成系数。
    fn samples<'p, T: Sample>(
        &self,
        coding: &Coding,
        precincts: impl Iterator<Item = &'p Precinct>,
        body: &[u8],
        (tier1, buffer): &mut (Tier1, Vec<u8>),
        magnitude: impl Fn(u32, f32) -> T,
        negate: impl Fn(T) -> T,
    ) -> Vec<T> {
        let empty = |b: &Subband| Band { width: b.area.width(), data: vec![T::default(); b.area.width() * b.area.height()] };
        let mut bands: Vec<Vec<Band<T>>> = self.resolutions.iter().map(|(_, b)| b.iter().map(empty).collect()).collect();
        for precinct in precincts {
            for group in &precinct.groups {
                let sub = &self.resolutions[precinct.resolution].1[group.band];
                let target = &mut bands[precinct.resolution][group.band];
                for block in group.blocks.iter().filter(|b| !b.segments.is_empty()) {
                    let planes = sub.planes.saturating_sub(block.zero_planes);
                    if planes == 0 || planes > 30 {
                        continue;
                    }
                    buffer.clear();
                    block.segments.iter().flat_map(|s| &s.1).for_each(|(at, size)| buffer.extend_from_slice(&body[*at..at + size]));
                    let mut start = 0;
                    let segments: Vec<(&[u8], u32)> = block
                        .segments
                        .iter()
                        .map(|(passes, chunks)| {
                            let size: usize = chunks.iter().map(|c| c.1).sum();
                            start += size;
                            (&buffer[start - size..start], *passes)
                        })
                        .collect();
                    tier1.decode(block.width, block.height, coding.style, sub.kind, planes, &segments);
                    for (y, line) in tier1.values.chunks_exact(block.width).enumerate() {
                        let row = &mut target.data[(block.y + y) * target.width + block.x..][..block.width];
                        for (x, (out, value)) in row.iter_mut().zip(line).enumerate() {
                            if *value == 0 {
                                continue;
                            }
                            // 感兴趣区域的系数整体抬高过，降回来。
                            let raised = coding.shift > 0 && value >> 1 >> coding.shift.min(31) != 0;
                            let value = magnitude(if raised { value >> coding.shift } else { *value }, sub.step);
                            *out = if tier1.is_negative(x, y) { negate(value) } else { value };
                        }
                    }
                }
            }
        }
        let mut levels = bands.into_iter().zip(&self.resolutions);
        let mut low = levels.next().and_then(|(mut b, _)| b.pop()).unwrap_or_default();
        for (high, (area, _)) in levels {
            if let [hl, lh, hh] = &high[..] {
                low = synthesize([&low, hl, lh, hh], area.x0, area.y0, area.width(), area.height());
            }
        }
        low.data
    }
}

/// 标签树（T.800 B.10.2）：一格一个数，相邻的共享前缀。
#[derive(Clone)]
struct Tree {
    /// 从叶子往上每一层：在 `nodes` 里的起点、宽。
    levels: Vec<(usize, usize)>,
    /// 目前知道的下界，和是不是已经确定。
    nodes: Vec<(u32, bool)>,
}

impl Tree {
    fn new(mut width: usize, mut height: usize) -> Self {
        let (mut levels, mut total) = (Vec::new(), 0);
        loop {
            levels.push((total, width));
            total += width * height;
            if width * height <= 1 {
                break;
            }
            (width, height) = (width.div_ceil(2), height.div_ceil(2));
        }
        Self { levels, nodes: vec![(0, false); total] }
    }

    /// 读到能判断 (x, y) 的数是否小于 `limit` 为止。
    fn below(&mut self, x: usize, y: usize, limit: u32, bits: &mut Header<'_>) -> bool {
        let mut low = 0;
        let mut known = false;
        for (level, (start, width)) in self.levels.iter().enumerate().rev() {
            let node = &mut self.nodes[start + (y >> level) * width + (x >> level)];
            node.0 = node.0.max(low);
            while node.0 < limit && !node.1 {
                if bits.bit() == 1 {
                    node.1 = true;
                } else {
                    node.0 += 1;
                }
            }
            (low, known) = *node;
        }
        known && low < limit
    }
}

/// 包头的位流：`FF` 后面的字节只有 7 位。
struct Header<'a> {
    data: &'a [u8],
    pos: usize,
    byte: u32,
    count: u32,
}

impl Header<'_> {
    fn bit(&mut self) -> u32 {
        if self.count == 0 {
            self.count = if self.byte == 0xff { 7 } else { 8 };
            self.byte = self.data.get(self.pos).map_or(0, |b| u32::from(*b));
            self.pos += 1;
        }
        self.count -= 1;
        self.byte >> self.count & 1
    }

    fn bits(&mut self, count: u32) -> u32 {
        (0..count).fold(0, |v, _| v << 1 | self.bit())
    }

    /// 包头结束：剩的位不要，最后一个字节是 `FF` 的话还垫了一个字节。
    fn finish(self) -> usize {
        self.pos + usize::from(self.byte == 0xff)
    }
}

/// 按次序读所有的包，把数据归到各码块。回数据够不够。
fn read_packets(body: &[u8], settings: &Settings, precincts: &mut [Precinct]) -> bool {
    let whole = [Change { order: settings.order, layers: settings.layers, resolutions: 0..33, components: 0..usize::MAX }];
    let changes = if settings.changes.is_empty() { &whole[..] } else { &settings.changes };
    let mut pos = 0;
    for change in changes {
        let mut list: Vec<usize> = (0..precincts.len())
            .filter(|i| change.resolutions.contains(&precincts[*i].resolution) && change.components.contains(&precincts[*i].component))
            .collect();
        list.sort_by_key(|i| {
            let Precinct { component: c, resolution: r, index: p, x, y, .. } = precincts[*i];
            match change.order {
                0 | 1 => [r, c, p, 0, 0],
                2 => [r, y, x, c, p],
                3 => [y, x, c, r, p],
                _ => [c, y, x, r, p],
            }
        });
        // 按层优先的，一层走完全部（或者同一分辨率的）区域再走下一层；其余的一个区域走完所有层。
        let same = |a: &usize, b: &usize| match change.order {
            0 => true,
            1 => precincts[*a].resolution == precincts[*b].resolution,
            _ => false,
        };
        let runs: Vec<Vec<usize>> = list.chunk_by(same).map(<[usize]>::to_vec).collect();
        for run in runs {
            for layer in 0..change.layers.min(settings.layers) {
                for &index in &run {
                    let precinct = &mut precincts[index];
                    if precinct.layers != layer {
                        continue;
                    }
                    if pos >= body.len() {
                        return false;
                    }
                    let style = settings.components[precinct.component].style;
                    match precinct.read(body, pos, layer, style) {
                        Some(next) => pos = next,
                        None => return false,
                    }
                    precinct.layers += 1;
                }
            }
        }
    }
    true
}

impl Precinct {
    /// 读一个包，回下一个包的位置；数据不够或者不对回 `None`。
    fn read(&mut self, body: &[u8], mut pos: usize, layer: usize, style: u8) -> Option<usize> {
        // 包前可能有定位标记。
        if body[pos..].starts_with(&[0xff, 0x91]) {
            pos += 6;
        }
        let mut bits = Header { data: body, pos, byte: 0, count: 0 };
        // 这个包给哪些码块哪段各添了多少字节。
        let mut added: Vec<(usize, usize, usize, usize)> = Vec::new();
        if bits.bit() == 1 {
            for (g, group) in self.groups.iter_mut().enumerate() {
                for (b, block) in group.blocks.iter_mut().enumerate() {
                    let (x, y) = (b % group.columns, b / group.columns);
                    if block.seen {
                        if bits.bit() == 0 {
                            continue;
                        }
                    } else {
                        if !group.included.below(x, y, layer as u32 + 1, &mut bits) {
                            continue;
                        }
                        block.seen = true;
                        block.zero_planes = (0..64).find(|n| group.zeros.below(x, y, n + 1, &mut bits))?;
                    }
                    let mut passes = match () {
                        _ if bits.bit() == 0 => 1,
                        _ if bits.bit() == 0 => 2,
                        _ => match bits.bits(2) {
                            3 => match bits.bits(5) {
                                31 => 37 + bits.bits(7),
                                n => 6 + n,
                            },
                            n => 3 + n,
                        },
                    };
                    while bits.bit() == 1 {
                        block.length_bits += 1;
                    }
                    if block.length_bits > 32 || bits.pos > body.len() {
                        return None;
                    }
                    while passes > 0 {
                        let count = block.segments.len();
                        let room = count.checked_sub(1).map_or(0, |i| segment_passes(style, i) - block.segments[i].0);
                        if room == 0 {
                            block.segments.push((0, Vec::new()));
                            continue;
                        }
                        let take = passes.min(room);
                        let size = bits.bits(block.length_bits + take.ilog2()) as usize;
                        block.segments[count - 1].0 += take;
                        added.push((g, b, count - 1, size));
                        passes -= take;
                    }
                }
            }
        }
        pos = bits.finish();
        if body.get(pos..).is_some_and(|rest| rest.starts_with(&[0xff, 0x92])) {
            pos += 2;
        }
        for (g, b, segment, size) in added {
            let left = body.len().checked_sub(pos)?;
            if size > 0 {
                self.groups[g].blocks[b].segments[segment].1.push((pos, size.min(left)));
            }
            if size > left {
                return None;
            }
            pos += size;
        }
        Some(pos)
    }
}
