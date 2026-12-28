//! 字符集：忽略大小写在编译时就展开好，匹配时只查表。

use crate::parse::{Fold, Item};
use crate::unicode::{self, case_groups, case_pairs, lower};

const LAST: u32 = 0x10FFFF;
const WORD: u8 = 1;
const DIGIT: u8 = 2;
const SPACE: u8 = 4;
/// 上面三类取反，左移这么多位。
const NOT: u8 = 3;

#[derive(Clone, Copy, PartialEq)]
enum High {
    None,
    All,
    Check,
}

#[derive(PartialEq)]
pub(crate) struct Set {
    ascii: [u64; 2],
    /// 非 ASCII 字符：全不要、全要，还是要细查 `ranges` 和 `classes`。
    high: High,
    ranges: Ranges,
    classes: u8,
    not: bool,
    /// 只缺这一个 ASCII 字符（`.`、`[^>]` 这类），找它就行。
    pub(crate) only_not: Option<u8>,
}

impl Set {
    pub(crate) fn new(items: &[Item], fold: Fold, not: bool) -> Self {
        let (mut ranges, mut beyond, mut classes) = (Vec::new(), Vec::new(), 0u8);
        for item in items {
            match *item {
                // Python 的怪处：字符集里基本平面以外的大写字母，忽略大小写时谁都配不上
                Item::Char(code) if fold == Fold::Unicode && code > 0xFFFF && lower(code) != code => {}
                Item::Char(code) => ranges.push((code, code)),
                Item::Range(low, high) => {
                    ranges.push((low, high));
                    if high > 0xFFFF {
                        beyond.push((low, high));
                    }
                }
                Item::Class(class, ascii) => {
                    let bit = match class.to_ascii_lowercase() {
                        'w' => WORD,
                        'd' => DIGIT,
                        _ => SPACE,
                    };
                    let upper = class.is_ascii_uppercase();
                    if !ascii {
                        classes |= if upper { bit << NOT } else { bit };
                    } else {
                        // \x1c 到 \x1f 只在 Unicode 模式下算空白
                        let separator = |c: u32| bit == SPACE && (0x1C..=0x1F).contains(&c);
                        (0..128)
                            .filter(|c| (in_class(bit, *c) && !separator(*c)) != upper)
                            .for_each(|c| ranges.push((c, c)));
                        if upper {
                            ranges.push((128, LAST));
                        }
                    }
                }
            }
        }
        Self::build(add_cases(ranges, beyond, fold), classes, not)
    }

    /// 单个字（`not` 时是除它以外的）。
    pub(crate) fn char(code: u32, fold: Fold, not: bool) -> Self {
        let code = if fold == Fold::Unicode { lower(code) } else { code };
        Self::build(add_cases(vec![(code, code)], Vec::new(), fold), 0, not)
    }

    pub(crate) fn any(all: bool) -> Self {
        if all {
            Self::build(vec![(0, LAST)], 0, false)
        } else {
            Self::char('\n'.into(), Fold::No, true)
        }
    }

    fn build(ranges: Ranges, classes: u8, not: bool) -> Self {
        let mut merged = normalize(ranges);
        let mut ascii = [0u64; 2];
        for code in 0..128 {
            let found = in_ranges(&merged, code) || in_classes(classes, code);
            if found != not {
                ascii[code as usize / 64] |= 1 << (code % 64);
            }
        }
        merged.retain(|range| range.1 >= 128);
        let full =
            classes & (classes >> NOT) != 0 || merged.first().is_some_and(|(low, high)| *low <= 128 && *high == LAST);
        let high = if full != not && (full || (merged.is_empty() && classes == 0)) {
            High::All
        } else if full || (merged.is_empty() && classes == 0) {
            High::None
        } else {
            High::Check
        };
        let missing = |byte: &u8| ascii[usize::from(byte >> 6)] >> (byte & 63) & 1 == 0;
        let only_not = (0..128)
            .find(missing)
            .filter(|_| high == High::All && (128 - ascii[0].count_ones() - ascii[1].count_ones()) == 1);
        Self { ascii, high, ranges: merged, classes, not, only_not }
    }

    /// 什么都不含。
    pub(crate) fn empty() -> Self {
        Self::build(Vec::new(), 0, false)
    }

    /// 把 `other` 并进来，宁多勿漏。
    pub(crate) fn add(&mut self, other: Self) {
        self.ascii[0] |= other.ascii[0];
        self.ascii[1] |= other.ascii[1];
        self.high = match (self.high, other.high) {
            (High::All, _) | (_, High::All) => High::All,
            (_, High::Check) if other.not => High::All,
            (High::None, High::None) => High::None,
            _ => High::Check,
        };
        self.classes |= other.classes;
        self.ranges = normalize([std::mem::take(&mut self.ranges), other.ranges].concat());
    }

    /// 有没有哪个字符不在里面。
    pub(crate) fn is_full(&self) -> bool {
        self.high == High::All && self.ascii == [u64::MAX; 2]
    }

    /// 不止一个字符（忽略大小写的单个字有没有别的写法）。
    pub(crate) fn is_cased(&self) -> bool {
        let one = |low: u32, high: u32| u32::from(low != high);
        let ascii = self.ascii[0].count_ones() + self.ascii[1].count_ones();
        ascii + self.ranges.iter().map(|(low, high)| 1 + one(*low, *high)).sum::<u32>() > 1
    }

    pub(crate) fn has_ascii(&self, byte: u8) -> bool {
        self.ascii[usize::from(byte >> 6)] >> (byte & 63) & 1 == 1
    }

    pub(crate) fn has_high(&self, code: u32) -> bool {
        match self.high {
            High::None => false,
            High::All => true,
            High::Check => {
                let found = in_ranges(&self.ranges, code) || in_classes(self.classes, code);
                found != self.not
            }
        }
    }

    /// 非 ASCII 字符全在里面：整段跳过时不用解码。
    pub(crate) fn has_all_high(&self) -> bool {
        self.high == High::All
    }

    /// 里面的字符 UTF-8 编码可能的首字节，宁多勿漏。
    pub(crate) fn first_bytes(&self) -> Box<[bool; 256]> {
        let mut out = Box::new([false; 256]);
        (0..128).filter(|byte| self.has_ascii(*byte)).for_each(|byte| out[usize::from(byte)] = true);
        let mut add = |low: u32, high: u32| {
            if high >= 128 {
                out[lead_byte(low.max(128))..=lead_byte(high)].fill(true);
            }
        };
        if self.high == High::None {
            return out;
        }
        if self.high == High::All || self.not || self.classes & !(DIGIT | SPACE) != 0 {
            add(128, LAST);
            return out;
        }
        self.ranges.iter().for_each(|range| add(range.0, range.1));
        for (bit, class) in [(DIGIT, &unicode::DIGIT), (SPACE, &unicode::SPACE)] {
            if self.classes & bit != 0 {
                class.ranges().for_each(|range| add(range.0, range.1));
            }
        }
        out
    }
}

fn lead_byte(code: u32) -> usize {
    (match code {
        0..=0x7F => code,
        0x80..=0x7FF => 0xC0 | code >> 6,
        0x800..=0xFFFF => 0xE0 | code >> 12,
        _ => 0xF0 | code >> 18,
    }) as usize
}

fn in_class(bit: u8, code: u32) -> bool {
    match bit {
        WORD => unicode::is_word(code),
        DIGIT => unicode::DIGIT.has(code),
        _ => unicode::SPACE.has(code),
    }
}

fn in_classes(classes: u8, code: u32) -> bool {
    [WORD, DIGIT, SPACE]
        .into_iter()
        .any(|bit| (classes & bit != 0 && in_class(bit, code)) || (classes & bit << NOT != 0 && !in_class(bit, code)))
}

type Ranges = Vec<(u32, u32)>;

/// 排好序，相连的并起来。
fn normalize(mut ranges: Ranges) -> Ranges {
    ranges.sort_unstable();
    let mut merged = Ranges::new();
    for (low, high) in ranges {
        match merged.last_mut() {
            Some(last) if low <= last.1.saturating_add(1) => last.1 = last.1.max(high),
            _ => merged.push((low, high)),
        }
    }
    merged
}

fn in_ranges(ranges: &[(u32, u32)], code: u32) -> bool {
    ranges.get(ranges.partition_point(|range| range.1 < code)).is_some_and(|range| range.0 <= code)
}

/// 把忽略大小写时等价的字符补进区间。字符类不用管：大小写不影响它们。
///
/// `beyond` 是伸到基本平面以外的区间，Python 对它们另有一套：不管是不是 ASCII 模式，都拿文字的大写去比。
fn add_cases(ranges: Ranges, beyond: Ranges, fold: Fold) -> Ranges {
    /// 大写排在后面、又不是它们大小写对里的那个。
    const LATER_UPPER: [(u32, u32); 8] = [
        (0xB5, 0x39C),
        (0x149, 0x2BC),
        (0x345, 0x399),
        (0x390, 0x399),
        (0x1C88, 0xA64A),
        (0x1FB2, 0x1FBA),
        (0x1FC2, 0x1FCA),
        (0x1FF2, 0x1FFA),
    ];
    // 小写再大写回不到自己的
    let one_way = |code: u32| {
        matches!(code, 0x130 | 0x3F4 | 0x1E9E | 0x1F88..=0x1F8F | 0x1F98..=0x1F9F | 0x1FA8..=0x1FAF
            | 0x1FBC | 0x1FCC | 0x1FFC | 0x2126 | 0x212A | 0x212B)
    };
    if fold == Fold::No {
        return ranges;
    }
    let mut out = normalize(ranges);
    let beyond = normalize(beyond);
    let mut more: Ranges =
        LATER_UPPER.iter().filter(|pair| in_ranges(&beyond, pair.1)).map(|pair| (pair.0, pair.0)).collect();
    if fold == Fold::Ascii {
        for code in (65..=90).filter(|code| in_ranges(&out, *code) || in_ranges(&out, code + 32)) {
            more.extend([(code, code), (code + 32, code + 32)]);
        }
    }
    // 先补小写，再补小写的等价字，最后把小写在里面的大写都补上
    let lowered = |pair: &(u32, u32)| match fold {
        Fold::Ascii => in_ranges(&beyond, pair.0) && !one_way(pair.0),
        _ => in_ranges(&out, pair.0),
    };
    more.extend(case_pairs().filter(lowered).map(|pair| (pair.1, pair.1)));
    out.extend(more);
    out = normalize(out);
    if fold == Fold::Unicode {
        let groups = case_groups().iter().filter(|group| group.iter().any(|code| in_ranges(&out, *code)));
        let more: Ranges = groups.flatten().map(|code| (*code, *code)).collect();
        out.extend(more);
        out = normalize(out);
        let uppers: Ranges = case_pairs().filter(|pair| in_ranges(&out, pair.1)).map(|pair| (pair.0, pair.0)).collect();
        out.extend(uppers);
    }
    out
}
