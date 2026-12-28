//! 带文字层的页不送识别：字从 PDF 里读，块在本机切，拼成 GLM-OCR 一页的样子，后面照旧。
//!
//! 只收拿得准的页：单栏、横排、西文，只有正文、标题、列表和等宽字体的代码。
//! 有图、表、公式、扫描、读不出的字，一律返回 `None`，照旧送识别。
use crate::Job;
use retainpdf_json::{object, Value};
use retainpdf_regex::regex;
use retainpdf_pdf::{Document, Line, PdfFont, Ref, Shape, ShapeKind, Span};
use std::collections::HashMap;
use std::ops::Range;
use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::{Mutex, PoisonError};

type Rect = [f64; 4];

const SOFT_HYPHEN: char = '\u{ad}';
/// 几个字母连成一个字的，拆回来。
const LIGATURES: [(char, &str); 7] = [('ﬀ', "ff"), ('ﬁ', "fi"), ('ﬂ', "fl"), ('ﬃ', "ffi"), ('ﬄ', "ffl"), ('ﬅ', "st"), ('ﬆ', "st")];

/// 页边这么高的一条里找页眉、页脚。
const MARGIN: f64 = 0.1;
/// 这么多页在同一位置都有一行和正文隔开的字，就是页眉、页脚。
const RUNNING_PAGES: usize = 3;
/// 图占一页这么多就送识别；再小的是图标、商标。
const PICTURE: f64 = 0.01;
/// 一页这么多笔就当有图。
const MANY_STROKES: usize = 40;
/// 坐标按这个倍数放大成像素，和识别服务的差不多大。
const SCALE: f64 = 3.0;
/// 一本书至少这么多页拿得准才用：零星几页省不了多少，数学教材这类漏掉公式的风险却大。
const WORTH: f64 = 0.5;
/// 一片连不用识别的在内，最多是每片页数的这么多倍。
const PACKED: usize = 10;

/// 同一条基线上的字。
#[derive(Debug, Clone)]
struct Row {
    bbox: Rect,
    baseline: f64,
    text: String,
    size: f64,
    mono: bool,
    bold: bool,
    /// 行中间有很宽的空，像表格的几列。
    gap: Option<f64>,
}

pub struct Digital {
    pages: Vec<Option<Vec<Row>>>,
    sizes: Vec<(f64, f64)>,
}

fn name_has(font: &PdfFont, names: &[&str]) -> bool {
    let name = font.name.to_lowercase();
    names.iter().any(|part| name.contains(part))
}

fn is_mono(font: &PdfFont) -> bool {
    font.flags & 1 != 0 || name_has(font, &["mono", "courier", "consol", "cmtt", "menlo", "typewriter"])
}

/// 只看名字：有的 PDF 给常规体也标着「强制加粗」。
fn is_bold(font: &PdfFont) -> bool {
    name_has(font, &["bold", "black", "heavy", "semibold", "demi"])
}

fn is_math_font(font: &PdfFont) -> bool {
    name_has(font, &["cmmi", "cmsy", "cmex", "msam", "msbm", "math", "mtextra", "mt extra", "euclid"])
}

/// 数学符号、希腊字母，或者 PDF 没说是什么字。
fn needs_eyes(c: char) -> bool {
    matches!(c, '\u{fffd}' | '\u{e000}'..='\u{f8ff}' | '\u{0370}'..='\u{03ff}' | '\u{2200}'..='\u{22ff}' | '\u{2070}'..='\u{209f}' | '\u{2100}'..='\u{2121}' | '\u{2123}'..='\u{214f}' | '±' | '×' | '÷')
        || (c.is_control() && !matches!(c, '\t' | '\n' | '\r'))
}

fn is_bullet(text: &str) -> bool {
    let text = text.trim();
    let mut chars = text.chars();
    let mark = chars.next().is_some_and(|c| "•◦▪■●○–—-*".contains(c)) && chars.next().is_none();
    let number = text.trim_end_matches(['.', ')']);
    mark || (number.len() < text.len() && (number.len() <= 3 && !number.is_empty() && number.chars().all(|c| c.is_ascii_digit()) || number.len() == 1 && number.chars().all(|c| c.is_ascii_alphabetic())))
}

/// 开头是圆点或编号。圆点后面不一定有空格。
fn starts_item(text: &str) -> bool {
    let text = text.trim();
    if text.starts_with(['•', '◦', '▪', '■', '●', '○']) && text.chars().nth(1).is_some() {
        return true;
    }
    text.split_whitespace().next().is_some_and(is_bullet) && text.split_whitespace().nth(1).is_some()
}

/// 一行里挨着画的一段。
#[derive(Clone)]
struct Part {
    base: f64,
    bbox: Rect,
    text: String,
    size: f64,
    mono: bool,
    bold: bool,
}

/// 脚注号照识别服务的写法；别的上标、下标当公式，不收。
fn superscript(text: &str) -> Option<String> {
    let text = text.trim();
    let is_mark = !text.is_empty() && text.len() <= 7 && text.chars().all(|c| c.is_ascii_digit() || matches!(c, '*' | ',' | '†' | '‡' | '®'));
    is_mark.then(|| format!(" $ ^{{{text}}} $ "))
}

/// 一行里多数字的大小。
fn main_size(line: &Line) -> f64 {
    let mut counts: Vec<(f64, usize)> = Vec::new();
    for span in &line.spans {
        let count = span.chars.iter().filter(|ch| !ch.c.is_whitespace()).count();
        match counts.iter_mut().find(|(size, _)| (*size - span.size).abs() < 0.1) {
            Some(own) => own.1 += count,
            None => counts.push((span.size, count)),
        }
    }
    counts.into_iter().max_by_key(|(_, count)| *count).map_or(0.0, |(size, _)| size)
}

fn part(line: &Line) -> Option<Part> {
    let size = main_size(line);
    let is_main = |span: &&Span| (span.size - size).abs() < 0.1;
    let base = line.spans.iter().filter(is_main).flat_map(|span| &span.chars).find(|ch| !ch.c.is_whitespace())?.origin.1;
    let mut text = String::new();
    let (mut letters, mut mono, mut bold) = (0, 0, 0);
    for span in &line.spans {
        let visible = || span.chars.iter().filter(|ch| !ch.c.is_whitespace());
        let Some(first) = visible().next() else {
            text.push_str(if text.ends_with(' ') { "" } else { " " });
            continue;
        };
        if is_math_font(&span.font) || visible().any(|ch| ch.invisible || needs_eyes(ch.c)) {
            return None;
        }
        let content: String = span.chars.iter().map(|ch| if ch.c == '\u{a0}' { ' ' } else { ch.c }).collect();
        let shift = first.origin.1 - base;
        if span.size < size * 0.8 && shift.abs() > size * 0.1 && visible().any(|ch| ch.c.is_alphanumeric()) {
            text.push_str(&superscript(&content).filter(|_| shift < 0.0)?);
            continue;
        }
        let count = visible().count();
        letters += count;
        mono += if is_mono(&span.font) { count } else { 0 };
        bold += if is_bold(&span.font) { count } else { 0 };
        text.push_str(&content);
    }
    Some(Part { base, bbox: line.bbox, text, size, mono: mono * 2 > letters, bold: bold * 10 > letters * 9 })
}

/// 单独画的上标并到它旁边那一行。
fn settle_superscripts(parts: &mut [Part]) -> Option<()> {
    for at in 0..parts.len() {
        let own = &parts[at];
        let near = parts.iter().find(|other| {
            let (touch, inside) = (own.size * 0.6, (own.bbox[1] + own.bbox[3]) / 2.0);
            own.size < other.size * 0.8
                && other.bbox[1] - touch < inside && inside < other.bbox[3]
                && (own.base - other.base).abs() > other.size * 0.1
                && own.bbox[0] < other.bbox[2] + touch && own.bbox[2] > other.bbox[0] - touch
        });
        if let Some((base, size)) = near.map(|other| (other.base, other.size)) {
            let text = superscript(&own.text).filter(|_| own.base < base)?;
            parts[at] = Part { base, size, text, ..own.clone() };
        }
    }
    Some(())
}

/// 同一条基线上的几段拼成一行。
fn row(same: &[Part]) -> Row {
    let size = same.iter().map(|part| part.size).fold(0.0, f64::max);
    let mut row = Row {
        bbox: same[0].bbox, baseline: same[0].base, text: String::new(), size,
        mono: same.iter().all(|part| part.mono), bold: same.iter().all(|part| part.bold), gap: None,
    };
    for (nth, part) in same.iter().enumerate() {
        let (own, space) = (&part.bbox, part.bbox[0] - row.bbox[2]);
        if nth > 0 && space > size * 1.8 && !is_bullet(&row.text) {
            row.gap = Some(own[0]);
        }
        if nth > 0 && space > size * 0.15 && !row.text.ends_with(' ') {
            // 代码里的空白照宽度补，等宽字体一个字约 0.6 倍字号
            let count = if row.mono { (space / (size * 0.6)).round().max(1.0) as usize } else { 1 };
            row.text.push_str(&" ".repeat(count));
        }
        row.text.push_str(&part.text);
        row.bbox = [row.bbox[0].min(own[0]), row.bbox[1].min(own[1]), row.bbox[2].max(own[2]), row.bbox[3].max(own[3])];
    }
    for (joined, letters) in LIGATURES {
        if row.text.contains(joined) {
            row.text = row.text.replace(joined, letters);
        }
    }
    // 有的字体自带小号的脚注号，位置、字号都和正文一样，只能看它紧跟在句末
    if !row.mono {
        let marked = regex!(r#"([a-z]{4}[.,;:!?][”’"')]?)(\d{1,3})(?=\s|$)"#).sub(r"\1 $ ^{\2} $", &row.text);
        row.text = marked.unwrap_or(row.text);
    }
    // 软连字符：行末的说明这个词没完，行中的不显示
    let is_broken = row.text.trim_end().ends_with(SOFT_HYPHEN);
    row.text = row.text.replace(SOFT_HYPHEN, "");
    if is_broken {
        row.text = format!("{}{SOFT_HYPHEN}", row.text.trim_end());
    }
    row
}

/// 读一页；拿不准就 `None`。
fn read(document: &Document, page: Ref) -> Option<Vec<Row>> {
    let text = document.text_page(page).ok()?;
    let mut parts: Vec<Part> = Vec::new();
    for line in text.blocks.iter().flat_map(|block| &block.lines) {
        if line.spans.iter().flat_map(|span| &span.chars).all(|ch| ch.c.is_whitespace()) {
            continue;
        }
        if line.vertical || line.direction.0 < 0.99 {
            return None;
        }
        parts.push(part(line)?);
    }
    settle_superscripts(&mut parts)?;
    parts.sort_by(|a, b| a.base.total_cmp(&b.base).then(a.bbox[0].total_cmp(&b.bbox[0])));
    let mut rows: Vec<Row> = Vec::new();
    let mut rest = &parts[..];
    while let Some(first) = rest.first() {
        let count = rest.iter().take_while(|part| part.base - first.base < part.size * 0.3).count().max(1);
        let mut same = rest[..count].to_vec();
        same.sort_by(|a, b| a.bbox[0].total_cmp(&b.bbox[0]));
        rows.push(row(&same));
        rest = &rest[count..];
    }
    let letters: Vec<char> = rows.iter().flat_map(|row| row.text.chars()).filter(|c| c.is_alphabetic()).collect();
    let latin = letters.iter().filter(|c| c.is_ascii()).count();
    let vowels = letters.iter().filter(|c| "aeiouAEIOU".contains(**c)).count();
    // 空页、非西文、字和码对不上的页
    if letters.len() < 20 || latin * 100 < letters.len() * 97 || !(20..=55).contains(&(vowels * 100 / latin.max(1))) {
        return None;
    }
    let (width, height) = document.page_size(page);
    has_no_pictures(&document.shapes(page).ok()?, &rows, width, height).then_some(rows)
}

/// 没有图、没有画出来的表格。
fn has_no_pictures(shapes: &[Shape], rows: &[Row], width: f64, height: f64) -> bool {
    let (mut strokes, mut rules, mut walls) = (0, Vec::new(), Vec::new());
    for shape in shapes {
        let [x0, y0, x1, y1] = shape.bbox;
        let (wide, high) = (x1.min(width) - x0.max(0.0), y1.min(height) - y0.max(0.0));
        if wide <= 0.0 && high <= 0.0 {
            continue;
        }
        let in_margin = y1 < height * MARGIN || y0 > height * (1.0 - MARGIN);
        match shape.kind {
            ShapeKind::Fill | ShapeKind::Stroke => {
                // 整页的底色
                if wide > width * 0.95 && high > height * 0.95 || in_margin {
                    continue;
                }
                strokes += 1;
                if high <= 3.0 {
                    // 画在字底下的短线是下划线、链接
                    let under_text = rows.iter().any(|row| y0 > row.bbox[1] && y0 < row.bbox[3] + 2.0 && x0 > row.bbox[0] - 2.0 && x1 < row.bbox[2] + 2.0);
                    if wide > 20.0 && !under_text {
                        rules.push([(y0 + y1) / 2.0, x0, x1]);
                    }
                } else if wide <= 3.0 {
                    walls.push([(x0 + x1) / 2.0, y0, y1]);
                } else if wide > 20.0 && high > 12.0 {
                    // 框里全是代码的是代码的底色，别的像图、像表
                    let mut inside = rows.iter().filter(|row| row.baseline > y0 && row.baseline < y1 && row.bbox[0] >= x0 - 2.0 && row.bbox[2] <= x1 + 2.0).peekable();
                    if inside.peek().is_none() || inside.any(|row| !row.mono) {
                        return false;
                    }
                }
            }
            ShapeKind::Text => {}
            _ if in_margin => {}
            _ if wide.max(0.0) * high.max(0.0) > width * height * PICTURE => return false,
            _ => {}
        }
    }
    strokes < MANY_STROKES && !has_grid(joined(rules), joined(walls))
}

/// 一条横线或竖线：[在哪, 从哪, 到哪]。
type Rule = [f64; 3];

/// 一段段接着画的线连成一条。
fn joined(mut rules: Vec<Rule>) -> Vec<Rule> {
    rules.sort_by(|a, b| a[0].total_cmp(&b[0]).then(a[1].total_cmp(&b[1])));
    let mut out: Vec<Rule> = Vec::new();
    for rule in rules {
        match out.iter_mut().rev().find(|own| (own[0] - rule[0]).abs() < 1.0 && rule[1] < own[2] + 2.0 && own[1] < rule[2] + 2.0) {
            Some(own) => (own[1], own[2]) = (own[1].min(rule[1]), own[2].max(rule[2])),
            None => out.push(rule),
        }
    }
    out
}

/// 线画出了格子：有线从框的中间隔开，或者三条以上不挨着竖线的横线。只有外框的是提示框，不是表格。
fn has_grid(rules: Vec<Rule>, walls: Vec<Rule>) -> bool {
    let touches = |line: &Rule, at: f64| line[1] - 2.0 < at && at < line[2] + 2.0;
    let splits = |line: &Rule, others: &[Rule]| {
        others.iter().any(|other| touches(line, other[0]) && other[1] + 5.0 < line[0] && line[0] < other[2] - 5.0)
    };
    let open = rules.iter().filter(|rule| !walls.iter().any(|wall| touches(rule, wall[0]) && touches(wall, rule[0]))).count();
    open >= 3 || rules.iter().any(|rule| splits(rule, &walls)) || walls.iter().any(|wall| splits(wall, &rules))
}

/// 页边上的一行：在哪、写的什么（不看数字，页码会变）、是不是最靠外的。
struct Margin {
    at: usize,
    place: i64,
    text: String,
    outermost: bool,
}

/// 页边上和正文隔开的行。
fn margin_rows(rows: &[Row], height: f64) -> Vec<Margin> {
    let is_apart = |at: usize, other: Option<&Row>| other.is_none_or(|other| (other.baseline - rows[at].baseline).abs() > rows[at].size.max(other.size) * 1.8);
    let mut head: Vec<usize> = (0..rows.len()).take_while(|at| rows[*at].bbox[3] < height * MARGIN).collect();
    while head.last().is_some_and(|at| !is_apart(*at, rows.get(at + 1))) {
        head.pop();
    }
    let mut foot: Vec<usize> = (0..rows.len()).rev().take_while(|at| rows[*at].bbox[1] > height * (1.0 - MARGIN)).collect();
    while foot.last().is_some_and(|at| !is_apart(*at, at.checked_sub(1).and_then(|at| rows.get(at)))) {
        foot.pop();
    }
    let row = |(nth, at): (usize, usize)| Margin {
        at,
        place: rows[at].baseline.round() as i64,
        text: rows[at].text.chars().filter(|c| !c.is_ascii_digit() && !c.is_whitespace()).collect(),
        outermost: nth == 0,
    };
    head.into_iter().enumerate().map(row).chain(foot.into_iter().enumerate().map(row)).collect()
}

/// 参考文献要按「文献」标出来才不会被翻，这里分不出，整页送识别。
fn has_references(rows: &[Row]) -> bool {
    let has_year = |text: &str| text.split(|c: char| !c.is_ascii_digit()).any(|part| part.len() == 4 && (part.starts_with("19") || part.starts_with("20")));
    let is_title = |text: &str| matches!(text.trim().to_lowercase().trim_start_matches(|c: char| c.is_ascii_digit() || c == '.' || c == ' '), "references" | "bibliography" | "literature cited" | "works cited");
    rows.iter().any(|row| is_title(&row.text)) || rows.iter().filter(|row| !row.mono && row.text.contains(',') && has_year(&row.text)).count() >= 4
}

/// 连着两行在同一处断开，像没画线的表格；几栏的字也是这样。
fn has_columns(rows: &[Row]) -> bool {
    let near = |a: f64, b: f64| (a - b).abs() < 6.0;
    rows.windows(2).any(|pair| matches!((pair[0].gap, pair[1].gap), (Some(a), Some(b)) if near(a, b)) && !(pair[0].mono && pair[1].mono))
        || rows.iter().filter(|row| row.gap.is_some() && !row.mono).count() >= 3
}

struct Block {
    label: &'static str,
    rows: Vec<Row>,
}

/// 这一行接在这一块后面，还是另起一块。
fn continues(block: &[Row], row: &Row) -> bool {
    let (first, last) = (&block[0], &block[block.len() - 1]);
    let step = row.baseline - last.baseline;
    if row.mono != last.mono || (row.size - last.size).abs() > 0.6 || row.bold != last.bold {
        return false;
    }
    if row.mono {
        return step < row.size * 2.2;
    }
    let is_tight = match block {
        [.., before, _] => step < (last.baseline - before.baseline) * 1.15,
        _ => step < row.size * 1.6,
    };
    if !is_tight || starts_item(&row.text) {
        return false;
    }
    let left = if block.len() == 1 { row.bbox[0] } else { block[1].bbox[0] };
    // 第二行可以比第一行靠左（首行缩进），也可以靠右（圆点后面对齐）；往后要对齐
    let second_fits = block.len() > 1 || row.bbox[0] <= first.bbox[0] + 3.0 || starts_item(&first.text);
    second_fits && (row.bbox[0] - left).abs() < 3.0
}

fn join(rows: &[Row]) -> String {
    let mut out = String::new();
    for row in rows {
        let text = row.text.trim();
        let before = out.chars().rev().nth(1);
        if out.ends_with(SOFT_HYPHEN) {
            out.pop();
        } else if out.ends_with('-') && before.is_some_and(char::is_alphabetic) && text.starts_with(|c: char| c.is_ascii_lowercase()) {
            out.pop();
        } else if !out.is_empty() {
            out.push(' ');
        }
        out.push_str(text);
    }
    out.replace(SOFT_HYPHEN, "")
}

fn code(rows: &[Row]) -> String {
    let left = rows.iter().map(|row| row.bbox[0]).fold(f64::INFINITY, f64::min);
    let line = |row: &Row| format!("{}{}", " ".repeat(((row.bbox[0] - left) / (row.size * 0.6)).round().max(0.0) as usize), row.text.trim());
    rows.iter().map(line).collect::<Vec<_>>().join("\n")
}

fn blocks(rows: &[Row]) -> Vec<Block> {
    let mut blocks: Vec<Block> = Vec::new();
    for row in rows {
        match blocks.last_mut() {
            Some(block) if continues(&block.rows, row) => block.rows.push(row.clone()),
            _ => blocks.push(Block { label: "text", rows: vec![row.clone()] }),
        }
    }
    let mut sizes: Vec<f64> = rows.iter().flat_map(|row| std::iter::repeat_n(row.size, row.text.len())).collect();
    sizes.sort_by(f64::total_cmp);
    let body = sizes.get(sizes.len() / 2).copied().unwrap_or_default();
    for block in &mut blocks {
        let (first, count) = (&block.rows[0], block.rows.len());
        let length: usize = block.rows.iter().map(|row| row.text.len()).sum();
        block.label = if first.mono {
            "algorithm"
        } else if count <= 3 && length < 200 && (first.size > body + 0.6 || first.bold) && !block.rows[count - 1].text.trim_end().ends_with(['.', ',', ';']) {
            "paragraph_title"
        } else {
            "text"
        };
    }
    blocks
}

impl Digital {
    /// `RETAIN_OCR_TEXT_LAYER=0` 关掉，每页都送识别。
    pub(crate) fn of(job: &Job, document: &Document) -> Self {
        if crate::env("RETAIN_OCR_TEXT_LAYER").trim() == "0" {
            return Self { pages: Vec::new(), sizes: Vec::new() };
        }
        let digital = Self::read(document);
        if digital.count() > 0 {
            job.log.say(&format!("text-layer: {} of {} pages read from the PDF itself, not sent to OCR", digital.count(), digital.pages.len()));
        }
        digital
    }

    pub fn has(&self, page: usize) -> bool {
        self.pages.get(page).is_some_and(Option::is_some)
    }

    /// 切片：每片最多 `size` 页要识别，连同夹在中间不用识别的。
    pub(crate) fn pack(&self, total: usize, size: usize) -> Vec<Range<usize>> {
        let (mut ranges, mut start, mut hard) = (Vec::new(), 0, 0);
        for page in 0..total {
            let is_hard = !self.has(page);
            if (is_hard && hard == size) || page - start >= size.max(1) * PACKED {
                ranges.push(start..page);
                (start, hard) = (page, 0);
            }
            hard += usize::from(is_hard);
        }
        if start < total {
            ranges.push(start..total);
        }
        ranges
    }

    /// 扫一遍全书的文字层；页眉、页脚要看过别的页才认得出来。
    pub fn read(document: &Document) -> Self {
        let ids = document.page_ids().unwrap_or_default();
        let slots: Vec<Mutex<Option<Vec<Row>>>> = ids.iter().map(|_| Mutex::default()).collect();
        let next = AtomicUsize::new(0);
        std::thread::scope(|scope| {
            for _ in 0..std::thread::available_parallelism().map_or(4, usize::from) {
                scope.spawn(|| {
                    while let Some((slot, id)) = Some(next.fetch_add(1, Ordering::Relaxed)).and_then(|at| slots.get(at).zip(ids.get(at))) {
                        let rows = read(document, *id);
                        *slot.lock().unwrap_or_else(PoisonError::into_inner) = rows;
                    }
                });
            }
        });
        let mut pages: Vec<_> = slots.into_iter().map(|slot| slot.into_inner().unwrap_or_default()).collect();
        let sizes: Vec<_> = ids.iter().map(|id| document.page_size(*id)).collect();
        let margins: Vec<Vec<Margin>> = pages.iter().zip(&sizes).map(|(rows, size)| margin_rows(rows.as_deref().unwrap_or_default(), size.1)).collect();
        let (mut places, mut texts) = (HashMap::new(), HashMap::new());
        for row in margins.iter().flatten() {
            *texts.entry((row.place, row.text.as_str())).or_insert(0) += 1;
            *places.entry(row.place).or_insert(0) += usize::from(row.outermost);
        }
        // 页眉常写着这一节的名字，每页不一样：最靠外、很多页都在这个位置的也算
        let often = (pages.iter().flatten().count() / 5).max(RUNNING_PAGES);
        let is_running = |row: &&Margin| texts[&(row.place, row.text.as_str())] >= RUNNING_PAGES || (row.outermost && places[&row.place] >= often);
        for (page, margin) in pages.iter_mut().zip(&margins) {
            if let Some(rows) = page {
                let running: Vec<usize> = margin.iter().filter(is_running).map(|row| row.at).collect();
                let mut at = 0..;
                rows.retain(|_| !at.next().is_some_and(|at| running.contains(&at)));
            }
            if page.as_ref().is_some_and(|rows| rows.is_empty() || has_columns(rows) || has_references(rows)) {
                *page = None;
            }
        }
        if (pages.iter().flatten().count() as f64) < pages.len() as f64 * WORTH {
            pages.iter_mut().for_each(|page| *page = None);
        }
        Self { pages, sizes }
    }

    pub fn count(&self) -> usize {
        self.pages.iter().flatten().count()
    }

    /// 第 `page` 页：版面、页面大小、Markdown，和识别服务给的一个样。
    pub fn page(&self, page: usize) -> Option<(Value, Value, String)> {
        let rows = self.pages.get(page)?.as_ref()?;
        let (width, height) = self.sizes[page];
        let pixel = |value: f64| (value * SCALE).round() as i64;
        let (mut layout, mut markdown) = (Vec::new(), Vec::new());
        for (index, block) in blocks(rows).iter().enumerate() {
            let side = |at: usize, pick: fn(f64, f64) -> f64| block.rows.iter().map(|row| row.bbox[at]).reduce(pick).unwrap_or_default();
            let bbox = [side(0, f64::min), side(1, f64::min), side(2, f64::max), side(3, f64::max)].map(pixel);
            let content = match block.label {
                "algorithm" => code(&block.rows),
                "paragraph_title" => format!("## {}", join(&block.rows)),
                _ => join(&block.rows),
            };
            markdown.push(content.clone());
            layout.push(object! {
                "index" => index as i64, "label" => "text", "native_label" => block.label, "content" => content,
                "bbox_2d" => bbox.into_iter().collect::<Value>(), "width" => pixel(width), "height" => pixel(height),
            });
        }
        Some((layout.into(), object! { "width" => pixel(width), "height" => pixel(height) }, markdown.join("\n\n")))
    }

    /// 第 `page` 页，Paddle 的写法：`layoutParsingResults` 里的一页，和页面大小。
    pub(crate) fn paddle_page(&self, page: usize) -> Option<(Value, Value)> {
        let (layout, meta, markdown) = self.page(page)?;
        let block = |(at, block): (usize, &Value)| {
            let content = block["content"].as_str().unwrap_or_default();
            object! {
                "block_label" => block["native_label"].clone(), "block_bbox" => block["bbox_2d"].clone(),
                "block_content" => content.strip_prefix("## ").unwrap_or(content),
                "block_id" => at as i64, "block_order" => at as i64 + 1,
            }
        };
        let blocks: Value = layout.as_array().unwrap_or_default().iter().enumerate().map(block).collect();
        let page = object! {
            "prunedResult" => object! { "width" => meta["width"].clone(), "height" => meta["height"].clone(), "parsing_res_list" => blocks },
            "markdown" => object! { "text" => markdown, "images" => object! {} },
        };
        Some((page, meta))
    }
}

#[cfg(test)]
mod tests {
    use super::starts_item;

    #[test]
    fn a_bullet_starts_an_item_with_or_without_a_space() {
        assert!(["• one", "◦0, 1, or Z", "1. one", "a) one", "- one"].iter().all(|text| starts_item(text)));
        assert!(["•", "one", "-edt is a switch", "1.5 volts"].iter().all(|text| !starts_item(text)));
    }
}
