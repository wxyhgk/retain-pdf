//! 译文里 `$…$` 的机械格式规整：公式和中文之间的空格、相邻公式、双反斜杠。有 `$` 边界时这些是确定的，不靠提示词要求模型。
use crate::source_repair::collapse_doubled_command_backslashes;
use crate::{command_name, is_escaped, registry};
use retainpdf_py::{is_space, strip};

const MAX_INLINE_MATH_CHARS: usize = 1200;
const BLANK: [char; 2] = [' ', '\t'];

fn is_cjk(char: char) -> bool {
    matches!(char, '\u{3400}'..='\u{4DBF}' | '\u{4E00}'..='\u{9FFF}' | '\u{3000}'..='\u{303F}' | '\u{FF00}'..='\u{FFEF}')
}

/// 全角、中文标点。它们自带留白，和公式之间不该再加空格。
pub fn is_fullwidth_punctuation(char: char) -> bool {
    matches!(char,
        '\u{3001}'..='\u{3003}' | '\u{3008}'..='\u{3011}' | '\u{3014}'..='\u{301F}' | '\u{3030}' | '\u{303D}'
        | '\u{FF01}'..='\u{FF03}' | '\u{FF05}'..='\u{FF0A}' | '\u{FF0C}'..='\u{FF0F}' | '\u{FF1A}' | '\u{FF1B}'
        | '\u{FF1F}' | '\u{FF20}' | '\u{FF3B}'..='\u{FF3D}' | '\u{FF3F}' | '\u{FF5B}' | '\u{FF5D}'
        | '\u{FF5F}'..='\u{FF65}')
}

/// 没转义的 `$` 在哪些位置。
fn dollars(text: &str) -> impl Iterator<Item = usize> + '_ {
    text.match_indices('$').map(|(at, _)| at).filter(|at| !is_escaped(text, *at))
}

/// 未转义的 `$` 成对。行内代码里的也算，和 [`crate::spans::has_balanced_inline_math_delimiters`] 不一样。
pub fn has_balanced_unescaped_dollars(text: &str) -> bool {
    dollars(text).count().is_multiple_of(2)
}

fn looks_like_latex(text: &str) -> bool {
    text.contains("^{") || text.contains("_{") || text.match_indices('\\').any(|(at, _)| command_name(text, at).len() >= 2)
}

/// 最后一个行内公式没收尾（OCR 输出被截断）：结尾补一个 `$`，否则这一段全当正文印出来。
/// 后面有中文、换行、太长，或者看不出是 LaTeX（价格 `$5`）的不动。
pub fn close_trailing_inline_math(text: &str) -> String {
    let bytes = text.as_bytes();
    let singles = dollars(text).filter(|at| (*at == 0 || bytes[at - 1] != b'$') && bytes.get(at + 1) != Some(&b'$'));
    let (count, last) = singles.fold((0, 0), |(count, _), at| (count + 1, at));
    if count % 2 == 0 {
        return text.into();
    }
    let tail = &text[last + 1..];
    let is_formula = !strip(tail).is_empty()
        && tail.chars().count() <= MAX_INLINE_MATH_CHARS
        && !tail.contains(|char| char == '\n' || is_cjk(char))
        && looks_like_latex(tail);
    if is_formula {
        format!("{}$", text.trim_end_matches(is_space))
    } else {
        text.into()
    }
}

/// `start` 处的 `$` 起的公式在哪结束，和是不是行间公式。
fn math_end(text: &str, start: usize) -> Option<(usize, bool)> {
    if is_escaped(text, start) {
        return None;
    }
    let is_display = text[start..].starts_with("$$");
    let body = start + if is_display { 2 } else { 1 };
    let mut chars = text[body..].char_indices();
    let mut count = 0;
    while let Some((at, char)) = chars.next() {
        let at = body + at;
        count += 1;
        if !is_display && (count > MAX_INLINE_MATH_CHARS || char == '\n') {
            return None;
        }
        if char == '\\' {
            chars.next();
            count += 1;
        } else if is_display && text[at..].starts_with("$$") {
            return Some((at + 2, true));
        } else if !is_display && char == '$' {
            return (!strip(&text[body..at]).is_empty()).then_some((at + 1, false));
        }
    }
    None
}

fn scan_math_spans(text: &str) -> Vec<(usize, usize, bool)> {
    let (mut spans, mut at) = (Vec::new(), 0);
    while let Some(start) = text[at..].find('$').map(|step| at + step) {
        at = start + 1;
        if let Some((end, is_display)) = math_end(text, start) {
            spans.push((start, end, is_display));
            at = end;
        }
    }
    spans
}

/// 行内公式里的换行（连同后面的空白）折成一个空格，不然扫描时不认。
fn join_inline_math_lines(text: &str) -> String {
    let mut out = String::with_capacity(text.len());
    let (mut at, mut inside) = (0, false);
    while let Some(char) = text[at..].chars().next() {
        let rest = &text[at..];
        if char == '$' && !is_escaped(text, at) {
            if rest.starts_with("$$") {
                out.push_str("$$");
                at += 2;
                continue;
            }
            inside = !inside;
        } else if inside && matches!(char, '\r' | '\n') {
            if !out.ends_with(' ') {
                out.push(' ');
            }
            at += rest.bytes().take_while(|byte| matches!(byte, b'\r' | b'\n' | b'\t' | b' ')).count();
            continue;
        }
        out.push(char);
        at += char.len_utf8();
    }
    out
}

/// 前面的空白后面紧跟全角标点时，去掉空白。
fn trim_before_punctuation(text: &str) -> &str {
    let trimmed = text.trim_start_matches(BLANK);
    if trimmed.starts_with(is_fullwidth_punctuation) { trimmed } else { text }
}

/// 只修确定违规的紧贴：公式挨着中文正文，或两个公式直接相邻。`$` 不成对的原样返回，交给校验和修复。
pub fn normalize_direct_typst_translation(text: &str) -> String {
    if !text.contains('$') || !has_balanced_unescaped_dollars(text) {
        return text.into();
    }
    let source = join_inline_math_lines(text);
    let spans = scan_math_spans(&source);
    if spans.is_empty() {
        return source;
    }
    let needs_space = |char: char| is_cjk(char) && !is_fullwidth_punctuation(char);
    let mut out = String::with_capacity(source.len() + 16);
    let mut last = 0;
    for (index, (start, end, is_display)) in spans.into_iter().enumerate() {
        let mut before = &source[last..start];
        if index > 0 {
            before = trim_before_punctuation(before);
        }
        let trimmed = before.trim_end_matches(BLANK);
        if trimmed.ends_with(is_fullwidth_punctuation) {
            before = trimmed;
        }
        out.push_str(before);
        if before.ends_with(needs_space) || (index > 0 && start == last) {
            out.push(' ');
        }
        let mark = if is_display { 2 } else { 1 };
        out.push_str(&source[start..start + mark]);
        out.push_str(&collapse_doubled_command_backslashes(&source[start + mark..end - mark]));
        out.push_str(&source[end - mark..end]);
        if source[end..].starts_with(needs_space) {
            out.push(' ');
        }
        last = end;
    }
    out.push_str(trim_before_punctuation(&source[last..]));
    squeeze_blanks(&out)
}

/// 两个以上连着的空格、制表符变成一个空格；单个制表符不动。
fn squeeze_blanks(text: &str) -> String {
    let mut out = String::with_capacity(text.len());
    let mut rest = text;
    while let Some(at) = rest.find(BLANK) {
        out.push_str(&rest[..at]);
        let count = rest[at..].bytes().take_while(|byte| matches!(byte, b' ' | b'\t')).count();
        out.push_str(if count > 1 { " " } else { &rest[at..at + 1] });
        rest = &rest[at + count..];
    }
    out + rest
}

/// 文本里出现了哪些渲染不了的命令（带反斜杠），各提示模型换成什么。
pub fn find_mitex_rewrites(text: &str) -> Vec<(String, &'static str)> {
    let names: Vec<&str> = text.match_indices('\\').map(|(at, _)| command_name(text, at)).collect();
    registry::rewrite_hints()
        .filter(|(name, _)| names.contains(name))
        .map(|(name, hint)| (format!("\\{name}"), hint))
        .collect()
}
