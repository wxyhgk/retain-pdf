//! 文字层的片段、看起来的一行，和按字切开。
use super::super::pdf::Pdf;
use super::super::support::{self, max, middle, min, Bbox};
use super::super::unicode::{nfc, nfkc};
use crate::py::{self, Result};
use retainpdf_json::Value;
use retainpdf_regex::regex;
use std::cell::OnceCell;
use std::ops::Range;

/// 中心差这么多以内的片段算一行。
const LINE_Y_TOLERANCE: f64 = 3.0;
/// 上下标：字号不到这一块中位数的这么多、最多 3 个字。
pub const SCRIPT_SIZE_RATIO: f64 = 0.8;

#[derive(Clone, Debug)]
pub struct Span {
    pub text: String,
    pub x0: f64,
    pub y0: f64,
    pub x1: f64,
    pub y1: f64,
    pub size: f64,
    /// 每个字和它的左、右边，和 `text` 一一对应；不知道就空着。
    pub chars: Vec<(char, f64, f64)>,
    pub baseline: f64,
    pub font: String,
    pub flags: i64,
}

impl Span {
    pub fn bbox(&self) -> Bbox {
        [self.x0, self.y0, self.x1, self.y1]
    }

    pub fn center(&self) -> [f64; 2] {
        [(self.x0 + self.x1) / 2.0, (self.y0 + self.y1) / 2.0]
    }

    /// `text` 里这几个字节对应的一段；没有逐字位置时按字数估。全是空白就没有。
    pub fn slice(&self, range: Range<usize>) -> Option<Self> {
        let text = &self.text[range.clone()];
        if py::strip(text).is_empty() {
            return None;
        }
        let start = support::width(&self.text[..range.start]);
        let end = start + support::width(text);
        let mut out = Self { text: text.to_owned(), chars: Vec::new(), font: self.font.clone(), ..*self };
        if self.chars.is_empty() {
            let (width, count) = (self.x1 - self.x0, support::width(&self.text) as f64);
            out.x0 = self.x0 + width * start as f64 / count;
            out.x1 = self.x0 + width * end as f64 / count;
        } else {
            out.chars = self.chars[start..end].to_vec();
            let visible = || out.chars.iter().filter(|(char, ..)| !py::is_space(*char));
            out.x0 = support::lowest(visible().map(|(_, x0, _)| *x0)).unwrap_or(self.x0);
            out.x1 = support::highest(visible().map(|(.., x1)| *x1)).unwrap_or(self.x1);
        }
        Some(out)
    }

    /// 同上，按第几个字。
    pub fn slice_chars(&self, range: Range<usize>) -> Option<Self> {
        let at = |index: usize| self.text.char_indices().nth(index).map_or(self.text.len(), |(at, _)| at);
        self.slice(at(range.start)..at(range.end))
    }
}

/// 几段字用空格连起来。
pub fn joined(spans: &[Span]) -> String {
    spans.iter().map(|span| span.text.as_str()).collect::<Vec<_>>().join(" ")
}

pub fn boxes(spans: &[Span]) -> Option<Bbox> {
    support::union(spans.iter().map(Span::bbox))
}

/// 看起来在一行上的片段，从左到右。
#[derive(Clone, Debug)]
pub struct Line {
    pub spans: Vec<Span>,
}

impl Line {
    pub fn y(&self) -> f64 {
        self.spans.iter().fold(0.0, |sum, span| sum + span.center()[1]) / self.spans.len() as f64
    }
}

/// 一页文字层里不是空白的片段。
pub struct PageText {
    pub size: [f64; 2],
    spans: Vec<Span>,
}

impl PageText {
    pub fn read(pdf: &dyn Pdf, page: usize) -> Result<Self> {
        let blocks = pdf.text(page, None)?;
        let spans = blocks.into_iter().flat_map(|block| block.lines).flat_map(|line| line.spans).filter_map(|span| {
            let text = span.text();
            let [x0, y0, x1, y1] = span.bbox;
            (!py::strip(&text).is_empty()).then(|| Span {
                text,
                x0,
                y0,
                x1,
                y1,
                size: span.size,
                chars: span.chars.iter().map(|char| (char.c, char.bbox[0], char.bbox[2])).collect(),
                baseline: span.origin[1],
                font: span.font,
                flags: span.flags,
            })
        });
        Ok(Self { size: pdf.page_size(page)?, spans: spans.collect() })
    }

    /// 有没有片段落在这个没验过的框里（空的当四个 0）：没有的话，框里写的不是数也不算错，和 Python 一样用到哪个才看哪个。
    pub fn touches(&self, region: &Value) -> Result<bool> {
        if !py::truthy(region) {
            return Ok(!self.within(&[0.0; 4]).is_empty());
        }
        let [x0, y0, x1, y1] = support::unpack(region)?;
        for [x, y] in self.spans.iter().map(Span::center) {
            if support::comparable(&x0)? - 2.0 <= x
                && x <= support::comparable(&x1)? + 2.0
                && support::comparable(&y0)? - 2.0 <= y
                && y <= support::comparable(&y1)? + 2.0
            {
                return Ok(true);
            }
        }
        Ok(false)
    }

    /// 中心落在框里（外放 2 点）的片段。
    pub fn within(&self, region: &Bbox) -> Vec<Span> {
        self.spans.iter().filter(|span| contains(region, span.center(), 2.0)).cloned().collect()
    }
}

/// 一页的文字层，第一次要用时才读。
pub struct LazyText<'a> {
    pdf: &'a dyn Pdf,
    page: usize,
    text: OnceCell<PageText>,
}

impl<'a> LazyText<'a> {
    pub fn new(pdf: &'a dyn Pdf, page: usize) -> Self {
        Self { pdf, page, text: OnceCell::new() }
    }

    pub fn get(&self) -> Result<&PageText> {
        if let Some(text) = self.text.get() {
            return Ok(text);
        }
        let text = PageText::read(self.pdf, self.page)?;
        Ok(self.text.get_or_init(|| text))
    }
}

pub fn contains(bbox: &Bbox, [x, y]: [f64; 2], pad: f64) -> bool {
    bbox[0] - pad <= x && x <= bbox[2] + pad && bbox[1] - pad <= y && y <= bbox[3] + pad
}

pub fn visual_lines(spans: Vec<Span>) -> Vec<Line> {
    let median = middle(spans.iter().map(|span| span.size));
    let is_script = |span: &Span| {
        median > 0.0 && span.size < median * SCRIPT_SIZE_RATIO && support::width(py::strip(&span.text)) <= 3
    };
    let (scripts, plain): (Vec<_>, Vec<_>) = spans.into_iter().partition(is_script);
    let mut lines: Vec<Line> = Vec::new();
    for span in support::sort_by_floats(plain, |span| [span.center()[1], span.x0]) {
        match lines.last_mut() {
            Some(line) if (line.y() - span.center()[1]).abs() <= LINE_Y_TOLERANCE => line.spans.push(span),
            _ => lines.push(Line { spans: vec![span] }),
        }
    }
    // 上下标挂到最近的那一行上；离哪行都远的自成一行。
    for span in scripts {
        let distance = |line: &Line| (line.y() - span.center()[1]).abs();
        let nearest = (0..lines.len()).reduce(|best, at| if distance(&lines[at]) < distance(&lines[best]) { at } else { best });
        match nearest {
            Some(at) if distance(&lines[at]) <= median => lines[at].spans.push(span),
            _ => lines.push(Line { spans: vec![span] }),
        }
    }
    let mut lines = support::sort_by_floats(lines, |line| [line.y()]);
    for line in &mut lines {
        line.spans = support::sort_by_floats(std::mem::take(&mut line.spans), |span| [span.x0]);
    }
    lines
}

/// 紧挨着的片段（连字 `ﬁ` 单独成段之类）拼成一段，隔开的还是几段。
pub fn merge_words(spans: &[Span]) -> Vec<Span> {
    let mut merged: Vec<Span> = Vec::new();
    for span in spans {
        let Some(last) = merged.last_mut().filter(|last| span.x0 - last.x1 <= 2.0) else {
            merged.push(span.clone());
            continue;
        };
        last.text.push_str(&span.text);
        if last.chars.is_empty() || span.chars.is_empty() {
            last.chars.clear();
        } else {
            last.chars.extend_from_slice(&span.chars);
        }
        last.x1 = span.x1;
        last.y0 = min(last.y0, span.y0);
        last.y1 = max(last.y1, span.y1);
        last.size = max(last.size, span.size);
    }
    merged
}

/// 文字层把重音写成「¨」加字母的合回一个字，全角换半角，空白收成一个空格。
pub fn clean(text: &str) -> Result<String> {
    const ACCENTS: [(&str, char, &str); 6] = [
        ("¨", '\u{308}', "aeiouyAEIOUY"),
        ("´", '\u{301}', "aeiouycnszAEIOUYCNSZ"),
        ("ˆ", '\u{302}', "aeiouAEIOU"),
        ("˜", '\u{303}', "anoANO"),
        ("ˇ", '\u{30c}', "cszrnegCSZRNEG"),
        ("˚", '\u{30a}', "auAU"),
    ];
    let accented = regex!(r"([¨´ˆ˜ˇ˚])\s?([A-Za-z])").sub_with(text, 0, |found| {
        let (accent, letter) = (found.group(1).unwrap_or(""), found.group(2).unwrap_or(""));
        match ACCENTS.iter().find(|(own, _, letters)| *own == accent && letters.contains(letter)) {
            Some((_, mark, _)) => format!("{letter}{mark}"),
            None => found.as_str().to_owned(),
        }
    })?;
    Ok(py::squeeze(&nfkc(&nfc(&accented))))
}
