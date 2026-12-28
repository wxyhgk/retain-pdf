//! 各项检查共用的：遮掉公式、数汉字、统一连字符、截一段当证据。
use retainpdf_py::{prefix, squeeze, unicode::casefold, Result};
use retainpdf_regex::{regex, Regex};
use retainpdf_translation_core::placeholders::strip_placeholders;

/// 公式遮掉以后留的一个字，标点检查要知道这里有东西。
pub(super) const MASK: char = '\u{e000}';
/// 写在正则方括号里的汉字范围。
macro_rules! cjk {
    () => {
        r"\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff"
    };
}
pub(super) use cjk;

/// 一对 `$` 之间，不跨行。`$$` 不算定界符：紧挨着的两段公式「$x$$^{24}$」会被认成一大段。
pub(super) fn math() -> &'static Regex {
    regex!(r"(?<!\\)\$(?:\\.|[^$\\\n])+(?<!\\)\$")
}

pub(super) fn mask_math(text: &str) -> Result<String> {
    Ok(math().sub(MASK.encode_utf8(&mut [0; 4]), text)?)
}

pub(super) fn strip_math(text: &str) -> Result<String> {
    Ok(math().sub(" ", text)?)
}

/// 公式、占位符都去掉，只剩叙述的文字。
pub(super) fn prose(text: &str) -> Result<String> {
    strip_placeholders(&strip_math(text)?)
}

pub(super) fn is_cjk(char: char) -> bool {
    matches!(char, '\u{3400}'..='\u{4dbf}' | '\u{4e00}'..='\u{9fff}' | '\u{f900}'..='\u{faff}')
}

pub(super) fn cjk_count(text: &str) -> usize {
    text.chars().filter(|char| is_cjk(*char)).count()
}

/// 各种横线都换成 `-`。
pub(super) fn plain_dashes(text: &str) -> String {
    text.replace(['\u{2010}', '\u{2011}', '\u{2012}', '\u{2013}', '\u{2014}', '\u{2212}', '\u{fe63}', '\u{ff0d}'], "-")
}

/// `needle` 前后各 48 个字；没给、找不到就取开头 96 个字。
pub(super) fn excerpt(text: &str, needle: &str) -> String {
    const WIDTH: usize = 48;
    let value = squeeze(text);
    let place = |text: &str, needle: &str| text.find(needle).map(|at| text[..at].chars().count());
    let wanted = squeeze(needle);
    let found = match needle.is_empty() {
        true => None,
        false => place(&value, &wanted).or_else(|| place(&casefold(&value), &casefold(&wanted))),
    };
    let length = value.chars().count();
    let Some(at) = found else {
        if length <= WIDTH * 2 {
            return value;
        }
        return format!("{}…", prefix(&value, WIDTH * 2).trim_end_matches(retainpdf_py::is_space));
    };
    let (left, right) = (at.saturating_sub(WIDTH), length.min(at + needle.chars().count() + WIDTH));
    let shown: String = value.chars().skip(left).take(right.saturating_sub(left)).collect();
    format!("{}{shown}{}", if left > 0 { "…" } else { "" }, if right < length { "…" } else { "" })
}
