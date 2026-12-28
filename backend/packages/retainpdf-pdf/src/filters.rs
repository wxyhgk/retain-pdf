//! 流过滤器：把 `/Filter` 链解开。图片专用的（DCT、JPX、JBIG2、CCITT）这里不解，停在它前面。

use crate::object::{Dict, Object, Stream};
use crate::{Error, Result};

const MAX_OUTPUT: usize = 1 << 30;

/// 解码的结果：数据，加上还没解的过滤器（图片编码），空的就是全解开了。
pub struct Decoded {
    pub data: Vec<u8>,
    pub remaining: Vec<Vec<u8>>,
}

fn list(value: Option<&Object>) -> Vec<Object> {
    match value {
        Some(Object::Array(items)) => items.clone(),
        Some(Object::Null) | None => Vec::new(),
        Some(other) => vec![other.clone()],
    }
}

/// `lookup` 用来取间接写的过滤器名和参数。
pub(crate) fn decode(stream: &Stream, lookup: &dyn Fn(&Object) -> Object) -> Result<Decoded> {
    let resolved = |long: &str, short: &str| -> Vec<Object> {
        let value = stream.dict.get(long).or_else(|| stream.dict.get(short)).map(lookup);
        list(value.as_ref()).iter().map(lookup).collect()
    };
    let filters = resolved("Filter", "F");
    let parameters = resolved("DecodeParms", "DP");
    let mut data = stream.data.to_vec();
    for (i, filter) in filters.iter().enumerate() {
        let name = filter.as_name().unwrap_or_default();
        let parameters = parameters.get(i).and_then(Object::as_dict);
        data = match name {
            b"FlateDecode" | b"Fl" => {
                let (out, complete) = retainpdf_flate::inflate(&data);
                if out.is_empty() && !complete && !data.is_empty() {
                    return Err(Error::new("broken Flate stream"));
                }
                unpredict(out, parameters, lookup)
            }
            b"LZWDecode" | b"LZW" => {
                let early = number(parameters, "EarlyChange", 1, lookup) != 0;
                unpredict(lzw(&data, early), parameters, lookup)
            }
            b"ASCIIHexDecode" | b"AHx" => ascii_hex(&data),
            b"ASCII85Decode" | b"A85" => ascii85(&data),
            b"RunLengthDecode" | b"RL" => run_length(&data),
            b"Crypt" => data,
            _ => {
                let remaining = filters[i..].iter().map(|f| f.as_name().unwrap_or_default().to_vec()).collect();
                return Ok(Decoded { data, remaining });
            }
        };
    }
    Ok(Decoded { data, remaining: Vec::new() })
}

fn number(parameters: Option<&Dict>, key: &str, default: usize, lookup: &dyn Fn(&Object) -> Object) -> usize {
    parameters
        .and_then(|p| p.get(key))
        .and_then(|value| lookup(value).as_int())
        .and_then(|value| usize::try_from(value).ok())
        .unwrap_or(default)
}

/// 还原预测器（PNG 的五种、TIFF 的横向差分）。
fn unpredict(mut data: Vec<u8>, parameters: Option<&Dict>, lookup: &dyn Fn(&Object) -> Object) -> Vec<u8> {
    let predictor = number(parameters, "Predictor", 1, lookup);
    if predictor < 2 {
        return data;
    }
    let colors = number(parameters, "Colors", 1, lookup).clamp(1, 64);
    let bits = number(parameters, "BitsPerComponent", 8, lookup).clamp(1, 16);
    let columns = number(parameters, "Columns", 1, lookup).clamp(1, 1 << 24);
    let pixel = (colors * bits).div_ceil(8);
    let row = (colors * bits * columns).div_ceil(8);
    if predictor == 2 {
        if bits == 8 {
            for line in data.chunks_mut(row) {
                (pixel..line.len()).for_each(|i| line[i] = line[i].wrapping_add(line[i - pixel]));
            }
        }
        return data;
    }
    let mut out: Vec<u8> = Vec::with_capacity(data.len());
    for line in data.chunks(row + 1) {
        let start = out.len();
        for (i, &byte) in line[1..].iter().enumerate() {
            let left = if i >= pixel { out[start + i - pixel] } else { 0 };
            let up = if start >= row { out[start + i - row] } else { 0 };
            let corner = if i >= pixel && start >= row { out[start + i - row - pixel] } else { 0 };
            out.push(byte.wrapping_add(match line[0] {
                1 => left,
                2 => up,
                3 => ((u16::from(left) + u16::from(up)) / 2) as u8,
                4 => {
                    let guess = i16::from(left) + i16::from(up) - i16::from(corner);
                    let away = |v: u8| (guess - i16::from(v)).abs();
                    if away(left) <= away(up) && away(left) <= away(corner) {
                        left
                    } else if away(up) <= away(corner) {
                        up
                    } else {
                        corner
                    }
                }
                _ => 0,
            }));
        }
    }
    data.clear();
    out
}

fn lzw(data: &[u8], early: bool) -> Vec<u8> {
    let mut out: Vec<u8> = Vec::new();
    // 每个码在输出里出现过的位置和长度；256 以下是单字节，256 清表，257 结束
    let mut table: Vec<(usize, usize)> = Vec::new();
    let (mut bits, mut count, mut width) = (0u32, 0, 9);
    let mut previous: Option<(usize, usize)> = None;
    for &byte in data {
        bits = bits << 8 | u32::from(byte);
        count += 8;
        if count < width {
            continue;
        }
        count -= width;
        let code = (bits >> count & ((1 << width) - 1)) as usize;
        match code {
            256 => {
                table.clear();
                width = 9;
                previous = None;
                continue;
            }
            257 => break,
            _ => {}
        }
        let start = out.len();
        match (code, previous) {
            (0..=255, _) => out.push(code as u8),
            (_, Some((from, length))) if code == 258 + table.len() => {
                // 正要加进表的那个：上一段再接它自己的第一个字节
                out.extend_from_within(from..from + length);
                out.push(out[start]);
            }
            _ => match table.get(code - 258) {
                Some(&(from, length)) => out.extend_from_within(from..from + length),
                None => break,
            },
        }
        if let Some((from, length)) = previous {
            if table.len() < 4096 - 258 {
                table.push((from, length + 1));
            }
        }
        previous = Some((start, out.len() - start));
        let next = 258 + table.len() + usize::from(early);
        width = if next >= 2048 { 12 } else if next >= 1024 { 11 } else if next >= 512 { 10 } else { 9 };
        if out.len() > MAX_OUTPUT {
            break;
        }
    }
    out
}

fn ascii_hex(data: &[u8]) -> Vec<u8> {
    let digits: Vec<u8> =
        data.iter().take_while(|b| **b != b'>').filter_map(|b| (*b as char).to_digit(16)).map(|v| v as u8).collect();
    digits.chunks(2).map(|pair| pair[0] << 4 | pair.get(1).copied().unwrap_or(0)).collect()
}

fn ascii85(data: &[u8]) -> Vec<u8> {
    let mut out = Vec::new();
    let mut group: Vec<u32> = Vec::with_capacity(5);
    let mut flush = |group: &mut Vec<u32>| {
        let used = group.len();
        if used > 1 {
            group.resize(5, 84);
            let value = group.iter().fold(0u32, |v, digit| v.wrapping_mul(85).wrapping_add(*digit));
            out.extend_from_slice(&value.to_be_bytes()[..used - 1]);
        }
        group.clear();
    };
    for &byte in data {
        match byte {
            b'z' if group.is_empty() => {
                group.extend([0; 5]);
                flush(&mut group);
            }
            b'!'..=b'u' => {
                group.push(u32::from(byte - b'!'));
                if group.len() == 5 {
                    flush(&mut group);
                }
            }
            b'~' => break,
            _ => {}
        }
    }
    flush(&mut group);
    out
}

fn run_length(data: &[u8]) -> Vec<u8> {
    let (mut out, mut at) = (Vec::new(), 0);
    while let Some(&length) = data.get(at) {
        at += 1;
        let length = usize::from(length);
        match length {
            0..=127 => {
                let end = (at + length + 1).min(data.len());
                out.extend_from_slice(&data[at..end]);
                at = end;
            }
            128 => break,
            _ => {
                let Some(&byte) = data.get(at) else { break };
                out.extend(std::iter::repeat_n(byte, 257 - length));
                at += 1;
            }
        }
    }
    out
}

#[cfg(test)]
mod tests {
    use super::*;

    fn run(filter: &str, data: &[u8], parameters: Dict) -> Vec<u8> {
        let dict = Dict::new().with("Filter", Object::name(filter)).with("DecodeParms", Object::Dict(parameters));
        decode(&Stream { dict, data: data.to_vec().into() }, &Object::clone).unwrap().data
    }

    #[test]
    fn text_filters() {
        assert_eq!(run("ASCIIHexDecode", b"48 65 6C6c 7>", Dict::new()), b"Hellp");
        assert_eq!(run("ASCII85Decode", b"87cUR\nD]i,\"Ebo80~>", Dict::new()), b"Hello World!");
        assert_eq!(run("ASCII85Decode", b"z87cUR~>", Dict::new()), b"\0\0\0\0Hell");
        assert_eq!(run("RunLengthDecode", &[2, b'a', b'b', b'c', 254, b'x', 128, 9], Dict::new()), b"abcxxx");
    }

    #[test]
    fn lzw_example_from_the_specification() {
        let packed = [0x80, 0x0B, 0x60, 0x50, 0x22, 0x0C, 0x0C, 0x85, 0x01];
        assert_eq!(run("LZWDecode", &packed, Dict::new()), [45, 45, 45, 45, 45, 65, 45, 45, 45, 66]);
    }

    #[test]
    fn png_predictors() {
        let rows = [&[0u8, 1, 2, 3][..], &[1, 1, 1, 1], &[2, 1, 1, 1], &[3, 1, 1, 1], &[4, 1, 1, 1]].concat();
        let parameters = Dict::new().with("Predictor", Object::Int(15)).with("Columns", Object::Int(3));
        let out = run("FlateDecode", &retainpdf_flate::deflate(&rows), parameters);
        assert_eq!(out, [1, 2, 3, 1, 2, 3, 2, 3, 4, 2, 3, 4, 3, 4, 5]);
    }

    #[test]
    fn image_filters_are_left_for_the_image_decoder() {
        let filters = Object::Array(vec![Object::name("ASCIIHexDecode"), Object::name("DCTDecode")]);
        let stream = Stream { dict: Dict::new().with("Filter", filters), data: b"FFD8>".to_vec().into() };
        let decoded = decode(&stream, &Object::clone).unwrap();
        assert_eq!((decoded.data, decoded.remaining), (vec![0xFF, 0xD8], vec![b"DCTDecode".to_vec()]));
    }
}
