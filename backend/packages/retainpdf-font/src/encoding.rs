//! 字形名和 Unicode 的对照（Adobe Glyph List）、PDF 的几套标准编码。
//!
//! 全部名字压成一个文件 `names.bin`（zlib），第一次用到才解开。解开后按换行分段：
//! 0 名字对照、1 ZapfDingbats 的名字对照、2 CFF 标准字符串、3 Mac 的 258 个字形名、
//! 4–10 各套编码（256 个名字，空格隔开）、11 和 12 是 CFF 的 Expert、ExpertSubset 字符集。
//! 名字对照按码从小到大排：名字后面跟一个字节，`0x80 + 和上一个码的差`；`0xff` 后面跟十六进制的码（可以几个，逗号隔开）和空格。
//!
//! 名字对照出自 Adobe Glyph List（Copyright 2002-2019 Adobe，BSD-3-Clause）。
use std::collections::HashMap;
use std::sync::OnceLock;

struct Names {
    /// 第 2 段起的各段。
    lists: Vec<Vec<&'static str>>,
    unicode: HashMap<&'static str, String>,
    names: HashMap<char, &'static str>,
}

fn names() -> &'static Names {
    static DATA: OnceLock<Vec<u8>> = OnceLock::new();
    static NAMES: OnceLock<Names> = OnceLock::new();
    NAMES.get_or_init(|| {
        let data = DATA.get_or_init(|| retainpdf_flate::inflate(include_bytes!("names.bin")).0);
        let sections: Vec<&'static [u8]> = data.split(|b| *b == b'\n').collect();
        let lists = sections[2..].iter().map(|s| text(s).split(' ').collect()).collect();
        let mut all = Names { lists, unicode: HashMap::new(), names: HashMap::new() };
        sections[..2].iter().for_each(|section| all.read_pairs(section));
        all
    })
}

fn text(data: &[u8]) -> &str {
    std::str::from_utf8(data).unwrap_or("")
}

impl Names {
    fn read_pairs(&mut self, mut data: &'static [u8]) {
        let mut code = 0;
        while let Some(end) = data.iter().position(|b| *b >= 0x80) {
            let (name, step) = (text(&data[..end]), data[end]);
            data = &data[end + 1..];
            let mut value = String::new();
            if step == 0xff {
                let (codes, rest) = data.split_at(data.iter().position(|b| *b == b' ').unwrap_or(data.len()));
                data = rest.get(1..).unwrap_or(&[]);
                value.extend(text(codes).split(',').filter_map(from_hex));
            } else {
                value.extend(char::from_u32(code + u32::from(step - 0x80)));
            }
            let mut chars = value.chars();
            if let (Some(only), None) = (chars.next(), chars.next()) {
                code = u32::from(only);
                // 一个码有几个名字时，先用 CFF 标准字符串里有的，再用短的
                let rank = |name: &&str| (!self.lists[0].contains(name), name.len());
                let slot = self.names.entry(only).or_insert(name);
                if rank(&name) < rank(slot) {
                    *slot = name;
                }
            }
            self.unicode.insert(name, value);
        }
    }
}

fn from_hex(digits: &str) -> Option<char> {
    let valid = digits.bytes().all(|b| matches!(b, b'0'..=b'9' | b'A'..=b'F'));
    char::from_u32(u32::from_str_radix(digits, 16).ok().filter(|_| valid)?)
}

/// 一套 256 个码的编码。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Encoding(u8);

pub const STANDARD: Encoding = Encoding(2);
pub const MAC_ROMAN: Encoding = Encoding(3);
pub const WIN_ANSI: Encoding = Encoding(4);
pub const MAC_EXPERT: Encoding = Encoding(5);
pub const SYMBOL: Encoding = Encoding(6);
pub const ZAPF_DINGBATS: Encoding = Encoding(7);
/// CFF 内置的 Expert 编码。
pub const EXPERT: Encoding = Encoding(8);

impl Encoding {
    /// 一个码的字形名；没有就是 `None`。
    pub fn name(self, code: u8) -> Option<&'static str> {
        names().lists[usize::from(self.0)].get(usize::from(code)).copied().filter(|n| !n.is_empty())
    }

    pub fn unicode(self, code: u8) -> Option<char> {
        names().unicode.get(self.name(code)?)?.chars().next()
    }

    /// PDF 里写的编码名，如 `WinAnsiEncoding`。
    pub fn from_pdf_name(name: &str) -> Option<Self> {
        Some(match name {
            "StandardEncoding" => STANDARD,
            "MacRomanEncoding" => MAC_ROMAN,
            "WinAnsiEncoding" => WIN_ANSI,
            "MacExpertEncoding" => MAC_EXPERT,
            _ => return None,
        })
    }
}

/// CFF 的 391 个标准字符串。
pub(crate) fn standard_strings() -> &'static [&'static str] {
    &names().lists[0]
}

pub(crate) fn mac_glyph_names() -> &'static [&'static str] {
    &names().lists[1]
}

/// CFF 内置的 Expert（1）、ExpertSubset（2）字符集。
pub(crate) fn expert_charset(id: usize) -> &'static [&'static str] {
    names().lists.get(8 + id).map_or(&[], |l| l)
}

/// 字形名对应的文字，照 Adobe 的规则：去掉第一个点以后的，按下划线拆开，查表，再认 `uniXXXX`、`uXXXXX`。
pub fn name_to_unicode(name: &str) -> Option<String> {
    let base = name.split('.').next().unwrap_or("");
    let mut out = String::new();
    for part in base.split('_') {
        if let Some(text) = names().unicode.get(part) {
            out.push_str(text);
        } else if let Some(digits) = part.strip_prefix("uni").filter(|d| !d.is_empty() && d.len() % 4 == 0 && d.is_ascii()) {
            // 代理对不算数，照规则跳过
            out.extend((0..digits.len()).step_by(4).filter_map(|i| from_hex(&digits[i..i + 4])));
        } else if let Some(digits) = part.strip_prefix('u').filter(|d| (4..=6).contains(&d.len())) {
            out.extend(from_hex(digits));
        }
    }
    (!out.is_empty()).then_some(out)
}

/// 一个字的字形名：表里有的用表里的，没有的写成 `uniXXXX` / `uXXXXX`。
pub fn unicode_to_name(ch: char) -> String {
    match (names().names.get(&ch), u32::from(ch)) {
        (Some(name), _) => name.to_string(),
        (None, code @ 0..=0xffff) => format!("uni{code:04X}"),
        (None, code) => format!("u{code:X}"),
    }
}
