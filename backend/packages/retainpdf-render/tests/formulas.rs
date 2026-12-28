use retainpdf_pdf::{restore_regions, Document, Picturing, Region};
use retainpdf_render::formulas::{failed, Placed};
use retainpdf_render::rect::Rect;

/// 一页 200×300 只有这段内容。
fn document(content: &str) -> Document {
    let pdf = format!(
        "%PDF-1.7\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Count 1/Kids[3 0 R]>>endobj\n\
         3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 300]/Contents 4 0 R/Resources<</Font<</F 5 0 R>>>>>>endobj\n\
         4 0 obj<</Length {}>>stream\n{content}\nendstream endobj\n\
         5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Courier/Encoding/WinAnsiEncoding>>endobj\ntrailer<</Root 1 0 R>>",
        content.len()
    );
    Document::parse(pdf.into_bytes()).unwrap()
}

fn block(id: &str, top: f64, text: &str) -> Placed {
    Placed { id: id.into(), page: 0, bbox: Some(Rect::new(10.0, top, 190.0, top + 40.0)), text: text.into() }
}

#[test]
fn visible_latex_points_back_to_its_block() {
    let output = document(r"BT /F 10 Tf 20 270 Td (\\frac{a}{b}) Tj ET BT /F 10 Tf 20 170 Td (x_{9}) Tj ET BT 3 Tr /F 10 Tf 20 70 Td (\\sqrt{c}) Tj ET");
    let blocks = [block("a", 10.0, r"value $\frac{a} {b}$"), block("b", 110.0, "没有这段字"), block("c", 210.0, r"$\sqrt{c}$")];
    let found = failed(&output, &blocks, &[]).unwrap();
    assert_eq!(found.keys().collect::<Vec<_>>(), ["a", "b"], "一个按字找、一个按框找；隐形的不算");
    assert_eq!(found["a"].names(), ["visible_latex"]);
}

#[test]
fn formulas_the_engine_gave_up_on_are_found_by_source() {
    let blocks = [block("a", 10.0, r"$\bad {x}$ 价格 $22"), block("b", 110.0, "")];
    let found = failed(&document(""), &blocks, &[r"\bad{x}", ""]).unwrap();
    assert_eq!(found["a"].names(), ["mathjax_failed"]);
    assert_eq!(found.len(), 1);
}

#[test]
fn a_region_of_the_original_covers_the_output() {
    let original = document("1 0 0 rg 0 0 200 300 re f");
    let mut output = document("0 0 1 rg 0 0 200 300 re f");
    let regions = [Region { page: 0, source_page: 0, bbox: [20.0, 30.0, 60.0, 50.0] }, Region { page: 4, source_page: 0, bbox: [0.0, 0.0, 9.0, 9.0] }];
    assert_eq!(restore_regions(&mut output, &original, &regions).unwrap(), 1);
    let image = output.picture(output.page_ids().unwrap()[0], &Picturing::default()).unwrap();
    let at = |x: usize, y: usize| &image.data[(y * image.width + x) * image.channels..][..3];
    assert_eq!((at(40, 40), at(40, 60), at(70, 40)), (&[255, 0, 0][..], &[0, 0, 255][..], &[0, 0, 255][..]));
}
