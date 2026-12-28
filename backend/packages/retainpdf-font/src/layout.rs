//! OpenType 排版表（`GSUB`、`GPOS`、`GDEF`）的子集：先算出能换出来的字形，再只留还用得上的规则。
//!
//! 设备微调表（低分辨率屏幕、可变字体用的）、附着点和连字光标位置不留。
use crate::read::{from, i16, u16, u32};
use std::cell::Cell;
use std::collections::{BTreeMap, HashMap};

// ── 写 ──────────────────────────────────────────────────────────────────────

/// 一块数据和它指向的别的块。写出时一样的块只写一份。
#[derive(Clone, Debug, Default, PartialEq, Eq, Hash)]
struct Node {
    bytes: Vec<u8>,
    /// （指针写在哪、指向谁）。16 位的指针。
    links: Vec<(usize, Node)>,
    /// 32 位的指针。
    far: Vec<(usize, Node)>,
}

impl Node {
    fn words(words: &[u16]) -> Self {
        Self { bytes: words.iter().flat_map(|w| w.to_be_bytes()).collect(), ..Self::default() }
    }

    fn word(&mut self, word: usize) -> &mut Self {
        self.bytes.extend_from_slice(&(word as u16).to_be_bytes());
        self
    }

    /// `None` 写成空指针。
    fn link(&mut self, child: Option<Node>) -> &mut Self {
        self.links.extend(child.map(|c| (self.bytes.len(), c)));
        self.word(0)
    }

    /// 个数和一串指针。
    fn list(&mut self, children: Vec<Option<Node>>) -> &mut Self {
        self.word(children.len());
        children.into_iter().for_each(|c| _ = self.link(c));
        self
    }
}

type Object = (Vec<u8>, Vec<(usize, usize)>, Vec<(usize, Node)>);

/// 排成一段数据。有指针超出 64 KB 回 `None`。
fn pack(root: &Node) -> Option<Vec<u8>> {
    fn intern(node: &Node, objects: &mut Vec<Object>, seen: &mut HashMap<Object, usize>) -> usize {
        let links = node.links.iter().map(|(at, child)| (*at, intern(child, objects, seen))).collect();
        let object = (node.bytes.clone(), links, node.far.clone());
        *seen.entry(object).or_insert_with_key(|object| {
            objects.push(object.clone());
            objects.len() - 1
        })
    }
    let mut objects = Vec::new();
    intern(root, &mut objects, &mut HashMap::new());
    // 子块总是先登记，倒着写出来就都排在指向它的块后面
    let mut places = vec![0; objects.len()];
    let mut out = Vec::new();
    for (i, object) in objects.iter().enumerate().rev() {
        places[i] = out.len();
        out.extend_from_slice(&object.0);
    }
    let mut far: HashMap<&Node, usize> = HashMap::new();
    for (object, place) in objects.iter().zip(&places) {
        for (at, child) in &object.1 {
            let offset = u16::try_from(places[*child] - place).ok()?;
            out[place + at..place + at + 2].copy_from_slice(&offset.to_be_bytes());
        }
    }
    for (object, place) in objects.iter().zip(&places).rev() {
        for (at, child) in &object.2 {
            let target = match far.get(child) {
                Some(target) => *target,
                None => {
                    let data = pack(child)?;
                    far.insert(child, out.len());
                    out.extend_from_slice(&data);
                    out.len() - data.len()
                }
            };
            out[place + at..place + at + 4].copy_from_slice(&((target - place) as u32).to_be_bytes());
        }
    }
    Some(out)
}

/// `glyphs` 从小到大。
fn write_coverage(glyphs: &[u16]) -> Node {
    let mut ranges: Vec<[u16; 3]> = Vec::new();
    for (i, glyph) in glyphs.iter().enumerate() {
        match ranges.last_mut() {
            Some(r) if r[1] + 1 == *glyph => r[1] = *glyph,
            _ => ranges.push([*glyph, *glyph, i as u16]),
        }
    }
    if ranges.len() * 3 < glyphs.len() {
        Node::words(&[&[2, ranges.len() as u16], ranges.as_flattened()].concat())
    } else {
        Node::words(&[&[1, glyphs.len() as u16], glyphs].concat())
    }
}

fn write_classes(classes: &BTreeMap<u16, u16>) -> Node {
    let mut ranges: Vec<[u16; 3]> = Vec::new();
    for (glyph, class) in classes.iter().filter(|c| *c.1 != 0) {
        match ranges.last_mut() {
            Some(r) if r[1] + 1 == *glyph && r[2] == *class => r[1] = *glyph,
            _ => ranges.push([*glyph, *glyph, *class]),
        }
    }
    let (Some(first), Some(last)) = (ranges.first().map(|r| r[0]), ranges.last().map(|r| r[1])) else {
        return Node::words(&[2, 0]);
    };
    let span = usize::from(last - first) + 1;
    if span + 1 < ranges.len() * 3 {
        let list = (first..=last).map(|g| classes.get(&g).copied().unwrap_or(0));
        return Node::words(&[1, first, span as u16].into_iter().chain(list).collect::<Vec<_>>());
    }
    Node::words(&[&[2, ranges.len() as u16], ranges.as_flattened()].concat())
}

// ── 读 ──────────────────────────────────────────────────────────────────────

/// `at` 处一个 16 位指针指向的数据；空指针是 `None`。
fn follow(data: &[u8], at: usize) -> Option<&[u8]> {
    u16(data, at).filter(|v| *v != 0).map(|v| from(data, usize::from(v)))
}

/// 从 `at` 起的 `count` 个数；不够就到头为止。
fn words(data: &[u8], at: usize, count: usize) -> Vec<u16> {
    (0..count).map_while(|i| u16(data, at + i * 2)).collect()
}

/// 个数开头的一串数。
fn counted(data: &[u8], at: usize) -> Vec<u16> {
    words(data, at + 2, usize::from(u16(data, at).unwrap_or(0)))
}

/// 覆盖表里的字形，下标就是覆盖序号。
fn coverage(data: &[u8]) -> Vec<u16> {
    match u16(data, 0) {
        Some(1) => counted(data, 2),
        Some(2) => {
            let mut out = Vec::new();
            for r in words(data, 4, usize::from(u16(data, 2).unwrap_or(0)) * 3).chunks_exact(3) {
                if out.len() + usize::from(r[1].saturating_sub(r[0])) >= 0x10000 {
                    break;
                }
                out.extend(r[0]..=r[1]);
            }
            out
        }
        _ => Vec::new(),
    }
}

/// 字形的类；不在表里的是 0 类。
fn classes(data: &[u8]) -> HashMap<u16, u16> {
    match u16(data, 0) {
        Some(1) => {
            let first = u16(data, 2).unwrap_or(0);
            counted(data, 4).into_iter().enumerate().map(|(i, class)| (first.wrapping_add(i as u16), class)).collect()
        }
        Some(2) => {
            let mut out = HashMap::new();
            let mut budget = 0x20000usize;
            for r in words(data, 4, usize::from(u16(data, 2).unwrap_or(0)) * 3).chunks_exact(3) {
                budget = budget.saturating_sub(usize::from(r[1].saturating_sub(r[0])) + 1);
                if budget == 0 {
                    break;
                }
                out.extend((r[0]..=r[1]).map(|g| (g, r[2])));
            }
            out
        }
        _ => HashMap::new(),
    }
}

/// 还能做多少步。坏字体可以让成千上万处指向同一大块数据，每读一段都记账，用完就停。
pub(crate) struct Budget(Cell<usize>);

impl Budget {
    pub fn new(steps: usize) -> Self {
        Self(Cell::new(steps))
    }

    fn spend(&self, steps: usize) -> Option<()> {
        let left = self.0.get().checked_sub(steps + 1);
        self.0.set(left.unwrap_or(0));
        left.map(drop)
    }
}

/// 字形集合。
#[derive(Clone)]
pub(crate) struct Set {
    bits: Vec<u64>,
    pub len: usize,
}

impl Set {
    pub fn new() -> Self {
        Self { bits: vec![0; 1024], len: 0 }
    }

    pub fn insert(&mut self, glyph: u16) -> bool {
        let slot = &mut self.bits[usize::from(glyph / 64)];
        let fresh = *slot >> (glyph % 64) & 1 == 0;
        *slot |= 1 << (glyph % 64);
        self.len += usize::from(fresh);
        fresh
    }

    pub fn has(&self, glyph: u16) -> bool {
        self.bits[usize::from(glyph / 64)] >> (glyph % 64) & 1 != 0
    }

    pub fn iter(&self) -> impl Iterator<Item = u16> + '_ {
        let words = self.bits.iter().enumerate().filter(|(_, word)| **word != 0);
        words.flat_map(|(i, word)| (0..64).filter(move |bit| word >> bit & 1 != 0).map(move |bit| (i * 64 + bit) as u16))
    }

    fn covers(&self, other: &Set) -> bool {
        self.bits.iter().zip(&other.bits).all(|(a, b)| b & !a == 0)
    }

    fn merge(&mut self, other: &Set) {
        self.bits.iter_mut().zip(&other.bits).for_each(|(a, b)| *a |= b);
        self.len = self.bits.iter().map(|b| b.count_ones() as usize).sum();
    }
}

/// 一条上下文规则。三段里的数按格式是字形、类或覆盖表的位置；`input` 不含第一个（格式 3 含）。
struct Rule {
    /// 前文、本身、后文。
    parts: [Vec<u16>; 3],
    /// （第几个字形，用哪个查找）。
    records: Vec<[u16; 2]>,
}

/// 上下文规则表的一种（GSUB 5/6、GPOS 7/8），`chained` 是带前后文的那种。
struct Contextual<'a> {
    data: &'a [u8],
    chained: bool,
    format: u16,
    coverage: Vec<u16>,
    /// 前文、本身、后文各自的分类（只有格式 2 有）。
    classes: [HashMap<u16, u16>; 3],
    /// 按第一个字形（格式 1，覆盖序号）或它的类（格式 2）分组。
    groups: Vec<Vec<Rule>>,
}

impl<'a> Contextual<'a> {
    fn parse(data: &'a [u8], chained: bool, budget: &Budget) -> Option<Self> {
        let format = u16(data, 0)?;
        let mut out = Self { data, chained, format, coverage: Vec::new(), classes: Default::default(), groups: Vec::new() };
        if format == 3 {
            out.groups = vec![vec![out.rule(data, 2)?]];
            return Some(out);
        }
        out.coverage = coverage(follow(data, 2)?);
        let mut at = 4;
        if format == 2 {
            let slots: &[usize] = if chained { &[0, 1, 2] } else { &[1] };
            for slot in slots {
                out.classes[*slot] = follow(data, at).map(classes).unwrap_or_default();
                at += 2;
            }
        }
        budget.spend(out.coverage.len() + out.classes.iter().map(HashMap::len).sum::<usize>())?;
        for offset in counted(data, at) {
            let set = from(data, usize::from(offset));
            let rules = if offset == 0 { Vec::new() } else { counted(set, 0) };
            let mut group = Vec::new();
            for rule in rules {
                let rule = out.rule(from(set, usize::from(rule)), 0);
                budget.spend(rule.as_ref().map_or(0, |r| r.records.len() + r.parts.iter().map(Vec::len).sum::<usize>()))?;
                group.extend(rule);
            }
            out.groups.push(group);
        }
        Some(out)
    }

    fn rule(&self, data: &[u8], mut at: usize) -> Option<Rule> {
        // 格式 3 的个数算上第一个，别的格式里列出来的少一个
        let first = usize::from(self.format != 3);
        // 真实的规则只有几个、十几个位置
        const MAX_LENGTH: usize = 512;
        let mut parts: [Vec<u16>; 3] = Default::default();
        let count;
        if self.chained {
            for (i, part) in parts.iter_mut().enumerate() {
                let length = usize::from(u16(data, at)?).checked_sub(if i == 1 { first } else { 0 }).filter(|n| *n <= MAX_LENGTH)?;
                *part = words(data, at + 2, length);
                if part.len() < length {
                    return None;
                }
                at += 2 + length * 2;
            }
            count = usize::from(u16(data, at)?);
            at += 2;
        } else {
            let length = usize::from(u16(data, at)?).checked_sub(first).filter(|n| *n <= MAX_LENGTH)?;
            count = usize::from(u16(data, at + 2)?);
            parts[1] = words(data, at + 4, length);
            if parts[1].len() < length {
                return None;
            }
            at += 4 + length * 2;
        }
        let records = words(data, at, count.min(MAX_LENGTH) * 2).chunks_exact(2).map(|c| [c[0], c[1]]).collect();
        Some(Rule { parts, records })
    }

    /// 一个位置上可能出现的字形：`part` 是前文、本身、后文。
    fn matches(&self, part: usize, value: u16, set: &Set, memo: &mut HashMap<(usize, u16), bool>) -> bool {
        match self.format {
            1 => set.has(value),
            _ => *memo.entry((part, value)).or_insert_with(|| self.glyphs(part, value, set).next().is_some()),
        }
    }

    fn glyphs<'s>(&'s self, part: usize, value: u16, set: &'s Set) -> Box<dyn Iterator<Item = u16> + 's> {
        match self.format {
            1 => Box::new(std::iter::once(value).filter(|g| set.has(*g))),
            2 if value == 0 => Box::new(set.iter().filter(move |g| self.classes[part].get(g).copied().unwrap_or(0) == 0)),
            2 => Box::new(self.classes[part].iter().filter(move |(g, c)| **c == value && set.has(**g)).map(|(g, _)| *g)),
            _ => Box::new(coverage(from(self.data, usize::from(value))).into_iter().filter(|g| set.has(*g))),
        }
    }

    /// 规则在这个集合里还有没有可能用上。
    fn possible(&self, rule: &Rule, set: &Set, memo: &mut HashMap<(usize, u16), bool>) -> bool {
        rule.parts.iter().enumerate().all(|(part, values)| values.iter().all(|v| self.matches(part, *v, set, memo)))
    }
}

/// 一张 `GSUB` 或 `GPOS`。
pub(crate) struct Layout<'a> {
    data: &'a [u8],
    positioning: bool,
    budget: Budget,
    lookups: Vec<Lookup<'a>>,
}

struct Lookup<'a> {
    kind: u16,
    flag: u16,
    filter: Option<u16>,
    subtables: Vec<&'a [u8]>,
}

impl<'a> Layout<'a> {
    pub fn parse(data: &'a [u8], positioning: bool) -> Option<Self> {
        let list = follow(data, 8)?;
        let extension = if positioning { 9 } else { 7 };
        let budget = Budget::new(50_000_000);
        // 每个查找都要占一份字形集合，个数也得有限度
        let lookups = counted(list, 0).into_iter().take(8192).map(|offset| {
            let table = from(list, usize::from(offset));
            let (mut kind, flag) = (u16(table, 0).unwrap_or(0), u16(table, 2).unwrap_or(0));
            let offsets = counted(table, 4);
            let filter = u16(table, 6 + offsets.len() * 2).filter(|_| flag & 0x10 != 0);
            let offsets = if budget.spend(offsets.len()).is_some() { offsets } else { Vec::new() };
            let mut subtables: Vec<&[u8]> = offsets.iter().map(|o| from(table, usize::from(*o))).collect();
            if kind == extension {
                kind = subtables.first().and_then(|s| u16(s, 2)).unwrap_or(0);
                subtables = subtables.iter().map(|s| from(s, u32(s, 4).unwrap_or(u32::MAX) as usize)).collect();
            }
            Lookup { kind, flag, filter, subtables }
        });
        let lookups = lookups.collect();
        Some(Self { data, positioning, budget, lookups })
    }

    /// 是不是上下文规则；值是带不带前后文。
    fn contextual(&self, kind: u16) -> Option<bool> {
        match kind.checked_sub(if self.positioning { 7 } else { 5 }) {
            Some(0) => Some(false),
            Some(1) => Some(true),
            _ => None,
        }
    }

    /// 每个特性：标签、用到的查找。
    fn features(&self) -> Vec<(u32, Vec<u16>)> {
        let Some(list) = follow(self.data, 6) else { return Vec::new() };
        let count = usize::from(u16(list, 0).unwrap_or(0));
        (0..count)
            .map_while(|i| Some((u32(list, 2 + i * 6)?, counted(follow(list, 6 + i * 6).unwrap_or(&[]), 2))))
            .collect()
    }

    pub fn has_feature(&self, tag: &[u8; 4]) -> bool {
        self.features().iter().any(|f| f.0 == u32::from_be_bytes(*tag))
    }

    /// 从特性出发能用到的查找，包括上下文规则里转去的。
    fn reachable(&self) -> Vec<bool> {
        let mut reached = vec![false; self.lookups.len()];
        let mut queue: Vec<u16> = self.features().into_iter().flat_map(|f| f.1).collect();
        while let Some(index) = queue.pop() {
            let index = usize::from(index);
            if index >= reached.len() || std::mem::replace(&mut reached[index], true) {
                continue;
            }
            let Some(chained) = self.contextual(self.lookups[index].kind) else { continue };
            let tables = self.lookups[index].subtables.iter().filter_map(|t| Contextual::parse(t, chained, &self.budget));
            queue.extend(tables.flat_map(|t| t.groups).flatten().flat_map(|r| r.records).map(|r| r[1]));
        }
        reached
    }

    /// 把 `glyphs` 里的字形经过替换能变成的都加进来（只对 `GSUB` 有意义）。
    pub fn close(&self, glyphs: &mut Set) {
        let mut starts: Vec<u16> = self.features().into_iter().flat_map(|f| f.1).collect();
        starts.sort_unstable();
        starts.dedup();
        let mut walk = Closure { layout: self, glyphs, done: HashMap::new() };
        loop {
            let before = walk.glyphs.len;
            starts.iter().for_each(|i| walk.lookup(usize::from(*i), None, 0));
            if walk.glyphs.len == before || self.budget.spend(0).is_none() {
                return;
            }
        }
    }

    /// 只留 `map` 里的字形，写出新表。什么都不剩回 `None`。
    pub fn subset(&self, map: &GlyphMap) -> Option<Vec<u8>> {
        let reachable = self.reachable();
        let identity: Vec<Option<u16>> = (0..self.lookups.len()).map(|i| Some(i as u16)).collect();
        // 先看哪些查找还有东西，编好新号，再正式写
        let mut next = 0;
        let kept: Vec<Option<u16>> = (0..self.lookups.len())
            .map(|i| {
                let alive = reachable[i] && !self.write_lookup(i, map, &identity).is_empty();
                next += u16::from(alive);
                alive.then(|| next - 1)
            })
            .collect();
        let lookups: Vec<(usize, Vec<Node>)> =
            (0..self.lookups.len()).filter(|i| kept[*i].is_some()).map(|i| (i, self.write_lookup(i, map, &kept))).collect();
        let (scripts, features) = self.write_features(&kept)?;
        let build = |extended: bool| {
            let mut list = Node::default();
            list.list(lookups.iter().map(|(i, tables)| Some(self.lookup_node(*i, tables, extended))).collect());
            let mut root = Node::words(&[1, 0]);
            root.link(Some(scripts.clone())).link(Some(features.clone())).link(Some(list));
            pack(&root)
        };
        // 指针装不下就把每个子表改用 32 位的指针
        build(false).or_else(|| build(true))
    }

    fn lookup_node(&self, index: usize, tables: &[Node], extended: bool) -> Node {
        let lookup = &self.lookups[index];
        let extension = if self.positioning { 9 } else { 7 };
        let mut node = Node::words(&[if extended { extension } else { lookup.kind }, lookup.flag]);
        let wrap = |table: &Node| {
            if !extended {
                return Some(table.clone());
            }
            let mut node = Node::words(&[1, lookup.kind, 0, 0]);
            node.far.push((4, table.clone()));
            Some(node)
        };
        node.list(tables.iter().map(wrap).collect());
        if let Some(filter) = lookup.filter {
            node.word(filter.into());
        }
        node
    }

    /// 文种表和特性表：没有查找可用的特性去掉，一模一样的特性合成一个。
    fn write_features(&self, kept: &[Option<u16>]) -> Option<(Node, Node)> {
        let mut features: Vec<(u32, Vec<u16>)> = Vec::new();
        let numbers: Vec<Option<u16>> = self
            .features()
            .into_iter()
            .map(|(tag, lookups)| {
                let lookups: Vec<u16> = lookups.iter().filter_map(|l| *kept.get(usize::from(*l))?).collect();
                let feature = (tag, lookups);
                if feature.1.is_empty() {
                    return None;
                }
                Some(features.iter().position(|f| *f == feature).unwrap_or_else(|| {
                    features.push(feature);
                    features.len() - 1
                }) as u16)
            })
            .collect();
        if features.is_empty() {
            return None;
        }
        let number = |i: u16| numbers.get(usize::from(i)).copied().flatten();
        let language = |table: &[u8]| {
            let mut list: Vec<u16> = counted(table, 4).into_iter().filter_map(number).collect();
            list.sort_unstable();
            list.dedup();
            Node::words(&[&[0, u16(table, 2).and_then(number).unwrap_or(0xffff), list.len() as u16], &list[..]].concat())
        };
        // 标签和指针交替的表：`fields` 是（标签，指向的块）
        let tagged = |node: &mut Node, fields: Vec<(u32, Node)>| {
            node.word(fields.len());
            for (tag, child) in fields {
                node.bytes.extend_from_slice(&tag.to_be_bytes());
                node.link(Some(child));
            }
        };
        let records = |data: &'a [u8], at: usize| -> Vec<(u32, &'a [u8])> {
            let count = usize::from(u16(data, at).unwrap_or(0));
            (0..count).map_while(|i| Some((u32(data, at + 2 + i * 6)?, follow(data, at + 6 + i * 6)?))).collect()
        };
        let mut scripts = Node::default();
        let mut list = Vec::new();
        for (tag, script) in records(follow(self.data, 4)?, 0) {
            let default = follow(script, 0).map(language);
            // 和默认一样的语言不用单独列，找不到时本来就用默认的
            let languages = records(script, 2).into_iter().map(|(tag, table)| (tag, language(table)));
            let languages: Vec<_> = languages.filter(|l| Some(&l.1) != default.as_ref()).collect();
            let mut node = Node::default();
            node.link(default);
            tagged(&mut node, languages);
            list.push((tag, node));
        }
        tagged(&mut scripts, list);
        let mut table = Node::default();
        let feature = |(tag, lookups): (u32, Vec<u16>)| (tag, Node::words(&[&[0, lookups.len() as u16], &lookups[..]].concat()));
        tagged(&mut table, features.into_iter().map(feature).collect());
        Some((scripts, table))
    }

    /// 一个查找剩下的子表。
    fn write_lookup(&self, index: usize, map: &GlyphMap, lookups: &[Option<u16>]) -> Vec<Node> {
        let kind = self.lookups[index].kind;
        let write = |data: &&[u8]| match (self.contextual(kind), self.positioning, kind) {
            (Some(chained), ..) => write_contextual(&Contextual::parse(data, chained, &map.budget)?, map, lookups),
            (_, false, 1) => write_single(data, map),
            (_, false, 2 | 3) => write_sequences(data, map, kind == 3),
            (_, false, 4) => write_ligatures(data, map),
            (_, false, 8) => write_reverse(data, map),
            (_, true, 1) => write_position(data, map),
            (_, true, 2) => write_pairs(data, map),
            (_, true, 3) => write_cursive(data, map),
            (_, true, 4..=6) => write_marks(data, map, kind == 5),
            _ => None,
        };
        let mut out: Vec<Node> = self.lookups[index].subtables.iter().filter_map(write).collect();
        // 全是 0 的字距只有挡住后面子表的作用，排在最后就没用了
        while self.positioning && kind == 2 && out.last().is_some_and(|n| n.bytes[4..8] == [0; 4]) {
            out.pop();
        }
        out
    }
}

/// 旧字形号到新字形号。新号的先后和旧号一致。
pub(crate) struct GlyphMap {
    pub new: Vec<Option<u16>>,
    pub set: Set,
    pub budget: Budget,
}

impl GlyphMap {
    pub fn get(&self, glyph: u16) -> Option<u16> {
        self.new.get(usize::from(glyph)).copied().flatten()
    }

    /// 覆盖表里还在的：（原来的覆盖序号，新字形号），按新号排好。
    fn covered(&self, data: &[u8]) -> Vec<(usize, u16)> {
        let glyphs = coverage(data);
        if self.budget.spend(glyphs.len()).is_none() {
            return Vec::new();
        }
        let mut out: Vec<(usize, u16)> = glyphs.into_iter().enumerate().filter_map(|(i, g)| Some((i, self.get(g)?))).collect();
        out.sort_by_key(|c| c.1);
        out.dedup_by_key(|c| c.1);
        out
    }

    fn coverage(&self, data: &[u8]) -> Option<Node> {
        let glyphs: Vec<u16> = self.covered(data).iter().map(|c| c.1).collect();
        (!glyphs.is_empty()).then(|| write_coverage(&glyphs))
    }

    fn classes(&self, classes: &HashMap<u16, u16>) -> BTreeMap<u16, u16> {
        let affordable = self.budget.spend(classes.len()).is_some();
        classes.iter().filter(|_| affordable).filter_map(|(g, c)| Some((self.get(*g)?, *c))).collect()
    }
}

// ── 替换能到达的字形 ────────────────────────────────────────────────────────

struct Closure<'a, 'g> {
    layout: &'a Layout<'a>,
    glyphs: &'g mut Set,
    /// 每个查找做过的：当时共有多少字形、对哪些做过。
    done: HashMap<usize, (usize, Set)>,
}

impl Closure<'_, '_> {
    /// `current` 是只对哪些字形做；`None` 是全部。
    fn lookup(&mut self, index: usize, current: Option<Set>, depth: usize) {
        let Some(lookup) = self.layout.lookups.get(index) else { return };
        let current = current.unwrap_or_else(|| self.glyphs.clone());
        let size = self.glyphs.len;
        match self.done.get_mut(&index) {
            Some((count, done)) if *count == size => {
                if done.covers(&current) {
                    return;
                }
                done.merge(&current);
            }
            _ => _ = self.done.insert(index, (size, current.clone())),
        }
        if depth > 32 {
            return;
        }
        for data in &lookup.subtables {
            if self.layout.budget.spend(0).is_none() {
                return;
            }
            match (self.layout.contextual(lookup.kind), lookup.kind) {
                (Some(chained), _) => _ = self.contextual(data, chained, &current, depth),
                (_, 1..=4 | 8) => _ = self.substitute(data, lookup.kind, &current),
                _ => {}
            }
        }
    }

    fn substitute(&mut self, data: &[u8], kind: u16, current: &Set) -> Option<()> {
        let covered = coverage(follow(data, 2)?);
        self.layout.budget.spend(covered.len())?;
        let active: Vec<(usize, u16)> = covered.into_iter().enumerate().filter(|(_, g)| current.has(*g)).collect();
        if kind == 8 {
            let (parts, outputs) = reverse_parts(data);
            let possible = parts.iter().flatten().all(|c| coverage(from(data, usize::from(*c))).iter().any(|g| self.glyphs.has(*g)));
            active.iter().filter(|_| possible).filter_map(|(i, _)| outputs.get(*i)).for_each(|g| _ = self.glyphs.insert(*g));
            return Some(());
        }
        for (i, glyph) in active {
            if kind == 1 {
                self.glyphs.insert(single(data, i, glyph)?);
                continue;
            }
            let Some(set) = follow(data, 6 + i * 2) else { continue };
            let list = counted(set, 0);
            self.layout.budget.spend(list.len())?;
            if kind != 4 {
                list.iter().for_each(|g| _ = self.glyphs.insert(*g));
                continue;
            }
            for offset in list {
                let (output, parts) = ligature(from(set, usize::from(offset)));
                self.layout.budget.spend(parts.len())?;
                if parts.iter().all(|g| self.glyphs.has(*g)) {
                    self.glyphs.insert(output?);
                }
            }
        }
        Some(())
    }

    fn contextual(&mut self, data: &[u8], chained: bool, current: &Set, depth: usize) -> Option<()> {
        let table = Contextual::parse(data, chained, &self.layout.budget)?;
        let mut memo = HashMap::new();
        let mut size = self.glyphs.len;
        for (group, rules) in table.groups.iter().enumerate() {
            // 这一组规则的第一个字形可以是哪些
            let mut first = Set::new();
            match table.format {
                1 => table.coverage.get(group).into_iter().filter(|g| current.has(**g)).for_each(|g| _ = first.insert(*g)),
                2 => {
                    let class = |g: &u16| usize::from(table.classes[1].get(g).copied().unwrap_or(0)) == group;
                    table.coverage.iter().filter(|g| current.has(**g) && class(g)).for_each(|g| _ = first.insert(*g));
                }
                _ => {
                    let values = &rules.first()?.parts[1];
                    table.glyphs(1, *values.first()?, current).for_each(|g| _ = first.insert(g));
                }
            }
            if first.len == 0 {
                continue;
            }
            for rule in rules {
                if self.glyphs.len != size {
                    size = self.glyphs.len;
                    memo.clear();
                }
                self.layout.budget.spend(rule.records.len() * 256)?;
                if !table.possible(rule, self.glyphs, &mut memo) {
                    continue;
                }
                // 前面的替换可能改过这个位置（或挪了位置）：不知道是什么字形，就当全部都可能
                let mut changed = Set::new();
                for [at, lookup] in &rule.records {
                    let only = if changed.has(*at) {
                        None
                    } else if *at == 0 {
                        Some(first.clone())
                    } else {
                        let index = usize::from(*at) - usize::from(table.format != 3);
                        let mut set = Set::new();
                        let value = rule.parts[1].get(index);
                        value.into_iter().for_each(|v| table.glyphs(1, *v, self.glyphs).for_each(|g| _ = set.insert(g)));
                        Some(set)
                    };
                    changed.insert(*at);
                    if self.layout.lookups.get(usize::from(*lookup)).is_some_and(|l| !matches!(l.kind, 1 | 3 | 8)) {
                        (*at..rule.parts[1].len() as u16 + 3).for_each(|i| _ = changed.insert(i));
                    }
                    self.lookup(usize::from(*lookup), only, depth + 1);
                }
            }
        }
        Some(())
    }
}

// ── GSUB 各种子表 ───────────────────────────────────────────────────────────

/// 一换一：第 `i` 个覆盖到的字形换成什么。
fn single(data: &[u8], i: usize, glyph: u16) -> Option<u16> {
    match u16(data, 0)? {
        1 => Some(glyph.wrapping_add(u16(data, 4)?)),
        _ => u16(data, 6 + i * 2),
    }
}

/// 连字：换成什么、后面要跟的字形。
fn ligature(data: &[u8]) -> (Option<u16>, Vec<u16>) {
    (u16(data, 0), words(data, 4, usize::from(u16(data, 2).unwrap_or(0)).saturating_sub(1)))
}

/// 反向替换：前文、后文的覆盖表位置，各个替换结果。
fn reverse_parts(data: &[u8]) -> ([Vec<u16>; 2], Vec<u16>) {
    let before = counted(data, 4);
    let at = 6 + before.len() * 2;
    let after = counted(data, at);
    let outputs = counted(data, at + 2 + after.len() * 2);
    ([before, after], outputs)
}

fn write_single(data: &[u8], map: &GlyphMap) -> Option<Node> {
    let mut pairs = Vec::new();
    for (i, glyph) in coverage(follow(data, 2)?).into_iter().enumerate() {
        pairs.extend(map.get(glyph).zip(single(data, i, glyph).and_then(|g| map.get(g))));
    }
    pairs.sort_unstable();
    pairs.dedup_by_key(|p| p.0);
    let first = pairs.first()?;
    let delta = first.1.wrapping_sub(first.0);
    let table = write_coverage(&pairs.iter().map(|p| p.0).collect::<Vec<_>>());
    if pairs.iter().all(|p| p.1.wrapping_sub(p.0) == delta) {
        let mut node = Node::words(&[1]);
        node.link(Some(table)).word(delta.into());
        return Some(node);
    }
    let mut node = Node::words(&[2]);
    node.link(Some(table)).word(pairs.len());
    pairs.iter().for_each(|p| _ = node.word(p.1.into()));
    Some(node)
}

/// 每个覆盖到的字形配一块数据的子表。
fn write_covered(format: u16, items: Vec<(u16, Node)>) -> Option<Node> {
    let mut node = Node::words(&[format]);
    let (glyphs, children): (Vec<u16>, Vec<Node>) = items.into_iter().unzip();
    node.link(Some(write_coverage(&glyphs))).list(children.into_iter().map(Some).collect());
    (!glyphs.is_empty()).then_some(node)
}

/// 一换多（全部在才算）、多选一（留下还在的）。
fn write_sequences(data: &[u8], map: &GlyphMap, alternates: bool) -> Option<Node> {
    let item = |(i, glyph): (usize, u16)| {
        let list = counted(follow(data, 6 + i * 2)?, 0);
        map.budget.spend(list.len())?;
        let kept: Vec<u16> = list.iter().filter_map(|g| map.get(*g)).collect();
        let good = if alternates { !kept.is_empty() } else { kept.len() == list.len() };
        good.then(|| (glyph, Node::words(&[&[kept.len() as u16], &kept[..]].concat())))
    };
    write_covered(1, map.covered(follow(data, 2)?).into_iter().filter_map(item).collect())
}

fn write_ligatures(data: &[u8], map: &GlyphMap) -> Option<Node> {
    let item = |(i, glyph): (usize, u16)| {
        let set = follow(data, 6 + i * 2)?;
        let one = |offset: &u16| {
            let (output, parts) = ligature(from(set, usize::from(*offset)));
            map.budget.spend(parts.len())?;
            let kept: Vec<u16> = parts.iter().map_while(|g| map.get(*g)).collect();
            let output = map.get(output?).filter(|_| kept.len() == parts.len())?;
            Some(Some(Node::words(&[&[output, kept.len() as u16 + 1], &kept[..]].concat())))
        };
        let list: Vec<Option<Node>> = counted(set, 0).iter().filter_map(one).collect();
        let mut node = Node::default();
        (!list.is_empty()).then(|| (glyph, node.list(list).clone()))
    };
    write_covered(1, map.covered(follow(data, 2)?).into_iter().filter_map(item).collect())
}

fn write_reverse(data: &[u8], map: &GlyphMap) -> Option<Node> {
    let (parts, outputs) = reverse_parts(data);
    let covered = map.covered(follow(data, 2)?);
    let pairs: Vec<(u16, u16)> = covered.iter().filter_map(|(i, g)| Some((*g, map.get(*outputs.get(*i)?)?))).collect();
    let mut node = Node::words(&[1]);
    node.link(Some(write_coverage(&pairs.iter().map(|p| p.0).collect::<Vec<_>>())));
    for part in parts {
        node.list(part.iter().map(|c| map.coverage(from(data, usize::from(*c))).map(Some)).collect::<Option<_>>()?);
    }
    node.word(pairs.len());
    pairs.iter().for_each(|p| _ = node.word(p.1.into()));
    (!pairs.is_empty()).then_some(node)
}

fn write_contextual(table: &Contextual<'_>, map: &GlyphMap, lookups: &[Option<u16>]) -> Option<Node> {
    let mut memo = HashMap::new();
    let mut rule_node = |rule: &Rule| -> Option<Node> {
        if !table.possible(rule, &map.set, &mut memo) {
            return None;
        }
        let records: Vec<[u16; 2]> =
            rule.records.iter().filter_map(|[at, l]| Some([*at, (*lookups.get(usize::from(*l))?)?])).collect();
        let mut node = Node::words(if table.format == 3 { &[3] } else { &[] });
        let extra = usize::from(table.format != 3);
        let parts = if table.chained { 0..3 } else { 1..2 };
        for part in parts {
            node.word(rule.parts[part].len() + if part == 1 { extra } else { 0 });
            if !table.chained {
                node.word(records.len());
            }
            for value in &rule.parts[part] {
                match table.format {
                    1 => _ = node.word(map.get(*value)?.into()),
                    2 => _ = node.word((*value).into()),
                    _ => _ = node.link(Some(map.coverage(from(table.data, usize::from(*value)))?)),
                }
            }
        }
        if table.chained {
            node.word(records.len());
        }
        records.as_flattened().iter().for_each(|w| _ = node.word((*w).into()));
        Some(node)
    };
    if table.format == 3 {
        return rule_node(table.groups.first()?.first()?);
    }
    let mut group = |rules: &Vec<Rule>| {
        let list: Vec<Option<Node>> = rules.iter().filter_map(&mut rule_node).map(Some).collect();
        let mut node = Node::default();
        (!list.is_empty()).then(|| node.list(list).clone())
    };
    if table.format == 1 {
        let mut items: Vec<(u16, Node)> =
            table.coverage.iter().zip(&table.groups).filter_map(|(g, rules)| Some((map.get(*g)?, group(rules)?))).collect();
        items.sort_by_key(|i| i.0);
        items.dedup_by_key(|i| i.0);
        return write_covered(1, items);
    }
    let covered: Vec<u16> = table.coverage.iter().copied().filter(|g| map.set.has(*g)).collect();
    let class = |g: &u16| usize::from(table.classes[1].get(g).copied().unwrap_or(0));
    let present: std::collections::HashSet<usize> = covered.iter().map(class).collect();
    let mut groups: Vec<Option<Node>> =
        table.groups.iter().enumerate().map(|(i, rules)| group(rules).filter(|_| present.contains(&i))).collect();
    groups.truncate(groups.iter().rposition(Option::is_some)? + 1);
    let mut glyphs: Vec<u16> = covered.iter().filter(|g| groups.get(class(g)).is_some_and(Option::is_some)).filter_map(|g| map.get(*g)).collect();
    glyphs.sort_unstable();
    let mut node = Node::words(&[2]);
    node.link(Some(write_coverage(&glyphs)));
    let slots: &[usize] = if table.chained { &[0, 1, 2] } else { &[1] };
    slots.iter().for_each(|i| _ = node.link(Some(write_classes(&map.classes(&table.classes[*i])))));
    node.list(groups);
    Some(node)
}

// ── GPOS 各种子表 ───────────────────────────────────────────────────────────

/// 位置调整：横移、纵移、步进的横竖变化。
type Value = [i16; 4];

/// 读一个位置调整。
fn read_value(data: &[u8], mut at: usize, format: u16) -> Value {
    let mut out = [0; 4];
    for (bit, slot) in out.iter_mut().enumerate() {
        if format >> bit & 1 != 0 {
            *slot = i16(data, at).unwrap_or(0);
            at += 2;
        }
    }
    out
}

fn value_size(format: u16) -> usize {
    (format & 0xff).count_ones() as usize * 2
}

/// 一组调整里真用到的几项。
fn value_format<'v>(values: impl Iterator<Item = &'v Value>) -> u16 {
    values.fold(0, |format, v| v.iter().enumerate().fold(format, |f, (bit, x)| f | u16::from(*x != 0) << bit))
}

fn write_value(node: &mut Node, value: &Value, format: u16) {
    value.iter().enumerate().filter(|(bit, _)| format >> bit & 1 != 0).for_each(|(_, v)| _ = node.word(*v as u16 as usize));
}

fn write_position(data: &[u8], map: &GlyphMap) -> Option<Node> {
    let format = u16(data, 4)?;
    let (glyphs, values): (Vec<u16>, Vec<Value>) = map
        .covered(follow(data, 2)?)
        .into_iter()
        .map(|(i, g)| (g, if u16(data, 0) == Some(1) { read_value(data, 6, format) } else { read_value(data, 8 + i * value_size(format), format) }))
        .unzip();
    let format = value_format(values.iter());
    let same = values.iter().all(|v| *v == values[0]);
    let mut node = Node::words(&[if same { 1 } else { 2 }]);
    node.link(Some(write_coverage(&glyphs))).word(format.into());
    if !same {
        node.word(values.len());
    }
    values.iter().take(if same { 1 } else { values.len() }).for_each(|v| write_value(&mut node, v, format));
    (!glyphs.is_empty()).then_some(node)
}

fn write_pairs(data: &[u8], map: &GlyphMap) -> Option<Node> {
    let formats = [u16(data, 4)?, u16(data, 6)?];
    let (first, both) = (value_size(formats[0]), value_size(formats[0]) + value_size(formats[1]));
    let read = |data: &[u8], at: usize| [read_value(data, at, formats[0]), read_value(data, at + first, formats[1])];
    let covered = map.covered(follow(data, 2)?);
    if u16(data, 0) == Some(1) {
        let mut sets: Vec<(u16, Vec<(u16, [Value; 2])>)> = Vec::new();
        for (i, glyph) in covered {
            let Some(set) = follow(data, 10 + i * 2) else { continue };
            let count = usize::from(u16(set, 0).unwrap_or(0));
            map.budget.spend(count)?;
            let pair = |k: usize| {
                let at = 2 + k * (2 + both);
                Some((map.get(u16(set, at)?)?, read(set, at + 2)))
            };
            let mut pairs: Vec<_> = (0..count).filter_map(pair).collect();
            pairs.sort_by_key(|p| p.0);
            if !pairs.is_empty() {
                sets.push((glyph, pairs));
            }
        }
        let formats = [0, 1].map(|side| value_format(sets.iter().flat_map(|s| &s.1).map(|p| &p.1[side])));
        let mut node = Node::words(&[1]);
        node.link(Some(write_coverage(&sets.iter().map(|s| s.0).collect::<Vec<_>>())));
        node.word(formats[0].into()).word(formats[1].into());
        let set = |(_, pairs): &(u16, Vec<(u16, [Value; 2])>)| {
            let mut node = Node::words(&[pairs.len() as u16]);
            for (glyph, values) in pairs {
                node.word((*glyph).into());
                (0..2).for_each(|side| write_value(&mut node, &values[side], formats[side]));
            }
            Some(node)
        };
        node.list(sets.iter().map(set).collect());
        return (!sets.is_empty()).then_some(node);
    }
    // 按类配对的矩阵：没有字形的类去掉，剩下的重新编号
    let [left, right] = [8, 10].map(|at| map.classes(&follow(data, at).map(classes).unwrap_or_default()));
    let glyphs: Vec<u16> = covered.iter().map(|c| c.1).collect();
    let (rows, columns) = (u16(data, 12)?, u16(data, 14)?);
    let class = |g: &u16| left.get(g).copied().unwrap_or(0);
    let mut used: Vec<u16> = glyphs.iter().map(class).filter(|c| *c < rows).collect();
    used.push(0);
    let mut used_right: Vec<u16> = right.values().copied().filter(|c| *c < columns).collect();
    used_right.push(0);
    for list in [&mut used, &mut used_right] {
        list.sort_unstable();
        list.dedup();
    }
    map.budget.spend(used.len() * used_right.len())?;
    let cell = |row: u16, column: u16| read(data, 16 + (usize::from(row) * usize::from(columns) + usize::from(column)) * both);
    let cells: Vec<[Value; 2]> = used.iter().flat_map(|r| used_right.iter().map(move |c| (*r, *c))).map(|(r, c)| cell(r, c)).collect();
    let formats = [0, 1].map(|side| value_format(cells.iter().map(|c| &c[side])));
    let renumber = |classes: &BTreeMap<u16, u16>, used: &[u16], only: Option<&[u16]>| {
        let keep = classes.iter().filter(|(g, _)| only.is_none_or(|list| list.binary_search(g).is_ok()));
        write_classes(&keep.filter_map(|(g, c)| Some((*g, used.binary_search(c).ok()? as u16))).collect())
    };
    let mut node = Node::words(&[2]);
    node.link(Some(write_coverage(&glyphs))).word(formats[0].into()).word(formats[1].into());
    node.link(Some(renumber(&left, &used, Some(&glyphs)))).link(Some(renumber(&right, &used_right, None)));
    node.word(used.len()).word(used_right.len());
    cells.iter().for_each(|c| (0..2).for_each(|side| write_value(&mut node, &c[side], formats[side])));
    (!glyphs.is_empty()).then_some(node)
}

/// 连接点：只留坐标。
fn anchor(data: Option<&[u8]>) -> Option<Node> {
    let data = data?;
    Some(Node::words(&[1, u16(data, 2)?, u16(data, 4)?]))
}

fn write_cursive(data: &[u8], map: &GlyphMap) -> Option<Node> {
    let covered = map.covered(follow(data, 2)?);
    let mut node = Node::words(&[1]);
    node.link(Some(write_coverage(&covered.iter().map(|c| c.1).collect::<Vec<_>>()))).word(covered.len());
    for (i, _) in &covered {
        node.link(anchor(follow(data, 6 + i * 4))).link(anchor(follow(data, 8 + i * 4)));
    }
    (!covered.is_empty()).then_some(node)
}

/// 附标定位：附到基字、连字的某一部分、另一个附标。
fn write_marks(data: &[u8], map: &GlyphMap, ligatures: bool) -> Option<Node> {
    let (marks, bases) = (follow(data, 8)?, follow(data, 10)?);
    let covered = map.covered(follow(data, 2)?);
    let class_count = usize::from(u16(data, 6)?);
    let class = |i: usize| u16(marks, 2 + i * 4).filter(|c| usize::from(*c) < class_count);
    let kept: Vec<(u16, u16, usize)> = covered.iter().filter_map(|(i, g)| Some((*g, class(*i)?, *i))).collect();
    let mut used: Vec<u16> = kept.iter().map(|k| k.1).collect();
    used.sort_unstable();
    used.dedup();
    let mut mark_array = Node::words(&[kept.len() as u16]);
    for (_, class, i) in &kept {
        mark_array.word(used.binary_search(class).ok()?).link(anchor(follow(marks, 4 + i * 4)));
    }
    // 一行是一个基字（连字的一部分）对每一类附标的连接点
    let row = |node: &mut Node, table: &[u8], index: usize| {
        used.iter().for_each(|c| _ = node.link(anchor(follow(table, 2 + (index * class_count + usize::from(*c)) * 2))));
    };
    let targets = map.covered(follow(data, 4)?);
    let mut base_array = Node::words(&[targets.len() as u16]);
    for (i, _) in &targets {
        map.budget.spend(used.len())?;
        if !ligatures {
            row(&mut base_array, bases, *i);
            continue;
        }
        let table = follow(bases, 2 + i * 2)?;
        let parts = usize::from(u16(table, 0)?);
        map.budget.spend(parts * used.len())?;
        let mut node = Node::words(&[parts as u16]);
        (0..parts).for_each(|part| row(&mut node, table, part));
        base_array.link(Some(node));
    }
    if kept.is_empty() || targets.is_empty() {
        return None;
    }
    let mut node = Node::words(&[1]);
    node.link(Some(write_coverage(&kept.iter().map(|k| k.0).collect::<Vec<_>>())));
    node.link(Some(write_coverage(&targets.iter().map(|t| t.1).collect::<Vec<_>>())));
    node.word(used.len()).link(Some(mark_array)).link(Some(base_array));
    Some(node)
}

// ── GDEF ────────────────────────────────────────────────────────────────────

pub(crate) fn subset_gdef(data: &[u8], map: &GlyphMap) -> Option<Vec<u8>> {
    let table = |at: usize| {
        let kept = map.classes(&classes(follow(data, at)?));
        kept.values().any(|c| *c != 0).then(|| write_classes(&kept))
    };
    let (kinds, attach) = (table(4), table(10));
    let sets = follow(data, 12).filter(|_| u32(data, 0) >= Some(0x10002)).map(|sets| {
        let count = usize::from(u16(sets, 2).unwrap_or(0)).min(sets.len() / 4);
        let mut node = Node::words(&[1, count as u16]);
        // 查找按编号引用这些集合，空了也得占着位置
        for i in 0..count {
            let list = u32(sets, 4 + i * 4).map_or(&[][..], |at| from(sets, at as usize));
            node.far.push((node.bytes.len(), map.coverage(list).unwrap_or_else(|| write_coverage(&[]))));
            node.word(0).word(0);
        }
        node
    });
    if kinds.is_none() && attach.is_none() && sets.is_none() {
        return None;
    }
    let mut root = Node::words(&[1, if sets.is_some() { 2 } else { 0 }]);
    root.link(kinds).link(None).link(None).link(attach);
    if sets.is_some() {
        root.link(sets);
    }
    pack(&root)
}
