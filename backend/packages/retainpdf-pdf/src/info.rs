//! 文件自己写的说明：书名、每页的页码标签。
use crate::cmap::utf16;
use crate::{Dict, Document, Object, Result};

/// 页码标签树最多往下走这么多层，免得坏文件绕圈。
const MAX_DEPTH: usize = 32;

/// PDFDocEncoding 里和 Latin-1 不一样的两段，从 0x18、0x80 开始。
const ACCENTS: [char; 8] = ['\u{2d8}', '\u{2c7}', '\u{2c6}', '\u{2d9}', '\u{2dd}', '\u{2db}', '\u{2da}', '\u{2dc}'];
const SYMBOLS: [char; 33] = [
    '•', '†', '‡', '…', '—', '–', 'ƒ', '⁄', '‹', '›', '−', '‰', '„', '“', '”', '‘', '’', '‚', '™', 'ﬁ', 'ﬂ', 'Ł', 'Œ', 'Š', 'Ÿ',
    'Ž', 'ı', 'ł', 'œ', 'š', 'ž', '\u{fffd}', '€',
];

/// 给人看的字符串：UTF-16（带 BOM）、UTF-8（带 BOM），否则是 PDFDocEncoding。
pub(crate) fn text_string(bytes: &[u8]) -> String {
    let char_of = |byte: &u8| match byte {
        0x18..=0x1f => ACCENTS[usize::from(byte - 0x18)],
        0x80..=0xa0 => SYMBOLS[usize::from(byte - 0x80)],
        _ => char::from(*byte),
    };
    match bytes {
        [0xfe, 0xff, rest @ ..] => utf16(rest),
        [0xef, 0xbb, 0xbf, rest @ ..] => String::from_utf8_lossy(rest).into_owned(),
        _ => bytes.iter().map(char_of).collect(),
    }
}

/// 从 `first` 页起页码怎么写，管到下一条为止。
struct LabelRule {
    first: usize,
    is_decimal: bool,
    prefix: String,
    start: i64,
}

impl Document {
    fn text(&self, dict: &Dict, key: &str) -> String {
        match self.lookup(dict, key) {
            Object::String(bytes) => text_string(bytes),
            _ => String::new(),
        }
    }

    /// 元数据里的书名；没有是空串。
    pub fn title(&self) -> String {
        self.lookup(&self.trailer, "Info").as_dict().map(|info| self.text(info, "Title")).unwrap_or_default()
    }

    /// 每页印着的页码，如 `170`。文件没写、不是数字的（罗马数字、字母）是 `None`。
    pub fn printed_page_numbers(&self) -> Result<Vec<Option<i64>>> {
        let count = self.page_ids()?.len();
        let mut rules = Vec::new();
        self.label_rules(self.lookup(self.root()?, "PageLabels"), 0, &mut rules);
        rules.sort_by_key(|rule| rule.first);
        let number = |page: usize| {
            let rule = rules[..rules.partition_point(|rule| rule.first <= page)].last()?;
            let number = rule.start.checked_add(i64::try_from(page - rule.first).ok()?)?;
            let label = if rule.is_decimal { format!("{}{number}", rule.prefix) } else { rule.prefix.clone() };
            Some(label.trim()).filter(|label| label.bytes().all(|byte| byte.is_ascii_digit()))?.parse().ok()
        };
        Ok((0..count).map(number).collect())
    }

    fn label_rules(&self, node: &Object, depth: usize, rules: &mut Vec<LabelRule>) {
        let Some(node) = node.as_dict().filter(|_| depth < MAX_DEPTH) else { return };
        for kid in self.lookup(node, "Kids").as_array().unwrap_or_default() {
            self.label_rules(self.resolve(kid), depth + 1, rules);
        }
        for pair in self.lookup(node, "Nums").as_array().unwrap_or_default().chunks_exact(2) {
            let first = self.resolve(&pair[0]).as_int().and_then(|page| usize::try_from(page).ok());
            let (Some(first), Some(rule)) = (first, self.resolve(&pair[1]).as_dict()) else { continue };
            rules.push(LabelRule {
                first,
                is_decimal: self.lookup(rule, "S").as_name() == Some(b"D"),
                prefix: self.text(rule, "P"),
                start: self.lookup(rule, "St").as_int().unwrap_or(1),
            });
        }
    }
}
