//! 块的语义和取块；多数用例从 `test_block_class_consumers.py`、`test_translation_ocr_text_extractor.py` 搬来。
use retainpdf_blocks::hints::{continuation_hint, BodyRepair};
use retainpdf_blocks::items::{extract_text_items, TextItem};
use retainpdf_blocks::text_flow::classify_text_flow;
use retainpdf_blocks::Block;
use retainpdf_json::{array, object, Value};

fn document(blocks: Vec<Value>) -> Value {
    object! { "schema" => "normalized_document_v1", "pages" => array![object! { "blocks" => blocks }] }
}

fn block(text: &str, kind: &str, class: &str, translate: bool) -> Value {
    let role = if kind == "text" { ["paragraph", "body", "body"] } else { ["unknown", "unknown", ""] };
    object! {
        "block_class" => class, "content" => object! { "kind" => kind, "text" => text }, "bbox" => array![0, 0, 180, 20],
        "layout_role" => role[0], "semantic_role" => role[1], "structure_role" => role[2],
        "policy" => object! { "translate" => translate }, "source" => object! { "raw_type" => kind },
    }
}

fn with(mut block: Value, fields: &[(&str, Value)]) -> Value {
    for (key, value) in fields {
        block.as_object_mut().unwrap().insert(*key, value.clone());
    }
    block
}

fn extract(blocks: Vec<Value>) -> Vec<TextItem> {
    extract_text_items(&document(blocks), 0).unwrap()
}

fn roles(items: &[TextItem]) -> Vec<&str> {
    items.iter().map(|item| item.structure_role.as_str()).collect()
}

#[test]
fn canonical_fields_win_over_stale_legacy_ones() {
    let item = object! {
        "block_kind" => "text", "layout_role" => "paragraph", "semantic_role" => "body", "sub_type" => "display_formula",
        "tags" => array!["caption", "reference_entry"],
    };
    let block = Block::of(&item).unwrap();
    assert_eq!((block.kind(), block.class()), ("text", "body"));
    assert!(block.is_plain_bodylike() && !block.is_caption_like());
    assert!(!block.is_reference_entry_or_legacy().unwrap() && !block.is_rendered_reference_entry().unwrap());

    let legacy = object! { "block_type" => "text", "sub_type" => "display_formula" };
    assert_eq!(Block::of(&legacy).unwrap().class(), "formula");
}

#[test]
fn an_abstract_is_body_text_though_its_class_is_title() {
    let item = object! { "block_type" => "text", "layout_role" => "paragraph", "semantic_role" => "abstract" };
    let block = Block::of(&item).unwrap();
    assert_eq!(block.class(), "title");
    assert!(!block.is_title_like() && block.is_plain_bodylike());
}

#[test]
fn only_the_article_title_is_a_document_title() {
    let is_title = |item: Value| Block::of(&item).unwrap().is_document_title().unwrap();
    assert!(is_title(object! { "structure_role" => "document_title" }));
    assert!(is_title(object! { "sub_type" => "doc_title" }));
    assert!(is_title(object! { "raw_block_type" => "doc_title", "layout_role" => "", "block_class" => "unknown" }));
    assert!(!is_title(object! { "layout_role" => "heading", "sub_type" => "doc_title" }));
    assert!(!is_title(object! { "sub_type" => "paragraph_title" }));
}

/// 翻译和渲染对旧参考文献的认法不一样，两种都留着。
#[test]
fn translation_and_rendering_read_legacy_references_differently() {
    let ask = |item: Value| {
        let block = Block::of(&item).unwrap();
        (block.is_reference_entry_or_legacy().unwrap(), block.is_rendered_reference_entry().unwrap())
    };
    assert_eq!(ask(object! { "sub_type" => "reference_entry" }), (true, true));
    assert_eq!(ask(object! { "sub_type" => "ref_text" }), (true, false));
    assert_eq!(ask(object! { "sub_type" => "reference_entry", "content" => object! { "kind" => "text" } }), (true, false));
    assert_eq!(ask(object! { "sub_type" => "ref_text", "semantic_role" => "body" }), (false, false));
}

#[test]
fn an_explicit_policy_beats_a_stale_skip_tag() {
    let tags = [("tags", array!["skip_translation"])];
    assert_eq!(extract(vec![with(block("Body text", "text", "body", true), &tags)]).len(), 1);
    // 行间公式不翻，也收进来，渲染要用。
    let formula = &extract(vec![with(block("E = mc^2", "formula", "formula", false), &tags)])[0];
    assert_eq!((formula.block_class.as_str(), formula.policy_translate), ("formula", Some(false)));
}

#[test]
fn nothing_inside_an_algorithm_is_translated() {
    let children = [("blocks", array![block("Nested text", "text", "body", true)])];
    assert!(extract(vec![with(block("algorithm source", "code", "code", false), &children)]).is_empty());
    let nested = extract(vec![with(block("A list", "text", "body", true), &children)]);
    assert_eq!(nested.iter().map(|item| item.item_id.as_str()).collect::<Vec<_>>(), ["p001-b000", "p001-b000-i000"]);
}

#[test]
fn captions_follow_the_ocr_policy() {
    let caption = |role: &str, translate| {
        with(
            block("Table 1. Caption", "text", "caption", translate),
            &[("layout_role", "caption".into()), ("semantic_role", "metadata".into()), ("structure_role", role.into())],
        )
    };
    let wanted = ["table_caption", "image_caption", "code_caption", "figure_caption"];
    assert_eq!(roles(&extract(wanted.map(|role| caption(role, true)).to_vec())), wanted);
    assert!(extract(vec![caption("table_caption", false)]).is_empty());
}

#[test]
fn neighbouring_blocks_form_options_and_examples_and_indexes() {
    let at = |text: &str, top: i64| {
        with(
            block(text, "text", "body", true),
            &[
                ("bbox", array![10, top, 100, top + 10]),
                ("lines", array![object! { "bbox" => array![], "spans" => array![object! { "type" => "text", "content" => text }] }]),
            ],
        )
    };
    let items = extract(vec![
        at("%mem = 4GB", 0),
        at("Sets the amount of memory that this calculation may ever use in total", 12),
        at("Use an input like the following:", 40),
        at("1 2 Single", 55),
        at("opt -tight -x 3", 70),
        at("The rest of the section is ordinary prose and is much too long to be one.", 85),
    ]);
    assert_eq!(roles(&items), ["option_header", "option_description", "example_intro", "example_line", "example_line", "body"]);
    assert_eq!(items[0].metadata["pair_with"].as_str(), Some("p001-b001"));
    assert_eq!(items[3].metadata["structure_group"].as_str(), Some("example-002"));
    // 六条以上带符号的短行是索引，不翻。
    assert!(extract((0..6).map(|row| at("• entry", row * 12)).collect()).is_empty());
    assert_eq!(extract((0..5).map(|row| at("• entry", row * 12)).collect()).len(), 5);
}

#[test]
fn a_lost_theta_is_restored_from_its_surroundings() {
    let text = |text: &str| extract(vec![block(text, "text", "body", true)])[0].text.clone();
    assert_eq!(text("fixing the angle \u{8} = 30"), r"fixing the angle \theta = 30");
    assert_eq!(text("a\u{8}b"), "a b");
    assert_eq!(text("first  line\n\n second line"), "first line\nsecond line");
}

#[test]
fn broken_input_is_an_error_not_a_panic() {
    let message = |data: Value, page| extract_text_items(&data, page).unwrap_err().to_string();
    assert!(message(object! {}, 0).contains("expected normalized_document_v1"));
    assert!(message(document(vec![]), 3).contains("page_idx 3 out of range; total pages=1"));
    assert!(message(document(vec![Value::Int(3)]), 0).contains("'int' object has no attribute 'get'"));
}

#[test]
fn hints_are_filled_in() {
    let hint = continuation_hint(&object! { "group_id" => " g1 ", "role" => 3, "reading_order" => -5, "confidence" => 7 }).unwrap();
    let wanted = object! {
        "source" => "", "group_id" => "g1", "role" => "", "scope" => "", "reading_order" => -1, "confidence" => 1.0,
    };
    assert_eq!(hint, wanted);
    let repair = BodyRepair::of(&object! { "provider_body_repair_applied" => 1, "body_repair_role" => " Peer " }).unwrap();
    assert_eq!(repair, BodyRepair { applied: true, role: "peer".into(), peer_block_id: String::new() });
}

#[test]
fn lists_keep_their_lines() {
    assert_eq!(classify_text_flow("1. a\n2. b\n3. c", &Value::Null).unwrap(), "preserve_lines");
    assert_eq!(classify_text_flow("one line", &Value::Null).unwrap(), "flow");
}
