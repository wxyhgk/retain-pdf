//! 模型的结构工具：只动行、格子的跨度、哪几行文字是表题表注、表头几行，写不了格子里的字。
//! 每个工具的参数写在提示词 `assets/table_structure_system.txt` 里。
use super::draft::{Cell, Draft, Layout, Placed};
use super::line_span;
use retainpdf_json::Value;
use retainpdf_py as py;
use retainpdf_py::Py;
use std::collections::{BTreeMap, BTreeSet, HashMap};

/// 一轮里模型说的行号、格子编号、列号，都按这一轮开头给它看的结构找，做了前面的改动也不变。
pub(super) struct Refs {
    rows: Vec<usize>,
    cells: HashMap<String, usize>,
    columns: Vec<Vec<usize>>,
    /// 规则标了可能吞行的行。
    suspects: Vec<usize>,
}

/// 做不成的改动：退回给模型的原因，或者照 Python 抛出去的错误（整张表算失败）。
pub(super) enum Refusal {
    Reason(String),
    Fatal(py::Error),
}

impl From<py::Error> for Refusal {
    fn from(error: py::Error) -> Self {
        if error.is_type_or_value() { Self::Reason(format!("参数不对（{}）", error.message)) } else { Self::Fatal(error) }
    }
}

type Step<T = ()> = Result<T, Refusal>;

fn refuse<T>(reason: impl Into<String>) -> Step<T> {
    Err(Refusal::Reason(reason.into()))
}

/// 参数不对（Python 的 `ValueError`）。
fn invalid(message: String) -> Refusal {
    py::Error::value(message).into()
}

/// `int(x)`，大得离谱的收到 64 位里。
fn int(value: &Value) -> py::Result<i64> {
    let number = py::int(value)?;
    Ok(number.as_i64().unwrap_or(if py::str(&number).starts_with('-') { i64::MIN } else { i64::MAX }))
}

fn lines_in(value: &Value) -> py::Result<BTreeSet<i64>> {
    py::items_or_empty(value)?.iter().map(int).collect()
}

impl Refs {
    pub fn new(draft: &Draft, suspects: &[Value]) -> Self {
        let Layout { placed, n_cols, .. } = draft.layout();
        let covers = |at: &&Placed, col| at.col <= col && col < at.col + draft.cells[at.cell].colspan;
        let row_id = |row: &Value| Some(draft.rows.get(usize::try_from(row.as_i64()?).ok()?)?.id);
        Self {
            rows: draft.rows.iter().map(|row| row.id).collect(),
            cells: placed.iter().map(|at| (format!("r{}c{}", at.row, at.col), at.cell)).collect(),
            columns: (0..n_cols).map(|col| placed.iter().filter(|at| covers(at, col)).map(|at| at.cell).collect()).collect(),
            suspects: suspects.iter().filter_map(row_id).collect(),
        }
    }

    fn row(&self, value: &Value) -> Step<usize> {
        let row = usize::try_from(int(value)?).ok().and_then(|row| self.rows.get(row));
        row.copied().ok_or_else(|| invalid(format!("没有第 {} 行", py::str(value))))
    }

    fn cell(&self, value: &Value) -> Step<usize> {
        let id = py::str_or_empty(value);
        self.cells.get(&*id).copied().ok_or_else(|| invalid(format!("没有格子 {id}")))
    }
}

/// 做一条改动。退回的改动可能做了一半，由调用方换回原来的初稿。
pub(super) fn apply(draft: &mut Draft, edit: &Value, refs: &Refs) -> Step {
    match &*edit.text("tool")? {
        "move_to_caption" => move_to_caption(draft, edit),
        "split_row" => split_row(draft, edit, refs),
        "confirm_rows" => confirm_rows(draft, edit, refs),
        "set_span" => set_span(draft, edit, refs),
        "delete_cell" if draft.remove_cell(refs.cell(&edit["cell"])?) => Ok(()),
        "delete_cell" => refuse("这个格子已经不在了"),
        "delete_column" => delete_column(draft, edit, refs),
        "merge_cells" => merge_cells(draft, edit, refs),
        "set_header_rows" => {
            let (rows, last) = (int(&edit["rows"])?, draft.rows.len() as i64 - 1);
            if !(0..=last).contains(&rows) {
                return refuse(format!("表头行数要在 0 到 {last} 之间"));
            }
            draft.header_rows = Some(rows);
            Ok(())
        }
        _ => refuse(
            "没有这个工具；只有 move_to_caption, split_row, confirm_rows, set_span, delete_cell, delete_column, merge_cells, set_header_rows",
        ),
    }
}

fn move_to_caption(draft: &mut Draft, edit: &Value) -> Step {
    let lines = lines_in(&edit["lines"])?;
    if lines.is_empty() {
        return refuse("lines 不能空");
    }
    let owned: BTreeSet<i64> = draft.rows.iter().flat_map(|row| &row.lines).copied().collect();
    if let Some(line) = lines.difference(&owned).next() {
        return refuse(format!("L{line} 不在表格的行里"));
    }
    let left: BTreeSet<i64> = owned.difference(&lines).copied().collect();
    let (Some(&first), Some(&last)) = (left.first(), left.last()) else { return refuse("不能把表格的字全移出去") };
    if let Some(line) = lines.iter().find(|&&line| first < line && line < last) {
        return refuse(format!("L{line} 在表格中间；只能移最上面或最下面连着的几行"));
    }
    draft.rows.iter_mut().for_each(|row| row.lines.retain(|line| !lines.contains(line)));
    draft.caption_lines.extend(lines);
    // 移空了的行：只有一格一格、没有跨行格子压着的才删掉，删不掉的留着（重建时标 row_without_text，不挡）
    let placed = draft.layout().placed;
    let empty: Vec<usize> = draft.rows.iter().filter(|row| row.lines.is_empty()).map(|row| row.id).collect();
    for id in empty {
        let Some(at) = draft.row_at(id) else { continue };
        let is_covered = placed.iter().any(|one| one.row < at as i64 && (at as i64) < one.row + draft.cells[one.cell].rowspan);
        if !is_covered && draft.rows[at].cells.iter().all(|&cell| draft.cells[cell].rowspan == 1) {
            draft.rows.remove(at);
        }
    }
    Ok(())
}

fn split_row(draft: &mut Draft, edit: &Value, refs: &Refs) -> Step {
    let row = draft.row_at(refs.row(&edit["row"])?);
    let mut at = lines_in(&edit["at_lines"])?;
    if at.is_empty() {
        return refuse("at_lines 不能空");
    }
    let mut lines = row.map(|row| draft.rows[row].lines.clone()).unwrap_or_default();
    lines.sort_unstable();
    // 没有文字的行（文字被移去当表题了）在 Python 里是没接住的 IndexError，整张表算失败
    let (Some(row), Some(&first)) = (row, lines.first()) else {
        return Err(Refusal::Fatal(py::Error::new("IndexError", "list index out of range")));
    };
    // 同一轮前面的改动可能已经把这一行开头几行文字移走了（编号按这一轮开头的结构写的）：从第一行文字切，当没写
    at.remove(&first);
    if let Some(line) = at.iter().find(|line| !lines.contains(line)) {
        return refuse(format!("L{line} 不在这一行里（这一行现在是 {}）", line_span(&lines)));
    }
    if at.is_empty() {
        return refuse(format!("从这一行的第一行文字 L{first} 切不出新行"));
    }
    let mut parts: Vec<Vec<i64>> = lines.chunk_by(|_, next| !at.contains(next)).map(<[i64]>::to_vec).collect();
    let new_lines = parts.split_off(1);
    let Layout { placed, n_cols, .. } = draft.layout();
    let mut free = n_cols;
    for one in placed {
        let cell = &mut draft.cells[one.cell];
        let below = row as i64 - one.row;
        if (below > 0 && below < cell.rowspan) || (below == 0 && cell.rowspan > 1) {
            free -= cell.colspan;
            cell.rowspan += new_lines.len() as i64; // 跨过这一行的格子跟着多跨几行
        }
    }
    // 切出来的新行：没被跨行格子占着的每一列一个格子（不照抄这一行的跨列，要合并让模型另外 merge_cells）
    let new_rows: Vec<_> = new_lines.into_iter().map(|lines| draft.new_row((0..free).map(|_| Cell::ONE), lines)).collect();
    draft.rows[row].lines = parts.remove(0);
    draft.rows[row].is_wrapped = false;
    draft.rows.splice(row + 1..row + 1, new_rows);
    Ok(())
}

fn confirm_rows(draft: &mut Draft, edit: &Value, refs: &Refs) -> Step {
    let values = edit.children("rows")?;
    let rows: Vec<usize> = values.iter().map(|value| refs.row(value)).collect::<Step<_>>()?;
    if rows.is_empty() {
        return refuse("rows 不能空");
    }
    if let Some((value, _)) = values.iter().zip(&rows).find(|(_, row)| !refs.suspects.contains(row)) {
        return refuse(format!("第 {} 行规则没标吞行，不用确认", py::str(value)));
    }
    draft.rows.iter_mut().filter(|row| rows.contains(&row.id)).for_each(|row| row.is_wrapped = true);
    Ok(())
}

fn set_span(draft: &mut Draft, edit: &Value, refs: &Refs) -> Step {
    let cell = refs.cell(&edit["cell"])?;
    let span = |key: &str, now: i64| if edit[key].is_null() { Ok(now) } else { int(&edit[key]) };
    let (rowspan, colspan) = (span("rowspan", draft.cells[cell].rowspan)?, span("colspan", draft.cells[cell].colspan)?);
    if rowspan < 1 || colspan < 1 {
        return refuse("rowspan、colspan 至少是 1");
    }
    let Layout { n_rows, n_cols, .. } = draft.layout();
    if rowspan > n_rows || colspan > n_cols.max(1) + 1 {
        return refuse("跨度比整张表还大");
    }
    draft.cells[cell].rowspan = rowspan;
    draft.cells[cell].colspan = colspan;
    Ok(())
}

fn delete_column(draft: &mut Draft, edit: &Value, refs: &Refs) -> Step {
    let col = py::int(&edit["col"])?;
    let cells = col.as_i64().and_then(|col| refs.columns.get(usize::try_from(col).ok()?));
    let Some(cells) = cells else { return refuse(format!("没有第 {} 列", py::str(&col))) };
    if refs.columns.len() <= 1 {
        return refuse("只剩一列了");
    }
    for &cell in cells {
        if draft.cells[cell].colspan > 1 {
            draft.cells[cell].colspan -= 1;
        } else {
            draft.remove_cell(cell);
        }
    }
    Ok(())
}

fn merge_cells(draft: &mut Draft, edit: &Value, refs: &Refs) -> Step {
    let cells: Vec<usize> = edit.children("cells")?.iter().map(|value| refs.cell(value)).collect::<Step<_>>()?;
    if cells.iter().all(|cell| *cell == cells[0]) {
        return refuse("至少给两个不同的格子");
    }
    let Layout { placed, n_rows, .. } = draft.layout();
    let where_is: BTreeMap<usize, Placed> = placed.into_iter().map(|at| (at.cell, at)).collect();
    // 每格占的长方形：上、左、下、右，和格子编号
    let mut boxes = Vec::new();
    for cell in cells {
        let Some(at) = where_is.get(&cell) else { return refuse("有格子已经不在了") };
        let Cell { rowspan, colspan, .. } = draft.cells[cell];
        boxes.push((at.row, at.col, n_rows.min(at.row + rowspan), at.col + colspan, cell));
    }
    boxes.sort_unstable();
    let (top, _, _, _, keep) = boxes[0];
    let area: i64 = boxes.iter().map(|(top, left, bottom, right, _)| (bottom - top) * (right - left)).sum();
    let left = boxes.iter().map(|one| one.1).min().unwrap_or_default();
    let bottom = boxes.iter().map(|one| one.2).max().unwrap_or_default();
    let right = boxes.iter().map(|one| one.3).max().unwrap_or_default();
    if area != (bottom - top) * (right - left) {
        return refuse("这几个格子拼不成一个长方形（中间缺格子或者有别的格子）");
    }
    for (.., cell) in boxes {
        if cell != keep {
            draft.remove_cell(cell);
        }
    }
    draft.cells[keep].rowspan = bottom - top;
    draft.cells[keep].colspan = right - left;
    Ok(())
}
