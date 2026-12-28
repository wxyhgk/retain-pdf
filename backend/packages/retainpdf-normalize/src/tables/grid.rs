//! OCR 给的表格 HTML → 逻辑网格：每格的起始行列、跨几行几列、OCR 认出的文字。
//!
//! 只要结构，不信 OCR 的文字（能原样对上的只有约六成），格子原文另从文字层取。
use super::entities::MAX_DIGITS;
use super::html::{self, Event};
use crate::py::{self, Error, Result};
use retainpdf_json::Value;
use retainpdf_regex::regex;

#[derive(Clone, Debug, PartialEq)]
pub struct GridCell {
    pub row: i64,
    pub col: i64,
    pub rowspan: i64,
    pub colspan: i64,
    pub ocr_text: String,
}

impl GridCell {
    pub fn covers(&self, row: i64, col: i64) -> bool {
        let within = |from: i64, span: i64, at: i64| from <= at && at < from.saturating_add(span);
        within(self.row, self.rowspan, row) && within(self.col, self.colspan, col)
    }
}

#[derive(Clone, Debug, Default, PartialEq)]
pub struct HtmlGrid {
    pub cells: Vec<GridCell>,
    pub n_rows: i64,
    pub n_cols: i64,
}

impl HtmlGrid {
    /// 按起始行分组、每行按起始列排好的格子。行号可以从末尾倒着数（-1 是最后一行），再越界就报错。
    pub fn rows(&self) -> Result<Vec<Vec<&GridCell>>> {
        let mut grouped = vec![Vec::new(); usize::try_from(self.n_rows).unwrap_or(0)];
        for cell in &self.cells {
            let row = index(cell.row, grouped.len())?;
            grouped[row].push(cell);
        }
        for row in &mut grouped {
            row.sort_by_key(|cell| cell.col);
        }
        Ok(grouped)
    }
}

/// Python 的下标：负数从末尾数，越界是 `IndexError`。
pub fn index(at: i64, len: usize) -> Result<usize> {
    let found = if at < 0 { at.saturating_add(len as i64) } else { at };
    usize::try_from(found).ok().filter(|at| *at < len).ok_or_else(|| Error {
        kind: "IndexError",
        message: "list index out of range".into(),
    })
}

/// 跨几行几列：不写、写坏了都是 1。大得离谱的截到一个够大的数，免得后面加法溢出。
fn span(attributes: &[(String, Option<String>)], name: &str) -> i64 {
    let value = attributes.iter().rev().find(|(own, _)| own == name).and_then(|(_, value)| value.as_deref());
    let text = value.filter(|text| !text.is_empty()).unwrap_or("1");
    match py::int(&Value::from(text)) {
        Ok(Value::Int(count)) => count.clamp(1, 1 << 40),
        Ok(Value::BigInt(digits)) if !digits.starts_with('-') && digits.len() <= MAX_DIGITS => 1 << 40,
        _ => 1,
    }
}

struct RawCell {
    text: String,
    rowspan: i64,
    colspan: i64,
}

fn read_cells(text: &str) -> Result<Vec<Vec<RawCell>>> {
    let mut rows: Vec<Vec<RawCell>> = Vec::new();
    let mut open = false;
    html::parse(text, |event| {
        if let Event::Start(tag, attributes) = &event {
            match *tag {
                // 还开着的格子不关，后面的字接着算它的。
                "tr" => return rows.push(Vec::new()),
                "td" | "th" => {
                    if rows.is_empty() {
                        rows.push(Vec::new());
                    }
                    let (rowspan, colspan) = (span(attributes, "rowspan"), span(attributes, "colspan"));
                    rows.last_mut().into_iter().for_each(|row| row.push(RawCell { text: String::new(), rowspan, colspan }));
                    open = true;
                    return;
                }
                _ => {}
            }
        }
        if let Event::End("td" | "th") = event {
            open = false;
        }
        let cell = rows.iter_mut().rev().find_map(|row| row.last_mut()).filter(|_| open);
        let Some(cell) = cell else { return };
        match event {
            Event::Start(tag @ ("sup" | "sub"), _) => cell.text.extend(["<", tag, ">"]),
            Event::Start("br", _) => cell.text.push(' '),
            Event::End(tag @ ("sup" | "sub")) => cell.text.extend(["</", tag, ">"]),
            Event::Text(text) => cell.text.push_str(text),
            _ => {}
        }
    })?;
    Ok(rows)
}

pub fn parse_html_grid(html: &str) -> Result<HtmlGrid> {
    let rows = read_cells(html)?;
    let n_rows = rows.len() as i64;
    let mut grid = HtmlGrid { cells: Vec::new(), n_rows, n_cols: 0 };
    // 上面的行跨下来、还占着位置的格子：到第几行为止、占哪几列。
    let mut hanging: Vec<(i64, i64, i64)> = Vec::new();
    for (row, cells) in (0..).zip(rows) {
        hanging.retain(|(until, ..)| *until > row);
        let mut taken: Vec<(i64, i64)> = hanging.iter().map(|(_, from, to)| (*from, *to)).collect();
        taken.sort_unstable();
        let mut taken = taken.into_iter().peekable();
        let mut col = 0;
        for raw in cells {
            while let Some((_, to)) = taken.peek().copied().filter(|(from, _)| *from <= col) {
                col = col.max(to);
                taken.next();
            }
            let end = col + raw.colspan;
            grid.n_cols = grid.n_cols.max(end);
            // 越过表格最后一行的截掉（OCR 偶尔给错）。
            let rowspan = raw.rowspan.min(n_rows - row);
            if rowspan > 1 {
                hanging.push((row + rowspan, col, end));
            }
            grid.cells.push(GridCell { row, col, rowspan, colspan: raw.colspan, ocr_text: py::squeeze(&raw.text) });
            col = end;
        }
    }
    Ok(grid)
}

/// OCR 把表题、表注当成了表格的一行（一个格子横跨所有列，以「Table N」或脚注标记开头）：去掉，返回它们的文字。
/// 只看第一行和最后一行。
pub fn drop_caption_rows(grid: &mut HtmlGrid) -> Result<Vec<String>> {
    let is_caption = |text: &str| regex!(r"(?i)^\s*(?:<[^>]+>)*\s*(?:table|tab\.)\s*[0-9ivx]+").match_(text).map(|found| found.is_some());
    let is_footnote = |text: &str| regex!(r"(?i)^\s*(?:<sup>)?\s*[a-h*†‡§]\s*(?:</sup>)?\s+\S").match_(text).map(|found| found.is_some());
    let mut removed = Vec::new();
    for first in [true, false] {
        if grid.n_rows <= 1 {
            break;
        }
        let row = if first { 0 } else { grid.n_rows - 1 };
        let mut cells = grid.cells.iter().filter(|cell| cell.row == row);
        let (Some(cell), None) = (cells.next(), cells.next()) else { continue };
        if cell.colspan < grid.n_cols || grid.n_cols < 2 {
            continue;
        }
        if !is_caption(&cell.ocr_text)? && (first || !is_footnote(&cell.ocr_text)?) {
            continue;
        }
        removed.push(cell.ocr_text.clone());
        grid.cells.retain(|cell| cell.row != row);
        if first {
            grid.cells.iter_mut().for_each(|cell| cell.row -= 1);
        }
        grid.n_rows -= 1;
    }
    Ok(removed)
}
