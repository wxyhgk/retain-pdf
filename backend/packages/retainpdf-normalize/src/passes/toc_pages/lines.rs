//! 一行目录怎么读：章号、标签、标题、点线、页码、页眉。
use super::super::support::{self, highest, max, middle, min, rounded, Bbox};
use super::super::unicode::is_alpha;
use super::spans::{boxes, clean, joined, merge_words, Line, Span};
use crate::py::{self, Result};
use retainpdf_json::{object, Value};
use retainpdf_regex::{regex, Regex};

/// 章号是字母、罗马数字时，和标题至少隔这么远。
const NUMBER_GAP: f64 = 4.0;
/// 页眉在页面上面这一截里。
const HEADER_BAND: f64 = 0.1;
const HEADER_WORDS: [&str; 7] =
    ["contents", "table of contents", "brief contents", "目录", "目次", "目 录", "содержание"];

macro_rules! arabic_page {
    () => {
        r"(?:[A-Z]{1,2}-?)?\d{1,4}[a-z]?(?:[.\-–]\d{1,4}){0,2}"
    };
}
macro_rules! roman_page {
    () => {
        concat!(
            r"(?:(?=[ivxlcdm])m{0,3}(?:cm|cd|d?c{0,3})(?:xc|xl|l?x{0,3})(?:ix|iv|v?i{0,3})",
            r"|(?=[IVXLCDM])M{0,3}(?:CM|CD|D?C{0,3})(?:XC|XL|L?X{0,3})(?:IX|IV|V?I{0,3}))"
        )
    };
}
/// 点线：两个以上的点，中间可以有空格；省略号一个就算。
macro_rules! leader_run {
    () => {
        r"(?:(?:\s*[.·•…‥⋯∙_・･]){2,}|\s*[…‥⋯]+)"
    };
}

/// 「12」「12a」「S2」「A-3」「1-7」「57.1」，或罗马数字。
pub fn page_token() -> &'static Regex {
    regex!(concat!("^(?:", arabic_page!(), "|", roman_page!(), ")$"))
}

pub fn arabic_page() -> &'static Regex {
    regex!(concat!("^", arabic_page!(), "$"))
}

/// 片段末尾的「标题 + 点线或空格 + 页码」。
fn trailing_page() -> &'static Regex {
    regex!(concat!(
        "^(?P<head>.*?)(?P<sep>",
        leader_run!(),
        r"\s*|\s+)(?P<page>",
        arabic_page!(),
        "|",
        roman_page!(),
        r")\s*$"
    ))
}

/// 标题末尾的点线，夹着零星的短横也算。
fn trailing_leader() -> &'static Regex {
    regex!(r"(?:(?:\s*[.·•…‥⋯∙_・･\-–—]){2,}|\s*[…‥⋯]+)\s*$")
}

fn is_leader(text: &str) -> Result<bool> {
    Ok(regex!(concat!("^", leader_run!(), r"\s*$")).match_(text)?.is_some())
}

/// 页码有多靠得住。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Strength {
    /// 在右边一列，或者前面有点线。
    Strong,
    /// 紧跟在标题后面，只隔空格。
    Weak,
}

#[derive(Clone, Debug)]
pub struct Page {
    pub label: String,
    pub span: Span,
    pub strength: Strength,
}

#[derive(Clone, Debug)]
pub struct Number {
    pub text: String,
    pub span: Span,
}

#[derive(Clone, Debug, Default)]
pub struct ParsedLine {
    /// 标题的片段，章号、页码、点线已经去掉。
    pub words: Vec<Span>,
    pub number: Option<Number>,
    pub page: Option<Page>,
    /// 不认靠不太住的页码时，标题用这一份。
    pub words_with_page: Vec<Span>,
    pub has_leader: bool,
    /// 「附录」「第几章」这类词开头。
    pub starts_label: bool,
    /// 双栏时右栏的第一行。
    pub new_column: bool,
    /// 页眉的字；是页眉时别的都空着。
    pub header: Option<String>,
}

fn is_header(line: &Line, page_height: f64) -> Result<bool> {
    if page_height <= 0.0 || line.y() > page_height * HEADER_BAND {
        return Ok(false);
    }
    let mut rest = Vec::new();
    for span in merge_words(&line.spans) {
        let word = clean(&span.text)?;
        if page_token().match_(&word)?.is_none() {
            rest.push(word);
        }
    }
    Ok(!rest.is_empty() && HEADER_WORDS.contains(&rest.join(" ").to_lowercase().as_str()))
}

/// 点线从哪个字开始：标题自带的句号（「Summary. . . .」：紧贴着字、后面隔着空格）留在标题里。
fn leaders_from(text: &str, start: usize) -> usize {
    let mut after = text[start..].chars();
    let own = after.next() == Some('.')
        && text[..start]
            .chars()
            .next_back()
            .is_some_and(|before| is_alpha(before) || before.is_numeric() || ")]\"'’”".contains(before))
        && after.next().is_some_and(py::is_space);
    start + usize::from(own)
}

/// 去掉标题后面的点线。
fn strip_leaders(mut words: Vec<Span>) -> Result<(Vec<Span>, bool)> {
    let mut found = false;
    while let Some(last) = words.last() {
        if !is_leader(&last.text)? {
            break;
        }
        words.pop();
        found = true;
    }
    if let Some(last) = words.last() {
        if let Some(run) = trailing_leader().search(&last.text)? {
            if is_leader(&run.as_str().replace(['-', '–', '—'], ""))? {
                let head = last.slice(0..leaders_from(&last.text, run.start()));
                words.pop();
                words.extend(head);
                found = true;
            }
        }
    }
    Ok((words, found))
}

/// 从一行末尾取页码，给出剩下的标题片段。
fn take_page(mut words: Vec<Span>, page_column_from: f64) -> Result<(Vec<Span>, Option<Page>)> {
    let Some(last) = words.last().cloned() else { return Ok((words, None)) };
    let in_column = |span: &Span| span.x0 >= page_column_from;
    let whole = clean(&last.text)?;
    if page_token().match_(&whole)?.is_some() {
        if words.len() == 1 {
            // 折行标题的页码单独落到下一行：只认右边一列的。
            let page = in_column(&last).then_some(Page { label: whole, span: last, strength: Strength::Strong });
            return Ok(if page.is_some() { (Vec::new(), page) } else { (words, None) });
        }
        let (rest, leader) = strip_leaders(words[..words.len() - 1].to_vec())?;
        let strength = if in_column(&last) || leader {
            Strength::Strong
        } else if arabic_page().match_(&whole)?.is_some() {
            Strength::Weak
        } else {
            return Ok((words, None));
        };
        return Ok((rest, Some(Page { label: whole, span: last, strength })));
    }
    let Some(found) = trailing_page().match_(&last.text)? else { return Ok((words, None)) };
    let (separator, label) = (found.group(2).unwrap_or(""), found.group(3).unwrap_or(""));
    let (separator_at, label_at) = (found.group_span(2).unwrap_or(0..0), found.group_span(3).unwrap_or(0..0));
    let leader = is_leader(separator)?;
    let head = if leader { leaders_from(&last.text, separator_at.start) } else { separator_at.start };
    if !leader && (regex!(r"^\d{1,4}$").match_(label)?.is_none() || py::strip(&last.text[..head]).is_empty()) {
        return Ok((words, None));
    }
    let Some(span) = last.slice(label_at) else { return Ok((words, None)) };
    words.pop();
    words.extend(last.slice(0..head));
    let (rest, more) = strip_leaders(words)?;
    let strength = if leader || more || in_column(&span) { Strength::Strong } else { Strength::Weak };
    Ok((rest, Some(Page { label: label.to_owned(), span, strength })))
}

/// 切出行首的章号：「1」「1.2」「4-2」「A-3」「A.」「IV.」。
fn take_number(mut words: Vec<Span>) -> Result<(Vec<Span>, Option<Number>)> {
    if let [first, second, ..] = &words[..] {
        let text = clean(&first.text)?;
        let token = regex!(r"^(?:\d{1,3}(?:[.\-–]\d{1,3})*\.?|[A-Z](?:[.\-–]\d{1,3})*\.?|[IVXL]{1,6}\.?)$");
        let starts_with_digit = text.chars().next().is_some_and(is_digit);
        if token.match_(&text)?.is_some() && (second.x0 - first.x1 >= NUMBER_GAP || starts_with_digit) {
            let span = words.remove(0);
            return Ok((words, Some(Number { text, span })));
        }
    }
    if let Some(first) = words.first() {
        // 章号和标题写在同一个片段里。
        let joined = regex!(r"^(\s*)(\d{1,3}(?:[.\-–]\d{1,3})*\.?|[A-Z][.\-–]\d{1,3}(?:[.\-–]\d{1,3})*\.?)\s+(\S.*)$");
        if let Some(found) = joined.match_(&first.text)? {
            let number = found.group_span(2).and_then(|at| first.slice(at));
            let title = found.group_span(3).and_then(|at| first.slice(at.start..first.text.len()));
            if let (Some(span), Some(title)) = (number, title) {
                let text = clean(found.group(2).unwrap_or(""))?;
                words[0] = title;
                return Ok((words, Some(Number { text, span })));
            }
        }
    }
    Ok((words, None))
}

/// `char.isdigit()`：`²`、`①` 也算。
fn is_digit(char: char) -> bool {
    py::is_digits(char.encode_utf8(&mut [0; 4]))
}

pub fn parse_line(line: &Line, page_column_from: f64, page_height: f64) -> Result<ParsedLine> {
    if is_header(line, page_height)? {
        return Ok(ParsedLine { header: Some(clean(&joined(&line.spans))?), ..ParsedLine::default() });
    }
    let words = merge_words(&line.spans);
    let (rest, page) = take_page(words.clone(), page_column_from)?;
    let (rest, has_leader) = strip_leaders(rest)?;
    let (rest, number) = take_number(rest)?;
    let weak = page.as_ref().is_some_and(|page| page.strength == Strength::Weak);
    let words_with_page = if weak { take_number(strip_leaders(words)?.0)?.0 } else { rest.clone() };
    let first = rest.first().map(|span| clean(&span.text)).transpose()?.unwrap_or_default();
    let label = regex!(
        r"(?i)^(?:appendix|appendices|annex|annexure|attachment|supplement|chapter|part|приложение|глава|раздел|часть|附录|附錄|付録)\b"
    );
    let starts_label =
        first.chars().next().is_some_and(|char| !char.is_lowercase()) && label.match_(&first)?.is_some();
    Ok(ParsedLine { words: rest, number, page, words_with_page, has_leader, starts_label, ..ParsedLine::default() })
}

/// 切出标题第一行开头的标签（「Chapter 1」「Annexure I」）；标签和编号可以在一个片段里，也可以是两个片段。
/// 后面没有标题字的不切：「Appendix A」自己就是标题；标题在下面几行（`title_follows`）时整行是标签。
pub fn split_label(words: &[Span], title_follows: bool) -> Result<(Option<Number>, Vec<Span>)> {
    let prefix = regex!(concat!(
        r"^\s*((?i:appendix|annex|annexure|attachment|supplement|chapter|part|приложение|глава|раздел|часть)",
        r"\s*(?:\d{1,3}(?:[.\-–]\d{1,3})*|(?i:(?=[ivxlc])c{0,3}(?:xc|xl|l?x{0,3})(?:ix|iv|v?i{0,3}))|[A-Z])[.:]?)(?=\s|$)"
    ));
    for count in 1..=words.len().min(2) {
        let text = joined(&words[..count]);
        let Some(found) = prefix.match_(&text)? else { continue };
        let end = found.group_span(1).unwrap_or(0..0).end;
        let (first, rest) = (&words[0], &words[count..]);
        let (span, tail) = if count == 1 {
            (first.slice(0..end), first.slice(end..first.text.len()))
        } else {
            // 标签在第二段里到哪个字。
            let second = &words[1];
            let Some(cut) = end.checked_sub(first.text.len() + 1).filter(|cut| *cut > 0) else { continue };
            let Some(number) = second.slice(0..cut) else { continue };
            let label = Span {
                text: py::strip(&text[..end]).to_owned(),
                x1: number.x1,
                y0: min(first.y0, number.y0),
                y1: max(first.y1, number.y1),
                chars: Vec::new(),
                ..first.clone()
            };
            (Some(label), second.slice(cut..second.text.len()))
        };
        let rest: Vec<Span> = tail.into_iter().chain(rest.iter().cloned()).collect();
        let has_title = title_follows || rest.iter().any(|span| !py::strip(&span.text).is_empty());
        if let (Some(span), true) = (span, has_title) {
            return Ok((Some(Number { text: clean(found.group(1).unwrap_or(""))?, span }), rest));
        }
    }
    Ok((None, words.to_vec()))
}

/// 一行标题只框标题的字：原位替换按这个框擦字、按基线写译文。
#[derive(Clone, Debug)]
pub struct TitleLine {
    pub bbox: Bbox,
    pub baseline: f64,
    pub size: f64,
    pub text: String,
}

impl TitleLine {
    pub fn new(spans: &[Span]) -> Result<Self> {
        let bbox = boxes(spans).unwrap_or_default();
        let baseline = highest(spans.iter().map(|span| span.baseline)).filter(|y| *y != 0.0).unwrap_or(bbox[3]);
        Ok(Self {
            bbox: rounded(&bbox, 2),
            baseline: py::round(baseline, 2),
            size: py::round(middle(spans.iter().map(|span| span.size)), 2),
            text: clean(&joined(spans))?,
        })
    }

    pub fn to_value(&self) -> Value {
        object! {
            "bbox" => support::value(&self.bbox),
            "baseline" => self.baseline,
            "size" => self.size,
            "text" => self.text.as_str(),
        }
    }
}

/// 这一段在「点线 + 页码」处结束：段尾是点线加页码，或者自己是页码、前一段是点线。
pub fn ends_with_page(words: &[Span], index: usize) -> Result<bool> {
    if let Some(found) = trailing_page().match_(&words[index].text)? {
        if is_leader(found.group(2).unwrap_or(""))? {
            return Ok(true);
        }
    }
    if index == 0 || page_token().match_(&clean(&words[index].text)?)?.is_none() {
        return Ok(false);
    }
    let before = &words[index - 1].text;
    Ok(is_leader(before)? || trailing_leader().search(before)?.is_some())
}
