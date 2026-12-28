//! 翻译过的表格放回译文 PDF。
//!
//! 正文排版不碰表格，所以这时表格还是原文。先核对这张表的字和识别的对得上（对不上不动，免得擦错地方），量出原表的
//! 字号、对齐、线和行距，交给引擎按原表的框重排，最后擦掉原表、把新的叠上去。排不进原来的框的不动。

use std::collections::{BTreeMap, BTreeSet, HashMap};
use std::path::Path;

use retainpdf_json::{object, to_string, Object, Style, Value};
use retainpdf_pdf::{overlay, Document, Drawing, Erase, Ref};
use retainpdf_py::{round, squeeze};
use retainpdf_regex::regex;

use crate::engine::{Engine, Failure};
use crate::rect::Rect;

/// 字号最多缩到起始字号的这么多倍。
const MIN_SCALE: f64 = 0.7;
/// 表格的字比正文小一号：汉字满框，同字号看着比英文大。
const BODY_RATIO: f64 = 0.9;
const LINE_HEIGHT: f64 = 1.2;
/// 排进了还有空：先把行距加到这么多倍，再把格子上下的空加到字号的这么多倍，字号不动。
const MAX_LINE_HEIGHT: f64 = 1.6;
const MAX_PADDING: f64 = 0.6;
/// 量不出原表行距时格子上下空多少。
const DEFAULT_PADDING: f64 = 1.5;
const ALIGNED: f64 = 2.0;
/// 原表的线可能压在框外面一点。
const RULE_MARGIN: f64 = 2.0;
const DEFAULT_SIZE: f64 = 10.0;

/// 叠上去的一张表，阅读页的版面要用。
#[derive(Debug, Clone, PartialEq)]
pub struct Placement {
    /// 引擎输出的第几页。
    pub sheet: usize,
    /// 原件第几页。
    pub page: usize,
    pub id: String,
    pub rect: Rect,
}

#[derive(Debug, Default)]
pub struct Outcome {
    pub summary: Object,
    pub placements: Vec<Placement>,
}

struct Cell<'a> {
    row: i64,
    col: i64,
    rowspan: i64,
    colspan: i64,
    text: &'a str,
    translation: &'a str,
    is_header: bool,
    bbox: Option<Rect>,
    size: Option<f64>,
}

fn rect(value: &Value) -> Option<Rect> {
    let side: Vec<f64> = value.as_array()?.iter().map(Value::as_f64).collect::<Option<_>>()?;
    let [x0, y0, x1, y1] = side[..] else { return None };
    (x0 < x1 && y0 < y1).then(|| Rect::new(x0, y0, x1, y1))
}

impl<'a> Cell<'a> {
    fn all(table: &'a Value) -> Vec<Self> {
        let translations = &table["result"]["cells"];
        let one = |cell: &'a Value| {
            let span = |key: &str| cell[key].as_i64().filter(|span| *span > 0).unwrap_or(1);
            Self {
                row: cell["row"].as_i64().unwrap_or(0),
                col: cell["col"].as_i64().unwrap_or(0),
                rowspan: span("rowspan"),
                colspan: span("colspan"),
                text: cell["text"].as_str().unwrap_or_default(),
                translation: cell["id"].as_str().and_then(|id| translations[id]["translation"].as_str()).unwrap_or_default().trim(),
                is_header: cell["role"].as_str() == Some("header"),
                bbox: rect(&cell["bbox"]),
                size: cell["font_size"].as_f64().filter(|size| *size > 0.0),
            }
        };
        table["model"]["cells"].as_array().unwrap_or_default().iter().map(one).collect()
    }
}

/// 原表长什么样。
struct Look {
    size: f64,
    header_bold: bool,
    header_rows: i64,
    aligns: Vec<&'static str>,
    rules: Value,
    padding: f64,
    color: [u8; 3],
}

/// 页面上的一个字。
struct Glyph {
    c: char,
    x: f64,
    y: f64,
    is_bold: bool,
}

fn glyphs(document: &Document, page: Ref) -> retainpdf_pdf::Result<Vec<Glyph>> {
    let text = document.text_page(page)?;
    let spans = text.blocks.iter().flat_map(|block| &block.lines).flat_map(|line| &line.spans);
    let of = |span: &retainpdf_pdf::Span| {
        let is_bold = span.font.style.bold || ["bold", "black", "heavy"].iter().any(|word| span.font.name.to_lowercase().contains(word));
        span.chars.iter().map(move |char| Glyph { c: char.c, x: (char.bbox[0] + char.bbox[2]) / 2.0, y: (char.bbox[1] + char.bbox[3]) / 2.0, is_bold }).collect::<Vec<_>>()
    };
    Ok(spans.flat_map(of).filter(|glyph| !glyph.c.is_whitespace()).collect())
}

fn holds(rect: &Rect, x: f64, y: f64) -> bool {
    rect.x0 <= x && x <= rect.x1 && rect.y0 <= y && y <= rect.y1
}

/// 核对用：不管标签、空白、大小写和减号、连字的写法。
fn plain(text: &str) -> String {
    let text = regex!(r"</?[a-zA-Z][^>]*>").sub("", text).unwrap_or_default();
    let text = text.replace(['−', '–', '—'], "-").replace('ﬁ', "fi").replace('ﬂ', "fl");
    squeeze(&text).replace(' ', "").to_lowercase()
}

/// 格子里的上下标标签换成公式写法，别的标签去掉。
pub fn cell_markup(text: &str) -> String {
    let tag = regex!(r"</?[a-zA-Z][^>]*>");
    let strip = |text: &str| tag.sub("", text).map(|text| text.trim().to_owned()).unwrap_or_default();
    let mut out = String::new();
    let mut at = 0;
    for found in regex!(r"(?is)<(sup|sub)>(.*?)</\1>").finditer(text).map_while(|found| found.ok()) {
        let (Some(whole), Some(kind), Some(inner)) = (found.group_span(0), found.group_span(1), found.group_span(2)) else { continue };
        out.push_str(&text[at..whole.start]);
        at = whole.end;
        let inner = strip(&text[inner]);
        let is_plain = inner.chars().all(|c| c.is_ascii_alphanumeric() || "+-−–.,*′″'° ".contains(c));
        if inner.is_empty() || !is_plain {
            out.push_str(&inner);
            continue;
        }
        let script = inner.replace(['−', '–'], "-").replace('°', r"^{\circ}");
        let mark = if text[kind].eq_ignore_ascii_case("sup") { '^' } else { '_' };
        out.push_str(&format!("${mark}{{{script}}}$"));
    }
    out.push_str(&text[at..]);
    strip(&out)
}

fn middle(mut values: Vec<f64>) -> Option<f64> {
    values.sort_by(f64::total_cmp);
    let half = values.len() / 2;
    match values.len() {
        0 => None,
        count if count % 2 == 1 => Some(values[half]),
        _ => Some((values[half - 1] + values[half]) / 2.0),
    }
}

/// 一列的格子左边、中间、右边哪个对得最齐。
fn alignment(rects: &[Rect]) -> &'static str {
    let spread = |edge: fn(&Rect) -> f64| {
        let edges = rects.iter().map(edge);
        edges.clone().fold(f64::MIN, f64::max) - edges.fold(f64::MAX, f64::min)
    };
    let all = [("left", spread(|r| r.x0)), ("center", spread(|r| (r.x0 + r.x1) / 2.0)), ("right", spread(|r| r.x1))];
    let best = all.into_iter().min_by(|a, b| a.1.total_cmp(&b.1)).filter(|(_, spread)| rects.len() > 1 && *spread <= ALIGNED);
    best.map_or("left", |(name, _)| name)
}

/// 原表的线：有竖线画全框，只有横线按三线表；还有表头下面那条线在哪。
fn rules(drawings: &[Drawing], rect: &Rect) -> (Value, Option<f64>) {
    let outer = rect.pad(RULE_MARGIN, RULE_MARGIN);
    let mut across: Vec<(f64, f64)> = Vec::new();
    let mut down = 0;
    for drawing in drawings {
        let [x0, y0, x1, y1] = drawing.bbox;
        if x1 < outer.x0 || x0 > outer.x1 || y1 < outer.y0 || y0 > outer.y1 {
            continue;
        }
        if y1 - y0 <= 2.0 && x1 - x0 > rect.width() * 0.5 {
            let width = Some(drawing.width).filter(|width| drawing.stroke.is_some() && *width > 0.0).or(Some(y1 - y0).filter(|height| *height > 0.0));
            across.push(((y0 + y1) / 2.0, width.unwrap_or(0.5)));
        } else if x1 - x0 <= 2.0 && y1 - y0 > 4.0 {
            down += 1;
        }
    }
    across.sort_by(|a, b| a.0.total_cmp(&b.0).then(a.1.total_cmp(&b.1)));
    if down >= 2 {
        let thinnest = across.iter().map(|line| line.1).min_by(f64::total_cmp).unwrap_or(0.5);
        return (object! { "kind" => "grid", "mid" => round(thinnest, 2) }, None);
    }
    let (Some(top), Some(bottom)) = (across.first(), across.last()) else { return (object! { "kind" => "none" }, None) };
    let header = (across.len() > 2).then(|| across[1]);
    let mid = header.map_or(top.1.min(0.5), |line| line.1);
    (object! { "kind" => "booktabs", "top" => round(top.1, 2), "mid" => round(mid, 2), "bottom" => round(bottom.1, 2) }, header.map(|line| round(line.0, 2)))
}

/// 从原表的行距算格子上下空多少：字号变小，空跟着变大，行和行的间距不变。
fn padding(cells: &[&Cell<'_>], source_size: f64, size: f64) -> f64 {
    let mut rows: BTreeMap<i64, (f64, bool)> = BTreeMap::new();
    for cell in cells {
        let Some(bbox) = cell.bbox else { continue };
        let row = rows.entry(cell.row).or_insert((f64::MAX, true));
        // 几行字、跨行的格子量不出行距
        *row = (row.0.min(bbox.y0), row.1 && bbox.height() < source_size * 1.6 && cell.rowspan == 1);
    }
    let pitches = rows.iter().filter_map(|(index, (top, single))| rows.get(&(index + 1)).filter(|next| *single && next.1).map(|next| next.0 - top));
    middle(pitches.collect()).map_or(DEFAULT_PADDING, |pitch| round(((pitch - size) / 2.0).min(size).max(0.5), 2))
}

/// 表头是哪几行。先信原表的线，再信粗体，最后才信识别的（全是文字的表它会多标）。
fn header_rows(cells: &[&Cell<'_>], line: Option<f64>, bold: &BTreeSet<i64>) -> BTreeSet<i64> {
    let all: BTreeSet<i64> = cells.iter().map(|cell| cell.row).collect();
    let top = |row: i64| cells.iter().filter(|cell| cell.row == row).filter_map(|cell| cell.bbox).map(|bbox| bbox.y0).fold(f64::MAX, f64::min);
    let leading = |is: &dyn Fn(i64) -> bool| -> BTreeSet<i64> { all.iter().copied().take_while(|row| is(*row)).collect() };
    let above = line.map(|line| all.iter().copied().filter(|row| top(*row) < line).collect()).unwrap_or_default();
    let sure = [above, leading(&|row| bold.contains(&row))].into_iter().find(|rows| !rows.is_empty() && *rows != all);
    let told = || leading(&|row| cells.iter().filter(|cell| cell.row == row).all(|cell| cell.is_header));
    sure.unwrap_or_else(|| Some(told()).filter(|rows| !rows.is_empty()).unwrap_or_else(|| [0].into()))
}

fn number(value: f64, digits: usize) -> Value {
    round(value, digits).into()
}

/// 核对、量样子。不能动的回原因。
fn measure(document: &Document, page: Ref, table: &Value, frame: &Rect, body_size: Option<f64>, stats: &mut Object) -> retainpdf_pdf::Result<Result<Look, &'static str>> {
    let all = Cell::all(table);
    let cells: Vec<&Cell<'_>> = all.iter().filter(|cell| cell.bbox.is_some() && !cell.text.trim().is_empty()).collect();
    let (glyphs, colors) = (glyphs(document, page)?, document.glyph_colors(page)?);
    let mut found: Vec<[u8; 3]> = Vec::new();
    let mut votes: BTreeMap<i64, Vec<bool>> = BTreeMap::new();
    for cell in &cells {
        let area = cell.bbox.unwrap_or(*frame);
        let inside: Vec<&Glyph> = glyphs.iter().filter(|glyph| holds(&area, glyph.x, glyph.y)).collect();
        if inside.is_empty() || plain(&inside.iter().map(|glyph| glyph.c).collect::<String>()) != plain(cell.text) {
            continue;
        }
        let color = colors.iter().find(|(bbox, _)| holds(&area, (bbox[0] + bbox[2]) / 2.0, (bbox[1] + bbox[3]) / 2.0));
        found.push(color.map_or([0; 3], |(_, color)| *color));
        votes.entry(cell.row).or_default().push(inside.iter().filter(|glyph| glyph.is_bold).count() * 2 > inside.len());
    }
    let translated = cells.iter().filter(|cell| !cell.translation.is_empty()).count();
    for (key, count) in [("cells", cells.len()), ("cells_matched", found.len()), ("cells_translated", translated)] {
        stats.insert(key, count as i64);
    }
    if translated == 0 {
        return Ok(Err("no_translated_cells"));
    }
    if found.len() * 2 < cells.len() {
        return Ok(Err("text_mismatch"));
    }
    let most = |votes: &[bool]| votes.iter().filter(|vote| **vote).count() * 2 > votes.len();
    let (rules, line) = rules(&document.drawings(page)?.1, frame);
    let bold = votes.iter().filter(|(_, votes)| most(votes)).map(|(row, _)| *row).collect();
    let header = header_rows(&cells, line, &bold);
    let header_votes: Vec<bool> = header.iter().filter_map(|row| votes.get(row)).flatten().copied().collect();
    let columns = table["model"]["n_cols"].as_i64().filter(|count| *count > 0).unwrap_or_else(|| 1 + cells.iter().map(|cell| cell.col).max().unwrap_or(0));
    let column = |col: i64| -> Vec<Rect> { cells.iter().filter(|cell| cell.col == col && cell.colspan == 1 && !header.contains(&cell.row)).filter_map(|cell| cell.bbox).collect() };
    let source_size = middle(cells.iter().filter_map(|cell| cell.size).collect()).unwrap_or(DEFAULT_SIZE);
    let size = round(source_size.min(body_size.unwrap_or(source_size) * BODY_RATIO), 2);
    stats.insert("source_font_size", number(source_size, 2));
    let mut counts: HashMap<[u8; 3], usize> = HashMap::new();
    found.iter().for_each(|color| *counts.entry(*color).or_default() += 1);
    Ok(Ok(Look {
        size,
        header_bold: most(&header_votes),
        header_rows: header.last().copied().unwrap_or(0) + 1,
        aligns: (0..columns).map(|col| alignment(&column(col))).collect(),
        rules,
        padding: padding(&cells, source_size, size),
        // 一样多就用先出现的
        color: found.iter().copied().rev().max_by_key(|color| counts[color]).unwrap_or_default(),
    }))
}

/// 给引擎的一张表。没翻的格子照抄原文。
fn engine_table(table: &Value, frame: &Rect, look: &Look) -> Value {
    let cell = |cell: &Cell<'_>| {
        let align = if cell.colspan > 1 { "center" } else { usize::try_from(cell.col).ok().and_then(|col| look.aligns.get(col)).copied().unwrap_or("left") };
        object! {
            "row" => cell.row,
            "col" => cell.col,
            "rowspan" => cell.rowspan,
            "colspan" => cell.colspan,
            "text" => cell_markup(if cell.translation.is_empty() { cell.text } else { cell.translation }),
            "bold" => look.header_bold && cell.row < look.header_rows,
            "align" => align,
        }
    };
    object! {
        "id" => table["block_id"].as_str().unwrap_or_default(),
        "rect" => [frame.x0, frame.y0, frame.x1, frame.y1].into_iter().map(|side| number(side, 3)).collect::<Value>(),
        "fontSize" => look.size,
        "minFontSize" => number(look.size * MIN_SCALE, 2),
        "lineHeight" => LINE_HEIGHT,
        "padding" => object! { "x" => number((look.size * 0.4).max(2.0), 2), "y" => look.padding },
        "fill" => object! { "lineHeightMax" => MAX_LINE_HEIGHT, "paddingYMax" => number(look.padding.max(look.size * MAX_PADDING), 2) },
        "color" => look.color.iter().map(|part| number(f64::from(*part) / 255.0, 4)).collect::<Value>(),
        "rules" => look.rules.clone(),
        "headerRows" => look.header_rows,
        "nRows" => table["model"]["n_rows"].as_i64().unwrap_or(0),
        "nCols" => table["model"]["n_cols"].as_i64().unwrap_or(0),
        "cells" => Cell::all(table).iter().map(cell).collect::<Value>(),
    }
}

/// 有译文、原表有文字层的表（`tables.v1.json`）。
pub fn translated(tables: &Value) -> Vec<&Value> {
    let is_ready = |table: &&Value| table["result"]["status"].as_str() == Some("translated") && table["model"]["source_kind"].as_str() == Some("text_layer");
    let known = tables["schema"].as_str() == Some("tables.v1");
    tables["tables"].as_array().unwrap_or_default().iter().filter(|table| known && is_ready(table)).collect()
}

/// `positions`：原件第几页在译文 PDF 的第几页；`body_size`：译文正文的字号。引擎的输入输出放在 `work_dir`。
pub fn apply(document: &mut Document, tables: &[&Value], positions: &BTreeMap<usize, usize>, body_size: Option<f64>, engine: &Engine, work_dir: &Path) -> Result<Outcome, Failure> {
    fn broken(error: impl std::fmt::Display) -> Failure {
        Failure::new("table_overlay_failed", error.to_string())
    }
    let ids = document.page_ids().map_err(broken)?;
    let mut details: Vec<Object> = Vec::new();
    let mut sheets = Vec::new();
    // 第几条记录、译文 PDF 第几页、叠的是哪张
    let mut targets: Vec<(usize, usize, Placement)> = Vec::new();
    for table in tables {
        let model = &table["model"];
        let index = model["page_index"].as_i64().or(table["page_index"].as_i64()).and_then(|index| usize::try_from(index).ok());
        let mut stats = Object::new();
        stats.insert("block_id", table["block_id"].clone());
        let place = index.and_then(|index| Some((index, *positions.get(&index)?))).filter(|(_, position)| *position < ids.len());
        let looked = match (place, rect(&model["bbox"]).or_else(|| rect(&table["bbox"]))) {
            (None, _) => Err("page_not_rendered"),
            (Some((_, position)), _) if document.rotation(ids[position]) != 0 => Err("page_rotated"),
            (_, None) => Err("no_bbox"),
            (Some((page, position)), Some(frame)) => measure(document, ids[position], table, &frame, body_size, &mut stats).map_err(broken)?.map(|look| (page, position, frame, look)),
        };
        match looked {
            Err(why) => _ = stats.insert("skipped", why),
            Ok((page, position, frame, look)) => {
                let (width, height) = document.page_size(ids[position]);
                let sheet = sheets.len();
                let id = table["block_id"].as_str().unwrap_or_default().to_owned();
                targets.push((details.len(), position, Placement { sheet, page, id, rect: frame }));
                sheets.push(object! {
                    "index" => sheet as i64,
                    "width" => number(width, 3),
                    "height" => number(height, 3),
                    "tables" => Value::Array(vec![engine_table(table, &frame, &look)]),
                });
            }
        }
        details.push(stats);
    }
    let mut placements = Vec::new();
    if !sheets.is_empty() {
        let input = work_dir.join("table-input.json");
        let text = to_string(&object! { "schema" => "rpr_table_input_v1", "pages" => Value::Array(sheets) }, &Style::utf8(None));
        std::fs::create_dir_all(work_dir).and_then(|()| std::fs::write(&input, text)).map_err(broken)?;
        let run = engine.run_tables(&input, &work_dir.join("table-engine"))?;
        let entries = run.report["tables"].as_array().unwrap_or_default();
        if entries.len() != targets.len() {
            return Err(broken(format!("rpr-table reported {} tables, expected {}", entries.len(), targets.len())));
        }
        let mut pages = Vec::new();
        for ((detail, position, placement), entry) in targets.into_iter().zip(entries) {
            let stats = &mut details[detail];
            for key in ["font_size", "line_height", "padding_y"] {
                stats.insert(key, entry[key].clone());
            }
            stats.insert("height", number(entry["height"].as_f64().unwrap_or(0.0), 1));
            stats.insert("box_height", number(placement.rect.height(), 1));
            if entry["fits"].as_bool() != Some(true) {
                stats.insert("skipped", "does_not_fit");
                continue;
            }
            let frame = placement.rect;
            let lines = frame.pad(RULE_MARGIN, RULE_MARGIN);
            // 按字的中心擦：紧贴着表格的表注、正文不会跟着没
            document.erase(ids[position], &Erase { chars: vec![[frame.x0, frame.y0, frame.x1, frame.y1]], lines: vec![[lines.x0, lines.y0, lines.x1, lines.y1]] });
            pages.push(position);
            placements.push(placement);
        }
        if !pages.is_empty() {
            let over = Document::open(&run.overlay).and_then(|over| over.pick_pages(&placements.iter().map(|placement| placement.sheet).collect::<Vec<_>>()));
            overlay(document, &over.map_err(broken)?, &pages).map_err(broken)?;
        }
    }
    let mut summary = Object::new();
    summary.insert("tables", tables.len() as i64);
    summary.insert("tables_written", placements.len() as i64);
    summary.insert("details", details.into_iter().map(Value::from).collect::<Value>());
    summary.insert("body_font_size", body_size.map(Value::from).unwrap_or_default());
    Ok(Outcome { summary, placements })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn scripts_become_formulas_and_other_tags_go() {
        assert_eq!(cell_markup("10<sup>−3</sup> m<SUB>2</SUB>"), "10$^{-3}$ m$_{2}$");
        assert_eq!(cell_markup("25<sup>°</sup>C"), r"25$^{^{\circ}}$C");
        assert_eq!(cell_markup("<b>面积</b> a<sup>é</sup>"), "面积 aé");
        assert_eq!(cell_markup("p < 0.05"), "p < 0.05");
    }

    #[test]
    fn a_column_is_aligned_by_its_neatest_edge() {
        let cells = |edges: &[(f64, f64)]| edges.iter().map(|(x0, x1)| Rect::new(*x0, 0.0, *x1, 9.0)).collect::<Vec<_>>();
        assert_eq!(alignment(&cells(&[(10.0, 20.0), (10.5, 40.0)])), "left");
        assert_eq!(alignment(&cells(&[(10.0, 40.0), (30.0, 40.2)])), "right");
        assert_eq!(alignment(&cells(&[(10.0, 40.0), (20.0, 30.0)])), "center");
        assert_eq!(alignment(&cells(&[(10.0, 40.0)])), "left", "只有一格看不出来");
        assert_eq!(alignment(&cells(&[(10.0, 40.0), (17.0, 60.0)])), "left", "哪边都不齐");
    }

    fn cell(row: i64, is_header: bool) -> Cell<'static> {
        let top = row as f64 * 12.0;
        Cell { row, col: 0, rowspan: 1, colspan: 1, text: "x", translation: "", is_header, bbox: Some(Rect::new(0.0, top, 30.0, top + 9.0)), size: Some(9.0) }
    }

    #[test]
    fn header_rows_come_from_the_rule_then_bold_then_the_model() {
        let cells = [cell(0, true), cell(1, true), cell(2, false)];
        let cells: Vec<&Cell<'_>> = cells.iter().collect();
        assert_eq!(header_rows(&cells, Some(10.0), &[0, 1].into()), [0].into());
        assert_eq!(header_rows(&cells, None, &[0].into()), [0].into());
        assert_eq!(header_rows(&cells, None, &[0, 1, 2].into()), [0, 1].into(), "整张都粗看不出表头");
        assert_eq!(padding(&cells, 9.0, 9.0), 1.5);
        assert_eq!(padding(&cells[..1], 9.0, 9.0), DEFAULT_PADDING);
    }

    #[test]
    fn only_translated_tables_with_real_text_are_taken() {
        let table = |status: &str, kind: &str| object! { "result" => object! { "status" => status }, "model" => object! { "source_kind" => kind } };
        let tables = Value::Array(vec![table("translated", "text_layer"), table("failed", "text_layer"), table("translated", "image")]);
        assert_eq!(translated(&object! { "schema" => "tables.v1", "tables" => tables.clone() }).len(), 1);
        assert!(translated(&object! { "schema" => "tables.v2", "tables" => tables }).is_empty());
    }
}
