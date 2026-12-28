//! JPEG 2000（ITU-T T.800）：JP2 文件和裸码流的解码。
//! 不支持高吞吐量编码（第 15 部分）和挪到别处的包头（PPM、PPT 标记）。
mod blocks;
mod codestream;
mod wavelet;

use crate::{Error, Image, Result};
use codestream::Component;

/// 解出来的像素是什么颜色。PDF 图片字典里写了 `ColorSpace` 的，以它为准。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Color {
    Gray,
    /// 文件里是 YCbCr 的已经换算过。
    Rgb,
    /// 灰度加透明也展开成它。
    Rgba,
    /// 四个通道、又没说是别的颜色时都算它。
    Cmyk,
}

#[derive(Debug, Clone)]
pub struct Jpx {
    /// 每通道 8 位；原来位数更高的取高位，更低的放大到 0..=255。
    pub image: Image,
    pub color: Color,
    /// 数据完整、没有错。
    pub complete: bool,
}

/// JP2 文件里和颜色有关的盒子。
#[derive(Default)]
struct Boxes<'a> {
    space: Space,
    palette: &'a [u8],
    mapping: &'a [u8],
    channels: &'a [u8],
}

#[derive(Default, Clone, Copy, PartialEq)]
enum Space {
    #[default]
    Unknown,
    Gray,
    Rgb,
    Ycc,
    Cmyk,
}

fn be16(data: &[u8]) -> usize {
    usize::from(data[0]) << 8 | usize::from(data[1])
}

fn be32(data: &[u8]) -> usize {
    be16(data) << 16 | be16(&data[2..])
}

/// 解码。只有码流（`FF 4F` 开头）和带盒子的 JP2 都行。
pub fn decode(data: &[u8]) -> Result<Jpx> {
    let mut boxes = Boxes::default();
    let stream = find_stream(data, &mut boxes, 0)
        // 盒子乱了就直接找码流的开头。
        .or_else(|| data.windows(4).position(|w| w == [0xff, 0x4f, 0xff, 0x51]).map(|at| &data[at..]))
        .ok_or(Error::Invalid("不是 JPEG 2000"))?;
    let (components, mut complete) = codestream::decode(stream)?;
    let components = match apply_palette(components, &boxes) {
        Ok(list) => list,
        Err(list) => {
            complete = false;
            list
        }
    };
    let (image, color) = assemble(&components, &boxes)?;
    Ok(Jpx { image, color, complete })
}

/// 逐个看盒子，记下颜色信息，回码流。
fn find_stream<'a>(mut data: &'a [u8], boxes: &mut Boxes<'a>, depth: usize) -> Option<&'a [u8]> {
    if data.starts_with(&[0xff, 0x4f]) {
        return Some(data);
    }
    while data.len() >= 8 {
        let (length, kind) = (be32(data), &data[4..8]);
        let (head, length) = match length {
            0 => (8, data.len()),
            1 if data.len() >= 16 => (16, be32(&data[8..]) << 32 | be32(&data[12..])),
            _ => (8, length),
        };
        let body = data.get(head..length.min(data.len()))?;
        match kind {
            b"jp2h" if depth == 0 => drop(find_stream(body, boxes, 1)),
            b"jp2c" => return Some(body),
            b"colr" if boxes.space == Space::Unknown && body.len() >= 7 => {
                boxes.space = match (body[0], be32(&body[3..])) {
                    (1, 16) => Space::Rgb,
                    (1, 17) => Space::Gray,
                    (1, 18) => Space::Ycc,
                    (1, 12) => Space::Cmyk,
                    // 带的是 ICC 特性文件：第 16 字节起写着颜色空间。
                    (2 | 3, _) => match body.get(19..23) {
                        Some(b"RGB ") => Space::Rgb,
                        Some(b"GRAY") => Space::Gray,
                        Some(b"CMYK") => Space::Cmyk,
                        _ => Space::Unknown,
                    },
                    _ => Space::Unknown,
                };
            }
            b"pclr" => boxes.palette = body,
            b"cmap" => boxes.mapping = body,
            b"cdef" => boxes.channels = body,
            _ => {}
        }
        data = data.get(length..)?;
    }
    None
}

/// 有调色板的，把序号换成颜色。调色板有问题就原样退回。
fn apply_palette(components: Vec<Component>, boxes: &Boxes<'_>) -> std::result::Result<Vec<Component>, Vec<Component>> {
    if boxes.palette.is_empty() {
        return Ok(components);
    }
    let build = || {
        let (entries, columns) = (be16(boxes.palette.get(..2)?), usize::from(*boxes.palette.get(2)?));
        let depths = boxes.palette.get(3..3 + columns)?;
        let sizes: Vec<usize> = depths.iter().map(|d| (usize::from(d & 0x7f) + 1).div_ceil(8)).collect();
        let row: usize = sizes.iter().sum();
        let table = boxes.palette.get(3 + columns..3 + columns + row * entries)?;
        if entries == 0 || boxes.mapping.is_empty() {
            return None;
        }
        boxes.mapping.chunks_exact(4).map(|map| {
            let source = components.get(be16(map))?;
            if map[2] == 0 {
                return Some(source.clone());
            }
            let column = usize::from(map[3]);
            let (size, start) = (*sizes.get(column)?, sizes[..column].iter().sum::<usize>());
            let colors: Vec<i32> = table
                .chunks_exact(row)
                .map(|r| r[start..start + size].iter().fold(0, |v, b| v << 8 | i32::from(*b)))
                .collect();
            let data = source.data.iter().map(|v| colors[(*v).clamp(0, entries as i32 - 1) as usize]).collect();
            Some(Component { data, precision: u32::from(depths[column] & 0x7f) + 1, ..*source })
        })
        .take(4)
        .collect::<Option<Vec<_>>>()
    };
    build().filter(|list| !list.is_empty()).ok_or(components)
}

/// 把各分量拼成交错的 8 位像素。
fn assemble(components: &[Component], boxes: &Boxes<'_>) -> Result<(Image, Color)> {
    // 默认按顺序；有通道定义的照它排，透明通道放最后。
    let mut colors: Vec<usize> = (0..components.len()).collect();
    let mut alpha = None;
    if let Some(list) = boxes.channels.get(2..) {
        for entry in list.chunks_exact(6) {
            let (channel, kind, target) = (be16(entry), be16(&entry[2..]), be16(&entry[4..]));
            if channel >= components.len() {
                continue;
            }
            if kind == 0 && (1..=components.len()).contains(&target) {
                colors[target - 1] = channel;
            } else if kind == 1 || kind == 2 {
                alpha = Some(channel);
            }
        }
        colors.retain(|c| Some(*c) != alpha);
    } else if components.len() == 2 || components.len() == 4 && matches!(boxes.space, Space::Rgb | Space::Ycc) {
        alpha = colors.pop();
    }
    let (count, color) = match (colors.len(), alpha) {
        (1 | 2, None) => (1, Color::Gray),
        (3, None) => (3, Color::Rgb),
        (4.., _) => (4, Color::Cmyk),
        _ => (4, Color::Rgba),
    };
    let sources: Vec<usize> = match (color, alpha) {
        (Color::Rgba, Some(alpha)) if colors.len() < 3 => vec![colors[0], colors[0], colors[0], alpha],
        (Color::Rgba, Some(alpha)) => vec![colors[0], colors[1], colors[2], alpha],
        _ => colors[..count].to_vec(),
    };
    // 整图按采样最密的分量算大小。
    let dx = components.iter().map(|c| c.dx).min().unwrap_or(1);
    let dy = components.iter().map(|c| c.dy).min().unwrap_or(1);
    let (x0, y0) = (components[0].origin.0.div_ceil(dx), components[0].origin.1.div_ceil(dy));
    let width = components[0].end.0.div_ceil(dx) - x0;
    let height = components[0].end.1.div_ceil(dy) - y0;
    let mut image = Image::new(width, height, count)?;
    for (slot, index) in sources.into_iter().enumerate() {
        let c = &components[index];
        let columns: Vec<usize> = (0..width).map(|x| c.column((x0 + x) * dx)).collect();
        let high = (1i64 << c.precision) - 1;
        for (y, row) in image.data.chunks_exact_mut(width * count).enumerate() {
            let line = &c.data[c.row((y0 + y) * dy) * c.width..][..c.width];
            for (out, x) in row[slot..].iter_mut().step_by(count).zip(&columns) {
                *out = match c.precision {
                    8 => line[*x] as u8,
                    9.. => (line[*x] >> (c.precision - 8)) as u8,
                    _ => ((i64::from(line[*x]) * 255 + high / 2) / high) as u8,
                };
            }
        }
    }
    if boxes.space == Space::Ycc && count >= 3 && color != Color::Cmyk {
        for p in image.data.chunks_exact_mut(count) {
            let rgb = crate::jpeg::to_rgb(p[0], p[1], p[2]);
            p[..3].copy_from_slice(&rgb);
        }
    }
    Ok((image, color))
}

#[cfg(test)]
mod tests;
