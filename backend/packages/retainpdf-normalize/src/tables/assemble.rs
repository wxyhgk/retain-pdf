//! 把文字层的行、词对到 OCR 的逻辑网格上。
//!
//! 1. 行：动态规划。一行表格可以占好几行文字，OCR 多出来的行可以不占，框里不属于表格的文字可以跳过；
//!    用 OCR 文字和文字层的词比相似度（只用来对齐，文字不取 OCR 的）。
//! 2. 列：找竖着的空白通道（几乎所有行都没有字的横坐标），取最宽的「列数减一」条，列界在通道中间。
//! 3. 格子：落在格子覆盖的行和列里的词，按行、从左到右拼起来。
use super::grid::{GridCell, HtmlGrid};
use super::text_layer::{TextLine, Word};
use crate::passes::support::{max, middle, min, sort_by_floats};
use crate::passes::unicode::nfkc;
use crate::py::{self, Error, Result};
use retainpdf_regex::regex;
use std::collections::HashMap;

const MAX_LINES_PER_ROW: usize = 8;
const SKIP_LINE_PENALTY: f64 = 0.35;
const EMPTY_ROW_PENALTY: f64 = 0.6;

/// 一段文字里各个词出现几次。
#[derive(Clone, Debug, Default)]
pub struct Tokens {
    counts: HashMap<String, usize>,
    total: usize,
}

impl Tokens {
    pub fn of(text: &str) -> Result<Self> {
        let plain = regex!(r"<[^>]+>").sub("", text)?;
        let plain = nfkc(&plain);
        let plain: String = plain.chars().map(|char| if "‐‑‒–—―−一".contains(char) { '-' } else { char }).collect();
        let mut tokens = Self::default();
        for found in regex!(r"[a-z]+|\d+(?:\.\d+)?|[^\sa-z\d]").finditer(&plain.to_lowercase()) {
            *tokens.counts.entry(found?.as_str().to_owned()).or_default() += 1;
            tokens.total += 1;
        }
        Ok(tokens)
    }

    fn add(&mut self, other: &Self) {
        for (token, count) in &other.counts {
            match self.counts.get_mut(token) {
                Some(total) => *total += count,
                None => _ = self.counts.insert(token.clone(), *count),
            }
        }
        self.total += other.total;
    }

    pub fn sum<'a>(parts: impl IntoIterator<Item = &'a Self>) -> Self {
        let mut total = Self::default();
        parts.into_iter().for_each(|part| total.add(part));
        total
    }

    /// 共有的词占多的那一边几成；两边都没有词算一样。
    pub fn similarity(&self, other: &Self) -> f64 {
        if self.total == 0 || other.total == 0 {
            return if self.total == other.total { 1.0 } else { 0.0 };
        }
        let (small, large) = if self.counts.len() <= other.counts.len() { (self, other) } else { (other, self) };
        let common: usize =
            small.counts.iter().map(|(token, count)| large.counts.get(token).map_or(0, |other| *count.min(other))).sum();
        common as f64 / self.total.max(other.total) as f64
    }
}

/// 每行表格里 OCR 认出的词。
pub fn row_tokens(grid: &HtmlGrid) -> Result<Vec<Tokens>> {
    let of_row = |row: Vec<&GridCell>| {
        let cells = row.into_iter().map(|cell| Tokens::of(&cell.ocr_text)).collect::<Result<Vec<_>>>()?;
        Ok(Tokens::sum(&cells))
    };
    grid.rows()?.into_iter().map(of_row).collect()
}

/// 每行表格占了哪几行文字，和跳过的文字行（都是下标）、对得上的有几行。
#[derive(Clone, Debug, PartialEq)]
pub struct RowMapping {
    pub row_lines: Vec<Vec<usize>>,
    /// 初稿里可以写负数（从末尾数）或者越界，用到时才查。
    pub skipped_lines: Vec<i64>,
    pub matched_rows: usize,
}

impl RowMapping {
    pub fn new(row_lines: Vec<Vec<usize>>, skipped_lines: Vec<i64>, rows: &[Tokens], lines: &[Tokens]) -> Self {
        let matches = |(tokens, indexes): &(&Tokens, &Vec<usize>)| {
            !indexes.is_empty() && tokens.similarity(&Tokens::sum(indexes.iter().map(|at| &lines[*at]))) >= 0.5
        };
        let matched_rows = rows.iter().zip(&row_lines).filter(matches).count();
        Self { row_lines, skipped_lines, matched_rows }
    }
}

#[derive(Clone, Copy)]
enum Step {
    /// 这行文字不属于表格的任何一行。
    Skip,
    /// 这行表格没有文字（OCR 多认的行）。
    Empty,
    /// 这行表格占这么多行文字。
    Take(usize),
}

pub fn map_rows(grid: &HtmlGrid, lines: &[TextLine]) -> Result<RowMapping> {
    let rows = row_tokens(grid)?;
    let line_tokens = lines.iter().map(|line| Tokens::of(&line.text())).collect::<Result<Vec<_>>>()?;
    let (n, m) = (lines.len(), rows.len());
    let mut best = vec![vec![f64::NEG_INFINITY; m + 1]; n + 1];
    let mut back: Vec<Vec<Option<Step>>> = vec![vec![None; m + 1]; n + 1];
    best[0][0] = 0.0;
    for i in 0..=n {
        // 第 i 行文字起、连着 1、2……行合起来的词。
        let mut merged = Vec::new();
        let mut so_far = Tokens::default();
        for tokens in &line_tokens[i..n.min(i + MAX_LINES_PER_ROW)] {
            so_far.add(tokens);
            merged.push(so_far.clone());
        }
        for j in 0..=m {
            let here = best[i][j];
            if here == f64::NEG_INFINITY {
                continue;
            }
            let mut reach = |to: [usize; 2], score: f64, step: Step| {
                if score > best[to[0]][to[1]] {
                    best[to[0]][to[1]] = score;
                    back[to[0]][to[1]] = Some(step);
                }
            };
            if i < n {
                reach([i + 1, j], here - SKIP_LINE_PENALTY, Step::Skip);
            }
            if j < m {
                reach([i, j + 1], here - EMPTY_ROW_PENALTY, Step::Empty);
                for (count, merged) in (1..).zip(&merged) {
                    let weight = if count == 1 { 1.05 } else { 1.0 };
                    reach([i + count, j + 1], here + rows[j].similarity(merged) * weight, Step::Take(count));
                }
            }
        }
    }
    let mut row_lines = vec![Vec::new(); m];
    let mut skipped = Vec::new();
    let (mut i, mut j) = (n, m);
    while let Some(step) = back[i][j] {
        match step {
            Step::Skip => {
                i -= 1;
                skipped.push(i as i64);
            }
            Step::Empty => j -= 1,
            Step::Take(count) => {
                i -= count;
                j -= 1;
                row_lines[j] = (i..i + count).collect();
            }
        }
    }
    skipped.reverse();
    Ok(RowMapping::new(row_lines, skipped, &rows, &line_tokens))
}

/// 每列的左右边界。
pub type Bounds = Vec<[f64; 2]>;

/// 按左边排好的词，在最大的 `parts - 1` 条空隙处切开。
fn split_by_gaps(words: Vec<&Word>, parts: usize) -> Option<Vec<Vec<&Word>>> {
    if parts == 0 || words.len() < parts {
        return None;
    }
    let words = sort_by_floats(words, |word| [word.bbox[0]]);
    let gaps = words.windows(2).enumerate().map(|(at, pair)| (pair[1].bbox[0] - pair[0].bbox[2], at)).collect();
    // 一样宽的取靠右的。
    let gaps: Vec<(f64, usize)> = sort_by_floats(gaps, |(gap, at)| [-gap, -(*at as f64)]);
    let mut cuts: Vec<usize> = gaps.into_iter().take(parts - 1).map(|(_, at)| at + 1).collect();
    cuts.sort_unstable();
    let edges = [vec![0], cuts, vec![words.len()]].concat();
    Some(edges.windows(2).map(|edge| words[edge[0]..edge[1]].to_vec()).collect())
}

/// 一行里挨得近的词并成词组（组内的空隙比列间距小得多），给出各组的左右边界。
fn phrases(line: &TextLine) -> Vec<[f64; 2]> {
    let size = middle(line.words.iter().map(|word| word.size));
    let size = if size == 0.0 { 8.0 } else { size };
    let mut spans: Vec<[f64; 2]> = Vec::new();
    for word in sort_by_floats(line.words.iter().collect(), |word| [word.bbox[0]]) {
        match spans.last_mut() {
            Some(last) if word.bbox[0] - last[1] < size * 0.7 => last[1] = max(last[1], word.bbox[2]),
            _ => spans.push([word.bbox[0], word.bbox[2]]),
        }
    }
    spans
}

/// 每列的左右边界；推不出来是 `None`。
///
/// 数横坐标上每一处被多少行的词组盖住，几乎所有行都空着的地方是列间的缝。表头常跨列，少数行盖住缝也不要紧。
pub fn column_bounds(grid: &HtmlGrid, lines: &[TextLine], mapping: &RowMapping) -> Result<Option<Bounds>> {
    if grid.n_cols <= 1 {
        return Ok(Some(vec![[f64::NEG_INFINITY, f64::INFINITY]]));
    }
    let rows: Vec<Vec<[f64; 2]>> = mapping.row_lines.iter().flatten().map(|at| phrases(&lines[*at])).collect();
    let all = || rows.iter().flatten();
    let Some(left) = all().map(|span| span[0]).reduce(min) else { return Ok(None) };
    let right = all().map(|span| span[1]).reduce(max).unwrap_or(left);
    let width = (right - left).trunc() + 1.0;
    if width <= 2.0 {
        return Ok(None);
    }
    if width.is_nan() || width > 1e9 {
        return Err(Error { kind: "MemoryError", message: String::new() });
    }
    let mut coverage = vec![0_usize; width as usize];
    for row in &rows {
        let mut covered = vec![false; coverage.len()];
        for [x0, x1] in row {
            let from = (x0 - left) as usize;
            let to = coverage.len().min(((x1 - left).trunc() + 1.0) as usize);
            if let Some(part) = covered.get_mut(from..to) {
                part.fill(true);
            }
        }
        coverage.iter_mut().zip(covered).for_each(|(count, covered)| *count += usize::from(covered));
    }
    let limit = 1.max((rows.len() as f64 * 0.12) as usize);
    // （有多空，起点，终点）
    let mut corridors: Vec<(usize, usize, usize)> = Vec::new();
    let mut at = 0;
    for part in coverage.chunk_by(|a, b| (*a <= limit) == (*b <= limit)) {
        let (start, end) = (at, at + part.len());
        at = end;
        // 两边都有字才算列间的缝。
        if part[0] <= limit && start > 0 && end < coverage.len() {
            corridors.push((part.iter().map(|count| limit + 1 - count).sum(), start, end));
        }
    }
    let wanted = usize::try_from(grid.n_cols - 1).unwrap_or(usize::MAX);
    if corridors.len() < wanted {
        return bounds_from_full_rows(grid, lines, mapping);
    }
    corridors.sort_unstable_by(|a, b| b.cmp(a));
    corridors.truncate(wanted);
    corridors.sort_unstable_by_key(|(_, start, _)| *start);
    let cuts = corridors.into_iter().map(|(_, start, end)| left + (start + end) as f64 / 2.0);
    let edges: Vec<f64> = [f64::NEG_INFINITY].into_iter().chain(cuts).chain([f64::INFINITY]).collect();
    Ok(Some(edges.windows(2).map(|edge| [edge[0], edge[1]]).collect()))
}

/// 退路：缝不够时，拿 OCR 说「每列一格、每格都有字」的行，把这一行的词按最大的几条空隙切开，各列取并。
fn bounds_from_full_rows(grid: &HtmlGrid, lines: &[TextLine], mapping: &RowMapping) -> Result<Option<Bounds>> {
    let mut spans: Vec<[f64; 2]> = Vec::new();
    for (row, indexes) in grid.rows()?.iter().zip(&mapping.row_lines) {
        let is_full = |cell: &&GridCell| cell.colspan == 1 && !py::strip(&cell.ocr_text).is_empty();
        if row.len() as i64 != grid.n_cols || !row.iter().all(is_full) {
            continue;
        }
        let words = indexes.iter().flat_map(|at| &lines[*at].words).collect();
        let Some(groups) = split_by_gaps(words, row.len()) else { continue };
        spans.resize(groups.len(), [f64::INFINITY, f64::NEG_INFINITY]);
        for (span, group) in spans.iter_mut().zip(groups) {
            span[0] = group.iter().map(|word| word.bbox[0]).fold(span[0], min);
            span[1] = group.iter().map(|word| word.bbox[2]).fold(span[1], max);
        }
    }
    if spans.is_empty() || spans.iter().any(|span| span[0] == f64::INFINITY) {
        return Ok(None);
    }
    let cuts = spans.windows(2).map(|pair| (pair[0][1] + pair[1][0]) / 2.0);
    let edges: Vec<f64> = [f64::NEG_INFINITY].into_iter().chain(cuts).chain([f64::INFINITY]).collect();
    let bounds: Bounds = edges.windows(2).map(|edge| [edge[0], edge[1]]).collect();
    Ok(bounds.iter().all(|[start, end]| start < end).then_some(bounds))
}

pub fn column_of(word: &Word, bounds: &[[f64; 2]]) -> usize {
    let center = word.center();
    bounds.iter().position(|[start, end]| *start <= center && center < *end).unwrap_or(bounds.len().saturating_sub(1))
}

/// 每个格子（按起始行列）落进来的词，按行、从左到右。
pub fn assign_cells<'a>(
    grid: &HtmlGrid, lines: &'a [TextLine], mapping: &RowMapping, bounds: &[[f64; 2]],
) -> HashMap<(i64, i64), Vec<&'a Word>> {
    let mut words_of: HashMap<(i64, i64), Vec<&Word>> = HashMap::new();
    for (row, indexes) in (0..).zip(&mapping.row_lines) {
        for word in indexes.iter().flat_map(|at| &lines[*at].words) {
            let col = column_of(word, bounds) as i64;
            // 有重叠时后面的格子说了算。
            if let Some(cell) = grid.cells.iter().rfind(|cell| cell.covers(row, col)) {
                words_of.entry((cell.row, cell.col)).or_default().push(word);
            }
        }
    }
    words_of
}
