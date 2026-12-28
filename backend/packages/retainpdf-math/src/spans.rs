//! 从文本里找公式。
use retainpdf_py::{is_space, strip};

/// 前一个字不是反斜杠。这里只看一个字，`\\$` 也算转义，和 [`crate::direct_typst`] 数奇偶的不一样。
fn is_plain(text: &str, at: usize) -> bool {
    at == 0 || text.as_bytes()[at - 1] != b'\\'
}

/// 未转义的 `$` 成对；行内代码 `` `…` `` 里的不算。
pub fn has_balanced_inline_math_delimiters(text: &str) -> bool {
    let (mut count, mut at) = (0, 0);
    let mut after_backslash = false;
    while let Some(byte) = text.as_bytes().get(at) {
        if *byte == b'`' {
            let body = text[at + 1..].bytes().take_while(|byte| !matches!(byte, b'`' | b'\n')).count();
            if body > 0 && text.as_bytes().get(at + 1 + body) == Some(&b'`') {
                at += body + 2;
                after_backslash = false;
                continue;
            }
        }
        count += usize::from(*byte == b'$' && !after_backslash);
        after_backslash = *byte == b'\\';
        at += 1;
    }
    count % 2 == 0
}

/// 每个公式的 TeX（不含 `$`）和是不是行间公式，按出现顺序；空的跳过，落单的 `$` 不算。
pub fn formula_spans(text: &str) -> Vec<(&str, bool)> {
    let (mut spans, mut at) = (Vec::new(), 0);
    while let Some(found) = text[at..].find('$').map(|step| at + step) {
        at = found + 1;
        if !is_plain(text, found) {
            continue;
        }
        // `$$` 先认，认不成再当 `$`。
        for mark in ["$$", "$"] {
            let Some((tex, end)) = closed(text, found, mark) else { continue };
            if !strip(tex).is_empty() {
                spans.push((tex, mark.len() == 2));
            }
            at = end;
            break;
        }
    }
    spans
}

/// 从 `start` 的 `mark` 到下一个 `mark`，中间至少一个字。
fn closed<'t>(text: &'t str, start: usize, mark: &str) -> Option<(&'t str, usize)> {
    let body = start + text[start..].strip_prefix(mark).map(|_| mark.len())?;
    let mut from = body + text[body..].chars().next()?.len_utf8();
    loop {
        let end = from + text[from..].find(mark)?;
        if is_plain(text, end) {
            return Some((&text[body..end], end + mark.len()));
        }
        from = end + 1;
    }
}

/// 每个公式的 TeX，按出现顺序。
pub fn math_spans(text: &str) -> Vec<&str> {
    formula_spans(text).into_iter().map(|(tex, _)| tex).collect()
}

/// 去掉所有空白，比较两个公式是不是同一个写法时用。
pub fn compact_tex(tex: &str) -> String {
    tex.chars().filter(|char| !is_space(*char)).collect()
}
