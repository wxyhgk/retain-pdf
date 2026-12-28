//! `str.isalpha()`、`str.casefold()` 和 `unicodedata.normalize`，数据和 Python 3.11 一样（Unicode 14），第一次用到时解开。
use crate::unicode_tables as tables;
use std::borrow::Cow;
use std::collections::HashMap;
use std::sync::LazyLock;

fn varints(data: &'static [u8]) -> impl Iterator<Item = u32> {
    let mut data = data.iter();
    std::iter::from_fn(move || {
        let (mut value, mut shift) = (0, 0);
        loop {
            let byte = u32::from(*data.next()?);
            value |= (byte & 127) << shift;
            shift += 7;
            if byte < 128 {
                return Some(value);
            }
        }
    })
}

fn zigzag(value: u32) -> i32 {
    (value >> 1) as i32 ^ -((value & 1) as i32)
}

/// `char.isalpha()`
pub fn is_alpha(char: char) -> bool {
    static EDGES: LazyLock<Vec<u32>> = LazyLock::new(|| {
        varints(&tables::ALPHA)
            .scan(0, |at, step| {
                *at += step;
                Some(*at)
            })
            .collect()
    });
    if char.is_ascii() {
        return char.is_ascii_alphabetic();
    }
    EDGES.partition_point(|edge| *edge <= u32::from(char)) % 2 == 1
}

/// `char.isalnum()`
pub fn is_alnum(char: char) -> bool {
    is_alpha(char) || char.is_numeric()
}

/// `text.isupper()`
pub fn is_upper(text: &str) -> bool {
    // 有小写形式、自己又不是大写的，是「ǅ」这种标题写法。
    let is_other = |char: char| char.is_lowercase() || !(char.is_uppercase() || char.to_lowercase().eq([char]));
    text.contains(char::is_uppercase) && !text.contains(is_other)
}

/// `text.islower()`
pub fn is_lower(text: &str) -> bool {
    text.contains(char::is_lowercase) && !text.contains(|char: char| char.is_uppercase() || !char.to_lowercase().eq([char]))
}

/// `text.casefold()`
pub fn casefold(text: &str) -> String {
    /// 和逐字小写不一样的字，每一项是「字」接「折成什么」。
    static FOLDS: LazyLock<HashMap<char, &'static str>> = LazyLock::new(|| {
        let item = |item: &'static str| item.chars().next().map(|char| (char, &item[char.len_utf8()..]));
        include_str!("casefold.txt").split_ascii_whitespace().filter_map(item).collect()
    });
    let mut out = String::with_capacity(text.len());
    for char in text.chars() {
        match char {
            '\0'..='\x7f' => out.push(char.to_ascii_lowercase()),
            // 切罗基文折成大写
            '\u{13a0}'..='\u{13f5}' => out.push(char),
            '\u{13f8}'..='\u{13fd}' => out.extend(char::from_u32(char as u32 - 8)),
            '\u{ab70}'..='\u{abbf}' => out.extend(char::from_u32(char as u32 - 0xab70 + 0x13a0)),
            _ => match FOLDS.get(&char) {
                Some(fold) => out.push_str(fold),
                None => out.extend(char.to_lowercase()),
            },
        }
    }
    out
}

struct Data {
    /// （第一个字，最后一个字，组合类），从小到大。
    combining: Vec<(u32, u32, u8)>,
    /// 字 → （是不是兼容分解，分解成什么）
    decomposition: HashMap<char, (bool, Box<[char]>)>,
    composition: HashMap<(char, char), char>,
}

static DATA: LazyLock<Data> = LazyLock::new(|| {
    let (mut combining, mut end) = (Vec::new(), 0);
    let mut data = varints(&tables::COMBINING);
    while let (Some(gap), Some(count), Some(kind)) = (data.next(), data.next(), data.next()) {
        let first = end + gap;
        end = first + count - 1;
        combining.push((first, end, kind as u8));
    }
    let (mut decomposition, mut composition) = (HashMap::new(), HashMap::new());
    let (mut code, mut before) = (0, Vec::<u32>::new());
    let mut data = varints(&tables::DECOMPOSITION);
    while let (Some(gap), Some(shape)) = (data.next(), data.next()) {
        code += gap;
        let mut parts: Vec<u32> = Vec::new();
        for index in 0..(shape >> 2) as usize {
            let old = before.get(index).or(parts.last()).copied().unwrap_or(0);
            parts.push(old.wrapping_add_signed(zigzag(data.next().unwrap_or(0))));
        }
        let chars: Box<[char]> = parts.iter().filter_map(|part| char::from_u32(*part)).collect();
        if let Some(whole) = char::from_u32(code) {
            if let (true, [first, second]) = (shape & 2 != 0, &*chars) {
                composition.insert((*first, *second), whole);
            }
            decomposition.insert(whole, (shape & 1 != 0, chars));
        }
        before = parts;
    }
    Data { combining, decomposition, composition }
});

impl Data {
    fn class(&self, char: char) -> u8 {
        let code = u32::from(char);
        match self.combining.get(self.combining.partition_point(|(_, last, _)| *last < code)) {
            Some((first, _, kind)) if *first <= code => *kind,
            _ => 0,
        }
    }

    fn decompose(&self, char: char, compat: bool, out: &mut Vec<char>) {
        if let Some((is_compat, parts)) = self.decomposition.get(&char) {
            if compat || !is_compat {
                parts.iter().for_each(|part| self.decompose(*part, compat, out));
                return;
            }
        }
        match hangul::split(char) {
            Some(parts) => out.extend(parts.into_iter().flatten()),
            None => out.push(char),
        }
    }

    fn compose(&self, first: char, second: char) -> Option<char> {
        self.composition.get(&(first, second)).copied().or_else(|| hangul::join(first, second))
    }
}

/// 谚文音节按公式拆合。
mod hangul {
    const S: u32 = 0xAC00;
    const L: u32 = 0x1100;
    const V: u32 = 0x1161;
    const T: u32 = 0x11A7;

    pub fn split(char: char) -> Option<[Option<char>; 3]> {
        let index = u32::from(char).checked_sub(S).filter(|index| *index < 11172)?;
        let tail = (index % 28 > 0).then(|| char::from_u32(T + index % 28)).flatten();
        Some([char::from_u32(L + index / 588), char::from_u32(V + index % 588 / 28), tail])
    }

    pub fn join(first: char, second: char) -> Option<char> {
        let (first, second) = (u32::from(first), u32::from(second));
        if (L..L + 19).contains(&first) && (V..V + 21).contains(&second) {
            return char::from_u32(S + ((first - L) * 21 + second - V) * 28);
        }
        let open = (S..S + 11172).contains(&first) && (first - S).is_multiple_of(28);
        (open && (T + 1..T + 28).contains(&second)).then(|| char::from_u32(first + second - T)).flatten()
    }
}

/// `unicodedata.normalize("NFC", text)`
pub fn nfc(text: &str) -> Cow<'_, str> {
    normalize(text, false)
}

/// `unicodedata.normalize("NFKC", text)`
pub fn nfkc(text: &str) -> Cow<'_, str> {
    normalize(text, true)
}

/// `unicodedata.normalize("NFKD", text)`
pub fn nfkd(text: &str) -> String {
    decomposed(text, true).into_iter().map(|(char, _)| char).collect()
}

/// `unicodedata.combining(char)`
pub fn combining(char: char) -> u8 {
    DATA.class(char)
}

/// 拆开、按组合类排好的字，带上组合类。
fn decomposed(text: &str, compat: bool) -> Vec<(char, u8)> {
    let data = &*DATA;
    let mut chars = Vec::with_capacity(text.len());
    text.chars().for_each(|char| data.decompose(char, compat, &mut chars));
    let mut out: Vec<(char, u8)> = chars.into_iter().map(|char| (char, data.class(char))).collect();
    out.chunk_by_mut(|a, b| a.1 != 0 && b.1 != 0).for_each(|run| run.sort_by_key(|(_, class)| *class));
    out
}

fn normalize(text: &str, compat: bool) -> Cow<'_, str> {
    // U+00A0 以下没有能分解的；U+0300 以下没有组合字符。
    if text.chars().all(|char| char < '\u{a0}' || !compat && char < '\u{300}') {
        return Cow::Borrowed(text);
    }
    let data = &*DATA;
    let chars = decomposed(text, compat);
    let mut out: Vec<char> = Vec::with_capacity(chars.len());
    // 正在往上合的起始字在哪、它后面留下的最后一个字的组合类。
    let (mut starter, mut last) = (None::<usize>, 0);
    for (char, class) in chars {
        if let Some(at) = starter {
            let blocked = out.len() > at + 1 && last >= class;
            if !blocked {
                if let Some(joined) = data.compose(out[at], char) {
                    out[at] = joined;
                    continue;
                }
            }
        }
        if class == 0 {
            starter = Some(out.len());
        }
        last = class;
        out.push(char);
    }
    Cow::Owned(out.into_iter().collect())
}

#[cfg(test)]
mod tests {
    use super::{casefold, is_alnum, is_lower, is_upper};

    #[test]
    fn casefold_is_not_just_lowercase() {
        assert_eq!(casefold("Straße ΣΟΦΟΣ ς µ ﬃ ŉ İ"), "strasse σοφοσ σ μ ffi ʼn i\u{307}");
        // 切罗基文往大写折。
        assert_eq!(casefold("Ꭰ ꭰ ᏸ"), "Ꭰ Ꭰ Ᏸ");
        assert_eq!(casefold("ᾳ ᾼ ᾲ ẞ ᲀ"), "αι αι ὰι ss в");
    }

    #[test]
    fn case_needs_a_cased_letter_and_no_other_case() {
        assert!(is_upper("AB-12") && is_upper("Ğ") && !is_upper("12") && !is_upper("Ab") && !is_upper("Aǅ"));
        assert!(is_lower("ab-12中") && !is_lower("中") && !is_lower("aB") && !is_lower("aǅ"));
        assert!("a中²Ⅳ٣".chars().all(is_alnum) && !"_ .".chars().any(is_alnum));
    }
}
