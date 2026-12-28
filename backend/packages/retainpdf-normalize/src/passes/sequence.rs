//! `difflib.SequenceMatcher(None, a, b, autojunk=False)`
use std::collections::HashMap;

pub struct SequenceMatcher {
    a: Vec<char>,
    b: Vec<char>,
    /// 对得上的几段：（a 里从哪开始，b 里从哪开始，多长），从前到后，挨着的已经并成一段。
    blocks: Vec<(usize, usize, usize)>,
}

impl SequenceMatcher {
    pub fn new(a: &str, b: &str) -> Self {
        let (a, b): (Vec<char>, Vec<char>) = (a.chars().collect(), b.chars().collect());
        let mut places: HashMap<char, Vec<usize>> = HashMap::new();
        for (at, char) in b.iter().enumerate() {
            places.entry(*char).or_default().push(at);
        }
        let (mut found, mut todo) = (Vec::new(), vec![(0, a.len(), 0, b.len())]);
        let (mut row, mut next) = (vec![0; b.len() + 1], vec![0; b.len() + 1]);
        while let Some((a0, a1, b0, b1)) = todo.pop() {
            let (i, j, size) = longest(&a[a0..a1], a0, &places, (b0, b1), &mut row, &mut next);
            if size == 0 {
                continue;
            }
            found.push((i, j, size));
            if a0 < i && b0 < j {
                todo.push((a0, i, b0, j));
            }
            if i + size < a1 && j + size < b1 {
                todo.push((i + size, a1, j + size, b1));
            }
        }
        found.sort_unstable();
        let mut blocks: Vec<(usize, usize, usize)> = Vec::new();
        for (i, j, size) in found {
            match blocks.last_mut() {
                Some((a0, b0, length)) if *a0 + *length == i && *b0 + *length == j => *length += size,
                _ => blocks.push((i, j, size)),
            }
        }
        Self { a, b, blocks }
    }

    /// 有多像，0 到 1。
    pub fn ratio(&self) -> f64 {
        let total = self.a.len() + self.b.len();
        if total == 0 {
            return 1.0;
        }
        2.0 * self.blocks.iter().map(|(.., size)| size).sum::<usize>() as f64 / total as f64
    }

    /// `a` 里有、`b` 里同一处什么都没有的几段。
    pub fn deleted(&self) -> impl Iterator<Item = std::ops::Range<usize>> + '_ {
        let ends = self.blocks.iter().copied().chain([(self.a.len(), self.b.len(), 0)]);
        ends.scan((0, 0), |at, (i, j, size)| {
            let gap = (at.0..i, at.1 == j);
            *at = (i + size, j + size);
            Some(gap)
        })
        .filter_map(|(range, nothing)| (nothing && !range.is_empty()).then_some(range))
    }
}

/// `a` 这一段和 `b[b0..b1]` 最长的一段相同的字；一样长的取最靠前的。
fn longest(
    a: &[char], a0: usize, places: &HashMap<char, Vec<usize>>, (b0, b1): (usize, usize), row: &mut Vec<usize>,
    next: &mut Vec<usize>,
) -> (usize, usize, usize) {
    // row[j + 1]：以上一个字和 b[j] 结尾的那段有多长。
    let mut best = (a0, b0, 0);
    row[b0..=b1].fill(0);
    for (i, char) in a.iter().enumerate() {
        next[b0..=b1].fill(0);
        let places = places.get(char).map_or(&[][..], Vec::as_slice);
        let start = places.partition_point(|j| *j < b0);
        for j in places[start..].iter().copied().take_while(|j| *j < b1) {
            let size = if j == b0 { 1 } else { row[j] + 1 };
            next[j + 1] = size;
            if size > best.2 {
                best = (a0 + i + 1 - size, j + 1 - size, size);
            }
        }
        std::mem::swap(row, next);
    }
    best
}
