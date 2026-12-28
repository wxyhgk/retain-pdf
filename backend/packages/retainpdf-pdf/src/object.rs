//! PDF 对象。字典按出现顺序存成数组：条目少，比哈希表小，写出来的顺序也稳定。

use std::sync::Arc;

/// 间接对象的编号。代数（generation）只在解密时用，读进来以后就丢掉。
pub type Ref = u32;

/// 一段共享的字节：流的数据指着原文件的缓冲区，搬到别的文档也不复制。
#[derive(Clone)]
pub struct Bytes {
    buffer: Arc<Vec<u8>>,
    start: usize,
    end: usize,
}

impl Bytes {
    pub fn slice(buffer: &Arc<Vec<u8>>, start: usize, end: usize) -> Self {
        let end = end.min(buffer.len());
        Self { buffer: buffer.clone(), start: start.min(end), end }
    }
}

impl From<Vec<u8>> for Bytes {
    fn from(data: Vec<u8>) -> Self {
        let end = data.len();
        Self { buffer: Arc::new(data), start: 0, end }
    }
}

impl std::ops::Deref for Bytes {
    type Target = [u8];
    fn deref(&self) -> &[u8] {
        &self.buffer[self.start..self.end]
    }
}

impl std::fmt::Debug for Bytes {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        write!(f, "<{} bytes>", self.len())
    }
}

#[derive(Debug, Clone)]
pub struct Stream {
    pub dict: Dict,
    /// 还没解码的数据（`/Filter` 说怎么解）。已经解过密。
    pub data: Bytes,
}

#[derive(Debug, Clone, Default)]
pub enum Object {
    #[default]
    Null,
    Bool(bool),
    Int(i64),
    Real(f64),
    String(Vec<u8>),
    Name(Vec<u8>),
    Array(Vec<Object>),
    Dict(Dict),
    Stream(Stream),
    Ref(Ref),
}

impl Object {
    pub fn name(name: &str) -> Self {
        Self::Name(name.as_bytes().to_vec())
    }

    pub fn numbers(values: &[f64]) -> Self {
        Self::Array(values.iter().map(|v| Self::Real(*v)).collect())
    }

    pub fn as_f64(&self) -> Option<f64> {
        match self {
            Self::Int(v) => Some(*v as f64),
            Self::Real(v) => Some(*v),
            _ => None,
        }
    }

    pub fn as_int(&self) -> Option<i64> {
        match self {
            Self::Int(v) => Some(*v),
            Self::Real(v) => Some(*v as i64),
            _ => None,
        }
    }

    pub fn as_name(&self) -> Option<&[u8]> {
        match self {
            Self::Name(v) => Some(v),
            _ => None,
        }
    }

    pub fn as_array(&self) -> Option<&[Object]> {
        match self {
            Self::Array(v) => Some(v),
            _ => None,
        }
    }

    /// 字典，或者流的字典。
    pub fn as_dict(&self) -> Option<&Dict> {
        match self {
            Self::Dict(v) => Some(v),
            Self::Stream(v) => Some(&v.dict),
            _ => None,
        }
    }

    pub fn as_stream(&self) -> Option<&Stream> {
        match self {
            Object::Stream(stream) => Some(stream),
            _ => None,
        }
    }

    pub fn as_dict_mut(&mut self) -> Option<&mut Dict> {
        match self {
            Self::Dict(v) => Some(v),
            Self::Stream(v) => Some(&mut v.dict),
            _ => None,
        }
    }

    pub fn is_null(&self) -> bool {
        matches!(self, Self::Null)
    }

    /// 对里面每一个间接引用做一次替换（回 `None` 就换成 null）。
    pub fn map_refs(&mut self, change: &mut impl FnMut(Ref) -> Option<Ref>) {
        match self {
            Self::Ref(id) => match change(*id) {
                Some(new) => *id = new,
                None => *self = Self::Null,
            },
            Self::Array(items) => items.iter_mut().for_each(|item| item.map_refs(change)),
            Self::Dict(dict) => dict.map_refs(change),
            Self::Stream(stream) => stream.dict.map_refs(change),
            _ => {}
        }
    }

    pub fn each_ref(&self, visit: &mut impl FnMut(Ref)) {
        match self {
            Self::Ref(id) => visit(*id),
            Self::Array(items) => items.iter().for_each(|item| item.each_ref(visit)),
            Self::Dict(dict) => dict.iter().for_each(|(_, value)| value.each_ref(visit)),
            Self::Stream(stream) => stream.dict.iter().for_each(|(_, value)| value.each_ref(visit)),
            _ => {}
        }
    }
}

#[derive(Debug, Clone, Default)]
pub struct Dict(Vec<(Vec<u8>, Object)>);

impl Dict {
    pub fn new() -> Self {
        Self::default()
    }

    /// 坏文件里同一个键会出现两次：后面的算数。
    pub fn get(&self, key: &str) -> Option<&Object> {
        self.0.iter().rev().find(|(name, _)| name == key.as_bytes()).map(|(_, value)| value)
    }

    pub fn get_mut(&mut self, key: &str) -> Option<&mut Object> {
        self.0.iter_mut().rev().find(|(name, _)| name == key.as_bytes()).map(|(_, value)| value)
    }

    pub fn contains(&self, key: &str) -> bool {
        self.get(key).is_some()
    }

    pub fn set(&mut self, key: &str, value: Object) {
        match self.get_mut(key) {
            Some(slot) => *slot = value,
            None => self.0.push((key.as_bytes().to_vec(), value)),
        }
    }

    pub fn with(mut self, key: &str, value: Object) -> Self {
        self.set(key, value);
        self
    }

    pub fn remove(&mut self, key: &str) {
        self.0.retain(|(name, _)| name != key.as_bytes());
    }

    /// 解析时用：直接接在后面，不查重（几万条的命名目标字典查重是平方级的）。
    pub(crate) fn push(&mut self, key: Vec<u8>, value: Object) {
        self.0.push((key, value));
    }

    pub fn iter(&self) -> impl Iterator<Item = &(Vec<u8>, Object)> {
        self.0.iter()
    }

    pub fn len(&self) -> usize {
        self.0.len()
    }

    pub fn is_empty(&self) -> bool {
        self.0.is_empty()
    }

    pub(crate) fn map_refs(&mut self, change: &mut impl FnMut(Ref) -> Option<Ref>) {
        self.0.iter_mut().for_each(|(_, value)| value.map_refs(change));
    }

    pub(crate) fn sort(&mut self) {
        self.0.sort_by(|a, b| a.0.cmp(&b.0));
    }

    pub(crate) fn values_mut(&mut self) -> impl Iterator<Item = &mut Object> {
        self.0.iter_mut().map(|(_, value)| value)
    }
}
