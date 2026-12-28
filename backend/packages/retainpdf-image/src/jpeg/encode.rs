//! 基线 JPEG 编码，哈夫曼表按图现算。
use super::{dct, ZIGZAG};
use crate::{Error, Image, Result};
use std::num::Wrapping;

/// T.81 附录 K 的亮度、色度量化表（按行排）。
const LUMA: [u8; 64] = [
    16, 11, 10, 16, 24, 40, 51, 61, 12, 12, 14, 19, 26, 58, 60, 55, 14, 13, 16, 24, 40, 57, 69, 56, 14, 17, 22, 29, 51,
    87, 80, 62, 18, 22, 37, 56, 68, 109, 103, 77, 24, 35, 55, 64, 81, 104, 113, 92, 49, 64, 78, 87, 103, 121, 120, 101,
    72, 92, 95, 98, 112, 100, 103, 99,
];
const CHROMA: [u8; 64] = [
    17, 18, 24, 47, 99, 99, 99, 99, 18, 21, 26, 66, 99, 99, 99, 99, 24, 26, 56, 99, 99, 99, 99, 99, 47, 66, 99, 99, 99,
    99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99,
    99, 99, 99, 99, 99, 99,
];

/// 编码。1 通道写灰度，3 通道 RGB 写 YCbCr，4 通道当 CMYK 原样写（带 Adobe 标记，不改数值）。
/// `quality` 1..=100，含义和 libjpeg 相同；`subsample` 只对 RGB 有效：真用 4:2:0，假用 4:4:4。
pub fn encode(image: &Image, quality: u8, subsample: bool) -> Result<Vec<u8>> {
    let Image { width, height, channels, ref data } = *image;
    if width == 0 || height == 0 || width > 65535 || height > 65535 {
        return Err(Error::TooLarge);
    }
    if !matches!(channels, 1 | 3 | 4) || data.len() < width * height * channels {
        return Err(Error::Invalid("通道数或像素数据"));
    }
    let quality = u32::from(quality.clamp(1, 100));
    let scale = if quality < 50 { 5000 / quality } else { 200 - 2 * quality };
    let quant = [LUMA, CHROMA].map(|t| t.map(|v| ((u32::from(v) * scale + 50) / 100).clamp(1, 255) as u8));
    let color = channels == 3;
    let factor = if color && subsample { 2 } else { 1 };
    let (mcu_x, mcu_y) = (width.div_ceil(8 * factor), height.div_ceil(8 * factor));

    // 逐块变换、量化，按交错顺序排好。`kinds` 是每个 MCU 里各块属于哪个通道。
    let kinds: Vec<usize> = if color { [vec![0; factor * factor], vec![1, 2]].concat() } else { (0..channels).collect() };
    let mut blocks: Vec<[i16; 64]> = Vec::with_capacity(mcu_x * mcu_y * kinds.len());
    let mut band = vec![0u8; mcu_x * 8 * factor * 8 * factor * channels];
    let line = mcu_x * 8 * factor * channels;
    for my in 0..mcu_y {
        for (y, out) in band.chunks_exact_mut(line).enumerate() {
            let row = &data[(my * 8 * factor + y).min(height - 1) * width * channels..][..width * channels];
            for (x, out) in out.chunks_exact_mut(channels).enumerate() {
                let p = &row[x.min(width - 1) * channels..][..channels];
                if color {
                    out.copy_from_slice(&to_ycc(p[0], p[1], p[2]));
                } else {
                    out.copy_from_slice(p);
                }
            }
        }
        for mx in 0..mcu_x {
            for (part, &c) in kinds.iter().enumerate() {
                let sample = |x: usize, y: usize| i32::from(band[y * line + x * channels + c]);
                let mut work: dct::Block = if factor == 2 && c > 0 {
                    // 四个点取平均，奇偶列轮流偏上偏下取整，不会整体偏亮。
                    std::array::from_fn(|y| {
                        std::array::from_fn(|x| {
                            let (sx, sy) = (mx * 16 + 2 * x, 2 * y);
                            let sum = sample(sx, sy) + sample(sx + 1, sy) + sample(sx, sy + 1) + sample(sx + 1, sy + 1);
                            Wrapping(((sum + 1 + (x as i32 & 1)) >> 2) - 128)
                        })
                    })
                } else {
                    let (left, top) = ((mx * factor + part % factor) * 8, if factor == 2 { part / 2 * 8 } else { 0 });
                    let left = if factor == 1 { mx * 8 } else { left };
                    std::array::from_fn(|y| std::array::from_fn(|x| Wrapping(sample(left + x, top + y) - 128)))
                };
                dct::forward(&mut work);
                let table = &quant[usize::from(color && c > 0)];
                blocks.push(std::array::from_fn(|k| {
                    let at = usize::from(ZIGZAG[k]);
                    let (value, step) = (work[at / 8][at % 8].0, i32::from(table[at]) * 8);
                    ((value.abs() + step / 2) / step * value.signum()) as i16
                }));
            }
        }
    }

    // 先数每个符号出现几次，造出最省的码，再真写。
    let classes = if color { 2 } else { 1 };
    let mut counts = vec![[0u32; 257]; 4];
    walk(&blocks, &kinds, color, |table, symbol, _, _| counts[table][usize::from(symbol)] += 1);
    let tables: Vec<Table> = counts.iter().map(Table::new).collect();

    let mut out = vec![0xff, 0xd8];
    if channels == 4 {
        segment(&mut out, 0xee, b"Adobe\0\x64\0\0\0\0\0");
    } else {
        segment(&mut out, 0xe0, b"JFIF\0\x01\x01\0\0\x01\0\x01\0\0");
    }
    for (index, table) in quant.iter().take(classes).enumerate() {
        let body: Vec<u8> = std::iter::once(index as u8).chain(ZIGZAG.iter().map(|at| table[usize::from(*at)])).collect();
        segment(&mut out, 0xdb, &body);
    }
    let mut frame = vec![8, (height >> 8) as u8, height as u8, (width >> 8) as u8, width as u8, channels as u8];
    let mut scan = vec![channels as u8];
    for c in 0..channels {
        let class = u8::from(color && c > 0);
        frame.extend([c as u8 + 1, if c == 0 { factor as u8 * 0x11 } else { 0x11 }, class]);
        scan.extend([c as u8 + 1, class * 0x11]);
    }
    segment(&mut out, 0xc0, &frame);
    for index in (0..4).filter(|i| i % 2 < classes) {
        let table = &tables[index];
        let body = [&[(index / 2 * 16 + index % 2) as u8][..], &table.lengths, &table.symbols].concat();
        segment(&mut out, 0xc4, &body);
    }
    scan.extend([0, 63, 0]);
    segment(&mut out, 0xda, &scan);

    let (mut buffer, mut count) = (0u64, 0u32);
    walk(&blocks, &kinds, color, |table, symbol, value, size| {
        let (code, length) = tables[table].codes[usize::from(symbol)];
        buffer = (buffer << length | u64::from(code)) << size | u64::from(value);
        count += length + size;
        while count >= 8 {
            count -= 8;
            let byte = (buffer >> count) as u8;
            out.push(byte);
            if byte == 255 {
                out.push(0);
            }
        }
    });
    if count > 0 {
        let byte = (buffer << (8 - count)) as u8 | (255 >> count);
        out.push(byte);
        if byte == 255 {
            out.push(0);
        }
    }
    out.extend([0xff, 0xd9]);
    Ok(out)
}

fn segment(out: &mut Vec<u8>, code: u8, body: &[u8]) {
    out.extend([0xff, code]);
    out.extend((body.len() as u16 + 2).to_be_bytes());
    out.extend_from_slice(body);
}

/// 依次给出每个要写的符号：表号（0、1 直流，2、3 交流）、符号、跟在后面的数值和它的位数。
fn walk(blocks: &[[i16; 64]], kinds: &[usize], color: bool, mut emit: impl FnMut(usize, u8, u32, u32)) {
    let mut previous = [0i32; 4];
    for (index, block) in blocks.iter().enumerate() {
        let c = kinds[index % kinds.len()];
        let class = usize::from(color && c > 0);
        let dc = i32::from(block[0]);
        let (value, size) = magnitude(dc - previous[c]);
        previous[c] = dc;
        emit(class, size as u8, value, size);
        let mut run = 0u8;
        for v in &block[1..] {
            if *v == 0 {
                run += 1;
                continue;
            }
            while run >= 16 {
                emit(2 + class, 0xf0, 0, 0);
                run -= 16;
            }
            let (value, size) = magnitude(i32::from(*v));
            emit(2 + class, run << 4 | size as u8, value, size);
            run = 0;
        }
        if run > 0 {
            emit(2 + class, 0, 0, 0);
        }
    }
}

fn magnitude(value: i32) -> (u32, u32) {
    let size = 32 - value.unsigned_abs().leading_zeros();
    let bits = if value < 0 { value - 1 } else { value } as u32;
    (bits & ((1 << size) - 1), size)
}

struct Table {
    /// 1..=16 位的码各有几个。
    lengths: [u8; 16],
    symbols: Vec<u8>,
    codes: [(u32, u32); 256],
}

impl Table {
    /// T.81 附录 K.2：按出现次数造码，最长 16 位，不用全 1 的码。
    fn new(counts: &[u32; 257]) -> Self {
        let mut nodes: Vec<(u64, Vec<usize>)> =
            (0..256).filter(|s| counts[*s] > 0).map(|s| (u64::from(counts[s]), vec![s])).collect();
        // 占位的符号，编号最大、次数最少，拿走全 1 的那个码。
        nodes.push((0, vec![256]));
        let mut depth = [0usize; 257];
        while nodes.len() > 1 {
            nodes.sort_by_key(|(count, members)| std::cmp::Reverse((*count, members.iter().max().map(|m| 256 - m))));
            if let (Some(a), Some(b)) = (nodes.pop(), nodes.pop()) {
                let members = [a.1, b.1].concat();
                members.iter().for_each(|m| depth[*m] += 1);
                nodes.push((a.0 + b.0, members));
            }
        }
        let mut sizes = [0usize; 258];
        depth.iter().filter(|d| **d > 0).for_each(|d| sizes[*d] += 1);
        for length in (17..258).rev() {
            while sizes[length] > 0 {
                let shorter = (1..length - 1).rev().find(|s| sizes[*s] > 0).unwrap_or(1);
                sizes[length] -= 2;
                sizes[length - 1] += 1;
                sizes[shorter + 1] += 2;
                sizes[shorter] -= 1;
            }
        }
        if let Some(longest) = (1..=16).rev().find(|l| sizes[*l] > 0) {
            sizes[longest] -= 1;
        }
        let mut symbols: Vec<usize> = (0..256).filter(|s| depth[*s] > 0).collect();
        symbols.sort_by_key(|s| (depth[*s], *s));
        let mut codes = [(0, 0); 256];
        let (mut code, mut next) = (0, symbols.iter());
        for length in 1..=16 {
            for symbol in next.by_ref().take(sizes[length]) {
                codes[*symbol] = (code, length as u32);
                code += 1;
            }
            code <<= 1;
        }
        Self {
            lengths: std::array::from_fn(|i| sizes[i + 1] as u8),
            symbols: symbols.iter().map(|s| *s as u8).collect(),
            codes,
        }
    }
}

fn to_ycc(r: u8, g: u8, b: u8) -> [u8; 3] {
    let (r, g, b) = (i32::from(r), i32::from(g), i32::from(b));
    let center = (128 << 16) + 32767;
    [
        (19595 * r + 38470 * g + 7471 * b + 32768) >> 16,
        (-11059 * r - 21709 * g + 32768 * b + center) >> 16,
        (32768 * r - 27439 * g - 5329 * b + center) >> 16,
    ]
    .map(|v| v as u8)
}
