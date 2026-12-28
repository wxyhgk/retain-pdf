//! 文字的小工具：`str.casefold`、`urllib.parse` 的转义。
use std::collections::HashMap;
use std::sync::LazyLock;

/// 和逐字小写不一样的字，见 `tools/gen_casefold.py`。
static FOLDS: LazyLock<HashMap<char, &'static str>> = LazyLock::new(|| {
    let first = |item: &'static str| item.chars().next().map(|char| (char, &item[char.len_utf8()..]));
    include_str!("../assets/casefold.txt").split_ascii_whitespace().filter_map(first).collect()
});

/// `text.casefold()`
pub fn casefold(text: &str) -> String {
    let mut out = String::with_capacity(text.len());
    for char in text.chars() {
        match char {
            '\0'..='\x7f' => out.push(char.to_ascii_lowercase()),
            // 切罗基文折成大写
            '\u{13a0}'..='\u{13f5}' => out.push(char),
            '\u{13f8}'..='\u{13fd}' => out.extend(char::from_u32(char as u32 - 8)),
            '\u{ab70}'..='\u{abbf}' => out.extend(char::from_u32(char as u32 - 0xab70 + 0x13a0)),
            _ => match FOLDS.get(&char) {
                Some(fold) => out.push_str(fold),
                None => out.extend(char.to_lowercase()),
            },
        }
    }
    out
}

/// `quote(text, safe="")`
pub fn quote(text: &str) -> String {
    let mut out = String::with_capacity(text.len());
    for byte in text.bytes() {
        match byte {
            b'A'..=b'Z' | b'a'..=b'z' | b'0'..=b'9' | b'_' | b'.' | b'-' | b'~' => out.push(char::from(byte)),
            _ => out.push_str(&format!("%{byte:02X}")),
        }
    }
    out
}

/// `urlencode(…)`：空格写成加号。
pub fn urlencode(pairs: &[(&str, String)]) -> String {
    let plus = |text: &str| quote(text).replace("%20", "+");
    let pairs: Vec<String> = pairs.iter().map(|(key, value)| format!("{}={}", plus(key), plus(value))).collect();
    pairs.join("&")
}

/// `text[:count]` 的长度是不是超了，按字数。
pub fn longer(text: &str, count: usize) -> bool {
    text.char_indices().nth(count).is_some()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn folds_like_python() {
        assert_eq!(casefold("Straße ΑΣ ſ İ Ꭰꭰᏸ ﬁ"), "strasse ας s i̇ ᎠᎠᏰ fi".replace('ς', "σ"));
    }

    #[test]
    fn encodes() {
        assert_eq!(quote("a/b 中~"), "a%2Fb%20%E4%B8%AD~");
        assert_eq!(urlencode(&[("q", "热 a&b".into()), ("limit", "8".into())]), "q=%E7%83%AD+a%26b&limit=8");
    }
}
