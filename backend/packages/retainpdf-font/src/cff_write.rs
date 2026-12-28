//! 写 CFF 子集：子程序全部展开，用不上的字典项、名字都不留。
use crate::cff::{Cff, DEFAULT_MATRIX};
use crate::encoding::standard_strings;
use crate::type2::{write_integer, write_number};
use std::collections::HashMap;

pub(crate) struct Plan<'a> {
    /// 新字形对应的旧字形；`None` 是占位的空字形。
    pub glyphs: &'a [Option<u16>],
    pub hints: bool,
    /// 留字形名、CID。不留就写成按序号编的 CID 字体。
    pub names: bool,
    /// 写自带编码（名字也留着时才有用；有 `cmap` 的外壳就用不上）。
    pub encoding: bool,
}

fn write_index(out: &mut Vec<u8>, items: &[Vec<u8>]) {
    out.extend_from_slice(&(items.len() as u16).to_be_bytes());
    if items.is_empty() {
        return;
    }
    let total = 1 + items.iter().map(Vec::len).sum::<usize>();
    let size = (usize::BITS - total.leading_zeros()).div_ceil(8) as usize;
    out.push(size as u8);
    let mut at = 1usize;
    for length in std::iter::once(0).chain(items.iter().map(Vec::len)) {
        at += length;
        out.extend_from_slice(&at.to_be_bytes()[8 - size..]);
    }
    items.iter().for_each(|item| out.extend_from_slice(item));
}

/// 字典里的数：小数按半字节写。
fn dict_number(out: &mut Vec<u8>, value: f64) {
    if value == value.trunc() && value.abs() < 2e9 {
        return dict_integer(out, value as i32);
    }
    out.push(30);
    // 用普通写法和指数写法里短的那个；整数部分的 0 不用写
    let plain = format!("{value}");
    let plain = match plain.strip_prefix("-0") {
        Some(rest) => format!("-{rest}"),
        None => plain.strip_prefix('0').map_or(plain.clone(), str::to_string),
    };
    let power = format!("{value:e}").replace("e-", "c").replace('e', "b");
    let text = if plain.len() <= power.len() { plain } else { power };
    let mut nibbles: Vec<u8> = text
        .bytes()
        .map(|b| match b {
            b'.' => 10,
            b'b' => 11,
            b'c' => 12,
            b'-' => 14,
            digit => digit - b'0',
        })
        .collect();
    nibbles.push(15);
    if nibbles.len() % 2 == 1 {
        nibbles.push(15);
    }
    out.extend(nibbles.chunks(2).map(|c| c[0] << 4 | c[1]));
}

fn dict_integer(out: &mut Vec<u8>, value: i32) {
    if i16::try_from(value).is_ok() {
        write_integer(out, value);
    } else {
        out.push(29);
        out.extend_from_slice(&value.to_be_bytes());
    }
}

fn dict_entry(out: &mut Vec<u8>, op: u16, values: &[f64]) {
    values.iter().for_each(|v| dict_number(out, *v));
    if op >= 0x0c00 {
        out.push(12);
    }
    out.push(op as u8);
}

/// 默认宽度取最常见的；名义宽度取让其余宽度写得最短的。
fn choose_widths(counts: &HashMap<u64, usize>) -> (f64, f64) {
    let mut all: Vec<(f64, usize)> = counts.iter().map(|(bits, n)| (f64::from_bits(*bits), *n)).collect();
    all.sort_by(|a, b| (b.1, a.0).partial_cmp(&(a.1, b.0)).unwrap_or(std::cmp::Ordering::Equal));
    let Some((default, _)) = all.first().copied() else { return (0.0, 0.0) };
    let length = |v: f64| match v.abs() {
        _ if v != v.trunc() => 5,
        x if x <= 107.0 => 1,
        x if x <= 1131.0 => 2,
        _ => 3,
    };
    let rest = &all[1..];
    let cost = |nominal: f64| rest.iter().map(|(w, n)| length(w - nominal) * n).sum::<usize>();
    // 只拿常见的宽度去试，多了太慢
    let candidates = rest.iter().take(200).flat_map(|(w, _)| [*w, w + 107.0]).chain([0.0]);
    let nominal = candidates.min_by_key(|v| cost(*v)).unwrap_or(0.0);
    (default, nominal)
}

fn write_charset(ids: &[u16]) -> Vec<u8> {
    let mut ranges: Vec<(u16, usize)> = Vec::new();
    for id in ids {
        match ranges.last_mut() {
            Some((first, count)) if usize::from(*first) + *count == usize::from(*id) => *count += 1,
            _ => ranges.push((*id, 1)),
        }
    }
    let short: usize = ranges.iter().map(|r| r.1.div_ceil(256) * 3).sum();
    let mut out = Vec::new();
    if ids.len() * 2 <= short.min(ranges.len() * 4) {
        out.push(0);
        out.extend(ids.iter().flat_map(|id| id.to_be_bytes()));
    } else if short <= ranges.len() * 4 {
        out.push(1);
        for (first, count) in ranges {
            for start in (0..count).step_by(256) {
                out.extend_from_slice(&(first + start as u16).to_be_bytes());
                out.push((count - start - 1).min(255) as u8);
            }
        }
    } else {
        out.push(2);
        ranges.iter().for_each(|(first, count)| out.extend([*first, (*count - 1) as u16].iter().flat_map(|v| v.to_be_bytes())));
    }
    out
}

fn write_select(dicts: &[usize]) -> Vec<u8> {
    let mut ranges: Vec<(usize, usize)> = Vec::new();
    for (glyph, dict) in dicts.iter().enumerate() {
        if ranges.last().is_none_or(|r| r.1 != *dict) {
            ranges.push((glyph, *dict));
        }
    }
    if dicts.len() < ranges.len() * 3 + 4 {
        return std::iter::once(0).chain(dicts.iter().map(|d| *d as u8)).collect();
    }
    let mut out = vec![3];
    out.extend_from_slice(&(ranges.len() as u16).to_be_bytes());
    for (glyph, dict) in ranges {
        out.extend_from_slice(&(glyph as u16).to_be_bytes());
        out.push(dict as u8);
    }
    out.extend_from_slice(&(dicts.len() as u16).to_be_bytes());
    out
}

/// 字符串表：标准字符串直接用编号，别的收进来。
#[derive(Default)]
struct Strings(Vec<Vec<u8>>);

impl Strings {
    fn id(&mut self, text: &str) -> u16 {
        let standard = standard_strings();
        if let Some(i) = standard.iter().position(|s| *s == text) {
            return i as u16;
        }
        let text: Vec<u8> = text.chars().map(|c| c as u8).collect();
        let found = self.0.iter().position(|s| *s == text);
        let index = found.unwrap_or_else(|| {
            self.0.push(text);
            self.0.len() - 1
        });
        (index + standard.len()) as u16
    }
}

pub(crate) fn subset(cff: &Cff, all: &[u8], name: &str, plan: &Plan<'_>) -> Option<Vec<u8>> {
    let cid = cff.cid || !plan.names;
    // 坏掉的字形画不出来，当空的
    let mut programs = Vec::new();
    let mut counts = HashMap::new();
    let mut steps = 0;
    for glyph in plan.glyphs {
        // 总量到顶的坏字体，后面的字形当空的
        let glyph = glyph.map(usize::from);
        let machine = glyph.filter(|_| steps < 1 << 27).and_then(|g| cff.run(all, g, Some(plan.hints), &mut steps));
        let written = machine.as_ref().and_then(|m| m.width);
        let code = machine.and_then(|m| m.flat).map_or(vec![14], |f| f.code);
        let width = glyph.map_or(0.0, |g| cff.width(g, written));
        *counts.entry(width.to_bits()).or_insert(0usize) += 1;
        programs.push((width, code, glyph.map_or(0, |g| cff.dict_index(g))));
    }
    let (default, nominal) = choose_widths(&counts);

    // 各个字形用到的字体字典，写出来一样的合成一个
    let mut dicts: Vec<(Option<crate::outline::Matrix>, Vec<u8>)> = Vec::new();
    let mut numbers: HashMap<usize, usize> = HashMap::new();
    let mut select = Vec::with_capacity(programs.len());
    for (glyph, (_, _, old)) in plan.glyphs.iter().zip(&programs) {
        if glyph.is_none() {
            // 空字形跟着前一个，分段才少
            select.push(select.last().copied().unwrap_or(0));
            continue;
        }
        let number = *numbers.entry(*old).or_insert_with(|| {
            let dict = cff.dicts.get(*old).cloned().unwrap_or_default();
            let mut private = Vec::new();
            for (op, _, raw) in cff.entries(all, &dict.private) {
                // 6–11、12 9 以后是对齐区、标准笔画宽这些提示参数
                if plan.hints && (matches!(op, 6..=11) || matches!(op, 0x0c09..=0x0c13)) {
                    private.extend_from_slice(raw);
                    if op >= 0x0c00 {
                        private.push(12);
                    }
                    private.push(op as u8);
                }
            }
            for (op, value) in [(20, default), (21, nominal)] {
                if value != 0.0 {
                    dict_entry(&mut private, op, &[value]);
                }
            }
            let entry = (dict.matrix, private);
            dicts.iter().position(|d| *d == entry).unwrap_or_else(|| {
                dicts.push(entry);
                dicts.len() - 1
            })
        });
        select.push(number);
    }
    if dicts.is_empty() || dicts.len() > 256 {
        return None;
    }

    let mut strings = Strings::default();
    let ids: Vec<u16> = if !plan.names {
        (1..programs.len()).map(|i| i as u16).collect()
    } else {
        let id = |glyph: &Option<u16>, strings: &mut Strings| {
            let id = glyph.and_then(|g| cff.charset.get(usize::from(g)).copied()).unwrap_or(0);
            if cff.cid { id } else { strings.id(&cff.string(all, id).unwrap_or_default()) }
        };
        plan.glyphs.iter().skip(1).map(|g| id(g, &mut strings)).collect()
    };
    let mut encoding = Vec::new();
    if plan.encoding && !cid {
        // 全用「补充」写：每条是（码，名字编号），不要求字形按码排
        let pairs = (0..256).filter_map(|code| {
            let glyph = cff.encoding.get(code).copied().filter(|g| *g != 0)?;
            Some((code as u8, ids[plan.glyphs.iter().skip(1).position(|g| *g == Some(glyph))?]))
        });
        let pairs: Vec<(u8, u16)> = pairs.take(255).collect();
        encoding = vec![0x80, 0, pairs.len() as u8];
        pairs.iter().for_each(|(code, id)| encoding.extend([*code, (id >> 8) as u8, *id as u8]));
    }

    let codes: Vec<Vec<u8>> = programs
        .into_iter()
        .map(|(width, code, _)| {
            let mut out = Vec::with_capacity(code.len() + 3);
            if width != default {
                write_number(&mut out, width - nominal);
            }
            out.extend(code);
            out
        })
        .collect();
    let mut code_index = Vec::new();
    write_index(&mut code_index, &codes);

    // 开头固定的部分
    let mut top = Vec::new();
    if cid {
        let (registry, ordering) = (strings.id("Adobe"), strings.id("Identity"));
        dict_entry(&mut top, 0x0c1e, &[registry.into(), ordering.into(), 0.0]);
        let last = ids.iter().max().map_or(1, |id| u32::from(*id) + 1);
        if last > 8720 {
            dict_entry(&mut top, 0x0c22, &[last.into()]);
        }
    }
    if let Some(matrix) = cff.matrix.filter(|m| *m != DEFAULT_MATRIX || dicts.iter().any(|d| d.0.is_some())) {
        dict_entry(&mut top, 0x0c07, &matrix);
    }
    if let Some((_, values, _)) = cff.entries(all, &cff.top).iter().find(|e| e.0 == 5 && e.1.len() == 4) {
        dict_entry(&mut top, 5, values);
    }
    let mut string_index = Vec::new();
    write_index(&mut string_index, &strings.0);

    let mut head = vec![1, 0, 4, 4];
    write_index(&mut head, &[name.bytes().filter(|b| b.is_ascii_graphic()).take(127).collect()]);
    // 位置写在顶层字典里，字典的长度又影响位置：算到不变为止
    let mut places = [0usize; 5];
    loop {
        let mut dict = top.clone();
        let [charset, other, code, fonts, private] = places.map(|p| p as f64);
        // 从 1 数起、连着的 CID 就是没有字符集时的默认，但有的程序不认，照写
        dict_entry(&mut dict, 15, &[charset]);
        dict_entry(&mut dict, 17, &[code]);
        if cid {
            dict_entry(&mut dict, 0x0c25, &[other]);
            dict_entry(&mut dict, 0x0c24, &[fonts]);
        } else {
            if plan.encoding {
                dict_entry(&mut dict, 16, &[other]);
            }
            dict_entry(&mut dict, 18, &[dicts[0].1.len() as f64, private]);
        }
        let mut out = head.clone();
        write_index(&mut out, &[dict]);
        out.extend_from_slice(&string_index);
        // 没有公用子程序
        out.extend_from_slice(&[0, 0]);
        let mut next = [0; 5];
        next[0] = out.len();
        out.extend(write_charset(&ids));
        next[1] = out.len();
        out.extend(if cid { write_select(&select) } else { encoding.clone() });
        next[2] = out.len();
        out.extend_from_slice(&code_index);
        next[4] = out.len();
        dicts.iter().for_each(|d| out.extend_from_slice(&d.1));
        next[3] = out.len();
        if cid {
            let mut at = next[4];
            let fonts = dicts.iter().map(|(matrix, private)| {
                let mut dict = Vec::new();
                matrix.iter().for_each(|m| dict_entry(&mut dict, 0x0c07, m));
                dict_entry(&mut dict, 18, &[private.len() as f64, at as f64]);
                at += private.len();
                dict
            });
            write_index(&mut out, &fonts.collect::<Vec<_>>());
        }
        if next == places {
            return Some(out);
        }
        places = next;
    }
}
