//! 解析。报错的说法和位置照 Python。
use crate::{mark, Key, Object, Value, MARK};
use std::fmt;

/// 数组、对象最多嵌套这么多层，防止坏文件把栈撑爆。
pub const MAX_DEPTH: usize = 1000;
/// Python 3.11 的 `int()` 只收这么多位。
const MAX_INT_DIGITS: usize = 4300;

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Error {
    pub message: &'static str,
    /// 从 1 数起；列按字符数，不按字节。
    pub line: usize,
    pub column: usize,
    /// 从 0 数起的第几个字符。
    pub char: usize,
}

impl fmt::Display for Error {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{}: line {} column {} (char {})", self.message, self.line, self.column, self.char)
    }
}

impl std::error::Error for Error {}

fn error_at(before: &str, message: &'static str) -> Error {
    let line_start = before.rfind('\n').map_or(0, |i| i + 1);
    Error {
        message,
        line: before.matches('\n').count() + 1,
        column: before[line_start..].chars().count() + 1,
        char: before.chars().count(),
    }
}

/// 等于 `json.loads(文字)`。
pub fn parse(text: &str) -> Result<Value, Error> {
    run(text, Parser::document)
}

/// 等于 `JSONDecoder().raw_decode(文字)`：只读开头的一个值，后面还有别的不管。返回值和读到第几个字节。
pub fn parse_prefix(text: &str) -> Result<(Value, usize), Error> {
    run(text, |parser| Ok((parser.value()?, parser.pos)))
}

fn run<'a, T>(text: &'a str, read: impl FnOnce(&mut Parser<'a>) -> Result<T, Fail>) -> Result<T, Error> {
    let bytes = text.as_bytes();
    let mut parser = Parser {
        text,
        bytes,
        pos: 0,
        depth: 0,
        // 按块找，编译器能用上向量指令。
        marks: bytes.chunks(4096).any(|chunk| chunk.iter().fold(false, |found, b| found | (*b == 0xF4))),
        values: Vec::new(),
        entries: Vec::new(),
        keys: vec![None; 256],
        buffer: String::new(),
    };
    read(&mut parser).map_err(|(message, pos)| {
        // 出错的位置可能落在一个多字节字符中间，退回它的开头。
        let end = (0..=pos.min(text.len())).rev().find(|i| text.is_char_boundary(*i)).unwrap_or(0);
        error_at(&text[..end], message)
    })
}

/// 等于先按 UTF-8 读成文字再 `json.loads`：带 BOM 的不收。
pub fn parse_bytes(bytes: &[u8]) -> Result<Value, Error> {
    match std::str::from_utf8(bytes) {
        Ok(text) => parse(text),
        Err(e) => Err(error_at(std::str::from_utf8(&bytes[..e.valid_up_to()]).unwrap_or(""), "Invalid UTF-8")),
    }
}

/// 说法和出错的字节位置。
type Fail = (&'static str, usize);

struct Parser<'a> {
    text: &'a str,
    bytes: &'a [u8],
    pos: usize,
    depth: usize,
    /// 原文里可能有被借去当标记的私用字符。
    marks: bool,
    /// 还没收尾的数组、对象的内容都堆在这两个栈上，收尾时一次搬走，大小正好。
    values: Vec<Value>,
    entries: Vec<(Key, Value)>,
    /// 见过的键，按哈希占一格；下次碰到就共用。
    keys: Vec<Option<Key>>,
    /// 带转义的字符串在这里拼。
    buffer: String,
}

impl<'a> Parser<'a> {
    fn document(&mut self) -> Result<Value, Fail> {
        if self.text.starts_with('\u{FEFF}') {
            return Err(("Unexpected UTF-8 BOM (decode using utf-8-sig)", 0));
        }
        self.skip_space();
        let value = self.value()?;
        self.skip_space();
        match self.peek() {
            None => Ok(value),
            Some(_) => Err(("Extra data", self.pos)),
        }
    }

    fn peek(&self) -> Option<u8> {
        self.bytes.get(self.pos).copied()
    }

    fn skip_space(&mut self) {
        while let Some(b' ' | b'\n' | b'\r' | b'\t') = self.peek() {
            self.pos += 1;
        }
    }

    fn value(&mut self) -> Result<Value, Fail> {
        match self.peek() {
            Some(b'{') => self.object(),
            Some(b'[') => self.array(),
            _ => self.scalar(),
        }
    }

    /// 和 `value` 分开，嵌套时每层少占些栈。
    fn scalar(&mut self) -> Result<Value, Fail> {
        match self.peek() {
            Some(b'"') => Ok(Value::String(match self.string()? {
                Some(plain) => plain.into(),
                None => self.buffer.as_str().into(),
            })),
            Some(b'-' | b'0'..=b'9') => self.number(),
            Some(b'n') => self.word("null", Value::Null),
            Some(b't') => self.word("true", Value::Bool(true)),
            Some(b'f') => self.word("false", Value::Bool(false)),
            Some(b'N') => self.word("NaN", Value::Float(f64::NAN)),
            Some(b'I') => self.word("Infinity", Value::Float(f64::INFINITY)),
            _ => Err(("Expecting value", self.pos)),
        }
    }

    fn word(&mut self, word: &str, value: Value) -> Result<Value, Fail> {
        if !self.bytes[self.pos..].starts_with(word.as_bytes()) {
            return Err(("Expecting value", self.pos));
        }
        self.pos += word.len();
        Ok(value)
    }

    /// 进一层；紧跟着就收尾的返回真（空数组、空对象）。
    fn enter(&mut self, close: u8) -> Result<bool, Fail> {
        if self.depth == MAX_DEPTH {
            return Err(("Nesting too deep", self.pos));
        }
        self.depth += 1;
        self.pos += 1;
        self.skip_space();
        Ok(self.peek() == Some(close))
    }

    fn leave(&mut self) {
        self.depth -= 1;
        self.pos += 1;
    }

    fn array(&mut self) -> Result<Value, Fail> {
        let start = self.values.len();
        let mut done = self.enter(b']')?;
        while !done {
            let value = self.value()?;
            self.values.push(value);
            done = self.ends(b']')?;
        }
        self.leave();
        Ok(Value::Array(self.values.drain(start..).collect()))
    }

    fn object(&mut self) -> Result<Value, Fail> {
        let start = self.entries.len();
        let mut done = self.enter(b'}')?;
        while !done {
            let key = self.key()?;
            let value = self.value()?;
            self.entries.push((key, value));
            done = self.ends(b'}')?;
        }
        self.leave();
        Ok(Object::from_entries(self.entries.drain(start..).collect()).into())
    }

    /// 一项读完：碰到收尾符号返回真（停在它上面），碰到逗号就跳到下一项开头。
    fn ends(&mut self, close: u8) -> Result<bool, Fail> {
        self.skip_space();
        match self.peek() {
            Some(b) if b == close => Ok(true),
            Some(b',') => {
                self.pos += 1;
                self.skip_space();
                Ok(false)
            }
            _ => Err(("Expecting ',' delimiter", self.pos)),
        }
    }

    /// 键和它后面的冒号，停在值的开头。
    fn key(&mut self) -> Result<Key, Fail> {
        if self.peek() != Some(b'"') {
            return Err(("Expecting property name enclosed in double quotes", self.pos));
        }
        let key = self.key_text()?;
        self.skip_space();
        if self.peek() != Some(b':') {
            return Err(("Expecting ':' delimiter", self.pos));
        }
        self.pos += 1;
        self.skip_space();
        Ok(key)
    }

    fn key_text(&mut self) -> Result<Key, Fail> {
        let plain = self.string()?;
        let text = plain.unwrap_or(&self.buffer);
        if text.len() > 32 {
            return Ok(text.into());
        }
        let hash = text.bytes().fold(0u32, |hash, b| (hash ^ u32::from(b)).wrapping_mul(0x0100_0193));
        let slot = &mut self.keys[((hash >> 16) ^ hash) as usize & 255];
        match slot {
            Some(key) if **key == *text => Ok(key.clone()),
            _ => Ok(slot.insert(text.into()).clone()),
        }
    }

    /// 从引号开始读一个字符串。没有转义就直接给原文，否则 `None`，内容在 `buffer` 里。
    fn string(&mut self) -> Result<Option<&'a str>, Fail> {
        let open = self.pos;
        let text = self.text;
        let mut from = open + 1;
        self.pos = plain_end(self.bytes, from);
        if self.peek() == Some(b'"') {
            let plain = &text[from..self.pos];
            if !self.marks || !plain.contains(|c| u32::from(c) >= MARK) {
                self.pos += 1;
                return Ok(Some(plain));
            }
        }
        self.buffer.clear();
        loop {
            self.push_text(&text[from..self.pos]);
            match self.peek() {
                Some(b'"') => {
                    self.pos += 1;
                    return Ok(None);
                }
                Some(b'\\') => self.escape(open)?,
                Some(_) => return Err(("Invalid control character at", self.pos)),
                None => return Err(("Unterminated string starting at", open)),
            }
            from = self.pos;
            self.pos = plain_end(self.bytes, from);
        }
    }

    fn push_text(&mut self, text: &str) {
        if self.marks {
            text.chars().for_each(|c| self.push_char(c));
        } else {
            self.buffer.push_str(text);
        }
    }

    fn push_char(&mut self, c: char) {
        let code = u32::from(c);
        if code >= MARK {
            self.buffer.push(mark(0xD800 + ((code - 0x1_0000) >> 10)));
            self.buffer.push(mark(0xDC00 + (code & 0x3FF)));
        } else {
            self.buffer.push(c);
        }
    }

    fn escape(&mut self, open: usize) -> Result<(), Fail> {
        let slash = self.pos;
        self.pos += 2;
        let c = match self.bytes.get(slash + 1) {
            None => return Err(("Unterminated string starting at", open)),
            Some(c @ (b'"' | b'\\' | b'/')) => char::from(*c),
            Some(b'b') => '\x08',
            Some(b'f') => '\x0C',
            Some(b'n') => '\n',
            Some(b'r') => '\r',
            Some(b't') => '\t',
            Some(b'u') => {
                let mut code = self.hex(slash + 2)?;
                self.pos += 4;
                if (0xD800..0xDC00).contains(&code) && self.bytes[self.pos..].starts_with(b"\\u") {
                    let low = self.hex(self.pos + 2)?;
                    if (0xDC00..0xE000).contains(&low) {
                        code = 0x1_0000 + ((code - 0xD800) << 10) + (low - 0xDC00);
                        self.pos += 6;
                    }
                }
                match char::from_u32(code) {
                    Some(c) => c,
                    None => {
                        self.buffer.push(mark(code));
                        return Ok(());
                    }
                }
            }
            Some(_) => return Err(("Invalid \\escape", slash)),
        };
        self.push_char(c);
        Ok(())
    }

    fn hex(&self, at: usize) -> Result<u32, Fail> {
        let digits = self.bytes.get(at..at + 4).unwrap_or(b"-");
        // Python 要求四位后面还有字符（至少得有个引号）。
        digits
            .iter()
            .try_fold(0, |code, b| Some((code << 4) | char::from(*b).to_digit(16)?))
            .filter(|_| at + 4 < self.bytes.len())
            .ok_or(("Invalid \\uXXXX escape", at - 1))
    }

    /// 从 `pos` 起吃掉一串数字，累加进 `total`（位数多了会溢出，由调用的地方看位数决定用不用）。
    fn digits(&mut self, total: &mut u64) -> usize {
        let from = self.pos;
        while let Some(b @ b'0'..=b'9') = self.peek() {
            *total = total.wrapping_mul(10).wrapping_add(u64::from(b - b'0'));
            self.pos += 1;
        }
        self.pos - from
    }

    fn number(&mut self) -> Result<Value, Fail> {
        let start = self.pos;
        let negative = self.peek() == Some(b'-');
        self.pos += usize::from(negative);
        let mut total = 0;
        let whole = match self.peek() {
            Some(b'0') => {
                self.pos += 1;
                1
            }
            Some(b'1'..=b'9') => self.digits(&mut total),
            Some(b'I') if negative && self.bytes[self.pos..].starts_with(b"Infinity") => {
                self.pos += 8;
                return Ok(Value::Float(f64::NEG_INFINITY));
            }
            _ => return Err(("Expecting value", start)),
        };
        let mut fraction = 0;
        if self.peek() == Some(b'.') {
            self.pos += 1;
            fraction = self.digits(&mut total);
            if fraction == 0 {
                self.pos -= 1;
            }
        }
        let mut exponent = false;
        if let Some(b'e' | b'E') = self.peek() {
            let before = self.pos;
            self.pos += 1;
            if let Some(b'+' | b'-') = self.peek() {
                self.pos += 1;
            }
            exponent = self.digits(&mut 0) > 0;
            if !exponent {
                self.pos = before;
            }
        }
        let source = &self.text[start..self.pos];
        if fraction == 0 && !exponent {
            return match source.parse() {
                Ok(value) => Ok(Value::Int(value)),
                Err(_) if whole > MAX_INT_DIGITS => Err(("Integer has too many digits", start)),
                Err(_) => Ok(Value::BigInt(source.into())),
            };
        }
        // 位数少的，整数除以 10 的幂只舍入一次，结果就是准的；其余交给标准库。
        let value = match POWERS.get(fraction) {
            Some(power) if !exponent && whole + fraction <= 15 => {
                let value = total as f64 / power;
                if negative { -value } else { value }
            }
            _ => source.parse().map_err(|_| ("Expecting value", start))?,
        };
        Ok(Value::Float(value))
    }
}

const POWERS: [f64; 16] = [1e0, 1e1, 1e2, 1e3, 1e4, 1e5, 1e6, 1e7, 1e8, 1e9, 1e10, 1e11, 1e12, 1e13, 1e14, 1e15];

/// 从 `from` 起，第一个引号、反斜杠或控制字符的位置（没有就是末尾）。一次看 8 个字节。
pub(crate) fn plain_end(bytes: &[u8], from: usize) -> usize {
    const ONES: u64 = u64::from_le_bytes([1; 8]);
    const HIGH: u64 = u64::from_le_bytes([0x80; 8]);
    let mut pos = from;
    for chunk in bytes[from..].chunks_exact(8) {
        let word = u64::from_le_bytes(chunk.try_into().unwrap_or([0; 8]));
        let quote = word ^ (ONES * u64::from(b'"'));
        let slash = word ^ (ONES * u64::from(b'\\'));
        // 减法借位只会往高处误报，最低的那个命中总是准的。
        let hit = (quote.wrapping_sub(ONES) & !quote
            | slash.wrapping_sub(ONES) & !slash
            | word.wrapping_sub(ONES * 0x20) & !word)
            & HIGH;
        if hit != 0 {
            return pos + hit.trailing_zeros() as usize / 8;
        }
        pos += 8;
    }
    pos + bytes[pos..].iter().take_while(|b| **b >= 0x20 && **b != b'"' && **b != b'\\').count()
}
