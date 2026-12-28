//! 通用区域（T.88 6.2）和细化区域（6.3）的逐像素解码。
use super::Fuel;
use crate::mq::Mq;
use crate::{Bitmap, Result};

/// 自适应像素相对当前像素的位置。
pub(crate) type At = (i8, i8);

/// 各模板的上下文由三段连续的像素拼成：上两行、上一行、本行左边。每段给出（位数、最右伸到哪、移到第几位）。
struct Template {
    windows: [(u32, usize, u32); 2],
    left: u32,
    /// 自适应像素：标准位置，和它在上下文里是第几位。
    at: &'static [(At, u32)],
    /// “和上一行一样”标志用的上下文。
    typical: usize,
}

const TEMPLATES: [Template; 4] = [
    Template {
        windows: [(5, 2, 11), (7, 3, 4)],
        left: 4,
        at: &[((3, -1), 4), ((-3, -1), 10), ((2, -2), 11), ((-2, -2), 15)],
        typical: 0x9b25,
    },
    Template { windows: [(4, 2, 9), (6, 3, 3)], left: 3, at: &[((3, -1), 3)], typical: 0x0795 },
    Template { windows: [(3, 1, 7), (5, 2, 2)], left: 2, at: &[((2, -1), 2)], typical: 0x00e5 },
    Template { windows: [(0, 0, 0), (6, 2, 4)], left: 4, at: &[((2, -1), 4)], typical: 0x0195 },
];

/// 每个模板有几个自适应像素。
pub(crate) fn at_count(template: usize) -> usize {
    TEMPLATES[template].at.len()
}

pub(crate) struct Generic<'a> {
    pub width: usize,
    pub height: usize,
    pub template: usize,
    pub typical: bool,
    pub at: &'a [At],
    /// 这些位置不解，直接当 0。
    pub skip: Option<&'a Bitmap>,
}

pub(crate) const GENERIC_CONTEXTS: usize = 1 << 16;
pub(crate) const REFINE_CONTEXTS: usize = 1 << 13;

/// 行缓冲两头各多留几格，窗口伸出图外时读到 0。
const PAD: usize = 8;

impl Generic<'_> {
    /// 数据中途用完就停下，剩下的是 0；是不是用完问 `mq.exhausted()`。
    pub fn decode(&self, mq: &mut Mq<'_>, contexts: &mut [u8], fuel: &Fuel) -> Result<Bitmap> {
        fuel.burn((self.width + 8).saturating_mul(self.height))?;
        let mut bitmap = Bitmap::maybe_empty(self.width, self.height)?;
        let t = &TEMPLATES[self.template];
        let [(bits2, right2, shift2), (bits1, right1, shift1)] = t.windows;
        let (mask2, mask1, mask0) = ((1usize << bits2) - 1, (1usize << bits1) - 1, (1usize << t.left) - 1);
        // 不在标准位置的自适应像素：把那一位换成实际位置的像素。
        let moved: Vec<(At, u32)> =
            t.at.iter().zip(self.at).filter(|((usual, _), at)| usual != *at).map(|((_, bit), at)| (*at, *bit)).collect();
        let stride = bitmap.stride();
        let mut lines = [0; 3].map(|_| vec![0u8; self.width + 2 * PAD]);
        let mut same = false;
        for y in 0..self.height {
            if mq.exhausted() {
                break;
            }
            lines.rotate_right(1);
            let [line, above, above2] = &mut lines;
            if self.typical {
                same ^= mq.bit(&mut contexts[t.typical]) == 1;
                if same {
                    line.copy_from_slice(above);
                    if y > 0 {
                        bitmap.data.copy_within((y - 1) * stride..y * stride, y * stride);
                    }
                    continue;
                }
            }
            let start = |line: &[u8], right: usize| line[PAD..PAD + right].iter().fold(0, |w, v| w << 1 | usize::from(*v));
            let (mut w2, mut w1, mut w0) = (start(above2, right2), start(above, right1), 0);
            for x in 0..self.width {
                w2 = (w2 << 1 | usize::from(above2[PAD + x + right2])) & mask2;
                w1 = (w1 << 1 | usize::from(above[PAD + x + right1])) & mask1;
                let mut context = w2 << shift2 | w1 << shift1 | w0;
                for ((dx, dy), bit) in &moved {
                    let px = x as i64 + i64::from(*dx);
                    let value = if *dy == 0 {
                        px >= 0 && line[PAD + px as usize] == 1
                    } else {
                        bitmap.get(px, y as i64 + i64::from(*dy))
                    };
                    context = context & !(1 << bit) | usize::from(value) << bit;
                }
                let value = if self.skip.is_some_and(|s| s.get(x as i64, y as i64)) {
                    0
                } else {
                    mq.bit(&mut contexts[context]) as u8
                };
                line[PAD + x] = value;
                w0 = (w0 << 1 | usize::from(value)) & mask0;
            }
            pack(&line[PAD..PAD + self.width], &mut bitmap.data[y * stride..][..stride]);
        }
        Ok(bitmap)
    }
}

/// 一格一字节的行压成一位一格。
fn pack(line: &[u8], out: &mut [u8]) {
    for (group, out) in line.chunks(8).zip(out) {
        *out = group.iter().enumerate().fold(0, |byte, (i, v)| byte | v << (7 - i));
    }
}

/// 细化区域：照着参考图改。`dx`、`dy` 是参考图相对本图的偏移。
pub(crate) struct Refine<'a> {
    pub width: usize,
    pub height: usize,
    pub template: usize,
    pub typical: bool,
    pub at: &'a [At],
    pub reference: &'a Bitmap,
    pub dx: i64,
    pub dy: i64,
}

impl Refine<'_> {
    pub fn decode(&self, mq: &mut Mq<'_>, contexts: &mut [u8], fuel: &Fuel) -> Result<Bitmap> {
        fuel.burn((self.width + 8).saturating_mul(self.height).saturating_mul(2))?;
        let mut bitmap = Bitmap::maybe_empty(self.width, self.height)?;
        let old = |x: i64, y: i64| self.reference.get(x - self.dx, y - self.dy);
        let moved = |i: usize| self.template == 0 && self.at.get(i).is_some_and(|at| *at != (-1, -1));
        let (moved_new, moved_old) = (moved(0), moved(1));
        let mut same = false;
        for y in 0..self.height as i64 {
            if mq.exhausted() {
                break;
            }
            if self.typical {
                same ^= mq.bit(&mut contexts[[0x100, 0x80][self.template]]) == 1;
            }
            // 每行三格的滑动窗口：参考图上中下三行，和本图上一行。
            let mut rows = [-1, 0, 1].map(|d| usize::from(old(-1, y + d)) << 1 | usize::from(old(0, y + d)));
            let mut above = usize::from(bitmap.get(0, y - 1));
            let mut left = 0;
            for x in 0..self.width as i64 {
                for (row, d) in rows.iter_mut().zip([-1, 0, 1]) {
                    *row = (*row << 1 | usize::from(old(x + 1, y + d))) & 7;
                }
                above = (above << 1 | usize::from(bitmap.get(x + 1, y - 1))) & 7;
                let [r0, r1, r2] = rows;
                let value = if same && (rows == [0; 3] || rows == [7; 3]) {
                    r1 & 1
                } else {
                    let mut context = if self.template == 0 {
                        left | above << 1 | r2 << 4 | r1 << 7 | r0 << 10
                    } else {
                        left | above << 1 | (r2 & 3) << 4 | r1 << 6 | (r0 >> 1 & 1) << 9
                    };
                    if moved_new {
                        let (dx, dy) = self.at[0];
                        context = context & !8 | usize::from(bitmap.get(x + i64::from(dx), y + i64::from(dy))) << 3;
                    }
                    if moved_old {
                        let (dx, dy) = self.at[1];
                        context = context & !0x1000 | usize::from(old(x + i64::from(dx), y + i64::from(dy))) << 12;
                    }
                    mq.bit(&mut contexts[context]) as usize
                };
                left = value;
                if value == 1 {
                    let at = y as usize * bitmap.stride() + x as usize / 8;
                    bitmap.data[at] |= 0x80 >> (x % 8);
                }
            }
        }
        Ok(bitmap)
    }
}
