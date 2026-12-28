//! CCITT 传真编码（ITU-T T.4 的三类一维、二维，T.6 的四类），参数和 PDF 的 `CCITTFaxDecode` 一致。
use crate::{Bitmap, Error, Result};
use std::sync::OnceLock;

/// 游程的码，最前面多一个 1 当哨兵。下标 0..=63 是 0..=63 的终止码，之后依次是 64、128……2560 的组合码。
const WHITE: [u16; 104] = [
    309, 71, 23, 24, 27, 28, 30, 31, 51, 52, 39, 40, 72, 67, 116, 117, 106, 107, 167, 140, 136, 151, 131, 132, 168,
    171, 147, 164, 152, 258, 259, 282, 283, 274, 275, 276, 277, 278, 279, 296, 297, 298, 299, 300, 301, 260, 261, 266,
    267, 338, 339, 340, 341, 292, 293, 344, 345, 346, 347, 330, 331, 306, 307, 308, 59, 50, 87, 183, 310, 311, 356,
    357, 360, 359, 716, 717, 722, 723, 724, 725, 726, 727, 728, 729, 730, 731, 664, 665, 666, 88, 667, 2056, 2060,
    2061, 4114, 4115, 4116, 4117, 4118, 4119, 4124, 4125, 4126, 4127,
];
const BLACK: [u16; 104] = [
    1079, 10, 7, 6, 11, 19, 18, 35, 69, 68, 132, 133, 135, 260, 263, 536, 1047, 1048, 1032, 2151, 2152, 2156, 2103,
    2088, 2071, 2072, 4298, 4299, 4300, 4301, 4200, 4201, 4202, 4203, 4306, 4307, 4308, 4309, 4310, 4311, 4204, 4205,
    4314, 4315, 4180, 4181, 4182, 4183, 4196, 4197, 4178, 4179, 4132, 4151, 4152, 4135, 4136, 4184, 4185, 4139, 4140,
    4186, 4198, 4199, 1039, 4296, 4297, 4187, 4147, 4148, 4149, 8300, 8301, 8266, 8267, 8268, 8269, 8306, 8307, 8308,
    8309, 8310, 8311, 8274, 8275, 8276, 8277, 8282, 8283, 8292, 8293, 2056, 2060, 2061, 4114, 4115, 4116, 4117, 4118,
    4119, 4124, 4125, 4126, 4127,
];

const LOOKUP: u32 = 13;

/// 按后面 13 位直接查：`下标 << 4 | 码长`，0 是无效码。
fn tables() -> &'static [Vec<u16>; 2] {
    static TABLES: OnceLock<[Vec<u16>; 2]> = OnceLock::new();
    TABLES.get_or_init(|| {
        [&WHITE, &BLACK].map(|codes| {
            let mut table = vec![0; 1 << LOOKUP];
            for (index, code) in codes.iter().enumerate() {
                let length = code.ilog2();
                let shift = LOOKUP - length;
                let start = usize::from(code ^ 1 << length) << shift;
                table[start..start + (1 << shift)].fill((index << 4) as u16 | length as u16);
            }
            table
        })
    })
}

/// 对应 PDF 的 `DecodeParms`。
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Params {
    /// 负数四类，0 三类一维，正数三类二维。
    pub k: i32,
    pub columns: usize,
    /// 0 表示不知道，解到数据结束为止。图的 `Height` 有就该填进来。
    pub rows: usize,
    /// 真：输出里 1 是黑；假：0 是黑。
    pub black_is_1: bool,
    pub byte_align: bool,
}

impl Default for Params {
    fn default() -> Self {
        Self { k: 0, columns: 1728, rows: 0, black_is_1: false, byte_align: false }
    }
}

struct Bits<'a> {
    data: &'a [u8],
    pos: usize,
}

impl Bits<'_> {
    /// 看后面 `count`（最多 16）位，不够的补 0。
    fn peek(&self, count: u32) -> u32 {
        let at = self.pos / 8;
        let word = match self.data.get(at..at + 4) {
            Some(&[a, b, c, d]) => u32::from_be_bytes([a, b, c, d]),
            _ => (0..4).fold(0, |word, i| word << 8 | u32::from(self.data.get(at + i).copied().unwrap_or(0))),
        };
        word << (self.pos % 8) >> (32 - count)
    }

    fn at_end(&self) -> bool {
        self.pos >= self.data.len() * 8
    }

    /// 后面是行结束码（前面可以垫任意个 0）就吃掉它。
    fn end_of_line(&mut self) -> bool {
        if self.peek(11) != 0 {
            return false;
        }
        let mut pos = self.pos + 11;
        while pos < self.data.len() * 8 {
            if pos % 8 == 0 && self.data[pos / 8] == 0 {
                pos += 8;
                continue;
            }
            pos += 1;
            if self.data[(pos - 1) / 8] >> (7 - (pos - 1) % 8) & 1 == 1 {
                self.pos = pos;
                return true;
            }
        }
        false
    }

    /// 一段同色的长度：若干组合码加一个终止码。
    fn run(&mut self, black: bool) -> Option<usize> {
        let table = &tables()[usize::from(black)];
        let mut total = 0usize;
        loop {
            let entry = usize::from(table[self.peek(LOOKUP) as usize]);
            if entry == 0 || self.at_end() {
                return None;
            }
            self.pos += entry & 15;
            let index = entry >> 4;
            if index < 64 {
                return Some(total + index);
            }
            total = total.saturating_add((index - 63) * 64);
        }
    }
}

/// 一行用颜色变化的位置表示：偶数下标是白变黑，奇数是黑变白，严格递增，都小于行宽。
#[derive(Default)]
struct Line {
    changes: Vec<usize>,
}

impl Line {
    fn is_black(&self) -> bool {
        self.changes.len() % 2 == 1
    }

    /// 在 `at` 换颜色；和上一次换在同一处就互相抵消。
    fn toggle(&mut self, at: usize) {
        if self.changes.last() == Some(&at) {
            self.changes.pop();
        } else {
            self.changes.push(at);
        }
    }

    fn decode_1d(&mut self, bits: &mut Bits<'_>, width: usize) -> bool {
        self.changes.clear();
        let (mut at, mut black) = (0, false);
        while at < width {
            let Some(run) = bits.run(black) else { return false };
            at = at.saturating_add(run);
            black = !black;
            if at < width {
                self.toggle(at);
            }
        }
        at == width
    }

    fn decode_2d(&mut self, bits: &mut Bits<'_>, above: &Line, width: usize) -> bool {
        self.changes.clear();
        let above = &above.changes;
        let get = |i: usize| above.get(i).copied().unwrap_or(width);
        let (mut at, mut started, mut next) = (0usize, false, 0usize);
        while at < width {
            // b1：上一行里在当前位置右边、和当前颜色相反的第一个变化。
            while next > 0 && above[next - 1] > at {
                next -= 1;
            }
            while next < above.len() && (above[next] < at || started && above[next] == at) {
                next += 1;
            }
            let black = self.is_black();
            let b1 = next + usize::from((next % 2 == 1) != black);
            let code = bits.peek(7);
            let (length, shift) = match code {
                64.. => (1, 0),
                48..=63 => (3, 1),
                32..=47 => (3, -1),
                16..=31 => {
                    bits.pos += 3;
                    for black in [black, !black] {
                        let Some(run) = bits.run(black) else { return false };
                        at = at.saturating_add(run);
                        if at < width {
                            self.toggle(at);
                        }
                    }
                    if at > width {
                        return false;
                    }
                    started = true;
                    continue;
                }
                8..=15 => {
                    bits.pos += 4;
                    at = get(b1 + 1);
                    started = true;
                    continue;
                }
                6 | 7 => (6, 2),
                4 | 5 => (6, -2),
                3 => (7, 3),
                2 => (7, -3),
                _ => return false,
            };
            let Some(target) = get(b1).checked_add_signed(shift).filter(|t| *t >= at && *t <= width) else {
                return false;
            };
            if bits.at_end() {
                return false;
            }
            bits.pos += length;
            at = target;
            started = true;
            if at < width {
                self.toggle(at);
            }
        }
        true
    }

    /// 把黑的部分涂成 1。
    fn paint(&self, row: &mut [u8], width: usize) {
        for pair in self.changes.chunks(2) {
            let (from, to) = (pair[0], pair.get(1).copied().unwrap_or(width));
            let (first, last) = (from / 8, (to - 1) / 8);
            let (head, tail) = (0xffu8 >> (from % 8), 0xffu8 << (7 - (to - 1) % 8));
            if first == last {
                row[first] |= head & tail;
            } else {
                row[first] |= head;
                row[first + 1..last].fill(255);
                row[last] |= tail;
            }
        }
    }
}

/// 解码。第二个值：数据是不是完整、没有错；有错时出错的那一行之后尽量接着解，补不上的是白的。
pub fn decode(data: &[u8], params: &Params) -> Result<(Bitmap, bool)> {
    let Params { k, columns: width, rows, .. } = *params;
    // 先按已知行数把关；行数未知时一行一行长。
    let mut bitmap = Bitmap::new(width, rows.max(1))?;
    let stride = bitmap.stride();
    if rows == 0 {
        bitmap.data.clear();
    }
    let mut bits = Bits { data, pos: 0 };
    let (mut above, mut line) = (Line::default(), Line::default());
    let (mut y, mut complete) = (0, true);
    while rows == 0 || y < rows {
        // 结束标记不一定对齐，先认它再对齐。
        if params.byte_align && !bits.page_end(k > 0) {
            bits.pos = bits.pos.next_multiple_of(8);
        }
        let ended = bits.end_of_line();
        if ended && k < 0 {
            break;
        }
        let one_dimensional = k == 0 || k > 0 && {
            bits.pos += 1;
            bits.peek_back()
        };
        // 连着两个行结束码：整页结束。
        if ended && bits.peek(12) == 1 {
            break;
        }
        // 只剩凑整字节的几个 0，或者什么都不剩。
        if bits.pos + 8 > data.len() * 8 && bits.peek(8) == 0 {
            break;
        }
        let good = if k < 0 || !one_dimensional {
            line.decode_2d(&mut bits, &above, width)
        } else {
            line.decode_1d(&mut bits, width)
        };
        if rows == 0 {
            if (y + 1) * stride > crate::MAX_BYTES {
                return Err(Error::TooLarge);
            }
            bitmap.data.resize((y + 1) * stride, 0);
        }
        line.paint(&mut bitmap.data[y * stride..][..stride], width);
        y += 1;
        if !good {
            complete = false;
            if k < 0 || !bits.seek_end_of_line() {
                break;
            }
        }
        std::mem::swap(&mut above, &mut line);
    }
    if rows == 0 {
        if y == 0 {
            return Err(Error::Truncated);
        }
        bitmap.height = y;
        bitmap.data.truncate(y * stride);
    }
    complete &= rows == 0 || y == rows;
    if !params.black_is_1 {
        bitmap.data.iter_mut().for_each(|b| *b = !*b);
    }
    Ok((bitmap, complete))
}

impl Bits<'_> {
    /// 后面是不是连着两个行结束码（二维的中间多一位）。
    fn page_end(&self, tagged: bool) -> bool {
        let second = Bits { data: self.data, pos: self.pos + 12 + usize::from(tagged) };
        self.peek(12) == 1 && second.peek(12) == 1
    }

    /// 刚跳过的那一位是不是 1。
    fn peek_back(&self) -> bool {
        let at = self.pos - 1;
        self.data.get(at / 8).is_some_and(|b| b >> (7 - at % 8) & 1 == 1)
    }

    /// 坏行之后找下一个行结束码，停在它前面。
    fn seek_end_of_line(&mut self) -> bool {
        while !self.at_end() {
            if self.peek(12) == 1 {
                return true;
            }
            self.pos += 1;
        }
        false
    }
}

/// JBIG2 里的 MMR 段：四类编码，1 是黑。回图和用掉的字节数。
pub(crate) fn decode_mmr(data: &[u8], width: usize, height: usize) -> Result<(Bitmap, usize)> {
    let mut bitmap = Bitmap::maybe_empty(width, height)?;
    if bitmap.data.is_empty() {
        return Ok((bitmap, 0));
    }
    let stride = bitmap.stride();
    let mut bits = Bits { data, pos: 0 };
    let (mut above, mut line) = (Line::default(), Line::default());
    for row in bitmap.data.chunks_exact_mut(stride) {
        if !line.decode_2d(&mut bits, &above, width) {
            break;
        }
        line.paint(row, width);
        std::mem::swap(&mut above, &mut line);
    }
    if bits.peek(12) == 1 {
        bits.pos += 24;
    }
    Ok((bitmap, bits.pos.div_ceil(8).min(data.len())))
}

#[cfg(test)]
pub(crate) mod tests {
    use super::*;
    use crate::testing::{mutate, Random};

    /// 测试用的编码器：位先放成字符串，最后再拼字节。
    #[derive(Default)]
    pub struct Writer(pub String);

    impl Writer {
        fn run(&mut self, black: bool, mut length: usize) {
            let table = if black { &BLACK } else { &WHITE };
            let mut code = |index: usize| self.0 += &format!("{:b}", table[index])[1..];
            while length >= 2560 {
                code(103);
                length -= 2560;
            }
            if length >= 64 {
                code(63 + length / 64);
            }
            code(length % 64);
        }

        fn line_1d(&mut self, line: &[bool]) {
            let (mut at, mut black) = (0, false);
            while at < line.len() {
                let end = (at..line.len()).find(|x| line[*x] != black).unwrap_or(line.len());
                self.run(black, end - at);
                (at, black) = (end, !black);
            }
        }

        pub fn line_2d(&mut self, line: &[bool], above: &[bool]) {
            let width = line.len();
            let get = |l: &[bool], x: isize| x >= 0 && l[x as usize];
            let change = |l: &[bool], from: isize, black: bool| {
                (from.max(0) as usize..width).find(|x| l[*x] != black && get(l, *x as isize - 1) == black).unwrap_or(width)
            };
            let (mut at, mut black) = (-1isize, false);
            while at < width as isize {
                let next = |l: &[bool], from: usize| (from..width).find(|x| l[*x] != l[from]).unwrap_or(width);
                let a1 = if at < 0 { change(line, 0, false) } else { (at as usize..width).find(|x| line[*x] != black).unwrap_or(width) };
                let b1 = change(above, at + 1, black);
                let b2 = if b1 < width { next(above, b1) } else { width };
                if b2 < a1 {
                    self.0 += "0001";
                    at = b2 as isize;
                } else if a1.abs_diff(b1) <= 3 {
                    self.0 += ["0000010", "000010", "010", "1", "011", "000011", "0000011"][a1 + 3 - b1];
                    at = a1 as isize;
                    black = !black;
                } else {
                    let a2 = if a1 < width { next(line, a1) } else { width };
                    self.0 += "001";
                    self.run(black, a1 - at.max(0) as usize);
                    self.run(!black, a2 - a1);
                    at = a2 as isize;
                }
            }
        }

        pub fn bytes(&self) -> Vec<u8> {
            self.0.as_bytes().chunks(8).map(|c| c.iter().enumerate().fold(0, |b, (i, v)| b | (v - b'0') << (7 - i))).collect()
        }

        fn align(&mut self) {
            while self.0.len() % 8 > 0 {
                self.0.push('0');
            }
        }
    }

    pub fn page(width: usize, height: usize, seed: u64) -> Vec<Vec<bool>> {
        let mut random = Random(seed);
        let mut rows = vec![vec![false; width]];
        for _ in 0..height {
            let mut row = rows[rows.len() - 1].clone();
            for _ in 0..random.below(3) {
                let (from, length) = (random.below(width), random.below(width));
                let value = random.below(2) == 0;
                row[from..(from + length).min(width)].fill(value);
            }
            rows.push(row);
        }
        rows.split_off(1)
    }

    pub fn pack(rows: &[Vec<bool>]) -> Vec<u8> {
        rows.iter().flat_map(|r| r.chunks(8).map(|c| c.iter().enumerate().fold(0, |b, (i, v)| b | u8::from(*v) << (7 - i)))).collect()
    }

    fn encode(rows: &[Vec<bool>], k: i32, eol: bool, align: bool, end: bool) -> Vec<u8> {
        let mut out = Writer::default();
        let mut above = vec![false; rows[0].len()];
        for (y, row) in rows.iter().enumerate() {
            if align {
                out.align();
            }
            if eol {
                out.0 += "000000000001";
            }
            let flat = k == 0 || k > 0 && y as i32 % k == 0;
            if k > 0 {
                out.0 += if flat { "1" } else { "0" };
            }
            if flat {
                out.line_1d(row);
            } else {
                out.line_2d(row, &above);
            }
            above.clone_from(row);
        }
        if end {
            let mark = if k > 0 { "0000000000011" } else { "000000000001" };
            out.0 += &mark.repeat(if k < 0 { 2 } else { 6 });
        }
        out.bytes()
    }

    #[test]
    fn code_tables_are_prefix_free() {
        for codes in [WHITE, BLACK] {
            for (i, a) in codes.iter().enumerate() {
                for (j, b) in codes.iter().enumerate() {
                    let (la, lb) = (a.ilog2(), b.ilog2());
                    assert!(i == j || la > lb || b >> (lb - la) != *a);
                }
            }
        }
    }

    #[test]
    fn every_scheme_round_trips() {
        for (width, seed) in [(1, 1), (8, 2), (61, 3), (300, 4), (6000, 5)] {
            let rows = page(width, 40, seed);
            for k in [-1, 0, 4] {
                for (eol, align, end) in [(true, false, true), (true, true, true), (false, false, true), (false, true, false)] {
                    let eol = eol && k >= 0;
                    let data = encode(&rows, k, eol, align, end);
                    let params = Params { k, columns: width, rows: 40, black_is_1: true, byte_align: align };
                    let (bitmap, complete) = decode(&data, &params).unwrap();
                    assert!(complete, "{width} {k} {eol} {align} {end}");
                    assert_eq!(bitmap.data, pack(&rows), "{width} {k} {eol} {align} {end}");
                    if end {
                        let (open, complete) = decode(&data, &Params { rows: 0, ..params }).unwrap();
                        assert_eq!((open, complete), (bitmap, true), "{width} {k} {eol} {align}");
                    }
                }
            }
        }
    }

    #[test]
    fn polarity_and_damage() {
        let rows = page(64, 30, 9);
        let data = encode(&rows, 0, true, false, true);
        let params = Params { columns: 64, rows: 30, ..Params::default() };
        let (bitmap, _) = decode(&data, &params).unwrap();
        assert_eq!(bitmap.data, pack(&rows).iter().map(|b| !b).collect::<Vec<u8>>());
        // 三类有行结束码：中间坏一行，后面的还能对上。
        let mut broken = data.clone();
        let middle = broken.len() / 2;
        broken[middle] ^= 0xff;
        let (partial, _) = decode(&broken, &params).unwrap();
        assert_eq!(partial.data[..64], bitmap.data[..64]);
        assert!(partial.data.windows(48).any(|w| *w == bitmap.data[21 * 8..27 * 8]));
        let (short, complete) = decode(&data[..20], &params).unwrap();
        assert!(!complete && short.height == 30);
    }

    #[test]
    fn bad_input() {
        let rows = page(90, 30, 6);
        assert_eq!(decode(&[], &Params { columns: 0, ..Params::default() }).unwrap_err(), Error::Invalid("尺寸或通道数"));
        assert_eq!(decode(&[], &Params { columns: 1 << 40, ..Params::default() }).unwrap_err(), Error::TooLarge);
        for k in [-1, 0, 3] {
            for rows_known in [0, 30] {
                let params = Params { k, columns: 90, rows: rows_known, ..Params::default() };
                mutate(&encode(&rows, k, k >= 0, false, true), 4000, 3, |data| {
                    drop(decode(data, &params));
                    drop(decode_mmr(data, 90, 30));
                });
            }
        }
    }
}
