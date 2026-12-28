//! 按大端读数。越界一律回 `None`，不会崩。

pub(crate) fn slice(data: &[u8], at: usize, len: usize) -> Option<&[u8]> {
    data.get(at..at.checked_add(len)?)
}

/// 从 `at` 到末尾；`at` 越界是空的。
pub(crate) fn from(data: &[u8], at: usize) -> &[u8] {
    data.get(at..).unwrap_or(&[])
}

/// 1 到 4 个字节的无符号数。
pub(crate) fn uint(data: &[u8], at: usize, size: usize) -> Option<usize> {
    Some(slice(data, at, size)?.iter().fold(0, |value, byte| value << 8 | usize::from(*byte)))
}

pub(crate) fn u8(data: &[u8], at: usize) -> Option<u8> {
    data.get(at).copied()
}

pub(crate) fn u16(data: &[u8], at: usize) -> Option<u16> {
    uint(data, at, 2).map(|v| v as u16)
}

pub(crate) fn i16(data: &[u8], at: usize) -> Option<i16> {
    u16(data, at).map(|v| v as i16)
}

pub(crate) fn u32(data: &[u8], at: usize) -> Option<u32> {
    uint(data, at, 4).map(|v| v as u32)
}
