//! 没有 `$` 的行内公式：猜出哪几段是公式，换成记号 `<f1-0ab/>`，切片段时再换回来。
use crate::py::{self, Result};
use retainpdf_regex::{regex, Flags, Regex};

/// 记号的样子；别的类型（术语、单位……）和老写法也认。
pub fn protected_token() -> &'static Regex {
    regex!(r"<[futnvc]\d+-[0-9a-z]{3}/>|\[\[FORMULA_\d+]]|@@F\d+@@")
}

fn latex_formula() -> &'static Regex {
    regex!(
        r"
        (
            (?: \\[A-Za-z]+ | [A-Za-z] )
            (?:
                \s*
                (?:
                    _\s*\{[^{}]*\} | \^\s*\{[^{}]*\} | _\s*[A-Za-z0-9] | \^\s*[A-Za-z0-9]
                    | \{[^{}]*\} | \([^()]*\) | \[[^\[\]]*\]
                    | [=+\-−*/<>.,] | [A-Za-z0-9] | \\[A-Za-z]+
                )
            )+
        )",
        Flags::VERBOSE
    )
}

fn greek_run() -> &'static Regex {
    regex!(
        r"
        (
            (?:\\[A-Za-z]+|[α-ωΑ-Ωωγβμφαζη∂])
            (?: \s* (?: _\s*\{[^{}]*\} | \^\s*\{[^{}]*\} | [A-Za-z0-9] | \\[A-Za-z]+ ) )*
        )",
        Flags::VERBOSE
    )
}

/// 一段公式换成的记号，和公式原文。
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Token {
    pub placeholder: String,
    pub formula: String,
}

/// 返回公式换成记号以后的文字，和换掉了哪些。
pub fn protect_inline_formulas(text: &str) -> Result<(String, Vec<Token>)> {
    let text = regex!(r"([}\]])([A-Za-z][a-z]{2,})").sub(r"\1 \2", text)?;
    let mut found = Vec::new();
    for pattern in [latex_formula(), greek_run()] {
        for matched in pattern.finditer(&text) {
            let matched = matched?;
            let formula = py::strip(matched.as_str());
            if formula.contains(['\\', '_', '^', '{', '}', 'α', 'β', 'γ', 'μ', 'φ', 'ζ', 'η', '∂']) && !is_false_alarm(formula)? {
                found.push((matched.span(), formula));
            }
        }
    }
    found.sort_by_key(|(span, _)| (span.start, std::cmp::Reverse(span.end)));
    let (mut out, mut tokens, mut last) = (String::new(), Vec::new(), 0);
    for (span, formula) in found {
        if span.end <= last || span.start < last {
            continue;
        }
        let checksum = blake2s_16(format!("formula\0{formula}").as_bytes());
        let placeholder = format!("<f{}-{}/>", tokens.len() + 1, &checksum[..3]);
        out.push_str(&text[last..span.start]);
        out.push_str(&placeholder);
        tokens.push(Token { placeholder, formula: formula.to_owned() });
        last = span.end;
    }
    out.push_str(&text[last..]);
    Ok((out, tokens))
}

/// 看着像公式、其实不是的：「α, β」、大段英文、引文角标、单个希腊字母、`C-H` 这种键。
fn is_false_alarm(value: &str) -> Result<bool> {
    let pair = regex!(
        r"^ (?:\\alpha|α) \s* (?:\{\s*,\s*\}|,) \s* (?:\\beta|β) (?:\s*-\s*[A-Za-z]+)? $",
        Flags::VERBOSE
    );
    if pair.match_(value)?.is_some() || is_prose(value)? {
        return Ok(true);
    }
    let plain = plain_text(value)?;
    let has = |marks: &[char]| plain.contains(marks);
    if !has(&['_', '^', '(', ')', '[', ']', '+', '=', '/'])
        && (is_citation(&plain)? || regex!(r"^(?:\\[A-Za-z]+|[α-ωΑ-Ωωγβμφαζη∂])$").fullmatch(&plain)?.is_some())
    {
        return Ok(true);
    }
    let bond = plain.replace(' ', "");
    Ok(!has(&['_', '^', '+', '=', '/', '*'])
        && regex!(r"^[A-Za-z]{1,3}-[A-Za-z]{1,3}$").fullmatch(&bond)?.is_some())
}

/// 去掉 `\mathrm{…}` 这类外壳和花括号，空白并成一个。
fn plain_text(value: &str) -> Result<String> {
    let mut text = py::strip(value).to_owned();
    loop {
        let next = regex!(r"\\(?:mathrm|mathit|mathbf|mathcal|text)\s*\{\s*([^{}]+?)\s*\}").sub(r"\1", &text)?;
        if next == text {
            return Ok(py::squeeze(&next.replace(['{', '}'], "")));
        }
        text = next;
    }
}

fn is_prose(value: &str) -> Result<bool> {
    let plain = plain_text(&regex!(r"\\[A-Za-z]+").sub(" ", value)?)?;
    let words = regex!(r"[A-Za-z]{3,}").findall(&plain)?;
    let lowercase = words.iter().filter(|word| word[0].bytes().any(|byte| byte.is_ascii_lowercase())).count();
    Ok(words.len() >= 4 && lowercase >= 3)
}

fn is_citation(plain: &str) -> Result<bool> {
    let list = regex!(r"^(?:\d+\s*[A-Za-z]|[A-Za-z])(?:\s*,\s*(?:\d+\s*[A-Za-z]|[A-Za-z])){2,}$");
    if list.fullmatch(plain)?.is_some() {
        return Ok(true);
    }
    let parts: Vec<&str> = plain.split(',').map(py::strip).filter(|part| !part.is_empty()).collect();
    let reference = regex!(r"^(?:\d+\s*[A-Za-z](?:\s*-\s*[A-Za-z])?|[A-Za-z](?:\s*-\s*[A-Za-z])?)$");
    let mut matching = 0;
    for part in &parts {
        matching += usize::from(reference.fullmatch(part)?.is_some());
    }
    Ok(parts.len() >= 4 && matching == parts.len())
}

/// `hashlib.blake2s(data, digest_size=2).hexdigest()`
fn blake2s_16(data: &[u8]) -> String {
    const IV: [u32; 8] = [
        0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
    ];
    const ORDER: [[usize; 16]; 10] = [
        [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
        [14, 10, 4, 8, 9, 15, 13, 6, 1, 12, 0, 2, 11, 7, 5, 3],
        [11, 8, 12, 0, 5, 2, 15, 13, 10, 14, 3, 6, 7, 1, 9, 4],
        [7, 9, 3, 1, 13, 12, 11, 14, 2, 6, 5, 10, 4, 0, 15, 8],
        [9, 0, 5, 7, 2, 4, 10, 15, 14, 1, 11, 12, 6, 8, 3, 13],
        [2, 12, 6, 10, 0, 11, 8, 3, 4, 13, 7, 5, 15, 14, 1, 9],
        [12, 5, 1, 15, 14, 13, 4, 10, 0, 7, 6, 3, 9, 2, 8, 11],
        [13, 11, 7, 14, 12, 1, 3, 9, 5, 0, 15, 4, 8, 6, 2, 10],
        [6, 15, 14, 9, 11, 3, 0, 8, 12, 2, 13, 7, 1, 4, 10, 5],
        [10, 2, 8, 4, 7, 6, 1, 5, 15, 11, 9, 14, 3, 12, 13, 0],
    ];
    const LANES: [[usize; 4]; 8] = [
        [0, 4, 8, 12], [1, 5, 9, 13], [2, 6, 10, 14], [3, 7, 11, 15],
        [0, 5, 10, 15], [1, 6, 11, 12], [2, 7, 8, 13], [3, 4, 9, 14],
    ];
    let mut state = IV;
    state[0] ^= 0x0101_0000 ^ 2;
    let blocks = data.len().div_ceil(64).max(1);
    for index in 0..blocks {
        let chunk = &data[index * 64..data.len().min(index * 64 + 64)];
        let mut words = [0u32; 16];
        for (at, byte) in chunk.iter().enumerate() {
            words[at / 4] |= u32::from(*byte) << (at % 4 * 8);
        }
        let mut v = [0u32; 16];
        v[..8].copy_from_slice(&state);
        v[8..].copy_from_slice(&IV);
        v[12] ^= (index * 64 + chunk.len()) as u32;
        if index + 1 == blocks {
            v[14] = !v[14];
        }
        for order in ORDER {
            for ([a, b, c, d], pair) in LANES.into_iter().zip(order.chunks_exact(2)) {
                v[a] = v[a].wrapping_add(v[b]).wrapping_add(words[pair[0]]);
                v[d] = (v[d] ^ v[a]).rotate_right(16);
                v[c] = v[c].wrapping_add(v[d]);
                v[b] = (v[b] ^ v[c]).rotate_right(12);
                v[a] = v[a].wrapping_add(v[b]).wrapping_add(words[pair[1]]);
                v[d] = (v[d] ^ v[a]).rotate_right(8);
                v[c] = v[c].wrapping_add(v[d]);
                v[b] = (v[b] ^ v[c]).rotate_right(7);
            }
        }
        for (at, slot) in state.iter_mut().enumerate() {
            *slot ^= v[at] ^ v[at + 8];
        }
    }
    format!("{:04x}", (state[0] as u16).swap_bytes())
}
