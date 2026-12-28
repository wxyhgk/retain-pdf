//! 随机编号和 base64。
use std::hash::{BuildHasher, RandomState};
use std::sync::atomic::{AtomicU64, Ordering};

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

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn random_ids_look_like_uuid4() {
        let (a, b) = (random_hex(), random_hex());
        assert_ne!(a, b);
        assert_eq!((a.len(), &a[12..13]), (32, "4"));
        assert!("89ab".contains(&a[16..17]));
    }

    #[test]
    fn encodes_base64() {
        assert_eq!(["", "a", "ab", "abc", "abcd"].map(|text| base64(text.as_bytes())), ["", "YQ==", "YWI=", "YWJj", "YWJjZA=="]);
    }
}
