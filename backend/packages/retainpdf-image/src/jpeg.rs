//! JPEG（ITU-T T.81）：基线、扩展、渐进式的解码，基线编码。
//! 反变换、色度放大、颜色换算的取整和 libjpeg 一致，解出来的像素可以逐个对上。
mod dct;
mod encode;

pub use encode::encode;

use crate::{Error, Image, Result};
use std::num::Wrapping;

/// 解出来的像素是什么颜色。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Color {
    Gray,
    /// YCbCr 的已经换算成 RGB。
    Rgb,
    /// 四个通道原样给出，不换算。
    Cmyk,
    /// 前三个通道还是 YCbCr，第四个是 K；要 CMYK 就调 [`Jpeg::to_cmyk`]。
    Ycck,
}

#[derive(Debug, Clone)]
pub struct Jpeg {
    pub image: Image,
    pub color: Color,
    /// 带 Adobe 标记。这种 CMYK 的数值按惯例是反的（0 是满墨）；PDF 用 `Decode` 数组说明，这里不动它。
    pub adobe: bool,
    /// 数据完整；否则缺的部分是灰的。
    pub complete: bool,
}

impl Jpeg {
    /// YCCK 换算成 CMYK，其他颜色不变。
    pub fn to_cmyk(mut self) -> Self {
        if self.color == Color::Ycck {
            for p in self.image.data.chunks_exact_mut(4) {
                let rgb = to_rgb(p[0], p[1], p[2]);
                (p[0], p[1], p[2]) = (255 - rgb[0], 255 - rgb[1], 255 - rgb[2]);
            }
            self.color = Color::Cmyk;
        }
        self
    }
}

/// 之字形顺序的第 k 个系数在 8×8 里的位置。
const ZIGZAG: [u8; 64] = [
    0, 1, 8, 16, 9, 2, 3, 10, 17, 24, 32, 25, 18, 11, 4, 5, 12, 19, 26, 33, 40, 48, 41, 34, 27, 20, 13, 6, 7, 14, 21,
    28, 35, 42, 49, 56, 57, 50, 43, 36, 29, 22, 15, 23, 30, 37, 44, 51, 58, 59, 52, 45, 38, 31, 39, 46, 53, 60, 61, 54,
    47, 55, 62, 63,
];

const FAST: u32 = 9;

#[derive(Clone)]
struct Huffman {
    /// 短码直接查：`码长 << 8 | 符号`，0 表示走慢路。
    fast: Vec<u16>,
    /// 每个码长：左对齐到 16 位的上界，以及符号下标减去码值的差。
    limits: [(u32, i32); 17],
    symbols: Vec<u8>,
}

impl Huffman {
    fn new(counts: &[u8], symbols: &[u8]) -> Result<Self> {
        let mut fast = vec![0; 1 << FAST];
        let mut limits = [(0, 0); 17];
        let (mut code, mut index) = (0u32, 0usize);
        for length in 1..=16 {
            let count = usize::from(counts[length - 1]);
            limits[length].1 = index as i32 - code as i32;
            for symbol in &symbols[index..index + count] {
                if length as u32 <= FAST {
                    let shift = FAST - length as u32;
                    let slots = fast.get_mut((code << shift) as usize..((code + 1) << shift) as usize);
                    slots.ok_or(Error::Invalid("哈夫曼表"))?.fill((length as u16) << 8 | u16::from(*symbol));
                }
                code += 1;
            }
            index += count;
            limits[length].0 = code << (16 - length);
            if limits[length].0 > 1 << 16 {
                return Err(Error::Invalid("哈夫曼表"));
            }
            code <<= 1;
        }
        Ok(Self { fast, limits, symbols: symbols.to_vec() })
    }
}

/// 熵编码段的位流：去掉 `FF 00` 的填充，遇到标记或结尾就补 0。
struct Bits<'a> {
    data: &'a [u8],
    pos: usize,
    /// 左对齐的缓冲和里面有几位；`padding` 是其中补出来的位数。
    buffer: u64,
    count: u32,
    padding: u32,
}

impl<'a> Bits<'a> {
    fn new(data: &'a [u8], pos: usize) -> Self {
        Self { data, pos, buffer: 0, count: 0, padding: 0 }
    }

    /// 保证至少有 32 位可用：一个码最长 16 位，后面跟的数值最长 16 位。
    #[inline]
    fn fill(&mut self) {
        if self.count >= 32 {
            return;
        }
        if let Some(&[a, b, c, d]) = self.data.get(self.pos..self.pos + 4).and_then(|v| v.first_chunk()) {
            if a != 255 && b != 255 && c != 255 && d != 255 {
                self.buffer |= u64::from(u32::from_be_bytes([a, b, c, d])) << (32 - self.count);
                self.count += 32;
                self.pos += 4;
                return;
            }
        }
        while self.count <= 56 {
            let byte = match self.data.get(self.pos) {
                Some(255) if self.data.get(self.pos + 1) == Some(&0) => {
                    self.pos += 2;
                    255
                }
                Some(byte) if *byte != 255 => {
                    self.pos += 1;
                    *byte
                }
                _ => {
                    self.padding += 8;
                    0
                }
            };
            self.buffer |= u64::from(byte) << (56 - self.count);
            self.count += 8;
        }
    }

    /// 已经用到补出来的位了：这一段的数据没了。
    fn exhausted(&self) -> bool {
        self.padding > self.count
    }

    #[inline]
    fn skip(&mut self, count: u32) {
        self.buffer <<= count;
        self.count -= count;
    }

    /// 取最多 16 位；调用前要 `fill` 过。
    #[inline]
    fn take(&mut self, count: u32) -> i32 {
        let value = (self.buffer >> 32 >> (32 - count)) as i32;
        self.skip(count);
        value
    }

    fn bit(&mut self) -> bool {
        self.fill();
        self.take(1) == 1
    }

    #[inline]
    fn symbol(&mut self, table: &Huffman) -> u8 {
        let entry = table.fast[(self.buffer >> (64 - FAST)) as usize];
        if entry != 0 {
            self.skip(u32::from(entry >> 8));
            return entry as u8;
        }
        let code = (self.buffer >> 48) as u32;
        for length in 1..=16u32 {
            let (limit, offset) = table.limits[length as usize];
            if code < limit {
                self.skip(length);
                let index = (code >> (16 - length)) as i32 + offset;
                return table.symbols.get(index as usize).copied().unwrap_or(0);
            }
        }
        self.skip(16);
        0
    }

    /// 取 `size` 位的带符号数（T.81 F.2.2.1 的 EXTEND）。
    #[inline]
    fn signed(&mut self, size: u32) -> i32 {
        if size == 0 {
            return 0;
        }
        let value = self.take(size);
        if value < 1 << (size - 1) {
            value - (1 << size) + 1
        } else {
            value
        }
    }
}

struct Component {
    id: u8,
    h: usize,
    v: usize,
    quant_index: usize,
    /// 第一次扫描时的量化表（之后同一个编号可能换成别的）。
    quant: Option<[u16; 64]>,
    /// 真正有内容的块数，和补齐到 MCU 后的每行块数。
    blocks_x: usize,
    blocks_y: usize,
    stride: usize,
    coefficients: Vec<[i16; 64]>,
}

struct Frame {
    width: usize,
    height: usize,
    progressive: bool,
    h_max: usize,
    v_max: usize,
    components: Vec<Component>,
}

#[derive(Default)]
struct Decoder {
    quant: [Option<[u16; 64]>; 4],
    /// 前 4 张直流，后 4 张交流。
    huffman: [Option<Huffman>; 8],
    restart: usize,
    adobe: Option<u8>,
    jfif: bool,
    frame: Option<Frame>,
    scans: usize,
    complete: bool,
}

/// 解码。`transform` 是 PDF 的 `ColorTransform` 参数，没有就传 `None`；文件里有 Adobe 标记时以标记为准。
pub fn decode(data: &[u8], transform: Option<bool>) -> Result<Jpeg> {
    let mut decoder = Decoder { complete: true, ..Decoder::default() };
    let result = decoder.read(data);
    if decoder.scans == 0 {
        result?;
        return Err(Error::Truncated);
    }
    decoder.complete &= result.is_ok();
    decoder.finish(transform)
}

fn be16(data: &[u8]) -> usize {
    usize::from(data[0]) << 8 | usize::from(data[1])
}

impl Decoder {
    fn read(&mut self, data: &[u8]) -> Result<()> {
        let mut pos = data.windows(2).position(|w| w == [0xff, 0xd8]).ok_or(Error::Invalid("不是 JPEG"))? + 2;
        loop {
            // 找下一个标记，中间的杂物跳过。
            while !matches!(data.get(pos..pos + 2), Some(&[0xff, code]) if !matches!(code, 0 | 0xff)) {
                if pos >= data.len() {
                    // 没有结束标记：非渐进式只要都扫过了就算完整。
                    let done = self.frame.as_ref().is_some_and(|f| {
                        !f.progressive && f.components.iter().all(|c| c.quant.is_some())
                    });
                    return if done { Ok(()) } else { Err(Error::Truncated) };
                }
                pos += 1;
            }
            let code = data[pos + 1];
            pos += 2;
            match code {
                0xd9 => return Ok(()),
                0x01 | 0xd0..=0xd8 => continue,
                _ => {}
            }
            let length = be16(data.get(pos..pos + 2).ok_or(Error::Truncated)?);
            let body = data.get(pos + 2..pos + length.max(2)).ok_or(Error::Truncated)?;
            pos += length.max(2);
            match code {
                0xdb => self.read_quant(body)?,
                0xc4 => self.read_huffman(body)?,
                0xc0..=0xc2 => self.read_frame(body, code == 0xc2, &data[pos..])?,
                0xc3 | 0xc5..=0xcf => return Err(Error::Unsupported("无损或算术编码的 JPEG")),
                0xdd if body.len() >= 2 => self.restart = be16(body),
                0xe0 if body.starts_with(b"JFIF\0") => self.jfif = true,
                0xee if body.starts_with(b"Adobe") && body.len() >= 12 => self.adobe = Some(body[11]),
                0xda => pos = self.read_scan(body, data, pos)?,
                _ => {}
            }
        }
    }

    fn read_quant(&mut self, mut body: &[u8]) -> Result<()> {
        while let Some((&head, tail)) = body.split_first() {
            let wide = head >> 4 != 0;
            let size = if wide { 128 } else { 64 };
            let values = tail.get(..size).ok_or(Error::Truncated)?;
            let mut table = [0; 64];
            for (k, at) in ZIGZAG.iter().enumerate() {
                table[usize::from(*at)] = if wide { be16(&values[2 * k..]) as u16 } else { u16::from(values[k]) };
            }
            *self.quant.get_mut(usize::from(head & 15)).ok_or(Error::Invalid("量化表编号"))? = Some(table);
            body = &tail[size..];
        }
        Ok(())
    }

    fn read_huffman(&mut self, mut body: &[u8]) -> Result<()> {
        while body.len() >= 17 {
            let total: usize = body[1..17].iter().map(|c| usize::from(*c)).sum();
            let symbols = body.get(17..17 + total).ok_or(Error::Truncated)?;
            let (class, index) = (usize::from(body[0] >> 4), usize::from(body[0] & 15));
            if class > 1 || index > 3 {
                return Err(Error::Invalid("哈夫曼表编号"));
            }
            self.huffman[class * 4 + index] = Some(Huffman::new(&body[1..17], symbols)?);
            body = &body[17 + total..];
        }
        Ok(())
    }

    fn read_frame(&mut self, body: &[u8], progressive: bool, rest: &[u8]) -> Result<()> {
        if self.frame.is_some() {
            return Err(Error::Invalid("多个帧头"));
        }
        if body.len() < 6 || body.len() < 6 + 3 * usize::from(body[5]) {
            return Err(Error::Truncated);
        }
        if body[0] != 8 {
            return Err(Error::Unsupported("不是 8 位的 JPEG"));
        }
        let (mut height, width, count) = (be16(&body[1..]), be16(&body[3..]), usize::from(body[5]));
        if height == 0 {
            // 高度写在第一遍扫描后面的 DNL 标记里。
            let at = rest.windows(4).position(|w| w == [0xff, 0xdc, 0, 4]).ok_or(Error::Invalid("高度"))?;
            height = be16(rest.get(at + 4..at + 6).ok_or(Error::Truncated)?);
        }
        if !matches!(count, 1 | 3 | 4) {
            return Err(Error::Unsupported("JPEG 通道数"));
        }
        let mut specs: Vec<_> = body[6..].chunks_exact(3).take(count).map(|c| (c[0], c[1] >> 4, c[1] & 15, c[2])).collect();
        if specs.iter().any(|(_, h, v, q)| !(1..=4).contains(h) || !(1..=4).contains(v) || *q > 3) {
            return Err(Error::Invalid("采样比例"));
        }
        if count == 1 {
            (specs[0].1, specs[0].2) = (1, 1);
        }
        let h_max = specs.iter().map(|s| usize::from(s.1)).max().unwrap_or(1);
        let v_max = specs.iter().map(|s| usize::from(s.2)).max().unwrap_or(1);
        // 先按最终图的大小把关，再按系数占的内存把关。
        Image::new(width, height, count)?;
        let (mcu_x, mcu_y) = (width.div_ceil(8 * h_max), height.div_ceil(8 * v_max));
        let blocks: usize = specs.iter().map(|s| usize::from(s.1) * usize::from(s.2)).sum::<usize>() * mcu_x * mcu_y;
        if blocks > crate::MAX_BYTES / 64 {
            return Err(Error::TooLarge);
        }
        let components = specs
            .into_iter()
            .map(|(id, h, v, quant_index)| {
                let (h, v) = (usize::from(h), usize::from(v));
                Component {
                    id,
                    h,
                    v,
                    quant_index: usize::from(quant_index),
                    quant: None,
                    blocks_x: (width * h).div_ceil(8 * h_max),
                    blocks_y: (height * v).div_ceil(8 * v_max),
                    stride: mcu_x * h,
                    coefficients: vec![[0; 64]; mcu_x * h * mcu_y * v],
                }
            })
            .collect();
        self.frame = Some(Frame { width, height, progressive, h_max, v_max, components });
        Ok(())
    }

    /// 解一遍扫描，回下一个标记的位置。
    fn read_scan(&mut self, body: &[u8], data: &[u8], pos: usize) -> Result<usize> {
        let frame = self.frame.as_mut().ok_or(Error::Invalid("扫描在帧头前面"))?;
        let count = usize::from(*body.first().ok_or(Error::Truncated)?);
        let tail = body.get(1 + 2 * count..4 + 2 * count).ok_or(Error::Truncated)?;
        let (mut low, mut high, approx) = (usize::from(tail[0]), usize::from(tail[1]), tail[2]);
        let (first, shift) = (approx >> 4 == 0, u32::from(approx & 15));
        if !frame.progressive {
            (low, high) = (0, 63);
        }
        if low > high || high > 63 || shift > 13 || frame.progressive && (low == 0) != (high == 0) {
            return Err(Error::Invalid("扫描参数"));
        }
        if count == 0 || count > frame.components.len() || low > 0 && count != 1 && frame.progressive {
            return Err(Error::Invalid("扫描的通道数"));
        }
        // 每个通道：下标、直流表、交流表。
        let mut plan = Vec::with_capacity(count);
        for spec in body[1..].chunks_exact(2).take(count) {
            let index = frame.components.iter().position(|c| c.id == spec[0]).ok_or(Error::Invalid("扫描的通道"))?;
            if plan.iter().any(|p: &(usize, _, _)| p.0 == index) {
                return Err(Error::Invalid("扫描的通道重复"));
            }
            let component = &mut frame.components[index];
            if component.quant.is_none() {
                component.quant = Some(self.quant[component.quant_index].ok_or(Error::Invalid("缺量化表"))?);
            }
            let dc = self.huffman[usize::from(spec[1] >> 4 & 3)].as_ref();
            let ac = self.huffman[4 + usize::from(spec[1] & 3)].as_ref();
            if low == 0 && first && dc.is_none() || high > 0 && ac.is_none() {
                return Err(Error::Invalid("缺哈夫曼表"));
            }
            plan.push((index, dc, ac));
        }
        self.scans += 1;
        // 渐进式一般十来遍；几个字节就能要求再扫一遍整图，不能没完没了。
        if self.scans > 256 {
            return Err(Error::Invalid("扫描太多"));
        }

        let single = count == 1;
        let (units_x, units_y) = if single {
            let c = &frame.components[plan[0].0];
            (c.blocks_x, c.blocks_y)
        } else {
            (frame.width.div_ceil(8 * frame.h_max), frame.height.div_ceil(8 * frame.v_max))
        };
        let total = units_x * units_y;
        let interval = if self.restart == 0 { total } else { self.restart };
        let mut bits = Bits::new(data, pos);
        let mut unit = 0;
        while unit < total {
            let mut previous = [0i32; 4];
            let mut skip_blocks = 0u32;
            for unit in unit..(unit + interval).min(total) {
                let (ux, uy) = (unit % units_x, unit / units_x);
                for (slot, &(index, dc, ac)) in plan.iter().enumerate() {
                    let c = &mut frame.components[index];
                    let (h, v) = if single { (1, 1) } else { (c.h, c.v) };
                    for part in 0..h * v {
                        let at = (uy * v + part / h) * c.stride + ux * h + part % h;
                        let block = &mut c.coefficients[at];
                        match (frame.progressive, dc, ac) {
                            (false, Some(dc), Some(ac)) => sequential(&mut bits, block, dc, ac, &mut previous[slot]),
                            (true, Some(dc), _) if low == 0 && first => {
                                bits.fill();
                                let size = u32::from(bits.symbol(dc).min(15));
                                previous[slot] = previous[slot].wrapping_add(bits.signed(size));
                                block[0] = (previous[slot] << shift) as i16;
                            }
                            (true, ..) if low == 0 => block[0] |= i16::from(bits.bit()) << shift,
                            (true, _, Some(ac)) if first => {
                                ac_first(&mut bits, &mut block[..], ac, low, high, shift, &mut skip_blocks)
                            }
                            (true, _, Some(ac)) => {
                                ac_refine(&mut bits, block, ac, low, high, 1 << shift, &mut skip_blocks)
                            }
                            _ => {}
                        }
                    }
                }
                if bits.exhausted() {
                    self.complete = false;
                    break;
                }
            }
            unit += interval;
            // 下一段从重启标记后面开始；标记前多出来的字节跳过。
            let mut next = bits.pos;
            while !matches!(data.get(next..next + 2), Some(&[0xff, code]) if !matches!(code, 0 | 0xff)) {
                if next >= data.len() {
                    self.complete &= unit >= total;
                    return Ok(data.len());
                }
                next += 1;
            }
            if unit >= total || !matches!(data[next + 1], 0xd0..=0xd7) {
                self.complete &= unit >= total;
                return Ok(next);
            }
            bits = Bits::new(data, next + 2);
        }
        Ok(bits.pos)
    }

    fn finish(self, transform: Option<bool>) -> Result<Jpeg> {
        let frame = self.frame.ok_or(Error::Truncated)?;
        let ids: Vec<u8> = frame.components.iter().map(|c| c.id).collect();
        let color = match (ids.len(), self.adobe) {
            (1, _) => Color::Gray,
            (3, adobe) => {
                let plain = match adobe {
                    Some(kind) => kind == 0,
                    None => transform.map_or(!self.jfif && ids == *b"RGB", |t| !t),
                };
                let mut image = frame.render()?;
                if !plain {
                    for p in image.data.chunks_exact_mut(3) {
                        let rgb = to_rgb(p[0], p[1], p[2]);
                        p.copy_from_slice(&rgb);
                    }
                }
                return Ok(Jpeg { image, color: Color::Rgb, adobe: adobe.is_some(), complete: self.complete });
            }
            (_, Some(2)) => Color::Ycck,
            (_, None) if transform == Some(true) => Color::Ycck,
            _ => Color::Cmyk,
        };
        Ok(Jpeg { image: frame.render()?, color, adobe: self.adobe.is_some(), complete: self.complete })
    }
}

/// 基线的一个块。
#[inline]
fn sequential(bits: &mut Bits<'_>, block: &mut [i16; 64], dc: &Huffman, ac: &Huffman, previous: &mut i32) {
    bits.fill();
    let size = u32::from(bits.symbol(dc).min(15));
    *previous = previous.wrapping_add(bits.signed(size));
    block[0] = *previous as i16;
    let mut k = 1;
    while k < 64 {
        bits.fill();
        let symbol = bits.symbol(ac);
        let (run, size) = (usize::from(symbol >> 4), u32::from(symbol & 15));
        if size == 0 {
            if run != 15 {
                break;
            }
            k += 16;
            continue;
        }
        k += run;
        let value = bits.signed(size);
        if k < 64 {
            block[usize::from(ZIGZAG[k])] = value as i16;
        }
        k += 1;
    }
}

/// 渐进式：交流系数第一遍。
fn ac_first(bits: &mut Bits<'_>, block: &mut [i16], ac: &Huffman, low: usize, high: usize, shift: u32, skip: &mut u32) {
    if *skip > 0 {
        *skip -= 1;
        return;
    }
    let mut k = low;
    while k <= high {
        bits.fill();
        let symbol = bits.symbol(ac);
        let (run, size) = (usize::from(symbol >> 4), u32::from(symbol & 15));
        if size == 0 {
            if run < 15 {
                *skip = (1 << run) - 1 + bits.take(run as u32) as u32;
                break;
            }
            k += 16;
            continue;
        }
        k += run;
        let value = bits.signed(size) << shift;
        if k <= high {
            block[usize::from(ZIGZAG[k])] = value as i16;
        }
        k += 1;
    }
}

/// 渐进式：交流系数再精确一位。
fn ac_refine(bits: &mut Bits<'_>, block: &mut [i16; 64], ac: &Huffman, low: usize, high: usize, step: i16, skip: &mut u32) {
    let refine = |bits: &mut Bits<'_>, value: &mut i16| {
        if bits.bit() && *value & step == 0 {
            *value = value.wrapping_add(if *value > 0 { step } else { -step });
        }
    };
    let mut k = low;
    if *skip == 0 {
        while k <= high {
            bits.fill();
            let symbol = bits.symbol(ac);
            let (mut run, size) = (usize::from(symbol >> 4), symbol & 15);
            let mut fresh = 0;
            if size != 0 {
                fresh = if bits.take(1) == 1 { step } else { -step };
            } else if run < 15 {
                *skip = (1 << run) + bits.take(run as u32) as u32;
                break;
            }
            while k <= high {
                let value = &mut block[usize::from(ZIGZAG[k])];
                k += 1;
                if *value != 0 {
                    refine(bits, value);
                } else if run == 0 {
                    *value = fresh;
                    break;
                } else {
                    run -= 1;
                }
            }
        }
    }
    if *skip > 0 {
        for at in &ZIGZAG[k..=high.max(k - 1)] {
            let value = &mut block[usize::from(*at)];
            if *value != 0 {
                refine(bits, value);
            }
        }
        *skip -= 1;
    }
}

/// 一个通道还原出来的样本。
struct Plane {
    data: Vec<u8>,
    stride: usize,
    /// 有内容的宽高，边缘按它复制。
    width: usize,
    height: usize,
}

impl Component {
    fn plane(&mut self, frame: (usize, usize, usize, usize)) -> Plane {
        let (width, height, h_max, v_max) = frame;
        let stride = self.stride * 8;
        let coefficients = std::mem::take(&mut self.coefficients);
        let quant = self.quant.unwrap_or([0; 64]);
        let mut data = vec![128u8; coefficients.len() * 64];
        for (row, band) in coefficients.chunks_exact(self.stride).zip(data.chunks_exact_mut(stride * 8)) {
            for (x, block) in row.iter().enumerate() {
                let level = |value: i32| value.wrapping_add(128).clamp(0, 255) as u8;
                if block[1..].iter().all(|v| *v == 0) {
                    let value = level((i32::from(block[0]) * i32::from(quant[0]) * 4 + 16) >> 5);
                    if value != 128 {
                        band.chunks_exact_mut(stride).for_each(|line| line[x * 8..x * 8 + 8].fill(value));
                    }
                    continue;
                }
                let mut work: dct::Block = std::array::from_fn(|y| {
                    std::array::from_fn(|x| Wrapping(i32::from(block[y * 8 + x]) * i32::from(quant[y * 8 + x])))
                });
                dct::inverse(&mut work);
                for (line, values) in band.chunks_exact_mut(stride).zip(&work) {
                    for (out, value) in line[x * 8..x * 8 + 8].iter_mut().zip(values) {
                        *out = level(value.0);
                    }
                }
            }
        }
        Plane { data, stride, width: (width * self.h).div_ceil(h_max), height: (height * self.v).div_ceil(v_max) }
    }
}

impl Plane {
    fn row(&self, y: usize) -> &[u8] {
        &self.data[y.min(self.height - 1) * self.stride..][..self.width]
    }

    /// 放大到整图的第 `y` 行。2 倍的放大按 3:1 混合相邻样本，其他倍数直接重复。
    fn expand(&self, y: usize, (h, h_max): (usize, usize), (v, v_max): (usize, usize), sums: &mut [u16], out: &mut [u8]) {
        let near = self.row(y * v / v_max);
        let double_x = h_max == 2 * h;
        if h == h_max && v == v_max {
            out.copy_from_slice(&near[..out.len()]);
        } else if v_max == 2 * v && (h == h_max || double_x && self.width > 2) {
            let far = self.row(if y % 2 == 0 { (y / 2).saturating_sub(1) } else { y / 2 + 1 });
            for ((sum, near), far) in sums.iter_mut().zip(near).zip(far) {
                *sum = u16::from(*near) * 3 + u16::from(*far);
            }
            let sums = &sums[..self.width];
            if double_x {
                blend(sums, out, 4, 8, 7);
            } else {
                let bias = 1 + (y % 2) as u16;
                out.iter_mut().zip(sums).for_each(|(out, sum)| *out = ((sum + bias) >> 2) as u8);
            }
        } else if v == v_max && double_x && self.width > 2 {
            sums.iter_mut().zip(near).for_each(|(sum, near)| *sum = u16::from(*near));
            blend(&sums[..self.width], out, 2, 1, 2);
        } else {
            out.iter_mut().enumerate().for_each(|(x, out)| *out = near[x * h / h_max]);
        }
    }
}

/// 横向放大 2 倍：每个样本出两个点，各和近的一侧按 3:1 混合。
fn blend(input: &[u16], out: &mut [u8], shift: u32, left_bias: u16, right_bias: u16) {
    let last = input.len() - 1;
    for (i, pair) in out.chunks_mut(2).enumerate() {
        let own = input[i] * 3;
        pair[0] = ((own + input[i.saturating_sub(1)] + left_bias) >> shift) as u8;
        if let Some(right) = pair.get_mut(1) {
            *right = ((own + input[(i + 1).min(last)] + right_bias) >> shift) as u8;
        }
    }
}

impl Frame {
    fn render(mut self) -> Result<Image> {
        let count = self.components.len();
        let mut image = Image::new(self.width, self.height, count)?;
        let size = (self.width, self.height, self.h_max, self.v_max);
        for (channel, c) in self.components.iter_mut().enumerate() {
            let plane = c.plane(size);
            let mut line = vec![0u8; self.width];
            let mut sums = vec![0u16; plane.width];
            for (y, row) in image.data.chunks_exact_mut(self.width * count).enumerate() {
                plane.expand(y, (c.h, self.h_max), (c.v, self.v_max), &mut sums, &mut line);
                for (out, value) in row[channel..].iter_mut().step_by(count).zip(&line) {
                    *out = *value;
                }
            }
        }
        Ok(image)
    }
}

#[inline]
pub(crate) fn to_rgb(y: u8, cb: u8, cr: u8) -> [u8; 3] {
    let (y, cb, cr) = (i32::from(y), i32::from(cb) - 128, i32::from(cr) - 128);
    let half = 1 << 15;
    [
        (y + ((91881 * cr + half) >> 16)).clamp(0, 255) as u8,
        (y + ((-22554 * cb - 46802 * cr + half) >> 16)).clamp(0, 255) as u8,
        (y + ((116130 * cb + half) >> 16)).clamp(0, 255) as u8,
    ]
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::testing::{mutate, photo};

    fn worst(a: &Image, b: &Image) -> u8 {
        a.data.iter().zip(&b.data).map(|(a, b)| a.abs_diff(*b)).max().unwrap()
    }

    #[test]
    fn round_trips() {
        for (channels, color) in [(1, Color::Gray), (3, Color::Rgb), (4, Color::Cmyk)] {
            for (width, height) in [(1, 1), (8, 8), (17, 35), (100, 61)] {
                let image = photo(width, height, channels);
                let back = decode(&encode(&image, 98, false).unwrap(), None).unwrap();
                assert_eq!((back.image.width, back.image.height), (width, height));
                assert_eq!((back.color, back.complete, back.adobe), (color, true, channels == 4));
                assert!(worst(&image, &back.image) <= 8, "{channels} {width} {height}");
            }
        }
    }

    #[test]
    fn quality_trades_size() {
        let image = photo(200, 150, 3);
        let sizes: Vec<usize> = [95, 75, 30].map(|q| encode(&image, q, true).unwrap().len()).to_vec();
        assert!(sizes[0] > sizes[1] && sizes[1] > sizes[2]);
        assert!(encode(&image, 75, false).unwrap().len() > sizes[1]);
    }

    #[test]
    fn truncated_keeps_the_top() {
        let image = photo(80, 80, 1);
        let file = encode(&image, 90, false).unwrap();
        let part = decode(&file[..file.len() * 2 / 3], None).unwrap();
        assert!(!part.complete);
        let full = decode(&file, None).unwrap().image;
        assert_eq!(part.image.data[..80 * 8], full.data[..80 * 8]);
        assert_eq!(part.image.data[80 * 79..], [128; 80]);
    }

    #[test]
    fn ycck_is_reported_not_converted() {
        let image = photo(16, 16, 4);
        let mut file = encode(&image, 100, false).unwrap();
        let at = file.windows(5).position(|w| w == b"Adobe").unwrap();
        file[at + 11] = 2;
        let raw = decode(&file, None).unwrap();
        assert_eq!(raw.color, Color::Ycck);
        assert!(worst(&image, &raw.image) <= 2);
        let k = raw.image.data[3];
        let cmyk = raw.to_cmyk();
        assert_eq!((cmyk.color, cmyk.image.data[3]), (Color::Cmyk, k));
    }

    /// 按公式算的 26×19 小图，libjpeg 的 `cjpeg -progressive -sample 2x1 -restart 1` 压的。
    const PROGRESSIVE: &str = "\
        ffd8ffe000104a46494600010100000100010000ffdb0043000302020302020303030304030304050805050404050a070706080c0a0c\
        0c0b0a0b0b0d0e12100d0e110e0b0b1016101113141515150c0f171816141812141514ffdb00430103040405040509050509140d0b0d\
        1414141414141414141414141414141414141414141414141414141414141414141414141414141414141414141414141414ffc20011\
        080013001a03012100021101031101ffc400160001010100000000000000000000000000060705ffc400150101010000000000000000\
        0000000000000304ffdd00040002ffda000c0301000210031000000189be61a1b8ba3fffd09dbe6177bf6c7fffd114f98688f6a93fff\
        c4001d100002020203010000000000000000000001030204000513142324ffdd00040004ffda0008010100010502d3572a6d7ae656f8\
        79b1221157ffd05405a86be0215f529ea64b5ec64bffd1d08f640fbda3103c3fffc40016110101010000000000000000000000000000\
        0201ffdd00040002ffda0008010301013f01a53fffd0a53fffd1a6bfffc40017110101010100000000000000000000000000020131ff\
        da0008010201013f0184bfffd084bfffd186f1ffc4002210000103030403010000000000000000000100021103212212133172415281\
        82ffdd00040004ffda0008010100063f02978d023975907812c9197854f6f38f5ba602e6820712bfffd00da593a656c9b5488847771d\
        5c22e6b65aeb85ffd1fca1d82a5f553ea17fffc4001e10000202020301010000000000000000000111003121415171f081f1ffda0008\
        010100013f217ae55423621ceb741409e66a2e7a2b8817e504801054ffd0c3b4c0963ef72dda58766b35b94dab935d771ff4318c833f\
        ffd10be3c2206bf22074f141d1f84fffdd00040002ffda000c0301000200030000001025ffd0e7ffd129ffc400151101010000000000\
        0000000000000000000031ffda0008010301013f1069ffd069ffd169ffc4001811000301010000000000000000000000000001411131\
        ffda0008010201013f108383ffd081b11fffd181b10fffc4001e10010100020203010100000000000000000111002131415191e1a1c1\
        ffdd00040004ffda0008010100013f1064ac142512b3707d6116c972429d211be238dff61dd2ed2c7d60d04f400222e91cffd055e15a\
        9022d8391ef053c4eced623b477de5dfd972f69c39f3940e32d4518b4d3de7ffd1e0ee587177c734eac38bbe4cffd9\
        ";

    fn progressive() -> Vec<u8> {
        (0..PROGRESSIVE.len() / 2).map(|i| u8::from_str_radix(&PROGRESSIVE[2 * i..2 * i + 2], 16).unwrap()).collect()
    }

    #[test]
    fn progressive_matches_libjpeg() {
        let jpeg = decode(&progressive(), None).unwrap();
        assert_eq!((jpeg.image.width, jpeg.image.height, jpeg.color, jpeg.complete), (26, 19, Color::Rgb, true));
        // libjpeg 解出来的像素的 Adler-32。
        let sum = jpeg.image.data.iter().fold((1u32, 0u32), |(a, b), v| {
            let a = (a + u32::from(*v)) % 65521;
            (a, (b + a) % 65521)
        });
        assert_eq!(sum.1 << 16 | sum.0, 1278000264);
    }

    #[test]
    fn bad_input() {
        mutate(&progressive(), 6000, 12, |data| drop(decode(data, None)));
        assert!(decode(b"", None).is_err());
        assert!(decode(&[0xff, 0xd8, 0xff, 0xd9], None).is_err());
        for (channels, subsample) in [(1, false), (3, true), (4, false)] {
            let file = encode(&photo(40, 30, channels), 70, subsample).unwrap();
            mutate(&file, 4000, 11, |data| drop(decode(data, None)));
        }
    }
}
