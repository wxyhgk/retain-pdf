//! CFF（Type 1C、CIDFontType0C、OpenType 里的 `CFF `）。
use crate::encoding::{expert_charset, standard_strings, EXPERT, STANDARD};
use crate::outline::{multiply, Matrix, Outline};
use crate::read::{i16, slice, u16, u8};
use crate::type2::{run, Context, Index, Machine};

pub(crate) const DEFAULT_MATRIX: Matrix = [0.001, 0.0, 0.0, 0.001, 0.0, 0.0];

/// 字典里的一项：操作（两字节的是 `0x0c00 | 第二个字节`）、数值、数值的原始字节。
pub(crate) type Entry<'a> = (u16, Vec<f64>, &'a [u8]);

pub(crate) fn parse_dict(data: &[u8]) -> Vec<Entry<'_>> {
    // 正常的字典几百字节；坏字体能让两百多个字典都指着整个文件
    let data = &data[..data.len().min(1 << 16)];
    let mut out = Vec::new();
    let mut values = Vec::new();
    let (mut at, mut start) = (0, 0);
    while let Some(byte) = u8(data, at) {
        at += 1;
        let value = match byte {
            0..=21 => {
                let end = at - 1;
                let op = if byte == 12 {
                    at += 1;
                    0x0c00 | u16::from(u8(data, at - 1).unwrap_or(0xff))
                } else {
                    u16::from(byte)
                };
                out.push((op, std::mem::take(&mut values), &data[start..end]));
                start = at;
                continue;
            }
            28 => {
                at += 2;
                i16(data, at - 2).map(f64::from)
            }
            29 => {
                at += 4;
                crate::read::u32(data, at - 4).map(|v| f64::from(v as i32))
            }
            30 => Some(real(data, &mut at)),
            32..=246 => Some(f64::from(byte) - 139.0),
            247..=254 => {
                at += 1;
                u8(data, at - 1).map(|low| {
                    let (high, low) = (f64::from(byte), f64::from(low));
                    if byte < 251 { (high - 247.0) * 256.0 + low + 108.0 } else { -(high - 251.0) * 256.0 - low - 108.0 }
                })
            }
            _ => continue,
        };
        let Some(value) = value else { break };
        if values.len() < 513 {
            values.push(value);
        }
    }
    out
}

/// 按半字节存的小数。
fn real(data: &[u8], at: &mut usize) -> f64 {
    let mut text = String::new();
    'all: while let Some(byte) = u8(data, *at) {
        *at += 1;
        for nibble in [byte >> 4, byte & 15] {
            match nibble {
                0..=9 => text.push((b'0' + nibble) as char),
                10 => text.push('.'),
                11 => text.push('E'),
                12 => text.push_str("E-"),
                14 => text.push('-'),
                _ => break 'all,
            }
        }
    }
    text.parse::<f64>().ok().filter(|v| v.is_finite()).unwrap_or(0.0)
}

/// 一个字体字典（CID 字体有好几个，别的只有一个）和它的 Private。
#[derive(Clone, Debug, Default)]
pub(crate) struct FontDict {
    pub matrix: Option<Matrix>,
    pub private: std::ops::Range<usize>,
    pub local: Index,
    pub default_width: f64,
    pub nominal_width: f64,
}

#[derive(Debug)]
pub(crate) struct Cff {
    /// CFF 数据从整份数据的哪里开始。
    base: usize,
    pub programs: Index,
    global: Index,
    strings: Index,
    pub top: std::ops::Range<usize>,
    pub cid: bool,
    pub matrix: Option<Matrix>,
    /// 每个字形的名字编号（SID），CID 字体是 CID。
    pub charset: Vec<u16>,
    /// 码到字形。CID 字体没有。
    pub encoding: Vec<u16>,
    pub dicts: Vec<FontDict>,
    /// 每个字形用第几个字体字典；空的表示都用第一个。
    select: Vec<u8>,
}

fn matrix_of(values: &[f64]) -> Option<Matrix> {
    let m: Matrix = values.try_into().ok()?;
    (m[0] * m[3] - m[1] * m[2] != 0.0).then_some(m)
}

impl Cff {
    pub fn parse(all: &[u8], base: usize) -> Option<Self> {
        // PDF 里的有时前面多出几个字节
        let extra = (0..all.len().saturating_sub(base).min(64)).find(|i| all[base + i] == 1 && u8(all, base + i + 1) < Some(8))?;
        let base = base + extra;
        let data = &all[base..];
        let (_, at) = Index::parse(data, usize::from(u8(data, 2)?))?;
        let (tops, at) = Index::parse(data, at)?;
        let (strings, at) = Index::parse(data, at)?;
        let global = Index::parse(data, at).map_or(Index::default(), |v| v.0);
        let top = tops.get(data, 0)?;
        let start = top.as_ptr() as usize - data.as_ptr() as usize;
        let entries = parse_dict(top);
        let find = |op: u16| entries.iter().find(|e| e.0 == op).map(|e| &e.1[..]);
        let offset = |op: u16| find(op).and_then(|v| v.first()).map(|v| *v as usize);
        // 只认 Type 2 的字形程序
        if offset(0x0c06).unwrap_or(2) != 2 {
            return None;
        }
        let programs = Index::parse(data, offset(17)?)?.0;
        let mut cff = Self {
            base,
            programs,
            global,
            strings,
            top: start..start + top.len(),
            cid: find(0x0c1e).is_some(),
            matrix: find(0x0c07).and_then(matrix_of),
            charset: Vec::new(),
            encoding: Vec::new(),
            dicts: Vec::new(),
            select: Vec::new(),
        };
        cff.charset = cff.read_charset(data, offset(15).unwrap_or(0));
        if cff.cid {
            let dicts = Index::parse(data, offset(0x0c24)?)?.0;
            cff.dicts = (0..dicts.count.min(256)).map(|i| font_dict(data, dicts.get(data, i).unwrap_or(&[]))).collect();
            cff.select = read_select(data, offset(0x0c25).unwrap_or(0), programs.count);
        } else {
            cff.dicts = vec![font_dict(data, top)];
            cff.dicts[0].matrix = None;
            cff.encoding = cff.read_encoding(data, offset(16).unwrap_or(0));
        }
        (!cff.dicts.is_empty()).then_some(cff)
    }

    pub fn data<'a>(&self, all: &'a [u8]) -> &'a [u8] {
        crate::read::from(all, self.base)
    }

    fn read_charset(&self, data: &[u8], at: usize) -> Vec<u16> {
        let count = self.programs.count;
        if self.cid && at <= 2 {
            return (0..count as u32).map(|i| i as u16).collect();
        }
        match at {
            0 => return (0..count.min(229) as u16).collect(),
            1 | 2 => {
                let all = standard_strings();
                let sid = |name: &&str| all.iter().position(|s| s == name).unwrap_or(0) as u16;
                return expert_charset(at).iter().take(count).map(sid).collect();
            }
            _ => {}
        }
        let mut out = vec![0];
        let format = u8(data, at);
        let mut at = at + 1;
        while out.len() < count {
            let Some(first) = u16(data, at) else { break };
            let left = match format {
                Some(1) => u8(data, at + 2).map(u16::from),
                Some(2) => u16(data, at + 2),
                _ => Some(0),
            };
            at += 2 + usize::from(format.unwrap_or(0).min(2));
            let left = usize::from(left.unwrap_or(0)).min(count - out.len() - 1);
            out.extend((0..=left).map(|i| first.wrapping_add(i as u16)));
        }
        out
    }

    fn read_encoding(&self, data: &[u8], at: usize) -> Vec<u16> {
        let mut out = vec![0; 256];
        if at <= 1 {
            let base = if at == 0 { STANDARD } else { EXPERT };
            for (glyph, sid) in self.charset.iter().enumerate().skip(1) {
                let name = standard_strings().get(usize::from(*sid));
                for code in 0..=255u8 {
                    if name.is_some() && base.name(code) == name.copied() {
                        out[usize::from(code)] = glyph as u16;
                    }
                }
            }
            return out;
        }
        let format = u8(data, at).unwrap_or(0);
        let count = usize::from(u8(data, at + 1).unwrap_or(0));
        let mut next = at + 2;
        let mut glyph = 1u16;
        for _ in 0..count {
            let Some(first) = u8(data, next) else { break };
            let left = if format & 127 == 0 { 0 } else { u8(data, next + 1).unwrap_or(0) };
            next += if format & 127 == 0 { 1 } else { 2 };
            for code in usize::from(first)..=usize::from(first) + usize::from(left) {
                if let Some(slot) = out.get_mut(code) {
                    *slot = glyph;
                }
                glyph = glyph.saturating_add(1);
            }
        }
        if format & 128 != 0 {
            for i in 0..usize::from(u8(data, next).unwrap_or(0)) {
                let (Some(code), Some(sid)) = (u8(data, next + 1 + i * 3), u16(data, next + 2 + i * 3)) else { break };
                if let Some(glyph) = self.charset.iter().position(|s| *s == sid) {
                    out[usize::from(code)] = glyph as u16;
                }
            }
        }
        out
    }

    pub fn string(&self, all: &[u8], sid: u16) -> Option<String> {
        let standard = standard_strings();
        match standard.get(usize::from(sid)) {
            Some(name) => Some(name.to_string()),
            None => Some(self.strings.get(self.data(all), usize::from(sid) - standard.len())?.iter().take(255).map(|b| *b as char).collect()),
        }
    }

    pub fn style(&self, all: &[u8]) -> crate::Style {
        let entries = parse_dict(self.data(all).get(self.top.clone()).unwrap_or(&[]));
        let value = |op: u16| entries.iter().find(|entry| entry.0 == op).and_then(|entry| entry.1.first()).copied();
        let text = |op: u16| value(op).and_then(|sid| self.string(all, sid as u16)).unwrap_or_default();
        // 全名去掉家族名，剩下的是样式：`Helvetica Bold` → `Bold`
        let (full, family) = (text(2), text(3));
        let rest = full.strip_prefix(family.as_str()).unwrap_or("").trim_start_matches([' ', '-']);
        crate::Style {
            bold: crate::Style::heavy(&text(4)) || rest.starts_with("Bold") || rest.starts_with("Black"),
            italic: value(0x0c02).unwrap_or(0.0) != 0.0,
            fixed_pitch: value(0x0c01).unwrap_or(0.0) != 0.0,
        }
    }

    pub fn dict_index(&self, glyph: usize) -> usize {
        self.select.get(glyph).map_or(0, |i| usize::from(*i))
    }

    fn dict(&self, glyph: usize) -> Option<&FontDict> {
        self.dicts.get(self.dict_index(glyph))
    }

    /// 字形坐标到「一个字高是 1」的变换。
    pub fn glyph_matrix(&self, glyph: usize) -> Matrix {
        match (self.matrix, self.dict(glyph).and_then(|d| d.matrix)) {
            (Some(top), Some(own)) => multiply(&own, &top),
            (one, other) => one.or(other).unwrap_or(DEFAULT_MATRIX),
        }
    }

    /// 执行一个字形的程序；`flatten` 给了就同时写出摊平的程序（值是要不要留提示）。
    pub fn run<'a>(&'a self, all: &'a [u8], glyph: usize, flatten: Option<bool>, work: &mut usize) -> Option<Machine<'a>> {
        let data = self.data(all);
        let context = Context { data, global: self.global, local: self.dict(glyph)?.local, font: self };
        run(context, self.programs.get(data, glyph)?, flatten, work)
    }

    /// 标准编码的码对应的字形程序。
    pub fn standard_program<'a>(&self, data: &'a [u8], code: u8) -> Option<&'a [u8]> {
        let sid = standard_strings().iter().position(|s| Some(*s) == STANDARD.name(code))?;
        self.programs.get(data, self.charset.iter().position(|s| usize::from(*s) == sid)?)
    }

    pub fn outline(&self, all: &[u8], glyph: usize) -> Option<(Outline, f64)> {
        let machine = self.run(all, glyph, None, &mut 0)?;
        let width = self.width(glyph, machine.width);
        Some((machine.outline(), width))
    }

    pub fn width(&self, glyph: usize, written: Option<f64>) -> f64 {
        self.dict(glyph).map_or(0.0, |d| written.map_or(d.default_width, |w| w + d.nominal_width))
    }

    /// 字体字典、Private 里的项（写子集用）。
    pub fn entries<'a>(&self, all: &'a [u8], range: &std::ops::Range<usize>) -> Vec<Entry<'a>> {
        parse_dict(self.data(all).get(range.clone()).unwrap_or(&[]))
    }
}

fn font_dict(data: &[u8], dict: &[u8]) -> FontDict {
    let entries = parse_dict(dict);
    let mut out = FontDict { matrix: entries.iter().find(|e| e.0 == 0x0c07).and_then(|e| matrix_of(&e.1)), ..FontDict::default() };
    let Some([size, at]) = entries.iter().find(|e| e.0 == 18).and_then(|e| <[f64; 2]>::try_from(&e.1[..]).ok()) else { return out };
    let at = at as usize;
    let end = at.saturating_add(size as usize).min(data.len());
    let Some(private) = data.get(at..end) else { return out };
    out.private = at..end;
    for (op, values, _) in parse_dict(private) {
        let Some(value) = values.first() else { continue };
        match op {
            19 => out.local = Index::parse(data, at.saturating_add(*value as usize)).map_or(Index::default(), |v| v.0),
            20 => out.default_width = *value,
            21 => out.nominal_width = *value,
            _ => {}
        }
    }
    out
}

fn read_select(data: &[u8], at: usize, count: usize) -> Vec<u8> {
    match u8(data, at) {
        Some(0) => slice(data, at + 1, count).unwrap_or(&[]).to_vec(),
        Some(3) => {
            let mut out = Vec::with_capacity(count);
            for i in 0..usize::from(u16(data, at + 1).unwrap_or(0)) {
                let (Some(dict), Some(end)) = (u8(data, at + 5 + i * 3), u16(data, at + 6 + i * 3)) else { break };
                let end = usize::from(end).clamp(out.len(), count);
                out.resize(end, dict);
            }
            out
        }
        _ => Vec::new(),
    }
}
