use super::{context, distance_context, BLOCK_COUNT, CELLS, COPY, INSERT, LENGTH_ORDER, RING, SHORT};

struct Bits<'a> {
    data: &'a [u8],
    at: usize,
    bits: u64,
    count: u32,
}

impl Bits<'_> {
    /// 不够时补 0，`count` 记的是真有的位数。
    fn fill(&mut self) {
        while self.count <= 56 {
            let Some(byte) = self.data.get(self.at) else { return };
            self.bits |= u64::from(*byte) << self.count;
            self.at += 1;
            self.count += 8;
        }
    }

    fn take(&mut self, count: u32) -> Option<usize> {
        if self.count < count {
            self.fill();
        }
        self.count = self.count.checked_sub(count)?;
        let value = self.bits & ((1 << count) - 1);
        self.bits >>= count;
        Some(value as usize)
    }

    /// 1 到 256 的变长数。
    fn small(&mut self) -> Option<usize> {
        if self.take(1)? == 0 {
            return Some(1);
        }
        let bits = self.take(3)? as u32;
        Some(1 + (1 << bits) + self.take(bits)?)
    }

    fn extra(&mut self, table: &[(u32, u8)], code: usize) -> Option<usize> {
        let (base, bits) = *table.get(code)?;
        Some(base as usize + self.take(bits.into())?)
    }
}

/// 前缀码。只有一个符号时不占位。
struct Tree {
    counts: [u16; 16],
    symbols: Vec<u16>,
    /// 8 位以内的码直接查：`符号 << 4 | 码长`。
    fast: Vec<u16>,
}

impl Tree {
    fn new(lengths: &[u8]) -> Self {
        let mut counts = [0u16; 16];
        lengths.iter().for_each(|l| counts[usize::from(*l)] += 1);
        counts[0] = 0;
        let mut symbols: Vec<u16> = (0..lengths.len() as u16).filter(|s| lengths[usize::from(*s)] > 0).collect();
        symbols.sort_by_key(|s| lengths[usize::from(*s)]);
        let mut fast = vec![0; 256];
        let (mut code, mut next) = (0usize, 0);
        for length in 1..=8 {
            for _ in 0..counts[length] {
                let reversed = (code as u32).reverse_bits() as usize >> (32 - length);
                for slot in (reversed..256).step_by(1 << length) {
                    fast[slot] = symbols[next] << 4 | length as u16;
                }
                code += 1;
                next += 1;
            }
            code <<= 1;
        }
        Self { counts, symbols, fast }
    }

    fn read(&self, bits: &mut Bits<'_>) -> Option<usize> {
        if self.symbols.len() < 2 {
            return self.symbols.first().map(|s| usize::from(*s));
        }
        if bits.count < 15 {
            bits.fill();
        }
        let entry = self.fast[(bits.bits & 255) as usize];
        if entry != 0 {
            bits.take(u32::from(entry & 15))?;
            return Some(usize::from(entry >> 4));
        }
        let (mut code, mut first, mut index) = (0usize, 0usize, 0usize);
        for count in &self.counts[1..] {
            code |= bits.take(1)?;
            let count = usize::from(*count);
            if code < first + count {
                return self.symbols.get(index + code - first).map(|s| usize::from(*s));
            }
            index += count;
            first = (first + count) << 1;
            code <<= 1;
        }
        None
    }
}

fn read_tree(bits: &mut Bits<'_>, alphabet: usize) -> Option<Tree> {
    let mut lengths = vec![0u8; alphabet];
    let skip = bits.take(2)?;
    if skip == 1 {
        let count = bits.take(2)? + 1;
        let width = usize::BITS - (alphabet - 1).leading_zeros();
        let symbols: Vec<usize> = (0..count).map(|_| bits.take(width)).collect::<Option<_>>()?;
        let shape: &[u8] = match count {
            1 => &[1],
            2 => &[1, 1],
            3 => &[1, 2, 2],
            _ if bits.take(1)? == 0 => &[2, 2, 2, 2],
            _ => &[1, 2, 3, 3],
        };
        for (symbol, length) in symbols.iter().zip(shape) {
            // 重复的符号不合规
            if std::mem::replace(lengths.get_mut(*symbol)?, *length) != 0 {
                return None;
            }
        }
        return Some(Tree::new(&lengths));
    }
    let mut meta = [0u8; 18];
    let mut space = 32i32;
    for slot in &LENGTH_ORDER[skip..] {
        bits.fill();
        let (length, width) = match bits.bits & 15 {
            v if v & 3 == 0 => (0, 2),
            v if v & 3 == 1 => (4, 2),
            v if v & 3 == 2 => (3, 2),
            v if v & 7 == 3 => (2, 3),
            7 => (1, 4),
            _ => (5, 4),
        };
        bits.take(width)?;
        meta[*slot] = length;
        if length > 0 {
            space -= 32 >> length;
            if space <= 0 {
                break;
            }
        }
    }
    let used = meta.iter().filter(|l| **l > 0).count();
    if space < 0 || used == 0 || space > 0 && used > 1 {
        return None;
    }
    let meta = Tree::new(&meta);
    let (mut at, mut space) = (0, 32768i32);
    let (mut previous, mut repeated, mut repeat) = (8u8, 0u8, 0usize);
    while at < alphabet && space > 0 {
        let symbol = meta.read(bits)?;
        if symbol < 16 {
            lengths[at] = symbol as u8;
            at += 1;
            repeat = 0;
            if symbol > 0 {
                previous = symbol as u8;
                space -= 32768 >> symbol;
            }
            continue;
        }
        let (value, width) = if symbol == 16 { (previous, 2) } else { (0, 3) };
        if repeated != value {
            (repeated, repeat) = (value, 0);
        }
        let old = repeat;
        if repeat > 0 {
            repeat = (repeat - 2) << width;
        }
        repeat += bits.take(width)? + 3;
        let count = repeat - old;
        lengths.get_mut(at..at + count)?.fill(value);
        at += count;
        if value > 0 {
            space -= (32768 >> value) * count as i32;
        }
    }
    (space == 0).then(|| Tree::new(&lengths))
}

/// 三种符号（字面量、命令、距离）各自的分段：现在是哪一类、还剩几个。
struct Blocks {
    types: usize,
    codes: Option<(Tree, Tree)>,
    current: usize,
    previous: usize,
    left: usize,
}

impl Blocks {
    fn read(bits: &mut Bits<'_>) -> Option<Self> {
        let types = bits.small()?;
        let mut out = Self { types, codes: None, current: 0, previous: 1, left: usize::MAX };
        if types > 1 {
            let codes = (read_tree(bits, types + 2)?, read_tree(bits, 26)?);
            let code = codes.1.read(bits)?;
            out.left = bits.extra(&BLOCK_COUNT, code)?;
            out.codes = Some(codes);
        }
        Some(out)
    }

    /// 用掉一个符号，返回它属于哪一类。
    fn next(&mut self, bits: &mut Bits<'_>) -> Option<usize> {
        if self.left == 0 {
            let (kinds, counts) = self.codes.as_ref()?;
            let next = match kinds.read(bits)? {
                0 => self.previous,
                1 => (self.current + 1) % self.types,
                code => code - 2,
            };
            (self.previous, self.current) = (self.current, next);
            let code = counts.read(bits)?;
            self.left = bits.extra(&BLOCK_COUNT, code)?;
        }
        self.left -= 1;
        Some(self.current)
    }
}

/// 上下文到树的对照表，返回它和树的棵数。
fn read_map(bits: &mut Bits<'_>, size: usize) -> Option<(Vec<u8>, usize)> {
    let trees = bits.small()?;
    if trees == 1 {
        return Some((vec![0; size], 1));
    }
    let run = if bits.take(1)? == 1 { bits.take(4)? + 1 } else { 0 };
    let tree = read_tree(bits, run + trees)?;
    let mut map = Vec::with_capacity(size);
    while map.len() < size {
        match tree.read(bits)? {
            0 => map.push(0),
            code if code <= run => {
                let count = (1 << code) + bits.take(code as u32)?;
                map.resize(map.len() + count, 0);
            }
            code => map.push((code - run) as u8),
        }
    }
    if map.len() > size {
        return None;
    }
    if bits.take(1)? == 1 {
        let mut order: Vec<u8> = (0..=255).collect();
        for slot in &mut map {
            let i = usize::from(*slot);
            *slot = order[i];
            order[..=i].rotate_right(1);
        }
    }
    Some((map, trees))
}

/// 解压。坏数据、用到规范自带词典的、超过 `limit` 字节的回 `None`。
pub fn decompress(data: &[u8], limit: usize) -> Option<Vec<u8>> {
    let mut bits = Bits { data, at: 0, bits: 0, count: 0 };
    let window = match bits.take(1)? {
        0 => 16,
        _ => match bits.take(3)? {
            0 => match bits.take(3)? {
                0 => 17,
                1 => return None,
                n => 8 + n,
            },
            n => 17 + n,
        },
    };
    let window = (1usize << window) - 16;
    let mut out = Vec::new();
    let mut ring = RING.map(|d| d as usize);
    loop {
        let last = bits.take(1)? == 1;
        if last && bits.take(1)? == 1 {
            return Some(out);
        }
        let nibbles = bits.take(2)?;
        if nibbles == 3 {
            // 不出数据的块，跳过
            if last || bits.take(1)? != 0 {
                return None;
            }
            let bytes = bits.take(2)? as u32;
            let length = if bytes == 0 { 0 } else { bits.take(bytes * 8)? + 1 };
            align(&mut bits)?;
            for _ in 0..length {
                bits.take(8)?;
            }
            continue;
        }
        let length = bits.take(16 + nibbles as u32 * 4)? + 1;
        let end = out.len() + length;
        if end > limit {
            return None;
        }
        if !last && bits.take(1)? == 1 {
            align(&mut bits)?;
            for _ in 0..length {
                out.push(bits.take(8)? as u8);
            }
            continue;
        }
        block(&mut bits, &mut out, end, window, &mut ring)?;
        if last {
            return Some(out);
        }
    }
}

fn align(bits: &mut Bits<'_>) -> Option<()> {
    (bits.take(bits.count % 8)? == 0).then_some(())
}

fn block(bits: &mut Bits<'_>, out: &mut Vec<u8>, end: usize, window: usize, ring: &mut [usize; 4]) -> Option<()> {
    let mut literals = Blocks::read(bits)?;
    let mut commands = Blocks::read(bits)?;
    let mut distances = Blocks::read(bits)?;
    let postfix = bits.take(2)?;
    let direct = bits.take(4)? << postfix;
    let modes: Vec<u8> = (0..literals.types).map(|_| bits.take(2).map(|m| m as u8)).collect::<Option<_>>()?;
    let (literal_map, literal_trees) = read_map(bits, literals.types * 64)?;
    let (distance_map, distance_trees) = read_map(bits, distances.types * 4)?;
    let mut trees = |count: usize, alphabet: usize| (0..count).map(|_| read_tree(bits, alphabet)).collect::<Option<Vec<_>>>();
    let literal_trees = trees(literal_trees, 256)?;
    let command_trees = trees(commands.types, 704)?;
    let distance_trees = trees(distance_trees, 16 + direct + (48 << postfix))?;
    while out.len() < end {
        let kind = commands.next(bits)?;
        let symbol = command_trees[kind].read(bits)?;
        let (insert, copy) = CELLS[symbol >> 6];
        let insert = bits.extra(&INSERT, usize::from(insert) + (symbol >> 3 & 7))?;
        let copy = bits.extra(&COPY, usize::from(copy) + (symbol & 7))?;
        if insert > end - out.len() {
            return None;
        }
        for _ in 0..insert {
            let kind = literals.next(bits)?;
            let before = |i: usize| out.len().checked_sub(i).map_or(0, |i| out[i]);
            let tree = literal_map[kind * 64 + context(modes[kind], before(1), before(2))];
            out.push(literal_trees.get(usize::from(tree))?.read(bits)? as u8);
        }
        if out.len() >= end {
            break;
        }
        let code = if symbol < 128 {
            0
        } else {
            let kind = distances.next(bits)?;
            distance_trees.get(usize::from(distance_map[kind * 4 + distance_context(copy)]))?.read(bits)?
        };
        let distance = if code < 16 {
            let (which, delta) = SHORT[code];
            ring[usize::from(which)].checked_add_signed(isize::from(delta)).filter(|d| *d > 0)?
        } else if code < 16 + direct {
            code - 15
        } else {
            let code = code - direct - 16;
            let (high, low) = (code >> postfix, code & ((1 << postfix) - 1));
            let width = 1 + (high >> 1) as u32;
            let base = ((2 + (high & 1)) << width) - 4;
            ((base + bits.take(width)?) << postfix) + low + direct + 1
        };
        // 比已有数据还远就是引用自带词典，这里没有
        if distance > out.len().min(window) || copy > end - out.len() {
            return None;
        }
        if code != 0 {
            ring.rotate_right(1);
            ring[0] = distance;
        }
        let start = out.len() - distance;
        for i in start..start + copy {
            out.push(out[i]);
        }
    }
    Some(())
}
