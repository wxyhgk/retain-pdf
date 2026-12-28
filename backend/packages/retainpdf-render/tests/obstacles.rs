use retainpdf_pdf::Document;
use retainpdf_render::obstacles::{scan, PageBlocks};
use retainpdf_render::rect::Rect;

fn page(content: &str) -> Document {
    let pdf = format!(
        "%PDF-1.7\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Count 1/Kids[3 0 R]>>endobj\n\
         3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 300]/Contents 4 0 R>>endobj\n\
         4 0 obj<</Length {}>>stream\n{content}\nendstream endobj\ntrailer<</Root 1 0 R>>",
        content.len()
    );
    Document::parse(pdf.into_bytes()).unwrap()
}

fn scanned(content: &str, blocks: &PageBlocks) -> retainpdf_json::Value {
    let document = page(content);
    let id = document.page_ids().unwrap()[0];
    scan(&document, id, blocks).unwrap()
}

fn numbers(value: &retainpdf_json::Value) -> Vec<f64> {
    value.as_array().unwrap().iter().map(|side| side.as_f64().unwrap()).collect()
}

#[test]
fn lines_carry_their_colour_width_and_clip() {
    let page = scanned("q 0 0 100 150 re W n 1 0 0 RG 2 w 10 10 m 150 10 l S Q 0 0 1 rg 20 200 m 60 200 60 240 20 240 c f", &PageBlocks::default());
    let drawings = page["drawings"].as_array().unwrap();
    assert_eq!(drawings.len(), 2);
    let line = &drawings[0];
    assert_eq!((line["type"].as_str(), line["width"].as_f64(), line["fill"].is_null()), (Some("s"), Some(2.0), true));
    assert_eq!((numbers(&line["rect"]), numbers(&line["clip"])), (vec![10.0, 290.0, 150.0, 290.0], vec![0.0, 150.0, 100.0, 300.0]));
    assert_eq!(numbers(&line["stroke"]), [1.0, 0.0, 0.0]);
    let curve = drawings[1]["polylines"].as_array().unwrap();
    assert_eq!((curve.len(), curve[0].as_array().unwrap().len()), (1, 9));
    assert_eq!((page["raster"].as_bool(), page["dense"].as_bool()), (Some(false), Some(false)));
}

#[test]
fn lines_inside_a_figure_become_one_box() {
    let blocks = PageBlocks { texts: Vec::new(), obstacles: vec![Rect::new(0.0, 100.0, 200.0, 200.0)] };
    let page = scanned("20 120 10 10 re f 50 150 20 20 re f 5 5 10 10 re f", &blocks);
    let drawings = page["drawings"].as_array().unwrap();
    assert_eq!(drawings.len(), 2);
    assert_eq!(numbers(&drawings[1]["rect"]), [20.0, 130.0, 70.0, 180.0]);
    assert_eq!(drawings[1]["synthetic"].as_str(), Some("obstacle-ink"));
}

#[test]
fn a_page_with_too_many_lines_is_given_as_coarse_ink() {
    let content: String = (0..2100).map(|n| format!("{} {} 3 3 re f ", 50 + n % 30, 100 + n / 30)).collect();
    let page = scanned(&content, &PageBlocks::default());
    assert_eq!(page["dense"].as_bool(), Some(true));
    let drawings = page["drawings"].as_array().unwrap();
    assert!(drawings.len() < 20 && drawings[0]["synthetic"].as_str() == Some("dense-ink"), "{}", drawings.len());
}
