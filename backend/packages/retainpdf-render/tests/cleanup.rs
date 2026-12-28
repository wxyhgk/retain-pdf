use retainpdf_pdf::{Document, Ref};
use retainpdf_render::analysis::{analyze, strip_hidden_layers, PageKind};
use retainpdf_render::cleanup::{plan_page, Action, Item, Skip};
use retainpdf_render::rect::{tidy, Rect};

/// 一页 200×300，内容由用例给；`/I` 是一张小图，`/F` 是内置字体。
fn page(content: &str) -> (Document, Ref) {
    let pdf = format!(
        "%PDF-1.7\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Count 1/Kids[3 0 R]>>endobj\n\
         3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 300]/Contents 4 0 R/Resources<</XObject<</I 5 0 R>>/Font<</F 6 0 R>>>>>>endobj\n\
         4 0 obj<</Length {}>>stream\n{content}\nendstream endobj\n\
         5 0 obj<</Subtype/Image/Width 1/Height 1/ColorSpace/DeviceGray/BitsPerComponent 8/Length 1>>stream\nx\nendstream endobj\n\
         6 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj\ntrailer<</Root 1 0 R>>",
        content.len()
    );
    let document = Document::parse(pdf.into_bytes()).unwrap();
    let page = document.page_ids().unwrap()[0];
    (document, page)
}

fn item(id: &str, bbox: [f64; 4], action: Action) -> Item {
    Item { id: id.into(), bbox: Rect::new(bbox[0], bbox[1], bbox[2], bbox[3]), action, may_cover: true }
}

const TEXT: &str = "BT /F 12 Tf 20 200 Td (hello world) Tj ET";

#[test]
fn text_goes_and_the_formula_inside_stays() {
    let (document, page) = page(TEXT);
    let items = [item("a", [15.0, 85.0, 120.0, 105.0], Action::Strip), item("f", [50.0, 90.0, 60.0, 100.0], Action::Protect)];
    let plan = plan_page(&document, page, &items, &[Rect::new(0.0, 0.0, 10.0, 10.0)]);
    // 坐标换成左下角原点；公式四边各让 1 点，切开的块只放宽左右
    assert_eq!(
        plan.remove,
        [
            Rect::new(14.0, 195.0, 121.0, 199.0),
            Rect::new(14.0, 199.0, 50.0, 211.0),
            Rect::new(60.0, 199.0, 121.0, 211.0),
            Rect::new(14.0, 211.0, 121.0, 215.0),
        ]
    );
    assert_eq!(plan.keep, [Rect::new(49.0, 199.0, 61.0, 211.0), Rect::new(0.0, 290.0, 10.0, 300.0)]);
    assert_eq!((plan.skip, plan.cover.len()), (None, 0));
}

#[test]
fn pages_that_must_not_be_touched() {
    let (document, id) = page(TEXT);
    let away = [item("a", [100.0, 250.0, 180.0, 290.0], Action::Strip)];
    assert_eq!(plan_page(&document, id, &away, &[]).skip, Some(Skip::NoTextOverlap));
    let on_text = [item("a", [15.0, 85.0, 120.0, 105.0], Action::Strip)];
    let (document, id) = page(&format!("q 200 0 0 300 0 0 cm /I Do Q {TEXT}"));
    assert_eq!(plan_page(&document, id, &on_text, &[]).skip, Some(Skip::VisualBackground));
    // 没有要擦的，什么都不做
    assert_eq!(plan_page(&document, id, &[item("a", [15.0, 85.0, 120.0, 105.0], Action::Leave)], &[]), Default::default());
}

#[test]
fn lines_under_a_small_block_need_a_cover() {
    let (document, page) = page(&format!("{TEXT} 20 198 m 100 198 l S"));
    let mut items = [item("b", [15.0, 85.0, 120.0, 105.0], Action::Strip), item("a", [15.0, 85.0, 120.0, 105.0], Action::Strip)];
    assert_eq!(plan_page(&document, page, &items, &[]).cover, ["a", "b"]);
    items[1].may_cover = false;
    assert_eq!(plan_page(&document, page, &items, &[]).cover, ["b"]);
}

#[test]
fn scans_are_told_apart_and_lose_their_hidden_text() {
    let scan = "q 200 0 0 300 0 0 cm /I Do Q";
    let kind = |content: &str| {
        let (document, page) = page(content);
        analyze(&document, page).kind
    };
    assert_eq!(kind(TEXT), PageKind::EditableText);
    assert_eq!(kind(scan), PageKind::ScanImage);
    let (mut document, page) = page(&format!("{scan} BT 3 Tr /F 12 Tf 20 200 Td (hidden) Tj ET 0 Tr {TEXT}"));
    assert_eq!(analyze(&document, page).kind, PageKind::PseudoEditableScan);
    assert_eq!(strip_hidden_layers(&mut document, &[page]), 1);
    let text: String = document.text_runs(page).unwrap().into_iter().map(|run| run.text).collect();
    assert_eq!(text, "hello world");
    // 文字页不动
    assert_eq!(strip_hidden_layers(&mut document, &[page]), 0);
}

#[test]
fn tidy_drops_specks_and_repeats() {
    let rect = |x: f64, y: f64| Rect::new(x, y, x + 10.0, y + 10.0);
    assert_eq!(tidy([rect(5.0, 20.0), rect(0.0, 5.0), rect(5.01, 20.0), Rect::new(0.0, 0.0, 0.5, 0.5)]), [rect(0.0, 5.0), rect(5.0, 20.0)]);
}
