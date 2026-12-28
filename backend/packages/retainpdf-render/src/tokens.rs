//! 把译文切成一小段一小段：公式、占位符、空白、西文词、汉字、别的单个字符。

use retainpdf_py::{digit, is_space, strip};

/// 行内公式最长多少个字；再长多半是 `$` 不成对。
const MAX_INLINE_MATH: usize = 1200;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Kind {
    /// `$$…$$`
    Display,
    /// `$…$`
    Inline,
    /// 翻译时顶替公式的占位符：`<f1-abc/>`、`[[FORMULA_1]]`……
    Placeholder,
    Space,
    Word,
    Han,
    Other,
}

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Token<'t> {
    pub kind: Kind,
    pub text: &'t str,
    pub start: usize,
}

impl<'t> Token<'t> {
    pub fn is_math(&self) -> bool {
        matches!(self.kind, Kind::Display | Kind::Inline)
    }

    pub fn end(&self) -> usize {
        self.start + self.text.len()
    }

    /// 去掉两头的 `$`；不是公式就是它自己。
    pub fn body(&self) -> &'t str {
        let width = match self.kind {
            Kind::Display => 2,
            Kind::Inline => 1,
            _ => return self.text,
        };
        strip(&self.text[width..self.text.len() - width])
    }
}

pub fn tokenize(text: &str) -> Vec<Token<'_>> {
    let mut out = Vec::new();
    let mut start = 0;
    while let Some(first) = text[start..].chars().next() {
        let rest = &text[start..];
        let escaped = text[..start].bytes().rev().take_while(|byte| *byte == b'\\').count() % 2 == 1;
        let (kind, length) = match first {
            '[' | '_' | '⟦' | '<' => (Kind::Placeholder, placeholder(rest)),
            '$' if escaped => (Kind::Other, None),
            '$' if rest.starts_with("$$") => (Kind::Display, display(rest)),
            '$' => (Kind::Inline, inline(rest)),
            _ if first.is_ascii_alphanumeric() => (Kind::Word, Some(word(rest))),
            _ if is_han(first) => (Kind::Han, None),
            _ if is_space(first) => (Kind::Space, Some(rest.find(|char| !is_space(char)).unwrap_or(rest.len()))),
            _ => (Kind::Other, None),
        };
        let (kind, length) = match length {
            Some(length) => (kind, length),
            None => (if kind == Kind::Han { kind } else { Kind::Other }, first.len_utf8()),
        };
        out.push(Token { kind, text: &rest[..length], start });
        start += length;
    }
    out
}

fn is_han(char: char) -> bool {
    matches!(char, '\u{4e00}'..='\u{9fff}')
}

/// 公式一段、公式之间的文字一段，各自改写再接起来。
pub fn rewrite<E>(text: &str, mut math: impl FnMut(&Token<'_>) -> Result<String, E>, mut plain: impl FnMut(&str) -> Result<String, E>) -> Result<String, E> {
    let (mut out, mut from) = (String::with_capacity(text.len()), 0);
    for token in tokenize(text).iter().filter(|token| token.is_math()) {
        if from < token.start {
            out.push_str(&plain(&text[from..token.start])?);
        }
        out.push_str(&math(token)?);
        from = token.end();
    }
    if from < text.len() {
        out.push_str(&plain(&text[from..])?);
    }
    Ok(out)
}

/// 开头这一串数字有多长，至少一个。
fn digits(text: &str) -> Option<usize> {
    let length = text.find(|char| digit(char).is_none()).unwrap_or(text.len());
    (length > 0).then_some(length)
}

fn placeholder(text: &str) -> Option<usize> {
    let numbered = [("[[FORMULA_", "]]"), ("__FORMULA_", "__"), ("⟦FORMULA_", "⟧"), ("<FORMULA_", ">")].into_iter().find_map(|(prefix, suffix)| {
        let rest = text.strip_prefix(prefix)?;
        let rest = rest[digits(rest)?..].strip_prefix(suffix)?;
        Some(text.len() - rest.len())
    });
    numbered.or_else(|| {
        let rest = text.strip_prefix('<')?.strip_prefix(['f', 'u', 't', 'n', 'v', 'c'])?;
        let rest = rest[digits(rest)?..].strip_prefix('-')?;
        let sum = rest.as_bytes().get(..3)?;
        if !sum.iter().all(|byte| byte.is_ascii_lowercase() || byte.is_ascii_digit()) {
            return None;
        }
        Some(text.len() - rest[3..].strip_prefix("/>")?.len())
    })
}

fn display(text: &str) -> Option<usize> {
    let mut chars = text.char_indices().skip(2);
    while let Some((at, char)) = chars.next() {
        if char == '\\' {
            chars.next();
        } else if text[at..].starts_with("$$") {
            return Some(at + 2);
        }
    }
    None
}

fn inline(text: &str) -> Option<usize> {
    let mut chars = text.char_indices().enumerate().skip(1);
    while let Some((count, (at, char))) = chars.next() {
        match char {
            _ if count > MAX_INLINE_MATH => return None,
            '\n' => return None,
            '\\' => drop(chars.next()),
            '$' => return (!strip(&text[1..at]).is_empty()).then_some(at + 1),
            _ => {}
        }
    }
    None
}

/// 字母、数字，中间可以有连字符、撇号。
fn word(text: &str) -> usize {
    let bytes = text.as_bytes();
    let is_letter = |at: usize| bytes.get(at).is_some_and(u8::is_ascii_alphanumeric);
    let mut at = 1;
    while is_letter(at) || (matches!(bytes.get(at), Some(b'-' | b'\'')) && is_letter(at + 1)) {
        at += 1;
    }
    at
}
