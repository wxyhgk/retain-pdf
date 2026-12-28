//! 颜色空间 → RGB。没有做 ICC：带配置文件的按通道数当成对应的设备颜色。

use crate::document::Document;
use crate::function::Function;
use crate::object::{Dict, Object};

pub(crate) type Rgb = [u8; 3];

#[derive(Debug, Clone)]
pub(crate) enum Space {
    Gray,
    Rgb,
    Cmyk,
    Lab { white: [f64; 3], range: [f64; 4] },
    Indexed { base: Box<Space>, table: Vec<u8> },
    /// 专色（Separation、DeviceN）：几个通道经函数换到另一个空间。
    Tint { count: usize, base: Box<Space>, function: Function },
    /// 图案；带底色的图案另有自己的空间。
    Pattern(Option<Box<Space>>),
}

const MAX_DEPTH: usize = 8;

/// CMYK 每个通道 5 档的 RGB，C 变得最慢、K 最快；中间的按比例混。
const CMYK: &[u8; 1875] = include_bytes!("cmyk.bin");

fn byte(value: f64) -> u8 {
    (value.clamp(0.0, 1.0) * 255.0 + 0.5) as u8
}

fn cmyk(parts: [f64; 4]) -> Rgb {
    let mut corners = [(0usize, 1.0f64); 16];
    let mut count = 1;
    for part in parts {
        let at = part.clamp(0.0, 1.0) * 4.0;
        let low = (at as usize).min(3);
        let share = at - low as f64;
        for i in 0..count {
            let (index, weight) = corners[i];
            corners[i] = (index * 5 + low, weight * (1.0 - share));
            corners[i + count] = (index * 5 + low + 1, weight * share);
        }
        count *= 2;
    }
    std::array::from_fn(|channel| {
        let sum: f64 = corners.iter().map(|(index, weight)| f64::from(CMYK[index * 3 + channel]) * weight).sum();
        (sum + 0.5) as u8
    })
}

impl Space {
    pub fn load(document: &Document, object: &Object, resources: &Dict) -> Option<Self> {
        Self::load_at(document, object, resources, 0)
    }

    fn load_at(document: &Document, object: &Object, resources: &Dict, depth: usize) -> Option<Self> {
        let object = document.resolve(object);
        if depth > MAX_DEPTH {
            return None;
        }
        if let Some(name) = object.as_name() {
            return match name {
                b"DeviceGray" | b"G" | b"CalGray" => Some(Self::Gray),
                b"DeviceRGB" | b"RGB" | b"CalRGB" => Some(Self::Rgb),
                b"DeviceCMYK" | b"CMYK" => Some(Self::Cmyk),
                b"Pattern" => Some(Self::Pattern(None)),
                name => {
                    let spaces = document.lookup(resources, "ColorSpace").as_dict()?;
                    Self::load_at(document, spaces.get(std::str::from_utf8(name).ok()?)?, resources, depth + 1)
                }
            };
        }
        let items = object.as_array()?;
        let at = |index: usize| items.get(index).map_or(&Object::Null, |item| document.resolve(item));
        let base = |index: usize| Self::load_at(document, items.get(index)?, resources, depth + 1);
        match at(0).as_name()? {
            b"ICCBased" => {
                let dict = at(1).as_dict()?;
                match document.lookup(dict, "N").as_int() {
                    Some(1) => Some(Self::Gray),
                    Some(3) => match dict.get("Alternate").and_then(|other| Self::load_at(document, other, resources, depth + 1)) {
                        Some(lab @ Self::Lab { .. }) => Some(lab),
                        _ => Some(Self::Rgb),
                    },
                    Some(4) => Some(Self::Cmyk),
                    _ => Self::load_at(document, dict.get("Alternate")?, resources, depth + 1),
                }
            }
            b"Lab" => {
                let dict = at(1).as_dict()?;
                let white = document.numbers(document.lookup(dict, "WhitePoint")).unwrap_or([0.9505, 1.0, 1.089]);
                let range = document.numbers(document.lookup(dict, "Range")).unwrap_or([-100.0, 100.0, -100.0, 100.0]);
                Some(Self::Lab { white, range })
            }
            b"Indexed" | b"I" => {
                let table = match at(3) {
                    Object::String(bytes) => bytes.clone(),
                    Object::Stream(stream) => document.decode(stream).ok()?.data,
                    _ => return None,
                };
                Some(Self::Indexed { base: Box::new(base(1)?), table })
            }
            b"Separation" => Some(Self::Tint { count: 1, base: Box::new(base(2)?), function: Function::load(document, at(3))? }),
            b"DeviceN" => {
                let count = at(1).as_array()?.len().clamp(1, 64);
                Some(Self::Tint { count, base: Box::new(base(2)?), function: Function::load(document, at(3))? })
            }
            b"Pattern" => Some(Self::Pattern(base(1).map(Box::new))),
            _ => Self::load_at(document, at(0), resources, depth + 1),
        }
    }

    pub fn count(&self) -> usize {
        match self {
            Self::Gray | Self::Indexed { .. } => 1,
            Self::Rgb | Self::Lab { .. } => 3,
            Self::Cmyk => 4,
            Self::Tint { count, .. } => *count,
            Self::Pattern(base) => base.as_ref().map_or(0, |base| base.count()),
        }
    }

    /// 刚选中这个空间时的颜色。
    pub fn initial(&self) -> Vec<f64> {
        match self {
            Self::Cmyk => vec![0.0, 0.0, 0.0, 1.0],
            Self::Tint { count, .. } => vec![1.0; *count],
            other => vec![0.0; other.count()],
        }
    }

    pub fn rgb(&self, parts: &[f64]) -> Rgb {
        let part = |index: usize| parts.get(index).copied().unwrap_or(0.0);
        match self {
            Self::Gray => [byte(part(0)); 3],
            Self::Rgb => [byte(part(0)), byte(part(1)), byte(part(2))],
            Self::Cmyk => cmyk([part(0), part(1), part(2), part(3)]),
            Self::Lab { white, range } => {
                let middle = (part(0).clamp(0.0, 100.0) + 16.0) / 116.0;
                let decode = |t: f64| if t >= 6.0 / 29.0 { t * t * t } else { 108.0 / 841.0 * (t - 4.0 / 29.0) };
                let x = white[0] * decode(middle + part(1).max(range[0]).min(range[1]) / 500.0);
                let y = white[1] * decode(middle);
                let z = white[2] * decode(middle - part(2).max(range[2]).min(range[3]) / 200.0);
                // 白点统一当成 D65，再到 sRGB
                let (x, y, z) = (x / white[0] * 0.9505, y / white[1], z / white[2] * 1.089);
                let linear = [
                    3.2406 * x - 1.5372 * y - 0.4986 * z,
                    -0.9689 * x + 1.8758 * y + 0.0415 * z,
                    0.0557 * x - 0.204 * y + 1.057 * z,
                ];
                linear.map(|v| byte(if v <= 0.003_130_8 { 12.92 * v } else { 1.055 * v.powf(1.0 / 2.4) - 0.055 }))
            }
            Self::Indexed { base, table } => {
                let count = base.count();
                let start = part(0).max(0.0) as usize * count;
                let entry: Vec<f64> = (start..start + count).map(|at| f64::from(table.get(at).copied().unwrap_or(0))).collect();
                base.rgb(&base.decoded(&entry))
            }
            Self::Tint { base, function, .. } => base.rgb(&function.eval(parts)),
            Self::Pattern(base) => base.as_ref().map_or([0; 3], |base| base.rgb(parts)),
        }
    }

    /// 图片样本（0..=255）换成这个空间里的数。
    pub fn decoded(&self, samples: &[f64]) -> Vec<f64> {
        match self {
            Self::Lab { range, .. } => {
                let spread = |sample: f64, low: f64, high: f64| low + sample / 255.0 * (high - low);
                vec![spread(samples[0], 0.0, 100.0), spread(samples[1], range[0], range[1]), spread(samples[2], range[2], range[3])]
            }
            Self::Indexed { .. } => samples.to_vec(),
            _ => samples.iter().map(|sample| sample / 255.0).collect(),
        }
    }
}
