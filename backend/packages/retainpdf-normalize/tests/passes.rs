//! 不看 PDF 的加工：去重复、目录行、估行、夹回页内、公式编号。
mod support;

use retainpdf_json::{array, object, Value};
use retainpdf_normalize::passes::estimated_lines::{build_lines, build_segments};
use retainpdf_normalize::passes::formula_number_ocr::parse_ocr_number;
use retainpdf_normalize::passes::formula_numbers::{
    attach_formula_numbers, latex_tag_number, parse_number_text, repair_formula_number_separators, Number,
};
use retainpdf_normalize::passes::formula_tokens::protect_inline_formulas;
use retainpdf_normalize::passes::page_bounds::clamp_page_overflow;
use retainpdf_normalize::passes::repeated_text::{collapse_repeated_blocks, collapse_repeated_text, record_repeated_text, Run};
use retainpdf_normalize::passes::toc::{build_toc_entries, parse_toc_line};
use retainpdf_normalize::passes::unicode::{is_alpha, nfc, nfkc};
use support::*;

const SENTENCE: &str = "Where was the ball before the garden?";

fn run(text: &str, count: usize) -> Run {
    Run { text: text.into(), count }
}

#[test]
fn repeated_lines_keep_one_copy_and_the_text_around_them() {
    let text = format!("Anna got the ball.\n{}Tom \n\n{}The end.", "Tom放下的帽子\n".repeat(533), format!("{SENTENCE}\n").repeat(98));
    let (cleaned, runs) = collapse_repeated_text(&text).unwrap();
    assert_eq!(cleaned, format!("Anna got the ball.\nTom放下的帽子\nTom \n\n{SENTENCE}\nThe end."));
    assert_eq!(runs, [run("Tom放下的帽子", 533), run(SENTENCE, 98)]);
    // 中间夹着空行也算连着。
    let (cleaned, runs) = collapse_repeated_text(&format!("{}The end.", format!("{SENTENCE}\n\n").repeat(20))).unwrap();
    assert_eq!((cleaned, runs), (format!("{SENTENCE}\n\nThe end."), vec![run(SENTENCE, 20)]));
    // 两行一组轮着来。
    let (cleaned, runs) = collapse_repeated_text(&format!("Start.{}", "\nAnna went home.\nTom stayed there.".repeat(40))).unwrap();
    assert_eq!(cleaned, "Start.\nAnna went home.\nTom stayed there.");
    assert_eq!(runs, [run("Anna went home. Tom stayed there.", 40)]);
}

#[test]
fn a_phrase_repeated_inside_one_line_is_kept_once() {
    for unit in ["the result of the model ", "模型的结果是这样，"] {
        let (cleaned, runs) = collapse_repeated_text(&format!("Before: {}after.", unit.repeat(60))).unwrap();
        assert_eq!(cleaned, format!("Before: {unit}after."));
        assert_eq!(runs.len(), 1);
        assert_eq!(runs[0].count, 60);
    }
}

#[test]
fn ordinary_text_is_returned_untouched() {
    for text in [
        format!("{SENTENCE}\n").repeat(9),
        format!("{SENTENCE}\nAnna went home.\n").repeat(9),
        format!("Chapter 1 {}12", ". ".repeat(200)),
        format!("Chapter 1 {}12", "……".repeat(80)),
        format!(r"Chapter 1 ${}$ 12", r"\cdots ".repeat(60)),
        format!("Card number {}", "X".repeat(400)),
        "Yes\n".repeat(40),
        "0.00\n".repeat(40),
        String::new(),
    ] {
        assert_eq!(collapse_repeated_text(&text).unwrap(), (text, vec![]));
    }
}

#[test]
fn only_prose_blocks_are_cleaned_and_the_document_says_which_page() {
    let block = |label: &str| object! { "block_label" => label, "block_content" => format!("{SENTENCE}\n").repeat(50) };
    let blocks = array![block("table"), block("display_formula"), block("something_new")];
    let (same, collapsed) = collapse_repeated_blocks(&blocks).unwrap();
    assert_eq!((Value::from(same), collapsed.len()), (blocks, 0));

    let (cleaned, collapsed) = collapse_repeated_blocks(&array![block("text")]).unwrap();
    assert_eq!(cleaned[0]["block_content"], Value::from(format!("{SENTENCE}\n")));
    let metadata: Value = collapsed[&0].clone().into();
    assert_eq!(metadata["repeated_text_collapsed"]["removed_count"], Value::from(49));
    let mut document = object! {
        "pages" => array![
            object! { "page_index" => 0, "blocks" => array![] },
            object! { "page_index" => 1, "blocks" => array![object! { "metadata" => metadata }] },
        ],
    };
    let summary = record_repeated_text(&mut document).unwrap();
    assert_json(&summary, r#"{"pages": [2], "block_count": 1, "removed_count": 49}"#);
    assert_eq!(document["derived"]["repeated_text"], summary);
}

#[test]
fn a_numbered_line_ending_in_a_page_number_is_a_toc_line() {
    let parsed = parse_toc_line("3 Thermochemistry output from Gaussian 8").unwrap().unwrap();
    assert_json(&parsed, r#"{"number": "3", "title": "Thermochemistry output from Gaussian", "page_label": "8", "level": 1}"#);
    assert_eq!(parse_toc_line("The final energy is evaluated in 2 steps").unwrap(), None);
}

#[test]
fn two_column_toc_lines_are_read_column_by_column() {
    let texts = ["1 Left first 1", "4 Right first 4", "2 Left second 2", "5 Right second 5", "3 Left third 3", "6 Right third 6"];
    let line = |index: usize| {
        let (x0, y) = ([50.0, 300.0][index % 2], 100.0 + 20.0 * (index / 2) as f64);
        object! { "bbox" => array![x0, y, x0 + 190.0, y + 12.0] }
    };
    let entries = build_toc_entries(&(0..6).map(line).collect(), &texts.map(String::from)).unwrap();
    let numbers: Vec<&str> = entries.iter().map(|entry| entry["number"].as_str().unwrap()).collect();
    assert_eq!(numbers, ["1", "2", "3", "4", "5", "6"]);
    assert_eq!(entries[5]["order_index"], Value::from(5));
}

fn body_lines(bbox: Value, text: &str) -> Vec<Value> {
    build_lines(&bbox, &build_segments(text, "text").unwrap(), text, "text", "text", "body").unwrap()
}

#[test]
fn tall_blocks_are_split_into_estimated_lines_and_single_lines_are_not() {
    let text = "Since $ \\hat{S}_1 = \\hat{\\sigma} $ and $ \\hat{S}_2 = \\hat{i} $, a molecule with either a plane or a center \
                of symmetry is optically inactive. However, an $ S_n $ axis of any order rules out optical activity.";
    let lines = body_lines(array![33.481, 147.93, 397.785, 171.92], text);
    assert_eq!(lines.len(), 2);
    assert!(lines.iter().all(|line| line["bbox_precision"].as_str() == Some("synthetic_wrap")));
    assert_eq!((&lines[0]["bbox"][1], &lines[1]["bbox"][3]), (&Value::from(147.93), &Value::from(171.92)));
    // 两行高、但文字一行放得下：多半是字号大的单行。
    let text = "Chapter 12 Symmetry Operations and the Optical Activity of Chiral Molecules in Solution";
    assert_eq!(body_lines(array![40.0, 100.0, 560.0, 122.0], text).len(), 1);
    let lines = body_lines(array![10.0, 20.0, 210.0, 80.0], "First provider line\nSecond provider line");
    assert!(lines.len() == 2 && lines[1]["bbox_precision"].as_str() == Some("synthetic_newline"));
}

#[test]
fn more_lines_than_the_block_is_tall_stay_inside_the_block() {
    let lines = body_lines(array![312.0, 174.0, 891.0, 776.0], &"同一句\n".repeat(712));
    assert_eq!(lines.len(), 712);
    assert_eq!((&lines[0]["bbox"][1], &lines[711]["bbox"][3]), (&Value::from(174.0), &Value::from(776.0)));
}

#[test]
fn formulas_inside_text_are_swapped_for_tokens() {
    let (text, tokens) = protect_inline_formulas("Let $x_1$ be the input.").unwrap();
    assert_eq!(tokens.len(), 1);
    assert_eq!(text, format!("Let ${}$ be the input.", tokens[0].placeholder));
    assert!(tokens[0].formula.contains("x_1"));
}

fn overflowing(bbox: [i64; 4]) -> Value {
    let bbox: Value = bbox.into_iter().collect();
    let part = object! { "bbox" => bbox.clone(), "text" => "x" };
    let block = object! {
        "bbox" => bbox.clone(),
        "geometry" => object! { "bbox" => bbox.clone() },
        "lines" => array![object! { "bbox" => bbox, "spans" => array![part.clone()] }],
        "segments" => array![part],
        "metadata" => object! {},
    };
    object! { "pages" => array![object! { "width" => 600.0, "height" => 800.0, "blocks" => array![block] }], "derived" => object! {} }
}

#[test]
fn boxes_a_little_past_the_page_edge_are_pulled_back() {
    let mut document = overflowing([500, 100, 602, 130]);
    assert_eq!(clamp_page_overflow(&mut document).unwrap(), 1);
    let block = &document["pages"][0]["blocks"][0];
    let clamped = json("[500, 100, 600.0, 130]");
    for part in [block, &block["geometry"], &block["lines"][0], &block["lines"][0]["spans"][0], &block["segments"][0]] {
        assert!(retainpdf_normalize::py::eq(&part["bbox"], &clamped), "{:?}", part["bbox"]);
    }
    assert_json(&block["metadata"]["page_overflow_clamped"]["original_bbox"], "[500, 100, 602, 130]");
    assert_eq!(document["derived"]["page_overflow_clamped_block_count"], Value::from(1));
    // 超出 30（页宽的 5%）多半是单位错了，留给校验报出来；本来就在页内的不碰。
    for bbox in [[500, 100, 630, 130], [10, 10, 600, 800]] {
        let mut document = overflowing(bbox);
        let before = document.clone();
        assert_eq!(clamp_page_overflow(&mut document).unwrap(), 0);
        assert_eq!(document, before);
    }
}

fn number(text: &str, label: &str) -> Option<Number> {
    Some(Number { text: text.into(), label: label.into() })
}

#[test]
fn numbers_are_read_from_latex_from_blocks_and_from_ocr() {
    assert_eq!(latex_tag_number(r"a \tag{3}").unwrap(), number("(3)", "3"));
    assert_eq!(latex_tag_number(r"a = b \tag*{(A.1)}").unwrap(), number("(A.1)", "A.1"));
    assert_eq!(latex_tag_number("a = b").unwrap(), None);
    assert_eq!(parse_number_text("(2.19)", true).unwrap(), number("(2.19)", "2.19"));
    assert_eq!(parse_number_text("by Eq. 1.2", false).unwrap(), None);
    for (text, wanted, label) in [
        ("(1.3a)", "(1.3a)", "1.3a"),
        ("（3.4）", "（3.4）", "3.4"),
        ("(5·7)", "(5.7)", "5.7"),
        ("( 5. 7 )", "(5.7)", "5.7"),
        ("(57)", "(57)", "57"),
        // 点没认出来：先记着。
        ("(5,20)", "(5 20)", "5 20"),
    ] {
        assert_eq!(parse_ocr_number(text).unwrap(), number(wanted, label), "{text}");
    }
    for text in ["5.7", "[4]", "(a)", "(x+y)", "(5.7", "by Eq. (5.7)", "(5.7) where", ""] {
        assert_eq!(parse_ocr_number(text).unwrap(), None, "{text}");
    }
}

/// 一份 1200 × 1600 的 Paddle 结果；`(标签, 框, 内容)`。
fn page(blocks: &[(&str, [i64; 4], &str)]) -> Value {
    let block = |(label, bbox, text): &(&str, [i64; 4], &str)| {
        object! { "block_label" => *label, "block_bbox" => bbox.iter().copied().collect::<Value>(), "block_content" => *text }
    };
    let result = object! { "width" => 1200, "height" => 1600, "parsing_res_list" => blocks.iter().map(block).collect::<Value>() };
    let payload = object! {
        "layoutParsingResults" => array![object! {
            "prunedResult" => result,
            "markdown" => object! { "text" => "", "images" => object! {} },
        }],
        "dataInfo" => object! { "pages" => array![object! { "width" => 1200, "height" => 1600 }], "type" => "paddle" },
    };
    adapt(&payload)
}

/// 每个公式配到的编号。
fn labels(document: &Value) -> Vec<Option<&str>> {
    let formulas = blocks(document, 0).iter().filter(|block| block["content"]["kind"].as_str() == Some("formula"));
    formulas.map(|block| block["content"].get("formula_number").and_then(|number| number["label"].as_str())).collect()
}

const TEXT: &str = "Body text of the paragraph.";

#[test]
fn a_number_block_is_attached_to_the_formula_on_its_row_both_ways() {
    let mut document = page(&[
        ("text", [100, 200, 1100, 300], TEXT),
        ("display_formula", [400, 320, 800, 380], "E = m c^{2}"),
        ("formula_number", [1020, 335, 1100, 365], "(2.19)"),
        ("text", [100, 400, 1100, 500], TEXT),
    ]);
    let (formula, number) = (&blocks(&document, 0)[1], &blocks(&document, 0)[2]);
    let mut expected = json(r#"{"text": "(2.19)", "label": "2.19", "source": "layout_block", "in_latex": false}"#);
    expected.as_object_mut().unwrap().insert("block_id", number["block_id"].clone());
    assert_eq!(formula["content"]["formula_number"], expected);
    assert_eq!(number["content"]["number_of_block_id"], formula["block_id"]);
    // 再配一遍什么都不变。
    let before = document.clone();
    attach_formula_numbers(&mut document).unwrap();
    assert_eq!(document, before);
}

#[test]
fn numbers_go_to_their_own_row_and_column_and_unclear_ones_are_left() {
    let formula = "display_formula";
    let number = "formula_number";
    // 下面的公式更宽、横向离编号更近，照样跟同一行的。
    let document = page(&[
        (formula, [500, 300, 700, 340], "a = b"),
        (number, [1020, 305, 1100, 335], "(1)"),
        (formula, [300, 350, 950, 450], "c = d"),
        (number, [1020, 385, 1100, 415], "(2)"),
    ]);
    assert_eq!(labels(&document), [Some("1"), Some("2")]);
    // 两栏：左栏的编号贴着右栏的公式，还是配左栏的。
    let document = page(&[
        ("text", [80, 100, 580, 300], TEXT),
        (formula, [150, 320, 400, 380], "a = b"),
        (number, [520, 335, 580, 365], "(1)"),
        ("text", [80, 400, 580, 600], TEXT),
        ("text", [620, 100, 1120, 300], TEXT),
        (formula, [640, 320, 980, 380], "c = d"),
        (number, [1060, 335, 1120, 365], "(2)"),
        ("text", [620, 400, 1120, 600], TEXT),
    ]);
    assert_eq!(labels(&document), [Some("1"), Some("2")]);
    // 夹在两个公式正中间；一个公式两个编号；写的不是编号。
    for (blocks, reason) in [
        (
            vec![
                (formula, [400, 300, 800, 340], "a = b"),
                (number, [1020, 333, 1100, 357], "(1)"),
                (formula, [400, 350, 800, 390], "c = d"),
            ],
            r#"{"ambiguous": 1}"#,
        ),
        (
            vec![
                (formula, [400, 300, 800, 420], r"a = b \\ c = d"),
                (number, [1020, 310, 1100, 340], "(1)"),
                (number, [1020, 380, 1100, 410], "(2)"),
            ],
            r#"{"formula_contested": 2}"#,
        ),
        (
            vec![(formula, [400, 320, 800, 380], "a = b"), (number, [900, 335, 1100, 365], "by Eq. 1.2")],
            r#"{"not_a_number": 1}"#,
        ),
    ] {
        let document = page(&blocks);
        assert!(labels(&document).iter().all(Option::is_none));
        assert_json(&document["derived"]["formula_numbers"]["unpaired_number_blocks"], reason);
    }
}

/// 一页上按阅读顺序排的公式，每个带一个编号。
fn numbered(source: &str, labels: &[&str]) -> Value {
    let block = |(index, label): (usize, &&str)| {
        let number = object! { "text" => format!("({label})"), "label" => *label, "source" => source, "in_latex" => false };
        object! {
            "block_id" => format!("p001-b{index:04}"),
            "reading_order" => index,
            "content" => object! { "kind" => "formula", "text" => "x", "formula_number" => number },
        }
    };
    let mut counts = object! {};
    counts.as_object_mut().unwrap().insert(source, labels.len());
    object! {
        "pages" => array![object! { "blocks" => labels.iter().enumerate().map(block).collect::<Value>() }],
        "derived" => object! { "formula_numbers" => object! { "numbered" => counts, "repaired" => 0 } },
    }
}

#[test]
fn a_missing_dot_is_restored_when_the_neighbours_fit() {
    type Case = (&'static str, &'static [&'static str], (usize, usize), &'static [Option<&'static str>]);
    let cases: [Case; 8] = [
        (
            "ocr_crop",
            &["5.6", "57", "5 8", "59", "510", "5.11"],
            (4, 0),
            &[Some("5.6"), Some("5.7"), Some("5.8"), Some("5.9"), Some("5.10"), Some("5.11")],
        ),
        ("ocr_crop", &["6.46a", "646b", "6.47"], (1, 0), &[Some("6.46a"), Some("6.46b"), Some("6.47")]),
        ("ocr_crop", &["6.54", "71", "7.2"], (1, 0), &[Some("6.54"), Some("7.1"), Some("7.2")]),
        ("ocr_crop", &["5-36", "537", "5-38"], (1, 0), &[Some("5-36"), Some("5-37"), Some("5-38")]),
        // 接不上：截图认出来的去掉，编号块读出来的照原样留着。
        ("ocr_crop", &["5.6", "58", "5.9"], (0, 1), &[Some("5.6"), None, Some("5.9")]),
        ("layout_block", &["5.6", "58", "5.9"], (0, 0), &[Some("5.6"), Some("58"), Some("5.9")]),
        ("ocr_crop", &["5 20"], (0, 1), &[None]),
        ("pdf_text_layer", &["5.6", "57", "5.8"], (0, 0), &[Some("5.6"), Some("57"), Some("5.8")]),
    ];
    for (source, given, counts, wanted) in cases {
        let mut document = numbered(source, given);
        assert_eq!(repair_formula_number_separators(&mut document).unwrap(), counts, "{given:?}");
        assert_eq!(labels(&document), wanted);
        assert_eq!(repair_formula_number_separators(&mut document).unwrap(), (0, 0), "第二遍不该再动");
    }
}

#[test]
fn unicode_tables_match_python() {
    assert_eq!(nfkc("ﬁ①Ａ㎡"), "fi1Am2");
    assert_eq!(nfc("e\u{301}\u{1100}\u{1161}\u{11a8}"), "é각");
    assert!(is_alpha('中') && is_alpha('ß') && !is_alpha('1') && !is_alpha('_'));
}
