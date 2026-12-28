//! OCR 只给了块、没给行的文字块：按文字和块框估出行，把行内公式拆成单独的片段。
//!
//! 常量按 PDF 的点算，所以要在坐标缩放到 PDF 以后用。行内公式认 `$...$`、`$$...$$`，没有就按样子猜（`formula_tokens`）。
use super::formula_tokens::{protect_inline_formulas, protected_token};
use super::normalize::{build_line_records, build_text_segments, segment};
use super::support::{max, min, width, Bbox};
use crate::py::{self, Error, Result};
use retainpdf_json::{array, object, Value};
use retainpdf_regex::{regex, Flags};

const CHAR_WIDTH_PT: f64 = 5.2;
const MIN_LINE_PITCH_PT: f64 = 11.0;
const LINE_PITCH_PT: f64 = 12.0;
/// 块高到这么多个最小行距才估行数：正好两行的正文段落高 22～24pt，再大就会被当成一行。
const TWO_LINE_MIN_PITCHES: f64 = 1.8;
const HEIGHT_SLACK: f64 = 1.08;

// ── 片段 ────────────────────────────────────────────────────────────────────

/// 一段文字拆成文字、行内公式交替的片段。
pub fn build_segments(text: &str, raw_label: &str) -> Result<Vec<Value>> {
    if matches!(py::strip(raw_label).to_lowercase().as_str(), "display_formula" | "formula") {
        return Ok(build_text_segments(text, raw_label, "formula"));
    }
    let dollars = regex!(
        r"(?<!\\)(?:\$\$(?P<display>.+?)(?<!\\)\$\$|\$(?!\$)(?P<inline>[^$\n]+?)(?<!\\)\$(?!\$))",
        Flags::DOTALL
    );
    let mut parts = Parts { text, raw_label, last: 0, out: Vec::new() };
    let mut found_any = false;
    for found in dollars.finditer(text) {
        let found = found?;
        found_any = true;
        parts.formula(found.span(), found.name("display").or(found.name("inline")).unwrap_or(""));
    }
    if found_any {
        let segments = parts.finish();
        if !segments.is_empty() {
            return Ok(segments);
        }
    }
    let (protected, tokens) = protect_inline_formulas(text)?;
    let whole = || build_text_segments(text, raw_label, "text");
    if tokens.is_empty() {
        return Ok(whole());
    }
    let mut parts = Parts { text: &protected, raw_label, last: 0, out: Vec::new() };
    for found in protected_token().finditer(&protected) {
        let found = found?;
        let formula = tokens.iter().find(|token| token.placeholder == found.as_str()).map_or("", |token| &token.formula);
        parts.formula(found.span(), formula);
    }
    let segments = parts.finish();
    Ok(if segments.is_empty() { whole() } else { segments })
}

struct Parts<'a> {
    text: &'a str,
    raw_label: &'a str,
    last: usize,
    out: Vec<Value>,
}

impl Parts<'_> {
    fn push(&mut self, text: &str, kind: &str) {
        let text = py::strip(text);
        if !text.is_empty() {
            self.out.push(segment(text, self.raw_label, kind));
        }
    }

    /// 公式占了 `span` 这一段，它前面剩下的是文字。
    fn formula(&mut self, span: std::ops::Range<usize>, formula: &str) {
        self.push(&self.text[self.last..span.start], "text");
        self.push(formula, "inline_formula");
        self.last = span.end;
    }

    fn finish(mut self) -> Vec<Value> {
        self.push(&self.text[self.last..], "text");
        self.out
    }
}

// ── 估行 ────────────────────────────────────────────────────────────────────

/// 正好四项就给出四个数。
fn corners(bbox: &Value) -> Result<Option<Bbox>> {
    if py::len(bbox)? != 4 {
        return Ok(None);
    }
    if bbox.as_object().is_some() {
        return Err(Error { kind: "KeyError", message: "2".into() });
    }
    let items = py::items(bbox)?;
    // Python 先看宽、再看高，坏在哪个数上就报哪个。
    let mut out = [0.0; 4];
    for at in [2, 0, 3, 1] {
        out[at] = py::float(&items[at])?;
    }
    Ok(Some(out))
}

fn compact_len(text: &str) -> usize {
    text.chars().filter(|char| !py::is_space(*char)).count()
}

/// `int(x)`；太大的数 Python 照样能算，这里封顶（只会用来取较小的那个）。
fn whole(value: f64) -> Result<usize> {
    py::int(&Value::Float(value)).map(|_| value as usize)
}

fn chars_per_line(width: f64) -> Result<usize> {
    Ok(whole(width / CHAR_WIDTH_PT)?.max(12))
}

/// 估几行；不该拆的是 0。
fn line_count(bbox: Option<&Bbox>, text: &str) -> Result<usize> {
    let Some([x0, y0, x1, y1]) = bbox else { return Ok(0) };
    let (width, height) = (max(0.0, x1 - x0), max(0.0, y1 - y0));
    let length = compact_len(text);
    if width <= 0.0 || height <= 0.0 || length < 72 || height < MIN_LINE_PITCH_PT * TWO_LINE_MIN_PITCHES {
        return Ok(0);
    }
    let per_line = chars_per_line(width)?;
    if height < MIN_LINE_PITCH_PT * 2.2 && length <= per_line {
        // 只有两行左右高、文字又一行放得下：多半是字号大的单行（标题之类），不拆。
        return Ok(0);
    }
    let by_width = length.div_ceil(per_line).max(2);
    let most = whole(height / MIN_LINE_PITCH_PT)?.max(2);
    let by_height = whole((height / LINE_PITCH_PT).round_ties_even())?.max(2);
    Ok(most.min(by_width.max(by_height)))
}

/// 文字切成差不多一样长的几行，只在词之间断。
fn split_evenly(text: &str, lines: usize, per_line: usize) -> Result<Vec<String>> {
    let target = compact_len(text).div_ceil(lines.max(1)).max(10);
    let threshold = per_line.min(target.max(whole(per_line as f64 * 0.58)?));
    let words: Vec<&str> = py::words(text).collect();
    let mut out: Vec<String> = Vec::new();
    let (mut current, mut length) = (String::new(), 0);
    let mut lines_left = lines.max(1);
    for (index, word) in words.iter().enumerate() {
        let words_left = words.len() - index - 1;
        if !current.is_empty() && length >= threshold && lines_left > 1 && words_left + 1 >= lines_left {
            out.push(std::mem::take(&mut current));
            length = 0;
            lines_left -= 1;
        }
        if !current.is_empty() {
            current.push(' ');
            length += 1;
        }
        current.push_str(word);
        length += width(word);
    }
    if !current.is_empty() {
        out.push(current);
    }
    Ok(out)
}

fn is_bodylike(block_type: &str, sub_type: &str) -> bool {
    block_type == "text" && matches!(py::strip(sub_type).to_lowercase().as_str(), "body" | "heading")
}

/// 正文块比文字需要的高很多时，把下边收上来。不用收的原样返回。
pub fn tighten_text_bbox(bbox: &Value, text: &str, block_type: &str, sub_type: &str) -> Result<Value> {
    let same = || py::items(bbox).map(|items| Value::Array(items.into_owned()));
    if !is_bodylike(block_type, sub_type) {
        return same();
    }
    let Some(own @ [x0, y0, x1, y1]) = corners(bbox)? else { return same() };
    let lines = line_count(Some(&own), text)?;
    if lines <= 1 {
        return same();
    }
    let wanted = max(LINE_PITCH_PT * 2.0, lines as f64 * LINE_PITCH_PT * HEIGHT_SLACK);
    let height = min(max(0.0, y1 - y0), wanted);
    Ok(array![x0, y0, x1, py::round(min(y1, y0 + height), 3)])
}

/// 把块平分成几行，一段文字一行。
fn stack(bbox: &Bbox, chunks: &[impl AsRef<str>], precision: &str, raw_label: &str) -> Result<Vec<Value>> {
    let [x0, y0, x1, y1] = *bbox;
    let count = chunks.len();
    // 不设最小行高：打转的块能有几百行字，每行至少 1 就会排出块外，校验让整本书失败。
    let pitch = (y1 - y0) / count as f64;
    let line = |(index, chunk): (usize, &_)| {
        let chunk: &str = AsRef::<str>::as_ref(chunk);
        let top = y0 + pitch * index as f64;
        let bottom = if index + 1 == count { y1 } else { y0 + pitch * (index + 1) as f64 };
        Ok(object! {
            "bbox" => array![x0, py::round(top, 3), x1, py::round(bottom, 3)],
            "bbox_precision" => precision,
            "spans" => build_segments(chunk, raw_label)?,
        })
    };
    chunks.iter().enumerate().map(line).collect()
}

/// 块的行：文字自己带换行的照着分，正文按块高估，都不成就整块一行。
pub fn build_lines(
    bbox: &Value, segments: &[Value], text: &str, raw_label: &str, block_type: &str, sub_type: &str,
) -> Result<Vec<Value>> {
    let explicit: Vec<&str> = py::filled_lines(text).collect();
    if explicit.len() > 1 {
        if let Some(bbox) = corners(bbox)? {
            return stack(&bbox, &explicit, "synthetic_newline", raw_label);
        }
    }
    if is_bodylike(block_type, sub_type) {
        let bbox = corners(&tighten_text_bbox(bbox, text, block_type, sub_type)?)?;
        let lines = line_count(bbox.as_ref(), text)?;
        if let (Some(bbox), 2..) = (&bbox, lines) {
            let chunks = split_evenly(text, lines, chars_per_line(bbox[2] - bbox[0])?)?;
            if chunks.len() > 1 {
                return stack(bbox, &chunks, "synthetic_wrap", raw_label);
            }
        }
    }
    build_line_records(bbox, segments)
}
