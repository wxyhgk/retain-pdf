//! 表格 agent 定结构用的一侧：给出结构初稿，按改过的初稿重建 `table.v1`。
//!
//! agent 只改初稿，格子原文照旧按位置从文字层取。初稿的样子（改完原样交回 [`TableStructure::rebuild`]）：
//!
//! ```json
//! {"n_rows": 3, "n_cols": 2,
//!  "cells": [{"row": 0, "col": 0, "rowspan": 1, "colspan": 1, "ocr_text": "Entry"}],
//!  "row_lines": [[0], [1, 2], [3]],
//!  "caption_lines": [], "skipped_lines": [], "header_rows": null, "wrapped_rows": []}
//! ```
//!
//! `row_lines` 是每行表格占文字层的哪几行（下标对 [`TableStructure::line_texts`]）。
use super::assemble::{map_rows, row_tokens, RowMapping, Tokens};
use super::grid::{drop_caption_rows, index, parse_html_grid, GridCell, HtmlGrid};
use super::model::{block_bbox, block_html, empty_model, has_text_layer, Table};
use super::text_layer::{table_text_lines, TextLine};
use crate::passes::pdf::Pdf;
use crate::passes::support::{self, highest, item, lowest, max, min};
use crate::py::{self, Error, Py, Result};
use retainpdf_json::{object, Value};
use std::collections::HashSet;

pub const STRUCTURE_SOURCE: &str = "ocr_html+agent";

/// 一张表的结构初稿；框里的文字层只取一次。
pub struct TableStructure {
    /// 还没填格子的 `table.v1`。
    empty: Value,
    bbox: Value,
    grid: HtmlGrid,
    dropped_caption_rows: Vec<String>,
    lines: Vec<TextLine>,
    mapping: RowMapping,
}

/// 能给表格 agent 改的结构初稿；没有 OCR 网格、没有文字层的表是 `None`。
pub fn table_structure(block: &Value, pdf: &dyn Pdf, page: usize) -> Result<Option<TableStructure>> {
    let bbox = block_bbox(block)?.clone();
    let mut grid = parse_html_grid(&block_html(block)?)?;
    let dropped_caption_rows = drop_caption_rows(&mut grid)?;
    if grid.cells.is_empty() {
        return Ok(None);
    }
    let lines = table_text_lines(pdf, page, &bbox)?;
    if !has_text_layer(&lines) {
        return Ok(None);
    }
    let mapping = map_rows(&grid, &lines)?;
    Ok(Some(TableStructure { empty: empty_model(block)?, bbox, grid, dropped_caption_rows, lines, mapping }))
}

/// `int(x)`，大得放不下的截到头：反正是越界的下标、对不上的个数。
fn int(value: &Value) -> Result<i64> {
    Ok(match py::int(value)? {
        Value::Int(value) => value,
        Value::BigInt(digits) if digits.starts_with('-') => i64::MIN,
        _ => i64::MAX,
    })
}

/// `[int(x) for x in values]`
fn ints(values: &Value) -> Result<Vec<i64>> {
    py::items(values)?.iter().map(int).collect()
}

/// `[int(x) for x in draft.get(key) or []]`
fn listed(draft: &Value, key: &str) -> Result<Vec<i64>> {
    draft.children(key)?.iter().map(int).collect()
}

impl TableStructure {
    /// 表格的框，归一化文档里写的那个。
    pub fn bbox(&self) -> &Value {
        &self.bbox
    }

    /// 表格框里一行行的文字。
    pub fn line_texts(&self) -> Vec<String> {
        self.lines.iter().map(TextLine::text).collect()
    }

    /// OCR 当成表格行、已经去掉的表题表注。
    pub fn dropped_caption_rows(&self) -> &[String] {
        &self.dropped_caption_rows
    }

    pub fn draft(&self) -> Value {
        let cell = |cell: &GridCell| {
            object! {
                "row" => cell.row,
                "col" => cell.col,
                "rowspan" => cell.rowspan,
                "colspan" => cell.colspan,
                "ocr_text" => cell.ocr_text.as_str(),
            }
        };
        let row_lines = self.mapping.row_lines.iter().map(|indexes| indexes.iter().copied().collect::<Value>());
        object! {
            "n_rows" => self.grid.n_rows,
            "n_cols" => self.grid.n_cols,
            "cells" => self.grid.cells.iter().map(cell).collect::<Value>(),
            "row_lines" => row_lines.collect::<Value>(),
            "caption_lines" => Vec::<Value>::new(),
            "skipped_lines" => self.mapping.skipped_lines.clone(),
            "header_rows" => Value::Null,
            "wrapped_rows" => Vec::<Value>::new(),
        }
    }

    /// 按初稿重建 `table.v1`：格子原文、角色、问题照表格模型的规则重新算。
    ///
    /// 多出来的字段：`caption_lines`（移出表格的文字行）、`suspect_rows`（看起来吞了好几行的行）。表题表注在框里的，
    /// 表格的框收到表格本体，免得译文 PDF 盖掉它们。
    pub fn rebuild(&self, draft: &Value) -> Result<Value> {
        let read = |cell: &Value| {
            Ok(GridCell {
                row: int(item(cell, "row")?)?,
                col: int(item(cell, "col")?)?,
                rowspan: int(item(cell, "rowspan")?)?,
                colspan: int(item(cell, "colspan")?)?,
                ocr_text: cell.text("ocr_text")?.into_owned(),
            })
        };
        let (n_rows, n_cols) = (int(item(draft, "n_rows")?)?, int(item(draft, "n_cols")?)?);
        let cells = py::items(item(draft, "cells")?)?.iter().map(read).collect::<Result<_>>()?;
        let grid = HtmlGrid { cells, n_rows, n_cols };
        let row_lines = py::items(item(draft, "row_lines")?)?.iter().map(ints).collect::<Result<Vec<_>>>()?;
        if row_lines.len() as i64 != n_rows {
            return Err(Error::value("row_lines 和行数对不上"));
        }
        let tokens = self.lines.iter().map(|line| Tokens::of(&line.text())).collect::<Result<Vec<_>>>()?;
        let rows = row_tokens(&grid)?;
        let resolve = |indexes: Vec<i64>| indexes.into_iter().map(|at| index(at, self.lines.len())).collect();
        let row_lines = row_lines.into_iter().map(resolve).collect::<Result<Vec<Vec<usize>>>>()?;
        let mut skipped = listed(draft, "skipped_lines")?;
        skipped.sort_unstable();
        let mapping = RowMapping::new(row_lines, skipped, &rows, &tokens);

        let mut model = self.empty.clone();
        model.set("structure_source", STRUCTURE_SOURCE)?;
        let issues = if self.dropped_caption_rows.is_empty() { vec![] } else { vec!["dropped_caption_row"] };
        model.set("source_kind", "text_layer")?;
        model.set("n_rows", n_rows)?;
        model.set("n_cols", n_cols)?;
        let mut captions = listed(draft, "caption_lines")?;
        captions.sort_unstable();
        let captions = captions.into_iter().map(|at| Ok(&self.lines[index(at, self.lines.len())?]));
        let captions = captions.collect::<Result<Vec<&TextLine>>>()?;
        model.set("caption_lines", captions.iter().map(|line| line.text()).collect::<Vec<_>>())?;
        model.set("bbox", self.body_bbox(&mapping, &captions)?)?;
        let wrapped: HashSet<i64> = listed(draft, "wrapped_rows")?.into_iter().collect();
        let table = Table { grid: &grid, lines: &self.lines, mapping: &mapping };
        let suspects = table.fill(&mut model, issues, draft.field("header_rows")?, &wrapped)?;
        model.set("suspect_rows", suspects)?;
        Ok(model)
    }

    /// 移出去的表题表注行，把框的上下边收到它们和表格本体中间（左右不动）。
    fn body_bbox(&self, mapping: &RowMapping, captions: &[&TextLine]) -> Result<Value> {
        let used = || mapping.row_lines.iter().flatten().map(|at| &self.lines[*at]);
        let (Some(top), Some(bottom)) = (lowest(used().map(TextLine::top)), highest(used().map(TextLine::bottom))) else {
            return Ok(self.bbox.clone());
        };
        if captions.is_empty() || !py::truthy(&self.bbox) {
            return Ok(self.bbox.clone());
        }
        let floats = support::floats(&self.bbox)?;
        let [x0, mut y0, x1, mut y1] = floats[..] else { return Err(Error::value("wrong number of values to unpack")) };
        if let Some(above) = highest(captions.iter().map(|line| line.bottom()).filter(|y| *y <= top + 0.5)) {
            y0 = max(y0, (above + top) / 2.0);
        }
        if let Some(below) = lowest(captions.iter().map(|line| line.top()).filter(|y| *y >= bottom - 0.5)) {
            y1 = min(y1, (below + bottom) / 2.0);
        }
        Ok(support::value(&[x0, y0, x1, y1]))
    }
}
