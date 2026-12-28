//! CFF 的字形程序（Type 2 charstring）。边执行边画轮廓；要做子集时同时写出一份摊平的程序：
//! 子程序全部展开、运算算完、可选去掉提示，结果和原来画得一模一样。
use crate::cff::Cff;
use crate::outline::{Outline, Pen};
use crate::read::{i16, slice, u8, uint};

/// CFF 的 INDEX：一组变长数据。只记位置，数据由调用方给。
#[derive(Clone, Copy, Debug, Default)]
pub(crate) struct Index {
    pub count: usize,
    offset_size: usize,
    offsets: usize,
}

impl Index {
    /// 读一个 INDEX，返回它和后面的位置。
    pub fn parse(data: &[u8], at: usize) -> Option<(Self, usize)> {
        let count = uint(data, at, 2)?;
        if count == 0 {
            return Some((Self::default(), at + 2));
        }
        let index = Self { count, offset_size: usize::from(u8(data, at + 2)?), offsets: at + 3 };
        if !(1..=4).contains(&index.offset_size) {
            return None;
        }
        Some((index, index.position(data, count)?))
    }

    fn position(&self, data: &[u8], i: usize) -> Option<usize> {
        let offset = uint(data, self.offsets + i * self.offset_size, self.offset_size)?;
        // 位置从 1 数起，数据紧跟在位置表后面
        (self.offsets + (self.count + 1) * self.offset_size).checked_add(offset)?.checked_sub(1)
    }

    pub fn get<'a>(&self, data: &'a [u8], i: usize) -> Option<&'a [u8]> {
        if i >= self.count {
            return None;
        }
        let end = self.position(data, i + 1)?.min(data.len());
        data.get(self.position(data, i)?..end)
    }

    /// 子程序号加上偏置。
    fn biased(&self, number: f64) -> Option<usize> {
        let bias = if self.count < 1240 { 107 } else if self.count < 33900 { 1131 } else { 32768 };
        usize::try_from(number as i64 + bias).ok()
    }
}

/// 一个字形执行时用的东西。
#[derive(Clone, Copy)]
pub(crate) struct Context<'a> {
    pub data: &'a [u8],
    pub global: Index,
    pub local: Index,
    /// 查基础字形、重音字形用（endchar 带四个数的老写法）。
    pub font: &'a Cff,
}

const MAX_STACK: usize = 513;
const MAX_CALLS: usize = 16;
/// 一个字形最多执行这么多个操作（连参数一起数）：子程序互相调用能把次数撑到天文数字。
const MAX_STEPS: usize = 4_000_000;

/// 摊平后的程序：宽度另外放，写的时候再按新的默认宽度编码。
#[derive(Default)]
pub(crate) struct Flat {
    pub code: Vec<u8>,
    keep_hints: bool,
    /// 下一次挪笔要补的位移（重音拼字）。
    shift: (f64, f64),
}

pub(crate) struct Machine<'a> {
    context: Context<'a>,
    pub pen: Pen,
    /// 和 nominalWidthX 的差；程序里没写就是 `None`。
    pub width: Option<f64>,
    pub flat: Option<Flat>,
    stack: Vec<f64>,
    storage: [f64; 32],
    hints: usize,
    /// 第一个清栈的操作可能多带一个宽度。
    width_seen: bool,
    moved: bool,
    steps: usize,
}

/// 执行一个字形程序。程序坏了是 `None`；`work` 加上做了多少事。
pub(crate) fn run<'a>(context: Context<'a>, code: &'a [u8], flatten: Option<bool>, work: &mut usize) -> Option<Machine<'a>> {
    let mut machine = Machine {
        context,
        pen: Pen::default(),
        width: None,
        flat: flatten.map(|keep_hints| Flat { keep_hints, ..Flat::default() }),
        stack: Vec::with_capacity(48),
        storage: [0.0; 32],
        hints: 0,
        width_seen: false,
        moved: false,
        steps: 0,
    };
    let done = machine.run(code, 0);
    *work += machine.steps;
    done?;
    machine.pen.close();
    if let Some(flat) = &mut machine.flat {
        flat.code.push(14);
    }
    Some(machine)
}

impl<'a> Machine<'a> {
    pub fn outline(self) -> Outline {
        Outline { segments: self.pen.out }
    }

    /// 返回真表示遇到 endchar。
    fn run(&mut self, code: &'a [u8], depth: usize) -> Option<bool> {
        if depth > MAX_CALLS {
            return None;
        }
        let mut at = 0;
        while let Some(op) = u8(code, at) {
            at += 1;
            let number = match op {
                28 => {
                    at += 2;
                    f64::from(i16(code, at - 2)?)
                }
                32..=246 => f64::from(op) - 139.0,
                247..=254 => {
                    at += 1;
                    let low = f64::from(u8(code, at - 1)?);
                    if op < 251 { (f64::from(op) - 247.0) * 256.0 + low + 108.0 } else { -(f64::from(op) - 251.0) * 256.0 - low - 108.0 }
                }
                255 => {
                    at += 4;
                    f64::from(uint(code, at - 4, 4)? as u32 as i32) / 65536.0
                }
                _ => {
                    self.steps += 1 + self.stack.len();
                    if self.steps > MAX_STEPS {
                        return None;
                    }
                    match op {
                        10 | 29 => {
                            let index = if op == 10 { self.context.local } else { self.context.global };
                            let number = index.biased(self.stack.pop()?)?;
                            if self.run(index.get(self.context.data, number)?, depth + 1)? {
                                return Some(true);
                            }
                        }
                        11 => return Some(false),
                        12 => {
                            at += 1;
                            self.escape(u8(code, at - 1)?)?;
                        }
                        14 => {
                            self.end(depth)?;
                            return Some(true);
                        }
                        19 | 20 => {
                            self.hint();
                            let mask = slice(code, at, self.hints.div_ceil(8))?;
                            at += mask.len();
                            self.emit(op);
                            if let Some(flat) = self.flat.as_mut().filter(|f| f.keep_hints) {
                                flat.code.extend_from_slice(mask);
                            }
                            self.stack.clear();
                        }
                        _ => self.operator(op),
                    }
                    continue;
                }
            };
            if self.stack.len() >= MAX_STACK {
                return None;
            }
            self.stack.push(number);
        }
        // 没写 return / endchar 就到头的坏程序，照样收
        Some(false)
    }

    /// 第一个清栈的操作：参数比它要的多，最前面那个是宽度。
    fn take_width(&mut self, extra: bool) {
        if !std::mem::replace(&mut self.width_seen, true) && extra && !self.stack.is_empty() {
            self.width = Some(self.stack.remove(0));
        }
    }

    fn hint(&mut self) {
        self.take_width(self.stack.len() % 2 == 1);
        self.hints += self.stack.len() / 2;
    }

    /// 把栈里的参数和操作写进摊平的程序。
    fn emit(&mut self, op: u8) {
        let Some(flat) = &mut self.flat else { return };
        if matches!(op, 1 | 3 | 18 | 19 | 20 | 23) && !flat.keep_hints {
            return;
        }
        self.stack.iter().for_each(|v| write_number(&mut flat.code, *v));
        flat.code.push(op);
    }

    fn move_to(&mut self, dx: f64, dy: f64) {
        self.moved = true;
        self.pen.shift(dx, dy);
        let Some(flat) = &mut self.flat else { return };
        let (sx, sy) = std::mem::take(&mut flat.shift);
        let (dx, dy) = (dx + sx, dy + sy);
        if dy != 0.0 {
            if dx != 0.0 {
                write_number(&mut flat.code, dx);
            }
            write_number(&mut flat.code, dy);
            flat.code.push(if dx != 0.0 { 21 } else { 4 });
        } else {
            write_number(&mut flat.code, dx);
            flat.code.push(22);
        }
    }

    fn operator(&mut self, op: u8) {
        match op {
            1 | 3 | 18 | 23 => {
                self.hint();
                self.emit(op);
            }
            4 | 21 | 22 => {
                let need = if op == 21 { 2 } else { 1 };
                self.take_width(self.stack.len() > need);
                // 多出来的取最后几个
                let last = |i: usize| self.stack.len().checked_sub(i).map_or(0.0, |i| self.stack[i]);
                let (dx, dy) = match op {
                    21 => (last(2), last(1)),
                    22 => (last(1), 0.0),
                    _ => (0.0, last(1)),
                };
                self.move_to(dx, dy);
            }
            5..=8 | 24..=27 | 30 | 31 => {
                if !self.moved {
                    self.move_to(0.0, 0.0);
                }
                self.emit(op);
                self.draw(op);
            }
            _ => {}
        }
        self.stack.clear();
    }

    fn draw(&mut self, op: u8) {
        let (s, pen) = (&self.stack[..], &mut self.pen);
        let curve = |pen: &mut Pen, c: &[f64]| pen.curve([c[0], c[1], c[2], c[3], c[4], c[5]]);
        match op {
            5 => s.chunks_exact(2).for_each(|c| pen.line(c[0], c[1])),
            6 | 7 => {
                for (i, v) in s.iter().enumerate() {
                    if (i % 2 == 0) == (op == 6) { pen.line(*v, 0.0) } else { pen.line(0.0, *v) }
                }
            }
            8 => s.chunks_exact(6).for_each(|c| curve(pen, c)),
            24 => {
                let (curves, line) = s.split_at(s.len().saturating_sub(2));
                curves.chunks_exact(6).for_each(|c| curve(pen, c));
                line.chunks_exact(2).for_each(|c| pen.line(c[0], c[1]));
            }
            25 => {
                let (lines, last) = s.split_at(s.len().saturating_sub(6));
                lines.chunks_exact(2).for_each(|c| pen.line(c[0], c[1]));
                last.chunks_exact(6).for_each(|c| curve(pen, c));
            }
            26 | 27 => {
                let (mut extra, rest) = if s.len() % 4 == 1 { (s[0], &s[1..]) } else { (0.0, s) };
                for c in rest.chunks_exact(4) {
                    let extra = std::mem::take(&mut extra);
                    pen.curve(if op == 26 { [extra, c[0], c[1], c[2], 0.0, c[3]] } else { [c[0], extra, c[1], c[2], c[3], 0.0] });
                }
            }
            _ => {
                let mut horizontal = op == 31;
                let count = s.len() / 4;
                for (i, c) in s.chunks_exact(4).enumerate() {
                    // 最后一条曲线可以多带一个数
                    let extra = if i + 1 == count && s.len() % 4 == 1 { s[s.len() - 1] } else { 0.0 };
                    pen.curve(if horizontal { [c[0], 0.0, c[1], c[2], extra, c[3]] } else { [0.0, c[0], c[1], c[2], c[3], extra] });
                    horizontal = !horizontal;
                }
            }
        }
    }

    fn end(&mut self, depth: usize) -> Option<()> {
        let count = self.stack.len();
        self.take_width(matches!(count, 1 | 5));
        if self.stack.len() < 4 {
            return Some(());
        }
        let args = [self.stack[0], self.stack[1], self.stack[2], self.stack[3]];
        self.stack.clear();
        // 拼字时两个字形的提示混在一起没有意义，去掉
        if let Some(flat) = &mut self.flat {
            flat.keep_hints = false;
        }
        for (code, x, y) in [(args[2], 0.0, 0.0), (args[3], args[0], args[1])] {
            let program = self.context.font.standard_program(self.context.data, code as u8)?;
            self.pen.close();
            if let Some(flat) = &mut self.flat {
                flat.shift = (self.pen.x - x, self.pen.y - y);
                flat.shift = (-flat.shift.0, -flat.shift.1);
            }
            (self.pen.x, self.pen.y) = (x, y);
            (self.hints, self.width_seen, self.moved) = (0, false, false);
            let width = self.width;
            self.run(program, depth + 1)?;
            self.width = width;
            self.stack.clear();
        }
        Some(())
    }

    fn escape(&mut self, op: u8) -> Option<()> {
        let s = &mut self.stack;
        if (34..=37).contains(&op) {
            let need = [7, 13, 9, 11][usize::from(op) - 34];
            if s.len() < need {
                return None;
            }
            let [a, b, c, d, e, f, g, h, i, j, k] = std::array::from_fn(|i| s.get(i).copied().unwrap_or(0.0));
            let l = s.get(11).copied().unwrap_or(0.0);
            let (first, second) = match op {
                34 => ([a, 0.0, b, c, d, 0.0], [e, 0.0, f, -c, g, 0.0]),
                35 => ([a, b, c, d, e, f], [g, h, i, j, k, l]),
                36 => ([a, b, c, d, e, 0.0], [f, 0.0, g, h, i, -(b + d + h)]),
                _ => {
                    let (dx, dy) = (a + c + e + g + i, b + d + f + h + j);
                    let (x, y) = if dx.abs() > dy.abs() { (k, -dy) } else { (-dx, k) };
                    ([a, b, c, d, e, f], [g, h, i, j, x, y])
                }
            };
            if !self.moved {
                self.move_to(0.0, 0.0);
            }
            if let Some(flat) = &mut self.flat {
                self.stack.iter().for_each(|v| write_number(&mut flat.code, *v));
                flat.code.extend_from_slice(&[12, op]);
            }
            self.pen.curve(first);
            self.pen.curve(second);
            self.stack.clear();
            return Some(());
        }
        let truth = |v: bool| if v { 1.0 } else { 0.0 };
        match op {
            3 | 4 | 10 | 11 | 12 | 15 | 24 => {
                let (b, a) = (s.pop()?, s.pop()?);
                s.push(match op {
                    3 => truth(a != 0.0 && b != 0.0),
                    4 => truth(a != 0.0 || b != 0.0),
                    10 => a + b,
                    11 => a - b,
                    12 => fixed(a / b),
                    15 => truth(a == b),
                    _ => fixed(a * b),
                });
            }
            5 | 9 | 14 | 26 => {
                let a = s.pop()?;
                s.push(match op {
                    5 => truth(a == 0.0),
                    9 => a.abs(),
                    14 => -a,
                    _ => fixed(a.sqrt()),
                });
            }
            18 => _ = s.pop()?,
            20 => {
                let (i, value) = (s.pop()?, s.pop()?);
                *self.storage.get_mut(i as usize)? = value;
            }
            21 => {
                let i = s.pop()?;
                s.push(*self.storage.get(i as usize)?);
            }
            22 => {
                let (v2, v1, s2, s1) = (s.pop()?, s.pop()?, s.pop()?, s.pop()?);
                s.push(if v1 <= v2 { s1 } else { s2 });
            }
            // 随机数：固定一个，结果才稳定
            23 => s.push(0.5),
            27 => s.push(*s.last()?),
            28 => {
                let n = s.len();
                s.swap(n.checked_sub(2)?, n - 1);
            }
            29 => {
                let i = s.pop()?.max(0.0) as usize;
                s.push(*s.get(s.len().checked_sub(1)?.checked_sub(i)?)?);
            }
            30 => {
                let (by, count) = (s.pop()? as i64, s.pop()?);
                let start = s.len().checked_sub(count.max(0.0) as usize)?;
                if start < s.len() {
                    let part = &mut s[start..];
                    let by = by.rem_euclid(part.len() as i64) as usize;
                    part.rotate_right(by);
                }
            }
            // 0 是早就作废的 dotsection
            _ => s.clear(),
        }
        (s.len() <= MAX_STACK).then_some(())
    }
}

/// 收到 16.16 定点能表示的数；除以零之类的得 0。
fn fixed(value: f64) -> f64 {
    if value.is_finite() { (value * 65536.0).round() / 65536.0 } else { 0.0 }
}

/// 写一个数：整数用最短的写法，小数用 16.16。
pub(crate) fn write_number(out: &mut Vec<u8>, value: f64) {
    if value == value.trunc() && value.abs() <= 32768.0 && value < 32768.0 {
        write_integer(out, value as i32);
    } else {
        out.push(255);
        out.extend_from_slice(&((value * 65536.0).round() as i32).to_be_bytes());
    }
}

/// 整数，-32768 到 32767。字形程序和字典里写法一样。
pub(crate) fn write_integer(out: &mut Vec<u8>, value: i32) {
    match value {
        -107..=107 => out.push((value + 139) as u8),
        108..=1131 => out.extend_from_slice(&(value - 108 + 247 * 256).to_be_bytes()[2..]),
        -1131..=-108 => out.extend_from_slice(&(-value - 108 + 251 * 256).to_be_bytes()[2..]),
        _ => {
            out.push(28);
            out.extend_from_slice(&(value as i16).to_be_bytes());
        }
    }
}
