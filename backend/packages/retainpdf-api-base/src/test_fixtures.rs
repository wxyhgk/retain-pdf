//! 只给测试用的小工具：rust_api 和各领域包的测试都用，经 `test-fixtures` 特性打开，生产构建里没有。

use retainpdf_pdf::Document;

/// 一页、指定页面尺寸的最小 PDF（只有页面框，没有内容）。
pub fn minimal_pdf_bytes(width: i64, height: i64) -> Vec<u8> {
    assemble(&[
        "<< /Type /Catalog /Pages 2 0 R >>".to_string(),
        "<< /Type /Pages /Kids [3 0 R] /Count 1 >>".to_string(),
        format!("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 {width} {height}] >>"),
    ])
}

/// 每页写一行字（英文、数字）的 A4 PDF。
pub fn pdf_with_texts(texts: &[&str]) -> Vec<u8> {
    let kids: String = (0..texts.len()).map(|at| format!("{} 0 R ", at * 2 + 4)).collect();
    let mut objects = vec![
        "<< /Type /Catalog /Pages 2 0 R >>".to_string(),
        format!("<< /Type /Pages /Kids [{kids}] /Count {} >>", texts.len()),
        "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>".to_string(),
    ];
    for (at, text) in texts.iter().enumerate() {
        let content = format!("BT /F 24 Tf 72 742 Td ({text}) Tj ET");
        objects.push(format!(
            "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F 3 0 R >> >> /Contents {} 0 R >>",
            at * 2 + 5
        ));
        objects.push(format!("<< /Length {} >>\nstream\n{content}\nendstream", content.len()));
    }
    assemble(&objects)
}

/// 每页的字，页和页之间隔一个 `|`。
pub fn pdf_texts(bytes: &[u8]) -> String {
    let document = Document::parse(bytes.to_vec()).unwrap();
    let pages = document.page_ids().unwrap();
    let texts: Vec<_> = pages.into_iter().map(|page| document.text_page(page).unwrap().text().trim().to_string()).collect();
    texts.join("|")
}

fn assemble(objects: &[String]) -> Vec<u8> {
    let mut bytes = b"%PDF-1.4\n".to_vec();
    let mut offsets = vec![0usize];
    for (idx, object) in objects.iter().enumerate() {
        offsets.push(bytes.len());
        bytes.extend_from_slice(format!("{} 0 obj\n{}\nendobj\n", idx + 1, object).as_bytes());
    }
    let xref_offset = bytes.len();
    bytes.extend_from_slice(format!("xref\n0 {}\n", offsets.len()).as_bytes());
    bytes.extend_from_slice(b"0000000000 65535 f \n");
    for offset in offsets.iter().skip(1) {
        bytes.extend_from_slice(format!("{offset:010} 00000 n \n").as_bytes());
    }
    bytes.extend_from_slice(
        format!(
            "trailer\n<< /Size {} /Root 1 0 R >>\nstartxref\n{}\n%%EOF\n",
            offsets.len(),
            xref_offset
        )
        .as_bytes(),
    );
    bytes
}
