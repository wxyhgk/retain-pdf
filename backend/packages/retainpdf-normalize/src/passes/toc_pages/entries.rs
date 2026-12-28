//! 一块目录读成一条条：哪几行是一条、规则认不认、每条第几级。
use super::super::support::{lowest, middle, rounded, sort_by_floats, Bbox};
use super::lines::{arabic_page, ends_with_page, parse_line, split_label, Number, Page, ParsedLine, Strength, TitleLine};
use super::spans::{boxes, clean, joined, merge_words, visual_lines, Line, Span};
use crate::py::{self, Result};
use std::collections::HashMap;

/// 块宽的这么多往右算「右边一列」。
pub const PAGE_COLUMN_FRACTION: f64 = 0.6;
/// 比正在攒的那条起点往左缩出去这么多，就是新的一条。
const OUTDENT: f64 = 8.0;
/// 这么多的页码左边或右边对齐（±3 点），就算排成一列。
const PAGE_COLUMN_SHARE: f64 = 0.6;
pub const MIN_ENTRIES: usize = 3;
/// 每这么多个页码容一处倒退（文字层认错的页码）。
const PAGE_DESCENTS_PER: usize = 15;
/// 双栏：「点线 + 页码」后面隔着这么宽的空当还有字，算栏线；三行以上落在同一处、在块宽 30% 到 70% 之间才认。
const COLUMN_GAP: f64 = 8.0;
const COLUMN_CUT_LINES: usize = 3;
const COLUMN_CUT_TOLERANCE: f64 = 20.0;

/// 一段字在一条目录里是什么。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Role {
    Number,
    Label,
    Title,
    Page,
}

#[derive(Clone, Debug, Default)]
pub struct TocEntry {
    pub title: String,
    pub number: String,
    pub page_label: String,
    pub level: i64,
    /// 标题的字的框，还没延伸到页码列。
    pub bbox: Bbox,
    pub font_size: f64,
    pub line_count: usize,
    /// 章号的左边。
    pub number_x0: Option<f64>,
    /// 标题每一行的框。
    pub line_boxes: Vec<Bbox>,
    /// 拆出来的都是四个数；agent 改过的草稿里写了几个就是几个，下面的章号框也是。
    pub page_box: Option<Vec<f64>>,
    pub page_font_size: Option<f64>,
    pub number_box: Option<Vec<f64>>,
    /// 标签列（「Chapter 1」），没有就空着。
    pub label: String,
    pub label_box: Option<Bbox>,
    /// 去掉章号、标签的标题。
    pub title_only: String,
    pub title_lines: Vec<TitleLine>,
    /// 这一条的每段字：在第几个视觉行、是什么。
    pub fragments: Vec<(usize, Role, Span)>,
}

#[derive(Clone, Debug, Default)]
pub struct TocPageSplit {
    pub entries: Vec<TocEntry>,
    pub header_lines: Vec<String>,
    /// 页码列的左边。
    pub page_column_x0: Option<f64>,
}

impl TocPageSplit {
    /// 规则为什么不认这一块；认了是空的。
    pub fn reject_reason(&self) -> Result<&'static str> {
        if self.entries.len() < MIN_ENTRIES {
            return Ok("few_entries");
        }
        // 三分之二以上的条目没有页码的不是目录；论文集每篇下面一行作者、不带页码，占一半上下，照样认。
        let labeled = self.entries.iter().filter(|entry| !entry.page_label.is_empty()).count();
        if labeled < 2 || labeled * 3 < self.entries.len() {
            return Ok("few_page_labels");
        }
        Ok(if is_monotonic(&self.entries)? { "" } else { "pages_not_monotonic" })
    }
}

/// 页码不往回走，同一个字母前缀里比；罗马数字不比。
fn is_monotonic(entries: &[TocEntry]) -> Result<bool> {
    let mut last: HashMap<&str, Vec<u32>> = HashMap::new();
    let (mut labeled, mut descents) = (0, 0);
    for entry in entries {
        let label = entry.page_label.as_str();
        if arabic_page().match_(label)?.is_none() {
            continue;
        }
        labeled += 1;
        let prefix = &label[..label.bytes().take_while(u8::is_ascii_uppercase).count()];
        let numbers = numbers(label);
        if last.get(prefix).is_some_and(|last| numbers < *last) {
            descents += 1;
        }
        last.insert(prefix, numbers);
    }
    Ok(descents <= labeled / PAGE_DESCENTS_PER)
}

fn numbers(label: &str) -> Vec<u32> {
    let mut out = Vec::new();
    let mut open = false;
    for digit in label.chars().map(py::digit) {
        match (digit, out.last_mut()) {
            (Some(digit), Some(last)) if open => *last = *last * 10 + u32::from(digit),
            (Some(digit), _) => out.push(u32::from(digit)),
            (None, _) => {}
        }
        open = digit.is_some();
    }
    out
}

/// 紧跟标题的数字算不算页码：页码大多排成一列时不算，排不成一列时算。
fn use_weak_pages(parsed: &[ParsedLine]) -> bool {
    let pages: Vec<&Page> = parsed.iter().filter_map(|line| line.page.as_ref()).collect();
    if pages.iter().all(|page| page.strength == Strength::Strong) {
        return false;
    }
    let aligned = |edge: fn(&Span) -> f64| {
        let near = |a: &Page| pages.iter().filter(|b| (edge(&b.span) - edge(&a.span)).abs() <= 3.0).count();
        pages.iter().map(|page| near(page)).max().unwrap_or(0)
    };
    let best = aligned(|span| span.x0).max(aligned(|span| span.x1));
    (best as f64) < pages.len() as f64 * PAGE_COLUMN_SHARE
}

/// 还没碰到页码的一行标题。
struct Pending {
    number: Option<Number>,
    words: Vec<Span>,
    x0: f64,
    line: usize,
}

/// 正在攒的这一条到头了。
fn flush(pending: &mut Vec<Pending>, page: Option<(&Page, usize)>, entries: &mut Vec<TocEntry>) -> Result<()> {
    let pending = std::mem::take(pending);
    let title_spans: Vec<Span> = pending.iter().flat_map(|line| line.words.iter().cloned()).collect();
    let Some(bbox) = boxes(&title_spans) else { return Ok(()) };
    let mut entry = TocEntry {
        title: clean(&joined(&title_spans))?,
        bbox,
        font_size: middle(title_spans.iter().map(|span| span.size)),
        line_count: pending.len(),
        line_boxes: pending.iter().filter_map(|line| boxes(&line.words)).collect(),
        ..TocEntry::default()
    };
    if let Some(number) = pending.iter().find_map(|line| line.number.as_ref()) {
        entry.number = number.text.clone();
        entry.number_x0 = Some(number.span.x0);
        entry.number_box = Some(rounded_box(&number.span).to_vec());
    }
    for (index, line) in pending.iter().enumerate() {
        if let Some(number) = &line.number {
            entry.fragments.push((line.line, Role::Number, number.span.clone()));
        }
        if line.words.is_empty() {
            continue;
        }
        let mut words = line.words.clone();
        if entry.title_lines.is_empty() && entry.label.is_empty() {
            let title_follows = pending[index + 1..].iter().any(|line| !line.words.is_empty());
            let (label, rest) = split_label(&words, title_follows)?;
            words = rest;
            if let Some(label) = label {
                entry.label = label.text;
                entry.label_box = Some(rounded_box(&label.span));
                entry.fragments.push((line.line, Role::Label, label.span));
            }
        }
        if !words.is_empty() {
            entry.title_lines.push(TitleLine::new(&words)?);
            entry.fragments.extend(words.into_iter().map(|span| (line.line, Role::Title, span)));
        }
    }
    if let Some((page, line)) = page {
        entry.page_label = page.label.clone();
        entry.page_box = Some(page.span.bbox().to_vec());
        entry.page_font_size = Some(page.span.size);
        entry.fragments.push((line, Role::Page, page.span.clone()));
    }
    entry.title_only = clean(&entry.title_lines.iter().map(|line| line.text.as_str()).collect::<Vec<_>>().join(" "))?;
    entries.push(entry);
    Ok(())
}

pub fn rounded_box(span: &Span) -> Bbox {
    rounded(&span.bbox(), 2)
}

fn group(parsed: &[ParsedLine], use_weak: bool) -> Result<TocPageSplit> {
    let mut result = TocPageSplit::default();
    let mut pending: Vec<Pending> = Vec::new();
    let mut page_column = Vec::new();
    for (index, line) in parsed.iter().enumerate() {
        if let Some(header) = &line.header {
            result.header_lines.push(header.clone());
            continue;
        }
        let mut words = &line.words;
        let mut page = line.page.as_ref();
        if !use_weak && page.is_some_and(|page| page.strength == Strength::Weak) {
            (words, page) = (&line.words_with_page, None);
        }
        let page = page.map(|page| (page, index));
        if words.is_empty() && line.number.is_none() {
            // 只有页码的一行：上面折行的标题到头了。
            if let (Some((found, _)), false) = (page, pending.is_empty()) {
                page_column.push(found.span.x0);
                flush(&mut pending, page, &mut result.entries)?;
            }
            continue;
        }
        let x0 = line.number.as_ref().map(|number| &number.span).or(line.words.first()).or(words.first());
        let x0 = x0.map_or(0.0, |span| span.x0);
        // 往左缩出去的行另起一条；带章号的条目，折行常从章号列甚至更左写起，还算折行。
        let numbered = pending.iter().any(|line| line.number.is_some());
        let outdented = !numbered && pending.first().is_some_and(|first| first.x0 - x0 > OUTDENT);
        if line.number.is_some() || line.starts_label || outdented || line.new_column {
            flush(&mut pending, None, &mut result.entries)?;
        }
        pending.push(Pending { number: line.number.clone(), words: words.clone(), x0, line: index });
        if let Some((found, _)) = page {
            page_column.push(found.span.x0);
        }
        if page.is_some() || line.has_leader {
            // 有点线没页码，这一条也到头了。
            flush(&mut pending, page, &mut result.entries)?;
        }
    }
    flush(&mut pending, None, &mut result.entries)?;
    result.page_column_x0 = lowest(page_column);
    Ok(result)
}

/// 两栏挤在一个视觉行里时栏线的 x；不是双栏是 `None`。
pub fn column_cut(spans: &[Span], region: &Bbox) -> Result<Option<f64>> {
    let mut cuts = Vec::new();
    for line in visual_lines(spans.to_vec()) {
        let words = merge_words(&line.spans);
        for (index, pair) in words.windows(2).enumerate() {
            if pair[1].x0 - pair[0].x1 >= COLUMN_GAP && ends_with_page(&words, index)? {
                cuts.push((pair[0].x1 + pair[1].x0) / 2.0);
                break;
            }
        }
    }
    let cut = middle(cuts.iter().copied());
    if cuts.iter().filter(|other| (**other - cut).abs() <= COLUMN_CUT_TOLERANCE).count() < COLUMN_CUT_LINES {
        return Ok(None);
    }
    let (x0, width) = (region[0], region[2] - region[0]);
    Ok((x0 + width * 0.3 <= cut && cut <= x0 + width * 0.7).then_some(cut))
}

/// 读过的一块目录。
pub struct ParsedBlock {
    pub lines: Vec<Line>,
    pub parsed: Vec<ParsedLine>,
    pub result: TocPageSplit,
}

/// 没有字是 `None`。
pub fn parse_block(spans: Vec<Span>, region: &Bbox, page_height: f64) -> Result<Option<ParsedBlock>> {
    if spans.is_empty() {
        return Ok(None);
    }
    let columns = match column_cut(&spans, region)? {
        None => vec![(spans, region[0], region[2])],
        Some(cut) => {
            let (left, right) = spans.into_iter().partition(|span| span.center()[0] < cut);
            vec![(left, region[0], cut), (right, cut, region[2])]
        }
    };
    let (mut lines, mut parsed) = (Vec::new(), Vec::new());
    for (column, (spans, left, right)) in columns.into_iter().enumerate() {
        let page_column_from = left + (right - left) * PAGE_COLUMN_FRACTION;
        for (index, line) in visual_lines(spans).into_iter().enumerate() {
            let mut read = parse_line(&line, page_column_from, page_height)?;
            read.new_column = column > 0 && index == 0 && !parsed.is_empty();
            lines.push(line);
            parsed.push(read);
        }
    }
    let use_weak = use_weak_pages(&parsed);
    let mut result = group(&parsed, use_weak)?;
    if use_weak && !result.reject_reason()?.is_empty() {
        result = group(&parsed, false)?;
    }
    Ok(Some(ParsedBlock { lines, parsed, result }))
}

/// 「1」「A」「IV」一级，「1.2」「4-2」「A-3」二级，往下按分隔符数。
fn number_level(number: &str) -> i64 {
    number.trim_end_matches('.').chars().filter(|char| matches!(char, '.' | '-' | '–')).count() as i64 + 1
}

/// 按起点定级别。有章号的按章号里的分隔符数。没有章号的看从哪一列写起：
///
/// - 在最左的章号列上或更左：一级（结论、附录、索引常和章号同列）；
/// - 和更深一级的章号同一列：就是那一级；
/// - 和某一级的标题同一列：一级章的标题列上是它的小节（低一级），二级以下的标题列上是同级；下一级有带编号的条目时也低一级；
/// - 都对不上：往右缩进的低一级、再缩进的再低一级。
///
/// 这一页都没有章号时，从左到右一列一级。
pub fn assign_levels(entries: &mut [TocEntry]) {
    for entry in entries.iter_mut().filter(|entry| !entry.number.is_empty()) {
        entry.level = number_level(&entry.number);
    }
    // 每一级：级别、章号列、标题列。
    let mut levels: Vec<(i64, f64, f64)> = Vec::new();
    for entry in entries.iter() {
        let Some(number_x0) = entry.number_x0 else { continue };
        match levels.iter_mut().find(|(level, ..)| *level == entry.level) {
            Some((_, number, title)) => {
                (*number, *title) = (number.min(number_x0), title.min(entry.bbox[0]));
            }
            None => levels.push((entry.level, number_x0, entry.bbox[0])),
        }
    }
    let number_column = lowest(levels.iter().map(|(_, number, _)| *number));
    let title_column = lowest(levels.iter().map(|(.., title)| *title));
    let (Some(number_column), Some(title_column)) = (number_column, title_column) else {
        let mut columns: Vec<f64> = Vec::new();
        for x0 in sort_by_floats(entries.iter().map(|entry| entry.bbox[0]).collect(), |x0| [*x0]) {
            if columns.last().is_none_or(|last| x0 - last > 8.0) {
                columns.push(x0);
            }
        }
        for entry in entries {
            let column = columns.iter().rposition(|column| entry.bbox[0] >= column - 0.01);
            entry.level = 1 + column.unwrap_or(0) as i64;
        }
        return;
    };
    for entry in entries.iter_mut().filter(|entry| entry.number.is_empty()) {
        let x0 = entry.bbox[0];
        let near = |column: f64| (x0 - column).abs() <= 4.0;
        let same_number = levels.iter().filter(|(_, number, _)| near(*number)).map(|(level, ..)| *level).min();
        let same_title = levels.iter().filter(|(.., title)| near(*title)).map(|(level, ..)| *level).max();
        entry.level = if x0 <= number_column + 4.0 {
            1
        } else if let Some(level) = same_number {
            level
        } else if let Some(level) = same_title {
            let has_next = levels.iter().any(|(other, ..)| *other == level + 1);
            level + i64::from(level == 1 || has_next)
        } else {
            2 + i64::from(x0 - title_column > 8.0)
        };
    }
}
