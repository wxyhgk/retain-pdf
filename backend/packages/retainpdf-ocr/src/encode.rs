//! 几样小东西：SHA-256、base64、按 shell 的规矩拆命令行、Python 的字节串写法。
use retainpdf_py::{Error, Result};
use std::io::Read;
use std::path::Path;

const ROUND: [u32; 64] = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01,
    0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc,
    0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147,
    0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08,
    0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
    0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
];

fn compress(state: &mut [u32; 8], block: &[u8]) {
    let mut words = [0u32; 64];
    for (word, bytes) in words.iter_mut().zip(block.chunks_exact(4)) {
        *word = bytes.iter().fold(0, |word, byte| word << 8 | u32::from(*byte));
    }
    for at in 16..64 {
        let (a, b) = (words[at - 15], words[at - 2]);
        let a = a.rotate_right(7) ^ a.rotate_right(18) ^ a >> 3;
        let b = b.rotate_right(17) ^ b.rotate_right(19) ^ b >> 10;
        words[at] = words[at - 16].wrapping_add(a).wrapping_add(words[at - 7]).wrapping_add(b);
    }
    let [mut a, mut b, mut c, mut d, mut e, mut f, mut g, mut h] = *state;
    for (word, constant) in words.iter().zip(ROUND) {
        let sum = e.rotate_right(6) ^ e.rotate_right(11) ^ e.rotate_right(25);
        let first = h.wrapping_add(sum).wrapping_add(e & f ^ !e & g).wrapping_add(constant).wrapping_add(*word);
        let sum = a.rotate_right(2) ^ a.rotate_right(13) ^ a.rotate_right(22);
        let second = sum.wrapping_add(a & b ^ a & c ^ b & c);
        (h, g, f, e, d, c, b, a) = (g, f, e, d.wrapping_add(first), c, b, a, first.wrapping_add(second));
    }
    for (state, add) in state.iter_mut().zip([a, b, c, d, e, f, g, h]) {
        *state = state.wrapping_add(add);
    }
}

fn sha256(mut input: impl Read) -> std::io::Result<String> {
    let mut state = [
        0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
    ];
    let mut length = 0u64;
    let mut buffer = Vec::with_capacity(1 << 20);
    loop {
        buffer.clear();
        input.by_ref().take(1 << 20).read_to_end(&mut buffer)?;
        length += buffer.len() as u64;
        let is_last = buffer.len() < 1 << 20;
        if is_last {
            buffer.push(0x80);
            buffer.resize(buffer.len().next_multiple_of(64) + if (buffer.len() - 1) % 64 >= 56 { 64 } else { 0 }, 0);
            let end = buffer.len();
            buffer[end - 8..].copy_from_slice(&(length * 8).to_be_bytes());
        }
        buffer.chunks_exact(64).for_each(|block| compress(&mut state, block));
        if is_last {
            return Ok(state.iter().map(|word| format!("{word:08x}")).collect());
        }
    }
}

pub fn file_sha256(path: &Path) -> Result<String> {
    std::fs::File::open(path).and_then(sha256).map_err(|error| Error::os(&error, path))
}

const ALPHABET: &[u8; 64] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

pub fn base64(data: &[u8]) -> String {
    let mut out = String::with_capacity(data.len().div_ceil(3) * 4);
    for group in data.chunks(3) {
        let bits = group.iter().fold(0u32, |bits, byte| bits << 8 | u32::from(*byte)) << (8 * (3 - group.len()));
        for at in 0..4 {
            let char = ALPHABET[(bits >> (18 - 6 * at) & 63) as usize];
            out.push(if at <= group.len() { char.into() } else { '=' });
        }
    }
    out
}

/// 不在字母表里的字符跳过，照 Python 的 `b64decode`。
pub fn from_base64(text: &str) -> Result<Vec<u8>> {
    if !text.is_ascii() {
        return Err(Error::value("string argument should contain only ASCII characters"));
    }
    let (mut out, mut bits, mut count, mut pads) = (Vec::with_capacity(text.len() / 4 * 3), 0u32, 0usize, 0);
    for byte in text.bytes() {
        if byte == b'=' {
            pads += 1;
            if count % 4 >= 2 && count % 4 + pads >= 4 {
                return Ok(out);
            }
            continue;
        }
        let value = match byte {
            b'A'..=b'Z' => byte - b'A',
            b'a'..=b'z' => byte - b'a' + 26,
            b'0'..=b'9' => byte - b'0' + 52,
            b'+' => 62,
            b'/' => 63,
            _ => continue,
        };
        pads = 0;
        bits = bits << 6 | u32::from(value);
        count += 1;
        match count % 4 {
            0 => out.push(bits as u8),
            2 => out.push((bits >> 4) as u8),
            3 => out.push((bits >> 2) as u8),
            _ => {}
        }
    }
    match count % 4 {
        0 => Ok(out),
        1 => Err(Error::new(
            "Error",
            format!("Invalid base64-encoded string: number of data characters ({count}) cannot be 1 more than a multiple of 4"),
        )),
        _ => Err(Error::new("Error", "Incorrect padding")),
    }
}

/// `shlex.split`
pub fn split_command(text: &str) -> Result<Vec<String>> {
    let (mut words, mut word) = (Vec::new(), None::<String>);
    let mut chars = text.chars();
    while let Some(char) = chars.next() {
        match char {
            ' ' | '\t' | '\r' | '\n' => words.extend(word.take()),
            '\\' => word.get_or_insert_default().push(chars.next().ok_or_else(|| Error::value("No escaped character"))?),
            quote @ ('\'' | '"') => {
                let word = word.get_or_insert_default();
                loop {
                    match chars.next().ok_or_else(|| Error::value("No closing quotation"))? {
                        char if char == quote => break,
                        '\\' if quote == '"' => {
                            let next = chars.next().ok_or_else(|| Error::value("No escaped character"))?;
                            if !matches!(next, '"' | '\\') {
                                word.push('\\');
                            }
                            word.push(next);
                        }
                        char => word.push(char),
                    }
                }
            }
            char => word.get_or_insert_default().push(char),
        }
    }
    words.extend(word);
    Ok(words)
}

/// `str(b"…")`
pub fn bytes_repr(data: &[u8]) -> String {
    let quote = if data.contains(&b'\'') && !data.contains(&b'"') { '"' } else { '\'' };
    let mut out = format!("b{quote}");
    for &byte in data {
        match byte {
            b'\n' => out.push_str("\\n"),
            b'\r' => out.push_str("\\r"),
            b'\t' => out.push_str("\\t"),
            b'\\' => out.push_str("\\\\"),
            b' '..=b'~' if char::from(byte) == quote => out.extend(['\\', quote]),
            b' '..=b'~' => out.push(byte.into()),
            _ => out.push_str(&format!("\\x{byte:02x}")),
        }
    }
    out.push(quote);
    out
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn hashes_match_the_standard() {
        let hash = |data: &[u8]| sha256(data).unwrap();
        assert_eq!(hash(b""), "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
        assert_eq!(hash(b"abc"), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
        assert_eq!(hash(&[b'a'; 1_000_000]), "cdc76e5c9914fb9281a1c7e284d73e67f1809a48a497200e046d39ccc7112cd0");
        // 补齐正好多一块、少一块，和正好一个缓冲区
        assert_eq!(hash(&[0; 55]), "02779466cdec163811d078815c633f21901413081449002f24aa3e80f0b88ef7");
        assert_eq!(hash(&[0; 56]), "d4817aa5497628e7c77e6b606107042bbba3130888c5f47a375e6179be789fbb");
        assert_eq!(hash(&[0; 64]), "f5a5fd42d16a20302798ef6ed309979b43003d2320d9f0e8ea9831a92759fb4b");
        assert_eq!(hash(&vec![0; 1 << 20]), "30e14955ebf1352266dc2ff8067e68104607e750abb9d3b36582b8af909fcb58");
    }

    #[test]
    fn base64_both_ways() {
        for (plain, text) in [("", ""), ("f", "Zg=="), ("fo", "Zm8="), ("foo", "Zm9v"), ("fooba", "Zm9vYmE=")] {
            assert_eq!(base64(plain.as_bytes()), text);
            assert_eq!(from_base64(text).unwrap(), plain.as_bytes());
        }
        assert_eq!(from_base64("Zm9v\nYm-Fy==").unwrap(), b"foobar");
        assert_eq!(from_base64("Zm8").unwrap_err().message, "Incorrect padding");
        assert!(from_base64("Zm9vY").unwrap_err().message.contains("(5) cannot be 1 more"));
    }

    #[test]
    fn commands_split_like_a_shell() {
        let split = |text: &str| split_command(text).unwrap();
        assert_eq!(split(r#"  python 'a b.py' "x \"y\" \z" c\ d '' e"f"g "#), ["python", "a b.py", r#"x "y" \z"#, "c d", "", "efg"]);
        assert!(split(" \n").is_empty());
        assert_eq!(split_command("a 'b").unwrap_err().message, "No closing quotation");
        assert_eq!(split_command("a \\").unwrap_err().message, "No escaped character");
    }
}
