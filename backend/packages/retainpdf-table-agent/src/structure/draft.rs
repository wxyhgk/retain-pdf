//! 结构初稿：和 HTML 一样按行排格子，列号由占位算出来（改了跨度，同一行后面的格子跟着挪）。
use crate::cells::number;
use retainpdf_json::{object, Value};
use retainpdf_py as py;
use retainpdf_py::Py;
use std::collections::{BTreeMap, BTreeSet, HashSet};

#[derive(Clone, Debug)]
pub(super) struct Cell {
    pub rowspan: i64,
    pub colspan: i64,
    pub ocr_text: String,
}

impl Cell {
    pub const ONE: Self = Self { rowspan: 1, colspan: 1, ocr_text: String::new() };
}

#[derive(Clone, Debug)]
pub(super) struct Row {
    /// 行、格子各有编号：一轮里模型说的是这一轮开头看到的那些，前面的改动把它们挪了、删了也认得。
    pub id: usize,
    pub cells: Vec<usize>,
    pub lines: Vec<i64>,
    pub is_wrapped: bool,
}

#[derive(Clone, Debug, Default)]
pub(super) struct Draft {
    pub rows: Vec<Row>,
    /// 按编号放的全部格子，删掉的也在。
    pub cells: Vec<Cell>,
    next_row: usize,
    pub caption_lines: BTreeSet<i64>,
    pub skipped_lines: Vec<i64>,
    pub header_rows: Option<i64>,
}

/// 排好的格子：起始行、起始列、编号。
#[derive(Clone, Copy, Debug)]
pub(super) struct Placed {
    pub row: i64,
    pub col: i64,
    pub cell: usize,
}

#[derive(Debug)]
pub(super) struct Layout {
    pub placed: Vec<Placed>,
    pub n_rows: i64,
    pub n_cols: i64,
}

fn numbers(value: &Value) -> py::Result<Vec<i64>> {
    py::items_or_empty(value)?.iter().map(|one| number(one, 0)).collect()
}

impl Draft {
    pub fn load(raw: &Value) -> py::Result<Self> {
        let mut by_row: BTreeMap<i64, Vec<(i64, Cell)>> = BTreeMap::new();
        for cell in raw.children("cells")?.iter() {
            let (rowspan, colspan) = (number(&cell["rowspan"], 1)?, number(&cell["colspan"], 1)?);
            let one = Cell { rowspan, colspan, ocr_text: cell.text("ocr_text")?.into_owned() };
            by_row.entry(number(&cell["row"], 0)?).or_default().push((number(&cell["col"], 0)?, one));
        }
        let wrapped = numbers(&raw["wrapped_rows"])?;
        let mut draft = Self {
            caption_lines: numbers(&raw["caption_lines"])?.into_iter().collect(),
            skipped_lines: numbers(&raw["skipped_lines"])?,
            header_rows: if raw["header_rows"].is_null() { None } else { Some(number(&raw["header_rows"], 0)?) },
            ..Self::default()
        };
        draft.skipped_lines.sort_unstable();
        for row in 0..number(&raw["n_rows"], 0)? {
            let mut cells = by_row.remove(&row).unwrap_or_default();
            cells.sort_by_key(|(col, _)| *col);
            let lines = usize::try_from(row).ok().and_then(|row| raw["row_lines"].as_array()?.get(row)).unwrap_or(&Value::Null);
            let mut row = draft.new_row(cells.into_iter().map(|(_, cell)| cell), numbers(lines)?);
            row.is_wrapped = wrapped.contains(&(draft.rows.len() as i64));
            draft.rows.push(row);
        }
        Ok(draft)
    }

    /// 新的一行，还没放进表里。
    pub fn new_row(&mut self, cells: impl IntoIterator<Item = Cell>, lines: Vec<i64>) -> Row {
        let first = self.cells.len();
        self.cells.extend(cells);
        self.next_row += 1;
        Row { id: self.next_row, cells: (first..self.cells.len()).collect(), lines, is_wrapped: false }
    }

    pub fn row_at(&self, id: usize) -> Option<usize> {
        self.rows.iter().position(|row| row.id == id)
    }

    /// 拿掉一个格子，本来就不在是 `false`。
    pub fn remove_cell(&mut self, cell: usize) -> bool {
        let Some(row) = self.rows.iter_mut().find(|row| row.cells.contains(&cell)) else { return false };
        row.cells.retain(|one| *one != cell);
        true
    }

    /// 照 HTML 表格的占位规则排。
    pub fn layout(&self) -> Layout {
        let mut occupied: HashSet<(i64, i64)> = HashSet::new();
        let (mut placed, mut n_cols) = (Vec::new(), 0);
        let n_rows = self.rows.len() as i64;
        for (row, cells) in (0..).zip(&self.rows) {
            let mut col = 0;
            for &cell in &cells.cells {
                while occupied.contains(&(row, col)) {
                    col += 1;
                }
                placed.push(Placed { row, col, cell });
                let Cell { rowspan, colspan, .. } = self.cells[cell];
                for row in row..n_rows.min(row + rowspan) {
                    occupied.extend((col..col + colspan).map(|col| (row, col)));
                }
                col += colspan;
                n_cols = n_cols.max(col);
            }
        }
        Layout { placed, n_rows, n_cols }
    }

    /// 写成调用方的初稿格式。
    pub fn export(&self) -> Value {
        let Layout { placed, n_rows, n_cols } = self.layout();
        let cell = |at: &Placed| {
            let Cell { rowspan, colspan, ocr_text } = &self.cells[at.cell];
            let rowspan = (*rowspan).min(n_rows - at.row);
            object! { "row" => at.row, "col" => at.col, "rowspan" => rowspan, "colspan" => *colspan, "ocr_text" => &**ocr_text }
        };
        let list = |lines: &[i64]| lines.iter().copied().collect::<Value>();
        object! {
            "n_rows" => n_rows,
            "n_cols" => n_cols,
            "cells" => placed.iter().map(cell).collect::<Value>(),
            "row_lines" => self.rows.iter().map(|row| list(&row.lines)).collect::<Value>(),
            "caption_lines" => self.caption_lines.iter().copied().collect::<Value>(),
            "skipped_lines" => list(&self.skipped_lines),
            "header_rows" => self.header_rows,
            "wrapped_rows" => (0i64..).zip(&self.rows).filter(|(_, row)| row.is_wrapped).map(|(at, _)| at).collect::<Value>(),
        }
    }
}
