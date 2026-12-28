//! 没有现成的 JBIG2 编码器可用，这里按标准的文字写一个逐像素的，专门造各种少见的写法。
//! 设 `RETAINPDF_IMAGE_DUMP=<目录>` 会把造出来的流写出去，好拿别的解码器对照。
use super::generic::At;
use super::*;
use crate::fax::tests::{pack, page, Writer};
use crate::mq::testing::Encoder;
use crate::testing::{mutate, Random};

type Rows = Vec<Vec<bool>>;

fn get(rows: &Rows, x: i64, y: i64) -> usize {
    let row = usize::try_from(y).ok().and_then(|y| rows.get(y));
    usize::from(row.and_then(|r| usize::try_from(x).ok().and_then(|x| r.get(x))).copied().unwrap_or(false))
}

fn paste(out: &mut Rows, part: &Rows, x: i64, y: i64, op: u8) {
    for (py, row) in part.iter().enumerate() {
        for (px, value) in row.iter().enumerate() {
            let (ox, oy) = (x + px as i64, y + py as i64);
            if ox < 0 || oy < 0 || oy >= out.len() as i64 || ox >= out[0].len() as i64 {
                continue;
            }
            let old = &mut out[oy as usize][ox as usize];
            *old = [*old | value, *old & value, *old ^ value, *old == *value, *value][usize::from(op)];
        }
    }
}

const USUAL: [&[At]; 4] = [&[(3, -1), (-3, -1), (2, -2), (-2, -2)], &[(3, -1)], &[(2, -1)], &[(2, -1)]];
const MOVED: [&[At]; 4] = [&[(-6, 0), (-3, -1), (5, -4), (-2, -2)], &[(-5, -2)], &[(9, -1)], &[(-7, 0)]];

/// 按标准的图 3 到图 6 逐个取像素拼上下文，低位在前。
fn generic_context(rows: &Rows, x: i64, y: i64, template: usize, at: &[At]) -> usize {
    let a = |i: usize| (i64::from(at[i].0), i64::from(at[i].1));
    let list: Vec<(i64, i64)> = match template {
        0 => vec![(-1, 0), (-2, 0), (-3, 0), (-4, 0), a(0), (2, -1), (1, -1), (0, -1), (-1, -1), (-2, -1), a(1), a(2), (1, -2), (0, -2), (-1, -2), a(3)],
        1 => vec![(-1, 0), (-2, 0), (-3, 0), a(0), (2, -1), (1, -1), (0, -1), (-1, -1), (-2, -1), (2, -2), (1, -2), (0, -2), (-1, -2)],
        2 => vec![(-1, 0), (-2, 0), a(0), (1, -1), (0, -1), (-1, -1), (-2, -1), (1, -2), (0, -2), (-1, -2)],
        _ => vec![(-1, 0), (-2, 0), (-3, 0), (-4, 0), a(0), (1, -1), (0, -1), (-1, -1), (-2, -1), (-3, -1)],
    };
    list.iter().enumerate().fold(0, |c, (i, (dx, dy))| c | get(rows, x + dx, y + dy) << i)
}

fn encode_generic(mq: &mut Encoder, contexts: &mut [u8], rows: &Rows, template: usize, typical: bool, at: &[At], skip: Option<&Rows>) {
    let mut was = false;
    for (y, row) in rows.iter().enumerate() {
        if typical {
            let same = (0..row.len()).all(|x| get(rows, x as i64, y as i64 - 1) == usize::from(row[x]));
            mq.bit(&mut contexts[[0x9b25, 0x0795, 0xe5, 0x195][template]], u32::from(same != was));
            was = same;
            if same {
                continue;
            }
        }
        for (x, value) in row.iter().enumerate() {
            if skip.is_some_and(|s| s[y][x]) {
                continue;
            }
            mq.bit(&mut contexts[generic_context(rows, x as i64, y as i64, template, at)], u32::from(*value));
        }
    }
}

#[allow(clippy::too_many_arguments)]
fn encode_refine(mq: &mut Encoder, contexts: &mut [u8], rows: &Rows, base: &Rows, dx: i64, dy: i64, template: usize, typical: bool, at: &[At]) {
    let mut was = false;
    for y in 0..rows.len() as i64 {
        let old = |x: i64, y: i64| get(base, x - dx, y - dy);
        let flat = |x: i64| {
            let sum: usize = (0..9).map(|i| old(x + i % 3 - 1, y + i / 3 - 1)).sum();
            sum == 0 || sum == 9
        };
        let width = rows[0].len() as i64;
        let mut same = false;
        if typical {
            same = (0..width).all(|x| !flat(x) || get(rows, x, y) == old(x, y));
            mq.bit(&mut contexts[[0x100, 0x80][template]], u32::from(same != was));
            was = same;
        }
        for x in 0..width {
            if same && flat(x) {
                continue;
            }
            let new = |dx: i64, dy: i64| get(rows, x + dx, y + dy);
            let old = |dx: i64, dy: i64| old(x + dx, y + dy);
            let bits = if template == 0 {
                let a = |i: usize| (i64::from(at[i].0), i64::from(at[i].1));
                vec![new(-1, 0), new(1, -1), new(0, -1), new(a(0).0, a(0).1), old(1, 1), old(0, 1), old(-1, 1), old(1, 0), old(0, 0), old(-1, 0), old(1, -1), old(0, -1), old(a(1).0, a(1).1)]
            } else {
                vec![new(-1, 0), new(1, -1), new(0, -1), new(-1, -1), old(1, 1), old(0, 1), old(1, 0), old(0, 0), old(-1, 0), old(0, -1)]
            };
            let context = bits.iter().enumerate().fold(0, |c, (i, b)| c | b << i);
            mq.bit(&mut contexts[context], new(0, 0) as u32);
        }
    }
}

/// 整数的种类，和解码器里的顺序无关，只用来区分上下文和表。
#[derive(Clone, Copy, PartialEq)]
enum K { Dh, Dw, Ex, Ai, Dt, Fs, Ds, It, Ri, Rdw, Rdh, Rdx, Rdy, Bm, Rs }

struct Out {
    huffman: bool,
    text: String,
    mq: Encoder,
    integers: Vec<[u8; 512]>,
    ids: Vec<u8>,
    id_bits: usize,
    generic: Vec<u8>,
    refine: Vec<u8>,
    /// 各种整数用哪张标准表；0 用 `custom`。
    tables: [usize; 15],
    custom: Vec<u8>,
}

impl Out {
    fn new(huffman: bool, symbols: usize) -> Self {
        let id_bits = (0..).find(|b| 1usize << b >= symbols).unwrap();
        Self {
            huffman,
            text: String::new(),
            mq: Encoder::new(),
            integers: vec![[0; 512]; 15],
            ids: vec![0; 1 << id_bits],
            id_bits: if huffman { id_bits.max(1) } else { id_bits },
            generic: vec![0; 1 << 16],
            refine: vec![0; 1 << 13],
            tables: [4, 3, 1, 1, 11, 6, 8, 0, 0, 15, 15, 15, 15, 1, 1],
            custom: Vec::new(),
        }
    }

    fn int(&mut self, kind: K, value: Option<i32>) {
        if self.huffman {
            let table = match self.tables[kind as usize] {
                0 => Table::parse(&self.custom).unwrap(),
                number => Table::standard(number),
            };
            self.text += &table.write(value);
            return;
        }
        let size = value.unwrap_or(0).unsigned_abs();
        let sign = u32::from(value.is_none_or(|v| v < 0));
        let (prefix, bits, base) = [(0b0, 2, 0), (0b10, 4, 4), (0b110, 6, 20), (0b1110, 8, 84), (0b11110, 12, 340), (0b11111, 32, 4436)]
            .into_iter()
            .rev()
            .find(|r| size >= r.2)
            .unwrap();
        let prefix_bits = [2, 4, 6, 8, 12].iter().position(|b| *b == bits).map_or(5, |i| i + 1);
        let mut text = format!("{sign}{prefix:0prefix_bits$b}");
        text += &format!("{:0width$b}", size - base, width = bits);
        let mut previous = 1usize;
        for bit in text.bytes().map(|b| usize::from(b - b'0')) {
            self.mq.bit(&mut self.integers[kind as usize][previous], bit as u32);
            previous = if previous < 256 { previous << 1 | bit } else { (previous << 1 | bit) & 511 | 256 };
        }
    }

    fn id(&mut self, id: usize) {
        if self.huffman {
            self.text += &format!("{id:0width$b}", width = self.id_bits);
            return;
        }
        let mut previous = 1;
        for shift in (0..self.id_bits).rev() {
            let bit = id >> shift & 1;
            self.mq.bit(&mut self.ids[previous], bit as u32);
            previous = previous << 1 | bit;
        }
    }

    fn align(&mut self) {
        while self.text.len() % 8 > 0 {
            self.text.push('0');
        }
    }

    fn bytes(&mut self, data: &[u8]) {
        self.align();
        data.iter().for_each(|b| self.text += &format!("{b:08b}"));
    }

    fn refined(&mut self, rows: &Rows, base: &Rows, dx: i64, dy: i64, template: usize, at: &[At]) {
        if self.huffman {
            let mut mq = Encoder::new();
            encode_refine(&mut mq, &mut self.refine, rows, base, dx, dy, template, false, at);
            let data = mq.finish();
            self.int(K::Rs, Some(data.len() as i32));
            self.bytes(&data);
        } else {
            encode_refine(&mut self.mq, &mut self.refine, rows, base, dx, dy, template, false, at);
        }
    }

    fn finish(self) -> Vec<u8> {
        if self.huffman { Writer(self.text).bytes() } else { self.mq.finish() }
    }
}

struct Layout {
    strip_bits: u32,
    corner: usize,
    transposed: bool,
    op: u8,
    offset: i32,
    /// 细化模板；没有就不细化。
    refine: Option<usize>,
    at: Vec<At>,
}

impl Layout {
    fn plain() -> Self {
        Self { strip_bits: 0, corner: 1, transposed: false, op: 0, offset: 0, refine: None, at: vec![(-1, -1), (-1, -1)] }
    }
}

/// 随机摆放一些符号，边编码边把结果画到 `page` 上。
fn encode_text(out: &mut Out, layout: &Layout, symbols: &[Rows], strips: &[usize], page: &mut Rows, random: &mut Random) {
    let step = 1i64 << layout.strip_bits;
    out.int(K::Dt, Some(1));
    let (mut strip, mut first) = (-step, 0i64);
    for (index, count) in strips.iter().enumerate() {
        let dt = if index == 0 { 2 } else { 1 + random.below(20) as i64 / step };
        out.int(K::Dt, Some(dt as i32));
        strip += dt * step;
        let dfs = if index == 0 { 5 } else { random.below(9) as i64 - 4 };
        out.int(K::Fs, Some(dfs as i32));
        first += dfs;
        let mut s = first;
        for item in 0..*count {
            if item > 0 {
                let gap = random.below(12) as i64 - 2;
                out.int(K::Ds, Some(gap as i32));
                s += gap + i64::from(layout.offset);
            }
            let mut t = strip;
            if layout.strip_bits > 0 {
                let within = random.below(step as usize);
                t += within as i64;
                if out.huffman {
                    out.text += &format!("{within:0width$b}", width = layout.strip_bits as usize);
                } else {
                    out.int(K::It, Some(within as i32));
                }
            }
            let id = random.below(symbols.len());
            out.id(id);
            let mut symbol = symbols[id].clone();
            if let Some(template) = layout.refine {
                let refine = random.below(2) == 1;
                if out.huffman {
                    out.text += if refine { "1" } else { "0" };
                } else {
                    out.int(K::Ri, Some(i32::from(refine)));
                }
                if refine {
                    let [dw, dh, dx, dy] = [0; 4].map(|_| random.below(5) as i32 - 2);
                    let (width, height) = ((symbol[0].len() as i32 + dw).max(1), (symbol.len() as i32 + dh).max(1));
                    let (dw, dh) = (width - symbol[0].len() as i32, height - symbol.len() as i32);
                    let (rx, ry) = (i64::from(dx + (dw >> 1)), i64::from(dy + (dh >> 1)));
                    let mut new = vec![vec![false; width as usize]; height as usize];
                    paste(&mut new, &symbol, rx, ry, 0);
                    new[height as usize / 2][width as usize / 2] ^= true;
                    for (kind, value) in [(K::Rdw, dw), (K::Rdh, dh), (K::Rdx, dx), (K::Rdy, dy)] {
                        out.int(kind, Some(value));
                    }
                    out.refined(&new, &symbol, rx, ry, template, &layout.at);
                    symbol = new;
                }
            }
            let (w, h) = (symbol[0].len() as i64 - 1, symbol.len() as i64 - 1);
            // 表 6：参考角落在 (s, t) 上，走的方向上从前角进、后角出。
            let (x, y) = match (layout.transposed, layout.corner) {
                (false, 0) => (s, t - h),
                (false, 1) => (s, t),
                (false, 2) => (s, t - h),
                (false, _) => (s, t),
                (true, 0) => (t, s),
                (true, 1) => (t, s),
                (true, 2) => (t - w, s),
                (true, _) => (t - w, s),
            };
            paste(page, &symbol, x, y, layout.op);
            s += if layout.transposed { h } else { w };
        }
        out.int(K::Ds, None);
    }
}

fn be32(values: &[usize]) -> Vec<u8> {
    values.iter().flat_map(|v| (*v as u32).to_be_bytes()).collect()
}

fn at_bytes(at: &[At]) -> Vec<u8> {
    at.iter().flat_map(|(x, y)| [*x as u8, *y as u8]).collect()
}

fn segment(number: usize, kind: u8, refers: &[u8], body: &[u8]) -> Vec<u8> {
    let mut out = be32(&[number]);
    out.push(kind);
    if refers.len() > 4 {
        out.extend(be32(&[7 << 29 | refers.len()]));
        out.extend(vec![0; (refers.len() + 8) / 8]);
    } else {
        out.push((refers.len() as u8) << 5);
    }
    out.extend(refers);
    out.push(1);
    out.extend(be32(&[body.len()]));
    [out, body.to_vec()].concat()
}

fn page_info(width: usize, height: usize, flags: u8, stripes: u16) -> Vec<u8> {
    let body = [be32(&[width, height, 0, 0]), vec![flags], stripes.to_be_bytes().to_vec()].concat();
    segment(0, 48, &[], &body)
}

fn region(rows: &Rows, x: i32, y: i32, op: u8) -> Vec<u8> {
    [be32(&[rows[0].len(), rows.len(), x as u32 as usize, y as u32 as usize]), vec![op]].concat()
}

fn generic_body(rows: &Rows, template: usize, typical: bool, at: &[At]) -> Vec<u8> {
    let mut mq = Encoder::new();
    encode_generic(&mut mq, &mut vec![0; 1 << 16], rows, template, typical, at, None);
    [vec![(template << 1 | usize::from(typical) << 3) as u8], at_bytes(at), mq.finish()].concat()
}

fn blank(width: usize, height: usize) -> Rows {
    vec![vec![false; width]; height]
}

/// 几个大小不一的符号，按高度从小到大。
fn letters(count: usize, seed: u64) -> Vec<Rows> {
    let mut random = Random(seed);
    let mut list: Vec<Rows> = (0..count).map(|i| page(3 + random.below(14), 4 + i / 3 * 2, seed + i as u64 * 7)).collect();
    list.iter_mut().for_each(|rows| rows[0][0] = true);
    list
}

/// 每组高度相同的符号。
fn classes(symbols: &[Rows]) -> Vec<&[Rows]> {
    symbols.chunk_by(|a, b| a.len() == b.len()).collect()
}

/// 编码完按高度分组的符号，导出全部新符号。`old` 是继承来的个数。
fn export(out: &mut Out, old: usize, new: usize) {
    out.int(K::Ex, Some(old as i32));
    out.int(K::Ex, Some(new as i32));
}

struct Case {
    name: String,
    globals: Vec<u8>,
    data: Vec<u8>,
    rows: Rows,
}

fn plain_dictionary(symbols: &[Rows], template: usize, at: &[At]) -> Vec<u8> {
    let mut out = Out::new(false, symbols.len());
    let mut height = 0;
    for class in classes(symbols) {
        out.int(K::Dh, Some(class[0].len() as i32 - height));
        height = class[0].len() as i32;
        let mut width = 0;
        for symbol in class {
            out.int(K::Dw, Some(symbol[0].len() as i32 - width));
            width = symbol[0].len() as i32;
            encode_generic(&mut out.mq, &mut out.generic, symbol, template, false, at, None);
        }
        out.int(K::Dw, None);
    }
    export(&mut out, 0, symbols.len());
    let head = ((template << 10) as u16).to_be_bytes().to_vec();
    [head, at_bytes(at), be32(&[symbols.len(), symbols.len()]), out.finish()].concat()
}

fn text_flags(layout: &Layout, huffman: bool) -> Vec<u8> {
    let flags = usize::from(huffman)
        | usize::from(layout.refine.is_some()) << 1
        | (layout.strip_bits as usize) << 2
        | layout.corner << 4
        | usize::from(layout.transposed) << 6
        | usize::from(layout.op) << 7
        | (layout.offset as usize & 31) << 10
        | layout.refine.unwrap_or(0) << 15;
    (flags as u16).to_be_bytes().to_vec()
}

fn refine_at(layout: &Layout) -> Vec<u8> {
    if layout.refine == Some(0) { at_bytes(&layout.at) } else { Vec::new() }
}

fn cases() -> Vec<Case> {
    let mut list = Vec::new();
    let mut add = |name: String, globals: Vec<u8>, data: Vec<Vec<u8>>, rows: Rows| {
        list.push(Case { name, globals, data: data.concat(), rows });
    };
    let mut random = Random(77);
    let picture = page(83, 60, 21);
    let (width, height) = (83, 60);
    let info = page_info(width, height, 0, 0);

    for template in 0..4 {
        for typical in [false, true] {
            for (label, at) in [("usual", USUAL[template]), ("moved", MOVED[template])] {
                let body = [region(&picture, 0, 0, 0), generic_body(&picture, template, typical, at)].concat();
                add(format!("generic-{template}-{typical}-{label}"), vec![], vec![info.clone(), segment(1, 38, &[], &body)], picture.clone());
            }
        }
    }
    let mut mmr = Writer::default();
    let mut above = vec![false; width];
    for row in &picture {
        mmr.line_2d(row, &above);
        above.clone_from(row);
    }
    let body = [region(&picture, 0, 0, 0), vec![1], mmr.bytes()].concat();
    add("generic-mmr".into(), vec![], vec![info.clone(), segment(1, 39, &[], &body)], picture.clone());
    // 不写长度的通用区域，后面还有别的段。
    let mut open = segment(1, 38, &[], &[region(&picture, 0, 0, 0), generic_body(&picture, 0, false, USUAL[0]), be32(&[height])].concat());
    open[7..11].fill(0xff);
    add("generic-open".into(), vec![], vec![info.clone(), open, segment(2, 49, &[], &[])], picture.clone());

    // 页面：底色、各种叠加方式、偏移、分条带且高度未知。
    let small = page(40, 30, 5);
    for op in 0..5 {
        let mut expected = vec![vec![true; width]; height];
        let mut data = vec![page_info(width, height, 4 | 0x40, 0)];
        for (i, (x, y, op)) in [(0, 0, 4), (13, 7, op), (-5, 45, op), (60, -9, op)].into_iter().enumerate() {
            let part = if i == 0 { &picture } else { &small };
            data.push(segment(i + 1, 38, &[], &[region(part, x, y, op), generic_body(part, 2, false, USUAL[2])].concat()));
            paste(&mut expected, part, x.into(), y.into(), op);
        }
        add(format!("page-op{op}"), vec![], data, expected);
    }
    let (top, bottom) = picture.split_at(25);
    let part = |rows: &[Vec<bool>], y| [region(&rows.to_vec(), 0, y, 0), generic_body(&rows.to_vec(), 1, true, USUAL[1])].concat();
    let data = vec![
        page_info(width, 0xffff_ffff, 0, 0x8000 | 35),
        segment(1, 38, &[], &part(top, 0)),
        segment(2, 50, &[], &be32(&[24])),
        segment(3, 38, &[], &part(bottom, 25)),
        segment(4, 50, &[], &be32(&[59])),
    ];
    add("page-stripes".into(), vec![], data, picture.clone());

    // 细化区域：照中间区域改，或照页面改。
    let mut changed = picture.clone();
    (0..40).for_each(|_| changed[random.below(height)][random.below(width)] ^= true);
    for template in 0..2 {
        for typical in [false, true] {
            for at in [[(-1i8, -1i8), (-1i8, -1i8)], [(-3, -2), (4, 2)]] {
                if template == 1 && at[0].0 == -3 {
                    continue;
                }
                let mut mq = Encoder::new();
                encode_refine(&mut mq, &mut vec![0; 1 << 13], &changed, &picture, 0, 0, template, typical, &at);
                let ats = if template == 0 { at_bytes(&at) } else { vec![] };
                let flags = vec![(template | usize::from(typical) << 1) as u8];
                let source = [region(&picture, 0, 0, 0), generic_body(&picture, 0, false, USUAL[0])].concat();
                for stored in [false, true] {
                    let refine = [region(&changed, 0, 0, 4), flags.clone(), ats.clone(), mq_clone(&changed, &picture, template, typical, &at)].concat();
                    let refers: &[u8] = if stored { &[1] } else { &[] };
                    let data = vec![info.clone(), segment(1, if stored { 36 } else { 38 }, &[], &source), segment(2, 42, refers, &refine)];
                    add(format!("refine-{template}-{typical}-{}-{stored}", at[0].0), vec![], data, changed.clone());
                }
            }
        }
    }

    // 算术编码的符号字典加文本区域。
    let symbols = letters(10, 31);
    for template in 0..4 {
        for (label, at) in [("usual", USUAL[template]), ("moved", MOVED[template])] {
            let mut out = Out::new(false, 10);
            let mut expected = blank(width, height);
            let layout = Layout::plain();
            encode_text(&mut out, &layout, &symbols, &[4, 3, 5], &mut expected, &mut random);
            let body = [region(&expected, 0, 0, 0), text_flags(&layout, false), be32(&[12]), out.finish()].concat();
            let globals = segment(1, 0, &[], &plain_dictionary(&symbols, template, at));
            add(format!("symbols-{template}-{label}"), globals, vec![info.clone(), segment(2, 6, &[1], &body)], expected);
        }
    }
    for corner in 0..4 {
        for transposed in [false, true] {
            for (strip_bits, offset, refine, op) in [(0, 0, None, 0), (2, -3, Some(0), 2), (3, 5, Some(1), 0), (1, 0, Some(0), 1)] {
                let mut at = vec![(-1, -1), (-1, -1)];
                if strip_bits == 1 {
                    at = vec![(-2, -1), (2, 1)];
                }
                let layout = Layout { strip_bits, corner, transposed, op, offset, refine, at };
                for huffman in [false, true] {
                    let mut out = Out::new(huffman, 10);
                    let mut expected = blank(width, height);
                    let mut choices = Vec::new();
                    if huffman {
                        // 10 个符号一律 4 位码长：先写 35 个游程码长，再写每个符号的码长。
                        let pick: usize = [0, 0b01_01_01_01_01_01_01, 0b10_10_00, 0b01_01_01_01_00_01_00][strip_bits as usize];
                        choices = (pick as u16).to_be_bytes().to_vec();
                        let slot = |shift: usize, tables: &[usize]| tables[pick >> shift & 3];
                        out.tables[K::Fs as usize] = slot(0, &[6, 7]);
                        out.tables[K::Ds as usize] = slot(2, &[8, 9, 10]);
                        out.tables[K::Dt as usize] = slot(4, &[11, 12, 13]);
                        for (i, kind) in [K::Rdw, K::Rdh, K::Rdx, K::Rdy].into_iter().enumerate() {
                            out.tables[kind as usize] = slot(6 + 2 * i, &[14, 15]);
                        }
                        out.text += &format!("{:0>16}{:0>4}{:0<120}", "", "1", "");
                        out.text += &"0".repeat(10);
                        out.align();
                    }
                    encode_text(&mut out, &layout, &symbols, &[3, 2, 4], &mut expected, &mut random);
                    let head = [region(&expected, 0, 0, 0), text_flags(&layout, huffman), choices, refine_at(&layout)].concat();
                    let body = [head, be32(&[9]), out.finish()].concat();
                    let globals = segment(1, 0, &[], &plain_dictionary(&symbols, 0, USUAL[0]));
                    let name = format!("text-{corner}-{transposed}-{strip_bits}-{huffman}");
                    add(name, globals, vec![info.clone(), segment(2, 7, &[1], &body)], expected);
                }
            }
        }
    }

    // 字典套字典：第二个字典照着第一个细化，单个的和拼起来的都有；第三个接着用第二个的上下文。
    for (huffman, rounds) in [(false, 1), (false, 2), (true, 1)] {
        for template in 0..2 {
            let first = letters(5, 41);
            let layout = Layout { refine: Some(template), ..Layout::plain() };
            let mut all = first.clone();
            let mut out = Out::new(huffman, 5 + 4);
            let mut body = Vec::new();
            for round in 0..rounds {
                let old = all.len();
                if round == 1 {
                    let (generic, refine) = (out.generic, out.refine);
                    out = Out { generic, refine, ..Out::new(huffman, old + 4) };
                }
                let mut height = 0;
                for index in 0..4 {
                    let rows = 8 + index * 3;
                    out.int(K::Dh, Some(rows as i32 - height));
                    height = rows as i32;
                    let mut symbol = blank(14, rows);
                    out.int(K::Dw, Some(14));
                    if index % 2 == 0 {
                        out.int(K::Ai, Some(1));
                        let id = random.below(all.len());
                        out.id(id);
                        paste(&mut symbol, &all[id], 1, 2, 0);
                        symbol[5][5] ^= true;
                        out.int(K::Rdx, Some(1));
                        out.int(K::Rdy, Some(2));
                        out.refined(&symbol, &all[id], 1, 2, template, &layout.at);
                    } else {
                        out.int(K::Ai, Some(3));
                        encode_text(&mut out, &layout, &all, &[2, 1], &mut symbol, &mut random);
                    }
                    all.push(symbol);
                    out.int(K::Dw, None);
                }
                export(&mut out, old, 4);
                let flags = usize::from(huffman) * 0x11 | 2 | template << 12 | [0, 0, 0x200, 0x300][rounds + round - usize::from(rounds == 1)];
                let head = [(flags as u16).to_be_bytes().to_vec(), if huffman { vec![] } else { at_bytes(USUAL[0]) }, refine_at(&layout), be32(&[4, 4])];
                let fresh = Out { generic: out.generic.clone(), refine: out.refine.clone(), ..Out::new(huffman, 1) };
                body.push([head.concat(), std::mem::replace(&mut out, fresh).finish()].concat());
            }
            let mut text = Out::new(false, all.len());
            let mut expected = blank(width, height);
            encode_text(&mut text, &Layout::plain(), &all, &[4, 4, 3], &mut expected, &mut random);
            let text = [region(&expected, 0, 0, 0), text_flags(&Layout::plain(), false), be32(&[11]), text.finish()].concat();
            let mut data = vec![info.clone(), segment(1, 0, &[], &plain_dictionary(&first, 0, USUAL[0])), segment(2, 0, &[1], &body[0])];
            if rounds == 1 {
                data.push(segment(9, 6, &[1, 2], &text));
            } else {
                data.push(segment(3, 0, &[1, 2], &body[1]));
                data.push(segment(9, 6, &[1, 2, 3], &text));
            }
            add(format!("aggregate-{huffman}-{rounds}-{template}"), vec![], data, expected);
        }
    }

    // 哈夫曼编码的符号字典：一组符号一条，MMR 或不压缩；标准表和自带表。
    for raw in [false, true] {
        for custom in [false, true] {
            // 自带表：-5..=250 直接 8 位，两头开口，带外值。
            let table = Writer(format!("{:08b}{:032b}{:032b}00100001000010011011", 0b0111_0101, -5i32, 251)).bytes();
            let mut out = Out::new(true, symbols.len());
            out.custom = table.clone();
            if custom {
                [K::Dh, K::Dw, K::Bm].iter().for_each(|k| out.tables[*k as usize] = 0);
            }
            let mut height = 0;
            for class in classes(&symbols) {
                out.int(K::Dh, Some(class[0].len() as i32 - height));
                height = class[0].len() as i32;
                let mut width = 0;
                for symbol in class {
                    out.int(K::Dw, Some(symbol[0].len() as i32 - width));
                    width = symbol[0].len() as i32;
                }
                out.int(K::Dw, None);
                let strip: Rows = (0..class[0].len()).map(|y| class.iter().flat_map(|s| s[y].clone()).collect()).collect();
                if raw {
                    out.int(K::Bm, Some(0));
                    out.bytes(&pack(&strip));
                } else {
                    let mut mmr = Writer::default();
                    let mut above = vec![false; strip[0].len()];
                    for row in &strip {
                        mmr.line_2d(row, &above);
                        above.clone_from(row);
                    }
                    let data = mmr.bytes();
                    out.int(K::Bm, Some(data.len() as i32));
                    out.bytes(&data);
                }
            }
            export(&mut out, 0, symbols.len());
            let flags: u16 = if custom { 1 | 3 << 2 | 3 << 4 | 1 << 6 } else { 1 | 1 << 4 };
            let dictionary = [flags.to_be_bytes().to_vec(), be32(&[10, 10]), out.finish()].concat();
            let mut text = Out::new(false, 10);
            let mut expected = blank(width, height as usize * 4);
            encode_text(&mut text, &Layout::plain(), &symbols, &[4, 5], &mut expected, &mut random);
            let text = [region(&expected, 0, 0, 0), text_flags(&Layout::plain(), false), be32(&[9]), text.finish()].concat();
            let mut data = vec![page_info(width, expected.len(), 0, 0)];
            (4..7).filter(|_| custom).for_each(|n| data.push(segment(n, 53, &[], &table)));
            data.push(segment(7, 0, if custom { &[4, 5, 6] } else { &[] }, &dictionary));
            data.push(segment(8, 6, &[7], &text));
            add(format!("huffman-{raw}-{custom}"), vec![], data, expected);
        }
    }

    // 半色调：九个 5×4 的图案，正的和斜的网格。
    let patterns: Vec<Rows> = (0..9).map(|i| (0..4).map(|y| (0..5).map(|x| (x * 3 + y * 7) % 9 < i).collect()).collect()).collect();
    let strip: Rows = (0..4).map(|y| patterns.iter().flat_map(|p| p[y].clone()).collect()).collect();
    for template in 0..5 {
        for (skip, slope, op) in [(false, 0, 0), (false, 0, 3), (true, 300, 2), (true, 0, 0), (true, 0, 3)] {
            let at: Vec<At> = [(-5, 0), (-3, -1), (2, -2), (-2, -2)][..at_count(template.min(3))].to_vec();
            let lines = |rows: &Rows| {
                let mut mmr = Writer::default();
                let mut above = vec![false; rows[0].len()];
                for row in rows {
                    mmr.line_2d(row, &above);
                    above.clone_from(row);
                }
                mmr.0 += "000000000001000000000001";
                mmr.bytes()
            };
            let is_mmr = template == 4;
            if is_mmr && skip {
                continue;
            }
            let mut mq = Encoder::new();
            encode_generic(&mut mq, &mut vec![0; 1 << 16], &strip, template.min(3), false, &at, None);
            let coded = if is_mmr { lines(&strip) } else { mq.finish() };
            let flag = if is_mmr { 1 } else { template << 1 } as u8;
            let dictionary = [vec![flag, 5, 4], be32(&[8]), coded].concat();
            let (columns, rows, x0, y0, step_x, step_y) = (19usize, 17usize, -900i64, 500i64, 5 * 256i64, slope);
            let place = |m: usize, n: usize| {
                let (m, n) = (m as i64, n as i64);
                ((x0 + m * step_y + n * step_x) >> 8, (y0 + m * step_x - n * step_y) >> 8)
            };
            let hidden: Rows = (0..rows)
                .map(|m| (0..columns).map(|n| place(m, n)).map(|(x, y)| x + 5 <= 0 || x >= 83 || y + 4 <= 0 || y >= 60).collect())
                .collect();
            let gray: Vec<Vec<usize>> = (0..rows)
                .map(|m| (0..columns).map(|n| if skip && hidden[m][n] { 0 } else { (m + n * n / 7) % 9 }).collect())
                .collect();
            let mut expected = vec![vec![op == 3; width]; height];
            for m in 0..rows {
                for n in 0..columns {
                    let (x, y) = place(m, n);
                    paste(&mut expected, &patterns[gray[m][n]], x, y, op);
                }
            }
            let mut mq = Encoder::new();
            let mut contexts = vec![0; 1 << 16];
            let mut coded = Vec::new();
            let mut at = USUAL[template.min(3)].to_vec();
            at[0].0 = if template <= 1 { 3 } else { 2 };
            for plane in (0..4).rev() {
                let bits: Rows = gray.iter().map(|r| r.iter().map(|v| (v ^ v >> 1) >> plane & 1 == 1).collect()).collect();
                if is_mmr {
                    coded.extend(lines(&bits));
                } else {
                    encode_generic(&mut mq, &mut contexts, &bits, template, false, &at, skip.then_some(&hidden));
                }
            }
            if !is_mmr {
                coded = mq.finish();
            }
            let flags = flag | u8::from(skip) << 3 | op << 4 | u8::from(op == 3) << 7;
            let numbers = [be32(&[columns, rows, x0 as u32 as usize, y0 as usize]), be32(&[(step_x << 16 | step_y) as usize])].concat();
            let body = [region(&expected, 0, 0, 0), vec![flags], numbers, coded].concat();
            let data = vec![info.clone(), segment(1, 16, &[], &dictionary), segment(2, 22, &[1], &body)];
            add(format!("halftone-{template}-{skip}-{slope}-{op}"), vec![], data, expected);
        }
    }
    list
}

fn mq_clone(rows: &Rows, base: &Rows, template: usize, typical: bool, at: &[At]) -> Vec<u8> {
    let mut mq = Encoder::new();
    encode_refine(&mut mq, &mut vec![0; 1 << 13], rows, base, 0, 0, template, typical, at);
    mq.finish()
}

/// 行尾凑整字节的几位不比。
fn same(bitmap: &Bitmap, expected: &[u8]) -> bool {
    bitmap.to_image() == Bitmap { data: expected.to_vec(), ..bitmap.clone() }.to_image()
}

#[test]
fn every_feature_decodes() {
    let dump = std::env::var("RETAINPDF_IMAGE_DUMP");
    let mut wrong = Vec::new();
    for case in cases() {
        let expected: Vec<u8> = pack(&case.rows).iter().map(|b| !b).collect();
        if let Ok(dir) = &dump {
            std::fs::write(format!("{dir}/{}.jb2", case.name), &case.data).unwrap();
            std::fs::write(format!("{dir}/{}.glob", case.name), &case.globals).unwrap();
            let head = format!("{} {}\n", case.rows[0].len(), case.rows.len());
            std::fs::write(format!("{dir}/{}.want", case.name), [head.as_bytes(), &expected].concat()).unwrap();
        }
        match decode(&case.data, &case.globals).map(|(bitmap, complete)| (bitmap.height, bitmap, complete)) {
            Ok((height, bitmap, true)) if same(&bitmap, &expected) && height == case.rows.len() => {}
            Ok((_, _, complete)) => wrong.push(format!("{} 像素不对 {complete}", case.name)),
            Err(error) => wrong.push(format!("{} {error}", case.name)),
        }
    }
    assert!(wrong.is_empty(), "{}", wrong.join("\n"));
}

#[test]
fn bad_input() {
    assert!(decode(&[], &[]).is_err());
    let huge = [page_info(1 << 30, 1 << 30, 0, 0)].concat();
    assert_eq!(decode(&huge, &[]).unwrap_err(), Error::TooLarge);
    // 小数据要求解很大的图，反复来：靠工夫上限停下。
    let big = [be32(&[60000, 5000, 0, 0]), vec![0, 0b1000], at_bytes(USUAL[0]), vec![0; 4]].concat();
    let many = [page_info(100, 100, 0, 0), (1..200).flat_map(|n| segment(n, 38, &[], &big)).collect()].concat();
    assert!(!decode(&many, &[]).unwrap().1);
    for (i, case) in cases().iter().enumerate() {
        mutate(&case.data, 12, i as u64 + 1, |data| drop(decode(data, &case.globals)));
        if !case.globals.is_empty() {
            mutate(&case.globals, 12, i as u64 + 1, |globals| drop(decode(&case.data, globals)));
        }
    }
}
