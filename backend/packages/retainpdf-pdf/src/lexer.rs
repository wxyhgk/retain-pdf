//! 语法：把字节读成对象。坏的地方尽量读过去，不 panic；嵌套有上限。

use crate::object::{Dict, Object};

const MAX_DEPTH: usize = 128;

pub(crate) struct Lexer<'a> {
    pub buf: &'a [u8],
    pub pos: usize,
}

pub(crate) fn is_space(byte: u8) -> bool {
    matches!(byte, 0 | 9 | 10 | 12 | 13 | 32)
}

fn is_delimiter(byte: u8) -> bool {
    matches!(byte, b'(' | b')' | b'<' | b'>' | b'[' | b']' | b'{' | b'}' | b'/' | b'%')
}

pub(crate) fn is_regular(byte: u8) -> bool {
    !is_space(byte) && !is_delimiter(byte)
}

fn hex_digit(byte: u8) -> Option<u8> {
    (byte as char).to_digit(16).map(|v| v as u8)
}

impl<'a> Lexer<'a> {
    pub fn new(buf: &'a [u8], pos: usize) -> Self {
        // 坏的交叉引用会给出文件以外的位置
        Self { buf, pos: pos.min(buf.len()) }
    }

    pub fn peek(&self) -> Option<u8> {
        self.buf.get(self.pos).copied()
    }

    pub fn skip_space(&mut self) {
        while let Some(byte) = self.peek() {
            if byte == b'%' {
                while self.peek().is_some_and(|b| b != b'\n' && b != b'\r') {
                    self.pos += 1;
                }
            } else if is_space(byte) {
                self.pos += 1;
            } else {
                break;
            }
        }
    }

    /// 接下来是不是这个关键字；是就吃掉。
    pub fn keyword(&mut self, word: &[u8]) -> bool {
        self.skip_space();
        let end = self.pos + word.len();
        if self.buf.get(self.pos..end) == Some(word) && !self.buf.get(end).copied().is_some_and(is_regular) {
            self.pos = end;
            return true;
        }
        false
    }

    /// 一串普通字符（数字、关键字）。
    pub fn token(&mut self) -> &'a [u8] {
        self.skip_space();
        let start = self.pos;
        while self.peek().is_some_and(is_regular) {
            self.pos += 1;
        }
        &self.buf[start..self.pos]
    }

    pub fn unsigned(&mut self) -> Option<u64> {
        let start = self.pos;
        let token = self.token();
        let value = (!token.is_empty() && token.iter().all(u8::is_ascii_digit))
            .then(|| std::str::from_utf8(token).ok()?.parse().ok())
            .flatten();
        if value.is_none() {
            self.pos = start;
        }
        value
    }

    /// `12 0 obj`，回编号和代数。
    pub fn object_header(&mut self) -> Option<(u32, u16)> {
        let start = self.pos;
        let header = (|| {
            let id = u32::try_from(self.unsigned()?).ok()?;
            let generation = self.unsigned()? as u16;
            self.skip_space();
            // 有的写入器写成 `1 0 obj<<`，也有 `1 0 obj12`：只认前三个字母
            (self.buf.get(self.pos..self.pos + 3) == Some(b"obj")).then_some((id, generation))
        })();
        match header {
            Some(_) => self.pos += 3,
            None => self.pos = start,
        }
        header
    }

    /// 读一个对象。读到不认识的关键字（`endobj`、内容流的操作符……）回 `None`，位置停在它前面。
    pub fn object(&mut self) -> Option<Object> {
        self.object_at_depth(0)
    }

    fn object_at_depth(&mut self, depth: usize) -> Option<Object> {
        if depth > MAX_DEPTH {
            return None;
        }
        self.skip_space();
        match self.peek()? {
            b'/' => {
                self.pos += 1;
                Some(Object::Name(self.name()))
            }
            b'(' => Some(Object::String(self.literal_string())),
            b'<' if self.buf.get(self.pos + 1) == Some(&b'<') => {
                self.pos += 2;
                Some(Object::Dict(self.dict(depth)))
            }
            b'<' => Some(Object::String(self.hex_string())),
            b'[' => {
                self.pos += 1;
                let mut items = Vec::new();
                loop {
                    self.skip_space();
                    match self.peek() {
                        None => break,
                        Some(b']') => {
                            self.pos += 1;
                            break;
                        }
                        Some(_) => match self.object_at_depth(depth + 1) {
                            Some(item) => items.push(item),
                            None if self.at_object_end() => break,
                            None => self.skip_junk(),
                        },
                    }
                }
                Some(Object::Array(items))
            }
            b'0'..=b'9' | b'+' | b'-' | b'.' => Some(self.number_or_ref()),
            _ => {
                let start = self.pos;
                match self.token() {
                    b"true" => Some(Object::Bool(true)),
                    b"false" => Some(Object::Bool(false)),
                    b"null" => Some(Object::Null),
                    _ => {
                        self.pos = start;
                        None
                    }
                }
            }
        }
    }

    fn at_object_end(&self) -> bool {
        let rest = &self.buf[self.pos.min(self.buf.len())..];
        rest.is_empty() || rest.starts_with(b"endobj") || rest.starts_with(b"stream") || rest.starts_with(b"endstream")
    }

    /// 跳过一个读不懂的东西，至少前进一个字节。
    fn skip_junk(&mut self) {
        let before = self.pos;
        self.token();
        if self.pos == before {
            self.pos += 1;
        }
    }

    fn dict(&mut self, depth: usize) -> Dict {
        let mut dict = Dict::new();
        loop {
            self.skip_space();
            match self.peek() {
                None => break,
                Some(b'>') => {
                    self.pos += if self.buf.get(self.pos + 1) == Some(&b'>') { 2 } else { 1 };
                    break;
                }
                Some(b'/') => {
                    self.pos += 1;
                    let key = self.name();
                    self.skip_space();
                    if self.peek() == Some(b'>') {
                        continue;
                    }
                    match self.object_at_depth(depth + 1) {
                        Some(value) => dict.push(key, value),
                        None if self.at_object_end() => break,
                        None => self.skip_junk(),
                    }
                }
                Some(_) if self.at_object_end() => break,
                Some(_) => self.skip_junk(),
            }
        }
        dict
    }

    fn name(&mut self) -> Vec<u8> {
        let mut name = Vec::new();
        while let Some(byte) = self.peek().filter(|b| is_regular(*b)) {
            self.pos += 1;
            if byte == b'#' {
                let digits = (self.buf.get(self.pos).copied(), self.buf.get(self.pos + 1).copied());
                if let (Some(high), Some(low)) = (digits.0.and_then(hex_digit), digits.1.and_then(hex_digit)) {
                    name.push(high << 4 | low);
                    self.pos += 2;
                    continue;
                }
            }
            name.push(byte);
        }
        name
    }

    fn literal_string(&mut self) -> Vec<u8> {
        self.pos += 1;
        let (mut out, mut depth) = (Vec::new(), 1);
        while let Some(byte) = self.peek() {
            self.pos += 1;
            match byte {
                b'(' => depth += 1,
                b')' => {
                    depth -= 1;
                    if depth == 0 {
                        break;
                    }
                }
                // 字符串里的换行一律算 \n
                b'\r' => {
                    if self.peek() == Some(b'\n') {
                        self.pos += 1;
                    }
                    out.push(b'\n');
                    continue;
                }
                b'\\' => {
                    let Some(next) = self.peek() else { break };
                    self.pos += 1;
                    match next {
                        b'n' => out.push(b'\n'),
                        b'r' => out.push(b'\r'),
                        b't' => out.push(b'\t'),
                        b'b' => out.push(8),
                        b'f' => out.push(12),
                        b'\n' => {}
                        b'\r' => {
                            if self.peek() == Some(b'\n') {
                                self.pos += 1;
                            }
                        }
                        b'0'..=b'7' => {
                            let mut code = u32::from(next - b'0');
                            for _ in 0..2 {
                                let Some(digit) = self.peek().filter(|b| (b'0'..=b'7').contains(b)) else { break };
                                code = code * 8 + u32::from(digit - b'0');
                                self.pos += 1;
                            }
                            out.push(code as u8);
                        }
                        other => out.push(other),
                    }
                    continue;
                }
                _ => {}
            }
            out.push(byte);
        }
        out
    }

    fn hex_string(&mut self) -> Vec<u8> {
        self.pos += 1;
        let (mut out, mut high) = (Vec::new(), None);
        while let Some(byte) = self.peek() {
            self.pos += 1;
            if byte == b'>' {
                break;
            }
            let Some(digit) = hex_digit(byte) else { continue };
            match high.take() {
                Some(first) => out.push(first << 4 | digit),
                None => high = Some(digit),
            }
        }
        out.extend(high.map(|first| first << 4));
        out
    }

    fn number_or_ref(&mut self) -> Object {
        let number = self.number();
        if let Object::Int(id) = number {
            if let Ok(id) = u32::try_from(id) {
                let after = self.pos;
                if self.unsigned().is_some() && self.keyword(b"R") {
                    return Object::Ref(id);
                }
                self.pos = after;
            }
        }
        number
    }

    fn number(&mut self) -> Object {
        let start = self.pos;
        while self.peek().is_some_and(|b| matches!(b, b'0'..=b'9' | b'+' | b'-' | b'.')) {
            self.pos += 1;
        }
        let text = &self.buf[start..self.pos];
        let negative = text[0] == b'-';
        // 坏数字：`--5`、`1.2.3`、`12-34`。取能读的前半截
        let digits = &text[text.iter().take_while(|b| matches!(b, b'+' | b'-')).count()..];
        let mut dots = 0;
        let length = digits
            .iter()
            .take_while(|b| {
                dots += usize::from(**b == b'.');
                !matches!(b, b'+' | b'-') && dots < 2
            })
            .count();
        let digits = std::str::from_utf8(&digits[..length]).unwrap_or_default();
        if !digits.contains('.') {
            if let Ok(value) = digits.parse::<i64>() {
                return Object::Int(if negative { -value } else { value });
            }
        }
        let value = digits.parse::<f64>().unwrap_or(0.0);
        Object::Real(if negative { -value } else { value })
    }
}
