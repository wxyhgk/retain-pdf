//! 表格模型（table.v1）的格子 → 交给模型的文字、分段。
use retainpdf_json::{Object, Value};
use retainpdf_py as py;
use retainpdf_py::Py;
use retainpdf_regex::{regex, Lenient};
use std::collections::BTreeSet;

/// 一段最多交给模型几个要翻的格子。
const MAX_CANDIDATES: usize = 80;

#[derive(Clone, Debug)]
pub(crate) struct Cell {
    pub id: String,
    pub row: i64,
    pub col: i64,
    pub rowspan: i64,
    pub colspan: i64,
    pub text: String,
    pub role: String,
    /// 规则建议翻；数字、化学式、编号、空格子规则先定不翻。
    pub is_candidate: bool,
}

impl Cell {
    pub fn flag(&self) -> &'static str {
        if self.is_candidate { "?" } else { "=" }
    }
}

/// 去掉上下标标记的文字。
pub(crate) fn plain(text: &str) -> String {
    py::squeeze(&regex!("<[^>]+>").swap("", text))
}

/// `int(x or fallback)`
pub(crate) fn number(value: &Value, fallback: i64) -> py::Result<i64> {
    let number = py::int_or(value, fallback)?;
    number.as_i64().ok_or_else(|| py::Error::overflow("int too large"))
}

/// 按行、列排好的格子。
pub(crate) fn table_cells(model: &Value) -> py::Result<Vec<Cell>> {
    let mut cells = Vec::new();
    for raw in model.children("cells")?.iter() {
        let (id, text) = (raw.text("id")?, raw.trimmed("text")?);
        let role = raw.text("role")?;
        cells.push(Cell {
            id: if id.is_empty() { format!("r{}c{}", py::str(&raw["row"]), py::str(&raw["col"])) } else { id.into_owned() },
            row: number(&raw["row"], 0)?,
            col: number(&raw["col"], 0)?,
            rowspan: number(&raw["rowspan"], 1)?,
            colspan: number(&raw["colspan"], 1)?,
            role: if !role.is_empty() { role.into_owned() } else { if text.is_empty() { "empty" } else { "data" }.to_owned() },
            is_candidate: !text.is_empty() && raw.text("suggested_action")? == "translate",
            text,
        });
    }
    cells.sort_by_key(|cell| (cell.row, cell.col));
    Ok(cells)
}

/// 交给模型的一段：要翻的格子，和只给模型看的格子。
#[derive(Debug, Default)]
pub(crate) struct Chunk<'a> {
    rows: (i64, i64),
    pub candidates: Vec<&'a Cell>,
    pub context: Vec<&'a Cell>,
}

impl<'a> Chunk<'a> {
    fn new(cells: impl IntoIterator<Item = &'a Cell>, rows: (i64, i64)) -> Self {
        let (candidates, context) = cells.into_iter().partition(|cell| cell.is_candidate);
        Self { rows, candidates, context }
    }

    /// 一行一个格子：`r2c0 S ? toluene`。`?` 要模型定（翻或 keep），`=` 规则定了不翻；带 `→` 的是前面已经定下的译文。
    pub fn render(&self, model: &Value, decided: &Object) -> py::Result<String> {
        let (n_rows, n_cols) = (number(&model["n_rows"], 0)?, number(&model["n_cols"], 0)?);
        let mut lines = vec![format!("表格 {n_rows} 行 × {n_cols} 列；这一段是第 {}–{} 行。", self.rows.0, self.rows.1)];
        let mut cells = [&self.candidates[..], &self.context[..]].concat();
        cells.sort_by_key(|cell| (cell.row, cell.col));
        for cell in cells.into_iter().filter(|cell| !cell.text.is_empty()) {
            let role = match &*cell.role {
                "header" => "H",
                "stub" => "S",
                "empty" => "-",
                _ => "D",
            };
            let is_spanning = cell.rowspan > 1 || cell.colspan > 1;
            let span = if is_spanning { format!(" (跨{}行{}列)", cell.rowspan, cell.colspan) } else { String::new() };
            let known = decided.get(&cell.id).and_then(Value::as_str).map(|text| format!("  → {text}")).unwrap_or_default();
            lines.push(format!("{} {role} {}{span} {}{known}", cell.id, cell.flag(), cell.text));
        }
        Ok(lines.join("\n"))
    }
}

/// 长表按行分段：第一段翻表头，后面的段只看表头的译文。
pub(crate) fn plan_chunks<'a>(cells: &'a [Cell]) -> Vec<Chunk<'a>> {
    let header_rows: BTreeSet<i64> = cells.iter().filter(|cell| cell.role == "header").map(|cell| cell.row).collect();
    let (header, body): (Vec<&Cell>, Vec<&Cell>) = cells.iter().partition(|cell| header_rows.contains(&cell.row));
    let count = |cells: &[&Cell]| cells.iter().filter(|cell| cell.is_candidate).count();
    let header_count = count(&header);
    if header_count + count(&body) <= MAX_CANDIDATES || body.is_empty() {
        let rows = (cells.first().map_or(0, |cell| cell.row), cells.last().map_or(0, |cell| cell.row));
        return vec![Chunk::new(cells, rows)];
    }
    let mut parts: Vec<Vec<&Cell>> = Vec::new();
    let mut used = header_count;
    for row in body.chunk_by(|a, b| a.row == b.row) {
        let more = count(row);
        match parts.last_mut() {
            Some(part) if used + more <= MAX_CANDIDATES => part.extend(row),
            Some(_) => {
                parts.push(row.to_vec());
                used = 0;
            }
            None => parts.push(row.to_vec()),
        }
        used += more;
    }
    let chunk = |(at, part): (usize, Vec<&'a Cell>)| {
        let rows = (part[0].row, part[part.len() - 1].row);
        if at == 0 {
            return Chunk::new(header.iter().copied().chain(part), rows);
        }
        let chunk = Chunk::new(part, rows);
        Chunk { context: [&header[..], &chunk.context].concat(), ..chunk }
    };
    parts.into_iter().enumerate().map(chunk).collect()
}
