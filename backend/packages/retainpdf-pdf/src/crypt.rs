//! 解密：标准安全处理器的 R2–R6（RC4、AES-128、AES-256），只试空的用户密码。
//! 出版社的 PDF 常这样加密（能打开、限制打印），我们读进来就是明文，写出去也不再加密。

use crate::crypt_tables::{SHA384_INIT, SHA512_INIT, SHA512_ROUND};
use crate::object::{Dict, Object};
use crate::{Error, Result};

// ── 哈希 ────────────────────────────────────────────────────────────────────

fn padded(data: &[u8], block: usize, length_size: usize, big_endian: bool) -> Vec<u8> {
    let mut message = data.to_vec();
    message.push(0x80);
    while message.len() % block != block - length_size {
        message.push(0);
    }
    let bits = data.len() as u64 * 8;
    message.resize(message.len() + length_size - 8, 0);
    message.extend(if big_endian { bits.to_be_bytes() } else { bits.to_le_bytes() });
    message
}

pub(crate) fn md5(data: &[u8]) -> [u8; 16] {
    const SHIFTS: [[u32; 4]; 4] = [[7, 12, 17, 22], [5, 9, 14, 20], [4, 11, 16, 23], [6, 10, 15, 21]];
    let mut state = [0x6745_2301u32, 0xefcd_ab89, 0x98ba_dcfe, 0x1032_5476];
    let table: [u32; 64] = std::array::from_fn(|i| (((i + 1) as f64).sin().abs() * 4_294_967_296.0) as u32);
    for block in padded(data, 64, 8, false).chunks(64) {
        let word = |i: usize| u32::from_le_bytes([block[i * 4], block[i * 4 + 1], block[i * 4 + 2], block[i * 4 + 3]]);
        let [mut a, mut b, mut c, mut d] = state;
        for i in 0..64 {
            let (mix, pick) = match i / 16 {
                0 => (b & c | !b & d, i),
                1 => (d & b | !d & c, (5 * i + 1) % 16),
                2 => (b ^ c ^ d, (3 * i + 5) % 16),
                _ => (c ^ (b | !d), 7 * i % 16),
            };
            let sum = a.wrapping_add(mix).wrapping_add(table[i]).wrapping_add(word(pick));
            (a, d, c) = (d, c, b);
            b = b.wrapping_add(sum.rotate_left(SHIFTS[i / 16][i % 4]));
        }
        for (slot, value) in state.iter_mut().zip([a, b, c, d]) {
            *slot = slot.wrapping_add(value);
        }
    }
    let mut out = [0; 16];
    out.chunks_mut(4).zip(state).for_each(|(chunk, word)| chunk.copy_from_slice(&word.to_le_bytes()));
    out
}

/// SHA-256 和 SHA-512 只差字长、轮数和移位，用一个宏写。
macro_rules! sha2 {
    ($name:ident, $word:ty, $bytes:literal, $rounds:literal, $constant:expr, [$a:literal $b:literal $c:literal], [$d:literal $e:literal $f:literal], [$g:literal $h:literal $i:literal], [$j:literal $k:literal $l:literal]) => {
        fn $name(data: &[u8], mut state: [$word; 8]) -> Vec<u8> {
            for block in padded(data, $bytes * 16, $bytes * 2, true).chunks($bytes * 16) {
                let mut w: Vec<$word> = block
                    .chunks($bytes)
                    .map(|chunk| chunk.iter().fold(0, |value, byte| value << 8 | <$word>::from(*byte)))
                    .collect();
                for i in 16..$rounds {
                    let (x, y) = (w[i - 15], w[i - 2]);
                    let small = x.rotate_right($a) ^ x.rotate_right($b) ^ (x >> $c);
                    let large = y.rotate_right($d) ^ y.rotate_right($e) ^ (y >> $f);
                    w.push(w[i - 16].wrapping_add(small).wrapping_add(w[i - 7]).wrapping_add(large));
                }
                let [mut a, mut b, mut c, mut d, mut e, mut f, mut g, mut h] = state;
                for i in 0..$rounds {
                    let mix = e.rotate_right($j) ^ e.rotate_right($k) ^ e.rotate_right($l);
                    let first = h
                        .wrapping_add(mix)
                        .wrapping_add(e & f ^ !e & g)
                        .wrapping_add($constant(i))
                        .wrapping_add(w[i]);
                    let mix = a.rotate_right($g) ^ a.rotate_right($h) ^ a.rotate_right($i);
                    let second = mix.wrapping_add(a & b ^ a & c ^ b & c);
                    (h, g, f, e, d, c, b, a) = (g, f, e, d.wrapping_add(first), c, b, a, first.wrapping_add(second));
                }
                for (slot, value) in state.iter_mut().zip([a, b, c, d, e, f, g, h]) {
                    *slot = slot.wrapping_add(value);
                }
            }
            state.iter().flat_map(|word| word.to_be_bytes()).collect()
        }
    };
}
sha2!(sha256_rounds, u32, 4, 64, |i: usize| (SHA512_ROUND[i] >> 32) as u32, [7 18 3], [17 19 10], [2 13 22], [6 11 25]);
sha2!(sha512_rounds, u64, 8, 80, |i: usize| SHA512_ROUND[i], [1 8 7], [19 61 6], [28 34 39], [14 18 41]);

pub(crate) fn sha256(data: &[u8]) -> Vec<u8> {
    sha256_rounds(data, SHA512_INIT.map(|word| (word >> 32) as u32))
}

fn sha384(data: &[u8]) -> Vec<u8> {
    let mut out = sha512_rounds(data, SHA384_INIT);
    out.truncate(48);
    out
}

fn sha512(data: &[u8]) -> Vec<u8> {
    sha512_rounds(data, SHA512_INIT)
}

// ── 对称加密 ────────────────────────────────────────────────────────────────

fn rc4(key: &[u8], data: &[u8]) -> Vec<u8> {
    let mut state: [u8; 256] = std::array::from_fn(|i| i as u8);
    let mut j = 0u8;
    for i in 0..256 {
        j = j.wrapping_add(state[i]).wrapping_add(key[i % key.len()]);
        state.swap(i, usize::from(j));
    }
    let (mut i, mut j) = (0u8, 0u8);
    data.iter()
        .map(|byte| {
            i = i.wrapping_add(1);
            j = j.wrapping_add(state[usize::from(i)]);
            state.swap(usize::from(i), usize::from(j));
            byte ^ state[usize::from(state[usize::from(i)].wrapping_add(state[usize::from(j)]))]
        })
        .collect()
}

fn times(mut a: u8, mut b: u8) -> u8 {
    let mut product = 0;
    while b > 0 {
        if b & 1 == 1 {
            product ^= a;
        }
        a = a << 1 ^ if a & 0x80 != 0 { 0x1b } else { 0 };
        b >>= 1;
    }
    product
}

struct Aes {
    forward: [u8; 256],
    inverse: [u8; 256],
    /// 逆列混合的乘法表：×9、×11、×13、×14。
    unmix: [[u8; 256]; 4],
    keys: Vec<[u8; 16]>,
}

impl Aes {
    fn new(key: &[u8]) -> Self {
        // S 盒现算：GF(2^8) 的逆元再做仿射变换（3 是生成元，246 = 3 的逆）
        let (mut forward, mut inverse) = ([0u8; 256], [0u8; 256]);
        let (mut p, mut q) = (1u8, 1u8);
        loop {
            p = times(p, 3);
            q = times(q, 0xf6);
            forward[usize::from(p)] =
                q ^ q.rotate_left(1) ^ q.rotate_left(2) ^ q.rotate_left(3) ^ q.rotate_left(4) ^ 0x63;
            if p == 1 {
                break;
            }
        }
        forward[0] = 0x63;
        (0..256).for_each(|i| inverse[usize::from(forward[i])] = i as u8);
        let unmix = [9, 11, 13, 14].map(|factor| std::array::from_fn(|i| times(i as u8, factor)));

        let words = key.len() / 4;
        let mut schedule: Vec<[u8; 4]> = key.chunks(4).map(|c| [c[0], c[1], c[2], c[3]]).collect();
        let mut round = 1u8;
        for i in words..4 * (words + 7) {
            let mut word = schedule[i - 1];
            if i % words == 0 {
                word.rotate_left(1);
                word = word.map(|b| forward[usize::from(b)]);
                word[0] ^= round;
                round = times(round, 2);
            } else if words > 6 && i % words == 4 {
                word = word.map(|b| forward[usize::from(b)]);
            }
            schedule.push(std::array::from_fn(|b| word[b] ^ schedule[i - words][b]));
        }
        let keys = schedule.chunks(4).map(|c| std::array::from_fn(|i| c[i / 4][i % 4])).collect();
        Self { forward, inverse, unmix, keys }
    }

    fn add_key(block: &mut [u8; 16], key: &[u8; 16]) {
        block.iter_mut().zip(key).for_each(|(b, k)| *b ^= k);
    }

    fn encrypt_block(&self, block: &mut [u8; 16]) {
        Self::add_key(block, &self.keys[0]);
        for (round, key) in self.keys.iter().enumerate().skip(1) {
            let old = *block;
            *block = std::array::from_fn(|i| self.forward[usize::from(old[(i + i % 4 * 4) % 16])]);
            if round + 1 < self.keys.len() {
                for column in block.chunks_mut(4) {
                    let c = [column[0], column[1], column[2], column[3]];
                    let all = c[0] ^ c[1] ^ c[2] ^ c[3];
                    (0..4).for_each(|i| column[i] = c[i] ^ all ^ times(c[i] ^ c[(i + 1) % 4], 2));
                }
            }
            Self::add_key(block, key);
        }
    }

    fn decrypt_block(&self, block: &mut [u8; 16]) {
        for round in (1..self.keys.len()).rev() {
            Self::add_key(block, &self.keys[round]);
            if round + 1 < self.keys.len() {
                for column in block.chunks_mut(4) {
                    let c = [column[0], column[1], column[2], column[3]].map(usize::from);
                    let [nine, eleven, thirteen, fourteen] = &self.unmix;
                    (0..4).for_each(|i| {
                        column[i] = fourteen[c[i]] ^ eleven[c[(i + 1) % 4]] ^ thirteen[c[(i + 2) % 4]] ^ nine[c[(i + 3) % 4]]
                    });
                }
            }
            let old = *block;
            *block = std::array::from_fn(|i| self.inverse[usize::from(old[(i + 16 - i % 4 * 4) % 16])]);
        }
        Self::add_key(block, &self.keys[0]);
    }

    fn cbc_decrypt(&self, mut iv: [u8; 16], data: &[u8]) -> Vec<u8> {
        let mut out = Vec::with_capacity(data.len());
        for chunk in data.chunks_exact(16) {
            let mut block: [u8; 16] = std::array::from_fn(|i| chunk[i]);
            let cipher = block;
            self.decrypt_block(&mut block);
            Self::add_key(&mut block, &iv);
            out.extend_from_slice(&block);
            iv = cipher;
        }
        out
    }

    fn cbc_encrypt(&self, mut iv: [u8; 16], data: &[u8]) -> Vec<u8> {
        let mut out = Vec::with_capacity(data.len());
        for chunk in data.chunks_exact(16) {
            chunk.iter().enumerate().for_each(|(i, b)| iv[i] ^= b);
            self.encrypt_block(&mut iv);
            out.extend_from_slice(&iv);
        }
        out
    }
}

/// PDF 里的 AES 数据：开头 16 字节是初始向量，结尾是 PKCS#5 填充。
fn aes_decrypt(key: &[u8], data: &[u8]) -> Vec<u8> {
    if data.len() < 32 {
        return Vec::new();
    }
    let mut out = Aes::new(key).cbc_decrypt(std::array::from_fn(|i| data[i]), &data[16..]);
    let padding = usize::from(out.last().copied().unwrap_or(0));
    if (1..=16).contains(&padding) && padding <= out.len() {
        out.truncate(out.len() - padding);
    }
    out
}

// ── PDF 的安全处理器 ────────────────────────────────────────────────────────

#[derive(Clone, Copy, PartialEq)]
enum Method {
    Identity,
    Rc4,
    Aes128,
    Aes256,
}

pub(crate) struct Decryptor {
    key: Vec<u8>,
    strings: Method,
    streams: Method,
    encrypt_metadata: bool,
}

const PADDING: [u8; 32] = [
    0x28, 0xBF, 0x4E, 0x5E, 0x4E, 0x75, 0x8A, 0x41, 0x64, 0x00, 0x4E, 0x56, 0xFF, 0xFA, 0x01, 0x08, 0x2E, 0x2E, 0x00, 0xB6,
    0xD0, 0x68, 0x3E, 0x80, 0x2F, 0x0C, 0xA9, 0xFE, 0x64, 0x53, 0x69, 0x7A,
];

impl Decryptor {
    pub fn new(dict: &Dict, id: &[u8]) -> Result<Self> {
        let int = |key: &str, default: i64| dict.get(key).and_then(Object::as_int).unwrap_or(default);
        let bytes = |key: &str| match dict.get(key) {
            Some(Object::String(value)) => value.clone(),
            _ => Vec::new(),
        };
        if dict.get("Filter").and_then(Object::as_name) != Some(b"Standard") {
            return Err(Error::new("unsupported PDF encryption handler"));
        }
        let (version, revision) = (int("V", 0), int("R", 0));
        let encrypt_metadata = !matches!(dict.get("EncryptMetadata"), Some(Object::Bool(false)));
        let method = |key: &str| {
            let name = dict.get(key).and_then(Object::as_name).unwrap_or(b"Identity");
            let filters = dict.get("CF").and_then(Object::as_dict);
            let filter = filters.and_then(|f| f.get(std::str::from_utf8(name).ok()?)).and_then(Object::as_dict);
            match filter.and_then(|f| f.get("CFM")).and_then(Object::as_name) {
                Some(b"V2") => Method::Rc4,
                Some(b"AESV2") => Method::Aes128,
                Some(b"AESV3") => Method::Aes256,
                _ => Method::Identity,
            }
        };
        let (strings, streams) = match version {
            1..=3 => (Method::Rc4, Method::Rc4),
            4 | 5 => (method("StrF"), method("StmF")),
            _ => return Err(Error::new(format!("unsupported PDF encryption version {version}"))),
        };
        let (user, owner) = (bytes("U"), bytes("O"));
        let key = if revision >= 5 {
            let part = |from: usize, to: usize| user.get(from..to).unwrap_or_default();
            if user.len() < 48 || bytes("UE").len() != 32 || modern_hash(revision, part(32, 40)) != part(0, 32) {
                return Err(Error::new("PDF is password protected"));
            }
            Aes::new(&modern_hash(revision, part(40, 48))).cbc_decrypt([0; 16], &bytes("UE"))
        } else {
            let length = if version == 1 { 5 } else { (int("Length", if version == 4 { 128 } else { 40 }) / 8).clamp(5, 16) as usize };
            let mut seed = [&PADDING[..], &owner[..owner.len().min(32)], &(int("P", 0) as i32).to_le_bytes(), id].concat();
            if revision >= 4 && !encrypt_metadata {
                seed.extend([0xff; 4]);
            }
            let mut digest = md5(&seed);
            if revision >= 3 {
                (0..50).for_each(|_| digest = md5(&digest[..length]));
            }
            let key = digest[..length].to_vec();
            let expected = if revision == 2 {
                rc4(&key, &PADDING)
            } else {
                (0..20u8).fold(md5(&[&PADDING[..], id].concat()).to_vec(), |data, round| {
                    rc4(&key.iter().map(|b| b ^ round).collect::<Vec<_>>(), &data)
                })
            };
            if user.get(..expected.len()) != Some(&expected[..]) {
                return Err(Error::new("PDF is password protected"));
            }
            key
        };
        Ok(Self { key, strings, streams, encrypt_metadata })
    }

    fn decrypt(&self, method: Method, id: u32, generation: u16, data: &[u8]) -> Vec<u8> {
        if method == Method::Identity {
            return data.to_vec();
        }
        if method == Method::Aes256 {
            return aes_decrypt(&self.key, data);
        }
        let mut seed = [&self.key[..], &id.to_le_bytes()[..3], &generation.to_le_bytes()].concat();
        if method == Method::Aes128 {
            seed.extend(b"sAlT");
        }
        let key = md5(&seed);
        if method == Method::Rc4 {
            rc4(&key[..(self.key.len() + 5).min(16)], data)
        } else {
            aes_decrypt(&key, data)
        }
    }

    /// 解开一个间接对象里的所有字符串和流数据。
    pub fn object(&self, id: u32, generation: u16, object: &mut Object) {
        match object {
            Object::String(value) => *value = self.decrypt(self.strings, id, generation, value),
            Object::Array(items) => items.iter_mut().for_each(|item| self.object(id, generation, item)),
            Object::Dict(dict) => dict.values_mut().for_each(|value| self.object(id, generation, value)),
            Object::Stream(stream) => {
                let kind = stream.dict.get("Type").and_then(Object::as_name).unwrap_or_default();
                let plain = kind == b"XRef" || kind == b"Metadata" && !self.encrypt_metadata;
                if !plain && self.streams != Method::Identity {
                    stream.data = self.decrypt(self.streams, id, generation, &stream.data).into();
                }
                stream.dict.values_mut().for_each(|value| self.object(id, generation, value));
            }
            _ => {}
        }
    }
}

/// R5 是一次 SHA-256；R6 是反复加密加哈希的加固版（ISO 32000-2 算法 2.B），密码是空的。
fn modern_hash(revision: i64, salt: &[u8]) -> Vec<u8> {
    let mut key = sha256(salt);
    if revision < 6 {
        return key;
    }
    let mut round = 0;
    loop {
        let data = Aes::new(&key[..16]).cbc_encrypt(std::array::from_fn(|i| key[16 + i]), &key.repeat(64));
        key = match data[..16].iter().map(|b| u32::from(*b)).sum::<u32>() % 3 {
            0 => sha256(&data),
            1 => sha384(&data),
            _ => sha512(&data),
        };
        round += 1;
        if round >= 64 && u32::from(data.last().copied().unwrap_or(0)) <= round - 32 {
            key.truncate(32);
            return key;
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn hex(data: &[u8]) -> String {
        data.iter().map(|b| format!("{b:02x}")).collect()
    }

    #[test]
    fn hashes_match_the_published_vectors() {
        assert_eq!(hex(&md5(b"abc")), "900150983cd24fb0d6963f7d28e17f72");
        assert_eq!(hex(&md5(&[b'a'; 119])), "8a7bd0732ed6a28ce75f6dabc90e1613");
        assert_eq!(hex(&sha256(b"abc")), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
        assert!(hex(&sha384(b"abc")).starts_with("cb00753f45a35e8bb5a03d699ac65007272c32ab0eded163"));
        assert!(hex(&sha512(b"abc")).starts_with("ddaf35a193617abacc417349ae204131"));
    }

    #[test]
    fn ciphers_match_the_published_vectors() {
        assert_eq!(hex(&rc4(b"Key", b"Plaintext")), "bbf316e8d940af0ad3");
        let plain: [u8; 16] = std::array::from_fn(|i| (i * 0x11) as u8);
        for (size, expected) in [(16, "69c4e0d86a7b0430d8cdb78070b4c55a"), (32, "8ea2b7ca516745bfeafc49904b496089")] {
            let aes = Aes::new(&(0..size).collect::<Vec<u8>>());
            let mut block = plain;
            aes.encrypt_block(&mut block);
            assert_eq!(hex(&block), expected);
            aes.decrypt_block(&mut block);
            assert_eq!(block, plain);
        }
    }
}
