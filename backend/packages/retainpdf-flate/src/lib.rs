//! Deflate 的压缩和解压（RFC 1950 / 1951），零依赖。PDF、PNG、字体、zip 共用。
#![forbid(unsafe_code)]

const LENGTH_BASE: [u16; 29] =
    [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
const LENGTH_EXTRA: [u8; 29] = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
const DISTANCE_BASE: [u16; 30] = [
    1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145,
    8193, 12289, 16385, 24577,
];
const DISTANCE_EXTRA: [u8; 30] =
    [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
const CODE_LENGTH_ORDER: [usize; 19] = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];

/// 一个流最多解出这么多：防压缩炸弹。
const MAX_OUTPUT: usize = 1 << 30;

// ── 解压 ────────────────────────────────────────────────────────────────────

struct BitReader<'a> {
    data: &'a [u8],
    pos: usize,
    bits: u64,
    count: u32,
}

impl BitReader<'_> {
    fn fill(&mut self) {
        while self.count <= 56 && self.pos < self.data.len() {
            self.bits |= u64::from(self.data[self.pos]) << self.count;
            self.pos += 1;
            self.count += 8;
        }
    }

    fn take(&mut self, count: u32) -> Option<u32> {
        if self.count < count {
            self.fill();
            if self.count < count {
                return None;
            }
        }
        let value = (self.bits & ((1u64 << count) - 1)) as u32;
        self.bits >>= count;
        self.count -= count;
        Some(value)
    }
}

const FAST_BITS: u32 = 10;

struct Decoder {
    /// 短码直接查表：`符号 << 4 | 码长`，0 表示要走慢路。
    fast: Vec<u16>,
    counts: [u16; 16],
    symbols: Vec<u16>,
}

impl Decoder {
    fn new(lengths: &[u8]) -> Option<Self> {
        let mut counts = [0u16; 16];
        lengths.iter().for_each(|length| counts[*length as usize] += 1);
        counts[0] = 0;
        let mut left = 1i32;
        for count in &counts[1..] {
            left = (left << 1) - i32::from(*count);
            if left < 0 {
                return None;
            }
        }
        let mut offsets = [0u16; 16];
        for i in 1..15 {
            offsets[i + 1] = offsets[i] + counts[i];
        }
        let mut symbols = vec![0u16; lengths.len()];
        for (symbol, length) in lengths.iter().enumerate().filter(|(_, length)| **length > 0) {
            symbols[offsets[*length as usize] as usize] = symbol as u16;
            offsets[*length as usize] += 1;
        }
        let mut fast = vec![0u16; 1 << FAST_BITS];
        for (symbol, (code, length)) in codes(lengths).into_iter().enumerate() {
            let length = u32::from(length);
            if length > 0 && length <= FAST_BITS {
                for slot in (u32::from(code)..1 << FAST_BITS).step_by(1 << length) {
                    fast[slot as usize] = (symbol as u16) << 4 | length as u16;
                }
            }
        }
        Some(Self { fast, counts, symbols })
    }

    fn read(&self, input: &mut BitReader<'_>) -> Option<usize> {
        if input.count < 15 {
            input.fill();
        }
        let entry = self.fast[(input.bits & ((1 << FAST_BITS) - 1)) as usize];
        let length = u32::from(entry & 15);
        if length > 0 && length <= input.count {
            input.bits >>= length;
            input.count -= length;
            return Some(usize::from(entry >> 4));
        }
        let (mut code, mut first, mut index) = (0i32, 0i32, 0i32);
        for count in &self.counts[1..] {
            code |= input.take(1)? as i32;
            let count = i32::from(*count);
            if code - count < first {
                return self.symbols.get((index + code - first) as usize).map(|s| usize::from(*s));
            }
            index += count;
            first = (first + count) << 1;
            code <<= 1;
        }
        None
    }
}

/// 每个符号的码（已经按低位在前倒好）和码长。
fn codes(lengths: &[u8]) -> Vec<(u16, u8)> {
    let mut counts = [0u32; 17];
    lengths.iter().filter(|l| **l > 0).for_each(|l| counts[*l as usize] += 1);
    let mut next = [0u32; 17];
    for bits in 1..16 {
        next[bits + 1] = (next[bits] + counts[bits]) << 1;
    }
    lengths
        .iter()
        .map(|&length| {
            if length == 0 {
                return (0, 0);
            }
            let code = next[length as usize] as u16;
            next[length as usize] += 1;
            (code.reverse_bits() >> (16 - length), length)
        })
        .collect()
}

fn fixed_lengths() -> [u8; 288] {
    std::array::from_fn(|i| match i {
        0..=143 => 8,
        144..=255 => 9,
        256..=279 => 7,
        _ => 8,
    })
}

/// 解开 zlib 数据。第二个值：是不是完整解完的；坏数据回已经解出来的那一截，要不要用由调用方定。
pub fn inflate(data: &[u8]) -> (Vec<u8>, bool) {
    let has_header = data.len() >= 2 && data[0] & 15 == 8 && (u32::from(data[0]) << 8 | u32::from(data[1])) % 31 == 0;
    let mut input = BitReader { data, pos: if has_header { 2 } else { 0 }, bits: 0, count: 0 };
    let mut out = Vec::with_capacity(data.len().saturating_mul(3).min(1 << 24));
    let complete = inflate_blocks(&mut input, &mut out).is_some();
    (out, complete)
}

fn inflate_blocks(input: &mut BitReader<'_>, out: &mut Vec<u8>) -> Option<()> {
    loop {
        let last = input.take(1)? == 1;
        match input.take(2)? {
            0 => {
                let partial = input.count % 8;
                input.take(partial)?;
                let length = input.take(16)?;
                if input.take(16)? != !length & 0xffff {
                    return None;
                }
                for _ in 0..length {
                    out.push(input.take(8)? as u8);
                }
            }
            1 => {
                let distances = Decoder::new(&[5; 30])?;
                inflate_codes(input, out, &Decoder::new(&fixed_lengths())?, &distances)?;
            }
            2 => {
                let literals = input.take(5)? as usize + 257;
                let distances = input.take(5)? as usize + 1;
                let mut meta = [0u8; 19];
                for slot in &CODE_LENGTH_ORDER[..input.take(4)? as usize + 4] {
                    meta[*slot] = input.take(3)? as u8;
                }
                let meta = Decoder::new(&meta)?;
                let mut lengths = Vec::with_capacity(literals + distances);
                while lengths.len() < literals + distances {
                    let (value, repeat) = match meta.read(input)? {
                        16 => (*lengths.last()?, 3 + input.take(2)?),
                        17 => (0, 3 + input.take(3)?),
                        18 => (0, 11 + input.take(7)?),
                        length => (length as u8, 1),
                    };
                    lengths.extend(std::iter::repeat_n(value, repeat as usize));
                }
                lengths.truncate(literals + distances);
                let (literal_lengths, distance_lengths) = lengths.split_at(literals);
                inflate_codes(input, out, &Decoder::new(literal_lengths)?, &Decoder::new(distance_lengths)?)?;
            }
            _ => return None,
        }
        if last {
            return Some(());
        }
    }
}

fn inflate_codes(input: &mut BitReader<'_>, out: &mut Vec<u8>, literals: &Decoder, distances: &Decoder) -> Option<()> {
    loop {
        match literals.read(input)? {
            literal @ 0..=255 => out.push(literal as u8),
            256 => return Some(()),
            symbol => {
                let symbol = symbol - 257;
                let length = usize::from(*LENGTH_BASE.get(symbol)?) + input.take(u32::from(LENGTH_EXTRA[symbol]))? as usize;
                let symbol = distances.read(input)?;
                let distance =
                    usize::from(*DISTANCE_BASE.get(symbol)?) + input.take(u32::from(DISTANCE_EXTRA[symbol]))? as usize;
                let start = out.len().checked_sub(distance)?;
                if out.len() + length > MAX_OUTPUT {
                    return None;
                }
                if distance >= length {
                    out.extend_from_within(start..start + length);
                } else {
                    for i in 0..length {
                        out.push(out[start + i]);
                    }
                }
            }
        }
    }
}

// ── 压缩 ────────────────────────────────────────────────────────────────────

#[derive(Default)]
struct BitWriter {
    out: Vec<u8>,
    bits: u64,
    count: u32,
}

impl BitWriter {
    fn put(&mut self, value: u32, count: u32) {
        self.bits |= u64::from(value) << self.count;
        self.count += count;
        while self.count >= 8 {
            self.out.push(self.bits as u8);
            self.bits >>= 8;
            self.count -= 8;
        }
    }

    fn code(&mut self, (code, length): (u16, u8)) {
        self.put(u32::from(code), u32::from(length));
    }

    fn align(&mut self) {
        if self.count > 0 {
            self.put(0, 8 - self.count);
        }
    }
}

const WINDOW: usize = 32768;
const MAX_MATCH: usize = 258;
const HASH_BITS: u32 = 15;
const MAX_CHAIN: usize = 512;
const TOKENS_PER_BLOCK: usize = 24576;
const NONE: u32 = u32::MAX;

fn hash(data: &[u8], at: usize) -> usize {
    let value = u32::from(data[at]) | u32::from(data[at + 1]) << 8 | u32::from(data[at + 2]) << 16;
    (value.wrapping_mul(0x9E37_79B1) >> (32 - HASH_BITS)) as usize
}

struct Matcher<'a> {
    data: &'a [u8],
    head: Vec<u32>,
    previous: Vec<u32>,
}

impl Matcher<'_> {
    fn insert(&mut self, at: usize) {
        if at + 3 <= self.data.len() {
            let slot = hash(self.data, at);
            self.previous[at % WINDOW] = self.head[slot];
            self.head[slot] = at as u32;
        }
    }

    /// 从 `at` 往前最长的一段重复：（长度，距离）。
    fn longest(&self, at: usize) -> (usize, usize) {
        let limit = (self.data.len() - at).min(MAX_MATCH);
        if limit < 3 {
            return (0, 0);
        }
        let (mut best, mut distance) = (2, 0);
        let mut candidate = self.head[hash(self.data, at)];
        for _ in 0..MAX_CHAIN {
            if candidate == NONE {
                break;
            }
            let start = candidate as usize;
            if start >= at || at - start > WINDOW {
                break;
            }
            if self.data[start + best] == self.data[at + best] {
                let length = (0..limit).take_while(|i| self.data[start + i] == self.data[at + i]).count();
                if length > best {
                    (best, distance) = (length, at - start);
                    if length == limit {
                        break;
                    }
                }
            }
            let next = self.previous[start % WINDOW];
            if next != NONE && next >= candidate {
                break;
            }
            candidate = next;
        }
        // 三个字节、离得很远的重复不划算
        if distance == 0 || best == 3 && distance > 4096 {
            (0, 0)
        } else {
            (best, distance)
        }
    }
}

/// PNG、gzip 的校验码；`parts` 接起来算。
pub fn crc32(parts: &[&[u8]]) -> u32 {
    let table: [u32; 256] =
        std::array::from_fn(|i| (0..8).fold(i as u32, |c, _| if c & 1 == 1 { 0xEDB8_8320 ^ c >> 1 } else { c >> 1 }));
    !parts.iter().copied().flatten().fold(!0u32, |c, b| table[(c as u8 ^ b) as usize] ^ c >> 8)
}

/// 压成 gzip 文件；不记时间，同样的数据压出同样的字节。
pub fn gzip(data: &[u8]) -> Vec<u8> {
    let zlib = deflate(data);
    let mut out = vec![0x1f, 0x8b, 8, 0, 0, 0, 0, 0, 0, 0xff];
    // 去掉 zlib 的两字节头和四字节校验
    out.extend_from_slice(&zlib[2..zlib.len() - 4]);
    out.extend(crc32(&[data]).to_le_bytes());
    out.extend((data.len() as u32).to_le_bytes());
    out
}

/// 压成 zlib 数据。
pub fn deflate(data: &[u8]) -> Vec<u8> {
    let mut output = BitWriter { out: vec![0x78, 0xda], ..Default::default() };
    let mut matcher = Matcher { data, head: vec![NONE; 1 << HASH_BITS], previous: vec![NONE; WINDOW] };
    let mut tokens: Vec<(u16, u16)> = Vec::with_capacity(TOKENS_PER_BLOCK);
    let (mut at, mut block_start) = (0, 0);
    // u32 存位置：超过 4 GB 的数据不做匹配，按原样存（PDF 里没有这么大的流）
    let matching = data.len() < NONE as usize;
    let mut pending = if matching { matcher.longest(0) } else { (0, 0) };
    while at < data.len() {
        let (length, distance) = pending;
        if matching {
            matcher.insert(at);
        }
        let next = if matching && length < 64 && at + 1 < data.len() { matcher.longest(at + 1) } else { (0, 0) };
        if length >= 3 && next.0 <= length {
            tokens.push((length as u16, distance as u16));
            (at + 1..at + length).for_each(|i| matcher.insert(i));
            at += length;
            pending = if matching && at < data.len() { matcher.longest(at) } else { (0, 0) };
        } else {
            tokens.push((u16::from(data[at]), 0));
            at += 1;
            pending = if length >= 64 { matcher.longest(at) } else { next };
        }
        if tokens.len() == TOKENS_PER_BLOCK {
            write_block(&mut output, &tokens, &data[block_start..at], at == data.len());
            tokens.clear();
            block_start = at;
        }
    }
    if block_start < data.len() || data.is_empty() {
        write_block(&mut output, &tokens, &data[block_start..], true);
    }
    output.align();
    let (mut a, mut b) = (1u32, 0u32);
    for chunk in data.chunks(5552) {
        for byte in chunk {
            a += u32::from(*byte);
            b += a;
        }
        a %= 65521;
        b %= 65521;
    }
    output.out.extend_from_slice(&(b << 16 | a).to_be_bytes());
    output.out
}

fn symbol_for(value: usize, base: &[u16]) -> usize {
    base.partition_point(|b| usize::from(*b) <= value) - 1
}

fn write_block(output: &mut BitWriter, tokens: &[(u16, u16)], raw: &[u8], last: bool) {
    let mut literal_counts = [0u32; 286];
    let mut distance_counts = [0u32; 30];
    literal_counts[256] = 1;
    for &(value, distance) in tokens {
        if distance == 0 {
            literal_counts[usize::from(value)] += 1;
        } else {
            literal_counts[257 + symbol_for(usize::from(value), &LENGTH_BASE)] += 1;
            distance_counts[symbol_for(usize::from(distance), &DISTANCE_BASE)] += 1;
        }
    }
    let literal_lengths = huffman_lengths(&literal_counts, 15);
    let distance_lengths = huffman_lengths(&distance_counts, 15);
    let literal_count = literal_lengths.iter().rposition(|l| *l > 0).map_or(257, |i| (i + 1).max(257));
    let distance_count = distance_lengths.iter().rposition(|l| *l > 0).map_or(1, |i| i + 1);
    let runs = run_lengths(&[&literal_lengths[..literal_count], &distance_lengths[..distance_count]].concat());
    let mut meta_counts = [0u32; 19];
    runs.iter().for_each(|(symbol, _, _)| meta_counts[usize::from(*symbol)] += 1);
    let meta_lengths = huffman_lengths(&meta_counts, 7);
    let meta_count = CODE_LENGTH_ORDER.iter().rposition(|i| meta_lengths[*i] > 0).map_or(4, |i| (i + 1).max(4));

    let body = |literals: &[u8], distances: &[u8]| -> u64 {
        let literal_bits: u64 = literal_counts
            .iter()
            .enumerate()
            .map(|(i, n)| {
                let extra = if i > 256 { LENGTH_EXTRA[i - 257] } else { 0 };
                u64::from(*n) * u64::from(literals[i] + extra)
            })
            .sum();
        let distance_bits: u64 =
            distance_counts.iter().enumerate().map(|(i, n)| u64::from(*n) * u64::from(distances[i] + DISTANCE_EXTRA[i])).sum();
        literal_bits + distance_bits
    };
    let fixed = fixed_lengths();
    let header_bits =
        14 + 3 * meta_count as u64 + runs.iter().map(|(s, _, bits)| u64::from(meta_lengths[usize::from(*s)] + bits)).sum::<u64>();
    let dynamic_bits = header_bits + body(&literal_lengths, &distance_lengths);
    let fixed_bits = body(&fixed, &[5; 30]);
    let stored_bits = (raw.len() as u64 + 5 * (raw.len() as u64 / 65535 + 1)) * 8;

    if stored_bits < dynamic_bits.min(fixed_bits) {
        let mut chunks = raw.chunks(65535).peekable();
        while let Some(chunk) = chunks.next() {
            output.put(u32::from(last && chunks.peek().is_none()), 3);
            output.align();
            output.put(chunk.len() as u32, 16);
            output.put(!(chunk.len() as u32) & 0xffff, 16);
            output.out.extend_from_slice(chunk);
        }
        return;
    }
    output.put(u32::from(last), 1);
    let (literals, distances) = if fixed_bits <= dynamic_bits {
        output.put(1, 2);
        (codes(&fixed), codes(&[5; 30]))
    } else {
        output.put(2, 2);
        output.put(literal_count as u32 - 257, 5);
        output.put(distance_count as u32 - 1, 5);
        output.put(meta_count as u32 - 4, 4);
        CODE_LENGTH_ORDER[..meta_count].iter().for_each(|i| output.put(u32::from(meta_lengths[*i]), 3));
        let meta = codes(&meta_lengths);
        for (symbol, extra, bits) in runs {
            output.code(meta[usize::from(symbol)]);
            output.put(u32::from(extra), u32::from(bits));
        }
        (codes(&literal_lengths), codes(&distance_lengths))
    };
    for &(value, distance) in tokens {
        if distance == 0 {
            output.code(literals[usize::from(value)]);
            continue;
        }
        let symbol = symbol_for(usize::from(value), &LENGTH_BASE);
        output.code(literals[257 + symbol]);
        output.put(u32::from(value - LENGTH_BASE[symbol]), u32::from(LENGTH_EXTRA[symbol]));
        let symbol = symbol_for(usize::from(distance), &DISTANCE_BASE);
        output.code(distances[symbol]);
        output.put(u32::from(distance - DISTANCE_BASE[symbol]), u32::from(DISTANCE_EXTRA[symbol]));
    }
    output.code(literals[256]);
}

/// 码长表的游程压缩：（符号，附加值，附加位数）。
fn run_lengths(lengths: &[u8]) -> Vec<(u8, u8, u8)> {
    let mut runs = Vec::new();
    let mut at = 0;
    while at < lengths.len() {
        let value = lengths[at];
        let mut run = lengths[at..].iter().take_while(|l| **l == value).count();
        at += run;
        if value != 0 {
            runs.push((value, 0, 0));
            run -= 1;
        }
        while run > 0 {
            let (used, entry) = match (value, run) {
                (0, 11..) => (run.min(138), (18, (run.min(138) - 11) as u8, 7)),
                (0, 3..) => (run, (17, (run - 3) as u8, 3)),
                (_, 3..) if value != 0 => (run.min(6), (16, (run.min(6) - 3) as u8, 2)),
                _ => (1, (value, 0, 0)),
            };
            runs.push(entry);
            run -= used;
        }
    }
    runs
}

/// 每个符号的霍夫曼码长，不超过 `limit`。超了就把次数减半再来（少数极端分布才会）。
fn huffman_lengths(counts: &[u32], limit: u8) -> Vec<u8> {
    use std::cmp::Reverse;
    let mut counts = counts.to_vec();
    let mut lengths = vec![0u8; counts.len()];
    let used: Vec<usize> = (0..counts.len()).filter(|i| counts[*i] > 0).collect();
    if used.len() < 2 {
        used.iter().for_each(|i| lengths[*i] = 1);
        return lengths;
    }
    loop {
        let mut heap: std::collections::BinaryHeap<_> =
            used.iter().enumerate().map(|(node, i)| Reverse((u64::from(counts[*i]), node))).collect();
        let mut parent = vec![0usize; used.len() * 2 - 1];
        for node in used.len()..parent.len() {
            let (Some(Reverse(a)), Some(Reverse(b))) = (heap.pop(), heap.pop()) else { break };
            parent[a.1] = node;
            parent[b.1] = node;
            heap.push(Reverse((a.0 + b.0, node)));
        }
        let mut depth = vec![0u32; parent.len()];
        for node in (0..parent.len() - 1).rev() {
            depth[node] = depth[parent[node]] + 1;
        }
        if depth.iter().all(|d| *d <= u32::from(limit)) {
            used.iter().enumerate().for_each(|(node, i)| lengths[*i] = depth[node] as u8);
            return lengths;
        }
        counts.iter_mut().filter(|c| **c > 0).for_each(|c| *c = *c / 2 + 1);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn samples() -> Vec<Vec<u8>> {
        let mut seed = 7u32;
        let mut random = |mask: u32| {
            seed = seed.wrapping_mul(1_664_525).wrapping_add(1_013_904_223);
            (seed >> 16 & mask) as u8
        };
        vec![
            vec![],
            vec![65],
            b"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa".repeat(5000),
            b"BT /F1 12 Tf 72 700 Td (Hello) Tj ET\n".repeat(900),
            (0..200_000).map(|_| random(255)).collect(),
            (0..200_000).map(|_| random(3)).collect(),
            (0..100_000u64).flat_map(|i| (i * i % 977).to_string().into_bytes()).collect(),
        ]
    }

    #[test]
    fn deflate_round_trips() {
        for sample in samples() {
            let packed = deflate(&sample);
            assert!(packed.len() <= sample.len() + sample.len() / 1000 + 32);
            assert_eq!(inflate(&packed), (sample, true));
        }
    }

    #[test]
    fn broken_data_keeps_what_was_decoded() {
        let text = b"BT /F1 12 Tf 72 700 Td (Hello) Tj ET 0123456789\n".repeat(50);
        let packed = deflate(&text);
        let (partial, complete) = inflate(&packed[..packed.len() / 2]);
        assert!(!complete && text.starts_with(&partial));
        for i in 0..packed.len() {
            let mut broken = packed.clone();
            broken[i] ^= 0x55;
            inflate(&broken);
        }
    }

    #[test]
    fn skewed_counts_stay_within_the_length_limit() {
        let counts: Vec<u32> = (0..30).map(|i| 1 << i).collect();
        for limit in [7, 15] {
            let lengths = huffman_lengths(&counts, limit);
            assert!(lengths.iter().all(|l| (1..=limit).contains(l)));
            assert!(Decoder::new(&lengths).is_some());
        }
    }

    #[test]
    fn gzip_files_have_the_standard_shell() {
        assert_eq!(crc32(&[b"1234", b"56789"]), 0xcbf4_3926);
        for data in samples() {
            let file = gzip(&data);
            let mut zlib = vec![0x78, 0xda];
            zlib.extend_from_slice(&file[10..file.len() - 8]);
            assert_eq!(inflate(&zlib).0, data);
            assert_eq!(file[..4], [0x1f, 0x8b, 8, 0]);
            assert_eq!(file[file.len() - 4..], (data.len() as u32).to_le_bytes());
        }
    }
}
