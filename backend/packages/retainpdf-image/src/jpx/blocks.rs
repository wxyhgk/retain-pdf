//! 码块解码（T.800 附录 D）：一个位平面分三遍，MQ 算术解码或直接读位。
use crate::mq::Mq;
use std::sync::OnceLock;

/// 码块的写法开关（COD 标记里的一个字节）。
const BYPASS: u8 = 1;
const RESET: u8 = 2;
const TERMINATE: u8 = 4;
const CAUSAL: u8 = 8;
const SEGMENT_MARK: u8 = 32;

/// 每个系数一个标志字：低 8 位是周围 8 个有没有非零，再 4 位是上下左右的正负，其余说自己。
const N: u16 = 1;
const S: u16 = 2;
const W: u16 = 4;
const E: u16 = 8;
const NW: u16 = 16;
const NE: u16 = 32;
const SW: u16 = 64;
const SE: u16 = 128;
const AROUND: u16 = 255;
/// 正负标志比对应方向的位高 8 位。
const SIGN: u32 = 8;
const SIGNIFICANT: u16 = 1 << 12;
const VISITED: u16 = 1 << 13;
const REFINED: u16 = 1 << 14;
const NEGATIVE: u16 = 1 << 15;
/// 上下文只看本条带时，要当成看不见的下面三个。
const BELOW: u16 = S | SW | SE | S << SIGN;

const RUN: usize = 17;
const UNIFORM: usize = 18;

struct Tables {
    /// 是否变成非零的上下文，按子带方向（横竖低频、HL、HH）和周围 8 位查。
    zero: [[u8; 256]; 3],
    /// 正负号的上下文和要不要翻转，按上下左右的非零位和正负位查。
    sign: [(u8, u32); 256],
}

fn tables() -> &'static Tables {
    static TABLES: OnceLock<Tables> = OnceLock::new();
    TABLES.get_or_init(|| {
        let count = |flags: u16, mask: u16| (flags & mask).count_ones();
        let zero = std::array::from_fn(|kind| {
            std::array::from_fn(|flags| {
                let flags = flags as u16;
                let (mut h, mut v, d) = (count(flags, W | E), count(flags, N | S), count(flags, NW | NE | SW | SE));
                if kind == 1 {
                    (h, v) = (v, h);
                }
                if kind == 2 {
                    return match (d, h + v) {
                        (3.., _) => 8,
                        (2, 1..) => 7,
                        (2, _) => 6,
                        (1, 2..) => 5,
                        (1, 1) => 4,
                        (1, _) => 3,
                        (_, n) => n.min(2) as u8,
                    };
                }
                match (h, v, d) {
                    (2, ..) => 8,
                    (1, 1.., _) => 7,
                    (1, _, 1..) => 6,
                    (1, ..) => 5,
                    (_, 2, _) => 4,
                    (_, 1, _) => 3,
                    (.., n) => n.min(2) as u8,
                }
            })
        });
        let sign = std::array::from_fn(|key| {
            let part = |bit: u16| match (key as u16 & bit != 0, key as u16 >> 4 & bit != 0) {
                (false, _) => 0,
                (true, negative) => 1 - 2 * i32::from(negative),
            };
            let (h, v) = ((part(W) + part(E)).signum(), (part(N) + part(S)).signum());
            let flip = h < 0 || h == 0 && v < 0;
            let (h, v) = if flip { (-h, -v) } else { (h, v) };
            ((9 + if h == 0 { v } else { 3 + v }) as u8, u32::from(flip))
        });
        Tables { zero, sign }
    })
}

/// 跳过算术编码、直接写进来的位；`FF` 后面的字节只有 7 位。
struct Raw<'a> {
    data: &'a [u8],
    pos: usize,
    byte: u32,
    count: u32,
}

impl Raw<'_> {
    fn bit(&mut self) -> u32 {
        if self.count == 0 {
            self.count = if self.byte == 0xff { 7 } else { 8 };
            self.byte = self.data.get(self.pos).map_or(0xff, |b| u32::from(*b));
            self.pos += 1;
        }
        self.count -= 1;
        self.byte >> self.count & 1
    }
}

enum Source<'a> {
    Mq(Mq<'a>),
    Raw(Raw<'a>),
}

/// 反复使用的工作区。
#[derive(Default)]
pub(super) struct Tier1 {
    width: usize,
    height: usize,
    flags: Vec<u16>,
    /// 绝对值，带 1 位小数：没解到的低位按中点估计。
    pub values: Vec<u32>,
    contexts: [u8; 19],
}

/// 一段码字最多含几遍；`index` 是第几段。
pub(super) fn segment_passes(style: u8, index: usize) -> u32 {
    if style & TERMINATE != 0 {
        1
    } else if style & BYPASS == 0 {
        u32::MAX
    } else if index == 0 {
        10
    } else {
        2 - (index as u32 + 1) % 2
    }
}

impl Tier1 {
    /// 解一个码块。`segments` 是每段的数据和遍数，`planes` 是位平面数，`kind` 是子带方向（见 `Tables`）。
    pub fn decode(&mut self, width: usize, height: usize, style: u8, kind: usize, planes: u32, segments: &[(&[u8], u32)]) {
        (self.width, self.height) = (width, height);
        self.flags.clear();
        self.flags.resize((width + 2) * (height + 2), 0);
        self.values.clear();
        self.values.resize(width * height, 0);
        self.reset();
        let zero = &tables().zero[kind];
        // 第一个位平面只有清理那一遍。
        let (mut pass, end) = (2, planes * 3);
        for (data, count) in segments {
            let raw = style & BYPASS != 0 && pass >= 12 && pass % 3 != 2;
            let mut source =
                if raw { Source::Raw(Raw { data, pos: 0, byte: 0, count: 0 }) } else { Source::Mq(Mq::new(data)) };
            for _ in 0..*count {
                if pass >= end || matches!(&source, Source::Mq(mq) if mq.exhausted()) {
                    return;
                }
                let plane = planes - 1 - pass / 3;
                match pass % 3 {
                    0 => self.spread(&mut source, plane, zero, style & CAUSAL != 0),
                    1 => self.refine(&mut source, plane, style & CAUSAL != 0),
                    _ => {
                        self.clean(&mut source, plane, zero, style & CAUSAL != 0);
                        if style & SEGMENT_MARK != 0 {
                            for _ in 0..4 {
                                self.bit(&mut source, UNIFORM);
                            }
                        }
                    }
                }
                if style & RESET != 0 {
                    self.reset();
                }
                pass += 1;
            }
        }
    }

    pub fn is_negative(&self, x: usize, y: usize) -> bool {
        self.flags[(y + 1) * (self.width + 2) + x + 1] & NEGATIVE != 0
    }

    fn reset(&mut self) {
        self.contexts = [0; 19];
        self.contexts[0] = 4 << 1;
        self.contexts[RUN] = 3 << 1;
        self.contexts[UNIFORM] = 46 << 1;
    }

    #[inline(always)]
    fn bit(&mut self, source: &mut Source<'_>, context: usize) -> u32 {
        match source {
            Source::Mq(mq) => mq.bit(&mut self.contexts[context]),
            Source::Raw(raw) => raw.bit(),
        }
    }

    /// 每 4 行一条，条里一列一列走：给出列、起始行、行数。
    fn stripes(&self) -> impl Iterator<Item = (usize, usize, usize)> {
        let (width, height) = (self.width, self.height);
        (0..height).step_by(4).flat_map(move |y| (0..width).map(move |x| (x, y, (height - y).min(4))))
    }

    /// 标志字；条带最后一行按开关屏蔽下面。
    #[inline(always)]
    fn seen(&self, at: usize, row: usize, causal: bool) -> u16 {
        if causal && row == 3 {
            self.flags[at] & !BELOW
        } else {
            self.flags[at]
        }
    }

    /// 变成非零：读正负号，记下来，告诉周围。
    #[inline]
    fn born(&mut self, source: &mut Source<'_>, at: usize, seen: u16, value: usize, plane: u32) {
        let (context, flip) = tables().sign[usize::from(seen & 15 | seen >> SIGN << 4 & 0xf0)];
        let negative = match source {
            Source::Mq(mq) => mq.bit(&mut self.contexts[usize::from(context)]) ^ flip,
            Source::Raw(raw) => raw.bit(),
        };
        self.values[value] = 3 << plane;
        let stride = self.width + 2;
        let sign = |bit: u16| bit | if negative == 1 { bit << SIGN } else { 0 };
        self.flags[at] |= SIGNIFICANT | if negative == 1 { NEGATIVE } else { 0 };
        self.flags[at - 1] |= sign(E);
        self.flags[at + 1] |= sign(W);
        let above = &mut self.flags[at - stride - 1..][..3];
        above[0] |= SE;
        above[1] |= sign(S);
        above[2] |= SW;
        let below = &mut self.flags[at + stride - 1..][..3];
        below[0] |= NE;
        below[1] |= sign(N);
        below[2] |= NW;
    }

    fn spread(&mut self, source: &mut Source<'_>, plane: u32, zero: &[u8; 256], causal: bool) {
        for (x, y, count) in self.stripes() {
            for row in 0..count {
                let at = (y + row + 1) * (self.width + 2) + x + 1;
                let seen = self.seen(at, row, causal);
                if seen & SIGNIFICANT == 0 && seen & AROUND != 0 {
                    if self.bit(source, usize::from(zero[usize::from(seen & AROUND)])) == 1 {
                        self.born(source, at, seen, (y + row) * self.width + x, plane);
                    }
                    self.flags[at] |= VISITED;
                }
            }
        }
    }

    fn refine(&mut self, source: &mut Source<'_>, plane: u32, causal: bool) {
        for (x, y, count) in self.stripes() {
            for row in 0..count {
                let at = (y + row + 1) * (self.width + 2) + x + 1;
                let seen = self.seen(at, row, causal);
                if seen & (SIGNIFICANT | VISITED) == SIGNIFICANT {
                    let context = if seen & REFINED != 0 { 16 } else { 14 + usize::from(seen & AROUND != 0) };
                    let bit = self.bit(source, context);
                    // 原来的中点那一位换成真的，中点再往下移一位。
                    let value = &mut self.values[(y + row) * self.width + x];
                    *value = (*value & !(2 << plane)) | bit << (plane + 1) | 1 << plane;
                    self.flags[at] |= REFINED;
                }
            }
        }
    }

    fn clean(&mut self, source: &mut Source<'_>, plane: u32, zero: &[u8; 256], causal: bool) {
        for (x, y, count) in self.stripes() {
            let stride = self.width + 2;
            let top = (y + 1) * stride + x + 1;
            let mut first = 0;
            let mut sure = false;
            if count == 4
                && self.flags[top] | self.flags[top + stride] | self.flags[top + 2 * stride] | self.seen(top + 3 * stride, 3, causal) == 0
            {
                // 整列四个都没动静：一位说完，或者指出第一个非零的是哪个。
                if self.bit(source, RUN) == 0 {
                    continue;
                }
                first = (self.bit(source, UNIFORM) << 1 | self.bit(source, UNIFORM)) as usize;
                sure = true;
            }
            for row in first..count {
                let at = top + row * stride;
                let seen = self.seen(at, row, causal);
                if seen & (SIGNIFICANT | VISITED) == 0
                    && (std::mem::take(&mut sure)
                        || self.bit(source, usize::from(zero[usize::from(seen & AROUND)])) == 1)
                {
                    self.born(source, at, seen, (y + row) * self.width + x, plane);
                }
                self.flags[at] &= !VISITED;
            }
        }
    }
}
