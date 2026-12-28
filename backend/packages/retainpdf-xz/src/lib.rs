//! xz（LZMA2）解压。给编译进程序的数据文件用：比 Deflate 再小三成。
//!
//! 只认 `xz` 命令默认写出来的样子（一个 LZMA2 过滤器），不核对校验和；坏数据报错，不会 panic。
#![forbid(unsafe_code)]

use std::fmt;

#[derive(Debug, PartialEq, Eq)]
pub struct Error(&'static str);

impl fmt::Display for Error {
    fn fmt(&self, out: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(out, "xz: {}", self.0)
    }
}

impl std::error::Error for Error {}

type Result<T> = std::result::Result<T, Error>;

const CUT: Error = Error("data ends early");

pub fn decode(data: &[u8]) -> Result<Vec<u8>> {
    if data.get(..6) != Some(b"\xfd7zXZ\0") {
        return Err(Error("not an xz file"));
    }
    // 每块后面校验和的长度，由第二个标志字节定
    let check = match data.get(7).ok_or(CUT)? & 15 {
        0 => 0,
        kind => 4 << ((kind - 1) / 3),
    };
    let mut at = 12;
    let mut out = Vec::new();
    loop {
        // 0 是索引，数据到头了
        let header = match data.get(at).ok_or(CUT)? {
            0 => return Ok(out),
            size => (usize::from(*size) + 1) * 4,
        };
        block_header(data.get(at..at + header).ok_or(CUT)?)?;
        at += header;
        let used = Lzma2::default().decode(data.get(at..).ok_or(CUT)?, &mut out)?;
        at += used.next_multiple_of(4) + check;
    }
}

/// 只确认是单独一个 LZMA2，字典大小用不上：整份输出都在内存里。
fn block_header(header: &[u8]) -> Result<()> {
    let flags = *header.get(1).ok_or(CUT)?;
    let mut rest = header.get(2..).ok_or(CUT)?.iter();
    // 压缩前后的大小，写不写看标志；变长整数，最高位是 1 就还有
    for _ in 0..(flags >> 6).count_ones() {
        rest.by_ref().find(|byte| **byte < 0x80).ok_or(CUT)?;
    }
    if flags & 3 != 0 || rest.next() != Some(&0x21) {
        return Err(Error("unsupported filter"));
    }
    Ok(())
}

/// 概率模型：11 位的定点数，从一半开始。
const HALF: u16 = 1 << 10;

/// 区间解码器。读过头当作 0，最后按长度核对。
struct Coder<'a> {
    data: std::slice::Iter<'a, u8>,
    range: u32,
    code: u32,
}

impl<'a> Coder<'a> {
    fn new(data: &'a [u8]) -> Result<Self> {
        // 第一个字节总是 0
        let code = data.get(1..5).ok_or(CUT)?.iter().fold(0, |code, byte| code << 8 | u32::from(*byte));
        Ok(Self { data: data[5..].iter(), range: u32::MAX, code })
    }

    fn refill(&mut self) {
        if self.range < 1 << 24 {
            self.range <<= 8;
            self.code = self.code << 8 | self.data.next().map_or(0, |byte| u32::from(*byte));
        }
    }

    fn bit(&mut self, odds: &mut u16) -> usize {
        self.refill();
        let bound = (self.range >> 11) * u32::from(*odds);
        if self.code < bound {
            self.range = bound;
            *odds += (2048 - *odds) >> 5;
            0
        } else {
            self.range -= bound;
            self.code -= bound;
            *odds -= *odds >> 5;
            1
        }
    }

    /// 高位在前的 `bits` 位数，每个前缀一个概率。
    fn tree(&mut self, odds: &mut [u16], bits: u32) -> usize {
        let top = 1 << bits;
        let mut node = 1;
        while node < top {
            node = node << 1 | self.bit(&mut odds[node]);
        }
        node - top
    }

    /// 低位在前。`offset` 是第一个概率的位置减一。
    fn reverse_tree(&mut self, odds: &mut [u16], offset: usize, bits: u32) -> usize {
        let (mut node, mut value) = (1, 0);
        for index in 0..bits {
            let bit = self.bit(&mut odds[offset + node]);
            node = node << 1 | bit;
            value |= bit << index;
        }
        value
    }

    fn even_bits(&mut self, count: u32) -> usize {
        (0..count).fold(0, |value, _| {
            self.refill();
            self.range >>= 1;
            let bit = self.code >= self.range;
            if bit {
                self.code -= self.range;
            }
            value << 1 | usize::from(bit)
        })
    }
}

struct Lengths {
    choice: [u16; 2],
    low: [[u16; 8]; 16],
    middle: [[u16; 8]; 16],
    high: [u16; 256],
}

impl Lengths {
    const NEW: Self = Self { choice: [HALF; 2], low: [[HALF; 8]; 16], middle: [[HALF; 8]; 16], high: [HALF; 256] };

    /// 减去最短长度 2 以后的长度。
    fn decode(&mut self, coder: &mut Coder<'_>, place: usize) -> usize {
        if coder.bit(&mut self.choice[0]) == 0 {
            coder.tree(&mut self.low[place], 3)
        } else if coder.bit(&mut self.choice[1]) == 0 {
            8 + coder.tree(&mut self.middle[place], 3)
        } else {
            16 + coder.tree(&mut self.high, 8)
        }
    }
}

/// 一段字面量、匹配交替的数据的全部概率。
struct Model {
    /// 最近几步是字面量还是匹配，0 到 11。
    state: usize,
    /// 最近用过的四个距离，都减了一。
    recent: [usize; 4],
    is_match: [[u16; 16]; 12],
    is_repeat: [u16; 12],
    /// 重复的是第几个距离。
    repeat: [[u16; 12]; 3],
    is_long: [[u16; 16]; 12],
    lengths: Lengths,
    repeat_lengths: Lengths,
    slots: [[u16; 64]; 4],
    middle: [u16; 115],
    align: [u16; 16],
    literals: Vec<[u16; 0x300]>,
}

impl Model {
    fn new(literal_bits: u32) -> Self {
        Self {
            state: 0,
            recent: [0; 4],
            is_match: [[HALF; 16]; 12],
            is_repeat: [HALF; 12],
            repeat: [[HALF; 12]; 3],
            is_long: [[HALF; 16]; 12],
            lengths: Lengths::NEW,
            repeat_lengths: Lengths::NEW,
            slots: [[HALF; 64]; 4],
            middle: [HALF; 115],
            align: [HALF; 16],
            literals: vec![[HALF; 0x300]; 1 << literal_bits],
        }
    }

    fn distance(&mut self, coder: &mut Coder<'_>, length: usize) -> usize {
        let slot = coder.tree(&mut self.slots[length.min(3)], 6);
        if slot < 4 {
            return slot;
        }
        let bits = (slot >> 1) as u32 - 1;
        let base = (2 | slot & 1) << bits;
        if slot < 14 {
            base + coder.reverse_tree(&mut self.middle, base - slot, bits)
        } else {
            base + (coder.even_bits(bits - 4) << 4) + coder.reverse_tree(&mut self.align, 0, 4)
        }
    }
}

/// `lc`、`lp`、`pb`：字面量的概率看前一个字节的高几位、位置的低几位，别的概率看位置的低几位。
#[derive(Clone, Copy, Default)]
struct Context {
    previous: u32,
    literal_place: u32,
    place: u32,
}

#[derive(Default)]
struct Lzma2 {
    context: Context,
    model: Option<Model>,
    /// 输出里字典从哪儿开始，不许引用它前面的。
    start: usize,
}

impl Lzma2 {
    /// 返回用掉多少字节。
    fn decode(mut self, data: &[u8], out: &mut Vec<u8>) -> Result<usize> {
        self.start = out.len();
        let mut at = 0;
        loop {
            let head = |index: usize| data.get(at + index).copied().map(usize::from).ok_or(CUT);
            let control = head(0)?;
            if control == 0 {
                return Ok(at + 1);
            }
            let size = (head(1)? << 8 | head(2)?) + 1;
            if control == 1 || control >= 0xe0 {
                self.start = out.len();
            }
            if control < 0x80 {
                if control > 2 {
                    return Err(Error("bad chunk"));
                }
                out.extend_from_slice(data.get(at + 3..at + 3 + size).ok_or(CUT)?);
                at += 3 + size;
                continue;
            }
            let (unpacked, packed) = (size + ((control & 31) << 16), (head(3)? << 8 | head(4)?) + 1);
            at += 5;
            if control >= 0xc0 {
                let properties = u32::from(*data.get(at).ok_or(CUT)?);
                at += 1;
                self.context = Context { previous: properties % 9, literal_place: properties / 9 % 5, place: properties / 45 };
                if self.context.place > 4 || self.context.previous + self.context.literal_place > 4 {
                    return Err(Error("bad properties"));
                }
            }
            if control >= 0xa0 {
                self.model = Some(Model::new(self.context.previous + self.context.literal_place));
            }
            let coder = Coder::new(data.get(at..at + packed).ok_or(CUT)?)?;
            self.chunk(coder, out, unpacked)?;
            at += packed;
        }
    }

    fn chunk(&mut self, mut coder: Coder<'_>, out: &mut Vec<u8>, size: usize) -> Result<()> {
        let Context { previous, literal_place, place } = self.context;
        let start = self.start;
        let model = self.model.as_mut().ok_or(Error("bad chunk"))?;
        let end = out.len() + size;
        while out.len() < end {
            let position = out.len() - start;
            let here = position & ((1 << place) - 1);
            let state = model.state;
            if coder.bit(&mut model.is_match[state][here]) == 0 {
                let before = if position == 0 { 0 } else { usize::from(out[out.len() - 1]) };
                let context = (position & ((1 << literal_place) - 1)) << previous | before >> (8 - previous);
                let odds = &mut model.literals[context];
                let mut symbol = 1;
                if state >= 7 {
                    // 刚匹配完：和匹配到的下一个字节比着猜，直到有一位不同
                    let mut expected = usize::from(*out.get(out.len().wrapping_sub(model.recent[0] + 1)).ok_or(Error("bad distance"))?);
                    while symbol < 0x100 {
                        let guess = expected >> 7 & 1;
                        expected <<= 1;
                        let bit = coder.bit(&mut odds[(1 + guess) * 0x100 + symbol]);
                        symbol = symbol << 1 | bit;
                        if bit != guess {
                            break;
                        }
                    }
                }
                while symbol < 0x100 {
                    symbol = symbol << 1 | coder.bit(&mut odds[symbol]);
                }
                out.push(symbol as u8);
                model.state = match state {
                    0..=3 => 0,
                    4..=9 => state - 3,
                    _ => state - 6,
                };
                continue;
            }
            let after_literal = state < 7;
            let length = if coder.bit(&mut model.is_repeat[state]) == 0 {
                let length = model.lengths.decode(&mut coder, here);
                let distance = model.distance(&mut coder, length);
                model.recent.rotate_right(1);
                model.recent[0] = distance;
                model.state = if after_literal { 7 } else { 10 };
                length + 2
            } else {
                let mut which = 0;
                while which < 3 && coder.bit(&mut model.repeat[which][state]) == 1 {
                    which += 1;
                }
                if which == 0 && coder.bit(&mut model.is_long[state][here]) == 0 {
                    model.state = if after_literal { 9 } else { 11 };
                    1
                } else {
                    model.recent[..=which].rotate_right(1);
                    model.state = if after_literal { 8 } else { 11 };
                    model.repeat_lengths.decode(&mut coder, here) + 2
                }
            };
            let distance = model.recent[0] + 1;
            if distance > position || length > end - out.len() {
                return Err(Error("bad distance"));
            }
            for _ in 0..length {
                out.push(out[out.len() - distance]);
            }
        }
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    /// `python3 -c 'print("原子发出光。"*3+"Atoms emit light. "*9)' | xz -9`
    const SMALL: &[u8] = include_bytes!("../tests/small.xz");

    #[test]
    fn it_reads_what_the_xz_command_writes() {
        let text = decode(SMALL).unwrap();
        assert_eq!(String::from_utf8(text).unwrap(), format!("{}{}\n", "原子发出光。".repeat(3), "Atoms emit light. ".repeat(9)));
    }

    #[test]
    fn damaged_data_is_an_error_or_garbage_but_never_a_panic() {
        assert_eq!(decode(b"PK\x03\x04"), Err(Error("not an xz file")));
        for cut in 0..SMALL.len() - 12 {
            _ = decode(&SMALL[..cut]);
        }
        for at in 6..SMALL.len() {
            for flip in [1, 0x40, 0xff] {
                let mut data = SMALL.to_vec();
                data[at] ^= flip;
                _ = decode(&data);
            }
        }
    }
}
