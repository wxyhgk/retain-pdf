//! 画原文的图：没有内嵌的标准字体也要画出字来，不然裁出来的插图缺字。

use retainpdf_normalize::source_pdf::SourcePdf;
use retainpdf_pdf::Document;

fn dark(font: &str, text: &str) -> usize {
    let content = format!("BT /F 60 Tf 20 30 Td ({text}) Tj ET");
    let pdf = format!(
        "%PDF-1.7\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Count 1/Kids[3 0 R]>>endobj\n\
         3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 100 100]/Contents 4 0 R/Resources<</Font<</F 5 0 R>>>>>>endobj\n\
         4 0 obj<</Length {}>>stream\n{content}\nendstream endobj\n\
         5 0 obj<</Type/Font/Subtype/Type1/BaseFont/{font}>>endobj\ntrailer<</Root 1 0 R>>",
        content.len()
    );
    let source = SourcePdf::new(Document::parse(pdf.into_bytes()).unwrap()).unwrap();
    let image = source.render(0, 1.0, None).unwrap();
    image.data.chunks(3).filter(|pixel| pixel[0] < 100).count()
}

#[test]
fn 没内嵌的标准字体也画得出字() {
    for font in ["Times-Roman", "Helvetica-Bold", "Courier", "Arial,Italic"] {
        assert!(dark(font, "A") > 100, "{font}");
    }
    // Symbol 里 W 是 Ω，\345 是 ∑
    assert!(dark("Symbol", "W") > 100);
    assert!(dark("Symbol", "\\345") > 100);
    // ZapfDingbats 里 4 是 ✔
    assert!(dark("ZapfDingbats", "4") > 100);
}
