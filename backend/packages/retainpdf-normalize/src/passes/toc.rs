//! 目录块里的行：读出章号、标题、页码、级别，按栏从上到下排好。
use super::support::{self, bbox, union, Bbox};
use crate::py::{self, Py, Result};
use retainpdf_json::{object, Value};
use retainpdf_regex::regex;

const MIN_COLUMN_GAP_PT: f64 = 32.0;

/// 不像目录行回 `None`。
pub fn parse_toc_line(text: &str) -> Result<Option<Value>> {
    let raw = py::squeeze(text);
    let with_leader = regex!(
        r"^\s*(?:(?P<number>(?:[A-Z]|\d+)(?:\.\d+)*\.?)\s+)?(?P<title>.+?)(?:\s*(?P<leader>\.{2,}|…+)\s*|\s{2,})(?P<page>[ivxlcdmIVXLCDM]+|\d+[A-Za-z]?)\s*$"
    );
    let numbered = regex!(
        r"^\s*(?P<number>(?:[A-Z]|\d+)(?:\.\d+)*\.?)\s+(?P<title>.+?)\s+(?P<page>[ivxlcdmIVXLCDM]+|\d+[A-Za-z]?)\s*$"
    );
    let Some(found) = with_leader.match_(&raw)?.map_or_else(|| numbered.match_(&raw), |found| Ok(Some(found)))? else {
        return Ok(None);
    };
    let part = |name| py::strip(found.name(name).unwrap_or(""));
    let title = found.name("title").unwrap_or("").trim_matches([' ', '.', '\t']);
    if title.is_empty() || part("page").is_empty() {
        return Ok(None);
    }
    let number = part("number");
    let level = number.trim_end_matches('.').matches('.').count() + 1;
    Ok(Some(object! {
        "number" => number,
        "title" => title,
        "page_label" => part("page"),
        "level" => level.min(6),
    }))
}

fn solid_bbox(value: &Value) -> Result<Option<Bbox>> {
    Ok(bbox(value)?.filter(|b| !(b[2] <= b[0] || b[3] <= b[1])))
}

/// 行的框；行没有就把片段的框合起来。
fn line_bbox(line: &Value) -> Result<Option<Bbox>> {
    let own = solid_bbox(line.field("bbox")?)?;
    if own.is_some() {
        return Ok(own);
    }
    let mut boxes = Vec::new();
    for span in line.children("spans")?.iter().filter(|span| span.as_object().is_some()) {
        boxes.extend(solid_bbox(span.field("bbox")?)?);
    }
    Ok(union(boxes))
}

struct Line {
    index: usize,
    bbox: Option<Bbox>,
}

/// 按中心的横坐标分栏，栏从左到右。
fn columns(mut lines: Vec<(usize, Bbox)>) -> Result<Vec<Vec<(usize, Bbox)>>> {
    let center = |b: &Bbox| (b[0] + b[2]) / 2.0;
    py::sort(&mut lines, |a, b| Ok(before(&[a.1[0], a.1[1]], &[b.1[0], b.1[1]], a.0 < b.0)))?;
    let mut columns: Vec<Vec<(usize, Bbox)>> = Vec::new();
    for line in lines {
        let mut best = (f64::INFINITY, None);
        for (index, column) in columns.iter().enumerate() {
            let middle = column.iter().fold(0.0, |sum, (_, b)| sum + center(b)) / column.len() as f64;
            let distance = (center(&line.1) - middle).abs();
            if distance < best.0 {
                best = (distance, Some(index));
            }
        }
        match best {
            (distance, Some(index)) if distance <= MIN_COLUMN_GAP_PT => columns[index].push(line),
            _ => columns.push(vec![line]),
        }
    }
    let left = |column: &[(usize, Bbox)]| support::lowest(column.iter().map(|(_, b)| b[0])).unwrap_or(0.0);
    py::sort(&mut columns, |a, b| Ok(left(a) < left(b)))?;
    Ok(columns)
}

/// 元组比大小：第一处不等的分胜负，都相等看 `last`。
fn before(a: &[f64], b: &[f64], last: bool) -> bool {
    a.iter().zip(b).find(|(a, b)| a != b).map_or(last, |(a, b)| a < b)
}

/// 有框的行按栏、从上到下；没有框的照原来的顺序放最后。
fn order(lines: &[Value], count: usize) -> Result<Vec<Line>> {
    let (mut placed, mut rest) = (Vec::new(), Vec::new());
    for index in 0..count {
        let found = match lines.get(index).filter(|line| line.as_object().is_some()) {
            Some(line) => line_bbox(line)?,
            None => None,
        };
        match found {
            Some(bbox) => placed.push((index, bbox)),
            None => rest.push(Line { index, bbox: None }),
        }
    }
    let mut out = Vec::with_capacity(count);
    for mut column in columns(placed)? {
        py::sort(&mut column, |a, b| Ok(before(&[a.1[1], a.1[0]], &[b.1[1], b.1[0]], a.0 < b.0)))?;
        out.extend(column.into_iter().map(|(index, bbox)| Line { index, bbox: Some(bbox) }));
    }
    out.extend(rest);
    Ok(out)
}

/// 每行文字对应 `lines` 里同一位置的行，读不出目录的行跳过。
pub fn build_toc_entries(lines: &Value, line_texts: &[String]) -> Result<Vec<Value>> {
    let mut entries = Vec::new();
    for (order, line) in order(lines.as_array().unwrap_or_default(), line_texts.len())?.into_iter().enumerate() {
        let Some(mut entry) = parse_toc_line(&line_texts[line.index])? else { continue };
        let fields = entry.object_mut()?;
        fields.insert("line_index", line.index);
        fields.insert("order_index", order);
        if let Some(bbox) = &line.bbox {
            fields.insert("bbox", support::value(bbox));
        }
        entries.push(entry);
    }
    Ok(entries)
}
