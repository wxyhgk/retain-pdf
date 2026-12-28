//! 表格模型和给表格 agent 的结构初稿。
mod fake_pdf;
mod support;

use fake_pdf::{at, FakePage, FakePdf};
use retainpdf_json::{array, object, Value};
use retainpdf_normalize::tables::{
    build_table_model, content_kind, drop_caption_rows, fix_symbol_char, parse_html_grid, table_structure, table_text_lines, unescape,
};
use support::json;

fn html(rows: &[&[&str]]) -> String {
    let row = |row: &&[&str]| format!("<tr>{}</tr>", row.iter().map(|cell| format!("<td>{cell}</td>")).collect::<String>());
    format!("<table>{}</table>", rows.iter().map(row).collect::<String>())
}

/// 三列的表，每行往下 `step`。
fn three_columns(rows: &[[&str; 3]], step: f64) -> FakePdf {
    let mut page = FakePage::new(400.0, 300.0);
    for (index, row) in rows.iter().enumerate() {
        for (x, text) in [50.0, 160.0, 270.0].into_iter().zip(row).filter(|(_, text)| !text.is_empty()) {
            page.text(x, 100.0 + step * index as f64, text, 9.0);
        }
    }
    FakePdf(vec![page])
}

fn block(html: String, bottom: i64) -> Value {
    object! { "block_id" => "t", "page_index" => 0, "bbox" => array![40, 85, 390, bottom], "text" => html }
}

#[test]
fn spanning_cells_take_their_places() {
    let grid = parse_html_grid(
        "<table><tr><td rowspan='2'>Entry</td><td colspan='2'>Yield<sup>a</sup> (%)</td></tr>\
         <tr><td>A</td><td>B</td></tr><tr><td>1</td><td>92</td><td>80</td></tr></table>",
    )
    .unwrap();
    assert_eq!((grid.n_rows, grid.n_cols), (3, 3));
    let places: Vec<_> = grid.cells.iter().take(4).map(|cell| (cell.row, cell.col, cell.rowspan, cell.colspan)).collect();
    assert_eq!(places, [(0, 0, 2, 1), (0, 1, 1, 2), (1, 1, 1, 1), (1, 2, 1, 1)]);
    assert_eq!(grid.cells[1].ocr_text, "Yield<sup>a</sup> (%)");
}

#[test]
fn caption_and_footnote_rows_inside_the_table_are_dropped() {
    let mut grid = parse_html_grid(
        "<table><tr><td colspan='2'>Table 3 Optimisation of the conditions</td></tr><tr><td>Entry</td><td>Yield</td></tr>\
         <tr><td>1</td><td>92</td></tr><tr><td colspan='2'>a Isolated yield.</td></tr></table>",
    )
    .unwrap();
    assert_eq!(drop_caption_rows(&mut grid).unwrap().len(), 2);
    let left: Vec<_> = grid.cells.iter().map(|cell| (cell.row, cell.ocr_text.as_str())).collect();
    assert_eq!((grid.n_rows, left), (2, vec![(0, "Entry"), (0, "Yield"), (1, "1"), (1, "92")]));
}

#[test]
fn broken_html_never_fails() {
    for text in ["", "no table", "<table><tr><td", "<table><tr><td rowspan='999999999999999999999'>x</td></tr>", "<td>&#xD800;&bogus;</td><!-- <tr>"] {
        parse_html_grid(text).unwrap();
    }
    assert_eq!(unescape("&lt;&amp;&notit;&#8722;&#x2212;&bogus;&frac12").unwrap(), "<&¬it;−−&bogus;½");
}

#[test]
fn symbol_fonts_give_the_glyphs_seen_on_the_page() {
    let cases = [("ABCDEF+AdvP4C4E74", '\u{4}', '×'), ("AdvEls-ent5", '1', '°'), ("AdvPi1", 'D', 'Δ'),
        ("KMECPI+Universal-GreekwithMathPi", 'd', 'δ'), ("Times-Roman", 'D', 'D')];
    for (font, raw, shown) in cases {
        assert_eq!(fix_symbol_char(font, raw), shown, "{font}");
    }
}

#[test]
fn raised_small_text_is_a_superscript_and_tight_rows_stay_apart() {
    let mut page = FakePage::new(400.0, 300.0);
    page.text(50.0, 100.0, "Yield", 10.0);
    page.script(96.0, "a", 6.0);
    page.text(150.0, 100.0, "Entry", 10.0);
    page.text(50.0, 112.0, "92", 10.0);
    page.text(150.0, 112.0, "1", 10.0);
    // 竖着的水印不算。
    page.text(200.0, 112.0, "WATERMARK", 12.0);
    page.last("Helvetica", [0.0, -1.0]);
    let lines = table_text_lines(&FakePdf(vec![page]), 0, &array![40, 80, 300, 130]).unwrap();
    assert_eq!(lines.iter().map(|line| line.text()).collect::<Vec<_>>(), ["Yield<sup>a</sup> Entry", "92 1"]);
}

#[test]
fn cells_are_sorted_into_numbers_formulas_codes_and_text() {
    for (text, kind) in [
        ("92", "numeric"),
        ("−20", "numeric"),
        ("2.95 × 10<sup>5</sup>", "numeric"),
        ("CH<sub>2</sub>Cl<sub>2</sub>", "chemical"),
        ("SB-3", "code"),
        ("toluene", "text"),
        ("", "empty"),
    ] {
        assert_eq!(content_kind(text).unwrap(), kind, "{text}");
    }
}

#[test]
fn wrapped_cells_are_fine_but_merged_data_rows_are_flagged() {
    let wrapped = three_columns(
        &[
            ["Method", "Principle", "Limitations"],
            ["Wet sol-gel", "Particles are soaked in a", "Layer is often uneven;"],
            ["", "precursor solution and", "residual solvent may"],
            ["", "dried at low heat.", "react with the surface."],
            ["Dry route", "Fine powder is pressed", "Coverage is incomplete"],
            ["", "onto the particles.", "in most cases."],
        ],
        12.0,
    );
    let text = html(&[
        &["Method", "Principle", "Limitations"],
        &[
            "Wet sol-gel",
            "Particles are soaked in a precursor solution and dried at low heat.",
            "Layer is often uneven; residual solvent may react with the surface.",
        ],
        &["Dry route", "Fine powder is pressed onto the particles.", "Coverage is incomplete in most cases."],
    ]);
    let model = build_table_model(&block(text, 180), &wrapped, 0).unwrap();
    assert_eq!((&model["n_rows"], &model["issues"]), (&Value::from(3), &array![]));

    let merged = three_columns(
        &[["Batch", "Capacity", "Density"], ["B-01", "268.4", "1.92"], ["B-02", "265.9", "1.95"], ["B-03", "270.2", "1.89"]],
        16.0,
    );
    let text = html(&[&["Batch", "Capacity", "Density"], &["B-01 B-02", "268.4 265.9", "1.92 1.95"], &["B-03", "270.2", "1.89"]]);
    let model = build_table_model(&block(text, 160), &merged, 0).unwrap();
    assert!(model["issues"].as_array().unwrap().contains(&"row_swallows_rows".into()));
}

#[test]
fn the_draft_rebuilds_the_model_and_follows_edits() {
    let pdf = three_columns(
        &[
            ["Table 4", "Synthetic", "batches"],
            ["Batch", "Capacity", "Density"],
            ["B-01", "268.4", "1.92"],
            ["B-02", "265.9", "1.95"],
            ["B-03", "270.2", "1.89"],
        ],
        16.0,
    );
    let text = html(&[
        &["Table 4 Synthetic batches Batch", "Capacity", "Density"],
        &["B-01 B-02", "268.4 265.9", "1.92 1.95"],
        &["B-03", "270.2", "1.89"],
    ]);
    let block = block(text, 175);
    let model = build_table_model(&block, &pdf, 0).unwrap();
    let structure = table_structure(&block, &pdf, 0).unwrap().unwrap();
    let mut draft = structure.draft();
    let same = structure.rebuild(&draft).unwrap();
    for key in ["cells", "n_rows", "n_cols", "confidence", "skipped_lines", "issues", "bbox"] {
        assert_eq!(same[key], model[key], "{key}");
    }

    // 第一行字移出表格，并在一起的两行切开。
    assert_eq!(draft["row_lines"], json("[[0, 1], [2, 3], [4]]"));
    let cell = |index: usize| object! { "row" => index / 3, "col" => index % 3, "rowspan" => 1, "colspan" => 1, "ocr_text" => "" };
    for (key, value) in [
        ("row_lines", json("[[1], [2], [3], [4]]")),
        ("caption_lines", array![0]),
        ("cells", (0..12).map(cell).collect()),
        ("n_rows", 4.into()),
        ("header_rows", 1.into()),
    ] {
        draft.as_object_mut().unwrap().insert(key, value);
    }
    let rebuilt = structure.rebuild(&draft).unwrap();
    assert!(!rebuilt["issues"].as_array().unwrap().contains(&"row_swallows_rows".into()));
    assert_eq!(rebuilt["suspect_rows"], array![]);
    let row = |row: i64, key: &str| -> Vec<String> {
        let cells = rebuilt["cells"].as_array().unwrap().iter().filter(|cell| cell["row"] == Value::from(row));
        cells.map(|cell| cell[key].as_str().unwrap().into()).collect()
    };
    assert_eq!(row(2, "text"), ["B-02", "265.9", "1.95"]);
    assert_eq!(row(0, "role"), ["header"; 3]);
    assert_eq!(rebuilt["caption_lines"], array!["Table 4 Synthetic batches"]);
    let top = rebuilt["bbox"][1].as_f64().unwrap();
    assert!(85.0 < top && top < 106.0);

    // 初稿缺字段：报错，不崩。
    at(&mut draft, "cells/0").as_object_mut().unwrap().remove("row");
    assert_eq!(structure.rebuild(&draft).unwrap_err().kind, "KeyError");
}
