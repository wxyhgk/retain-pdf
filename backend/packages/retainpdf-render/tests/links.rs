use std::collections::BTreeMap;

use retainpdf_pdf::Document;
use retainpdf_render::links::{relocate, Block};
use retainpdf_render::rect::Rect;

/// 一页 200×300 写一行字（用 `ActualText` 给出中文），`links` 是标注数组里的内容。
fn page(shown: &str, meaning: &str, y: f64, links: &str) -> Document {
    let meaning: String = meaning.encode_utf16().map(|unit| format!("{unit:04X}")).collect();
    let content = format!("/Span <</ActualText <FEFF{meaning}>>> BDC BT /F 10 Tf 20 {y} Td ({shown}) Tj ET EMC");
    let pdf = format!(
        "%PDF-1.7\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Count 1/Kids[3 0 R]>>endobj\n\
         3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 300]/Contents 4 0 R/Annots[{links}]/Resources<</Font<</F 6 0 R>>>>>>endobj\n\
         4 0 obj<</Length {}>>stream\n{content}\nendstream endobj\n\
         6 0 obj<</Type/Font/Subtype/Type1/BaseFont/Courier>>endobj\ntrailer<</Root 1 0 R>>",
        content.len()
    );
    Document::parse(pdf.into_bytes()).unwrap()
}

fn block(translated: bool) -> Block {
    Block { page: 0, id: "p1".into(), bbox: Rect::new(10.0, 80.0, 190.0, 220.0), group: String::new(), translated }
}

/// 盖住原文 `Fig. 3` 里的 `Fig.`（每个字宽 6 点）。
const LINK: &str = "<</Subtype/Link/Rect[43 197 69 209]/Dest(figure.3)>>";

#[test]
fn a_link_follows_its_words_into_the_translation() {
    let source = page("see Fig. 3 now", "see Fig. 3 now", 200.0, LINK);
    let mut output = page("xx3xxxx3", "见图3表3图3", 100.0, LINK);
    let positions = BTreeMap::from([(0, 0)]);
    let result = relocate(&mut output, &source, &[block(true)], &positions).unwrap();
    assert_eq!((result.moved, result.unchanged, result.unresolved.len()), (1, 0, 0));
    let links = output.links(output.page_ids().unwrap()[0]);
    assert_eq!((links.len(), links[0].destination.as_str()), (1, "figure.3"));
    // 两处「图3」，挑离原来近的那处：第 6 个字
    assert!((links[0].bbox[0] - 50.0).abs() < 0.1 && (links[0].bbox[2] - 56.0).abs() < 0.1, "{:?}", links[0].bbox);
    assert!(links[0].bbox[1] > 190.0);
}

#[test]
fn links_without_a_match_stay_where_they_were() {
    let source = page("see Fig. 3 now", "see Fig. 3 now", 200.0, LINK);
    let positions = BTreeMap::from([(0, 0)]);
    let mut output = page("xx4", "见图4", 100.0, LINK);
    let result = relocate(&mut output, &source, &[block(true)], &positions).unwrap();
    assert_eq!((result.moved, result.unresolved[0].anchor.as_str()), (0, "Fig. 3"));
    // 没翻译的块，链接本来就在对的地方
    let result = relocate(&mut output, &source, &[block(false)], &positions).unwrap();
    assert_eq!((result.moved, result.unchanged), (0, 1));
    let links = output.links(output.page_ids().unwrap()[0]);
    assert_eq!(links[0].bbox, [43.0, 91.0, 69.0, 103.0]);
}
