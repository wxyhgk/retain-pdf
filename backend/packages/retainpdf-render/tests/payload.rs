use retainpdf_json::{parse, Value};
use retainpdf_pdf::Document;
use retainpdf_render::page::Page;
use retainpdf_render::payload::payload;

/// 一页 300×400，正文 10 点，第一行缩进 20 点。
fn document() -> Document {
    let content = "BT /F 10 Tf 40 360 Td (Hello there my friend) Tj -20 -14 Td (this is the second row) Tj 0 -14 Td (and the third row here) Tj ET";
    let pdf = format!(
        "%PDF-1.7\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Count 1/Kids[3 0 R]>>endobj\n\
         3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 400]/Contents 4 0 R/Resources<</Font<</F 5 0 R>>>>>>endobj\n\
         4 0 obj<</Length {}>>stream\n{content}\nendstream endobj\n\
         5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Courier>>endobj\ntrailer<</Root 1 0 R>>",
        content.len()
    );
    Document::parse(pdf.into_bytes()).unwrap()
}

fn made(items: &str) -> (Vec<Value>, Value) {
    let items = parse(items).unwrap().as_array().unwrap().to_vec();
    let made = payload(&document(), &[Page::new(0, items).unwrap()]).unwrap();
    (made.translations.into_iter().map(Value::from).collect(), made.profile)
}

const SOURCE: &str = "Hello there my friend this is the second row and the third row here";

#[test]
fn a_paragraph_brings_its_size_indent_and_cover() {
    let item = format!(
        r#"{{"item_id":"b1","block_idx":3,"block_type":"text","layout_role":"paragraph","semantic_role":"body","bbox":[18,28,170,75],"source_text":"{SOURCE}","translated_text":"你好，朋友","lines":[]}}"#
    );
    let (items, profile) = made(&format!("[{item}]"));
    assert_eq!(items[0]["translated_text"].as_str(), Some("你好，朋友"));
    assert_eq!(items[0]["page_idx"].as_i64(), Some(0), "没写页号就补上");
    assert_eq!(items[0]["source_font_size_pt"].as_f64(), Some(10.0));
    assert_eq!(items[0]["first_line_indent_pt"].as_f64(), Some(20.0));
    let cover = profile["pages"]["0"]["items"]["b1"]["bbox"].as_array().unwrap();
    assert!(cover[0].as_f64().unwrap() < 18.0 && cover[3].as_f64().unwrap() > 75.0);
}

#[test]
fn a_title_without_a_text_layer_is_sized_to_its_box() {
    let title = r#"[{"item_id":"t","block_type":"title","layout_role":"title","semantic_role":"title","bbox":[20,200,280,220],"source_text":"A Short Title","translated_text":"短标题","lines":[]}]"#;
    let size = made(title).0[0]["source_font_size_pt"].as_f64().unwrap();
    assert!((15.0..=20.0).contains(&size), "{size}");
}

/// 接续组的两块，`extra` 加在第二块上。
fn halves(second: &str, extra: &str) -> Vec<Value> {
    let half = |id: &str, text: &str, extra: &str| {
        format!(
            r#"{{"item_id":"{id}","block_type":"text","layout_role":"paragraph","bbox":[20,200,120,240],"source_text":"x","translated_text":"{text}","continuation_group":"g","translation_unit_member_ids":["a","b"],"lines":[]{extra}}}"#
        )
    };
    made(&format!("[{},{}]", half("a", "前半 end", ""), half("b", second, extra))).0
}

#[test]
fn a_paragraph_split_over_columns_is_joined() {
    let joined = halves("start 后半", "");
    assert_eq!(joined[1]["flow"]["text"].as_str(), Some("前半 end start 后半"));
    assert_eq!(joined[1]["flow"]["index"].as_i64(), Some(1));
    assert_eq!(halves("后半", "")[0]["flow"]["text"].as_str(), Some("前半 end后半"), "挨着汉字不加空格");
    assert!(halves("", "").iter().all(|item| item["flow"].is_null()), "有一块没有译文就不接");
    assert!(halves("后半", r#","translation_unit_formula_before":"x=1""#).iter().all(|item| item["flow"].is_null()), "中间夹着公式不接");
}
