//! 要看 PDF 的加工：拆目录、拆符号表、找公式编号、恢复乱码、换算坐标。PDF 和认字模型都是假的。
mod fake_pdf;
mod support;

use fake_pdf::{at, FakeModel, FakePage, FakePdf};
use retainpdf_json::{array, object, Value};
use retainpdf_normalize::passes::formula_number_ocr::attach_formula_numbers_from_page_images;
use retainpdf_normalize::passes::formula_numbers::{attach_formula_numbers, attach_formula_numbers_from_pdf_text};
use retainpdf_normalize::passes::ocr_model::{no_model, OcrModel};
use retainpdf_normalize::passes::geometry::rescale_document_geometry_to_pdf;
use retainpdf_normalize::passes::pdf_text_recovery::recover_corrupted_pdf_text;
use retainpdf_normalize::passes::symbol_pages::split_symbol_blocks_with_text_layer;
use retainpdf_normalize::passes::toc_pages::{apply_toc_context, context_drafts, split_toc_blocks_with_text_layer};
use retainpdf_normalize::passes::toc_upgrade::{toc_upgrade_needs, upgrade_toc_blocks};
use support::*;

fn quiet(_: &str) {}

fn toc_document(bbox: [i64; 4]) -> Value {
    let mut document = json(
        r#"{"pages": [{"blocks": [
            {"block_id": "p001-b0000", "text": "Contents", "bbox": [60, 40, 200, 60], "sub_type": "heading", "layout_role": "heading",
             "structure_role": "heading", "metadata": {}, "policy": {"translate": true}, "content": {"kind": "text", "text": "Contents"}},
            {"block_id": "p001-b0001", "type": "text", "bbox": null, "text": "toc", "sub_type": "table_of_contents", "layout_role": "toc",
             "semantic_role": "unknown", "structure_role": "table_of_contents", "metadata": {}, "policy": {"translate": true},
             "lines": [], "segments": [], "content": {"kind": "text", "text": "toc"}}
        ]}], "derived": {}}"#,
    );
    *at(&mut document, "pages/0/blocks/1/bbox") = bbox.into_iter().collect();
    document
}

/// 一行一条：`(章号, 标题, 页码)`，每行往下 22 点。
fn toc_page(rows: &[(&str, &str, &str)]) -> FakePdf {
    let mut page = FakePage::new(420.0, 600.0);
    for (index, (number, title, label)) in rows.iter().enumerate() {
        let y = 100.0 + 22.0 * index as f64;
        for (x, text) in [(60.0, number), (90.0, title), (350.0, label)] {
            if !text.is_empty() {
                page.text(x, y, text, 11.0);
            }
        }
    }
    FakePdf(vec![page])
}

fn chapters() -> FakePdf {
    toc_page(&[("1", "Analyzing the Audience", "1"), ("2", "Avoiding Ambiguity", "3"), ("3", "Balancing Precision", "13"), ("4", "Summary", "20")])
}

fn with_role<'a>(document: &'a Value, role: &str) -> Vec<&'a Value> {
    blocks(document, 0).iter().filter(|block| block["structure_role"].as_str() == Some(role)).collect()
}

fn entry_texts(document: &Value) -> Vec<(&str, &str, &str)> {
    with_role(document, "toc_entry")
        .into_iter()
        .map(|block| {
            let text = |name: &str| block["metadata"][name].as_str().unwrap();
            (text("toc_entry_number"), text("toc_entry_title"), text("toc_entry_page_label"))
        })
        .collect()
}

#[test]
fn a_toc_block_becomes_one_block_per_entry_and_page_label() {
    let pdf = chapters();
    let mut document = toc_document([50, 80, 380, 180]);
    assert_eq!(split_toc_blocks_with_text_layer(&mut document, &pdf).unwrap(), 1);
    assert_eq!(
        entry_texts(&document),
        [
            ("1", "Analyzing the Audience", "1"),
            ("2", "Avoiding Ambiguity", "3"),
            ("3", "Balancing Precision", "13"),
            ("4", "Summary", "20"),
        ],
    );
    let entry = with_role(&document, "toc_entry")[0];
    assert_eq!(entry["text"].as_str(), Some("1 Analyzing the Audience"));
    let line = &entry["metadata"]["toc_entry_title_lines"][0];
    assert_eq!((line["text"].as_str(), line["baseline"].as_f64()), (Some("Analyzing the Audience"), Some(100.0)));
    // 页码小块跟在条目后面，定译就是页码本身。
    for (index, label) in with_role(&document, "toc_page_label").into_iter().enumerate() {
        let entry = &blocks(&document, 0)[1 + 2 * index];
        assert_eq!(label["bbox"], entry["metadata"]["toc_entry_page_bbox"]);
        assert_eq!(label["metadata"]["toc_page_label_entry_block_id"], entry["block_id"]);
        assert_eq!(label["metadata"]["fixed_translation"], label["text"]);
    }
    // 拆过的不再拆。
    assert_eq!(split_toc_blocks_with_text_layer(&mut document, &pdf).unwrap(), 0);
}

#[test]
fn text_that_only_looks_like_a_toc_is_left_whole() {
    let bullets = toc_page(&[("", "- item number one", ""), ("", "- item number two", ""), ("", "- item number three", ""), ("", "- item four", "")]);
    let few = toc_page(&[("", "Preface", "vii"), ("", "Introduction", "1")]);
    let jumping = toc_page(&[("", "Alpha", "281"), ("", "Beta", "28"), ("", "Gamma", "162"), ("", "Delta", "19"), ("", "Eta", "88")]);
    let blank = FakePdf(vec![FakePage::new(420.0, 600.0)]);
    for pdf in [bullets, few, jumping, blank] {
        let mut document = toc_document([50, 80, 380, 200]);
        let before = document.clone();
        assert_eq!(split_toc_blocks_with_text_layer(&mut document, &pdf).unwrap(), 0);
        assert_eq!(blocks(&document, 0).len(), blocks(&before, 0).len());
    }
}

#[test]
fn two_columns_and_leaders_are_read_column_by_column() {
    let mut page = FakePage::new(460.0, 700.0);
    let rows = [("Basics", "2", "Advanced topics", "40"), ("Setup", "5", "Tuning", "44"), ("Usage", "9", "Internals", "49"), ("Errors", "12", "Appendix A", "55")];
    for (index, (left, first, right, second)) in rows.iter().enumerate() {
        let y = 100.0 + 16.0 * index as f64;
        page.text(60.0, y, &format!("{left} . . . . . . . . {first}"), 10.0);
        page.text(240.0, y, &format!("{right} . . . . . . . . {second}"), 10.0);
    }
    let mut document = toc_document([50, 85, 420, 170]);
    split_toc_blocks_with_text_layer(&mut document, &FakePdf(vec![page])).unwrap();
    let got: Vec<(&str, &str)> = entry_texts(&document).into_iter().map(|(_, title, label)| (title, label)).collect();
    let left = rows.iter().map(|row| (row.0, row.1));
    assert_eq!(got, left.chain(rows.iter().map(|row| (row.2, row.3))).collect::<Vec<_>>());
}

#[test]
fn an_unchanged_draft_rebuilds_the_same_entries() {
    let pdf = chapters();
    let mut document = toc_document([50, 80, 380, 180]);
    split_toc_blocks_with_text_layer(&mut document, &pdf).unwrap();
    let (drafts, no_text) = context_drafts(&document, &pdf, None).unwrap();
    assert!(no_text.is_empty() && drafts.len() == 1);
    assert_eq!(drafts[0]["accepted"], Value::from(true));
    let mut rebuilt = document.clone();
    let contexts = [object! { "status" => "model", "effect" => "rebuild", "draft" => drafts[0].clone() }];
    assert_eq!(apply_toc_context(&mut rebuilt, &contexts).unwrap(), 1);
    assert_eq!(texts(&rebuilt, 0), texts(&document, 0));
    assert_eq!(entry_texts(&rebuilt), entry_texts(&document));
    assert_eq!(with_role(&rebuilt, "toc_entry")[0]["metadata"]["toc_entry_context_source"].as_str(), Some("model"));
}

#[test]
fn an_old_document_with_a_whole_toc_block_is_upgraded_once() {
    let mut document = toc_document([50, 80, 380, 180]);
    assert_eq!(toc_upgrade_needs(&document).unwrap().whole_blocks, 1);
    assert_eq!(upgrade_toc_blocks(&mut document, &chapters()).unwrap().split, 1);
    assert_eq!(entry_texts(&document).len(), 4);
    assert_eq!(toc_upgrade_needs(&document).unwrap().whole_blocks, 0);
}

#[test]
fn a_symbol_list_is_split_into_symbol_description_and_unit() {
    let rows = [
        ("A", "", "vehicle reference area, m", "2"),
        ("C", "D", "drag coefficient", ""),
        ("ρ", "0", "reference density, kg/m", "3"),
        ("L/D", "", "lift-to-drag ratio", ""),
        ("α", "", "angle of attack, deg", ""),
    ];
    let mut page = FakePage::new(420.0, 600.0);
    for (index, (symbol, sub, description, unit)) in rows.iter().enumerate() {
        let y = 100.0 + 14.0 * index as f64;
        page.text(60.0, y, symbol, 10.0);
        if !sub.is_empty() {
            page.script(y + 2.2, sub, 6.5);
        }
        page.text(110.0, y, "=", 10.0);
        page.text(125.0, y, description, 10.0);
        if !unit.is_empty() {
            page.script(y - 3.8, unit, 6.5);
        }
    }
    let pdf = FakePdf(vec![page]);
    let under = |heading: &str| {
        let mut document = toc_document([55, 88, 380, 160]);
        *at(&mut document, "pages/0/blocks/0/content/text") = heading.into();
        let block = at(&mut document, "pages/0/blocks/1");
        for role in ["sub_type", "structure_role", "semantic_role"] {
            *at(block, role) = "body".into();
        }
        *at(block, "layout_role") = "paragraph".into();
        document
    };
    let mut document = under("Nomenclature");
    assert_eq!(split_symbol_blocks_with_text_layer(&mut document, &pdf).unwrap(), 5);
    let entries: Vec<Vec<&str>> = blocks(&document, 0)[1..]
        .iter()
        .map(|block| ["symbol", "description", "unit"].map(|key| block["metadata"][&*format!("symbol_entry_{key}")].as_str().unwrap()).to_vec())
        .collect();
    assert_eq!(
        entries,
        [
            ["A", "vehicle reference area", "m2"],
            ["CD", "drag coefficient", ""],
            ["ρ0", "reference density", "kg/m3"],
            ["L/D", "lift-to-drag ratio", ""],
            ["α", "angle of attack", "deg"],
        ],
    );
    // 上面不是「符号表」这样的标题：不拆。
    assert_eq!(split_symbol_blocks_with_text_layer(&mut under("Results"), &pdf).unwrap(), 0);
}

/// 公式块在 PDF 里是 x 150–450、y 150–190；另可加别的块。
fn formulas(boxes: &[[i64; 4]]) -> Value {
    let block = |(index, bbox): (usize, &[i64; 4])| {
        object! {
            "block_id" => format!("p001-b{index:04}"),
            "reading_order" => index,
            "bbox" => bbox.iter().copied().collect::<Value>(),
            "text" => "a = b + c",
            "metadata" => object! {},
            "content" => object! { "kind" => "formula", "text" => "a = b + c" },
        }
    };
    let blocks: Value = boxes.iter().enumerate().map(block).collect();
    let mut document = object! {
        "pages" => array![object! { "page_index" => 0, "width" => 600.0, "height" => 800.0, "blocks" => blocks }],
        "derived" => object! {},
    };
    attach_formula_numbers(&mut document).unwrap();
    document
}

const FORMULA: [i64; 4] = [150, 150, 450, 190];

fn number_record(document: &Value, index: usize) -> Option<(&str, &str)> {
    let number = blocks(document, 0)[index]["content"].get("formula_number")?;
    Some((number["label"].as_str().unwrap(), number["source"].as_str().unwrap()))
}

#[test]
fn a_number_in_the_text_layer_beside_the_formula_is_found() {
    let pdf = |items: &[_]| FakePdf(vec![FakePage::new(600.0, 800.0).texts(items)]);
    let mut document = formulas(&[FORMULA]);
    assert_eq!(attach_formula_numbers_from_pdf_text(&mut document, &pdf(&[(520.0, 174.0, "(2.19)", 10.0)])).unwrap(), 1);
    assert_eq!(number_record(&document, 0), Some(("2.19", "pdf_text_layer")));
    // 不在同一行；不像编号。
    for item in [(520.0, 300.0, "(2.19)", 10.0), (500.0, 174.0, "where", 10.0)] {
        let mut document = formulas(&[FORMULA]);
        assert_eq!(attach_formula_numbers_from_pdf_text(&mut document, &pdf(&[item])).unwrap(), 0);
        assert_eq!(number_record(&document, 0), None);
    }
}

fn scanned(ink: &[([f64; 4], &str)]) -> FakePdf {
    let mut page = FakePage::new(600.0, 800.0);
    page.ink = ink.iter().map(|(bbox, text)| (*bbox, text.to_string())).collect();
    FakePdf(vec![page])
}

/// 截图认编号，返回补了几个和统计。
fn read_scan(document: &mut Value, pdf: &FakePdf) -> (usize, Value) {
    let model = FakeModel::of(pdf);
    let load = || Ok(&model as &dyn OcrModel);
    let attached = attach_formula_numbers_from_page_images(document, pdf, &load, &quiet).unwrap();
    (attached, document["derived"]["formula_numbers"].get("ocr_crop").cloned().unwrap_or(Value::Null))
}

#[test]
fn a_number_on_a_scanned_page_is_read_from_the_picture() {
    let right = [520.0, 162.0, 556.0, 178.0];
    let left = [60.0, 162.0, 96.0, 178.0];
    let mut document = formulas(&[FORMULA]);
    let (attached, summary) = read_scan(&mut document, &scanned(&[(right, "(2.19)")]));
    assert_eq!((attached, number_record(&document, 0)), (1, Some(("2.19", "ocr_crop"))));
    assert_json(&summary, r#"{"pages": 1, "formulas": 1, "rejected": {}}"#);
    // 右边空着才看左边。
    let mut document = formulas(&[FORMULA]);
    read_scan(&mut document, &scanned(&[(left, "(A.1)")]));
    assert_eq!(number_record(&document, 0), Some(("A.1", "ocr_crop")));

    let beside_text: &[([f64; 4], &str)] = &[([470.0, 162.0, 486.0, 178.0], "(2)"), ([490.0, 162.0, 580.0, 178.0], "where x is")];
    let list_marker: &[([f64; 4], &str)] = &[(left, "(1)"), ([500.0, 162.0, 580.0, 178.0], "c = d")];
    for (ink, reason) in [(beside_text, "crowded"), (&[(right, "by Eq.")], "not_a_number"), (list_marker, "not_a_number")] {
        let mut document = formulas(&[FORMULA]);
        let (attached, summary) = read_scan(&mut document, &scanned(ink));
        assert_eq!((attached, number_record(&document, 0)), (0, None));
        assert_eq!(summary["rejected"][reason], Value::from(1), "{summary:?}");
    }
    // 两个公式认到同一串字：都不要。
    let mut document = formulas(&[[150, 150, 450, 184], [150, 186, 450, 220]]);
    let (attached, summary) = read_scan(&mut document, &scanned(&[([520.0, 176.0, 556.0, 192.0], "(4)")]));
    assert_eq!((attached, &summary["rejected"]), (0, &json(r#"{"contested": 2}"#)));
}

#[test]
fn without_a_model_the_picture_step_is_skipped_and_recorded() {
    let mut document = formulas(&[FORMULA, [150, 250, 450, 290]]);
    let pdf = scanned(&[([520.0, 162.0, 556.0, 178.0], "(2.19)")]);
    assert_eq!(attach_formula_numbers_from_page_images(&mut document, &pdf, &no_model, &quiet).unwrap(), 0);
    assert_json(
        &document["derived"]["formula_numbers"]["ocr_crop"],
        r#"{"pages": 1, "formulas": 2, "rejected": {}, "skipped": "ocr_engine_unavailable"}"#,
    );
    // 有文字层的页、空白页不去加载模型。
    let with_text = FakePdf(vec![FakePage::new(600.0, 800.0).texts(&[(40.0, 60.0, "Some running head", 10.0)])]);
    for pdf in [with_text, scanned(&[])] {
        let mut document = formulas(&[FORMULA]);
        let load = || panic!("不该加载模型");
        assert_eq!(attach_formula_numbers_from_page_images(&mut document, &pdf, &load, &quiet).unwrap(), 0);
        assert!(document["derived"]["formula_numbers"].get("ocr_crop").is_none());
    }
}

#[test]
fn only_garbled_text_that_matches_the_text_layer_is_recovered() {
    let block = |text: &str| object! { "text" => text, "bbox" => array![15, 40, 400, 70] };
    let recover = |layer: &str, texts: &[&str]| {
        let pdf = FakePdf(vec![FakePage::new(500.0, 200.0).texts(&[(20.0, 60.0, layer, 12.0)])]);
        let blocks: Value = texts.iter().map(|text| block(text)).collect();
        let mut document = object! { "pages" => array![object! { "blocks" => blocks }] };
        (recover_corrupted_pdf_text(&mut document, &pdf).unwrap(), document)
    };
    let unrelated = "Unrelated \u{fffd} text from a different region.";
    let (count, document) = recover("The parameter beta determines the loss.", &["The parameter \u{fffd} determines the loss.", unrelated]);
    assert_eq!(count, 1);
    assert_eq!(texts(&document, 0), ["The parameter beta determines the loss.", unrelated]);
    // 文字层里那个符号本来就没有：换过去等于删掉它。
    let missing = "Let \u{fffd} be the training image here.";
    assert_eq!(recover("Let  be the training image here.", &[missing]).0, 0);
}

#[test]
fn boxes_are_scaled_to_the_pdf_page() {
    let mut document = formulas(&[[300, 300, 900, 380]]);
    *at(&mut document, "pages/0/width") = 1200.into();
    *at(&mut document, "pages/0/height") = 1600.into();
    let pdf = FakePdf(vec![FakePage::new(600.0, 800.0)]);
    rescale_document_geometry_to_pdf(&mut document, &pdf, &no_model, &quiet).unwrap();
    let page = &document["pages"][0];
    assert_eq!((page["width"].as_f64(), page["height"].as_f64()), (Some(600.0), Some(800.0)));
    assert!(retainpdf_normalize::py::eq(&page["blocks"][0]["bbox"], &json("[150, 150, 450, 190]")));
}

#[test]
fn a_draft_with_odd_boxes_is_written_back_as_python_does() {
    let pdf = chapters();
    let mut document = toc_document([50, 80, 380, 180]);
    split_toc_blocks_with_text_layer(&mut document, &pdf).unwrap();
    let (drafts, _) = context_drafts(&document, &pdf, None).unwrap();
    let rebuild = |edit: &dyn Fn(&mut Value)| {
        let (mut document, mut draft) = (document.clone(), drafts[0].clone());
        edit(&mut draft);
        let record = object! { "effect" => "rebuild", "draft" => draft };
        apply_toc_context(&mut document, &[record]).map(|_| document)
    };
    // 章号的框、整块的框不是四个数照样能写回；标题的框不行。
    let document = rebuild(&|draft| *at(draft, "fragments/0/bbox") = array![60, 90, 70]).unwrap();
    assert!(retainpdf_normalize::py::eq(&blocks(&document, 0)[1]["metadata"]["toc_entry_number_bbox"], &array![60, 90, 70]));
    rebuild(&|draft| *at(draft, "region") = array![50, 80, 380]).unwrap();
    let error = rebuild(&|draft| *at(draft, "fragments/1/bbox") = array![60, 90, 70]).unwrap_err();
    assert_eq!((error.kind, error.message.as_str()), ("ValueError", "not enough values to unpack (expected 4, got 3)"));
}
