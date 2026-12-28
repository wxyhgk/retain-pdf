//! 交给渲染器之前对单个公式的改写。渲染时这样改，翻译阶段的渲染检查也照这样改，检查的才是真正交出去的样子。
use crate::normalize::{is_registered_mark, normalize_formula_for_latex_math, rewrite};
use crate::source_repair::{balance_left_right, collapse_doubled_command_backslashes, separate_double_scripts};
use crate::command_name;
use retainpdf_py::Result;
use retainpdf_regex::{regex, Match, Regex};
use std::borrow::Cow;

/// 埃符号 `\AA`、`\aa`、`\r{A}` 换成字符 Å、å：mitex 在文本组里会印出字面的 "circle(A)"，数学模式里又排成斜体。
fn angstrom(letter: &str) -> &'static str {
    if letter.starts_with('A') { "Å" } else { "å" }
}

fn replace_ring(pattern: &Regex, text: &str) -> Result<String> {
    let letter = |found: &Match| found.group(1).or(found.group(2)).unwrap_or_default().to_owned();
    Ok(pattern.sub_with(text, 0, |found| angstrom(&letter(found)).into())?)
}

/// 正文里的 `\AA`、`\aa`，后面的 `{}` 一并吃掉。`\r` 不碰：正文里可能是路径。
pub fn normalize_angstrom_in_text(text: &str) -> Cow<'_, str> {
    if !text.contains("\\AA") && !text.contains("\\aa") {
        return text.into();
    }
    let mut out = String::with_capacity(text.len());
    let mut rest = text;
    while let Some(at) = rest.find('\\') {
        out.push_str(&rest[..at]);
        let name = command_name(rest, at);
        rest = &rest[at + 1..];
        if matches!(name, "AA" | "aa") {
            out.push_str(angstrom(name));
            rest = &rest[2..];
            rest = rest.strip_prefix("{}").unwrap_or(rest);
        } else {
            out.push('\\');
        }
    }
    out.push_str(rest);
    out.into()
}

/// `\mathring{A}` 只在 `\text{…}` 一类的文本组里换：数学模式里它常是「集合 A 的内部」，不是埃。
fn replace_mathring_in_text_groups(text: &str) -> Result<String> {
    let groups = regex!(r"\\(?:text|textrm|textup|textnormal|textit|textbf|textsf|texttt)\s*\{");
    let mathring = regex!(r"\\mathring(?:\s*\{\s*([Aa])\s*\}|\s+([Aa])(?![A-Za-z]))");
    let (mut out, mut last) = (String::with_capacity(text.len()), 0);
    while let Some(found) = groups.search_at(text, last)? {
        let body = found.end();
        let mut depth = 1;
        let mut chars = text[body..].char_indices();
        let end = loop {
            match chars.next() {
                None => return Ok(out + &text[last..]),
                Some((_, '\\')) => _ = chars.next(),
                Some((_, '{')) => depth += 1,
                Some((at, '}')) if depth == 1 => break body + at,
                Some((_, '}')) => depth -= 1,
                _ => {}
            }
        };
        out.push_str(&text[last..body]);
        out.push_str(&replace_ring(mathring, &text[body..end])?);
        last = end;
    }
    Ok(out + &text[last..])
}

fn normalize_angstrom_in_math(text: String) -> Result<String> {
    if !text.contains('\\') {
        return Ok(text);
    }
    let text = replace_mathring_in_text_groups(&text)?;
    replace_ring(regex!(r"\\r(?:\s*\{\s*([Aa])\s*\}|\s+([Aa])(?![A-Za-z]))"), &normalize_angstrom_in_text(&text))
}

/// 一个公式（不含 `$`）改写以后的样子，和它还是不是公式：少数写法直接变成普通文字（®、表格单元格名）。
pub fn prepare_formula_for_render(formula: &str, is_display: bool) -> Result<(String, bool)> {
    if is_registered_mark(formula) {
        return Ok(("®".into(), false));
    }
    if let Some(cell) = regex!(r"\\([A-Za-z]{1,3})\\([0-9]{1,7})").fullmatch(formula)? {
        return Ok((cell.expand(r"\1\2")?, false));
    }
    let text = collapse_doubled_command_backslashes(formula);
    let text = separate_double_scripts(&text);
    let mut text = balance_left_right(&text).into_owned();
    rewrite!(text:
        r"\\langlen\b" => r"\\langle n",
        r"\\angle(?=[A-Za-z])" => r"\\angle ",
        r"\\circled\s*\{\s*\\times\s*\}" => r"\\otimes",
        r"\\circled\s*\{\s*\\parallel\s*\}" => r"\\circ",
        r"\\circled\s*\{\s*([^{}]+?)\s*\}" => r"\1",
    );
    text = normalize_angstrom_in_math(text)?;
    if is_display {
        text = normalize_formula_for_latex_math(&text)?;
    }
    Ok((text, true))
}
