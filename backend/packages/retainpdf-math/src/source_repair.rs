//! 修 OCR 把原文写坏的地方。渲染器不支持而换个写法的不在这里，那归登记表。
use crate::command_name;
use retainpdf_py::unicode::is_alpha;
use retainpdf_regex::is_word;
use std::borrow::Cow;

/// 这些环境里的 `\\` 是换行符。
fn has_row_separators(text: &str) -> bool {
    text.match_indices('\\').any(|(at, _)| {
        let rest = &text[at + 1..];
        ["begin", "substack", "atop", "matrix", "cases", "array"]
            .iter()
            .any(|name| rest.strip_prefix(name).is_some_and(|rest| !rest.starts_with(is_word)))
    })
}

/// OCR 写重的 `\\mu` 还原成 `\mu`。有换行符环境的整段不碰；单个字母不算命令名（`\\b` 是换行加变量 b）。
pub fn collapse_doubled_command_backslashes(text: &str) -> Cow<'_, str> {
    if !text.contains("\\\\") || has_row_separators(text) {
        return text.into();
    }
    let mut out = String::with_capacity(text.len());
    let mut rest = text;
    while let Some(at) = rest.find('\\') {
        out.push_str(&rest[..at]);
        let count = rest[at..].bytes().take_while(|byte| *byte == b'\\').count();
        let is_command = command_name(rest, at + count - 1).len() >= 2;
        out.push_str(if is_command { "\\" } else { &rest[at..at + count] });
        rest = &rest[at + count..];
    }
    out.push_str(rest);
    out.into()
}

/// 反斜杠开头的一个命令在哪结束：后面的字母全算；不是字母的只算一个。
fn command_end(text: &str, start: usize) -> usize {
    let rest = &text[start + 1..];
    let letters = rest.find(|char| !is_alpha(char)).unwrap_or(rest.len());
    start + 1 + if letters == 0 { rest.chars().next().map_or(0, char::len_utf8) } else { letters }
}

/// `_`、`^` 后面那一个参数在哪结束：`{…}` 整组、`\命令`、或者一个字；前面的空格跳过。
fn script_argument_end(text: &str, start: usize) -> usize {
    let start = start + text[start..].bytes().take_while(|byte| *byte == b' ').count();
    match text[start..].chars().next() {
        None => start,
        Some('\\') => command_end(text, start),
        Some('{') => {
            let mut depth = 0;
            let mut chars = text[start..].char_indices();
            while let Some((at, char)) = chars.next() {
                match char {
                    '\\' => _ = chars.next(),
                    '{' => depth += 1,
                    '}' if depth == 1 => return start + at + 1,
                    '}' => depth -= 1,
                    _ => {}
                }
            }
            text.len()
        }
        Some(char) => start + char.len_utf8(),
    }
}

/// 同一个底数连写两个下标（`F_1_*`）或两个上标（`x^2^3`）：中间补一个空底数 `{}`，不然 MathJax 整个公式报错。
pub fn separate_double_scripts(text: &str) -> Cow<'_, str> {
    if !text.contains(['_', '^']) {
        return text.into();
    }
    let mut out = String::with_capacity(text.len() + 8);
    // 当前底数已经有的下标、上标
    let mut seen = [false; 2];
    let mut at = 0;
    while let Some(char) = text[at..].chars().next() {
        let end = match char {
            '_' | '^' => {
                let kind = usize::from(char == '^');
                if seen[kind] {
                    out.push_str("{}");
                    seen = [false; 2];
                }
                seen[kind] = true;
                script_argument_end(text, at + 1)
            }
            ' ' => at + 1,
            '\\' => {
                let end = command_end(text, at);
                // 不换底数：`\sum\limits_a^b` 的上下标还是 `\sum` 的
                if !matches!(&text[at + 1..end], "limits" | "nolimits" | "displaylimits") {
                    seen = [false; 2];
                }
                end
            }
            _ => {
                seen = [false; 2];
                if char == '{' { script_argument_end(text, at) } else { at + char.len_utf8() }
            }
        };
        out.push_str(&text[at..end]);
        at = end;
    }
    out.into()
}

/// `\left` 和 `\right` 不成对：多出来的 `\left` 在末尾补 `\right.`，多出来的 `\right` 在开头补 `\left.`（空定界符，画不出来）。
pub fn balance_left_right(text: &str) -> Cow<'_, str> {
    let (mut open, mut missing) = (0, 0);
    for (at, _) in text.match_indices('\\') {
        match command_name(text, at) {
            "left" => open += 1,
            "right" if open > 0 => open -= 1,
            "right" => missing += 1,
            _ => {}
        }
    }
    if open == 0 && missing == 0 {
        return text.into();
    }
    format!("{}{text}{}", "\\left. ".repeat(missing), " \\right.".repeat(open)).into()
}
