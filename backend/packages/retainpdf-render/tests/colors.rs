use retainpdf_pdf::Document;
use retainpdf_render::colors::{sample_colors, Colors, Sample, BLACK, WHITE};
use retainpdf_render::rect::Rect;

/// 一页 200×300 只有这段内容。
fn colors(content: &str, bbox: Rect, background: bool, title: bool) -> Colors {
    let pdf = format!(
        "%PDF-1.7\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Count 1/Kids[3 0 R]>>endobj\n\
         3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 300]/Contents 4 0 R/Resources<</Font<</F 5 0 R>>>>>>endobj\n\
         4 0 obj<</Length {}>>stream\n{content}\nendstream endobj\n\
         5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Courier>>endobj\ntrailer<</Root 1 0 R>>",
        content.len()
    );
    let document = Document::parse(pdf.into_bytes()).unwrap();
    let page = document.page_ids().unwrap()[0];
    sample_colors(&document, page, &[Sample { bbox, background, title }]).unwrap()[0]
}

const BOX: Rect = Rect::new(20.0, 100.0, 120.0, 140.0);

#[test]
fn a_dark_panel_gets_white_text() {
    let panel = "0 0 0.4 rg 10 150 120 60 re f";
    assert_eq!(colors(panel, BOX, true, false), Colors { background: [0.0, 0.0, 0.4], text: WHITE });
    assert_eq!(colors(panel, BOX, false, false), Colors { background: WHITE, text: BLACK }, "没要就不取");
    // 黄色有两个分量是满的，也是色块
    assert_eq!(colors("1 1 0 rg 10 150 120 60 re f", BOX, true, false), Colors { background: [1.0, 1.0, 0.0], text: BLACK });
}

#[test]
fn text_keeps_the_colour_of_the_source() {
    let words = "1 0 0 rg BT /F 10 Tf 25 170 Td (red words) Tj ET 0 g BT /F 10 Tf 25 20 Td (black elsewhere) Tj ET";
    assert_eq!(colors(words, BOX, true, false), Colors { background: WHITE, text: [1.0, 0.0, 0.0] });
}

#[test]
fn a_title_drawn_as_shapes_is_read_from_the_pixels() {
    let bars = "0 0.6 0 rg 30 165 6 20 re f 45 165 6 20 re f 60 165 6 20 re f";
    assert_eq!(colors(bars, BOX, true, true), Colors { background: WHITE, text: [0.0, 0.6, 0.0] });
    assert_eq!(colors(bars, BOX, true, false).text, BLACK);
}
