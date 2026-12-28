//! 表格模型 `table.v1`：一张表的结构、每格的位置、原文、内容类型和「翻不翻」的规则建议。
//!
//! 只处理有文字层的表；对不上的标出原因、置信度低，不硬造。
use super::assemble::{assign_cells, column_bounds, column_of, map_rows, Bounds, RowMapping, Tokens};
use super::grid::{self, drop_caption_rows, parse_html_grid, HtmlGrid};
use super::text_layer::{table_text_lines, TextLine, Word};
use crate::passes::pdf::Pdf;
use crate::passes::support::{self, comparable, highest, max, min, union};
use crate::py::{self, Py, Result};
use retainpdf_json::{object, Value};
use retainpdf_regex::regex;
use std::collections::{HashMap, HashSet};

pub const TABLE_MODEL_VERSION: &str = "table.v1";
pub const MIN_WORDS_FOR_TEXT_LAYER: usize = 3;
/// 上一行写到这一列文字范围的这个比例以上，才算写满了折下来。
const WRAP_FILL_RATIO: f64 = 0.7;

/// 格子里是什么：`empty`、`numeric`、`chemical`、`code`（编号、缩写、短符号）、`text`。
pub fn content_kind(text: &str) -> Result<&'static str> {
    let text = py::strip(text);
    if text.is_empty() {
        return Ok("empty");
    }
    let numeric = regex!(concat!(
        r"(?i)^(?:[-+±−–—~∼≈<>≤≥]?\s*\d+(?:[.,]\d+)?",
        r"(?:\s*(?:%|°C|K|eV|nm|ms|μs|ns|s|h|min|wt%|mol%|equiv|×\s*10\S*))?",
        r"|[-–—−/]+|n\.?d\.?|N/A|\s|[()\[\]/,;:±×x*†‡§]|<sup>[^<]*</sup>|<sub>[^<]*</sub>)+$"
    ));
    if numeric.match_(text)?.is_some() {
        return Ok("numeric");
    }
    let plain = regex!(r"<[^>]+>").sub("", text)?;
    let chemical = regex!(r"^(?:[A-Z][a-z]?\d*|<sub>\d+</sub>|[()\[\]·+\-])+$");
    let has_digit = || plain.chars().any(|char| py::is_digits(char.encode_utf8(&mut [0; 4])));
    if !plain.contains(' ') && chemical.match_(text)?.is_some() && has_digit() {
        return Ok("chemical");
    }
    let abbreviation = regex!(r"^(?:<sup>[^<]*</sup>)?[A-Za-z0-9\-]{1,6}(?:<sup>[^<]*</sup>)?$");
    let mut words = plain.split(|char: char| !char.is_ascii_alphabetic());
    let has_word = words.any(|word| word.len() >= 4 && word.bytes().all(|byte| byte.is_ascii_lowercase()));
    Ok(if !has_word && abbreviation.match_(text)?.is_some() { "code" } else { "text" })
}

/// 规则先挑：数字、化学式、编号、空格子不翻，剩下的交给模型决定。
pub fn suggested_action(kind: &str) -> &'static str {
    if kind == "text" {
        "translate"
    } else {
        "keep"
    }
}

pub(super) fn block_bbox(block: &Value) -> Result<&Value> {
    let own = block.field("bbox")?;
    if py::truthy(own) {
        Ok(own)
    } else {
        block.child("geometry")?.field("bbox")
    }
}

pub(super) fn block_html(block: &Value) -> Result<String> {
    let text = block.text("text")?;
    if text.contains("<table") || text.contains("<tr") {
        return Ok(text.into_owned());
    }
    let mut html = String::new();
    for segment in block.children("segments")?.iter() {
        let piece = segment.text("text")?;
        if support::is(segment, "type", "inline_formula")? {
            html.extend(["$ ", &piece, " $"]);
        } else {
            html.push_str(&piece);
        }
    }
    Ok(html)
}

pub(super) fn empty_model(block: &Value) -> Result<Value> {
    Ok(object! {
        "model_version" => TABLE_MODEL_VERSION,
        "block_id" => block.field("block_id")?.clone(),
        "page_index" => block.field("page_index")?.clone(),
        "bbox" => block_bbox(block)?.clone(),
        "source_kind" => "unknown",
        "structure_source" => "ocr_html",
        "n_rows" => 0,
        "n_cols" => 0,
        "cells" => Vec::<Value>::new(),
        "skipped_lines" => Vec::<Value>::new(),
        "confidence" => 0.0,
        "issues" => Vec::<Value>::new(),
    })
}

/// 一张表（`document.v1` 的表格块，和它在原文 PDF 的第 `page` 页）→ `table.v1`。
pub fn build_table_model(block: &Value, pdf: &dyn Pdf, page: usize) -> Result<Value> {
    let mut model = empty_model(block)?;
    let mut grid = parse_html_grid(&block_html(block)?)?;
    let mut issues = vec!["dropped_caption_row"; drop_caption_rows(&mut grid)?.len()];
    if !issues.is_empty() {
        model.set("structure_source", "ocr_html+rules")?;
    }
    model.set("n_rows", grid.n_rows)?;
    model.set("n_cols", grid.n_cols)?;
    if grid.cells.is_empty() {
        issues.push("ocr_html_missing");
        model.set("issues", issues)?;
        return Ok(model);
    }
    let lines = table_text_lines(pdf, page, block_bbox(block)?)?;
    if !has_text_layer(&lines) {
        issues.push("no_text_layer");
        model.set("source_kind", "no_text_layer")?;
        model.set("issues", issues)?;
        return Ok(model);
    }
    model.set("source_kind", "text_layer")?;
    let mapping = map_rows(&grid, &lines)?;
    Table { grid: &grid, lines: &lines, mapping: &mapping }.fill(&mut model, issues, &Value::Null, &HashSet::new())?;
    Ok(model)
}

pub(super) fn has_text_layer(lines: &[TextLine]) -> bool {
    lines.iter().map(|line| line.words.len()).sum::<usize>() >= MIN_WORDS_FOR_TEXT_LAYER
}

/// 网格、文字层的行、每行表格占哪几行文字。
pub(super) struct Table<'a> {
    pub grid: &'a HtmlGrid,
    pub lines: &'a [TextLine],
    pub mapping: &'a RowMapping,
}

struct Cell {
    text: String,
    kind: &'static str,
}

impl Table<'_> {
    /// 算出格子原文、角色、置信度、问题，写进 `model`；返回看起来吞了好几行的行。
    ///
    /// 建模型和表格 agent 定结构以后重建都走这里。`header_rows`（表头几行）、`wrapped_rows`（哪几行确认是格子里
    /// 折行）是看图定下的，没有就是 null、空的。
    pub fn fill(
        &self, model: &mut Value, mut issues: Vec<&str>, header_rows: &Value, wrapped_rows: &HashSet<i64>,
    ) -> Result<Vec<i64>> {
        let Self { grid, lines, mapping } = self;
        let Some(bounds) = column_bounds(grid, lines, mapping)? else {
            issues.push("columns_not_found");
            model.set("issues", issues)?;
            return Ok(Vec::new());
        };
        let words_of = assign_cells(grid, lines, mapping, &bounds);
        let cells = self.cells(&words_of)?;
        let roles = self.roles(&cells, header_rows)?;
        model.set("cells", self.cell_values(&cells, &roles, &words_of))?;
        let skipped = mapping.skipped_lines.iter().map(|at| Ok(&lines[grid::index(*at, lines.len())?]));
        let skipped = skipped.collect::<Result<Vec<&TextLine>>>()?;
        model.set("skipped_lines", skipped.iter().map(|line| line.text()).collect::<Vec<_>>())?;

        let row_score = if grid.n_rows == 0 { 0.0 } else { mapping.matched_rows as f64 / grid.n_rows as f64 };
        let mut agreement = Vec::new();
        for (cell, own) in cells.iter().zip(&grid.cells) {
            if !cell.text.is_empty() || !own.ocr_text.is_empty() {
                agreement.push(Tokens::of(&cell.text)?.similarity(&Tokens::of(&own.ocr_text)?));
            }
        }
        let cell_score =
            if agreement.is_empty() { 0.0 } else { agreement.iter().sum::<f64>() / agreement.len() as f64 };
        model.set("confidence", py::round(min(row_score, cell_score), 3))?;

        if row_score < 0.8 {
            issues.push("rows_poorly_matched");
        }
        // 结构可能有错、规则修不了的，标出来交给后面看图裁决。
        let filled: HashSet<i64> = cells
            .iter()
            .zip(&grid.cells)
            .filter(|(cell, own)| own.colspan == 1 && !py::strip(&cell.text).is_empty())
            .map(|(_, own)| own.col)
            .collect();
        if (0..grid.n_cols).any(|col| !filled.contains(&col)) {
            issues.push("empty_column");
        }
        if skipped.iter().any(|line| line.words.len() >= 2) {
            issues.push("unassigned_text_lines");
        }
        if mapping.row_lines.iter().any(Vec::is_empty) {
            issues.push("row_without_text");
        }
        let suspects = self.swallowed_rows(&bounds, wrapped_rows);
        if !suspects.is_empty() {
            issues.push("row_swallows_rows");
        }
        model.set("issues", issues)?;
        Ok(suspects)
    }

    fn cells(&self, words_of: &HashMap<(i64, i64), Vec<&Word>>) -> Result<Vec<Cell>> {
        let of = |cell: &grid::GridCell| {
            let words = words_of.get(&(cell.row, cell.col)).map_or(&[][..], Vec::as_slice);
            let text = words.iter().map(|word| word.text.as_str()).collect::<Vec<_>>().join(" ");
            Ok(Cell { kind: content_kind(&text)?, text })
        };
        self.grid.cells.iter().map(of).collect()
    }

    /// 表头：从第 1 行起、除第一列外没有数字格的行（最多 3 行）；行标签：表头以下的第一列。
    fn roles(&self, cells: &[Cell], header_rows: &Value) -> Result<Vec<&'static str>> {
        let grid = self.grid;
        let has_numbers = |row: i64| {
            grid.cells.iter().zip(cells).any(|(own, cell)| own.row == row && own.col > 0 && cell.kind == "numeric")
        };
        let mut found = (0..grid.n_rows.min(3)).take_while(|row| !has_numbers(*row)).count() as i64;
        if found == grid.n_rows {
            found = found.min(1);
        }
        let role = |(own, cell): (&grid::GridCell, &Cell)| {
            if py::strip(&cell.text).is_empty() {
                return Ok("empty");
            }
            let is_header =
                if header_rows.is_null() { own.row < found } else { (own.row as f64) < comparable(header_rows)? };
            Ok(match (is_header, own.col) {
                (true, _) => "header",
                (false, 0) => "stub",
                (false, _) => "data",
            })
        };
        grid.cells.iter().zip(cells).map(role).collect()
    }

    fn cell_values(&self, cells: &[Cell], roles: &[&str], words_of: &HashMap<(i64, i64), Vec<&Word>>) -> Value {
        let value = |((own, cell), role): ((&grid::GridCell, &Cell), &&str)| {
            let words = words_of.get(&(own.row, own.col)).map_or(&[][..], Vec::as_slice);
            let size = highest(words.iter().map(|word| word.size));
            object! {
                "id" => format!("r{}c{}", own.row, own.col),
                "row" => own.row,
                "col" => own.col,
                "rowspan" => own.rowspan,
                "colspan" => own.colspan,
                "text" => cell.text.as_str(),
                "ocr_text" => own.ocr_text.as_str(),
                "bbox" => union(words.iter().map(|word| word.bbox)).map(|bbox| support::value(&bbox)),
                "font_size" => size.map(|size| py::round(size, 2)),
                "content_kind" => cell.kind,
                "suggested_action" => suggested_action(cell.kind),
                "role" => *role,
            }
        };
        self.grid.cells.iter().zip(cells).zip(roles).map(value).collect()
    }

    /// 一行表格吃了好几行「每列都有字」的文字：多半是 OCR 把几行并成了一行（漏行）。
    fn swallowed_rows(&self, bounds: &Bounds, wrapped_rows: &HashSet<i64>) -> Vec<i64> {
        let filled = |at: &&usize| {
            let columns: HashSet<usize> = self.lines[**at].words.iter().map(|word| column_of(word, bounds)).collect();
            columns.len() as i64 >= 2.max(self.grid.n_cols.saturating_add(1).div_euclid(2))
        };
        let extents = self.column_extents(bounds);
        let swallows = |(row, indexes): &(i64, &Vec<usize>)| {
            !wrapped_rows.contains(row)
                && indexes.iter().filter(filled).count() >= 2
                && !self.is_wrapped_prose(indexes, bounds, &extents)
        };
        (0..).zip(&self.mapping.row_lines).filter(swallows).map(|(row, _)| row).collect()
    }

    /// 每列文字实际占到的左右范围。
    fn column_extents(&self, bounds: &Bounds) -> Vec<Option<[f64; 2]>> {
        let mut extents: Vec<Option<[f64; 2]>> = vec![None; bounds.len()];
        for word in self.mapping.row_lines.iter().flatten().flat_map(|at| &self.lines[*at].words) {
            let [x0, _, x1, _] = word.bbox;
            let extent = &mut extents[column_of(word, bounds)];
            *extent = Some(extent.map_or([x0, x1], |old| [min(old[0], x0), max(old[1], x1)]));
        }
        extents
    }

    /// 一行表格里的几行文字是不是同一批格子折行（说明文字表），而不是 OCR 把几行表格并成了一行。
    ///
    /// 折行的下一行接着往下写：大半有字的列，这一行是小写字母开头，同一列的上一行又写到了接近最右边。漏行的下一行是
    /// 新的一条数据，开头是大写、数字、代号，上一行也写不满。没有大小写的文字（中文等）判断不了，照旧当漏行。
    fn is_wrapped_prose(&self, indexes: &[usize], bounds: &Bounds, extents: &[Option<[f64; 2]>]) -> bool {
        indexes.windows(2).all(|pair| {
            let mut first: HashMap<usize, &Word> = HashMap::new();
            for word in &self.lines[pair[1]].words {
                let first = first.entry(column_of(word, bounds)).or_insert(word);
                if word.bbox[0] < first.bbox[0] {
                    *first = word;
                }
            }
            let mut before: HashMap<usize, f64> = HashMap::new();
            for word in &self.lines[pair[0]].words {
                let right = before.entry(column_of(word, bounds)).or_insert(f64::NEG_INFINITY);
                *right = max(*right, word.bbox[2]);
            }
            let goes_on = |(column, word): &(&usize, &&Word)| {
                let text = word.text.trim_start_matches(['(', '[', '"', '\'', '“', '‘']);
                let (Some(right), Some([from, to])) = (before.get(column), extents[**column]) else { return false };
                text.starts_with(char::is_lowercase) && to - from > 0.0 && *right >= from + WRAP_FILL_RATIO * (to - from)
            };
            first.iter().filter(goes_on).count() * 2 >= first.len()
        })
    }
}
