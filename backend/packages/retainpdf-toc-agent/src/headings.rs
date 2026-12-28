//! 正文标题对上目录条目：原文一样（不计大小写、空白、首尾标点、重音）就用同一个译名。
//!
//! 正文标题常带章号（「2.3 Choose the right word」「Chapter 1: Operators」「Appendix A Matlab Code」），目录条目不带：
//! 去掉开头的章号再比，对上了译文前面照样带章号。认不出的不碰，交给普通翻译。
use retainpdf_py as py;
use retainpdf_py::unicode;
use retainpdf_regex::{regex, Flags, Lenient, Regex};
use std::collections::HashMap;

const EDGE_PUNCTUATION: &str = " \t.:：;；,，-–—·•\"'“”‘’()（）[]";

/// 三种章号开头：「2.3」「4-2」、「Chapter 1:」、「Appendix A」。
fn prefixes() -> [&'static Regex; 3] {
    [
        regex!(r"^(\d+(?:[.\-–]\d+)*)\.?\s+(\S.*)$"),
        regex!(r"^chapter\s+(\d+)\s*[:.\-–—]?\s+(\S.*)$", Flags::IGNORECASE),
        regex!(r"^appendix\s+([A-Z]|\d+)\s*[:.\-–—]?\s+(\S.*)$", Flags::IGNORECASE),
    ]
}

/// 标题的比较键。
pub fn title_key(text: &str) -> String {
    // 文字层常把「ö」拆成「o」加一个单独的分音符：「Schr ̈odinger」
    let text = regex!(r"\s+(?=[\u0300-\u036f\u00a8\u00b4\u02c6-\u02dd])").swap("", text);
    let plain: String = text.chars().filter(|char| !matches!(char, '\u{a8}' | '\u{b4}' | '\u{2c6}'..='\u{2c7}' | '\u{2d8}'..='\u{2dd}')).collect();
    let plain: String = unicode::nfkd(&plain).chars().filter(|&char| unicode::combining(char) == 0).collect();
    let plain = unicode::nfkc(&plain).replace(['’', '‘'], "'").replace(['–', '—'], "-");
    unicode::casefold(py::squeeze(&plain).trim_matches(|char| EDGE_PUNCTUATION.contains(char)))
}

/// 一个标题的几个比较键：整句，去掉章号的。
pub(crate) fn title_variants(text: &str) -> Vec<String> {
    let flat = py::squeeze(text);
    let bare = prefixes().into_iter().filter_map(|prefix| Some(title_key(prefix.lead(&flat)?.group(2)?)));
    std::iter::once(title_key(&flat)).chain(bare).filter(|key| !key.is_empty()).collect()
}

/// 正文标题的译文：整句对上用整句；去掉章号对上，就是「章号 译名」。
pub(crate) fn heading_translation(text: &str, by_key: &HashMap<String, String>) -> Option<String> {
    if let Some(whole) = by_key.get(&title_key(text)) {
        return Some(whole.clone());
    }
    let flat = py::squeeze(text);
    prefixes().into_iter().enumerate().find_map(|(kind, prefix)| {
        let found = prefix.lead(&flat)?;
        let label = found.group(1)?;
        let translation = by_key.get(&title_key(found.group(2)?))?;
        Some(match kind {
            0 => format!("{label} {translation}"),
            1 => format!("第{label}章 {translation}"),
            _ => format!("附录{} {translation}", label.to_uppercase()),
        })
    })
}
