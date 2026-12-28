//! 自己写的图片编解码，零第三方依赖。PDF 里嵌的图片流（DCT、CCITT、JBIG2、JPX）直接喂给对应模块的 `decode`。
//!
//! 输入一律当作不可信：坏数据回 [`Error`] 或者已经解出来的那部分，不会 panic、不会死循环，内存有上限。
#![forbid(unsafe_code)]

pub mod fax;
pub mod jbig2;
pub mod jpeg;
pub mod jpx;
mod mq;
pub mod png;
pub mod resize;

use std::fmt;

/// 一张图最多占这么多字节：防止几个字节的文件头要走几十 GB 内存。单元测试里要解几万份坏数据，调小。
pub const MAX_BYTES: usize = if cfg!(test) { 1 << 22 } else { 1 << 29 };

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Error {
    /// 数据不够，连一部分都解不出来。
    Truncated,
    /// 数据不合格式，附哪里不对。
    Invalid(&'static str),
    /// 格式认得，但这种写法不支持。
    Unsupported(&'static str),
    /// 尺寸或内存超过上限。
    TooLarge,
}

impl fmt::Display for Error {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Error::Truncated => f.write_str("图片数据不完整"),
            Error::Invalid(what) => write!(f, "图片数据有误：{what}"),
            Error::Unsupported(what) => write!(f, "不支持的图片写法：{what}"),
            Error::TooLarge => f.write_str("图片太大"),
        }
    }
}

impl std::error::Error for Error {}

pub type Result<T> = std::result::Result<T, Error>;

/// 每通道 8 位、逐像素交错存放的图。1 通道灰度，3 通道 RGB，4 通道 RGBA 或 CMYK（由解码模块说明是哪种）。
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Image {
    pub width: usize,
    pub height: usize,
    pub channels: usize,
    pub data: Vec<u8>,
}

impl Image {
    /// 全 0 的图；尺寸不合理就报错。
    pub fn new(width: usize, height: usize, channels: usize) -> Result<Self> {
        let size = checked_size(width, height, channels)?;
        Ok(Self { width, height, channels, data: vec![0; size] })
    }

    /// 从 PDF 图片流那样的样本建图：每行按字节对齐，每个样本 1 / 2 / 4 / 8 / 16 位。
    /// 不到 8 位的放大到 0..=255，16 位取高字节；数据不够的部分当 0。
    pub fn from_samples(width: usize, height: usize, channels: usize, bits: usize, data: &[u8]) -> Result<Self> {
        if !matches!(bits, 1 | 2 | 4 | 8 | 16) {
            return Err(Error::Invalid("样本位数"));
        }
        let mut image = Self::new(width, height, channels)?;
        let per_row = width * channels;
        if bits == 8 {
            let count = data.len().min(image.data.len());
            image.data[..count].copy_from_slice(&data[..count]);
            return Ok(image);
        }
        let scale = sample_scale(bits);
        for (row, out) in data.chunks((per_row * bits).div_ceil(8)).zip(image.data.chunks_exact_mut(per_row)) {
            for (sample, out) in samples(row, bits).zip(out) {
                *out = scale(sample);
            }
        }
        Ok(image)
    }

    /// 一行占多少字节。
    pub fn stride(&self) -> usize {
        self.width * self.channels
    }
}

/// 1 位图，每行按字节对齐、高位在前。位的含义和 PDF 过滤器的输出一致（各解码模块写明 0、1 谁是黑）。
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Bitmap {
    pub width: usize,
    pub height: usize,
    pub data: Vec<u8>,
}

impl Bitmap {
    pub fn new(width: usize, height: usize) -> Result<Self> {
        checked_size(width.div_ceil(8), height, 1)?;
        Self::maybe_empty(width, height)
    }

    /// 宽或高可以是 0：JBIG2 里有空白的符号。
    fn maybe_empty(width: usize, height: usize) -> Result<Self> {
        let size = width.div_ceil(8).checked_mul(height).filter(|size| *size <= MAX_BYTES && width <= 1 << 28);
        Ok(Self { width, height, data: vec![0; size.ok_or(Error::TooLarge)?] })
    }

    pub fn stride(&self) -> usize {
        self.width.div_ceil(8)
    }

    /// 变成 8 位灰度图：0 → 0，1 → 255。
    pub fn to_image(&self) -> Result<Image> {
        Image::from_samples(self.width, self.height, 1, 1, &self.data)
    }
}

fn checked_size(width: usize, height: usize, channels: usize) -> Result<usize> {
    if width == 0 || height == 0 || !(1..=4).contains(&channels) {
        return Err(Error::Invalid("尺寸或通道数"));
    }
    match width.checked_mul(height).and_then(|n| n.checked_mul(channels)) {
        Some(size) if size <= MAX_BYTES => Ok(size),
        _ => Err(Error::TooLarge),
    }
}

/// 逐个取出一行里的样本（1 / 2 / 4 / 8 / 16 位，高位在前）。
fn samples(row: &[u8], bits: usize) -> impl Iterator<Item = u16> + '_ {
    let count = row.len() * 8 / bits;
    (0..count).map(move |i| match bits {
        8 => u16::from(row[i]),
        16 => u16::from_be_bytes([row[2 * i], row[2 * i + 1]]),
        _ => u16::from(row[i * bits / 8]) >> (8 - bits - i * bits % 8) & ((1 << bits) - 1),
    })
}

fn sample_scale(bits: usize) -> impl Fn(u16) -> u8 {
    let factor = if bits < 8 { 255 / ((1 << bits) - 1) } else { 1 };
    let shift = bits.saturating_sub(8);
    move |sample| (sample >> shift) as u8 * factor
}

#[cfg(test)]
pub(crate) mod testing;
