//! CMap：字符码 → CID（`Encoding`），或字符码 → 文字（`ToUnicode`）。

use std::collections::HashMap;

use crate::lexer::Lexer;
use crate::object::Object;

/// 一个文件里最多收多少条，防坏文件写一个超大的范围。
const MAX_ENTRIES: usize = 1 << 20;

#[derive(Debug, Default, Clone)]
pub(crate) struct CMap {
    /// （字节数，起，止）
    pub spaces: Vec<(usize, u32, u32)>,
    /// （字节数，起，止，起头的 CID），按起头排好。
    cid_ranges: Vec<(usize, u32, u32, u32)>,
    text: HashMap<u32, String>,
    pub vertical: bool,
}

fn code(bytes: &[u8]) -> u32 {
    bytes.iter().take(4).fold(0, |value, byte| value << 8 | u32::from(*byte))
}

pub(crate) fn utf16(bytes: &[u8]) -> String {
    if let [byte] = bytes {
        return char::from(*byte).to_string();
    }
    let units: Vec<u16> = bytes.chunks_exact(2).map(|pair| u16::from_be_bytes([pair[0], pair[1]])).collect();
    String::from_utf16_lossy(&units)
}

impl CMap {
    /// 两个字节一个字，CID 就是字符码。
    pub fn identity(vertical: bool) -> Self {
        Self { spaces: vec![(2, 0, 0xffff)], cid_ranges: vec![(2, 0, 0xffff, 0)], vertical, ..Self::default() }
    }

    /// `base` 按 `usecmap` 给的名字找另一张。
    pub fn parse(data: &[u8], base: &dyn Fn(&str) -> Option<CMap>) -> Self {
        let mut cmap = Self::default();
        let mut lexer = Lexer::new(data, 0);
        let mut stack: Vec<Object> = Vec::new();
        loop {
            lexer.skip_space();
            if lexer.peek().is_none() {
                break;
            }
            if let Some(object) = lexer.object() {
                stack.push(object);
                continue;
            }
            let word = lexer.token();
            if word.is_empty() {
                lexer.pos += 1;
                continue;
            }
            cmap.keyword(word, &stack, base);
            // `/WMode 1 def`、`n beginbfchar` 前面的都用完了
            stack.clear();
        }
        cmap.cid_ranges.sort_by_key(|range| (range.0, range.1));
        cmap
    }

    fn keyword(&mut self, word: &[u8], stack: &[Object], base: &dyn Fn(&str) -> Option<CMap>) {
        let string = |object: &Object| match object {
            Object::String(bytes) => Some(bytes.clone()),
            _ => None,
        };
        match word {
            b"usecmap" => {
                let name = stack.last().and_then(Object::as_name).and_then(|name| std::str::from_utf8(name).ok());
                if let Some(other) = name.and_then(base) {
                    *self = other;
                }
            }
            b"def" => {
                if let [.., Object::Name(name), Object::Int(mode)] = stack {
                    if name == b"WMode" {
                        self.vertical = *mode == 1;
                    }
                }
            }
            b"endcodespacerange" => {
                for pair in stack.chunks_exact(2) {
                    if let (Some(low), Some(high)) = (string(&pair[0]), string(&pair[1])) {
                        self.spaces.push((low.len().clamp(1, 4), code(&low), code(&high)));
                    }
                }
            }
            b"endcidchar" => {
                for pair in stack.chunks_exact(2) {
                    if let (Some(from), Some(cid)) = (string(&pair[0]), pair[1].as_int()) {
                        self.cid_ranges.push((from.len(), code(&from), code(&from), cid.max(0) as u32));
                    }
                }
            }
            b"endcidrange" => {
                for item in stack.chunks_exact(3) {
                    if let (Some(low), Some(high), Some(cid)) = (string(&item[0]), string(&item[1]), item[2].as_int()) {
                        self.cid_ranges.push((low.len(), code(&low), code(&high), cid.max(0) as u32));
                    }
                }
            }
            b"endbfchar" => {
                for pair in stack.chunks_exact(2) {
                    if let (Some(from), Some(to)) = (string(&pair[0]), string(&pair[1])) {
                        self.text.insert(code(&from), utf16(&to));
                    }
                }
            }
            b"endbfrange" => {
                for item in stack.chunks_exact(3) {
                    if let (Some(low), Some(high)) = (string(&item[0]), string(&item[1])) {
                        self.text_range(code(&low), code(&high), &item[2]);
                    }
                }
            }
            _ => {}
        }
    }

    fn text_range(&mut self, low: u32, high: u32, to: &Object) {
        for (offset, from) in (low..=high).enumerate() {
            if self.text.len() >= MAX_ENTRIES {
                return;
            }
            let text = match to {
                Object::Array(items) => match items.get(offset) {
                    Some(Object::String(bytes)) => utf16(bytes),
                    _ => return,
                },
                Object::String(bytes) => {
                    // 最后一个字往后数
                    let mut text = utf16(bytes);
                    let last = text.pop().map_or(0, u32::from) + offset as u32;
                    text.push(char::from_u32(last).unwrap_or('\u{fffd}'));
                    text
                }
                _ => return,
            };
            self.text.insert(from, text);
        }
    }

    pub fn has_text(&self) -> bool {
        !self.text.is_empty()
    }

    pub fn text(&self, code: u32) -> Option<&str> {
        self.text.get(&code).map(String::as_str)
    }

    /// 从字符串开头取一个字符码：（码，字节数）。
    pub fn next_code(&self, bytes: &[u8]) -> (u32, usize) {
        for length in 1..=bytes.len().min(4) {
            let value = code(&bytes[..length]);
            let fits = |space: &&(usize, u32, u32)| {
                // 每个字节都要在自己的范围里
                space.0 == length
                    && (0..length).all(|i| {
                        let byte = |v: u32| v >> (8 * i) & 0xff;
                        (byte(space.1)..=byte(space.2)).contains(&byte(value))
                    })
            };
            if self.spaces.iter().find(fits).is_some() {
                return (value, length);
            }
        }
        let length = self.spaces.iter().map(|space| space.0).min().unwrap_or(1).min(bytes.len()).max(1);
        (code(&bytes[..length]), length)
    }

    pub fn cid(&self, code: u32, length: usize) -> u32 {
        let end = self.cid_ranges.partition_point(|range| (range.0, range.1) <= (length, code));
        // 范围可能重叠，往前多看几个
        let hit = self.cid_ranges[..end].iter().rev().take(8).find(|range| range.0 == length && code <= range.2);
        hit.map_or(0, |range| range.3 + (code - range.1))
    }
}
