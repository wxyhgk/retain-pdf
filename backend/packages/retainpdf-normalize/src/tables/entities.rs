//! HTML 的字符引用（`&amp;`、`&#62;`、`&notin`）换成字，和 Python 的 `html.unescape` 一样。
use crate::py::{Error, Result};
use std::collections::HashMap;
use std::sync::LazyLock;

/// 由 `tools/gen_entities.py` 生成。
static NAMED: LazyLock<HashMap<&str, &str>> =
    LazyLock::new(|| include_str!("entities.txt").lines().filter_map(|line| line.split_once(' ')).collect());

/// 引用名最多这么长。
const MAX_NAME: usize = 32;
/// Python 把十进制文字变成整数时最多收这么多位，再长就报错。
pub const MAX_DIGITS: usize = 4300;

pub fn unescape(text: &str) -> Result<String> {
    let mut out = String::with_capacity(text.len());
    let mut rest = text;
    while let Some(at) = rest.find('&') {
        out.push_str(&rest[..at]);
        rest = &rest[at + 1..];
        let taken = match rest.strip_prefix('#') {
            Some(number) => numeric(number, &mut out)?.map(|len| len + 1),
            None => named(rest, &mut out),
        };
        match taken {
            Some(len) => rest = &rest[len..],
            None => out.push('&'),
        }
    }
    out.push_str(rest);
    Ok(out)
}

fn with_semicolon(text: &str, len: usize) -> usize {
    len + usize::from(text[len..].starts_with(';'))
}

/// `#` 后面的数字；返回用掉了几个字节，不是数字是 `None`。
fn numeric(text: &str, out: &mut String) -> Result<Option<usize>> {
    let (prefix, radix) = if text.starts_with(['x', 'X']) { (1, 16) } else { (0, 10) };
    let digits = &text[prefix..];
    let digits = &digits[..digits.find(|char: char| !char.is_digit(radix)).unwrap_or(digits.len())];
    if digits.is_empty() {
        return Ok(None);
    }
    if radix == 10 && digits.len() > MAX_DIGITS {
        return Err(Error::value(format!(
            "Exceeds the limit ({MAX_DIGITS} digits) for integer string conversion: value has {} digits; \
             use sys.set_int_max_str_digits() to increase the limit",
            digits.len()
        )));
    }
    let code = digits.trim_start_matches('0');
    let code = if code.is_empty() { 0 } else { u32::from_str_radix(code, radix).unwrap_or(u32::MAX) };
    out.extend(character(code));
    Ok(Some(with_semicolon(text, prefix + digits.len())))
}

fn character(code: u32) -> Option<char> {
    // 0x80 到 0x9F 按 Windows-1252 解。
    const WINDOWS: [char; 32] = [
        '€', '\u{81}', '‚', 'ƒ', '„', '…', '†', '‡', 'ˆ', '‰', 'Š', '‹', 'Œ', '\u{8d}', 'Ž', '\u{8f}', '\u{90}', '‘',
        '’', '“', '”', '•', '–', '—', '˜', '™', 'š', '›', 'œ', '\u{9d}', 'ž', 'Ÿ',
    ];
    match code {
        0x80..=0x9f => Some(WINDOWS[code as usize - 0x80]),
        // 不许用的控制符和非字符：整个去掉。
        0x1..=0x8 | 0xb | 0xe..=0x1f | 0x7f | 0xfdd0..=0xfdef => None,
        _ if code <= 0x10_ffff && code & 0xfffe == 0xfffe => None,
        0 => Some('\u{fffd}'),
        _ => Some(char::from_u32(code).unwrap_or('\u{fffd}')),
    }
}

/// 有名字的引用；认不出全名就用最长的认得出的开头（`&notit` 是 `¬it`）。返回用掉了几个字节。
fn named(text: &str, out: &mut String) -> Option<usize> {
    let stop = |char: char| matches!(char, '\t' | '\n' | '\x0c' | ' ' | '<' | '&' | '#' | ';');
    let len = text.char_indices().enumerate().find(|(count, (_, char))| *count == MAX_NAME || stop(*char));
    let len = len.map_or(text.len(), |(_, (at, _))| at);
    if len == 0 {
        return None;
    }
    let name = &text[..with_semicolon(text, len)];
    // 表里的名字都是两个字节以上的 ASCII。
    let known = (2..=name.len()).rev().filter_map(|end| name.get(..end)).find_map(|head| Some((head, NAMED.get(head)?)))?;
    out.extend(known.1.split(',').filter_map(|code| u32::from_str_radix(code, 16).ok().and_then(char::from_u32)));
    out.push_str(&name[known.0.len()..]);
    Some(name.len())
}
