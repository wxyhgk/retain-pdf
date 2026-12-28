//! 内容流：一串「操作数 操作符」。读不懂的字节跳过，不报错。

use crate::lexer::{is_regular, is_space, Lexer};
use crate::object::{Dict, Object, Stream};

/// 一个操作最多留多少个操作数，多的丢掉前面的。
const MAX_OPERANDS: usize = 64;

pub(crate) struct Operators<'a> {
    data: &'a [u8],
    lexer: Lexer<'a>,
}

pub(crate) struct Operation<'a> {
    pub name: &'a [u8],
    pub operands: Vec<Object>,
}

impl Operation<'_> {
    pub fn number(&self, index: usize) -> f64 {
        self.operands.get(index).and_then(Object::as_f64).unwrap_or(0.0)
    }

    pub fn numbers<const N: usize>(&self) -> [f64; N] {
        std::array::from_fn(|i| self.number(i))
    }

    pub fn name_at(&self, index: usize) -> Option<&str> {
        std::str::from_utf8(self.operands.get(index)?.as_name()?).ok()
    }
}

impl<'a> Operators<'a> {
    pub fn new(data: &'a [u8]) -> Self {
        Self { data, lexer: Lexer::new(data, 0) }
    }

    /// 读到第几个字节了。
    pub fn position(&self) -> usize {
        self.lexer.pos
    }

    /// 内联图片 `BI … ID <数据> EI`：并成一个流，操作名是 `BI`。
    fn inline_image(&mut self) -> Object {
        let mut dict = Dict::new();
        loop {
            self.lexer.skip_space();
            if self.lexer.keyword(b"ID") {
                break;
            }
            match self.lexer.object() {
                Some(Object::Name(key)) => {
                    let value = self.lexer.object().unwrap_or_default();
                    dict.push(key, value);
                }
                Some(_) => {}
                None if self.lexer.peek().is_none() => break,
                None => {
                    if self.lexer.token().is_empty() {
                        self.lexer.pos += 1;
                    }
                }
            }
        }
        let start = (self.lexer.pos + 1).min(self.data.len());
        // 数据里可能碰巧有 "EI"：前后要是空白，后面十来个字节还得像正常的内容
        let mut end = start;
        loop {
            let Some(at) = self.data[end..].windows(2).position(|pair| pair == b"EI").map(|at| at + end) else {
                self.lexer.pos = self.data.len();
                end = self.data.len();
                break;
            };
            let after = &self.data[at + 2..self.data.len().min(at + 14)];
            let clean = after.first().is_none_or(|b| is_space(*b)) && after.iter().all(|b| is_space(*b) || (0x20..0x7f).contains(b));
            if clean && (at == start || is_space(self.data[at - 1]) || !is_regular(self.data[at - 1]) || at > start) {
                self.lexer.pos = at + 2;
                end = at;
                break;
            }
            end = at + 2;
        }
        Object::Stream(Stream { dict, data: self.data[start..end].to_vec().into() })
    }
}

impl<'a> Iterator for Operators<'a> {
    type Item = Operation<'a>;

    fn next(&mut self) -> Option<Operation<'a>> {
        let mut operands = Vec::new();
        loop {
            self.lexer.skip_space();
            self.lexer.peek()?;
            if let Some(object) = self.lexer.object() {
                if operands.len() == MAX_OPERANDS {
                    operands.remove(0);
                }
                operands.push(object);
                continue;
            }
            let name = self.lexer.token();
            if name.is_empty() {
                self.lexer.pos += 1;
                continue;
            }
            if name == b"BI" {
                operands = vec![self.inline_image()];
            }
            return Some(Operation { name, operands });
        }
    }
}
