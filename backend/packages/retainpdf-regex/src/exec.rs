//! 回溯匹配。退路都放在自己的栈上，不递归；步数多了就把失败过的状态记下来，不再重走。

use crate::compile::{Inst, Mode, Program, Scan};
use crate::parse::{At, Fold, INF};
use crate::set::Set;
use crate::unicode::{is_word, lower};
use crate::Error;

/// 没有位置。
pub(crate) const NONE: u32 = u32::MAX;
/// 一个起点走了这么多步还没结果才开始记失败过的状态：平常的匹配用不着它。
const MEMO_AFTER: u64 = 20_000;
/// 记录最多占这么多个 u32（128 MB），满了就不再记。
const MEMO_WORDS: usize = 1 << 25;
/// 退路最多这么多条（每条 16 字节）。
const MAX_STACK: usize = 1 << 25;

/// 找一个字节。按块比，编译器会用上向量指令。
fn find_byte(text: &[u8], byte: u8) -> Option<usize> {
    let mut at = 0;
    for block in text.chunks_exact(64) {
        if block.iter().fold(false, |found, b| found | (*b == byte)) {
            break;
        }
        at += 64;
    }
    text[at..].iter().position(|b| *b == byte).map(|found| at + found)
}

/// 栈上的一条：退路，或者退回去时要还原的东西。
#[derive(Clone, Copy)]
enum Frame {
    Goto {
        pc: u32,
        pos: u32,
    },
    /// 还原组的边界。
    Slot {
        index: u32,
        old: u32,
    },
    /// 还原循环的计数。
    Count {
        id: u32,
        done: u32,
        last: u32,
    },
    /// 贪婪重复：从 `high` 往回吐，最少到 `low`。
    Greedy {
        pc: u32,
        low: u32,
        high: u32,
    },
    /// 懒惰重复：再多吃一个，还能吃 `left` 个。
    Lazy {
        pc: u32,
        pos: u32,
        left: u32,
    },
    /// 懒惰循环：再来一遍。
    Again {
        id: u32,
        pos: u32,
    },
    /// 断言、原子组的底。`end` 不是 NONE 时，里面失败反而算成，去那里。
    Floor {
        end: u32,
        pos: u32,
    },
}

/// 失败过的状态：指令、位置、所在各层循环的计数、后面要用的组。
struct Memo {
    /// 每条：有效标记，然后是状态本身。
    records: Vec<u32>,
    /// （散列，记录位置 + 1）。
    table: Vec<(u32, u32)>,
    count: usize,
    key: Vec<u32>,
    /// 当前断言、原子组里记下的：里面一旦配成，这些就不能算失败。
    pending: Vec<u32>,
}

impl Memo {
    fn new() -> Self {
        Self { records: Vec::new(), table: vec![(0, 0); 1024], count: 0, key: Vec::new(), pending: Vec::new() }
    }

    /// 第一次走到 `key` 这个状态返回 true。
    fn visit(&mut self, inside: bool) -> bool {
        let hash = self
            .key
            .iter()
            .fold(0u64, |hash, word| (hash ^ u64::from(*word)).wrapping_mul(0x9E37_79B9_7F4A_7C15).rotate_left(29));
        let hash = (hash ^ hash >> 32) as u32;
        let mask = self.table.len() - 1;
        let mut slot = hash as usize & mask;
        loop {
            let (old, at) = self.table[slot];
            if at == 0 {
                break;
            }
            // 键的第一项是指令，指令相同长度就相同
            let at = at as usize - 1;
            if old == hash && self.records.get(at + 1..at + 1 + self.key.len()) == Some(self.key.as_slice()) {
                if self.records[at] == 1 {
                    return false;
                }
                self.records[at] = 1;
                if inside {
                    self.pending.push(at as u32);
                }
                return true;
            }
            slot = (slot + 1) & mask;
        }
        if self.records.len() + self.key.len() >= MEMO_WORDS {
            return true;
        }
        let at = self.records.len();
        self.records.push(1);
        self.records.extend_from_slice(&self.key);
        self.table[slot] = (hash, at as u32 + 1);
        if inside {
            self.pending.push(at as u32);
        }
        self.count += 1;
        if self.count * 2 > self.table.len() {
            let old = std::mem::take(&mut self.table);
            self.table = vec![(0, 0); old.len() * 2];
            let mask = self.table.len() - 1;
            for entry in old.into_iter().filter(|entry| entry.1 != 0) {
                let mut slot = entry.0 as usize & mask;
                while self.table[slot].1 != 0 {
                    slot = (slot + 1) & mask;
                }
                self.table[slot] = entry;
            }
        }
        true
    }

    /// 断言、原子组配成了：进来以后记的都作废。
    fn forget(&mut self, from: usize) {
        for at in self.pending.drain(from.min(self.pending.len())..) {
            self.records[at as usize] = 0;
        }
    }
}

pub(crate) struct Matcher<'r, 't> {
    program: &'r Program,
    source: &'t str,
    text: &'t [u8],
    pub(crate) slots: Vec<u32>,
    /// 各层循环：转了几遍（没有上限的到最少次数为止），上一遍从哪开始。
    counts: Vec<(u32, u32)>,
    stack: Vec<Frame>,
    /// 当前套着的断言、原子组：底在栈上的位置，进来时 `pending` 的长度。
    floors: Vec<(usize, usize)>,
    memo: Option<Memo>,
    steps: u64,
    /// 走到这么多步要停下来看看。
    alarm: u64,
    limit: u64,
    /// 必须一直配到末尾。
    pub(crate) full: bool,
    /// 不许在这里空配。
    forbidden: u32,
    /// 开头那条贪婪重复这次吃到了哪里。
    head_end: u32,
}

impl<'r, 't> Matcher<'r, 't> {
    pub(crate) fn new(program: &'r Program, source: &'t str, groups: usize, limit: u64) -> Result<Self, Error> {
        if source.len() >= NONE as usize {
            return Err(Error::new("文字太长"));
        }
        Ok(Self {
            program,
            source,
            text: source.as_bytes(),
            slots: vec![NONE; groups * 2],
            counts: vec![(0, NONE); program.loops.len()],
            stack: Vec::new(),
            floors: Vec::new(),
            memo: None,
            steps: 0,
            alarm: 0,
            limit,
            full: false,
            forbidden: NONE,
            head_end: 0,
        })
    }

    fn reset(&mut self) {
        self.memo = None;
        self.steps = 0;
    }

    /// 换一个起点。总步数已经很多时也开始记（带反向引用的除外：它们的状态太多，记了反而慢）。
    fn arm(&mut self) {
        self.alarm = self.limit;
        if self.memo.is_none() {
            let total = if self.program.used_groups.is_empty() { self.limit / 8 } else { self.limit };
            self.alarm = (self.steps + MEMO_AFTER).min(total.max(self.steps));
        }
    }

    /// 只在 `start` 处匹配。
    pub(crate) fn match_at(&mut self, start: usize) -> Result<bool, Error> {
        self.reset();
        self.forbidden = NONE;
        self.run(start)
    }

    /// 从 `start` 往后找。`advance`：不许在 `start` 处空配。
    pub(crate) fn search(&mut self, mut start: usize, advance: bool) -> Result<bool, Error> {
        self.reset();
        self.forbidden = if advance { start as u32 } else { NONE };
        while let Some(at) = self.next_start(start) {
            self.head_end = 0;
            if self.run(at)? {
                return Ok(true);
            }
            if self.forbidden == at as u32 {
                // 不许空配只管这一处，记下的失败可能是它造成的
                self.memo = self.memo.as_ref().map(|_| Memo::new());
            }
            let Some(next) = self.source[at..].chars().next() else { return Ok(false) };
            start = (at + next.len_utf8()).max(self.head_end as usize);
        }
        Ok(false)
    }

    fn next_start(&self, start: usize) -> Option<usize> {
        match &self.program.scan {
            Scan::Every => Some(start),
            Scan::Start => (start == 0).then_some(0),
            Scan::Line if start == 0 || self.text[start - 1] == b'\n' => Some(start),
            Scan::Line => find_byte(&self.text[start..], b'\n').map(|at| start + at + 1),
            Scan::Prefix { text, rare } => {
                let mut at = start + rare;
                loop {
                    at += find_byte(self.text.get(at..)?, text[*rare])?;
                    if self.text[at - rare..].starts_with(text) {
                        return Some(at - rare);
                    }
                    at += 1;
                }
            }
            Scan::First(bytes, set) => {
                let mut at = start;
                loop {
                    at += self.text[at..].iter().position(|byte| bytes[usize::from(*byte)])?;
                    match self.char_at(at)? {
                        (128.., size) if self.step(set, at).is_none() => at += size,
                        _ => return Some(at),
                    }
                }
            }
        }
    }

    /// `pos` 处的字符和它占几个字节。文字是合法 UTF-8，只看首字节就知道长度。
    #[inline]
    fn char_at(&self, pos: usize) -> Option<(u32, usize)> {
        let first = u32::from(*self.text.get(pos)?);
        let next = |at: usize| u32::from(self.text.get(pos + at).copied().unwrap_or(0)) & 63;
        Some(match first {
            0..=0x7F => (first, 1),
            0x80..=0xDF => ((first & 31) << 6 | next(1), 2),
            0xE0..=0xEF => ((first & 15) << 12 | next(1) << 6 | next(2), 3),
            _ => ((first & 7) << 18 | next(1) << 12 | next(2) << 6 | next(3), 4),
        })
    }

    /// 前一个字符从哪开始。
    fn before(&self, mut pos: usize) -> Option<usize> {
        loop {
            pos = pos.checked_sub(1)?;
            if self.text[pos] & 0xC0 != 0x80 {
                return Some(pos);
            }
        }
    }

    /// `pos` 处的字符在字符集里时，返回它后面的位置。
    #[inline]
    fn step(&self, set: &Set, pos: usize) -> Option<usize> {
        let byte = *self.text.get(pos)?;
        if byte < 128 {
            return set.has_ascii(byte).then_some(pos + 1);
        }
        let (code, size) = self.char_at(pos)?;
        set.has_high(code).then_some(pos + size)
    }

    /// 从 `pos` 起最多吃 `max` 个。
    fn eat(&self, set: &Set, mut pos: usize, max: u32) -> usize {
        if max == INF && set.is_full() {
            return self.text.len();
        }
        if let (INF, Some(byte)) = (max, set.only_not) {
            return find_byte(&self.text[pos..], byte).map_or(self.text.len(), |at| pos + at);
        }
        if max == INF && set.has_all_high() {
            let stop = self.text[pos..].iter().position(|byte| *byte < 128 && !set.has_ascii(*byte));
            return stop.map_or(self.text.len(), |at| pos + at);
        }
        let mut left = max;
        while left > 0 {
            let Some(next) = self.step(set, pos) else { break };
            pos = next;
            left -= 1;
        }
        pos
    }

    /// `pc` 处是固定文字时，它的首字节。
    #[inline]
    fn next_byte(&self, mut pc: usize) -> Option<u8> {
        while let Inst::Save(_) = self.program.insts[pc] {
            pc += 1;
        }
        match self.program.insts[pc] {
            Inst::Text(from, _) => Some(self.program.text[from as usize]),
            _ => None,
        }
    }

    /// 不真跑，先看一眼 `pc` 在 `pos` 处有没有可能成。
    #[inline]
    fn possible(&self, mut pc: usize, pos: usize) -> bool {
        while let Inst::Save(_) = self.program.insts[pc] {
            pc += 1;
        }
        match &self.program.insts[pc] {
            Inst::Text(from, _) => self.text.get(pos) == Some(&self.program.text[*from as usize]),
            Inst::One(set) => self.step(&self.program.sets[*set as usize], pos).is_some(),
            _ => true,
        }
    }

    fn at(&self, at: At, pos: usize) -> bool {
        let end = self.text.len();
        match at {
            At::Start => pos == 0,
            At::LineStart => pos == 0 || self.text[pos - 1] == b'\n',
            At::TextEnd => pos == end,
            At::End => pos == end || (pos + 1 == end && self.text[pos] == b'\n'),
            At::LineEnd => pos == end || self.text[pos] == b'\n',
            // 空文字里 `\b` 和 `\B` 都不成（Python 3.11 就是这样）
            At::Boundary { .. } | At::NotBoundary { .. } if end == 0 => false,
            At::Boundary { ascii } => self.word_edge(pos, ascii),
            At::NotBoundary { ascii } => !self.word_edge(pos, ascii),
        }
    }

    fn word_edge(&self, pos: usize, ascii: bool) -> bool {
        let word = |at: Option<usize>| {
            at.and_then(|at| self.char_at(at)).is_some_and(|(code, _)| (!ascii || code < 128) && is_word(code))
        };
        word(self.before(pos)) != word(Some(pos))
    }

    /// 组的（开头，结尾）。
    fn group(&self, group: u32) -> Option<(usize, usize)> {
        let slot = |at: u32| self.slots.get(at as usize).copied().filter(|slot| *slot != NONE);
        let (start, end) = (slot(group * 2)?, slot(group * 2 + 1)?);
        (start <= end).then_some((start as usize, end as usize))
    }

    /// 和组里的内容逐字比，返回比完的位置。
    fn back(&mut self, group: u32, fold: Fold, mut pos: usize) -> Option<usize> {
        let (mut from, end) = self.group(group)?;
        self.steps += (end - from) as u64 / 16;
        if fold == Fold::No {
            let same = self.text.get(pos..pos + end - from)? == &self.text[from..end];
            return same.then_some(pos + end - from);
        }
        while from < end {
            let ((a, a_size), (b, b_size)) = (self.char_at(from)?, self.char_at(pos)?);
            let small = |code| if fold == Fold::Unicode || code < 128 { lower(code) } else { code };
            if small(a) != small(b) {
                return None;
            }
            from += a_size;
            pos += b_size;
        }
        Some(pos)
    }

    fn slow(&mut self) -> Result<(), Error> {
        if self.steps >= self.limit {
            return Err(Error::new("匹配步数超过上限"));
        }
        self.memo.get_or_insert_with(Memo::new);
        self.arm();
        Ok(())
    }

    /// 这个状态以前走过而且失败了，返回 false。
    fn fresh(&mut self, pc: usize, pos: usize) -> bool {
        let Some(memo) = &mut self.memo else { return true };
        memo.key.clear();
        memo.key.extend([pc as u32, pos as u32]);
        let mut owner = self.program.owner[pc];
        while let Some(id) = owner {
            let (done, last) = self.counts[id as usize];
            // 上一遍的起点只用来判断这一遍有没有往前走
            memo.key.extend([done, u32::from(last == pos as u32)]);
            owner = self.program.loops[id as usize].outer;
        }
        for group in &self.program.used_groups {
            let slot = *group as usize * 2;
            memo.key.extend([slot, slot + 1].map(|at| self.slots.get(at).copied().unwrap_or(NONE)));
        }
        memo.visit(!self.floors.is_empty())
    }

    fn set_count(&mut self, id: u32, done: u32, last: u32) {
        let old = std::mem::replace(&mut self.counts[id as usize], (done, last));
        self.stack.push(Frame::Count { id, done: old.0, last: old.1 });
    }

    /// 再转一遍。
    fn go_round(&mut self, id: u32, pos: usize) -> usize {
        let rule = &self.program.loops[id as usize];
        let done = self.counts[id as usize].0;
        // 没有上限的只要知道够没够最少次数
        let next = if rule.max == INF { (done + 1).min(rule.min) } else { done + 1 };
        self.set_count(id, next, pos as u32);
        rule.body as usize
    }

    /// 退到最近的一条退路。
    fn retreat(&mut self) -> Option<(usize, usize)> {
        loop {
            match self.stack.pop()? {
                Frame::Goto { pc, pos } => return Some((pc as usize, pos as usize)),
                Frame::Slot { index, old } => self.slots[index as usize] = old,
                Frame::Count { id, done, last } => self.counts[id as usize] = (done, last),
                Frame::Greedy { pc, low, high } => {
                    let (mut at, low) = (high as usize, low as usize);
                    let found = if let Some(byte) = self.next_byte(pc as usize) {
                        // 后面必须是这个字节：直接往回找它
                        let back = self.text[low..at].iter().rposition(|b| *b == byte);
                        self.steps += (at - low) as u64 / 16;
                        at = low + back.unwrap_or(0);
                        back.is_some()
                    } else {
                        loop {
                            at = self.before(at).unwrap_or(0);
                            self.steps += u64::from(at % 8 == 0);
                            if self.possible(pc as usize, at) {
                                break true;
                            }
                            if at <= low {
                                break false;
                            }
                        }
                    };
                    if !found {
                        continue;
                    }
                    if at > low {
                        self.stack.push(Frame::Greedy { pc, low: low as u32, high: at as u32 });
                    }
                    return Some((pc as usize, at));
                }
                Frame::Lazy { pc, pos, left } => {
                    let Inst::Repeat { set, .. } = &self.program.insts[pc as usize] else { continue };
                    let set = &self.program.sets[*set as usize];
                    let (mut at, mut left) = (pos as usize, left);
                    if let (INF, true, Some(byte)) =
                        (left, set.is_full() || set.only_not.is_some(), self.next_byte(pc as usize + 1))
                    {
                        // 后面必须是这个字节，中间只有一个字节拦得住：直接往前找
                        let Some(next) = self.step(set, at) else { continue };
                        let stop = self.text[next..].iter().position(|b| *b == byte || Some(*b) == set.only_not);
                        at = next + stop.unwrap_or(self.text.len() - next);
                        self.steps += (at - next) as u64 / 16;
                        if self.text.get(at) == Some(&byte) {
                            self.stack.push(Frame::Lazy { pc, pos: at as u32, left });
                            return Some((pc as usize + 1, at));
                        }
                        continue;
                    }
                    while left > 0 {
                        let Some(next) = self.step(set, at) else { break };
                        at = next;
                        left -= 1;
                        self.steps += u64::from(at % 8 == 0);
                        if self.possible(pc as usize + 1, at) {
                            self.stack.push(Frame::Lazy { pc, pos: at as u32, left });
                            return Some((pc as usize + 1, at));
                        }
                    }
                }
                Frame::Again { id, pos } => return Some((self.go_round(id, pos as usize), pos as usize)),
                Frame::Floor { end, pos } => {
                    self.floors.pop();
                    if end != NONE {
                        return Some((end as usize, pos as usize));
                    }
                }
            }
        }
    }

    /// 断言、原子组里面配成了。返回接着走的位置，None 表示整个算失败。
    fn leave(&mut self, pos: usize) -> Option<usize> {
        let (floor, pending) = self.floors.pop()?;
        if let Some(memo) = &mut self.memo {
            memo.forget(pending);
        }
        let Frame::Floor { end, pos: entered } = self.stack[floor] else { return None };
        if end != NONE {
            // 否定断言：里面动过的都还原
            while self.stack.len() > floor {
                if let Some(Frame::Slot { index, old }) = self.stack.pop() {
                    self.slots[index as usize] = old;
                }
            }
            return None;
        }
        // 里面的退路都不要了，只留下还原组边界的
        let mut keep = floor;
        for at in floor + 1..self.stack.len() {
            if let Frame::Slot { .. } = self.stack[at] {
                self.stack[keep] = self.stack[at];
                keep += 1;
            }
        }
        self.stack.truncate(keep);
        Some(if entered == NONE { pos } else { entered as usize })
    }

    /// 从 `start` 开始配，成了边界在 `slots` 里。
    fn run(&mut self, start: usize) -> Result<bool, Error> {
        let program = self.program;
        self.stack.clear();
        self.floors.clear();
        self.slots.fill(NONE);
        self.arm();
        let (mut pc, mut pos) = (0, start);
        loop {
            self.steps += 1;
            if self.steps >= self.alarm {
                self.slow()?;
            }
            let ok = match &program.insts[pc] {
                Inst::Text(from, to) => {
                    let found = self.text[pos..].starts_with(&program.text[*from as usize..*to as usize]);
                    pos += (to - from) as usize * usize::from(found);
                    pc += 1;
                    found
                }
                Inst::One(set) => match self.step(&program.sets[*set as usize], pos) {
                    Some(next) => {
                        (pc, pos) = (pc + 1, next);
                        true
                    }
                    None => false,
                },
                Inst::At(at) => {
                    pc += 1;
                    self.at(*at, pos)
                }
                Inst::Save(slot) => {
                    let old = std::mem::replace(&mut self.slots[*slot as usize], pos as u32);
                    self.stack.push(Frame::Slot { index: *slot, old });
                    pc += 1;
                    true
                }
                Inst::Alt(other) => {
                    if !self.possible(pc + 1, pos) {
                        pc = *other as usize;
                        true
                    } else if self.fresh(pc, pos) {
                        self.stack.push(Frame::Goto { pc: *other, pos: pos as u32 });
                        pc += 1;
                        true
                    } else {
                        false
                    }
                }
                Inst::Jump(to) => {
                    pc = *to as usize;
                    true
                }
                Inst::Repeat { set, min, max, lazy } => {
                    self.fresh(pc, pos) && {
                        let set = &program.sets[*set as usize];
                        let mut low = Some(pos);
                        for _ in 0..*min {
                            low = low.and_then(|at| self.step(set, at));
                            if low.is_none() {
                                break;
                            }
                        }
                        if let Some(low) = low {
                            let left = if *max == INF { INF } else { max - min };
                            let here = pc;
                            (pc, pos) = (pc + 1, low);
                            if left == 0 {
                            } else if *lazy {
                                self.stack.push(Frame::Lazy { pc: here as u32, pos: low as u32, left });
                            } else {
                                pos = self.eat(set, low, left);
                                self.steps += (pos - low) as u64 / 16;
                                if program.head == Some(here as u32) {
                                    self.head_end = pos as u32;
                                }
                                if pos > low {
                                    self.stack.push(Frame::Greedy { pc: pc as u32, low: low as u32, high: pos as u32 });
                                }
                            }
                        }
                        low.is_some()
                    }
                }
                Inst::Loop(id) => {
                    self.set_count(*id, 0, NONE);
                    pc = program.loops[*id as usize].next as usize;
                    true
                }
                Inst::Next(id) => {
                    self.fresh(pc, pos) && {
                        let rule = &program.loops[*id as usize];
                        let (done, last) = self.counts[*id as usize];
                        if done < rule.min {
                            self.set_count(*id, done + 1, last);
                            pc = rule.body as usize;
                        } else {
                            // 上一遍什么都没吃就不再转
                            let more = (rule.max == INF || done < rule.max) && last != pos as u32;
                            if more && !rule.lazy {
                                self.stack.push(Frame::Goto { pc: pc as u32 + 1, pos: pos as u32 });
                                pc = self.go_round(*id, pos);
                            } else {
                                if more {
                                    self.stack.push(Frame::Again { id: *id, pos: pos as u32 });
                                }
                                pc += 1;
                            }
                        }
                        true
                    }
                }
                Inst::Back(group, fold) => match self.back(*group, *fold, pos) {
                    Some(next) => {
                        (pc, pos) = (pc + 1, next);
                        true
                    }
                    None => false,
                },
                Inst::Cond(group, other) => {
                    pc = if self.group(*group).is_some() { pc + 1 } else { *other as usize };
                    true
                }
                Inst::Enter { mode, back, end } => {
                    let mut from = Some(pos);
                    for _ in 0..*back {
                        from = from.and_then(|at| self.before(at));
                        if from.is_none() {
                            break;
                        }
                    }
                    let not = *mode == Mode::NotLook;
                    match from {
                        Some(from) => {
                            let entered = if *mode == Mode::Atomic { NONE } else { pos as u32 };
                            self.floors
                                .push((self.stack.len(), self.memo.as_ref().map_or(0, |memo| memo.pending.len())));
                            self.stack.push(Frame::Floor { end: if not { *end } else { NONE }, pos: entered });
                            (pc, pos) = (pc + 1, from);
                            true
                        }
                        None => {
                            pc = *end as usize;
                            not
                        }
                    }
                }
                Inst::Leave => match self.leave(pos) {
                    Some(next) => {
                        (pc, pos) = (pc + 1, next);
                        true
                    }
                    None => false,
                },
                Inst::Done => {
                    if (!self.full || pos == self.text.len()) && self.forbidden != pos as u32 {
                        self.slots[0] = start as u32;
                        self.slots[1] = pos as u32;
                        return Ok(true);
                    }
                    false
                }
            };
            if self.stack.len() > MAX_STACK {
                return Err(Error::new("回溯栈超过上限"));
            }
            if !ok {
                match self.retreat() {
                    Some(next) => (pc, pos) = next,
                    None => return Ok(false),
                }
            }
        }
    }
}
