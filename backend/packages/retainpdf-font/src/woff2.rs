//! WOFF2：把整个 sfnt 的表拼起来用 Brotli 压；`glyf`、`loca`、`hmtx` 先换成更好压的写法。
use crate::brotli;
use crate::glyf::{components, components_at, components_end, simple_points, Glyf, HAVE_INSTRUCTIONS};
use crate::read::{i16, slice, u16, u32, u8, uint};
use crate::{sfnt, Tag};
use std::ops::Range;

/// 规范里有编号的表名，写目录时只占一个字节。
const KNOWN: &[u8; 63 * 4] = b"cmapheadhheahmtxmaxpnameOS/2postcvt fpgmglyflocaprepCFF VORGEBDTEBLCgasphdmxkernLTSHPCLTVDMX\
vheavmtxBASEGDEFGPOSGSUBEBSCJSTFMATHCBDTCBLCCOLRCPALSVG sbixacntavarbdatblocbslncvarfdscfeatfmtxfvargvarhstyjustlcarmortmorxopbdprop\
trakZapfSilfGlatGlocFeatSill";
/// 解压后最多这么大。
const MAX_SIZE: usize = 1 << 28;

fn known(tag: &Tag) -> Option<usize> {
    KNOWN.chunks(4).position(|t| t == tag)
}

/// 每字节 7 位的变长数。
fn base128(out: &mut Vec<u8>, value: usize) {
    let bytes = (usize::BITS - value.leading_zeros()).div_ceil(7).max(1);
    (0..bytes).rev().for_each(|i| out.push((value >> (i * 7) & 127) as u8 | if i > 0 { 128 } else { 0 }));
}

/// 小数目居多的 16 位数。
fn short(out: &mut Vec<u8>, value: usize) {
    match value {
        0..=252 => out.push(value as u8),
        253..=505 => out.extend([255, (value - 253) as u8]),
        506..=761 => out.extend([254, (value - 506) as u8]),
        _ => out.extend([253, (value >> 8) as u8, value as u8]),
    }
}

pub(crate) fn encode(version: &Tag, mut tables: Vec<(Tag, Vec<u8>)>, fast: bool) -> Option<Vec<u8>> {
    // 目录和数据按表名排；`loca` 要紧跟 `glyf`，按名字排正好如此（中间可能有的 hdmx 之类子集里不会有）
    tables.sort();
    let find = |tag: &Tag| tables.iter().find(|t| &t.0 == tag).map_or(&[][..], |t| &t.1);
    let long = i16(find(b"head"), 50).unwrap_or(0) != 0;
    let glyf = Glyf { glyf: find(b"glyf"), loca: find(b"loca"), long };
    let count = usize::from(u16(find(b"maxp"), 4).unwrap_or(0));
    let has_glyf = !glyf.glyf.is_empty();
    let transformed_glyf = if has_glyf { transform_glyf(&glyf, count)? } else { Vec::new() };
    let transformed_hmtx = if has_glyf { transform_hmtx(&glyf, find(b"hhea"), find(b"hmtx"), count) } else { None };

    let mut directory = Vec::new();
    let mut body = Vec::new();
    let mut total = 12 + 16 * tables.len();
    let order = tables.iter().filter(|t| &t.0 != b"loca" && &t.0 != b"glyf");
    let glyf_first = tables.iter().filter(|t| &t.0 == b"glyf").chain(tables.iter().filter(|t| &t.0 == b"loca"));
    let entries: Vec<&(Tag, Vec<u8>)> = glyf_first.chain(order).collect();
    for (tag, table) in entries.iter().copied() {
        total += table.len().next_multiple_of(4);
        let (kind, changed): (u8, Option<&[u8]>) = match tag {
            b"glyf" => (0, Some(&transformed_glyf)),
            b"loca" => (0, Some(&[])),
            b"hmtx" if transformed_hmtx.is_some() => (1, transformed_hmtx.as_deref()),
            _ => (0, None),
        };
        directory.push(known(tag).unwrap_or(63) as u8 | kind << 6);
        if known(tag).is_none() {
            directory.extend_from_slice(tag);
        }
        base128(&mut directory, table.len());
        if let Some(changed) = changed {
            base128(&mut directory, changed.len());
        }
        let start = body.len();
        body.extend_from_slice(changed.unwrap_or(table));
        if tag == b"head" && table.len() >= 54 {
            // 校验和由解压的一方重算；标志第 11 位表示「压缩过，和原文件不逐字节相同」
            body[start + 8..start + 12].fill(0);
            body[start + 16] |= 8;
        }
    }
    let packed = if fast && body.len() <= 1 << 20 { brotli::stored(&body) } else { brotli::compress(&body) };
    let length = (48 + directory.len() + packed.len()).next_multiple_of(4);
    let mut out = b"wOF2".to_vec();
    out.extend_from_slice(version);
    out.extend_from_slice(&(length as u32).to_be_bytes());
    out.extend_from_slice(&(tables.len() as u32).rotate_left(16).to_be_bytes());
    for value in [total, packed.len(), 0x10000, 0, 0, 0, 0, 0] {
        out.extend_from_slice(&(value as u32).to_be_bytes());
    }
    out.extend(directory);
    out.extend(packed);
    out.resize(length, 0);
    Some(out)
}

/// `glyf` 拆成七股：轮廓数、点数、点的标志、坐标、组合字形、外框、指令，同类的挨在一起好压。
fn transform_glyf(glyf: &Glyf<'_>, count: usize) -> Option<Vec<u8>> {
    let mut streams = [const { Vec::<u8>::new() }; 7];
    let mut boxes = vec![0u8; count.div_ceil(32) * 4];
    let mut overlaps = vec![0u8; count.div_ceil(8)];
    let mark = |bits: &mut [u8], glyph: usize| bits[glyph / 8] |= 128 >> (glyph % 8);
    let [contours_out, counts_out, flags_out, coordinates, composites, explicit, instructions] = &mut streams;
    for glyph in 0..count {
        let data = glyf.data(glyph);
        let contours = i16(data, 0).unwrap_or(0);
        contours_out.extend_from_slice(&contours.to_be_bytes());
        if contours == 0 {
            continue;
        }
        if contours < 0 {
            let parts = components(data)?;
            let end = components_end(&parts);
            composites.extend_from_slice(data.get(10..end)?);
            if parts.iter().any(|p| p.flags & HAVE_INSTRUCTIONS != 0) {
                let length = usize::from(u16(data, end)?);
                short(coordinates, length);
                instructions.extend_from_slice(slice(data, end + 2, length)?);
            }
            mark(&mut boxes, glyph);
            explicit.extend_from_slice(&data[2..10]);
            continue;
        }
        let mut points = Vec::new();
        let (hints, _) = simple_points(data, contours as usize, &mut points)?;
        if u8(data, hints.end)? & 0x40 != 0 {
            mark(&mut overlaps, glyph);
        }
        points.split_inclusive(|p| p.last).filter(|c| c.last().is_some_and(|p| p.last)).for_each(|c| short(counts_out, c.len()));
        let mut at = (0, 0);
        let mut bounds = [i32::MAX, i32::MAX, i32::MIN, i32::MIN];
        for point in &points {
            let (x, y) = (point.x as i32, point.y as i32);
            bounds = [bounds[0].min(x), bounds[1].min(y), bounds[2].max(x), bounds[3].max(y)];
            triplet(x - at.0, y - at.1, point.on, flags_out, coordinates);
            at = (x, y);
        }
        short(coordinates, hints.len());
        instructions.extend_from_slice(&data[hints]);
        if (0..4).any(|i| i16(data, 2 + i * 2).map(i32::from) != Some(bounds[i])) {
            mark(&mut boxes, glyph);
            explicit.extend_from_slice(&data[2..10]);
        }
    }
    boxes.append(explicit);
    *explicit = boxes;
    let overlapping = overlaps.iter().any(|b| *b != 0);
    let head = [0, u16::from(overlapping), count as u16, u16::from(glyf.long)];
    let mut out: Vec<u8> = head.iter().flat_map(|v| v.to_be_bytes()).collect();
    streams.iter().for_each(|s| out.extend_from_slice(&(s.len() as u32).to_be_bytes()));
    streams.iter().for_each(|s| out.extend_from_slice(s));
    if overlapping {
        out.extend(overlaps);
    }
    Some(out)
}

/// 一个点的位移：标志一个字节，坐标按大小占一到四个字节。
fn triplet(dx: i32, dy: i32, on: bool, flags: &mut Vec<u8>, out: &mut Vec<u8>) {
    let (x, y) = (dx.unsigned_abs(), dy.unsigned_abs());
    let (sign_x, sign_y) = (u32::from(dx >= 0), u32::from(dy >= 0));
    let signs = sign_x + 2 * sign_y;
    let flag = if dx == 0 && y < 1280 {
        out.push(y as u8);
        ((y & 0xf00) >> 7) + sign_y
    } else if dy == 0 && x < 1280 {
        out.push(x as u8);
        10 + ((x & 0xf00) >> 7) + sign_x
    } else if (1..65).contains(&x) && (1..65).contains(&y) {
        out.push((((x - 1) & 15) << 4 | (y - 1) & 15) as u8);
        20 + ((x - 1) & 0x30) + (((y - 1) & 0x30) >> 2) + signs
    } else if (1..769).contains(&x) && (1..769).contains(&y) {
        out.extend([(x - 1) as u8, (y - 1) as u8]);
        84 + 12 * ((x - 1) >> 8) + 4 * ((y - 1) >> 8) + signs
    } else if x < 4096 && y < 4096 {
        out.extend([(x >> 4) as u8, ((x & 15) << 4 | y >> 8) as u8, y as u8]);
        120 + signs
    } else {
        out.extend([(x >> 8) as u8, x as u8, (y >> 8) as u8, y as u8]);
        124 + signs
    };
    flags.push(flag as u8 | if on { 0 } else { 128 });
}

/// 左边距都等于字形左边时不用写。不成立回 `None`。
fn transform_hmtx(glyf: &Glyf<'_>, hhea: &[u8], hmtx: &[u8], count: usize) -> Option<Vec<u8>> {
    let long = usize::from(u16(hhea, 34)?);
    if long == 0 || long > count || hmtx.len() != long * 4 + (count - long) * 2 {
        return None;
    }
    let same = |glyph: usize| {
        let bearing = i16(hmtx, if glyph < long { glyph * 4 + 2 } else { long * 4 + (glyph - long) * 2 });
        bearing == Some(i16(glyf.data(glyph), 2).unwrap_or(0))
    };
    let (first, rest) = ((0..long).all(same), (long..count).all(same));
    if !first && !(rest && long < count) {
        return None;
    }
    let mut out = vec![u8::from(first) | u8::from(rest) << 1];
    (0..long).for_each(|i| out.extend_from_slice(&hmtx[i * 4..i * 4 + 2]));
    if !first {
        (0..long).for_each(|i| out.extend_from_slice(&hmtx[i * 4 + 2..i * 4 + 4]));
    }
    if !rest {
        out.extend_from_slice(&hmtx[long * 4..]);
    }
    Some(out)
}

// ── 解 ──────────────────────────────────────────────────────────────────────

/// 从头往后读的数据。
struct Reader<'a> {
    data: &'a [u8],
    at: usize,
}

impl<'a> Reader<'a> {
    fn take(&mut self, count: usize) -> Option<&'a [u8]> {
        let out = slice(self.data, self.at, count)?;
        self.at += count;
        Some(out)
    }

    fn uint(&mut self, size: usize) -> Option<usize> {
        self.at += size;
        uint(self.data, self.at - size, size)
    }

    fn base128(&mut self) -> Option<usize> {
        let mut value = 0;
        for _ in 0..5 {
            let byte = self.uint(1)?;
            value = value << 7 | byte & 127;
            if byte & 128 == 0 {
                return Some(value);
            }
        }
        None
    }

    fn short(&mut self) -> Option<usize> {
        Some(match self.uint(1)? {
            253 => self.uint(2)?,
            254 => 506 + self.uint(1)?,
            255 => 253 + self.uint(1)?,
            value => value,
        })
    }
}

/// 把 WOFF2 解成普通的 sfnt。字体合集、用到 Brotli 自带词典的不认。
pub fn decode(data: &[u8]) -> Option<Vec<u8>> {
    if data.get(..4)? != b"wOF2" || slice(data, 4, 4)? == b"ttcf" {
        return None;
    }
    let version = [data[4], data[5], data[6], data[7]];
    let packed = u32(data, 20)? as usize;
    let mut input = Reader { data, at: 48 };
    let mut entries: Vec<(Tag, usize, Option<usize>)> = Vec::new();
    for _ in 0..u16(data, 12)?.min(512) {
        let flags = input.uint(1)?;
        let name = match KNOWN.chunks(4).nth(flags & 63) {
            Some(name) => name,
            None => input.take(4)?,
        };
        let tag = [name[0], name[1], name[2], name[3]];
        if entries.iter().any(|e| e.0 == tag) {
            return None;
        }
        let length = input.base128()?;
        let plain = if matches!(&tag, b"glyf" | b"loca") { 3 } else { 0 };
        let changed = if flags >> 6 == plain { None } else { Some(input.base128()?) };
        entries.push((tag, length, changed));
    }
    let body = brotli::decompress(input.take(packed)?, MAX_SIZE)?;
    let mut places: Vec<(Tag, Range<usize>, bool)> = Vec::new();
    let mut at = 0usize;
    for (tag, length, changed) in entries {
        let end = at.checked_add(changed.unwrap_or(length))?;
        body.get(at..end)?;
        places.push((tag, at..end, changed.is_some()));
        at = end;
    }
    let find = |tag: &Tag| places.iter().find(|p| &p.0 == tag).map_or(&[][..], |p| &body[p.1.clone()]);
    let mut rebuilt = None;
    let mut tables = Vec::new();
    for (tag, range, changed) in &places {
        let table = match (tag, changed) {
            (_, false) => body[range.clone()].to_vec(),
            (b"glyf" | b"loca", _) => {
                if rebuilt.is_none() {
                    rebuilt = Some(rebuild_glyf(find(b"glyf"))?);
                }
                let (glyf, loca, _) = rebuilt.as_ref()?;
                if tag == b"glyf" { glyf.clone() } else { loca.clone() }
            }
            (b"hmtx", _) => {
                // 左边距要从重建的字形里取
                if rebuilt.is_none() {
                    rebuilt = Some(rebuild_glyf(find(b"glyf"))?);
                }
                rebuild_hmtx(&body[range.clone()], usize::from(u16(find(b"hhea"), 34)?), &rebuilt.as_ref()?.2)?
            }
            _ => return None,
        };
        tables.push((*tag, table));
    }
    Some(sfnt::write(&version, tables))
}

/// 返回 `glyf`、`loca` 和每个字形的左边。
fn rebuild_glyf(data: &[u8]) -> Option<(Vec<u8>, Vec<u8>, Vec<i16>)> {
    let count = usize::from(u16(data, 4)?);
    let long = u16(data, 6)? != 0;
    let mut at = 36usize;
    let mut streams = Vec::new();
    for i in 0..7 {
        let end = at.checked_add(u32(data, 8 + i * 4)? as usize)?;
        streams.push(Reader { data: data.get(at..end)?, at: 0 });
        at = end;
    }
    let overlaps = if u16(data, 2)? & 1 != 0 { slice(data, at, count.div_ceil(8))? } else { &[] };
    let [contours, counts, flags, coordinates, composites, boxes, instructions] = &mut streams[..] else { return None };
    let marks = boxes.take(count.div_ceil(32) * 4)?;
    let marked = |bits: &[u8], glyph: usize| bits.get(glyph / 8).is_some_and(|b| b >> (7 - glyph % 8) & 1 != 0);
    let (mut glyf, mut offsets, mut lefts) = (Vec::new(), vec![0usize], Vec::new());
    for glyph in 0..count {
        let number = contours.uint(2)? as u16 as i16;
        let explicit = if marked(marks, glyph) { Some(boxes.take(8)?) } else { None };
        let start = glyf.len();
        glyf.extend_from_slice(&number.to_be_bytes());
        if number == 0 {
            glyf.truncate(start);
        } else if number < 0 {
            glyf.extend_from_slice(explicit?);
            let parts = components_at(composites.data, composites.at)?;
            glyf.extend_from_slice(composites.take(components_end(&parts) - composites.at)?);
            if parts.iter().any(|p| p.flags & HAVE_INSTRUCTIONS != 0) {
                let length = coordinates.short()?;
                glyf.extend_from_slice(&(length as u16).to_be_bytes());
                glyf.extend_from_slice(instructions.take(length)?);
            }
        } else {
            glyf.extend_from_slice(&[0; 8]);
            let mut total = 0;
            for _ in 0..number {
                total += counts.short()?;
                glyf.extend_from_slice(&u16::try_from(total.checked_sub(1)?).ok()?.to_be_bytes());
            }
            let mut points = Vec::with_capacity(total);
            let (mut x, mut y) = (0i32, 0i32);
            let mut bounds = [i32::MAX, i32::MAX, i32::MIN, i32::MIN];
            for _ in 0..total {
                let flag = flags.uint(1)?;
                let (dx, dy) = read_triplet(flag & 127, coordinates)?;
                (x, y) = (x.wrapping_add(dx), y.wrapping_add(dy));
                bounds = [bounds[0].min(x), bounds[1].min(y), bounds[2].max(x), bounds[3].max(y)];
                points.push((dx, dy, flag < 128));
            }
            let length = coordinates.short()?;
            glyf.extend_from_slice(&(length as u16).to_be_bytes());
            glyf.extend_from_slice(instructions.take(length)?);
            write_points(&mut glyf, &points, marked(overlaps, glyph));
            match explicit {
                Some(bounds) => glyf[start + 2..start + 10].copy_from_slice(bounds),
                None => (0..4).for_each(|i| glyf[start + 2 + i * 2..start + 4 + i * 2].copy_from_slice(&(bounds[i] as i16).to_be_bytes())),
            }
        }
        lefts.push(i16(&glyf[start..], 2).unwrap_or(0));
        glyf.resize(glyf.len().next_multiple_of(4), 0);
        offsets.push(glyf.len());
    }
    if !long && glyf.len() >= 0x20000 {
        return None;
    }
    let loca = offsets.iter().flat_map(|o| if long { (*o as u32).to_be_bytes().to_vec() } else { ((o / 2) as u16).to_be_bytes().to_vec() });
    Some((glyf, loca.collect(), lefts))
}

fn read_triplet(flag: usize, input: &mut Reader<'_>) -> Option<(i32, i32)> {
    let size = match flag {
        0..=83 => 1,
        84..=119 => 2,
        120..=123 => 3,
        _ => 4,
    };
    let value = input.uint(size)?;
    let (x, y) = match flag {
        0..=9 => (0, (flag & 14) << 7 | value),
        10..=19 => (((flag - 10) & 14) << 7 | value, 0),
        20..=83 => (1 + ((flag - 20) & 0x30) + (value >> 4), 1 + (((flag - 20) & 0x0c) << 2) + (value & 15)),
        84..=119 => (1 + (((flag - 84) / 12) << 8) + (value >> 8), 1 + ((((flag - 84) % 12) >> 2) << 8) + (value & 255)),
        120..=123 => (value >> 12, value & 4095),
        _ => (value >> 16, value & 0xffff),
    };
    // 只有一个方向的，最低位是那个方向的正负；两个方向的，低两位分别是横、竖
    let (sign_x, sign_y) = match flag {
        0..=9 => (1, flag & 1),
        _ => (flag & 1, flag >> 1 & 1),
    };
    let signed = |value: usize, sign: usize| if sign == 1 { value as i32 } else { -(value as i32) };
    Some((signed(x, sign_x), signed(y, if flag < 20 && flag > 9 { 1 } else { sign_y })))
}

/// 点写回 `glyf` 的格式：标志、横坐标、纵坐标，都是相对前一点。
fn write_points(out: &mut Vec<u8>, points: &[(i32, i32, bool)], overlap: bool) {
    let (mut xs, mut ys) = (Vec::new(), Vec::new());
    let mut last: Option<(u8, usize)> = None;
    for (i, (dx, dy, on)) in points.iter().enumerate() {
        let mut flag = u8::from(*on) | if overlap && i == 0 { 0x40 } else { 0 };
        for (delta, short, same, bytes) in [(*dx, 2, 0x10, &mut xs), (*dy, 4, 0x20, &mut ys)] {
            if delta == 0 {
                flag |= same;
            } else if delta.abs() < 256 {
                flag |= short | if delta > 0 { same } else { 0 };
                bytes.push(delta.unsigned_abs() as u8);
            } else {
                bytes.extend_from_slice(&(delta as i16).to_be_bytes());
            }
        }
        match last {
            // 一样的标志连着写时只记次数
            Some((previous, at)) if previous == flag && out[at] & 8 != 0 && out[at + 1] < 255 => out[at + 1] += 1,
            Some((previous, at)) if previous == flag && out[at] & 8 == 0 => {
                out[at] |= 8;
                out.push(1);
            }
            _ => {
                out.push(flag);
                last = Some((flag, out.len() - 1));
            }
        }
    }
    out.extend(xs);
    out.extend(ys);
}

fn rebuild_hmtx(data: &[u8], long: usize, lefts: &[i16]) -> Option<Vec<u8>> {
    let mut input = Reader { data, at: 0 };
    let flags = input.uint(1)?;
    let advances = input.take(long * 2)?;
    let mut out = Vec::new();
    for (advance, left) in advances.chunks_exact(2).zip(lefts) {
        out.extend_from_slice(advance);
        out.extend_from_slice(&if flags & 1 != 0 { *left } else { input.uint(2)? as u16 as i16 }.to_be_bytes());
    }
    for left in lefts.get(long..)? {
        out.extend_from_slice(&if flags & 2 != 0 { *left } else { input.uint(2)? as u16 as i16 }.to_be_bytes());
    }
    Some(out)
}
