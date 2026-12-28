//! 目录条目交给引擎之前的调整：原文两行（页码在第二行）、译文一行放得下的，排版框只留页码那一行。
//!
//! 不改的话译文落在第一行、页码在第二行，对不齐。盖原文的框照旧是整条，不看这里。只认归一化时按文字层
//! 拆出来的条目（`toc_entry`）。

use std::collections::HashMap;

use retainpdf_json::Value;
use retainpdf_py::{float_or_zero, str_or_empty};

const ROLE: &str = "toc_entry";
/// 全角字一个字号宽，别的按这么多。
const NARROW: f64 = 0.55;
/// 留点余量。
const SLACK: f64 = 0.95;
/// 引擎排中文目录一般比原文小一圈。
const SIZE_SCALE: f64 = 0.8;

/// 目录条目的译文，按（页、块号）找。
#[derive(Default)]
pub struct Entries(HashMap<(i64, u64), String>);

impl Entries {
    /// `item` 是译文文件里的一块；不是目录条目、没有译文的不要。
    pub fn add(&mut self, page: i64, item: &Value) {
        let text = str_or_empty(&item["translated_text"]);
        if str_or_empty(&item["structure_role"]) != ROLE || text.trim().is_empty() {
            return;
        }
        if let Some(number) = block_number(&str_or_empty(&item["item_id"])) {
            self.0.insert((page, number), text.trim().to_string());
        }
    }

    pub fn is_empty(&self) -> bool {
        self.0.is_empty()
    }
}

/// 直接改归一化文档里这些条目的框，返回改了几条。
pub fn keep_last_lines(document: &mut Value, entries: &Entries) -> usize {
    let mut changed = 0;
    for page in document.get_mut("pages").and_then(Value::as_array_mut).into_iter().flatten() {
        let index = page["page_index"].as_i64().unwrap_or(-1);
        for block in page.get_mut("blocks").and_then(Value::as_array_mut).into_iter().flatten() {
            changed += usize::from(keep_last_line(block, index, entries).is_some());
        }
    }
    changed
}

fn keep_last_line(block: &mut Value, page: i64, entries: &Entries) -> Option<()> {
    if str_or_empty(&block["structure_role"]) != ROLE {
        return None;
    }
    let translated = entries.0.get(&(page, block_number(&str_or_empty(&block["block_id"]))?))?;
    let has_box = |line: &&Value| line["bbox"].as_array().is_some_and(|bbox| bbox.len() == 4);
    let lines: Vec<&Value> = block["lines"].as_array()?.iter().filter(has_box).collect();
    let size = float_or_zero(&block["metadata"]["toc_entry_source_font_size"]).ok()?;
    if lines.len() < 2 || size <= 0.0 {
        return None;
    }
    let mut last = (*lines.last()?).clone();
    let bbox = last["bbox"].clone();
    let (left, right) = (bbox[0].as_f64()?, bbox[2].as_f64()?);
    if width(translated) * size * SIZE_SCALE > (right - left) * SLACK {
        return None;
    }
    let text = block["text"].clone();
    for span in last.get_mut("spans").and_then(Value::as_array_mut).into_iter().flatten() {
        span.as_object_mut()?.insert("text", text.clone());
    }
    let block = block.as_object_mut()?;
    block.insert("bbox", bbox.clone());
    block.insert("lines", vec![last]);
    if let Some(geometry) = block.get_mut("geometry").and_then(Value::as_object_mut) {
        geometry.insert("bbox", bbox);
    }
    Some(())
}

/// `p003-b012` → 12。
fn block_number(id: &str) -> Option<u64> {
    let tail = id.rsplit_once("-b")?.1;
    (!tail.is_empty() && tail.bytes().all(|byte| byte.is_ascii_digit())).then(|| tail.parse().ok())?
}

/// 大约几个字号宽。
fn width(text: &str) -> f64 {
    text.chars().map(|c| if is_wide(c) { 1.0 } else { NARROW }).sum()
}

/// 汉字、假名、谚文、全角标点。
fn is_wide(c: char) -> bool {
    matches!(u32::from(c),
        0x1100..=0x115F | 0x2E80..=0x303E | 0x3041..=0xA4CF | 0xA960..=0xA97F | 0xAC00..=0xD7A3 | 0xF900..=0xFAFF
        | 0xFE10..=0xFE19 | 0xFE30..=0xFE6F | 0xFF01..=0xFF60 | 0xFFE0..=0xFFE6 | 0x1F300..=0x1F64F | 0x1F900..=0x1F9FF | 0x20000..=0x3FFFD)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn document() -> Value {
        retainpdf_json::parse(
            r#"{"pages":[{"page_index":2,"blocks":[{"block_id":"p003-b007","structure_role":"toc_entry","text":"A long title 12",
            "bbox":[10,10,210,40],"geometry":{"bbox":[10,10,210,40]},"metadata":{"toc_entry_source_font_size":10},
            "lines":[{"bbox":[10,10,210,24],"spans":[{"text":"A long"}]},{"bbox":[10,26,210,40],"spans":[{"text":"title 12"}]}]}]}]}"#,
        )
        .unwrap()
    }

    fn entries(translated: &str) -> Entries {
        let mut entries = Entries::default();
        let item = format!(r#"{{"item_id":"p003-b007","structure_role":"toc_entry","translated_text":"{translated}"}}"#);
        entries.add(2, &retainpdf_json::parse(&item).unwrap());
        entries
    }

    #[test]
    fn a_short_translation_sits_on_the_page_number_line() {
        let mut document = document();
        assert_eq!(keep_last_lines(&mut document, &entries("一个长标题 12")), 1);
        let block = &document["pages"][0]["blocks"][0];
        let expected = retainpdf_json::parse("[10,26,210,40]").unwrap();
        assert!(block["bbox"] == expected && block["geometry"]["bbox"] == expected);
        assert_eq!(block["lines"].as_array().unwrap().len(), 1);
        assert_eq!(block["lines"][0]["spans"][0]["text"].as_str(), Some("A long title 12"));
    }

    #[test]
    fn a_long_translation_keeps_both_lines() {
        let mut document = document();
        assert_eq!(keep_last_lines(&mut document, &entries(&"很长".repeat(20))), 0);
        assert!(document == self::document());
    }
}
