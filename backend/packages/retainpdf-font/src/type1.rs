//! Type 1 字体（PFA、PFB，PDF 里的 FontFile）。
use crate::encoding::STANDARD;
use crate::outline::{Matrix, Outline, Pen};
use crate::read::{from, u8, uint};
use std::collections::HashMap;

#[derive(Debug, Default)]
pub(crate) struct Type1 {
    pub name: String,
    pub matrix: Option<Matrix>,
    pub style: crate::Style,
    /// 码到字形名；`None` 是标准编码。
    encoding: Option<Vec<String>>,
    subrs: Vec<Vec<u8>>,
    pub glyphs: Vec<(String, Vec<u8>)>,
    index: HashMap<String, usize>,
}

fn is_space(b: u8) -> bool {
    matches!(b, b' ' | b'\t' | b'\r' | b'\n' | 0 | 12)
}

/// PostScript 的词，按需要的程度切：名字、数字、括号，字符串整个跳过。
#[derive(Clone)]
struct Words<'a> {
    data: &'a [u8],
    at: usize,
}

impl<'a> Iterator for Words<'a> {
    type Item = &'a [u8];

    fn next(&mut self) -> Option<&'a [u8]> {
        loop {
            while u8(self.data, self.at).is_some_and(is_space) {
                self.at += 1;
            }
            match u8(self.data, self.at)? {
                b'%' => self.at += from(self.data, self.at).iter().position(|b| matches!(b, b'\r' | b'\n')).unwrap_or(self.data.len()),
                b'(' => {
                    let mut depth = 0usize;
                    while let Some(b) = u8(self.data, self.at) {
                        self.at += 1;
                        match b {
                            b'\\' => self.at += 1,
                            b'(' => depth += 1,
                            b')' => depth -= 1,
                            _ => {}
                        }
                        if depth == 0 {
                            break;
                        }
                    }
                }
                _ => break,
            }
        }
        let start = self.at;
        self.at += 1;
        if !b"[]{}".contains(&self.data[start]) {
            while u8(self.data, self.at).is_some_and(|b| !is_space(b) && !b"[]{}()/%".contains(&b)) {
                self.at += 1;
            }
        }
        Some(&self.data[start..self.at])
    }
}

fn number(word: &[u8]) -> Option<f64> {
    std::str::from_utf8(word).ok()?.parse().ok().filter(|v: &f64| v.is_finite())
}

/// 编码表里的码，可以写成别的进制：`8#101`。
fn code_number(word: &[u8]) -> Option<usize> {
    let word = std::str::from_utf8(word).ok()?;
    match word.split_once('#') {
        Some((base, digits)) => usize::from_str_radix(digits, base.parse().ok().filter(|b| (2..=36).contains(b))?).ok(),
        None => word.parse().ok(),
    }
}

fn latin(data: &[u8]) -> String {
    data.iter().map(|b| *b as char).collect()
}

fn find(data: &[u8], needle: &[u8]) -> Option<usize> {
    data.windows(needle.len()).position(|w| w == needle)
}

/// 去掉 PFB 的分段头。
fn unwrap_pfb(data: &[u8]) -> Vec<u8> {
    let mut out = Vec::with_capacity(data.len());
    let mut at = 0;
    while let (Some(128), Some(1 | 2)) = (u8(data, at), u8(data, at + 1)) {
        let Some(length) = uint(data, at + 2, 4).map(|v| (v as u32).swap_bytes() as usize) else { break };
        let rest = from(data, at + 6);
        out.extend_from_slice(&rest[..length.min(rest.len())]);
        at = at.saturating_add(6).saturating_add(length);
    }
    out
}

fn decrypt(data: impl Iterator<Item = u8>, mut key: u16, skip: usize) -> Vec<u8> {
    data.map(|cipher| {
        let plain = cipher ^ (key >> 8) as u8;
        key = (u16::from(cipher).wrapping_add(key)).wrapping_mul(52845).wrapping_add(22719);
        plain
    })
    .skip(skip)
    .collect()
}

/// 加密的那一半。二进制和十六进制两种写法都认；本来就没加密的原样用。
fn private_part(data: &[u8]) -> Vec<u8> {
    let start = data.iter().position(|b| !is_space(*b)).unwrap_or(0);
    let hex = |b: &u8| (*b as char).to_digit(16).map(|v| v as u8);
    let head = &data[start..data.len().min(start + 4)];
    if head.iter().all(|b| hex(b).is_some()) {
        let digits: Vec<u8> = data[start..].iter().filter(|b| !is_space(**b)).map_while(hex).collect();
        return decrypt(digits.chunks_exact(2).map(|c| c[0] << 4 | c[1]), 55665, 4);
    }
    // eexec 后面只该有一个空白；数据的头一个字节碰巧也像空白时不能多跳
    let start = match data {
        [b'\r', b'\n', ..] => 2,
        [b' ' | b'\r' | b'\n' | b'\t', ..] => 1,
        _ => 0,
    };
    let plain = decrypt(data[start..].iter().copied(), 55665, 4);
    if find(&plain, b"/CharStrings").is_none() {
        let other = decrypt(data.iter().copied().skip_while(|b| is_space(*b)), 55665, 4);
        if find(&other, b"/CharStrings").is_some() {
            return other;
        }
        if find(data, b"/CharStrings").is_some() {
            return data.to_vec();
        }
    }
    plain
}

impl Type1 {
    pub fn parse(data: &[u8]) -> Option<Self> {
        let pfb;
        let data = if data.first() == Some(&128) {
            pfb = unwrap_pfb(data);
            &pfb[..]
        } else {
            data
        };
        let split = find(data, b"eexec").map_or(data.len(), |i| i + 5);
        let (clear, secret) = data.split_at(split);
        let mut font = Self::default();
        font.read_clear(clear);
        let private = if secret.is_empty() { clear.to_vec() } else { private_part(secret) };
        font.read_private(&private);
        if font.glyphs.is_empty() {
            return None;
        }
        font.index = font.glyphs.iter().enumerate().rev().map(|(i, g)| (g.0.clone(), i)).collect();
        Some(font)
    }

    fn read_clear(&mut self, data: &[u8]) {
        let mut words = Words { data, at: 0 };
        while let Some(word) = words.next() {
            match word {
                b"/Weight" => {
                    let text = from(data, words.at).trim_ascii_start().strip_prefix(b"(").unwrap_or(b"");
                    let end = text.iter().position(|b| *b == b')').unwrap_or(0);
                    self.style.bold = crate::Style::heavy(&latin(&text[..end]));
                }
                b"/ItalicAngle" => self.style.italic = words.next().and_then(number).is_some_and(|angle| angle != 0.0),
                b"/isFixedPitch" => self.style.fixed_pitch = words.next() == Some(b"true"),
                b"/FontName" => self.name = words.next().map_or(String::new(), |w| latin(w.strip_prefix(b"/").unwrap_or(w))),
                b"/FontMatrix" => {
                    let values: Vec<f64> = words.clone().skip(1).map_while(number).take(6).collect();
                    self.matrix = values.try_into().ok().filter(|m: &Matrix| m[0] * m[3] - m[1] * m[2] != 0.0).or(self.matrix);
                }
                b"/Encoding" => self.read_encoding(&mut words),
                _ => {}
            }
        }
    }

    fn read_encoding(&mut self, words: &mut Words<'_>) {
        let Some(first) = words.next() else { return };
        if first == b"StandardEncoding" {
            return;
        }
        let mut table = vec![String::new(); 256];
        if first == b"[" {
            // 直接列出名字的写法
            for (slot, word) in table.iter_mut().zip(words.map_while(|w| w.strip_prefix(b"/"))) {
                *slot = latin(word);
            }
        } else {
            // 通常是一串 `dup 码 /名字 put`；老的 CM 字体还会成段地抄：`dup dup 161 10 getinterval 0 exch putinterval`
            let mut last: [&[u8]; 4] = [b""; 4];
            let mut copied = Vec::new();
            for word in words.by_ref() {
                match word {
                    b"put" => {
                        let name = match last {
                            [_, _, _, name] if name.starts_with(b"/") => latin(&name[1..]),
                            [_, b"exch", from, b"get"] => code_number(from).and_then(|i| table.get(i)).cloned().unwrap_or_default(),
                            _ => String::new(),
                        };
                        let code = if last[3] == b"get" { last[0] } else { last[2] };
                        if let Some(slot) = code_number(code).and_then(|i| table.get_mut(i)) {
                            *slot = name;
                        }
                    }
                    b"getinterval" => {
                        let (from, count) = (code_number(last[2]).unwrap_or(0), code_number(last[3]).unwrap_or(0));
                        copied = table.iter().skip(from).take(count).cloned().collect();
                    }
                    b"putinterval" => {
                        let to = code_number(last[2]).unwrap_or(256);
                        table.iter_mut().skip(to).zip(copied.drain(..)).for_each(|(slot, name)| *slot = name);
                    }
                    b"def" | b"readonly" => break,
                    _ => {}
                }
                last.rotate_left(1);
                last[3] = word;
            }
        }
        table.iter_mut().filter(|n| *n == ".notdef").for_each(String::clear);
        self.encoding = Some(table);
    }

    fn read_private(&mut self, data: &[u8]) {
        let mut words = Words { data, at: 0 };
        let mut skip = 4usize;
        let mut in_glyphs = false;
        let mut previous: [&[u8]; 2] = [b"", b""];
        while let Some(word) = words.next() {
            match word {
                b"/lenIV" => skip = words.next().and_then(number).map_or(4, |v| if v < 0.0 { usize::MAX } else { v as usize }),
                b"/CharStrings" => in_glyphs = true,
                b"/Subrs" if in_glyphs && !self.glyphs.is_empty() => break,
                b"/Subrs" => in_glyphs = false,
                // `<名字或编号> <长度> RD <数据>`：RD 有时叫 -|，看位置认
                b"RD" | b"-|" => {
                    let (key, length) = (previous[0], number(previous[1]).unwrap_or(-1.0));
                    let body = from(data, words.at.saturating_add(1));
                    if length < 0.0 {
                        continue;
                    }
                    let body = &body[..body.len().min(length as usize)];
                    words.at += 1 + body.len();
                    // lenIV 是 -1 时没有加密
                    let code = if skip == usize::MAX { body.to_vec() } else { decrypt(body.iter().copied(), 4330, skip) };
                    if in_glyphs {
                        if let Some(name) = key.strip_prefix(b"/") {
                            self.glyphs.push((latin(name), code));
                        }
                    } else if let Some(i) = number(key).map(|v| v as usize).filter(|i| *i < 0x10000) {
                        if self.subrs.len() <= i {
                            self.subrs.resize(i + 1, Vec::new());
                        }
                        self.subrs[i] = code;
                    }
                }
                b"end" if in_glyphs && !self.glyphs.is_empty() => break,
                _ => {}
            }
            previous = [previous[1], word];
        }
    }

    pub fn find(&self, name: &str) -> Option<usize> {
        self.index.get(name).copied()
    }

    /// 码对应的字形名。
    pub fn code_name(&self, code: u8) -> Option<&str> {
        match &self.encoding {
            None => STANDARD.name(code),
            Some(table) => table.get(usize::from(code)).map(|n| &n[..]).filter(|n| !n.is_empty()),
        }
    }

    pub fn outline(&self, glyph: usize) -> Option<(Outline, f64)> {
        let mut machine = Machine { font: self, pen: Pen::default(), stack: Vec::new(), post: Vec::new(), flex: None, flexed: false, origin: (0.0, 0.0), bearing: 0.0, width: 0.0, steps: 0 };
        machine.run(&self.glyphs.get(glyph)?.1, 0)?;
        machine.pen.close();
        Some((Outline { segments: machine.pen.out }, machine.width))
    }
}

struct Machine<'a> {
    font: &'a Type1,
    pen: Pen,
    stack: Vec<f64>,
    /// OtherSubrs 留给 `pop` 取的数。
    post: Vec<f64>,
    /// 正在收 flex 的七个点。
    flex: Option<Vec<(f64, f64)>>,
    flexed: bool,
    /// 字形原点：拼字时重音的原点不在 0。
    origin: (f64, f64),
    bearing: f64,
    width: f64,
    steps: usize,
}

impl<'a> Machine<'a> {
    /// 返回真表示遇到 endchar。
    fn run(&mut self, code: &'a [u8], depth: usize) -> Option<bool> {
        if depth > 16 {
            return None;
        }
        let mut at = 0;
        while let Some(op) = u8(code, at) {
            at += 1;
            let value = match op {
                32..=246 => f64::from(op) - 139.0,
                247..=254 => {
                    at += 1;
                    let low = f64::from(u8(code, at - 1)?);
                    if op < 251 { (f64::from(op) - 247.0) * 256.0 + low + 108.0 } else { -(f64::from(op) - 251.0) * 256.0 - low - 108.0 }
                }
                255 => {
                    at += 4;
                    f64::from(uint(code, at - 4, 4)? as u32 as i32)
                }
                _ => {
                    self.steps += 1;
                    if self.steps > 400_000 {
                        return None;
                    }
                    let op = if op == 12 {
                        at += 1;
                        0x0c00 | u16::from(u8(code, at - 1)?)
                    } else {
                        u16::from(op)
                    };
                    match op {
                        10 => {
                            let index = self.stack.pop()?;
                            let body = self.font.subrs.get(index as usize).filter(|_| index >= 0.0)?;
                            if self.run(body, depth + 1)? {
                                return Some(true);
                            }
                        }
                        11 => return Some(false),
                        14 => return Some(true),
                        0x0c06 => {
                            self.accent(depth)?;
                            return Some(true);
                        }
                        _ => self.operator(op)?,
                    }
                    continue;
                }
            };
            if self.stack.len() >= 256 {
                return None;
            }
            self.stack.push(value);
        }
        Some(false)
    }

    fn shift(&mut self, dx: f64, dy: f64) {
        match &mut self.flex {
            Some(points) => {
                (self.pen.x, self.pen.y) = (self.pen.x + dx, self.pen.y + dy);
                if points.len() < 7 {
                    points.push((self.pen.x, self.pen.y));
                }
            }
            None => self.pen.shift(dx, dy),
        }
    }

    fn operator(&mut self, op: u16) -> Option<()> {
        // 参数取栈底的几个；不够的当 0
        let s = &self.stack;
        let a: [f64; 6] = std::array::from_fn(|i| s.get(i).copied().unwrap_or(0.0));
        match op {
            13 | 0x0c07 => {
                let (y, width) = if op == 13 { (0.0, a[1]) } else { (a[1], a[2]) };
                (self.bearing, self.width) = (a[0], width);
                // 拼字时笔已经挪到重音的原点
                (self.pen.x, self.pen.y) = (self.pen.x + a[0], self.pen.y + y);
            }
            4 => self.shift(0.0, a[0]),
            21 => self.shift(a[0], a[1]),
            22 => self.shift(a[0], 0.0),
            5 => self.pen.line(a[0], a[1]),
            6 => self.pen.line(a[0], 0.0),
            7 => self.pen.line(0.0, a[0]),
            8 => self.pen.curve(a),
            30 => self.pen.curve([0.0, a[0], a[1], a[2], a[3], 0.0]),
            31 => self.pen.curve([a[0], 0.0, a[1], a[2], 0.0, a[3]]),
            9 => self.pen.close(),
            0x0c21 => {
                // setcurrentpoint：只在 flex 收尾时算数，写的数和实际差一点时以它为准
                if std::mem::take(&mut self.flexed) {
                    (self.pen.x, self.pen.y) = (self.origin.0 + a[0], self.origin.1 + a[1]);
                }
            }
            0x0c0c => {
                let (b, a) = (self.stack.pop()?, self.stack.pop()?);
                self.stack.push(if b == 0.0 { 0.0 } else { a / b });
                return Some(());
            }
            0x0c10 => {
                let (number, count) = (self.stack.pop()?, self.stack.pop()?);
                let start = self.stack.len().checked_sub(count.max(0.0) as usize)?;
                let args = self.stack.split_off(start);
                self.other(number, args);
                return Some(());
            }
            0x0c11 => {
                self.stack.push(self.post.pop().unwrap_or(0.0));
                return Some(());
            }
            // 1、3、12 0/1/2 是提示
            _ => {}
        }
        self.stack.clear();
        Some(())
    }

    fn other(&mut self, number: f64, mut args: Vec<f64>) {
        self.post.clear();
        match number as i64 {
            1 => {
                // 中间那几次挪笔只是报点，先把起点定下来
                self.pen.start();
                self.flex = Some(Vec::new());
            }
            2 => {}
            0 => {
                let points = self.flex.take().unwrap_or_default();
                let [_, a, b, c, d, e, f] = points[..] else { return };
                // 第一条曲线从 flex 开始的点画起
                for [p, q, r] in [[a, b, c], [d, e, f]] {
                    self.pen.curve_to([p.0, p.1, q.0, q.1, r.0, r.1]);
                }
                self.flexed = args.len() == 3;
                self.post = args.drain(..).skip(1).rev().collect();
            }
            // 多母版字体的混合：取第一个母版
            14..=18 => {
                args.truncate([1, 2, 3, 4, 6][number as usize - 14]);
                args.reverse();
                self.post = args;
            }
            // 3 是换提示，别的不认识：参数原样留给 pop
            _ => {
                args.reverse();
                self.post = args;
            }
        }
    }

    fn accent(&mut self, depth: usize) -> Option<()> {
        let [bearing, x, y, base, accent] = self.stack[..] else { return None };
        let (own, width) = (self.bearing, self.width);
        for (code, x, y) in [(base, 0.0, 0.0), (accent, x + own - bearing, y)] {
            self.stack.clear();
            self.pen.close();
            self.origin = (x, y);
            (self.pen.x, self.pen.y) = (x, y);
            let glyph = self.font.find(STANDARD.name(code as u8)?)?;
            self.run(&self.font.glyphs[glyph].1, depth + 1)?;
        }
        self.width = width;
        self.stack.clear();
        Some(())
    }
}
