//! PNG 解码和编码（ISO/IEC 15948）。
use crate::{sample_scale, samples, Error, Image, Result};

const SIGNATURE: &[u8] = b"\x89PNG\r\n\x1a\n";
/// 隔行的 7 遍：起点 x、y，步长 x、y。
const PASSES: [[usize; 4]; 7] =
    [[0, 0, 8, 8], [4, 0, 8, 8], [0, 4, 4, 8], [2, 0, 4, 4], [0, 2, 2, 4], [1, 0, 2, 2], [0, 1, 1, 2]];

/// 解成灰度（1 通道）、RGB（3）或 RGBA（4，带透明的都是它）。16 位取高字节。
/// 像素数据缺一截时，缺的部分是 0；校验和不检查。
pub fn decode(data: &[u8]) -> Result<Image> {
    let mut rest = data.strip_prefix(SIGNATURE).ok_or(Error::Invalid("不是 PNG"))?;
    let (mut header, mut palette, mut transparent, mut packed) = (None, &[][..], &[][..], Vec::new());
    while let Some((head, tail)) = rest.split_at_checked(8) {
        let length = be32(head);
        let body = &tail[..length.min(tail.len())];
        match &head[4..] {
            b"IHDR" => header = Some(body.get(..13).ok_or(Error::Truncated)?),
            b"PLTE" => palette = body,
            b"tRNS" => transparent = body,
            b"IDAT" => packed.extend_from_slice(body),
            b"IEND" => break,
            _ => {}
        }
        rest = tail.get(length.saturating_add(4)..).unwrap_or(&[]);
    }
    let header = header.ok_or(Error::Truncated)?;
    let (width, height, bits, color, interlace) =
        (be32(header), be32(&header[4..]), header[8] as usize, header[9], header[12]);
    let (planes, allowed): (usize, &[usize]) = match color {
        0 => (1, &[1, 2, 4, 8, 16]),
        2 => (3, &[8, 16]),
        3 => (1, &[1, 2, 4, 8]),
        4 => (2, &[8, 16]),
        6 => (4, &[8, 16]),
        _ => return Err(Error::Invalid("PNG 颜色类型")),
    };
    if !allowed.contains(&bits) || header[10] != 0 || header[11] != 0 || interlace > 1 {
        return Err(Error::Invalid("PNG 文件头"));
    }
    let keyed = !transparent.is_empty() && color <= 3;
    let channels = match color {
        0 if !keyed => 1,
        2 | 3 if !keyed => 3,
        _ => 4,
    };
    let mut image = Image::new(width, height, channels)?;
    let (mut raw, _) = retainpdf_flate::inflate(&packed);
    if raw.is_empty() {
        return Err(Error::Truncated);
    }
    let key: Vec<u16> = samples(&transparent[..transparent.len() & !1], 16).collect();
    let scale = sample_scale(bits);
    let bpp = (planes * bits).div_ceil(8);
    let whole = [[0, 0, 1, 1]];
    let mut raw = &mut raw[..];
    for &[x0, y0, dx, dy] in if interlace == 1 { &PASSES[..] } else { &whole[..] } {
        let columns = width.saturating_sub(x0).div_ceil(dx);
        let rows = height.saturating_sub(y0).div_ceil(dy);
        if columns == 0 || rows == 0 {
            continue;
        }
        let stride = (columns * planes * bits).div_ceil(8);
        let size = raw.len().min((stride + 1).saturating_mul(rows));
        let (pass, tail) = raw.split_at_mut(size);
        raw = tail;
        unfilter(pass, stride + 1, bpp);
        for (row, line) in pass.chunks_exact(stride + 1).enumerate() {
            let line = &line[1..];
            let out = &mut image.data[(y0 + row * dy) * width * channels..][..width * channels];
            if dx == 1 && bits == 8 && planes == channels {
                out.copy_from_slice(line);
                continue;
            }
            let mut values = samples(line, bits);
            for out in out[x0 * channels..].chunks_mut(dx * channels).take(columns) {
                let mut v = [0u16; 4];
                v[..planes].iter_mut().for_each(|v| *v = values.next().unwrap_or(0));
                let alpha = if keyed && v[..planes] == key[..planes.min(key.len())] { 0 } else { 255 };
                let pixel = match color {
                    0 => [scale(v[0]), scale(v[0]), scale(v[0]), alpha],
                    3 => {
                        let at = v[0] as usize;
                        let rgb = palette.get(at * 3..at * 3 + 3).unwrap_or(&[0; 3]);
                        [rgb[0], rgb[1], rgb[2], transparent.get(at).copied().unwrap_or(255)]
                    }
                    4 => [scale(v[0]), scale(v[0]), scale(v[0]), scale(v[1])],
                    2 => [scale(v[0]), scale(v[1]), scale(v[2]), alpha],
                    _ => v.map(&scale),
                };
                out[..channels].copy_from_slice(&pixel[..channels]);
            }
        }
    }
    Ok(image)
}

fn be32(data: &[u8]) -> usize {
    u32::from_be_bytes([data[0], data[1], data[2], data[3]]) as usize
}

/// 就地还原每行的过滤；不完整的最后一行也照样还原。
fn unfilter(data: &mut [u8], stride: usize, bpp: usize) {
    let mut previous = vec![0u8; stride - 1];
    for line in data.chunks_mut(stride) {
        let Some((kind, line)) = line.split_first_mut() else { return };
        match kind {
            1 => (bpp..line.len()).for_each(|i| line[i] = line[i].wrapping_add(line[i - bpp])),
            2 => line.iter_mut().zip(&previous).for_each(|(v, up)| *v = v.wrapping_add(*up)),
            3 => {
                for i in 0..line.len() {
                    let left = if i >= bpp { u16::from(line[i - bpp]) } else { 0 };
                    line[i] = line[i].wrapping_add(((left + u16::from(previous[i])) / 2) as u8);
                }
            }
            4 => {
                for i in 0..line.len() {
                    let (left, corner) = if i >= bpp { (line[i - bpp], previous[i - bpp]) } else { (0, 0) };
                    line[i] = line[i].wrapping_add(paeth(left, previous[i], corner));
                }
            }
            _ => {}
        }
        previous[..line.len()].copy_from_slice(line);
    }
}

fn paeth(left: u8, up: u8, corner: u8) -> u8 {
    let (a, b, c) = (i16::from(left), i16::from(up), i16::from(corner));
    let (pa, pb, pc) = ((b - c).abs(), (a - c).abs(), (a + b - 2 * c).abs());
    if pa <= pb && pa <= pc {
        left
    } else if pb <= pc {
        up
    } else {
        corner
    }
}

/// 编码；4 通道当 RGBA。无损地挑最省的写法：不透明就去掉透明通道，灰的写成灰度，颜色少就用调色板，
/// 位数能低就低。
pub fn encode(image: &Image) -> Vec<u8> {
    let Image { width, height, channels, ref data } = *image;
    let pixels = || {
        data.chunks_exact(channels).map(move |p| match *p {
            [v] => [v, v, v, 255],
            [r, g, b] => [r, g, b, 255],
            [r, g, b, a] => [r, g, b, a],
            _ => [0; 4],
        })
    };
    let opaque = pixels().all(|p| p[3] == 255);
    let gray = pixels().all(|p| p[0] == p[1] && p[1] == p[2]);
    // 1、2、4 位灰度能不能装下：值都得是 255/(2^位数-1) 的倍数。
    let gray_bits = [1, 2, 4].into_iter().find(|bits| gray && opaque && pixels().all(|p| p[0] % (255 / ((1 << bits) - 1)) == 0));
    let palette = if gray_bits.is_some() || gray && opaque { None } else { palette(pixels()) };

    let (mut color, mut bits, mut plte, mut trns) = (0, 8, Vec::new(), Vec::new());
    let mut body = Vec::with_capacity(data.len() + height);
    if let Some(colors) = &palette {
        color = 3;
        bits = match colors.len() {
            ..=2 => 1,
            ..=4 => 2,
            ..=16 => 4,
            _ => 8,
        };
        plte = colors.iter().flat_map(|c| [c[0], c[1], c[2]]).collect();
        trns = colors.iter().map(|c| c[3]).take_while(|a| *a < 255).collect();
        let mut last = ([0; 4], usize::MAX);
        body.extend(pixels().map(|p| {
            if last.1 == usize::MAX || last.0 != p {
                last = (p, colors.binary_search_by_key(&palette_key(&p), palette_key).unwrap_or(0));
            }
            last.1 as u8
        }));
    } else if let Some(small) = gray_bits {
        bits = small;
        body.extend(pixels().map(|p| p[0] / (255 / ((1 << small) - 1))));
    } else {
        color = if gray { 0 } else { 2 } + if opaque { 0 } else { 4 };
        for p in pixels() {
            body.extend_from_slice(if gray { &p[..1] } else { &p[..3] });
            if !opaque {
                body.push(p[3]);
            }
        }
    }
    let planes = body.len() / (width * height).max(1);
    let packed = if bits < 8 || color == 3 {
        let mut lines = Vec::with_capacity(body.len() + height);
        for row in body.chunks_exact(width) {
            lines.push(0);
            lines.extend(row.chunks(8 / bits).map(|group| {
                group.iter().enumerate().fold(0, |byte, (i, v)| byte | v << (8 - bits - i * bits))
            }));
        }
        retainpdf_flate::deflate(&lines)
    } else {
        retainpdf_flate::deflate(&filter(&body, width * planes, planes))
    };

    let mut out = SIGNATURE.to_vec();
    let mut header = Vec::with_capacity(13);
    header.extend((width as u32).to_be_bytes());
    header.extend((height as u32).to_be_bytes());
    header.extend([bits as u8, color, 0, 0, 0]);
    chunk(&mut out, b"IHDR", &header);
    if !plte.is_empty() {
        chunk(&mut out, b"PLTE", &plte);
    }
    if !trns.is_empty() {
        chunk(&mut out, b"tRNS", &trns);
    }
    chunk(&mut out, b"IDAT", &packed);
    chunk(&mut out, b"IEND", &[]);
    out
}

/// 半透明的排前面（透明表就短），其余按颜色排，相近颜色的序号也相近。
fn palette_key(p: &[u8; 4]) -> (bool, [u8; 4]) {
    (p[3] == 255, *p)
}

/// 不超过 256 种颜色时给出排好序的调色板。
fn palette(pixels: impl Iterator<Item = [u8; 4]>) -> Option<Vec<[u8; 4]>> {
    let mut colors: Vec<[u8; 4]> = Vec::new();
    let mut last = None;
    for p in pixels {
        if last == Some(p) {
            continue;
        }
        last = Some(p);
        if let Err(at) = colors.binary_search_by_key(&palette_key(&p), palette_key) {
            if colors.len() == 256 {
                return None;
            }
            colors.insert(at, p);
        }
    }
    Some(colors)
}

/// 每行挑一种过滤：残差绝对值之和最小的那种。
fn filter(data: &[u8], stride: usize, bpp: usize) -> Vec<u8> {
    let mut out = Vec::with_capacity(data.len() + data.len() / stride.max(1));
    let blank = vec![0u8; stride];
    let mut tries: [Vec<u8>; 5] = std::array::from_fn(|_| vec![0; stride]);
    let mut up = &blank[..];
    for line in data.chunks_exact(stride) {
        for i in 0..stride {
            let (left, corner) = if i >= bpp { (line[i - bpp], up[i - bpp]) } else { (0, 0) };
            let average = ((u16::from(left) + u16::from(up[i])) / 2) as u8;
            tries[0][i] = line[i];
            tries[1][i] = line[i].wrapping_sub(left);
            tries[2][i] = line[i].wrapping_sub(up[i]);
            tries[3][i] = line[i].wrapping_sub(average);
            tries[4][i] = line[i].wrapping_sub(paeth(left, up[i], corner));
        }
        let cost = |line: &Vec<u8>| line.iter().map(|v| u64::from((*v as i8).unsigned_abs())).sum::<u64>();
        let best = (0..5).min_by_key(|k| cost(&tries[*k])).unwrap_or(0);
        out.push(best as u8);
        out.extend_from_slice(&tries[best]);
        up = line;
    }
    out
}

fn chunk(out: &mut Vec<u8>, name: &[u8; 4], body: &[u8]) {
    out.extend((body.len() as u32).to_be_bytes());
    let start = out.len();
    out.extend_from_slice(name);
    out.extend_from_slice(body);
    let table: [u32; 256] =
        std::array::from_fn(|i| (0..8).fold(i as u32, |c, _| if c & 1 == 1 { 0xEDB8_8320 ^ c >> 1 } else { c >> 1 }));
    let crc = out[start..].iter().fold(!0u32, |c, b| table[(c as u8 ^ b) as usize] ^ c >> 8);
    out.extend((!crc).to_be_bytes());
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::testing::{mutate, photo, Random};

    fn raw_png(width: u32, height: u32, bits: u8, color: u8, interlace: u8, extra: &[(&[u8; 4], &[u8])], rows: &[u8]) -> Vec<u8> {
        let mut out = SIGNATURE.to_vec();
        let mut header = [width.to_be_bytes(), height.to_be_bytes()].concat();
        header.extend([bits, color, 0, 0, interlace]);
        chunk(&mut out, b"IHDR", &header);
        extra.iter().for_each(|(name, body)| chunk(&mut out, name, body));
        chunk(&mut out, b"IDAT", &retainpdf_flate::deflate(rows));
        chunk(&mut out, b"IEND", &[]);
        out
    }

    #[test]
    fn round_trips_and_shrinks() {
        let mut random = Random(7);
        for channels in [1, 3, 4] {
            for (width, height) in [(7, 3), (33, 20), (64, 64)] {
                let image = photo(width, height, channels);
                assert_eq!(decode(&encode(&image)).unwrap(), image);
            }
        }
        // 随机的少颜色图：RGB 走调色板，灰度走低位数。
        for colors in [2, 4, 16, 200] {
            let table: Vec<[u8; 3]> = (0..colors).map(|_| std::array::from_fn(|_| random.next() as u8)).collect();
            let data = (0..40 * 30).flat_map(|_| table[random.below(colors)]).collect();
            let image = Image { width: 40, height: 30, channels: 3, data };
            let file = encode(&image);
            assert_eq!(file[25], 3);
            assert_eq!(decode(&file).unwrap(), image);
        }
        let image = Image { width: 9, height: 2, channels: 1, data: (0..18).map(|i| i % 4 * 85).collect() };
        let file = encode(&image);
        assert_eq!((file[24], file[25]), (2, 0));
        assert_eq!(decode(&file).unwrap(), image);
    }

    #[test]
    fn drops_redundant_channels() {
        let gray = photo(50, 40, 1);
        let rgba = Image { channels: 4, data: gray.data.iter().flat_map(|v| [*v, *v, *v, 255]).collect(), ..gray };
        let file = encode(&rgba);
        assert_eq!(file[25], 0);
        assert_eq!(decode(&file).unwrap(), gray);
    }

    #[test]
    fn transparency() {
        let key = raw_png(2, 1, 8, 0, 0, &[(b"tRNS", &[0, 5])], &[0, 5, 6]);
        assert_eq!(decode(&key).unwrap().data, [5, 5, 5, 0, 6, 6, 6, 255]);
        let palette = raw_png(3, 1, 2, 3, 0, &[(b"PLTE", &[1, 2, 3, 4, 5, 6]), (b"tRNS", &[9])], &[0, 0b0001_1100]);
        assert_eq!(decode(&palette).unwrap().data, [1, 2, 3, 9, 4, 5, 6, 255, 0, 0, 0, 255]);
        let wide = raw_png(1, 1, 16, 2, 0, &[], &[0, 1, 200, 2, 200, 3, 200]);
        assert_eq!(decode(&wide).unwrap().data, [1, 2, 3]);
    }

    #[test]
    fn interlaced() {
        // 5×5，每遍各自一段；值就是像素序号。
        let mut rows = Vec::new();
        for [x0, y0, dx, dy] in PASSES {
            for y in (y0..5).step_by(dy).filter(|_| x0 < 5) {
                rows.push(0);
                rows.extend((x0..5).step_by(dx).map(|x| (y * 5 + x) as u8));
            }
        }
        let image = decode(&raw_png(5, 5, 8, 0, 1, &[], &rows)).unwrap();
        assert_eq!(image.data, (0..25).collect::<Vec<u8>>());
    }

    #[test]
    fn bad_input() {
        assert_eq!(decode(b"abc"), Err(Error::Invalid("不是 PNG")));
        assert_eq!(decode(&raw_png(1 << 30, 1 << 30, 8, 6, 0, &[], &[0])), Err(Error::TooLarge));
        for (channels, seed) in [(1, 1), (3, 2), (4, 3)] {
            mutate(&encode(&photo(30, 20, channels)), 4000, seed, |data| drop(decode(data)));
        }
        let mut random = Random(5);
        let rows: Vec<u8> = (0..400).map(|_| random.below(5) as u8).collect();
        for (bits, color) in [(1, 0), (4, 3), (16, 4), (16, 6)] {
            mutate(&raw_png(9, 9, bits, color, 1, &[(b"PLTE", &[1; 30])], &rows), 3000, 9, |data| drop(decode(data)));
        }
    }
}
