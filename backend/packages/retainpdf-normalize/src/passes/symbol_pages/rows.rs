//! 符号表一行怎么读：哪些字是符号、分隔符、说明，两栏怎么分，折行接到哪一条。
use super::super::support::{self, highest, lowest, max, middle, union, Bbox};
use super::super::toc_pages::{clean, Line, Span, SCRIPT_SIZE_RATIO};
use super::super::unicode::is_alpha;
use super::MIN_ENTRIES;
use crate::py::{self, Result};
use retainpdf_regex::{regex, Regex};

/// 符号和说明之间的空：这么多个字宽以上。
const GAP_EM: f64 = 0.8;
/// 分隔符两边的空：这么多个字宽以上。
const SEPARATOR_SPACE_EM: f64 = 0.12;
/// 两栏的栏缝：这么多个字宽以上，落在块宽的这一段里。
const COLUMN_GAP_EM: f64 = 2.0;
const COLUMN_BAND: (f64, f64) = (0.35, 0.65);
/// 差这么多以内算对齐；这么多的条目对齐才认。
const ALIGN: f64 = 4.0;
const ALIGN_SHARE: f64 = 0.7;
/// 符号最多占栏宽的这么多、最多这么多个字。
const SYMBOL_MAX_SHARE: f64 = 0.45;
const SYMBOL_MAX_CHARS: usize = 24;
/// 说明折行：和上一行的距离不超过这么多个行高。
const WRAP_GAP_LINES: f64 = 1.9;

/// 一个字和它在哪个片段的第几个。
#[derive(Clone, Copy, Debug)]
pub struct Char<'a> {
    pub c: char,
    pub x0: f64,
    pub x1: f64,
    pub span: &'a Span,
    pub index: usize,
    /// 上下标。
    pub script: bool,
}

impl Char<'_> {
    pub fn is_blank(&self) -> bool {
        py::is_space(self.c)
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Mode {
    /// 符号 = 说明。
    Separator,
    /// 符号和说明之间空一大段。
    Gap,
    /// 只隔一个空格，缩写表才认。
    Inline,
}

impl Mode {
    pub fn name(self) -> &'static str {
        match self {
            Self::Separator => "separator",
            Self::Gap => "gap",
            Self::Inline => "inline",
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum RowKind {
    Entry,
    /// 上一条说明的折行。
    Continuation,
    /// 组名（「Greek」「Subscripts」）。
    Group,
    /// 落单的几个字：不算，也不动。
    Noise,
    Bad,
}

#[derive(Clone, Debug)]
pub struct Row<'a> {
    pub kind: RowKind,
    pub mode: Option<Mode>,
    pub chars: Vec<Char<'a>>,
    pub symbol: Vec<Char<'a>>,
    pub separator: Option<Char<'a>>,
    pub description: Vec<Char<'a>>,
    pub size: f64,
    pub y: f64,
    pub line_height: f64,
    pub column: usize,
}

impl<'a> Row<'a> {
    fn x0(&self) -> f64 {
        self.chars.first().map_or(0.0, |char| char.x0)
    }

    fn description_x0(&self) -> f64 {
        self.description.first().map_or(self.x0(), |char| char.x0)
    }

    /// 整行都是说明。
    fn all_description(&mut self, kind: RowKind) {
        self.kind = kind;
        self.description = self.chars.clone();
        self.symbol.clear();
        self.separator = None;
    }

    /// 缩写表只隔一个空格的：符号像缩写，两个以上大写字母或数字，不是小写开头。
    fn is_abbreviation(&self) -> bool {
        let symbol: Vec<char> = visible(&self.symbol).map(|char| char.c).collect();
        let upper = symbol.iter().filter(|char| char.is_uppercase() || py::is_digits(char.encode_utf8(&mut [0; 4]))).count();
        upper >= 2 && !symbol.first().is_some_and(|char| char.is_lowercase()) && !self.description.is_empty()
    }
}

/// 符号表里的组名，单独一行、没有说明。
pub fn group_name() -> &'static Regex {
    regex!(concat!(
        r"(?i)^(?:greek(?:\s+(?:symbols|letters|characters))?|roman(?:\s+(?:symbols|letters))?|latin(?:\s+(?:symbols|letters))?",
        r"|english(?:\s+symbols)?|symbols|other\s+symbols|special\s+(?:symbols|characters)|sub-?scripts?|super-?scripts?",
        r"|acronyms|abbreviations|operators|accents|dimensionless\s+(?:numbers|groups|parameters)|constants|variables",
        r"|indices|units)\s*[:.]?$"
    ))
}

pub fn visible<'b, 'a>(chars: &'b [Char<'a>]) -> impl DoubleEndedIterator<Item = &'b Char<'a>> + Clone {
    chars.iter().filter(|char| !char.is_blank())
}

/// 读成一段文字，隔得开的字中间补空格。
pub fn text(chars: &[Char<'_>], size: f64) -> Result<String> {
    let mut out = String::new();
    let mut previous: Option<&Char<'_>> = None;
    for char in chars {
        let apart = char.is_blank() || previous.is_some_and(|previous| char.x0 - previous.x1 > 0.2 * size);
        if apart && !out.is_empty() && !out.ends_with(' ') {
            out.push(' ');
        }
        if char.is_blank() {
            previous = None;
        } else {
            out.push(char.c);
            previous = Some(char);
        }
    }
    clean(&out)
}

/// `statistics.median`，0 不算；一个都没有是 `None`。
pub fn median(values: impl Iterator<Item = f64>) -> Option<f64> {
    let values = support::sort_by_floats(values.filter(|value| *value != 0.0).collect(), |value| [*value]);
    let half = values.len() / 2;
    match values.len() {
        0 => None,
        count if count % 2 == 1 => Some(values[half]),
        _ => Some((values[half - 1] + values[half]) / 2.0),
    }
}

fn row_chars(line: &Line, median_size: f64) -> Vec<Char<'_>> {
    let mut chars = Vec::new();
    for span in &line.spans {
        let script = median_size > 0.0 && span.size < median_size * SCRIPT_SIZE_RATIO;
        if span.chars.is_empty() {
            let (width, count) = (span.x1 - span.x0, support::width(&span.text) as f64);
            let edge = |index: usize| span.x0 + width * index as f64 / count;
            let char = |(index, c)| Char { c, x0: edge(index), x1: edge(index + 1), span, index, script };
            chars.extend(span.text.chars().enumerate().map(char));
        } else {
            let char = |(index, (c, x0, x1)): (usize, &(char, f64, f64))| Char { c: *c, x0: *x0, x1: *x1, span, index, script };
            chars.extend(span.chars.iter().enumerate().map(char));
        }
    }
    support::sort_by_floats(chars, |char| [char.x0, char.x1])
}

/// 这个字是不是分隔符：两边都空开。`:` 只看后面，`-` 后面要空得多一点。
fn is_separator(chars: &[Char<'_>], index: usize, before: &Char<'_>, after: &Char<'_>, size: f64) -> bool {
    let own = &chars[index];
    let spaced_before = own.x0 - before.x1 >= SEPARATOR_SPACE_EM * size || chars[index - 1].is_blank();
    let spaced_after = after.x0 - own.x1 >= SEPARATOR_SPACE_EM * size || chars[index + 1].is_blank();
    match own.c {
        ':' => spaced_after,
        '-' => spaced_before && spaced_after && after.x0 - own.x1 >= 0.4 * size,
        _ => spaced_before && spaced_after,
    }
}

/// 分隔符在第几个字。只在符号后面第一段大空那里（或更前）找，说明里的「=」不算。
fn find_separator(chars: &[Char<'_>], big: Option<usize>, size: f64) -> Option<usize> {
    let end = big.map_or(chars.len(), |big| (big + 2).min(chars.len()));
    for index in 1..end {
        if !"=≡—–−:-".contains(chars[index].c) || chars[index].script {
            continue;
        }
        let before = visible(&chars[..index]).next_back()?;
        let after = visible(&chars[index + 1..]).next()?;
        if is_separator(chars, index, before, after, size) {
            return Some(index);
        }
    }
    None
}

fn parse_row<'a>(chars: &[Char<'a>], size: f64, width: f64, inline: bool) -> Row<'a> {
    let first = chars.iter().position(|char| !char.is_blank()).unwrap_or(0);
    let last = chars.iter().rposition(|char| !char.is_blank()).map_or(first, |last| last + 1);
    let chars = &chars[first..last];
    let mut row = Row {
        kind: RowKind::Bad,
        mode: None,
        chars: chars.to_vec(),
        symbol: Vec::new(),
        separator: None,
        description: Vec::new(),
        size,
        y: 0.0,
        line_height: 0.0,
        column: 0,
    };
    // 从哪个字起前面空了这么宽。
    let gap = |least: f64| {
        let at: Vec<usize> = (0..chars.len()).filter(|at| !chars[*at].is_blank()).collect();
        at.windows(2).find(|pair| chars[pair[1]].x0 - chars[pair[0]].x1 >= least).map(|pair| pair[1])
    };
    let big = gap(GAP_EM * size);
    let split = if let Some(at) = find_separator(chars, big, size) {
        Some((Mode::Separator, at, at + 1))
    } else if let Some(at) = big {
        Some((Mode::Gap, at, at))
    } else if inline {
        let at = chars.iter().position(Char::is_blank).or_else(|| gap(0.2 * size));
        at.map(|at| (Mode::Inline, at, at))
    } else {
        None
    };
    let Some((mode, symbol_end, start)) = split else { return row };
    let (symbol, description) = (&chars[..symbol_end], &chars[start..]);
    let symbol_width = match (visible(symbol).next(), visible(symbol).next_back()) {
        (Some(first), Some(last)) => last.x1 - first.x0,
        _ => return row,
    };
    let readable = visible(description).any(|char| is_alpha(char.c) || char.c.is_numeric());
    if readable && visible(symbol).count() <= SYMBOL_MAX_CHARS && symbol_width <= SYMBOL_MAX_SHARE * width {
        row.kind = RowKind::Entry;
        row.mode = Some(mode);
        row.symbol = symbol.to_vec();
        row.separator = (mode == Mode::Separator).then(|| chars[symbol_end]);
        row.description = description.iter().copied().skip_while(Char::is_blank).collect();
    }
    row
}

/// 对得最齐的一处：占几成、在哪。
fn aligned_share(values: &[f64]) -> (f64, f64) {
    let near = |value: f64| values.iter().filter(|other| (**other - value).abs() <= ALIGN).count();
    let best = values.iter().copied().reduce(|best, value| if near(value) > near(best) { value } else { best });
    best.map_or((0.0, 0.0), |best| (near(best) as f64 / values.len() as f64, best))
}

/// 两栏的符号表：三行以上在块中间同一处有一大段空、没有字跨过去。
fn column_cut(rows: &[Vec<Char<'_>>], sizes: &[f64], x0: f64, x1: f64) -> Option<f64> {
    let width = x1 - x0;
    if width <= 0.0 {
        return None;
    }
    let gaps = |(chars, size): (&Vec<Char<'_>>, &f64)| -> Vec<(f64, f64)> {
        let pairs = visible(chars).zip(visible(chars).skip(1)).map(|(a, b)| (a.x1, b.x0));
        pairs
            .filter(|(left, right)| {
                let center = (left + right) / 2.0;
                right - left >= COLUMN_GAP_EM * size
                    && x0 + width * COLUMN_BAND.0 <= center
                    && center <= x0 + width * COLUMN_BAND.1
            })
            .collect()
    };
    let gaps: Vec<_> = rows.iter().zip(sizes).map(gaps).collect();
    let count = |x: f64| gaps.iter().filter(|row| row.iter().any(|(left, right)| *left <= x && x <= *right)).count();
    let mut best = (0.0, 0);
    for (left, right) in gaps.iter().flatten() {
        let x = (left + right) / 2.0;
        let count = count(x);
        if count > best.1 {
            best = (x, count);
        }
    }
    let (cut, count) = best;
    let crossed = rows.iter().any(|row| visible(row).any(|char| char.x0 < cut && cut < char.x1));
    (count >= MIN_ENTRIES && count * 5 >= rows.len() * 2 && !crossed).then_some(cut)
}

/// 读每一行；也给出每一栏的左右边。
pub fn parse_rows<'a>(lines: &'a [Line], region: &Bbox, inline: bool) -> (Vec<Row<'a>>, Vec<(f64, f64)>) {
    let median_size = middle(lines.iter().flat_map(|line| &line.spans).map(|span| span.size));
    let chars: Vec<Vec<Char<'a>>> = lines.iter().map(|line| row_chars(line, median_size)).collect();
    let size = |chars: &Vec<Char<'_>>| {
        median(visible(chars).filter(|char| !char.script).map(|char| char.span.size)).unwrap_or(median_size)
    };
    let sizes: Vec<f64> = chars.iter().map(size).collect();
    let (x0, x1) = (region[0], region[2]);
    let cut = column_cut(&chars, &sizes, x0, x1);
    let columns = cut.map_or(vec![(x0, x1)], |cut| vec![(x0, cut), (cut, x1)]);
    let mut rows = Vec::new();
    for (column, (left, right)) in columns.iter().enumerate() {
        for ((line, chars), size) in lines.iter().zip(&chars).zip(&sizes) {
            let inside = |char: &&Char<'_>| {
                let center = (char.x0 + char.x1) / 2.0;
                cut.is_none() || (*left <= center && center < *right)
            };
            let part: Vec<Char<'a>> = chars.iter().filter(inside).copied().collect();
            let top = lowest(visible(&part).map(|char| char.span.y0));
            let bottom = highest(visible(&part).map(|char| char.span.y1));
            let (Some(top), Some(bottom)) = (top, bottom) else { continue };
            let mut row = parse_row(&part, *size, right - left, inline);
            row.y = line.y();
            row.line_height = bottom - top;
            row.column = column;
            rows.push(row);
        }
    }
    (rows, columns)
}

/// 定这一块是哪种写法、每行是什么；认不出是 `None`。
pub fn classify(rows: &mut [Row<'_>], inline_allowed: bool) -> Result<Option<Mode>> {
    let entries: Vec<Mode> = rows.iter().filter(|row| row.kind == RowKind::Entry).filter_map(|row| row.mode).collect();
    if entries.len() < MIN_ENTRIES {
        return Ok(None);
    }
    let count = |mode: Mode| entries.iter().filter(|other| **other == mode).count();
    let mut mode = Mode::Separator;
    for other in [Mode::Gap, Mode::Inline] {
        if count(other) > count(mode) {
            mode = other;
        }
    }
    if mode == Mode::Inline && !inline_allowed {
        return Ok(None);
    }
    // 行是一栏接一栏排的。
    for rows in rows.chunk_by_mut(|a, b| a.column == b.column) {
        let entries: Vec<&Row<'_>> = rows.iter().filter(|row| row.kind == RowKind::Entry).collect();
        if entries.is_empty() {
            continue;
        }
        let share_of = |test: &dyn Fn(&Row<'_>) -> bool| {
            entries.iter().filter(|row| test(row)).count() as f64 / entries.len() as f64
        };
        let (symbol_share, symbol_x) = aligned_share(&entries.iter().map(|row| row.x0()).collect::<Vec<_>>());
        let (description_share, description_x) =
            aligned_share(&entries.iter().map(|row| row.description_x0()).collect::<Vec<_>>());
        let share = match mode {
            Mode::Separator => {
                let separators: Vec<f64> = entries.iter().filter_map(|row| row.separator).map(|char| char.x0).collect();
                aligned_share(&separators).0 * share_of(&|row| row.mode == Some(mode))
            }
            Mode::Gap => description_share,
            Mode::Inline => share_of(&|row| row.is_abbreviation()),
        };
        if symbol_share < ALIGN_SHARE || share < ALIGN_SHARE {
            return Ok(None);
        }
        settle(rows, mode, symbol_x, description_x)?;
    }
    Ok(Some(mode))
}

/// 一栏里每行是条目、折行、组名还是认不出。
fn settle(rows: &mut [Row<'_>], mode: Mode, symbol_x: f64, description_x: f64) -> Result<()> {
    // 上一条（或它的折行）：说明从哪起、在哪、多高。
    let mut previous: Option<(RowKind, f64, f64, f64)> = None;
    for row in rows {
        let x0 = row.x0();
        let near = |x: f64| (x0 - x).abs() <= ALIGN;
        let wraps = previous.is_some_and(|(kind, start, y, line_height)| {
            matches!(kind, RowKind::Entry | RowKind::Continuation)
                && (row.y - y).abs() <= WRAP_GAP_LINES * max(max(line_height, row.line_height), 1.0)
                && x0 > symbol_x + ALIGN
                && (near(start) || near(description_x))
        });
        let fits = row.mode == Some(mode) || row.mode == Some(Mode::Separator);
        if wraps {
            row.all_description(RowKind::Continuation);
        } else if row.kind == RowKind::Entry && near(symbol_x) && fits {
            if mode == Mode::Inline && !row.is_abbreviation() {
                row.kind = RowKind::Bad;
            }
        } else if near(symbol_x) && group_name().match_(&text(&row.chars, row.size)?)?.is_some() {
            row.all_description(RowKind::Group);
        } else if visible(&row.chars).count() <= 3 && !near(symbol_x) && !near(description_x) {
            row.kind = RowKind::Noise;
        } else {
            row.kind = RowKind::Bad;
        }
        match row.kind {
            RowKind::Noise => {}
            RowKind::Bad => previous = None,
            kind => previous = Some((kind, row.description_x0(), row.y, row.line_height)),
        }
    }
    Ok(())
}

/// 看得见的字的框。
pub fn char_box(chars: &[Char<'_>]) -> Bbox {
    let of = |char: &Char<'_>| [char.x0, char.span.y0, char.x1, char.span.y1];
    let bbox = union(visible(chars).map(of)).or_else(|| union(chars.iter().map(of)));
    support::rounded(&bbox.unwrap_or_default(), 2)
}

/// 一段字按原来的片段切成小片段，框按字的位置。
pub fn pieces(chars: &[Char<'_>]) -> Vec<Span> {
    let shown: Vec<&Char<'_>> = visible(chars).collect();
    let follows = |a: &&Char<'_>, b: &&Char<'_>| std::ptr::eq(a.span, b.span) && b.index == a.index + 1;
    let piece = |group: &[&Char<'_>]| group[0].span.slice_chars(group[0].index..group[0].index + group.len());
    shown.chunk_by(follows).filter_map(piece).collect()
}
