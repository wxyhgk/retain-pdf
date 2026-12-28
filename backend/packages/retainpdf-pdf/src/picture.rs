//! 图片对象 → 像素：解码、按颜色空间换成 RGB、读出透明度。

use retainpdf_image::{fax, jbig2, jpeg, jpx, Image};

use crate::color::Space;
use crate::document::Document;
use crate::object::{Dict, Object, Stream};

/// 一边最多这么多像素。
const MAX_SIDE: i64 = 1 << 20;

pub(crate) struct Picture {
    /// RGB；只是一块印版（`ImageMask`）时没有。
    pub color: Option<Image>,
    /// 不透明度，尺寸可以和 `color` 不一样。
    pub alpha: Option<Image>,
    /// `Interpolate`：放大时要平滑。
    pub smooth: bool,
}

/// 解出来的样本：每通道 8 位的图，或者还是原来位数的整行。
struct Samples {
    image: Image,
    /// 文件自己说的颜色空间（JPEG 2000、JPEG）。
    space: Space,
    /// 索引色、专色要用原值，不能放大到 255：原来是几位。
    bits: u32,
}

/// 内联图片用缩写的键。
fn entry<'a>(document: &'a Document, dict: &'a Dict, long: &str, short: &str) -> &'a Object {
    match document.lookup(dict, long) {
        Object::Null => document.lookup(dict, short),
        found => found,
    }
}

fn samples(document: &Document, stream: &Stream, channels: Option<usize>, bits: usize) -> Option<Samples> {
    let dict = &stream.dict;
    let size = |long, short| usize::try_from(entry(document, dict, long, short).as_int().filter(|side| (1..=MAX_SIDE).contains(side))?).ok();
    let decoded = document.decode(stream).ok()?;
    let Some(filter) = decoded.remaining.first() else {
        let (width, height) = (size("Width", "W")?, size("Height", "H")?);
        let image = Image::from_samples(width, height, channels?, bits, &decoded.data).ok()?;
        return Some(Samples { image, space: Space::Gray, bits: bits as u32 });
    };
    let parameters = match entry(document, dict, "DecodeParms", "DP") {
        Object::Array(items) => items.last().and_then(|item| document.resolve(item).as_dict()),
        other => other.as_dict(),
    };
    let parameter = |key| parameters.map_or(&Object::Null, |parameters| document.lookup(parameters, key));
    let flag = |key| matches!(parameter(key), Object::Bool(true));
    match filter.as_slice() {
        b"DCTDecode" | b"DCT" => {
            let transform = parameter("ColorTransform").as_int().map(|value| value != 0);
            let picture = jpeg::decode(&decoded.data, transform).ok()?.to_cmyk();
            let space = by_channels(picture.image.channels);
            Some(Samples { image: picture.image, space, bits: 8 })
        }
        b"JPXDecode" => {
            let mut image = jpx::decode(&decoded.data).ok()?.image;
            if image.channels == 2 || image.channels == 4 && channels != Some(4) {
                // 多出来的一个通道是不透明度，这里不用
                let keep = image.channels - 1;
                image.data = image.data.chunks_exact(image.channels).flat_map(|pixel| &pixel[..keep]).copied().collect();
                image.channels = keep;
            }
            let space = by_channels(image.channels);
            Some(Samples { image, space, bits: 8 })
        }
        b"JBIG2Decode" => {
            let globals = parameter("JBIG2Globals").as_stream().and_then(|stream| document.decode(stream).ok());
            let bitmap = jbig2::decode(&decoded.data, &globals.map(|globals| globals.data).unwrap_or_default()).ok()?.0;
            Some(Samples { image: bitmap.to_image().ok()?, space: Space::Gray, bits: 1 })
        }
        b"CCITTFaxDecode" | b"CCF" => {
            let count = |key, default| parameter(key).as_int().and_then(|count| usize::try_from(count).ok()).unwrap_or(default);
            let columns = count("Columns", 1728).min(MAX_SIDE as usize);
            let rows = match count("Rows", 0) {
                0 => size("Height", "H").unwrap_or(0),
                rows => rows.min(MAX_SIDE as usize),
            };
            let k = parameter("K").as_int().unwrap_or(0).signum() as i32;
            let settings = fax::Params { k, columns, rows, black_is_1: flag("BlackIs1"), byte_align: flag("EncodedByteAlign") };
            let bitmap = fax::decode(&decoded.data, &settings).ok()?.0;
            Some(Samples { image: bitmap.to_image().ok()?, space: Space::Gray, bits: 1 })
        }
        _ => None,
    }
}

fn by_channels(channels: usize) -> Space {
    match channels {
        1 => Space::Gray,
        4 => Space::Cmyk,
        _ => Space::Rgb,
    }
}

/// `Decode` 数组，折成 0..=255 里每个样本的起止。
fn decode_array(document: &Document, dict: &Dict) -> Option<Vec<f64>> {
    let items = entry(document, dict, "Decode", "D").as_array()?;
    Some(items.iter().map(|item| document.resolve(item).as_f64().unwrap_or(0.0)).collect())
}

impl Picture {
    pub fn load(document: &Document, stream: &Stream, resources: &Dict) -> Option<Self> {
        let dict = &stream.dict;
        let bits = entry(document, dict, "BitsPerComponent", "BPC").as_int().unwrap_or(8).clamp(1, 16) as usize;
        let smooth = matches!(entry(document, dict, "Interpolate", "I"), Object::Bool(true));
        if matches!(entry(document, dict, "ImageMask", "IM"), Object::Bool(true)) {
            return Some(Self { color: None, alpha: Some(stencil(document, stream)?), smooth });
        }
        let named = entry(document, dict, "ColorSpace", "CS");
        let space = if named.is_null() { None } else { Space::load(document, named, resources) };
        let found = samples(document, stream, space.as_ref().map(Space::count), bits)?;
        let space = space.filter(|space| space.count() == found.image.channels).unwrap_or(found.space.clone());
        let decode = decode_array(document, dict).filter(|decode| decode.len() >= 2 * space.count());
        let mut alpha = None;
        match (document.lookup(dict, "SMask"), document.lookup(dict, "Mask")) {
            (Object::Stream(mask), _) => alpha = soft_mask(document, mask),
            (_, Object::Stream(mask)) => alpha = stencil(document, mask),
            (_, Object::Array(ranges)) => alpha = color_key(document, &found, ranges),
            _ => {}
        }
        Some(Self { color: Some(to_rgb(found, &space, decode.as_deref())?), alpha, smooth })
    }
}

/// 灰度图当不透明度。
fn soft_mask(document: &Document, stream: &Stream) -> Option<Image> {
    let bits = document.lookup(&stream.dict, "BitsPerComponent").as_int().unwrap_or(8).clamp(1, 16) as usize;
    let mut image = samples(document, stream, Some(1), bits)?.image;
    if image.channels != 1 {
        return None;
    }
    if let Some([low, high, ..]) = decode_array(document, &stream.dict).as_deref() {
        if (*low, *high) != (0.0, 1.0) {
            let table: Vec<u8> = (0..256).map(|v| ((low + f64::from(v) / 255.0 * (high - low)).clamp(0.0, 1.0) * 255.0 + 0.5) as u8).collect();
            image.data.iter_mut().for_each(|value| *value = table[usize::from(*value)]);
        }
    }
    Some(image)
}

/// 1 位的印版。样本 0 的地方上色（`Decode [1 0]` 反过来）。当遮罩用时同理：0 是露出来的。
fn stencil(document: &Document, stream: &Stream) -> Option<Image> {
    let mut image = samples(document, stream, Some(1), 1)?.image;
    let reversed = decode_array(document, &stream.dict).is_some_and(|decode| decode.first() == Some(&1.0));
    if !reversed {
        image.data.iter_mut().for_each(|value| *value = 255 - *value);
    }
    (image.channels == 1).then_some(image)
}

/// 样本落在这些范围里的像素是透明的。
fn color_key(document: &Document, found: &Samples, ranges: &[Object]) -> Option<Image> {
    let largest = ((1u32 << found.bits.min(8)) - 1) as f64;
    let limit = |object: &Object| document.resolve(object).as_f64().unwrap_or(0.0) / largest * 255.0;
    let ranges: Vec<(f64, f64)> = ranges.chunks_exact(2).map(|pair| (limit(&pair[0]) - 0.5, limit(&pair[1]) + 0.5)).collect();
    let image = &found.image;
    if ranges.len() < image.channels {
        return None;
    }
    let hit = |pixel: &[u8]| pixel.iter().zip(&ranges).all(|(value, (low, high))| (*low..=*high).contains(&f64::from(*value)));
    let data = image.data.chunks_exact(image.channels).map(|pixel| if hit(pixel) { 0 } else { 255 }).collect();
    Some(Image { width: image.width, height: image.height, channels: 1, data })
}

fn to_rgb(found: Samples, space: &Space, decode: Option<&[f64]>) -> Option<Image> {
    let Samples { image, bits, .. } = found;
    let count = image.channels;
    let indexed = matches!(space, Space::Indexed { .. });
    // 每个通道 0..=255 → 空间里的数
    let largest = ((1u32 << bits.min(8)) - 1) as f64;
    let value = |channel: usize, sample: u8| -> f64 {
        let part = f64::from(sample) / 255.0;
        match decode {
            Some(decode) => decode[2 * channel] + part * (decode[2 * channel + 1] - decode[2 * channel]),
            None if indexed => (part * largest).round(),
            None => part,
        }
    };
    let convert = |pixel: &[u8]| -> [u8; 3] {
        if decode.is_none() && matches!(space, Space::Lab { .. }) {
            let samples: Vec<f64> = pixel.iter().map(|sample| f64::from(*sample)).collect();
            return space.rgb(&space.decoded(&samples));
        }
        let parts: Vec<f64> = pixel.iter().enumerate().map(|(channel, sample)| value(channel, *sample)).collect();
        space.rgb(&parts)
    };
    let mut out = Image::new(image.width, image.height, 3).ok()?;
    if count == 3 && matches!(space, Space::Rgb) && decode.is_none() {
        return Some(image);
    }
    if count == 1 {
        let table: Vec<[u8; 3]> = (0..=255).map(|sample| convert(&[sample])).collect();
        for (out, sample) in out.data.chunks_exact_mut(3).zip(&image.data) {
            out.copy_from_slice(&table[usize::from(*sample)]);
        }
        return Some(out);
    }
    // 相邻像素常常一样；另外记一张小表
    let mut cache: Vec<Option<(Vec<u8>, [u8; 3])>> = vec![None; 4096];
    for (out, pixel) in out.data.chunks_exact_mut(3).zip(image.data.chunks_exact(count)) {
        let hash = pixel.iter().fold(0usize, |hash, sample| hash.wrapping_mul(31).wrapping_add(usize::from(*sample))) % cache.len();
        let color = match &cache[hash] {
            Some((key, color)) if key == pixel => *color,
            _ => {
                let color = convert(pixel);
                cache[hash] = Some((pixel.to_vec(), color));
                color
            }
        };
        out.copy_from_slice(&color);
    }
    Some(out)
}
