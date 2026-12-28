//! 字符分类和小写映射，数据在 tables.rs，第一次用到时解开。

use crate::tables;
use std::sync::OnceLock;

fn varints(data: &[u8]) -> impl Iterator<Item = u32> + '_ {
    let mut data = data.iter();
    std::iter::from_fn(move || {
        let (mut value, mut shift) = (0, 0);
        loop {
            let byte = u32::from(*data.next()?);
            value |= (byte & 127) << shift;
            shift += 7;
            if byte < 128 {
                return Some(value);
            }
        }
    })
}

/// 一类字符：成员资格翻转的位置。
pub(crate) struct Class {
    data: &'static [u8],
    edges: OnceLock<Vec<u32>>,
}

impl Class {
    const fn new(data: &'static [u8]) -> Self {
        Self { data, edges: OnceLock::new() }
    }

    fn edges(&self) -> &[u32] {
        self.edges.get_or_init(|| {
            varints(self.data)
                .scan(0, |last, step| {
                    *last += step;
                    Some(*last)
                })
                .collect()
        })
    }

    pub(crate) fn has(&self, code: u32) -> bool {
        self.edges().partition_point(|edge| *edge <= code) % 2 == 1
    }

    /// 所有区间，两头都含。
    pub(crate) fn ranges(&self) -> impl Iterator<Item = (u32, u32)> + '_ {
        self.edges().chunks(2).map(|edge| (edge[0], edge.get(1).map_or(0x10FFFF, |end| end - 1)))
    }
}

pub(crate) static DIGIT: Class = Class::new(&tables::DIGIT);
pub(crate) static SPACE: Class = Class::new(&tables::SPACE);
static WORD: Class = Class::new(&tables::WORD);
static ID_START: Class = Class::new(&tables::ID_START);
static ID_CONTINUE: Class = Class::new(&tables::ID_CONTINUE);

/// `\w`。中文正文里问得最多，基本平面用位图（8 KB）。
pub(crate) fn is_word(code: u32) -> bool {
    static BITS: OnceLock<Vec<u64>> = OnceLock::new();
    if code > 0xFFFF {
        return WORD.has(code);
    }
    let bits = BITS.get_or_init(|| {
        let mut bits = vec![0u64; 1024];
        for (low, high) in WORD.ranges() {
            (low..=high.min(0xFFFF)).for_each(|c| bits[c as usize / 64] |= 1 << (c % 64));
        }
        bits
    });
    bits[code as usize / 64] >> (code % 64) & 1 == 1
}

/// Python 的 `str.isidentifier()`。
pub(crate) fn is_identifier(name: &str) -> bool {
    let mut chars = name.chars().map(u32::from);
    chars.next().is_some_and(|c| is_word(c) != ID_START.has(c)) && chars.all(|c| is_word(c) != ID_CONTINUE.has(c))
}

/// 一段小写映射：`first..=last` 里每隔 `step` 个，加上 `delta`。
struct Run {
    first: u32,
    last: u32,
    step: u32,
    delta: i32,
}

fn runs() -> &'static [Run] {
    static RUNS: OnceLock<Vec<Run>> = OnceLock::new();
    RUNS.get_or_init(|| {
        let mut runs = vec![Run { first: 65, last: 90, step: 1, delta: 32 }];
        let (mut data, mut end) = (varints(&tables::LOWER), 0);
        while let (Some(gap), Some(shape), Some(delta)) = (data.next(), data.next(), data.next()) {
            let (first, step) = (end + gap, (shape & 1) + 1);
            end = first + (shape >> 1) * step;
            let size = (delta >> 1) as i32;
            runs.push(Run { first, last: end, step, delta: if delta & 1 == 1 { -size } else { size } });
        }
        runs
    })
}

pub(crate) fn lower(code: u32) -> u32 {
    if code < 128 {
        return code + if (65..=90).contains(&code) { 32 } else { 0 };
    }
    let runs = runs();
    match runs.get(runs.partition_point(|run| run.last < code)) {
        Some(run) if code >= run.first && (code - run.first).is_multiple_of(run.step) => {
            code.wrapping_add_signed(run.delta)
        }
        _ => code,
    }
}

/// 所有（大写，小写）对。
pub(crate) fn case_pairs() -> impl Iterator<Item = (u32, u32)> {
    runs().iter().flat_map(|run| {
        (run.first..=run.last).step_by(run.step as usize).map(|code| (code, code.wrapping_add_signed(run.delta)))
    })
}

/// 小写后仍不同、忽略大小写时却算同一个字的几组（都已经是小写）。
pub(crate) fn case_groups() -> &'static [Vec<u32>] {
    static GROUPS: OnceLock<Vec<Vec<u32>>> = OnceLock::new();
    GROUPS.get_or_init(|| {
        let mut data = varints(&tables::EXTRA_CASES);
        let mut groups = Vec::new();
        while let Some(size) = data.next() {
            groups.push(data.by_ref().take(size as usize).collect());
        }
        groups
    })
}
