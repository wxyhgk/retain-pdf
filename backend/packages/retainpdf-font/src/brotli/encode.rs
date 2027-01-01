//! 压缩：找出全部重复 → 按代价选最省的一串命令 → 分段、归并直方图 → 写出。
//! 选命令要知道各符号的代价，代价又要等选完才知道，所以来回做几遍，留最短的那份。
use super::{context, distance_context, BLOCK_COUNT, CELLS, COPY, INSERT, LENGTH_ORDER, RING, SHORT};

/// 一次处理这么多字节：找到的重复都要记着，太长内存受不了。
const PIECE: usize = 1 << 20;
const PASSES: usize = 2;
const NONE: u32 = u32::MAX;
const FAR: f32 = 1e30;

/// RFC 7932 原样块，窗口 22 位，长度 4 或 5 个半字节。末尾另写空的结束块。
pub(crate) fn stored(data: &[u8]) -> Vec<u8> {
    let mut out = Bits::default();
    out.put(0b1011, 4);
    for part in data.chunks(PIECE) {
        out.put(0, 1);
        let extra = u32::from(part.len() > 65536);
        out.put(extra, 2);
        out.put((part.len() - 1) as u32, 16 + 4 * extra);
        out.put(1, 1);
        out.put(0, (8 - out.count % 8) % 8);
        out.out.extend_from_slice(part);
    }
    out.put(3, 2);
    out.finish()
}

pub fn compress(data: &[u8]) -> Vec<u8> {
    let bits = (16..24).find(|bits| data.len() <= (1usize << bits) - 16).unwrap_or(24) as u32;
    let mut out = Bits::default();
    match bits {
        16 => out.put(0, 1),
        17 => out.put(1, 7),
        _ => out.put(1 | (bits - 17) << 1, 4),
    }
    let mut finder = Finder::new(data, (1 << bits) - 16);
    let mut ring = RING;
    let mut start = 0;
    while start < data.len() {
        let end = data.len().min(start + PIECE);
        ring = piece(&mut out, data, start, end, &mut finder, ring);
        start = end;
    }
    // 空的最后一块
    out.put(3, 2);
    out.finish()
}

#[derive(Clone, Default)]
struct Bits {
    out: Vec<u8>,
    bits: u64,
    count: u32,
}

impl Bits {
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
        self.put(code.into(), length.into());
    }

    fn length(&self) -> usize {
        self.out.len() * 8 + self.count as usize
    }

    fn append(&mut self, other: &Bits) {
        other.out.iter().for_each(|b| self.put(u32::from(*b), 8));
        self.put(other.bits as u32, other.count);
    }

    fn finish(mut self) -> Vec<u8> {
        self.put(0, (8 - self.count % 8) % 8);
        self.out
    }

    /// 1 到 256 的变长数。
    fn small(&mut self, value: usize) {
        let value = value as u32 - 1;
        self.put(u32::from(value > 0), 1);
        if value > 0 {
            let bits = value.ilog2();
            self.put(bits, 3);
            self.put(value - (1 << bits), bits);
        }
    }

    fn extra(&mut self, table: &[(u32, u8)], code: usize, value: u32) {
        self.put(value - table[code].0, table[code].1.into());
    }
}

fn code_of(table: &[(u32, u8)], value: u32) -> usize {
    table.partition_point(|e| e.0 <= value) - 1
}

// ── 找重复 ──────────────────────────────────────────────────────────────────

/// 按内容排的二叉树，每个哈希值一棵：从近到远找，长度一路变长。
struct Finder<'a> {
    data: &'a [u8],
    window: usize,
    head: Vec<u32>,
    /// 每个位置的左右子树。
    children: Vec<[u32; 2]>,
    /// 两个、三个字节的重复只看最近一次。
    short: [Vec<u32>; 2],
}

const HASH_BITS: u32 = 16;
/// 树上比较时最多比这么长，够区分先后就行。
const COMPARE: usize = 256;
const DEPTH: usize = 128;

fn matching(data: &[u8], a: usize, b: usize, from: usize, limit: usize) -> usize {
    let (a, b) = (&data[a + from..a + limit], &data[b + from..b + limit]);
    from + a.iter().zip(b).position(|(a, b)| a != b).unwrap_or(limit - from)
}

impl<'a> Finder<'a> {
    fn new(data: &'a [u8], window: usize) -> Self {
        let table = || vec![NONE; 1 << HASH_BITS];
        Self { data, window, head: table(), children: vec![[NONE; 2]; data.len()], short: [table(), table()] }
    }

    fn hash(&self, at: usize, length: usize) -> usize {
        let word = self.data[at..at + length].iter().fold(0u32, |word, b| word << 8 | u32::from(*b));
        (word.wrapping_mul(0x9E37_79B1) >> (32 - HASH_BITS)) as usize
    }

    /// 把 `at` 放进来，顺便找出它和前面的重复：（长度，距离），两样都递增。
    /// `full` 是假时长度只量到 `COMPARE`：大片一样的数据里处处量到底会慢得没完。
    fn insert(&mut self, at: usize, end: usize, full: bool, found: &mut Vec<(u32, u32)>) {
        let limit = end - at;
        let first = found.len();
        for length in [2, 3] {
            if limit >= length {
                let slot = self.hash(at, length);
                let before = std::mem::replace(&mut self.short[length - 2][slot], at as u32) as usize;
                if before < at && at - before <= self.window {
                    let length = matching(self.data, before, at, 0, limit.min(8));
                    if length >= 2 && found[first..].last().is_none_or(|f| f.0 < length as u32) {
                        found.push((length as u32, (at - before) as u32));
                    }
                }
            }
        }
        if limit < 4 {
            return;
        }
        let slot = self.hash(at, 4);
        let mut node = std::mem::replace(&mut self.head[slot], at as u32);
        // 比 `at` 小的接到左边的空位，大的接到右边
        let mut ends = [(at, 0), (at, 1)];
        let mut same = [0, 0];
        let mut best = 3.max(found[first..].last().map_or(0, |f| f.0 as usize));
        for _ in 0..DEPTH {
            let place = node as usize;
            if node == NONE || at - place > self.window {
                break;
            }
            let compare = limit.min(COMPARE);
            let length = matching(self.data, place, at, same[0].min(same[1]), compare);
            if length > best {
                best = length;
                let full = if length == compare && full { matching(self.data, place, at, length, limit) } else { length };
                found.push((full as u32, (at - place) as u32));
            }
            if length == compare {
                // 内容一样：用新的位置顶替旧的
                let old = self.children[place];
                self.children[ends[0].0][ends[0].1] = old[0];
                self.children[ends[1].0][ends[1].1] = old[1];
                return;
            }
            let side = usize::from(self.data[place + length] > self.data[at + length]);
            self.children[ends[side].0][ends[side].1] = node;
            ends[side] = (place, 1 - side);
            same[side] = length;
            node = self.children[place][1 - side];
        }
        for (place, side) in ends {
            self.children[place][side] = NONE;
        }
    }
}

// ── 代价 ────────────────────────────────────────────────────────────────────

fn log2(value: f32) -> f32 {
    value.log2()
}

/// 每个符号要几位。没出现过的给一个比最少见的还贵一点的价。
fn symbol_costs(counts: &[u32]) -> Vec<f32> {
    let total = log2(counts.iter().sum::<u32>().max(1) as f32);
    counts.iter().map(|n| if *n == 0 { total + 2.0 } else { (total - log2(*n as f32)).max(0.05) }).collect()
}

/// 一张直方图大约要多少位：内容加上码表本身。
fn cost(counts: &[u32]) -> f32 {
    cost_of(counts.iter().copied())
}

/// 两张并成一张要多少位。
fn joined_cost(a: &[u32], b: &[u32]) -> f32 {
    cost_of(a.iter().zip(b).map(|(a, b)| a + b))
}

fn cost_of(counts: impl Iterator<Item = u32> + Clone) -> f32 {
    let total = counts.clone().sum::<u32>();
    let log_total = log2(total.max(1) as f32);
    let (mut bits, mut used, mut zeros) = (0.0, 0, 0u32);
    let mut lengths = [0u32; 18];
    for count in counts.clone() {
        if count == 0 {
            zeros += 1;
            continue;
        }
        let length = log_total - log2(count as f32);
        bits += count as f32 * length;
        used += 1;
        lengths[(length + 0.5).min(15.0) as usize] += 1;
        while zeros > 0 {
            // 一段 0 每三位附加位管八倍长
            lengths[if zeros < 3 { 0 } else { 17 }] += if zeros < 3 { zeros } else { 1 };
            bits += if zeros < 3 { 0.0 } else { 3.0 };
            zeros = if zeros < 3 { 0 } else { zeros >> 3 };
        }
    }
    if used <= 4 {
        // 简单码表：码长只能是整数
        let mut all: Vec<u32> = counts.filter(|n| *n > 0).collect();
        all.sort_unstable();
        return match all[..] {
            [] | [_] => 12.0,
            [a, b] => 20.0 + (a + b) as f32,
            [a, b, c] => 28.0 + (2 * (a + b) + c) as f32,
            _ => 37.0 + bits.max(total as f32),
        };
    }
    let total = lengths.iter().sum::<u32>() as f32;
    let table: f32 = lengths.iter().filter(|n| **n > 0).map(|n| *n as f32 * (log2(total) - log2(*n as f32)) + 3.0).sum();
    bits + table + 14.0
}

fn joined(a: &[u32], b: &[u32]) -> Vec<u32> {
    a.iter().zip(b).map(|(a, b)| a + b).collect()
}

struct Group {
    counts: Vec<u32>,
    cost: f32,
    members: Vec<usize>,
}

/// 把直方图归并成几组，省的位数多于码表的开销就并。返回每个直方图属于哪组。
fn cluster(groups: Vec<(Vec<u32>, Vec<usize>)>, limit: usize, size: usize) -> (Vec<usize>, Vec<Vec<u32>>) {
    // 两两都试太慢：先每 64 个一批各自归并，再合起来归并
    let mut groups: Vec<Group> = groups.into_iter().map(|(counts, members)| Group { cost: cost(&counts), counts, members }).collect();
    if groups.len() > 64 {
        let mut rest = groups.into_iter();
        groups = Vec::new();
        loop {
            let mut batch: Vec<Group> = rest.by_ref().take(64).collect();
            if batch.is_empty() {
                break;
            }
            merge(&mut batch, 64);
            groups.extend(batch);
        }
    }
    merge(&mut groups, limit);
    let mut owner = vec![0; size];
    // 按第一个成员的先后编号，对照表里的号才好压
    groups.sort_by_key(|g| g.members.iter().copied().min());
    for (i, group) in groups.iter().enumerate() {
        group.members.iter().for_each(|m| owner[*m] = i);
    }
    (owner, groups.into_iter().map(|g| g.counts).collect())
}

fn merge(groups: &mut Vec<Group>, limit: usize) {
    let gain = |a: &Group, b: &Group| a.cost + b.cost - joined_cost(&a.counts, &b.counts);
    // 每组记住和它后面哪一组并最划算
    let best = |groups: &[Group], i: usize| {
        (i + 1..groups.len()).map(|j| (gain(&groups[i], &groups[j]), j)).fold((-FAR, i), |a, b| if b.0 > a.0 { b } else { a })
    };
    let mut table: Vec<(f32, usize)> = (0..groups.len()).map(|i| best(groups, i)).collect();
    while groups.len() > 1 {
        let (i, &(saved, j)) = table.iter().enumerate().max_by(|a, b| a.1 .0.total_cmp(&b.1 .0)).unwrap_or((0, &(-FAR, 0)));
        if saved <= 0.0 && groups.len() <= limit || i == j {
            return;
        }
        let other = groups.swap_remove(j);
        table.swap_remove(j);
        let moved = groups.len();
        groups[i].counts = joined(&groups[i].counts, &other.counts);
        groups[i].cost = cost(&groups[i].counts);
        groups[i].members.extend(other.members);
        for k in 0..groups.len() {
            // 指着被并掉的、挪了位置的、变了的，都重新算
            if k == i || k == j || [i, j, moved].contains(&table[k].1) {
                table[k] = best(groups, k);
            } else {
                for changed in [i, j] {
                    if changed > k && changed < groups.len() {
                        let value = gain(&groups[k], &groups[changed]);
                        if value > table[k].0 {
                            table[k] = (value, changed);
                        }
                    }
                }
            }
        }
    }
}

// ── 分段 ────────────────────────────────────────────────────────────────────

/// 一串符号分成几段，每段属于一类，同一类共用码表：（类，长度）。
#[derive(Clone, Default)]
struct Split {
    types: usize,
    runs: Vec<(usize, usize)>,
}

fn histogram(symbols: &[u16], alphabet: usize) -> Vec<u32> {
    let mut counts = vec![0; alphabet];
    symbols.iter().for_each(|s| counts[usize::from(*s)] += 1);
    counts
}

/// 换一次段大约要写这么多位。
const SWITCH: f32 = 24.0;
const MAX_TYPES: usize = 32;

fn split(symbols: &[u16], alphabet: usize, chunk: usize) -> Split {
    let whole = Split { types: 1, runs: vec![(0, symbols.len())] };
    let chunk = chunk.max(symbols.len().div_ceil(1024));
    if symbols.len() < chunk * 2 {
        return whole;
    }
    // 先切成小块，相邻的两块并起来更省就并
    let mut parts: Vec<(Vec<u32>, f32)> = symbols
        .chunks(chunk)
        .map(|c| {
            let counts = histogram(c, alphabet);
            let cost = cost(&counts);
            (counts, cost)
        })
        .collect();
    let gain = |a: &(Vec<u32>, f32), b: &(Vec<u32>, f32)| a.1 + b.1 + SWITCH - joined_cost(&a.0, &b.0);
    let mut gains: Vec<f32> = parts.windows(2).map(|w| gain(&w[0], &w[1])).collect();
    while let Some((i, best)) = gains.iter().enumerate().max_by(|a, b| a.1.total_cmp(b.1)) {
        if *best <= 0.0 && parts.len() <= 256 {
            break;
        }
        let next = parts.remove(i + 1);
        gains.remove(i);
        let counts = joined(&parts[i].0, &next.0);
        parts[i] = (counts.clone(), cost(&counts));
        if i > 0 {
            gains[i - 1] = gain(&parts[i - 1], &parts[i]);
        }
        if i < gains.len() {
            gains[i] = gain(&parts[i], &parts[i + 1]);
        }
    }
    let count = parts.len();
    let (_, mut kinds) = cluster(parts.into_iter().enumerate().map(|(i, p)| (p.0, vec![i])).collect(), MAX_TYPES, count);
    // 类定下来以后，逐个符号重新找最省的分界
    let mut labels = vec![0u8; symbols.len()];
    for _ in 0..3 {
        if kinds.len() < 2 {
            return whole;
        }
        let costs: Vec<Vec<f32>> = kinds.iter().map(|k| symbol_costs(k)).collect();
        let mut totals = vec![0f32; kinds.len()];
        // 每个位置：哪些类在这里是从别的类换来的、当时最省的是哪类
        let mut changed = vec![0u32; symbols.len()];
        for (at, symbol) in symbols.iter().enumerate() {
            let (low, best) = totals.iter().enumerate().fold((FAR, 0), |a, (i, t)| if *t < a.0 { (*t, i) } else { a });
            labels[at] = best as u8;
            for (kind, total) in totals.iter_mut().enumerate() {
                if *total > low + SWITCH {
                    *total = low + SWITCH;
                    changed[at] |= 1 << kind;
                }
                *total += costs[kind][usize::from(*symbol)] - low;
            }
        }
        let mut kind = totals.iter().enumerate().fold((FAR, 0), |a, (i, t)| if *t < a.0 { (*t, i) } else { a }).1;
        for at in (0..symbols.len()).rev() {
            let before = usize::from(labels[at]);
            labels[at] = kind as u8;
            if changed[at] >> kind & 1 != 0 {
                kind = before;
            }
        }
        let mut next = vec![vec![0u32; alphabet]; kinds.len()];
        labels.iter().zip(symbols).for_each(|(l, s)| next[usize::from(*l)][usize::from(*s)] += 1);
        // 没人用的类去掉，编号跟着变，标签下一遍会重算；最后一遍在下面按出现先后重新编号
        kinds = next;
        if kinds.iter().any(|k| k.iter().all(|n| *n == 0)) {
            kinds.retain(|k| k.iter().any(|n| *n > 0));
        }
    }
    let mut order: Vec<u8> = Vec::new();
    let mut runs: Vec<(usize, usize)> = Vec::new();
    for label in &labels {
        let kind = order.iter().position(|l| l == label).unwrap_or_else(|| {
            order.push(*label);
            order.len() - 1
        });
        match runs.last_mut() {
            Some(run) if run.0 == kind => run.1 += 1,
            _ => runs.push((kind, 1)),
        }
    }
    Split { types: order.len(), runs }
}

// ── 选命令 ──────────────────────────────────────────────────────────────────

#[derive(Clone, Copy, Debug)]
struct Command {
    insert: u32,
    copy: u32,
    distance: u32,
    /// 0–15 是短距离码，16 起是写明的距离。
    code: u32,
}

/// 距离码的两个参数，决定附加位怎么分。
#[derive(Clone, Copy, PartialEq)]
struct Shape {
    postfix: u32,
    direct: u32,
}

impl Shape {
    fn alphabet(self) -> usize {
        (16 + self.direct + (48 << self.postfix)) as usize
    }

    /// 写明的距离：（符号，附加值，附加位数）。
    fn symbol(self, distance: u32) -> (usize, u32, u32) {
        if distance <= self.direct {
            return (15 + distance as usize, 0, 0);
        }
        let value = distance - self.direct - 1;
        let low = value & ((1 << self.postfix) - 1);
        let value = (value >> self.postfix) + 4;
        let bits = value.ilog2() - 1;
        let half = value >> bits & 1;
        let symbol = 16 + self.direct + (((2 * (bits - 1) + half) << self.postfix) | low);
        (symbol as usize, value & ((1 << bits) - 1), bits)
    }
}

struct Costs {
    /// 前若干个字节都当字面量写的总价，下标从这一段的开头算。
    literals: Vec<f64>,
    commands: Vec<f32>,
    distances: Vec<f32>,
    shape: Shape,
}

/// 命令符号：插入码、复制码、距离是不是省掉（和上一个一样）。
fn command_symbol(insert: usize, copy: usize, same: bool) -> usize {
    let cell = match (insert >> 3, copy >> 3) {
        (0, 0) if same => 0,
        (0, 1) if same => 1,
        (0, 0) => 2,
        (0, 1) => 3,
        (1, 0) => 4,
        (1, 1) => 5,
        (0, _) => 6,
        (_, 0) => 7,
        (1, _) => 8,
        (_, 1) => 9,
        _ => 10,
    };
    debug_assert!(usize::from(CELLS[cell].0) == insert & !7 && usize::from(CELLS[cell].1) == copy & !7);
    cell << 6 | (insert & 7) << 3 | copy & 7
}

fn implicit(insert: usize, copy: usize, code: u32) -> bool {
    code == 0 && insert < 8 && copy < 16
}

#[derive(Clone, Copy)]
struct Node {
    cost: f64,
    command: Command,
    ring: [u32; 4],
}

fn short_distance(ring: &[u32; 4], code: usize) -> Option<u32> {
    let (which, delta) = SHORT[code];
    ring[usize::from(which)].checked_add_signed(delta.into()).filter(|d| *d > 0)
}

/// 选出最省的一串命令。最后一条可以只有字面量（`copy` 是 0）。
fn choose(data: &[u8], start: usize, end: usize, window: usize, found: &[(u32, u32)], index: &[u32], costs: &Costs, ring: [u32; 4]) -> Vec<Command> {
    let count = end - start;
    let empty = Command { insert: 0, copy: 0, distance: 0, code: 0 };
    let mut nodes = vec![Node { cost: f64::INFINITY, command: empty, ring }; count + 1];
    nodes[0].cost = 0.0;
    let copies: Vec<u8> = (0..=COPY[23].0).map(|l| if l < 2 { 0 } else { code_of(&COPY, l) as u8 }).collect();
    let copy_code = |length: u32| copies.get(length as usize).map_or(23, |c| usize::from(*c));
    // 从哪些位置开始攒字面量最有希望：（代价减去到那里为止的字面量总价，位置）
    let mut starts: Vec<(f64, usize)> = Vec::new();
    let mut skip = 0;
    for at in 0..count {
        if nodes[at].cost.is_finite() {
            if at > 0 {
                let node = nodes[at];
                let before = nodes[at - node.command.copy as usize - node.command.insert as usize].ring;
                nodes[at].ring = before;
                if node.command.code != 0 {
                    nodes[at].ring = [node.command.distance, before[0], before[1], before[2]];
                }
            }
            let score = nodes[at].cost - costs.literals[at];
            let place = starts.partition_point(|s| s.0 <= score);
            if place < 8 {
                starts.insert(place, (score, at));
                starts.truncate(8);
            }
        }
        if at < skip {
            continue;
        }
        let here = start + at;
        let limit = count - at;
        let matches = &found[index[at] as usize..index[at + 1] as usize];
        for (rank, &(score, from)) in starts.iter().enumerate() {
            let insert = (at - from) as u32;
            let insert_code = code_of(&INSERT, insert);
            let base = score + costs.literals[at] + f64::from(INSERT[insert_code].1);
            let ring = nodes[from].ring;
            let mut relax = |length: u32, distance: u32, code: u32, price: f32| {
                let copy = copy_code(length);
                let same = implicit(insert_code, copy, code);
                let symbol = command_symbol(insert_code, copy, same);
                let cost = base + f64::from(costs.commands[symbol] + f32::from(COPY[copy].1) + if same { 0.0 } else { price });
                let node = &mut nodes[at + length as usize];
                if cost < node.cost {
                    node.cost = cost;
                    node.command = Command { insert, copy: length, distance, code };
                }
            };
            let mut best = 1;
            for code in 0..16 {
                let Some(distance) = short_distance(&ring, code) else { continue };
                let back = distance as usize;
                if back > here.min(window) || best >= limit || data[here + best] != data[here + best - back] {
                    continue;
                }
                let length = matching(data, here - back, here, 0, limit);
                if length > best {
                    let price = costs.distances[code];
                    lengths(best + 1, length).for_each(|l| relax(l as u32, distance, code as u32, price));
                    best = length;
                }
            }
            if rank >= 3 {
                continue;
            }
            let mut done = 1;
            for &(length, distance) in matches {
                let (symbol, _, bits) = costs.shape.symbol(distance);
                let price = costs.distances[symbol] + bits as f32;
                lengths(done + 1, length as usize).for_each(|l| relax(l as u32, distance, 16, price));
                done = length as usize;
            }
        }
        // 很长的重复直接跳过去，里面不再细找
        if let Some(&(length, _)) = matches.last().filter(|m| m.0 > 400) {
            skip = at + length as usize - 64;
        }
    }
    let mut out = Vec::new();
    let finish = starts.iter().map(|(score, at)| (score + costs.literals[count], *at)).fold((f64::INFINITY, 0), |a, b| if b.0 < a.0 { b } else { a });
    let mut at = count;
    if nodes[count].cost > finish.0 {
        out.push(Command { insert: (count - finish.1) as u32, ..empty });
        at = finish.1;
    }
    while at > 0 {
        let command = nodes[at].command;
        out.push(command);
        at -= (command.insert + command.copy) as usize;
    }
    out.reverse();
    out
}

/// 要试的长度：短的个个试，长的只试最长的和差一点的。
fn lengths(from: usize, to: usize) -> impl Iterator<Item = usize> {
    (from..=to).filter(move |l| *l <= 96 || *l + 2 > to)
}

// ── 码表 ────────────────────────────────────────────────────────────────────

/// 每个符号的码长，不超过 `limit`。超了就把次数的下限抬高再来。
fn code_lengths(counts: &[u32], limit: u8) -> Vec<u8> {
    let mut lengths = vec![0u8; counts.len()];
    let used: Vec<usize> = (0..counts.len()).filter(|i| counts[*i] > 0).collect();
    if used.len() < 2 {
        used.iter().for_each(|i| lengths[*i] = 1);
        return lengths;
    }
    let mut floor = 1;
    loop {
        // 两个队列的做法：叶子排好序，新造的节点自然也是从小到大
        let mut leaves: Vec<(u32, usize)> = used.iter().map(|i| (counts[*i].max(floor), *i)).collect();
        leaves.sort_unstable();
        let mut weights: Vec<u32> = leaves.iter().map(|l| l.0).collect();
        let mut parents = vec![0usize; used.len() * 2 - 1];
        let (mut leaf, mut inner) = (0, used.len());
        for node in used.len()..parents.len() {
            let mut total = 0;
            for _ in 0..2 {
                let pick = if leaf < used.len() && (inner >= node || weights[leaf] <= weights[inner]) { &mut leaf } else { &mut inner };
                total += weights[*pick];
                parents[*pick] = node;
                *pick += 1;
            }
            weights.push(total);
        }
        let mut depth = vec![0u8; parents.len()];
        for node in (0..parents.len() - 1).rev() {
            depth[node] = depth[parents[node]].saturating_add(1);
        }
        if depth[..used.len()].iter().all(|d| *d <= limit) {
            leaves.iter().zip(&depth).for_each(|(l, d)| lengths[l.1] = *d);
            return lengths;
        }
        floor *= 2;
    }
}

/// 每个符号的码（低位在前）和码长。
fn codes(lengths: &[u8]) -> Vec<(u16, u8)> {
    let mut out = vec![(0, 0); lengths.len()];
    let mut code = 0u16;
    for length in 1..=15 {
        for (symbol, _) in lengths.iter().enumerate().filter(|(_, l)| **l == length) {
            out[symbol] = (code.reverse_bits() >> (16 - length), length);
            code += 1;
        }
        code <<= 1;
    }
    out
}

/// 码长表的游程：（符号，附加值）。
fn length_runs(lengths: &[u8]) -> Vec<(u8, u8)> {
    let mut out = Vec::new();
    let mut previous = 8;
    let used = lengths.iter().rposition(|l| *l > 0).map_or(0, |i| i + 1);
    for run in lengths[..used].chunk_by(|a, b| a == b) {
        let value = run[0];
        let mut count = run.len();
        let (code, bits) = if value == 0 { (17, 3) } else { (16, 2) };
        if value != 0 && value != previous {
            out.push((value, 0));
            previous = value;
            count -= 1;
        }
        // 正好 7、11 个时先写一个，剩下的一条就够，比两条省
        if count == if value == 0 { 11 } else { 7 } {
            out.push((value, 0));
            count -= 1;
        }
        if count < 3 {
            out.extend(std::iter::repeat_n((value, 0), count));
            continue;
        }
        let start = out.len();
        count -= 3;
        loop {
            out.push((code, (count & ((1 << bits) - 1)) as u8));
            count >>= bits;
            if count == 0 {
                break;
            }
            count -= 1;
        }
        out[start..].reverse();
    }
    out
}

/// 写一张码表，返回每个符号的码。
fn write_tree(out: &mut Bits, counts: &[u32], alphabet: usize) -> Vec<(u16, u8)> {
    let mut lengths = code_lengths(counts, 15);
    let mut used: Vec<usize> = (0..counts.len()).filter(|i| counts[*i] > 0).collect();
    if used.len() <= 4 {
        if used.is_empty() {
            used.push(0);
        }
        let width = usize::BITS - (alphabet - 1).leading_zeros();
        used.sort_by_key(|s| (lengths[*s], *s));
        out.put(1 | (used.len() as u32 - 1) << 2, 4);
        used.iter().for_each(|s| out.put(*s as u32, width));
        if used.len() == 4 {
            out.put(u32::from(lengths[used[0]] == 1), 1);
        }
        if used.len() == 1 {
            lengths.fill(0);
        }
        return codes(&lengths);
    }
    // 给游程让路有时更省：把相近的次数抹平，码长一样的就连成片
    let smooth = code_lengths(&smoothed(counts), 15);
    let price = |lengths: &[u8]| {
        let body: u64 = counts.iter().zip(lengths).map(|(n, l)| u64::from(*n) * u64::from(*l)).sum();
        let mut probe = Bits::default();
        write_lengths(&mut probe, lengths);
        body + probe.length() as u64
    };
    if price(&smooth) < price(&lengths) {
        lengths = smooth;
    }
    write_lengths(out, &lengths);
    codes(&lengths)
}

/// 相邻而次数差不多的一段改成同一个次数；不会把用到的变成 0。
fn smoothed(counts: &[u32]) -> Vec<u32> {
    let mut out = counts.to_vec();
    let mut start = 0;
    while start < counts.len() {
        let (mut sum, mut end) = (0u64, start);
        while end < counts.len() && counts[end] > 0 {
            let average = (sum + u64::from(counts[end])) as f32 / (end - start + 1) as f32;
            let first = counts[start] as f32;
            if end > start && ((counts[end] as f32 - average).abs() > average * 0.35 + 1.0 || (first - average).abs() > average * 0.35 + 1.0) {
                break;
            }
            sum += u64::from(counts[end]);
            end += 1;
        }
        if end - start >= 4 {
            out[start..end].fill(((sum + (end - start) as u64 / 2) / (end - start) as u64).max(1) as u32);
        }
        start = end.max(start + 1);
    }
    out
}

fn write_lengths(out: &mut Bits, lengths: &[u8]) {
    let runs = length_runs(lengths);
    let mut counts = [0; 18];
    runs.iter().for_each(|r| counts[usize::from(r.0)] += 1);
    let meta = code_lengths(&counts, 5);
    let single = counts.iter().filter(|n| **n > 0).count() == 1;
    let last = if single { 18 } else { LENGTH_ORDER.iter().rposition(|i| meta[*i] > 0).map_or(0, |i| i + 1) };
    let skip = match LENGTH_ORDER.iter().position(|i| meta[*i] > 0) {
        Some(0 | 1) | None => 0,
        Some(2) => 2,
        Some(_) => 3,
    };
    out.put(skip as u32, 2);
    for slot in &LENGTH_ORDER[skip..last] {
        let (code, width) = [(0, 2), (7, 4), (3, 3), (2, 2), (1, 2), (15, 4)][usize::from(meta[*slot])];
        out.put(code, width);
    }
    let codes = codes(&meta);
    for (symbol, extra) in runs {
        if !single {
            out.code(codes[usize::from(symbol)]);
        }
        match symbol {
            16 => out.put(extra.into(), 2),
            17 => out.put(extra.into(), 3),
            _ => {}
        }
    }
}

/// 上下文到树的对照表：先把号换成「离上次用它多久」，0 就多了，再压 0 的游程。
fn write_map(out: &mut Bits, map: &[usize], trees: usize) {
    out.small(trees);
    if trees == 1 {
        return;
    }
    let mut order: Vec<usize> = (0..trees).collect();
    let moved: Vec<usize> = map
        .iter()
        .map(|tree| {
            let i = order.iter().position(|t| t == tree).unwrap_or(0);
            order[..=i].rotate_right(1);
            i
        })
        .collect();
    let write = |max: u32| {
        let mut symbols: Vec<(usize, u32, u32)> = Vec::new();
        for run in moved.chunk_by(|a, b| a == b) {
            if run[0] != 0 {
                symbols.extend(run.iter().map(|v| (v + max as usize, 0, 0)));
                continue;
            }
            let mut left = run.len() as u32;
            while left > 0 {
                let bits = left.ilog2().min(max);
                let extra = (left - (1 << bits)).min((1 << bits) - 1);
                symbols.push((bits as usize, extra, bits));
                left -= (1 << bits) + extra;
            }
        }
        let mut out = Bits::default();
        out.put(u32::from(max > 0), 1);
        if max > 0 {
            out.put(max - 1, 4);
        }
        let mut counts = vec![0; trees + max as usize];
        symbols.iter().for_each(|s| counts[s.0] += 1);
        let codes = write_tree(&mut out, &counts, counts.len());
        for (symbol, extra, bits) in symbols {
            out.code(codes[symbol]);
            out.put(extra, bits);
        }
        out.put(1, 1);
        out
    };
    if let Some(best) = (0..=8).map(write).min_by_key(Bits::length) {
        out.append(&best);
    }
}

// ── 写一段 ──────────────────────────────────────────────────────────────────

/// 分段的写出：到了段的边界先写换段的码。
struct Blocks {
    runs: std::vec::IntoIter<(usize, usize)>,
    kinds: Vec<(u16, u8)>,
    counts: Vec<(u16, u8)>,
    types: usize,
    current: usize,
    previous: usize,
    left: usize,
}

impl Blocks {
    fn new(out: &mut Bits, split: &Split) -> Self {
        let mut blocks = Self {
            runs: split.runs.clone().into_iter(),
            kinds: Vec::new(),
            counts: Vec::new(),
            types: split.types,
            current: 0,
            previous: 1,
            left: usize::MAX,
        };
        out.small(split.types);
        if split.types < 2 {
            return blocks;
        }
        let mut kinds = vec![0; split.types + 2];
        let mut counts = vec![0; 26];
        let mut state = (0, 1);
        for (i, (kind, length)) in split.runs.iter().enumerate() {
            if i > 0 {
                kinds[blocks.symbol(state, *kind)] += 1;
                state = (*kind, state.0);
            }
            counts[code_of(&BLOCK_COUNT, *length as u32)] += 1;
        }
        blocks.kinds = write_tree(out, &kinds, kinds.len());
        blocks.counts = write_tree(out, &counts, 26);
        blocks.start(out, true);
        blocks
    }

    fn symbol(&self, (current, previous): (usize, usize), next: usize) -> usize {
        if next == (current + 1) % self.types {
            1
        } else if next == previous {
            0
        } else {
            next + 2
        }
    }

    fn start(&mut self, out: &mut Bits, first: bool) {
        let Some((kind, length)) = self.runs.next() else { return };
        if !first {
            out.code(self.kinds[self.symbol((self.current, self.previous), kind)]);
            (self.previous, self.current) = (self.current, kind);
        }
        let code = code_of(&BLOCK_COUNT, length as u32);
        out.code(self.counts[code]);
        out.extra(&BLOCK_COUNT, code, length as u32);
        self.left = length;
    }

    fn next(&mut self, out: &mut Bits) -> usize {
        if self.left == 0 {
            self.start(out, false);
        }
        self.left -= 1;
        self.current
    }
}

/// 命令拆成的三串符号，和各自的上下文。
struct Streams {
    literals: Vec<u16>,
    commands: Vec<u16>,
    distances: Vec<u16>,
    distance_contexts: Vec<u8>,
}

fn streams(data: &[u8], start: usize, commands: &[Command], shape: Shape) -> Streams {
    let mut out = Streams { literals: Vec::new(), commands: Vec::new(), distances: Vec::new(), distance_contexts: Vec::new() };
    let mut at = start;
    for command in commands {
        let insert = at..at + command.insert as usize;
        out.literals.extend(data[insert].iter().map(|b| u16::from(*b)));
        at += (command.insert + command.copy) as usize;
        let (insert, copy) = (code_of(&INSERT, command.insert), code_of(&COPY, command.copy.max(2)));
        let same = command.copy == 0 || implicit(insert, copy, command.code);
        // 只有字面量的结尾：复制那一半不会被读，写什么都行，但插入码大时没有省距离的写法
        out.commands.push(command_symbol(insert, copy, same && insert < 8) as u16);
        if !same {
            let symbol = if command.code < 16 { command.code as usize } else { shape.symbol(command.distance).0 };
            out.distances.push(symbol as u16);
            out.distance_contexts.push(distance_context(command.copy as usize) as u8);
        }
    }
    out
}

/// 分段加上下文以后，每个（类，上下文）用哪棵树。
struct Trees {
    map: Vec<usize>,
    counts: Vec<Vec<u32>>,
}

fn context_trees(symbols: &[u16], contexts: impl Fn(usize, usize) -> usize, split: &Split, size: usize, alphabet: usize) -> Trees {
    let mut all = vec![vec![0u32; alphabet]; split.types * size];
    let mut at = 0;
    for (kind, length) in &split.runs {
        for i in at..at + length {
            all[kind * size + contexts(*kind, i)][usize::from(symbols[i])] += 1;
        }
        at += length;
    }
    let used: Vec<bool> = all.iter().map(|h| h.iter().any(|n| *n > 0)).collect();
    let groups: Vec<(Vec<u32>, Vec<usize>)> = all.into_iter().enumerate().filter(|(i, _)| used[*i]).map(|(i, h)| (h, vec![i])).collect();
    if groups.is_empty() {
        return Trees { map: vec![0; split.types * size], counts: vec![vec![0; alphabet]] };
    }
    let (mut map, counts) = cluster(groups, 256, split.types * size);
    // 没出现过的上下文跟着前一个，对照表才短
    for i in 0..map.len() {
        if !used[i] {
            map[i] = if i > 0 { map[i - 1] } else { (0..map.len()).find(|i| used[*i]).map_or(0, |i| map[i]) };
        }
    }
    Trees { map, counts }
}

/// 压 `start..end` 这一段，接着写进 `out`。返回结束时最近的四个距离。
fn piece(out: &mut Bits, data: &[u8], start: usize, end: usize, finder: &mut Finder<'_>, ring: [u32; 4]) -> [u32; 4] {
    let count = end - start;
    let (mut found, mut index) = (Vec::new(), vec![0u32]);
    let mut quiet = 0;
    for at in start..end {
        let first = found.len();
        finder.insert(at, end, quiet == 0, &mut found);
        // 大片一样的数据里每个位置都有很长的重复：记一条就够
        if quiet > 0 {
            quiet -= 1;
            found.truncate(first);
        } else if let Some(&(length, _)) = found.last().filter(|f| found.len() > first && f.0 > 400) {
            quiet = length - 65;
        }
        index.push(found.len() as u32);
    }
    let mut costs = first_costs(&data[start..end]);
    let mut best: Option<(Bits, Vec<Command>)> = None;
    for pass in 0..PASSES {
        let commands = choose(data, start, end, finder.window, &found, &index, &costs, ring);
        let shape = best_shape(&commands);
        let (bits, next) = write(data, start, end, &commands, shape, pass + 1 < PASSES);
        if best.as_ref().is_none_or(|b| bits.length() < b.0.length()) {
            best = Some((bits, commands));
        }
        costs = next;
    }
    let Some((bits, commands)) = best.filter(|b| b.0.length() < count * 8) else {
        // 压不动：原样放
        let nibbles = (usize::BITS - (count - 1).leading_zeros()).div_ceil(4).max(4);
        out.put(0, 1);
        out.put(nibbles - 4, 2);
        out.put((count - 1) as u32, nibbles * 4);
        out.put(1, 1);
        out.put(0, (8 - out.count % 8) % 8);
        data[start..end].iter().for_each(|b| out.put(u32::from(*b), 8));
        return ring;
    };
    out.append(&bits);
    commands.iter().filter(|c| c.copy > 0 && c.code != 0).fold(ring, |r, c| [c.distance, r[0], r[1], r[2]])
}

/// 第一遍的代价：字面量按附近的分布估，命令和距离按「越大越贵」估。
fn first_costs(data: &[u8]) -> Costs {
    const AREA: usize = 2048;
    let mut literals = vec![0f64];
    let mut total = 0.0;
    for (i, chunk) in data.chunks(AREA).enumerate() {
        let near = &data[(i * AREA).saturating_sub(AREA)..data.len().min((i + 2) * AREA)];
        let mut counts = [0u32; 256];
        near.iter().for_each(|b| counts[usize::from(*b)] += 1);
        let costs = symbol_costs(&counts);
        for byte in chunk {
            total += f64::from(costs[usize::from(*byte)]);
            literals.push(total);
        }
    }
    let shape = Shape { postfix: 0, direct: 0 };
    let rising = |count: usize, base: f32| (0..count).map(|i| log2(base + i as f32)).collect();
    Costs { literals, commands: rising(704, 11.0), distances: rising(shape.alphabet(), 20.0), shape }
}

fn best_shape(commands: &[Command]) -> Shape {
    let price = |shape: &Shape| {
        let mut counts = vec![0; shape.alphabet()];
        let mut bits = 0;
        for command in commands.iter().filter(|c| c.copy > 0) {
            if command.code < 16 {
                counts[command.code as usize] += 1;
            } else {
                let (symbol, _, extra) = shape.symbol(command.distance);
                counts[symbol] += 1;
                bits += extra;
            }
        }
        cost(&counts) + bits as f32
    };
    let all = (0..4).flat_map(|postfix| [0, 1, 2, 4, 8, 15].map(|direct| Shape { postfix, direct: direct << postfix }));
    all.min_by(|a, b| price(a).total_cmp(&price(b))).unwrap_or(Shape { postfix: 0, direct: 0 })
}

/// 写一段，同时算出这样写时各符号的代价，给下一遍选命令用。
fn write(data: &[u8], start: usize, end: usize, commands: &[Command], shape: Shape, again: bool) -> (Bits, Costs) {
    let Streams { literals, commands: symbols, distances, distance_contexts } = streams(data, start, commands, shape);
    let literal_split = split(&literals, 256, 256);
    let command_split = split(&symbols, 704, 256);
    let distance_split = split(&distances, shape.alphabet(), 256);

    // 每个字面量前面的两个字节
    let before = |at: usize| (if at > 0 { data[at - 1] } else { 0 }, if at > 1 { data[at - 2] } else { 0 });
    let mut previous = Vec::with_capacity(literals.len());
    let mut at = start;
    for command in commands {
        previous.extend((at..at + command.insert as usize).map(before));
        at += (command.insert + command.copy) as usize;
    }
    let trees_for = |modes: &[u8]| {
        let context = |kind: usize, i: usize| context(modes[kind], previous[i].0, previous[i].1);
        context_trees(&literals, context, &literal_split, 64, 256)
    };
    let price = |trees: &Trees| trees.counts.iter().map(|c| cost(c)).sum::<f32>();
    // 每种上下文算法都整体试一遍，挑最省的；全归到一棵树也自然包括在里面
    let (mode, literal_trees) = [0, 1, 3]
        .map(|mode| (mode, trees_for(&vec![mode; literal_split.types])))
        .into_iter()
        .min_by(|a, b| price(&a.1).total_cmp(&price(&b.1)))
        .unwrap_or_else(|| (0, trees_for(&[0])));
    let distance_trees =
        context_trees(&distances, |_, i| usize::from(distance_contexts[i]), &distance_split, 4, shape.alphabet());
    let command_trees = context_trees(&symbols, |_, _| 0, &command_split, 1, 704);
    // 命令没有对照表，每类一棵树
    let command_counts: Vec<&Vec<u32>> = command_trees.map.iter().map(|t| &command_trees.counts[*t]).collect();

    let mut out = Bits::default();
    let count = end - start;
    let nibbles = (usize::BITS - (count - 1).leading_zeros()).div_ceil(4).max(4);
    out.put(0, 1);
    out.put(nibbles - 4, 2);
    out.put((count - 1) as u32, nibbles * 4);
    out.put(0, 1);
    let mut literal_blocks = Blocks::new(&mut out, &literal_split);
    let mut command_blocks = Blocks::new(&mut out, &command_split);
    let mut distance_blocks = Blocks::new(&mut out, &distance_split);
    out.put(shape.postfix, 2);
    out.put(shape.direct >> shape.postfix, 4);
    (0..literal_split.types).for_each(|_| out.put(u32::from(mode), 2));
    write_map(&mut out, &literal_trees.map, literal_trees.counts.len());
    write_map(&mut out, &distance_trees.map, distance_trees.counts.len());
    let literal_codes: Vec<_> = literal_trees.counts.iter().map(|c| write_tree(&mut out, c, 256)).collect();
    let command_codes: Vec<_> = command_counts.iter().map(|c| write_tree(&mut out, c, 704)).collect();
    let distance_codes: Vec<_> = distance_trees.counts.iter().map(|c| write_tree(&mut out, c, shape.alphabet())).collect();

    let literal_costs: Vec<Vec<f32>> = literal_trees.counts.iter().map(|c| symbol_costs(c)).collect();
    let mut costs = Costs {
        literals: Vec::with_capacity(count + 1),
        commands: symbol_costs(&histogram(&symbols, 704)),
        distances: symbol_costs(&histogram(&distances, shape.alphabet())),
        shape,
    };
    let mut total = 0f64;
    costs.literals.push(0.0);
    let mut price = |kind: usize, range: std::ops::Range<usize>| {
        for at in range.filter(|_| again) {
            let (a, b) = before(at);
            total += f64::from(literal_costs[literal_trees.map[kind * 64 + context(mode, a, b)]][usize::from(data[at])]);
            costs.literals.push(total);
        }
    };
    let mut at = start;
    let mut distance_symbols = distances.iter().zip(&distance_contexts);
    for (command, symbol) in commands.iter().zip(&symbols) {
        let kind = command_blocks.next(&mut out);
        out.code(command_codes[kind][usize::from(*symbol)]);
        out.extra(&INSERT, code_of(&INSERT, command.insert), command.insert);
        let copy = command.copy.max(2);
        out.extra(&COPY, code_of(&COPY, copy), copy);
        for _ in 0..command.insert {
            let kind = literal_blocks.next(&mut out);
            let (a, b) = before(at);
            out.code(literal_codes[literal_trees.map[kind * 64 + context(mode, a, b)]][usize::from(data[at])]);
            price(kind, at..at + 1);
            at += 1;
        }
        price(literal_blocks.current, at..at + command.copy as usize);
        at += command.copy as usize;
        if command.copy > 0 && *symbol >= 128 {
            let kind = distance_blocks.next(&mut out);
            if let Some((symbol, context)) = distance_symbols.next() {
                out.code(distance_codes[distance_trees.map[kind * 4 + usize::from(*context)]][usize::from(*symbol)]);
            }
            if command.code >= 16 {
                let (_, extra, bits) = shape.symbol(command.distance);
                out.put(extra, bits);
            }
        }
    }
    (out, costs)
}
