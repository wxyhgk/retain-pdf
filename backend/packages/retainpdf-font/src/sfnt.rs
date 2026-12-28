//! sfnt 容器（TrueType、OpenType、TTC）和各张小表。读得宽：表目录写错、表被截断都尽量用能用的部分。
use crate::read::{i16, slice, u16, u32, u8};
use std::ops::Range;

pub type Tag = [u8; 4];

/// 全字体共用的尺寸，单位是字体单位。
#[derive(Clone, Debug, Default, PartialEq)]
pub struct Metrics {
    pub units_per_em: u16,
    pub ascent: i16,
    pub descent: i16,
    pub line_gap: i16,
    /// `head` 里写的外框：左、下、右、上。
    pub bbox: [i16; 4],
    pub weight: u16,
    pub cap_height: Option<i16>,
    pub x_height: Option<i16>,
    pub italic_angle: f64,
    pub fixed_pitch: bool,
}

/// 表目录和常用的几个数。表都用在整份数据里的范围来记，不借用数据。
#[derive(Debug)]
pub(crate) struct Sfnt {
    pub tables: Vec<(Tag, Range<usize>)>,
    pub glyph_count: usize,
    pub long_loca: bool,
}

/// TTC 里有几个字体；不是 TTC 就是 1。
pub fn face_count(data: &[u8]) -> u32 {
    match data.get(..4) {
        Some(b"ttcf") => u32(data, 8).unwrap_or(0).min(data.len() as u32 / 4),
        _ => 1,
    }
}

impl Sfnt {
    pub fn parse(data: &[u8], face: u32) -> Option<Self> {
        let start = match data.get(..4)? {
            b"ttcf" => u32(data, (face as usize).checked_mul(4)?.checked_add(12)?)? as usize,
            _ => 0,
        };
        if !matches!(slice(data, start, 4)?, b"\0\x01\0\0" | b"OTTO" | b"true" | b"typ1" | b"\0\x02\0\0") {
            return None;
        }
        let mut tables: Vec<(Tag, Range<usize>)> = Vec::new();
        for i in 0..usize::from(u16(data, start + 4)?).min(512) {
            let Some(record) = slice(data, start + 12 + i * 16, 16) else { break };
            let tag = [record[0], record[1], record[2], record[3]];
            let (at, length) = (u32(record, 8)? as usize, u32(record, 12)? as usize);
            if at < data.len() && length > 0 && !tables.iter().any(|t| t.0 == tag) {
                tables.push((tag, at..at.saturating_add(length).min(data.len())));
            }
        }
        if tables.is_empty() {
            return None;
        }
        let mut sfnt = Self { tables, glyph_count: 0, long_loca: false };
        let loca = sfnt.table(data, b"loca").len();
        let count = u16(sfnt.table(data, b"maxp"), 4).map(usize::from);
        sfnt.long_loca = i16(sfnt.table(data, b"head"), 50).unwrap_or(0) != 0;
        // 写着长格式、长度却只够短格式的，按短格式读
        if let Some(count) = count {
            sfnt.long_loca &= !(loca < (count + 1) * 4 && loca == (count + 1) * 2);
        }
        let entries = (loca / if sfnt.long_loca { 4 } else { 2 }).saturating_sub(1);
        sfnt.glyph_count = count.unwrap_or(entries).min(0xffff);
        Some(sfnt)
    }

    /// 没有这张表就是空的。
    pub fn table<'a>(&self, data: &'a [u8], tag: &Tag) -> &'a [u8] {
        self.tables.iter().find(|t| t.0 == *tag).and_then(|t| data.get(t.1.clone())).unwrap_or(&[])
    }

    /// 先看 `OS/2` 的 fsSelection，没有这张表才看 `head` 的 macStyle。
    pub fn style(&self, data: &[u8]) -> crate::Style {
        let fixed_pitch = u32(self.table(data, b"post"), 12).unwrap_or(0) != 0;
        match u16(self.table(data, b"OS/2"), 62) {
            Some(flags) => crate::Style { bold: flags & 32 != 0, italic: flags & (1 | 1 << 9) != 0, fixed_pitch },
            None => {
                let flags = u16(self.table(data, b"head"), 44).unwrap_or(0);
                crate::Style { bold: flags & 1 != 0, italic: flags & 2 != 0, fixed_pitch }
            }
        }
    }

    pub fn metrics(&self, data: &[u8]) -> Metrics {
        let [head, hhea, os2, post] = [b"head", b"hhea", b"OS/2", b"post"].map(|tag| self.table(data, tag));
        let modern = u16(os2, 0).unwrap_or(0) >= 2;
        Metrics {
            units_per_em: units_per_em(head),
            ascent: i16(hhea, 4).or(i16(os2, 68)).unwrap_or(0),
            descent: i16(hhea, 6).or(i16(os2, 70)).unwrap_or(0),
            line_gap: i16(hhea, 8).or(i16(os2, 72)).unwrap_or(0),
            bbox: std::array::from_fn(|i| i16(head, 36 + i * 2).unwrap_or(0)),
            weight: u16(os2, 4).unwrap_or(400),
            cap_height: i16(os2, 88).filter(|_| modern),
            x_height: i16(os2, 86).filter(|_| modern),
            italic_angle: u32(post, 4).map_or(0.0, |v| f64::from(v as i32) / 65536.0),
            fixed_pitch: u32(post, 12).unwrap_or(0) != 0,
        }
    }
}

pub(crate) fn units_per_em(head: &[u8]) -> u16 {
    u16(head, 18).filter(|v| *v > 0).unwrap_or(1000)
}

/// `hmtx` / `vmtx` 里一个字形的（步进，起始边距）。`header` 是 `hhea` / `vhea`。
pub(crate) fn side_metrics(header: &[u8], table: &[u8], glyph: usize) -> (Option<u16>, Option<i16>) {
    let long = usize::from(u16(header, 34).unwrap_or(0)).min(table.len() / 4);
    if glyph < long {
        return (u16(table, glyph * 4), i16(table, glyph * 4 + 2));
    }
    let advance = long.checked_sub(1).and_then(|last| u16(table, last * 4));
    (advance, i16(table, long * 4 + (glyph - long) * 2))
}

/// 竖排原点的 y：`VORG` 里写的。
pub(crate) fn vertical_origin(vorg: &[u8], glyph: u16) -> Option<i16> {
    let (mut low, mut high) = (0, usize::from(u16(vorg, 6)?));
    while low < high {
        let middle = (low + high) / 2;
        match u16(vorg, 8 + middle * 4)?.cmp(&glyph) {
            std::cmp::Ordering::Equal => return i16(vorg, 10 + middle * 4),
            std::cmp::Ordering::Less => low = middle + 1,
            std::cmp::Ordering::Greater => high = middle,
        }
    }
    i16(vorg, 4)
}

/// `name` 表里的一条：（平台，编码，语言，编号，原始字节）。
pub(crate) type NameRecord<'a> = (u16, u16, u16, u16, &'a [u8]);

pub(crate) fn name_records(table: &[u8]) -> Vec<NameRecord<'_>> {
    let Some(storage) = u16(table, 4) else { return Vec::new() };
    (0..usize::from(u16(table, 2).unwrap_or(0)))
        .map_while(|i| slice(table, 6 + i * 12, 12))
        .filter_map(|r| {
            let field = |i: usize| u16(r, i * 2).unwrap_or(0);
            let text = slice(table, usize::from(storage) + usize::from(field(5)), usize::from(field(4)))?;
            Some((field(0), field(1), field(2), field(3), text))
        })
        .collect()
}

/// 一个名字。先要 Windows 英文，再要 Windows 其他语言、Unicode 平台，最后是 Mac。
pub(crate) fn name(table: &[u8], id: u16) -> Option<String> {
    let rank = |r: &NameRecord<'_>| match (r.0, r.2) {
        (3, 0x409) => 0,
        (3, _) => 1,
        (0, _) => 2,
        (1, 0) => 3,
        _ => 4,
    };
    let record = name_records(table).into_iter().filter(|r| r.3 == id && !r.4.is_empty()).min_by_key(rank)?;
    if record.0 == 1 {
        return Some(record.4.iter().filter_map(|b| crate::encoding::MAC_ROMAN.unicode(*b)).collect());
    }
    let units: Vec<u16> = record.4.chunks_exact(2).map(|c| u16::from_be_bytes([c[0], c[1]])).collect();
    Some(String::from_utf16_lossy(&units))
}

/// `post` 表里的字形名。格式 3 没有名字。
pub(crate) fn post_names(post: &[u8], glyph_count: usize) -> Vec<String> {
    let mac = crate::encoding::mac_glyph_names();
    match u32(post, 0) {
        Some(0x10000) => mac.iter().take(glyph_count).map(|n| n.to_string()).collect(),
        Some(0x20000) => {
            let count = usize::from(u16(post, 32).unwrap_or(0)).min(glyph_count);
            let mut own = Vec::new();
            let mut at = 34 + usize::from(u16(post, 32).unwrap_or(0)) * 2;
            while let Some(text) = u8(post, at).and_then(|len| slice(post, at + 1, usize::from(len))) {
                own.push(text);
                at += 1 + text.len();
            }
            (0..count)
                .map(|i| match usize::from(u16(post, 34 + i * 2).unwrap_or(0)) {
                    index @ 0..=257 => mac.get(index).map_or(String::new(), |n| n.to_string()),
                    index => own.get(index - 258).map_or(String::new(), |n| n.iter().map(|b| *b as char).collect()),
                })
                .collect()
        }
        Some(0x28000) => (0..usize::from(u16(post, 32).unwrap_or(0)).min(glyph_count))
            .map(|i| {
                let index = i as isize + isize::from(u8(post, 34 + i).unwrap_or(0) as i8);
                usize::try_from(index).ok().and_then(|i| mac.get(i)).map_or(String::new(), |n| n.to_string())
            })
            .collect(),
        _ => Vec::new(),
    }
}

/// 写一份 sfnt：表按标签排好序，算好校验和。`head` 的总校验和也填上。
pub(crate) fn write(version: &Tag, mut tables: Vec<(Tag, Vec<u8>)>) -> Vec<u8> {
    tables.sort();
    let count = tables.len();
    let power = usize::BITS - 1 - count.max(1).leading_zeros();
    let mut out = version.to_vec();
    for value in [count, 16 << power, power as usize, (count * 16).saturating_sub(16 << power)] {
        out.extend_from_slice(&(value as u16).to_be_bytes());
    }
    let mut at = 12 + count * 16;
    let mut head = None;
    for (tag, table) in &mut tables {
        if tag == b"head" && table.len() >= 12 {
            table[8..12].fill(0);
            head = Some(at);
        }
        out.extend_from_slice(tag);
        for value in [checksum(table), at as u32, table.len() as u32] {
            out.extend_from_slice(&value.to_be_bytes());
        }
        at += table.len().next_multiple_of(4);
    }
    for (_, table) in &tables {
        out.extend_from_slice(table);
        out.resize(out.len().next_multiple_of(4), 0);
    }
    if let Some(head) = head {
        let total = 0xB1B0_AFBAu32.wrapping_sub(checksum(&out));
        out[head + 8..head + 12].copy_from_slice(&total.to_be_bytes());
    }
    out
}

fn checksum(data: &[u8]) -> u32 {
    data.chunks(4).fold(0u32, |sum, c| {
        let word = std::array::from_fn(|i| c.get(i).copied().unwrap_or(0));
        sum.wrapping_add(u32::from_be_bytes(word))
    })
}
