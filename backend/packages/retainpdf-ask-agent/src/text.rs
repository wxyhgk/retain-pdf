//! 文字和网址的小工具：`str.casefold`、base64、`urllib.parse` 里用到的几样。
use crate::py::{is_space, Error, Result};
use std::collections::HashMap;
use std::hash::{BuildHasher, RandomState};
use std::sync::atomic::{AtomicU64, Ordering};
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

pub fn base64(bytes: &[u8]) -> String {
    const DIGITS: &[u8; 64] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let mut out = String::with_capacity(bytes.len().div_ceil(3) * 4);
    for chunk in bytes.chunks(3) {
        let word = chunk.iter().fold(0u32, |word, byte| word << 8 | u32::from(*byte)) << (8 * (3 - chunk.len()));
        for place in 0..4 {
            let digit = DIGITS[(word >> (18 - 6 * place) & 63) as usize];
            out.push(if place > chunk.len() { '=' } else { char::from(digit) });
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

/// `urlparse` 的几段；`path` 不含参数、问号后面的。
#[derive(Debug, PartialEq, Eq)]
pub struct Url<'a> {
    pub scheme: String,
    pub netloc: &'a str,
    pub path: &'a str,
}

impl<'a> Url<'a> {
    /// 方括号不成对是 `ValueError`。
    pub fn parse(text: &'a str) -> Result<Self> {
        let text = text.trim_start_matches(|char| char <= ' ');
        let is_scheme = |scheme: &str| {
            scheme.starts_with(|char: char| char.is_ascii_alphabetic())
                && scheme.bytes().all(|byte| byte.is_ascii_alphanumeric() || b"+-.".contains(&byte))
        };
        let (scheme, rest) = match text.split_once(':') {
            Some((scheme, rest)) if is_scheme(scheme) => (scheme.to_ascii_lowercase(), rest),
            _ => (String::new(), text),
        };
        let end = |text: &str, marks: &[char]| text.find(marks).unwrap_or(text.len());
        let (netloc, rest) = match rest.strip_prefix("//") {
            Some(rest) => rest.split_at(end(rest, &['/', '?', '#'])),
            None => ("", rest),
        };
        if netloc.contains('[') != netloc.contains(']') {
            return Err(Error::value("Invalid IPv6 URL"));
        }
        Ok(Self { scheme, netloc, path: &rest[..end(rest, &['?', '#'])] })
    }

    fn host_port(&self) -> (&'a str, Option<&'a str>) {
        let place = self.netloc.rsplit_once('@').map_or(self.netloc, |(_, place)| place);
        if let Some((_, rest)) = place.split_once('[') {
            let (host, rest) = rest.split_once(']').unwrap_or((rest, ""));
            return (host, rest.split_once(':').map(|(_, port)| port).filter(|port| !port.is_empty()));
        }
        match place.split_once(':') {
            Some((host, port)) => (host, Some(port).filter(|port| !port.is_empty())),
            None => (place, None),
        }
    }

    /// `hostname`，小写；没有是空串。
    pub fn host(&self) -> String {
        self.host_port().0.to_lowercase()
    }

    /// `port`；不是数字、超过 65535 是 `ValueError`。
    pub fn port(&self) -> Result<Option<u16>> {
        let Some(port) = self.host_port().1 else { return Ok(None) };
        if !port.bytes().all(|byte| byte.is_ascii_digit()) {
            return Err(Error::value(format!("Port could not be cast to integer value as {}", crate::py::str_repr(port))));
        }
        port.parse().map(Some).map_err(|_| Error::value("Port out of range 0-65535"))
    }

    pub fn is_http(&self) -> bool {
        matches!(&*self.scheme, "http" | "https") && !self.netloc.is_empty()
    }
}

/// `model_wire.hostname`：认服务商用，解析不了是空串。
pub fn hostname(base_url: &str) -> String {
    Url::parse(base_url.trim_matches(is_space)).map(|url| url.host()).unwrap_or_default()
}

/// `text[:count]` 的长度是不是超了，按字数。
pub fn longer(text: &str, count: usize) -> bool {
    text.char_indices().nth(count).is_some()
}

/// 随机的十六进制串，和 `uuid4().hex` 一样长、一样的版本位。
pub fn random_hex() -> String {
    static COUNT: AtomicU64 = AtomicU64::new(0);
    // 标准库的哈希种子来自系统随机数
    let word = || RandomState::new().hash_one(COUNT.fetch_add(1, Ordering::Relaxed));
    let (high, low) = (word() & !0xf000 | 0x4000, word() & !(3 << 62) | 1 << 63);
    format!("{high:016x}{low:016x}")
}

/// `str(uuid)`
pub fn dashed(hex: &str) -> String {
    format!("{}-{}-{}-{}-{}", &hex[..8], &hex[8..12], &hex[12..16], &hex[16..20], &hex[20..])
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
        assert_eq!(["", "a", "ab", "abc", "abcd"].map(|text| base64(text.as_bytes())), ["", "YQ==", "YWI=", "YWJj", "YWJjZA=="]);
        assert_eq!(quote("a/b 中~"), "a%2Fb%20%E4%B8%AD~");
        assert_eq!(urlencode(&[("q", "热 a&b".into()), ("limit", "8".into())]), "q=%E7%83%AD+a%26b&limit=8");
    }

    #[test]
    fn parses_urls() {
        let url = Url::parse("HTTPS://u:p@API.x.com:8443/v1/?q#f").unwrap();
        assert_eq!((&*url.scheme, url.netloc, url.path), ("https", "u:p@API.x.com:8443", "/v1/"));
        assert_eq!((url.host(), url.port().unwrap()), ("api.x.com".into(), Some(8443)));
        assert_eq!(hostname(" http://[::1]:11434/v1"), "::1");
        assert_eq!(hostname("api.x.com/v1"), "");
        assert!(Url::parse("http://[::1/v1").is_err());
        assert!(Url::parse("http://x:9x").unwrap().port().is_err());
    }

    #[test]
    fn random_ids_look_like_uuid4() {
        let (a, b) = (random_hex(), random_hex());
        assert_ne!(a, b);
        assert_eq!((a.len(), &a[12..13]), (32, "4"));
        assert!("89ab".contains(&a[16..17]));
    }
}
