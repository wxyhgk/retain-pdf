//! JSON 读写，零依赖。收什么、不收什么、写出来的每个字节都和 Python 3.11 的 `json` 一致。
//!
//! 和 Python 不一样的只有这几处：
//! - 嵌套最多 [`MAX_DEPTH`] 层。Python 的上限看调用它的地方已经有多少层栈，大约 990 层。
//! - 落单的代理字符（`"\ud800"`）Rust 字符串放不下，内存里换成 U+10F800 起的 2048 个私用字符（每个仍算一个字符），
//!   写出时换回来；原文真有这段私用字符的，拆成两个代理存。所以读进来再写出去不会丢东西，
//!   但程序自己往 `Value` 里放这段私用字符会被当成代理写出去。
//! - `ensure_ascii = false` 时，落单的代理照 `\udxxx` 写；Python 会原样留在字符串里，存成 UTF-8 时报错。
//! - 整数和小数不相等（Python 里 `1 == 1.0`）。
#![forbid(unsafe_code)]

mod parse;
mod write;

pub use parse::{parse, parse_bytes, parse_prefix, Error, MAX_DEPTH};
pub use write::{to_string, to_writer, Style};

use std::collections::HashMap;
use std::ops::Index;
use std::sync::Arc;

/// 对象的键。读文件时相同的键共用一份内存。
pub type Key = Arc<str>;

#[derive(Clone, Debug, Default, PartialEq)]
pub enum Value {
    #[default]
    Null,
    Bool(bool),
    Int(i64),
    /// 超出 i64 的整数，存十进制原文（没有前导零和加号）。
    BigInt(Box<str>),
    Float(f64),
    String(Box<str>),
    Array(Vec<Value>),
    Object(Box<Object>),
}

static NULL: Value = Value::Null;

impl Value {
    /// 对象里的一项；不是对象、没有这个键都是 `None`。
    pub fn get(&self, key: &str) -> Option<&Value> {
        self.as_object()?.get(key)
    }

    pub fn get_mut(&mut self, key: &str) -> Option<&mut Value> {
        self.as_object_mut()?.get_mut(key)
    }

    pub fn is_null(&self) -> bool {
        matches!(self, Value::Null)
    }

    pub fn as_bool(&self) -> Option<bool> {
        match self {
            Value::Bool(value) => Some(*value),
            _ => None,
        }
    }

    pub fn as_i64(&self) -> Option<i64> {
        match self {
            Value::Int(value) => Some(*value),
            _ => None,
        }
    }

    /// 整数也算，照 Python 的 `float(x)` 转。
    pub fn as_f64(&self) -> Option<f64> {
        match self {
            Value::Float(value) => Some(*value),
            Value::Int(value) => Some(*value as f64),
            Value::BigInt(digits) => digits.parse().ok(),
            _ => None,
        }
    }

    pub fn as_str(&self) -> Option<&str> {
        match self {
            Value::String(text) => Some(text),
            _ => None,
        }
    }

    pub fn as_array(&self) -> Option<&[Value]> {
        match self {
            Value::Array(items) => Some(items),
            _ => None,
        }
    }

    pub fn as_array_mut(&mut self) -> Option<&mut Vec<Value>> {
        match self {
            Value::Array(items) => Some(items),
            _ => None,
        }
    }

    pub fn as_object(&self) -> Option<&Object> {
        match self {
            Value::Object(object) => Some(object),
            _ => None,
        }
    }

    pub fn as_object_mut(&mut self) -> Option<&mut Object> {
        match self {
            Value::Object(object) => Some(object),
            _ => None,
        }
    }

    /// 把值拿走，原处留 `Null`。
    pub fn take(&mut self) -> Value {
        std::mem::take(self)
    }
}

/// `value["pages"][0]["text"]`：没有就是 `Null`，不报错。
impl Index<&str> for Value {
    type Output = Value;
    fn index(&self, key: &str) -> &Value {
        self.get(key).unwrap_or(&NULL)
    }
}

impl Index<usize> for Value {
    type Output = Value;
    fn index(&self, index: usize) -> &Value {
        self.as_array().and_then(|items| items.get(index)).unwrap_or(&NULL)
    }
}

macro_rules! from {
    ($($type:ty, $name:ident => $value:expr;)*) => {
        $(impl From<$type> for Value {
            fn from($name: $type) -> Value {
                $value
            }
        })*
    };
}

from! {
    bool, value => Value::Bool(value);
    i32, value => Value::Int(value.into());
    u32, value => Value::Int(value.into());
    i64, value => Value::Int(value);
    u64, value => i64::try_from(value).map_or_else(|_| Value::BigInt(value.to_string().into()), Value::Int);
    usize, value => Value::from(value as u64);
    f64, value => Value::Float(value);
    &str, value => Value::String(value.into());
    String, value => Value::String(value.into());
    Object, value => Value::Object(Box::new(value));
}

impl<T: Into<Value>> From<Vec<T>> for Value {
    fn from(items: Vec<T>) -> Value {
        items.into_iter().collect()
    }
}

impl<T: Into<Value>> From<Option<T>> for Value {
    fn from(value: Option<T>) -> Value {
        value.map_or(Value::Null, Into::into)
    }
}

impl<T: Into<Value>> FromIterator<T> for Value {
    fn from_iter<I: IntoIterator<Item = T>>(items: I) -> Value {
        Value::Array(items.into_iter().map(Into::into).collect())
    }
}

/// `object! { "page" => 1, "bbox" => array![0.0, 595.0] }`
#[macro_export]
macro_rules! object {
    ($($key:expr => $value:expr),* $(,)?) => {{
        #[allow(unused_mut)]
        let mut object = $crate::Object::new();
        $(object.insert($key, $value);)*
        $crate::Value::from(object)
    }};
}

#[macro_export]
macro_rules! array {
    ($($value:expr),* $(,)?) => { $crate::Value::Array(vec![$($crate::Value::from($value)),*]) };
}

/// 键不超过这么多就挨个比，再多才建索引。
const SMALL: usize = 32;

/// 保留键的顺序；同一个键再写一次，位置不变、值换新，和 Python 的 dict 一样。
#[derive(Clone, Debug, Default)]
pub struct Object {
    entries: Vec<(Key, Value)>,
    /// 绝大多数对象没有索引，套一层 `Box` 让它们只多占一个指针。
    #[allow(clippy::box_collection)]
    index: Option<Box<HashMap<Key, u32>>>,
}

impl Object {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn len(&self) -> usize {
        self.entries.len()
    }

    pub fn is_empty(&self) -> bool {
        self.entries.is_empty()
    }

    fn position(&self, key: &str) -> Option<usize> {
        match &self.index {
            Some(index) => index.get(key).map(|i| *i as usize),
            None => self.entries.iter().position(|(k, _)| **k == *key),
        }
    }

    pub fn get(&self, key: &str) -> Option<&Value> {
        self.position(key).map(|i| &self.entries[i].1)
    }

    pub fn get_mut(&mut self, key: &str) -> Option<&mut Value> {
        self.position(key).map(|i| &mut self.entries[i].1)
    }

    pub fn contains_key(&self, key: &str) -> bool {
        self.position(key).is_some()
    }

    /// 返回被换掉的旧值。
    pub fn insert(&mut self, key: impl Into<Key>, value: impl Into<Value>) -> Option<Value> {
        let (key, value) = (key.into(), value.into());
        if let Some(i) = self.position(&key) {
            return Some(std::mem::replace(&mut self.entries[i].1, value));
        }
        if let Some(index) = &mut self.index {
            index.insert(key.clone(), self.entries.len() as u32);
        }
        self.entries.push((key, value));
        if self.index.is_none() {
            self.reindex();
        }
        None
    }

    /// 后面的键往前挪。大对象每删一个都要重建索引，成批删用 [`Object::retain`]。
    pub fn remove(&mut self, key: &str) -> Option<Value> {
        let value = self.entries.remove(self.position(key)?).1;
        self.reindex();
        Some(value)
    }

    pub fn retain(&mut self, mut keep: impl FnMut(&str, &mut Value) -> bool) {
        self.entries.retain_mut(|(key, value)| keep(key, value));
        self.reindex();
    }

    pub fn iter(&self) -> impl ExactSizeIterator<Item = (&str, &Value)> + DoubleEndedIterator {
        self.entries.iter().map(|(key, value)| (&**key, value))
    }

    pub fn iter_mut(&mut self) -> impl ExactSizeIterator<Item = (&str, &mut Value)> + DoubleEndedIterator {
        self.entries.iter_mut().map(|(key, value)| (&**key, value))
    }

    fn reindex(&mut self) {
        self.index = (self.entries.len() > SMALL).then(|| {
            Box::new(self.entries.iter().enumerate().map(|(i, (key, _))| (key.clone(), i as u32)).collect())
        });
    }

    /// 键可能重复的一串，一次建好。
    fn from_entries(entries: Vec<(Key, Value)>) -> Self {
        if entries.len() <= SMALL && (1..entries.len()).all(|i| entries[..i].iter().all(|(key, _)| *key != entries[i].0)) {
            return Self { entries, index: None };
        }
        let count = entries.len();
        let mut object = Self { entries: Vec::with_capacity(count), index: Some(Box::new(HashMap::with_capacity(count))) };
        for (key, value) in entries {
            object.insert(key, value);
        }
        if object.len() <= SMALL {
            object.index = None;
        }
        object
    }
}

/// 和 dict 一样，不看顺序。
impl PartialEq for Object {
    fn eq(&self, other: &Self) -> bool {
        self.len() == other.len() && self.iter().all(|(key, value)| other.get(key) == Some(value))
    }
}

impl IntoIterator for Object {
    type Item = (Key, Value);
    type IntoIter = std::vec::IntoIter<(Key, Value)>;
    fn into_iter(self) -> Self::IntoIter {
        self.entries.into_iter()
    }
}

impl<K: Into<Key>, V: Into<Value>> FromIterator<(K, V)> for Object {
    fn from_iter<I: IntoIterator<Item = (K, V)>>(items: I) -> Self {
        Self::from_entries(items.into_iter().map(|(key, value)| (key.into(), value.into())).collect())
    }
}

// ── 落单的代理字符 ──────────────────────────────────────────────────────────

/// U+10F800 + n 代表代理 U+D800 + n。这一段的 UTF-8 都是 F4 开头。
const MARK: u32 = 0x10_F800;

fn mark(surrogate: u32) -> char {
    char::from_u32(surrogate - 0xD800 + MARK).unwrap_or('\u{FFFD}')
}

/// 照 Python 的看法逐个给出字符编号：标记换回代理，相邻的高低代理合成一个字符。
fn code_points(text: &str) -> impl Iterator<Item = u32> + '_ {
    let mut chars = text.chars().map(u32::from).peekable();
    std::iter::from_fn(move || {
        let c = chars.next()?;
        if c < MARK {
            return Some(c);
        }
        let high = c - MARK + 0xD800;
        match chars.peek() {
            Some(low) if high < 0xDC00 && *low >= MARK + 0x400 => {
                let low = *low - MARK - 0x400;
                chars.next();
                Some(0x1_0000 + ((high - 0xD800) << 10) + low)
            }
            _ => Some(high),
        }
    })
}

#[cfg(test)]
mod tests;
