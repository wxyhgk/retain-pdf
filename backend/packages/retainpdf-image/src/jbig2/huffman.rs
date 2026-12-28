//! JBIG2 的哈夫曼表：标准表（T.88 附录 B）、文件自带的表，以及按位读数。
use crate::{Error, Result};

/// 一行：起点、码长、后面跟几位。跟 32 位的是两头的开口：`Low` 从起点往下，其余往上。
#[derive(Clone, Copy, PartialEq)]
enum Kind {
    Up,
    Low,
    OutOfBand,
}

struct Line {
    low: i32,
    length: u8,
    extra: u8,
    kind: Kind,
}

pub(crate) struct Table {
    lines: Vec<Line>,
    /// 按码长、再按行号排好的行号；每种码长有几个。
    order: Vec<usize>,
    counts: [u32; 33],
}

const OPEN: u8 = 32;
/// 标准表里用来标记“往下开口”和“带外值”的位数。
const LOW: u8 = 33;
const OOB: u8 = 34;

/// 标准表 B.1 到 B.15，每行是（起点，码长，跟的位数）。
#[rustfmt::skip]
const STANDARD: [&[(i32, u8, u8)]; 15] = [
    &[(0, 1, 4), (16, 2, 8), (272, 3, 16), (65808, 3, OPEN)],
    &[(0, 1, 0), (1, 2, 0), (2, 3, 0), (3, 4, 3), (11, 5, 6), (75, 6, OPEN), (0, 6, OOB)],
    &[(-256, 8, 8), (0, 1, 0), (1, 2, 0), (2, 3, 0), (3, 4, 3), (11, 5, 6), (-257, 8, LOW), (75, 7, OPEN), (0, 6, OOB)],
    &[(1, 1, 0), (2, 2, 0), (3, 3, 0), (4, 4, 3), (12, 5, 6), (76, 5, OPEN)],
    &[(-255, 7, 8), (1, 1, 0), (2, 2, 0), (3, 3, 0), (4, 4, 3), (12, 5, 6), (-256, 7, LOW), (76, 6, OPEN)],
    &[(-2048, 5, 10), (-1024, 4, 9), (-512, 4, 8), (-256, 4, 7), (-128, 5, 6), (-64, 5, 5), (-32, 4, 5), (0, 2, 7),
      (128, 3, 7), (256, 3, 8), (512, 4, 9), (1024, 4, 10), (-2049, 6, LOW), (2048, 6, OPEN)],
    &[(-1024, 4, 9), (-512, 3, 8), (-256, 4, 7), (-128, 5, 6), (-64, 5, 5), (-32, 4, 5), (0, 4, 5), (32, 5, 5),
      (64, 5, 6), (128, 4, 7), (256, 3, 8), (512, 3, 9), (1024, 3, 10), (-1025, 5, LOW), (2048, 5, OPEN)],
    &[(-15, 8, 3), (-7, 9, 1), (-5, 8, 1), (-3, 9, 0), (-2, 7, 0), (-1, 4, 0), (0, 2, 1), (2, 5, 0), (3, 6, 0),
      (4, 3, 4), (20, 6, 1), (22, 4, 4), (38, 4, 5), (70, 5, 6), (134, 5, 7), (262, 6, 7), (390, 7, 8), (646, 6, 10),
      (-16, 9, LOW), (1670, 9, OPEN), (0, 2, OOB)],
    &[(-31, 8, 4), (-15, 9, 2), (-11, 8, 2), (-7, 9, 1), (-5, 7, 1), (-3, 4, 1), (-1, 3, 1), (1, 3, 1), (3, 5, 1),
      (5, 6, 1), (7, 3, 5), (39, 6, 2), (43, 4, 5), (75, 4, 6), (139, 5, 7), (267, 5, 8), (523, 6, 8), (779, 7, 9),
      (1291, 6, 11), (-32, 9, LOW), (3339, 9, OPEN), (0, 2, OOB)],
    &[(-21, 7, 4), (-5, 8, 0), (-4, 7, 0), (-3, 5, 0), (-2, 2, 2), (2, 5, 0), (3, 6, 0), (4, 7, 0), (5, 8, 0),
      (6, 2, 6), (70, 5, 5), (102, 6, 5), (134, 6, 6), (198, 6, 7), (326, 6, 8), (582, 6, 9), (1094, 6, 10),
      (2118, 7, 11), (-22, 8, LOW), (4166, 8, OPEN), (0, 2, OOB)],
    &[(1, 1, 0), (2, 2, 1), (4, 4, 0), (5, 4, 1), (7, 5, 1), (9, 5, 2), (13, 6, 2), (17, 7, 2), (21, 7, 3), (29, 7, 4),
      (45, 7, 5), (77, 7, 6), (141, 7, OPEN)],
    &[(1, 1, 0), (2, 2, 0), (3, 3, 1), (5, 5, 0), (6, 5, 1), (8, 6, 1), (10, 7, 0), (11, 7, 1), (13, 7, 2), (17, 7, 3),
      (25, 7, 4), (41, 8, 5), (73, 8, OPEN)],
    &[(1, 1, 0), (2, 3, 0), (3, 4, 0), (4, 5, 0), (5, 4, 1), (7, 3, 3), (15, 6, 1), (17, 6, 2), (21, 6, 3), (29, 6, 4),
      (45, 6, 5), (77, 7, 6), (141, 7, OPEN)],
    &[(-2, 3, 0), (-1, 3, 0), (0, 1, 0), (1, 3, 0), (2, 3, 0)],
    &[(-24, 7, 4), (-8, 6, 2), (-4, 5, 1), (-2, 4, 0), (-1, 3, 0), (0, 1, 0), (1, 3, 0), (2, 4, 0), (3, 5, 1),
      (5, 6, 2), (9, 7, 4), (-25, 7, LOW), (25, 7, OPEN)],
];

impl Table {
    fn new(lines: Vec<Line>) -> Self {
        let mut order: Vec<usize> = (0..lines.len()).filter(|i| lines[*i].length > 0).collect();
        order.sort_by_key(|i| lines[*i].length);
        let mut counts = [0; 33];
        order.iter().for_each(|i| counts[usize::from(lines[*i].length.min(32))] += 1);
        Self { lines, order, counts }
    }

    /// 标准表 B.`number`。
    pub fn standard(number: usize) -> Self {
        let line = |&(low, length, extra): &(i32, u8, u8)| match extra {
            LOW => Line { low, length, extra: OPEN, kind: Kind::Low },
            OOB => Line { low, length, extra: 0, kind: Kind::OutOfBand },
            _ => Line { low, length, extra, kind: Kind::Up },
        };
        Self::new(STANDARD[number - 1].iter().map(line).collect())
    }

    /// 只有码长的表，值就是下标（文本区域的符号编号用）。
    pub fn from_lengths(lengths: &[u8]) -> Self {
        let line = |(i, length): (usize, &u8)| Line { low: i as i32, length: *length, extra: 0, kind: Kind::Up };
        Self::new(lengths.iter().enumerate().map(line).collect())
    }

    /// 文件自带的表（T.88 附录 B.2）。
    pub fn parse(data: &[u8]) -> Result<Self> {
        let head = data.get(..9).ok_or(Error::Truncated)?;
        let (length_bits, extra_bits) = (u32::from(head[0] >> 1 & 7) + 1, u32::from(head[0] >> 4 & 7) + 1);
        let int = |at: usize| i32::from_be_bytes([head[at], head[at + 1], head[at + 2], head[at + 3]]);
        let (low, high) = (int(1), int(5));
        let mut bits = Bits { data, pos: 72 };
        let mut lines = Vec::new();
        let mut current = i64::from(low);
        while current < i64::from(high) {
            let length = bits.take(length_bits)?.min(32) as u8;
            let extra = bits.take(extra_bits)?;
            if extra > 32 {
                return Err(Error::Invalid("JBIG2 哈夫曼表"));
            }
            lines.push(Line { low: current as i32, length, extra: extra as u8, kind: Kind::Up });
            current += 1i64 << extra;
        }
        let length = bits.take(length_bits)?.min(32) as u8;
        lines.push(Line { low: low.wrapping_sub(1), length, extra: OPEN, kind: Kind::Low });
        let length = bits.take(length_bits)?.min(32) as u8;
        lines.push(Line { low: high, length, extra: OPEN, kind: Kind::Up });
        if head[0] & 1 == 1 {
            let length = bits.take(length_bits)?.min(32) as u8;
            lines.push(Line { low: 0, length, extra: 0, kind: Kind::OutOfBand });
        }
        Ok(Self::new(lines))
    }

    /// 读一个数；`None` 是带外值。
    pub fn read(&self, bits: &mut Bits<'_>) -> Result<Option<i32>> {
        let (mut code, mut first, mut index) = (0u64, 0u64, 0usize);
        for count in &self.counts[1..] {
            code |= u64::from(bits.take(1)?);
            let count = u64::from(*count);
            if code < first + count {
                let line = &self.lines[self.order[index + (code - first) as usize]];
                let extra = bits.take(u32::from(line.extra))? as i32;
                return Ok(match line.kind {
                    Kind::Up => Some(line.low.wrapping_add(extra)),
                    Kind::Low => Some(line.low.wrapping_sub(extra)),
                    Kind::OutOfBand => None,
                });
            }
            index += count as usize;
            first = (first + count) << 1;
            code <<= 1;
        }
        Err(Error::Invalid("JBIG2 哈夫曼码"))
    }
}

/// 高位在前的位流；`pos` 按位数。
pub(crate) struct Bits<'a> {
    pub data: &'a [u8],
    pub pos: usize,
}

impl<'a> Bits<'a> {
    /// 取最多 32 位。
    pub fn take(&mut self, count: u32) -> Result<u32> {
        let end = self.pos + count as usize;
        if end > self.data.len() * 8 {
            return Err(Error::Truncated);
        }
        let mut value = 0u64;
        for byte in &self.data[self.pos / 8..end.div_ceil(8)] {
            value = value << 8 | u64::from(*byte);
        }
        value >>= end.next_multiple_of(8) - end;
        self.pos = end;
        Ok((value & ((1 << count) - 1)) as u32)
    }

    /// 对齐到字节，取走后面 `size` 个字节。
    pub fn bytes(&mut self, size: usize) -> Result<&'a [u8]> {
        let start = self.pos.div_ceil(8);
        let part = self.data.get(start..start.saturating_add(size)).ok_or(Error::Truncated)?;
        self.pos = (start + size) * 8;
        Ok(part)
    }
}

#[cfg(test)]
pub(crate) mod tests {
    use super::*;

    impl Table {
        /// 测试用：把一个数写成位串。
        pub fn write(&self, value: Option<i32>) -> String {
            let (mut code, mut last) = (0u64, 0u8);
            for i in &self.order {
                let line = &self.lines[*i];
                code <<= line.length - last;
                last = line.length;
                let span = 1i64 << line.extra;
                let offset = match (line.kind, value) {
                    (Kind::OutOfBand, None) => Some(0),
                    (Kind::Up, Some(v)) => Some(i64::from(v) - i64::from(line.low)),
                    (Kind::Low, Some(v)) => Some(i64::from(line.low) - i64::from(v)),
                    _ => None,
                };
                if let Some(offset) = offset.filter(|o| (0..span).contains(o)) {
                    let code = format!("{code:0width$b}", width = usize::from(line.length));
                    let extra = if line.extra > 0 { format!("{offset:0width$b}", width = usize::from(line.extra)) } else { String::new() };
                    return code + &extra;
                }
                code += 1;
            }
            panic!("{value:?} 不在表里")
        }
    }

    #[test]
    fn standard_tables_are_complete() {
        for number in 1..=15 {
            let table = Table::standard(number);
            let used: u64 = table.lines.iter().map(|l| 1u64 << (32 - l.length)).sum();
            assert_eq!(used, 1 << 32, "B.{number}");
            // 各行的取值范围首尾相接。
            let mut ranges: Vec<(i32, i64)> =
                table.lines.iter().filter(|l| l.kind == Kind::Up).map(|l| (l.low, i64::from(l.low) + (1i64 << l.extra))).collect();
            ranges.sort();
            assert!(ranges.windows(2).all(|w| w[0].1 == i64::from(w[1].0)), "B.{number}");
            if let Some(low) = table.lines.iter().find(|l| l.kind == Kind::Low) {
                assert_eq!(low.low + 1, ranges[0].0, "B.{number}");
            }
            for value in [1, 2, 60, 100] {
                if number == 14 && value > 2 {
                    continue;
                }
                let text = table.write(Some(value));
                let data: Vec<u8> = crate::fax::tests::Writer(text.clone()).bytes();
                let mut bits = Bits { data: &data, pos: 0 };
                assert_eq!(table.read(&mut bits), Ok(Some(value)));
                assert_eq!(bits.pos, text.len());
            }
        }
    }
}
