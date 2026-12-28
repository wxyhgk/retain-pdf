//! 读 MinerU 的原始块：往下找行、片段，拼文字。
use super::geometry::valid_bbox;
use crate::py::{prefix, squeeze, str, strip, Py, Result};
use retainpdf_json::{object, Value};
use retainpdf_regex::regex;

/// `pdf_info`，不是列表就当没有页。
pub(super) fn layout_pages(payload: &Value) -> Result<&[Value]> {
    Ok(payload.field("pdf_info")?.as_array().unwrap_or_default())
}

/// 子块。只要 dict。
pub(super) fn child_blocks(block: &Value) -> impl Iterator<Item = &Value> {
    dicts(&block["blocks"])
}

pub(super) fn direct_lines(block: &Value) -> impl Iterator<Item = &Value> {
    dicts(&block["lines"])
}

fn dicts(value: &Value) -> impl Iterator<Item = &Value> {
    value.as_array().unwrap_or_default().iter().filter(|item| item.as_object().is_some())
}

/// 自己的行，加上所有子块的行。
pub(super) fn descendant_lines(block: &Value) -> Vec<&Value> {
    let mut out: Vec<&Value> = direct_lines(block).collect();
    out.extend(child_blocks(block).flat_map(descendant_lines));
    out
}

/// 片段，超链接里的摊平。
pub(super) fn spans(raw_spans: &Value) -> Vec<&Value> {
    let mut out = Vec::new();
    for span in dicts(raw_spans) {
        let is_link = span["type"].as_str().is_some_and(|kind| strip(kind).to_lowercase() == "hyperlink");
        if is_link && span["children"].as_array().is_some() {
            out.extend(spans(&span["children"]));
        } else {
            out.push(span);
        }
    }
    out
}

pub(super) fn keeps_lines(raw_type: &str) -> bool {
    matches!(raw_type, "code" | "code_body" | "algorithm")
}

/// 老版 MinerU 把 `\theta` 写坏成一个控制符：看前后文，像角度的还原，其他换成空格。
fn repair_math_control_chars(text: &str, next_text: &str) -> Result<String> {
    let is_control = |char: char| matches!(char, '\0'..='\x08' | '\x0b' | '\x0c' | '\x0e'..='\x1f');
    if !text.contains(is_control) {
        return Ok(text.into());
    }
    let mut out = String::with_capacity(text.len());
    for (at, char) in text.char_indices() {
        if !is_control(char) {
            out.push(char);
            continue;
        }
        let start = text[..at].char_indices().rev().take(48).last().map_or(at, |(start, _)| start);
        let before = text[start..at].to_lowercase();
        let after = format!("{} {}", prefix(&text[at + 1..], 48), prefix(next_text, 48)).to_lowercase();
        let is_angle = regex!(
            r"(fixing|rotation angle|torsion angle|dihedral angle|angle|angles|function of)\s*$"
        )
        .search(&before)?
        .is_some()
            || regex!(r"^\s*(as a dihedral angle|of the methyl group|varying|represents|=|and|or|\))")
                .search(&after)?
                .is_some();
        out.push_str(if is_angle { "\\theta" } else { " " });
    }
    Ok(out)
}

/// 整理好的一行；没有文字就是 `None`。
fn read_line(line: &Value, keep_lines: bool) -> Result<Option<Value>> {
    let raw_spans = spans(&line["spans"]);
    let mut out = Vec::new();
    for (index, span) in raw_spans.iter().enumerate() {
        let content = span.field("content")?;
        let content = if content.is_null() { "".into() } else { str(content) };
        if strip(&content).is_empty() {
            continue;
        }
        let next = raw_spans.get(index + 1).map(|next| next.text("content")).transpose()?.unwrap_or_default();
        let raw_type = span.text("type")?;
        let raw_type = strip(if raw_type.is_empty() { "text" } else { &raw_type }).to_lowercase();
        let text = repair_math_control_chars(&content, &next)?;
        let mut record = object! {
            "type" => match raw_type.as_str() {
                "inline_equation" => "inline_formula",
                "interline_equation" | "equation" => "formula",
                _ => "text",
            },
            "raw_type" => raw_type,
            "text" => if keep_lines { strip(&text).to_owned() } else { squeeze(&text) },
            "bbox" => raw_bbox(span),
            "score" => span["score"].clone(),
        };
        if valid_bbox(&span["bbox"])?.is_some() {
            record.set("bbox_precision", "provider_layout")?;
        }
        out.push(record);
    }
    if out.is_empty() {
        return Ok(None);
    }
    let mut record = object! { "bbox" => raw_bbox(line), "spans" => out };
    if valid_bbox(&line["bbox"])?.is_some() {
        record.set("bbox_precision", "provider_layout")?;
    }
    Ok(Some(record))
}

/// `x.get("bbox", [])`
pub(super) fn raw_bbox(value: &Value) -> Value {
    value.get("bbox").cloned().unwrap_or_else(|| Value::Array(Vec::new()))
}

pub(super) fn read_lines(block: &Value, with_children: bool, keep_lines: bool) -> Result<Vec<Value>> {
    let lines = if with_children { descendant_lines(block) } else { direct_lines(block).collect() };
    lines.into_iter().filter_map(|line| read_line(line, keep_lines).transpose()).collect()
}

/// 整理好的行里所有片段。
pub(super) fn line_spans(lines: &[Value]) -> impl Iterator<Item = &Value> {
    lines.iter().flat_map(|line| line["spans"].as_array().unwrap_or_default())
}

pub(super) fn join_texts(lines: &[Value], keep_lines: bool) -> String {
    let texts: Vec<&str> =
        line_spans(lines).filter_map(|span| span["text"].as_str()).filter(|text| !text.is_empty()).collect();
    strip(&texts.join(if keep_lines { "\n" } else { " " })).to_owned()
}
