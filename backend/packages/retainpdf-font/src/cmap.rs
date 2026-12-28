//! `cmap`：字符编码到字形。
use crate::read::{from, i16, slice, u16, u32, u8, uint};
use std::collections::BTreeMap;

/// 一张子表。`platform`、`encoding` 的含义见 OpenType 规范（3/1 和 3/10 是 Unicode，3/0 是符号字体，1/0 是 MacRoman）。
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Subtable {
    pub platform: u16,
    pub encoding: u16,
    pub format: u16,
    /// 在 `cmap` 表里的位置。
    pub(crate) at: usize,
}

impl Subtable {
    pub fn is_unicode(&self) -> bool {
        self.format != 14 && (self.platform == 0 || self.platform == 3 && matches!(self.encoding, 1 | 10))
    }
}

pub(crate) fn subtables(cmap: &[u8]) -> Vec<Subtable> {
    (0..usize::from(u16(cmap, 2).unwrap_or(0)))
        .map_while(|i| slice(cmap, 4 + i * 8, 8))
        .filter_map(|r| {
            let at = u32(r, 4)? as usize;
            Some(Subtable { platform: u16(r, 0)?, encoding: u16(r, 2)?, format: u16(cmap, at)?, at })
        })
        .collect()
}

/// 查 Unicode 时用哪张：范围全的在前。
pub(crate) fn best_unicode(tables: &[Subtable]) -> Option<Subtable> {
    let rank = |t: &Subtable| match (t.platform, t.encoding, t.format) {
        (3, 10, _) => 0,
        (0, _, 12 | 10) => 1,
        (3, 1, _) => 2,
        _ => 3,
    };
    tables.iter().filter(|t| t.is_unicode() && t.format != 13).min_by_key(|t| rank(t)).or(tables.iter().find(|t| t.is_unicode())).copied()
}

/// 一个码对应的字形；没有就是 `None`（不回 0）。
pub(crate) fn lookup(cmap: &[u8], table: &Subtable, code: u32) -> Option<u16> {
    let data = from(cmap, table.at);
    let narrow = || u16::try_from(code).ok();
    let glyph = match table.format {
        0 => u16::from(u8(data, 6 + usize::from(u8::try_from(code).ok()?))?),
        2 => {
            let [high, low] = narrow()?.to_be_bytes();
            let key = u16(data, 6 + usize::from(high) * 2)? / 8;
            // 单字节的码走 0 号小表，它的高字节位置上键必须是 0
            let key = if code < 256 {
                (u16(data, 6 + usize::from(low) * 2)? == 0).then_some(0)?
            } else {
                (key > 0).then_some(key)?
            };
            let at = 518 + usize::from(key) * 8;
            let index = u16::from(low).checked_sub(u16(data, at)?).filter(|i| u16(data, at + 2).is_some_and(|n| *i < n))?;
            let glyph = u16(data, at + 6 + usize::from(u16(data, at + 6)?) + usize::from(index) * 2)?;
            if glyph == 0 { 0 } else { glyph.wrapping_add(u16(data, at + 4)?) }
        }
        4 => {
            let code = narrow()?;
            let count = usize::from(u16(data, 6)? / 2);
            let end = |i: usize| u16(data, 14 + i * 2);
            let (mut low, mut high) = (0, count);
            while low < high {
                let middle = (low + high) / 2;
                if end(middle)? < code { low = middle + 1 } else { high = middle }
            }
            segment_glyph(data, count, low, code).or_else(|| {
                // 段没排好序的坏表：挨个找
                (0..count).find_map(|i| segment_glyph(data, count, i, code))
            })?
        }
        6 => u16(data, 10 + 2 * usize::from(narrow()?.checked_sub(u16(data, 6)?).filter(|i| u16(data, 8).is_some_and(|n| *i < n))?))?,
        10 => {
            let index = code.checked_sub(u32(data, 12)?).filter(|i| u32(data, 16).is_some_and(|n| *i < n))?;
            u16(data, 20 + index as usize * 2)?
        }
        12 | 13 => {
            let (mut low, mut high) = (0, group_count(data));
            while low < high {
                let middle = (low + high) / 2;
                if u32(data, 20 + middle * 12)? < code { low = middle + 1 } else { high = middle }
            }
            let start = u32(data, 16 + low * 12)?;
            let glyph = u32(data, 24 + low * 12).filter(|_| low < group_count(data))?;
            let offset = code.checked_sub(start)?;
            u16::try_from(if table.format == 12 { glyph.checked_add(offset)? } else { glyph }).ok()?
        }
        _ => 0,
    };
    (glyph != 0).then_some(glyph)
}

fn group_count(data: &[u8]) -> usize {
    (u32(data, 12).unwrap_or(0) as usize).min(data.len().saturating_sub(16) / 12)
}

fn segment_glyph(data: &[u8], count: usize, segment: usize, code: u16) -> Option<u16> {
    let field = |i: usize| 16 + (count * i + segment) * 2;
    let (start, end) = (u16(data, field(1))?, u16(data, 14 + segment * 2)?);
    if segment >= count || code < start || code > end {
        return None;
    }
    let delta = u16(data, field(2))?;
    match u16(data, field(3))? {
        0 | 0xffff => Some(code.wrapping_add(delta)),
        offset => match u16(data, field(3) + usize::from(offset) + usize::from(code - start) * 2)? {
            0 => None,
            glyph => Some(glyph.wrapping_add(delta)),
        },
    }
}

/// 整张表：（码，字形），按码排好。
pub(crate) fn entries(cmap: &[u8], table: &Subtable) -> Vec<(u32, u16)> {
    let data = from(cmap, table.at);
    let mut out = BTreeMap::new();
    let each = |range: std::ops::RangeInclusive<u32>| range.filter_map(|code| Some((code, lookup(cmap, table, code)?)));
    match table.format {
        0 => out.extend(each(0..=255)),
        2 => out.extend(each(0..=0xffff)),
        4 => {
            let count = usize::from(u16(data, 6).unwrap_or(0) / 2);
            // 段重叠的坏表会让总数爆掉：最多看这么多个码
            let mut budget = 0x20000usize;
            for i in 0..count {
                let (Some(start), Some(end)) = (u16(data, 16 + (count + i) * 2), u16(data, 14 + i * 2)) else { break };
                for code in start..=end.min(0xfffe) {
                    budget = budget.saturating_sub(1);
                    if budget == 0 {
                        break;
                    }
                    if let Some(glyph) = segment_glyph(data, count, i, code).filter(|g| *g != 0) {
                        out.entry(u32::from(code)).or_insert(glyph);
                    }
                }
            }
        }
        6 => {
            let first = u32::from(u16(data, 6).unwrap_or(0));
            out.extend(each(first..=first + u32::from(u16(data, 8).unwrap_or(0))));
        }
        10 => {
            let first = u32(data, 12).unwrap_or(0).min(0x10ffff);
            out.extend(each(first..=first + u32(data, 16).unwrap_or(0).min(0x10ffff)));
        }
        12 | 13 => {
            let mut next = 0;
            for i in 0..group_count(data) {
                let [Some(start), Some(end), Some(glyph)] = [16, 20, 24].map(|field| u32(data, field + i * 12)) else { break };
                for code in start.max(next)..=end.min(0x10ffff) {
                    let glyph = if table.format == 12 { glyph.saturating_add(code - start) } else { glyph };
                    match u16::try_from(glyph) {
                        Ok(glyph) if glyph != 0 => _ = out.insert(code, glyph),
                        Ok(_) => {}
                        Err(_) => break,
                    }
                }
                next = next.max(end.saturating_add(1));
            }
        }
        _ => {}
    }
    out.into_iter().collect()
}

/// 异体字选择符（格式 14）。外层 `None`：没登记这一对；里层 `None`：登记了，用默认字形。
pub(crate) fn variant(cmap: &[u8], table: &Subtable, code: u32, selector: u32) -> Option<Option<u16>> {
    let data = from(cmap, table.at);
    // 异体字选择符一共只有两百多个
    let count = (u32(data, 6)? as usize).min(300);
    let record = (0..count).map(|i| 10 + i * 11).find(|at| uint(data, *at, 3) == Some(selector as usize))?;
    let offset = |field: usize| u32(data, record + field).map(|v| v as usize).filter(|v| *v > 0);
    if let Some(at) = offset(7) {
        let (mut low, mut high) = (0, u32(data, at)? as usize);
        while low < high {
            let middle = (low + high) / 2;
            let Some(value) = uint(data, at + 4 + middle * 5, 3) else {
                high = middle;
                continue;
            };
            match value.cmp(&(code as usize)) {
                std::cmp::Ordering::Equal => return Some(u16(data, at + 7 + middle * 5)),
                std::cmp::Ordering::Less => low = middle + 1,
                std::cmp::Ordering::Greater => high = middle,
            }
        }
    }
    let at = offset(3)?;
    let (mut low, mut high) = (0, u32(data, at)? as usize);
    while low < high {
        let middle = (low + high) / 2;
        if uint(data, at + 4 + middle * 4, 3).is_some_and(|start| start <= code as usize) { low = middle + 1 } else { high = middle }
    }
    let last = at + low.checked_sub(1)? * 4;
    (code as usize <= uint(data, last + 4, 3)? + usize::from(u8(data, last + 7)?)).then_some(None)
}

/// 写一张只有 Unicode 的 `cmap`：基本平面用格式 4，有更大的码再加一张格式 12。`pairs` 按码排好、不重复。
pub(crate) fn write(pairs: &[(u32, u16)], variants: &[(u32, u32, Option<u16>)]) -> Vec<u8> {
    let small: Vec<(u32, u16)> = pairs.iter().copied().filter(|p| p.0 < 0xffff).collect();
    let mut tables = vec![(3u16, 1u16, format4(&small))];
    if small.len() < pairs.len() || tables[0].2.is_empty() {
        tables.push((3, 10, format12(pairs)));
    }
    if !variants.is_empty() {
        tables.insert(0, (0, 5, format14(variants)));
    }
    tables.retain(|t| !t.2.is_empty());
    let mut out = vec![0, 0, 0, tables.len() as u8];
    let mut at = 4 + tables.len() * 8;
    for (platform, encoding, table) in &tables {
        out.extend_from_slice(&platform.to_be_bytes());
        out.extend_from_slice(&encoding.to_be_bytes());
        out.extend_from_slice(&(at as u32).to_be_bytes());
        at += table.len();
    }
    tables.iter().for_each(|t| out.extend_from_slice(&t.2));
    out
}

/// 装不下 64 KB 时回空的，由格式 12 顶上。
fn format4(pairs: &[(u32, u16)]) -> Vec<u8> {
    // （第一对，最后一对，差值是否一样）：差值一样的连成一段；短的碎段并起来改用字形表，更省
    let mut segments: Vec<(usize, usize, bool)> = Vec::new();
    for i in 0..pairs.len() {
        match segments.last_mut() {
            Some(s) if pairs[i].0 == pairs[i - 1].0 + 1 && pairs[i].1 == pairs[i - 1].1.wrapping_add(1) => s.1 = i,
            _ => segments.push((i, i, true)),
        }
    }
    let cost = |s: &(usize, usize, bool)| if s.2 { 8 } else { 8 + 2 * (s.1 - s.0 + 1) };
    let mut merged: Vec<(usize, usize, bool)> = Vec::new();
    for segment in segments {
        merged.push(segment);
        while let [.., a, b] = merged[..] {
            let joined = (a.0, b.1, false);
            if pairs[b.0].0 != pairs[a.1].0 + 1 || 8 + 2 * (b.1 - a.0 + 1) > cost(&a) + cost(&b) {
                break;
            }
            merged.truncate(merged.len() - 2);
            merged.push(joined);
        }
    }
    let count = merged.len() + 1;
    let mut columns = [const { Vec::<u16>::new() }; 4];
    let mut glyphs = Vec::<u16>::new();
    for (i, segment) in merged.iter().enumerate() {
        let (start, glyph) = pairs[segment.0];
        columns[0].push(pairs[segment.1].0 as u16);
        columns[1].push(start as u16);
        if segment.2 {
            columns[2].push(glyph.wrapping_sub(start as u16));
            columns[3].push(0);
        } else {
            columns[2].push(0);
            columns[3].push(((count - i + glyphs.len()) * 2) as u16);
            glyphs.extend(pairs[segment.0..=segment.1].iter().map(|p| p.1));
        }
    }
    let length = 16 + count * 8 + glyphs.len() * 2;
    if length > 0xffff {
        return Vec::new();
    }
    for (column, last) in columns.iter_mut().zip([0xffff, 0xffff, 1, 0]) {
        column.push(last);
    }
    let power = usize::BITS - 1 - count.leading_zeros();
    let search = 2 << power;
    let mut words = vec![4, length as u16, 0, count as u16 * 2, search, power as u16, count as u16 * 2 - search];
    words.extend(&columns[0]);
    words.push(0);
    columns[1..].iter().for_each(|c| words.extend(c));
    words.extend(glyphs);
    words.iter().flat_map(|w| w.to_be_bytes()).collect()
}

fn format12(pairs: &[(u32, u16)]) -> Vec<u8> {
    let mut groups: Vec<[u32; 3]> = Vec::new();
    for &(code, glyph) in pairs {
        match groups.last_mut() {
            Some(g) if code == g[1] + 1 && u32::from(glyph) == g[2] + (code - g[0]) => g[1] = code,
            _ => groups.push([code, code, u32::from(glyph)]),
        }
    }
    let header = [0x000c_0000, 16 + groups.len() as u32 * 12, 0, groups.len() as u32];
    header.iter().chain(groups.iter().flatten()).flat_map(|v| v.to_be_bytes()).collect()
}

/// `variants`：（选择符，字符，字形；`None` 是默认字形），按前两项排好。
fn format14(variants: &[(u32, u32, Option<u16>)]) -> Vec<u8> {
    let groups: Vec<_> = variants.chunk_by(|a, b| a.0 == b.0).collect();
    let mut records = (groups.len() as u32).to_be_bytes().to_vec();
    let mut body = Vec::new();
    for group in &groups {
        records.extend_from_slice(&group[0].0.to_be_bytes()[1..]);
        for default in [true, false] {
            let list: Vec<_> = group.iter().filter(|v| v.2.is_none() == default).collect();
            let at = if list.is_empty() { 0 } else { 10 + groups.len() * 11 + body.len() };
            records.extend_from_slice(&(at as u32).to_be_bytes());
            if !list.is_empty() {
                body.extend_from_slice(&(list.len() as u32).to_be_bytes());
            }
            for (_, code, glyph) in list {
                body.extend_from_slice(&code.to_be_bytes()[1..]);
                match glyph {
                    Some(glyph) => body.extend_from_slice(&glyph.to_be_bytes()),
                    None => body.push(0),
                }
            }
        }
    }
    let length = 6 + records.len() + body.len();
    [&14u16.to_be_bytes()[..], &(length as u32).to_be_bytes(), &records, &body].concat()
}

/// 符号字体的码常放在 F000 起的一段；这样的表回真。
pub(crate) fn is_symbol(table: &Subtable) -> bool {
    table.platform == 3 && table.encoding == 0
}

/// 旧字体的 `kern`：（左，右，字距）。只读横排的格式 0。
pub(crate) fn kern_pairs(kern: &[u8]) -> Vec<(u16, u16, i16)> {
    let mut out = Vec::new();
    let mut at = 4;
    if u16(kern, 0) != Some(0) {
        return out;
    }
    for _ in 0..u16(kern, 2).unwrap_or(0) {
        let Some(count) = u16(kern, at + 6).filter(|_| u16(kern, at + 4) == Some(1)) else { break };
        for i in 0..usize::from(count) {
            let Some(pair) = slice(kern, at + 14 + i * 6, 6) else { break };
            out.extend((|| Some((u16(pair, 0)?, u16(pair, 2)?, i16(pair, 4)?)))());
        }
        at += 14 + usize::from(count) * 6;
    }
    out
}
