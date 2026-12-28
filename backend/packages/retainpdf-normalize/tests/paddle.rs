//! Paddle 和 GLM（GLM 先改成 Paddle 的样子再走同一条路）。
mod support;

use retainpdf_json::{array, object, Value};
use support::*;

/// 一页；块写成（标签，文字，框）。
fn page(blocks: &[(&str, &str, [i64; 4])], images: &[&str]) -> Value {
    let blocks: Vec<Value> = blocks
        .iter()
        .map(|(label, text, bbox)| {
            let bbox: Vec<Value> = bbox.iter().map(|side| Value::from(*side)).collect();
            object! { "block_label" => *label, "block_content" => *text, "block_bbox" => bbox }
        })
        .collect();
    let mut links = object! {};
    for path in images {
        links.as_object_mut().unwrap().insert((*path).to_owned(), "https://example.test/image");
    }
    object! {
        "prunedResult" => object! { "width" => 1200, "height" => 1600, "parsing_res_list" => blocks },
        "markdown" => object! { "text" => "", "images" => links },
    }
}

fn payload(pages: Vec<Value>) -> Value {
    let sizes: Vec<Value> = pages.iter().map(|_| json(r#"{"width": 1200, "height": 1600}"#)).collect();
    object! { "layoutParsingResults" => pages, "dataInfo" => object! { "pages" => sizes, "type" => "paddle" } }
}

fn one_page(blocks: &[(&str, &str, [i64; 4])], images: &[&str]) -> Value {
    adapt(&payload(vec![page(blocks, images)]))
}

/// 竖着排开的几块，返回各块的子类型。
fn sub_types(texts: &[(&str, &str)]) -> Vec<String> {
    let blocks: Vec<_> =
        (0..).zip(texts).map(|(row, (label, text))| (*label, *text, [100, 100 + row * 80, 900, 160 + row * 80])).collect();
    let document = one_page(&blocks, &[]);
    support::blocks(&document, 0).iter().map(|block| block["sub_type"].as_str().unwrap().to_owned()).collect()
}

#[test]
fn 各标签的角色和翻不翻译() {
    let document = one_page(
        &[
            ("text", "Body paragraph text.", [100, 100, 420, 160]),
            ("abstract", "Abstract paragraph text.", [100, 180, 420, 240]),
            ("paragraph_title", "Introduction", [100, 260, 420, 300]),
            ("vision_footnote", "Note: Values are averaged.", [100, 320, 420, 360]),
            ("footnote", "Ordinary provider footnote.", [100, 380, 420, 420]),
            ("aside_text", "arXiv", [10, 380, 40, 420]),
            ("display_formula", "$$x$$", [100, 440, 420, 480]),
        ],
        &[],
    );
    let found: Vec<_> = blocks(&document, 0)
        .iter()
        .map(|block| (block["structure_role"].as_str().unwrap(), block["policy"]["translate_reason"].as_str().unwrap()))
        .collect();
    assert_eq!(found[0], ("body", "provider_body_whitelist:body"));
    assert_eq!(found[1], ("body", "provider_body_whitelist:abstract"));
    assert_eq!(found[2], ("heading", "provider_heading_candidate"));
    assert_eq!(found[3], ("footnote", "provider_footnote_whitelist:vision_footnote"));
    assert_eq!(found[4], ("footnote", "provider_non_body:footnote"));
    assert_eq!(found[5].1, "provider_non_body:metadata");
    assert_eq!(found[6].1, "provider_non_text:formula");
}

#[test]
fn 开头像声明的短文字算元数据() {
    let found = sub_types(&[
        ("text", "The authors declare that they have no competing interests."),
        ("text", "Received: 6 April 2012 Accepted: 19 June 2012 Published: 18 July 2012"),
        ("text", "Cite this article as: Example Journal 2012, 6:70"),
        ("text", "DOI: 10.1000/xyz123"),
        ("text", "\u{2022} DOI: 10.1000/xyz123"),
        ("text", "Open Access"),
        ("text", "Normal body paragraph should remain in body classification."),
        ("text", "The appendix also references doi: 10.1000/xyz123 inside a longer explanatory sentence."),
        ("text", "Keywords: Cognitive dysfunction, Hypertension, Dementia, Tanzania"),
    ]);
    assert_eq!(found, ["metadata", "metadata", "metadata", "metadata", "metadata", "metadata", "body", "body", "body"]);
}

#[test]
fn 参考文献标题留原文别的小标题都翻译() {
    let found = sub_types(&[
        ("paragraph_title", "Competing interests"),
        ("paragraph_title", "Acknowledgements"),
        ("paragraph_title", "Funding"),
        ("paragraph_title", "References"),
        ("paragraph_title", "Bibliography"),
        ("paragraph_title", "Introduction"),
    ]);
    assert_eq!(found, ["heading", "heading", "heading", "metadata", "metadata", "heading"]);
}

#[test]
fn 图注表注按文字分() {
    let found = sub_types(&[
        ("figure_title", "Figure 3: Overall pipeline."),
        ("figure_title", "Table note: Results improve after reranking."),
        ("figure_title", r#"<div style="text-align:center">TABLE 5: Results</div>"#),
    ]);
    assert_eq!(found, ["figure_caption", "table_caption", "table_caption"]);
}

#[test]
fn 紧挨着的图注和图互相指() {
    let path = "imgs/img_in_image_box_100_200_900_700.png";
    let document = one_page(
        &[("image", "", [100, 200, 900, 700]), ("figure_title", "Figure 1. Adjacent caption.", [100, 720, 900, 780])],
        &[path],
    );
    let [image, caption] = blocks(&document, 0) else { panic!("应有两块") };
    let id = format!("page-1/{path}");
    assert_eq!(image["content"]["asset_id"].as_str(), Some(&*id));
    assert_eq!(document["assets"][&*id]["uri"].as_str(), Some(&*format!("md/images/page-1/{path}")));
    assert_eq!(document["assets"][&*id]["caption"].as_str(), Some("Figure 1. Adjacent caption."));
    assert_eq!(caption["metadata"]["caption_target_block_id"], image["block_id"]);
    assert_eq!(caption["metadata"]["caption_target_direction"].as_str(), Some("previous"));
    assert_eq!(caption["content"]["related_block_ids"], array![image["block_id"].clone()]);
    assert_eq!(image["content"]["caption_block_ids"], array![caption["block_id"].clone()]);
}

#[test]
fn 夹在两张图中间的图注不绑() {
    let document = one_page(
        &[
            ("image", "", [100, 100, 400, 400]),
            ("figure_title", "Figure 2. Ambiguous panels.", [100, 420, 900, 470]),
            ("image", "", [600, 100, 900, 400]),
        ],
        &["imgs/img_in_image_box_100_100_400_400.png", "imgs/img_in_image_box_600_100_900_400.png"],
    );
    let [left, caption, right] = blocks(&document, 0) else { panic!("应有三块") };
    assert!(caption["content"].get("related_block_ids").is_none());
    assert!(left["content"].get("caption").is_none() && right["content"].get("caption").is_none());
}

#[test]
fn 表里嵌的图和外框里的图都收() {
    let paths = ["imgs/a.png", "imgs/b.png"];
    let document = one_page(&[("table", r#"<img src="imgs/a.png" /><img src="imgs/b.png" />"#, [100, 200, 900, 800])], &paths);
    assert_json(&blocks(&document, 0)[0]["content"]["asset_ids"], r#"["page-1/imgs/a.png", "page-1/imgs/b.png"]"#);

    let crops = ["imgs/img_in_image_box_92_217_1187_1113.jpg", "imgs/img_in_image_box_128_311_1018_749.jpg"];
    let document = one_page(&[("image", "", [92, 217, 1187, 1113])], &crops);
    assert_eq!(blocks(&document, 0)[0]["content"]["asset_ids"].as_array().unwrap().len(), 2);
}

#[test]
fn 不同页的同名图是两个资源() {
    let one = || page(&[("header_image", r#"<img src="imgs/h.png" />"#, [100, 10, 300, 80])], &["imgs/h.png"]);
    let document = adapt(&payload(vec![one(), one()]));
    let ids: Vec<_> = document["assets"].as_object().unwrap().iter().map(|(id, _)| id.to_owned()).collect();
    assert_eq!(ids, ["page-1/imgs/h.png", "page-2/imgs/h.png"]);
}

#[test]
fn 正文里的公式切成段() {
    let document = one_page(&[("text", "Before $$E = mc^2$$, then $ _2 $ after.", [100, 100, 900, 160])], &[]);
    let segments: Vec<_> = blocks(&document, 0)[0]["segments"]
        .as_array()
        .unwrap()
        .iter()
        .map(|segment| (segment["type"].as_str().unwrap(), segment["text"].as_str().unwrap()))
        .collect();
    assert_eq!(segments.iter().map(|(kind, _)| *kind).collect::<Vec<_>>(), ["text", "inline_formula", "text", "inline_formula", "text"]);
    assert_eq!((segments[1].1, segments[3].1), ("E = mc^2", "_2"));
}

#[test]
fn 目录块拆出条目() {
    let text = "1 Introduction ..... 1\n2 Foundations of Density Functional Theory ..... 11\n2.1 Hohenberg-Kohn Theorem ..... 11";
    let document = one_page(&[("content", text, [100, 200, 780, 290])], &[]);
    let block = &blocks(&document, 0)[0];
    assert_eq!(block["semantic_role"].as_str(), Some("table_of_contents"));
    assert_eq!(block["content"]["text_flow"].as_str(), Some("preserve_lines"));
    let entry = &block["content"]["toc_entries"][1];
    assert_eq!((entry["number"].as_str(), entry["page_label"].as_str()), (Some("2"), Some("11")));
    assert_eq!(entry["title"].as_str(), Some("Foundations of Density Functional Theory"));
}

const COLUMNS: [(&str, &str, [i64; 4]); 5] = [
    ("text", "left support text", [100, 100, 360, 160]),
    ("text", "left merged text absorbed from right column", [100, 220, 380, 300]),
    ("text", "", [760, 220, 1040, 300]),
    ("text", "right support text", [760, 360, 1040, 430]),
    ("text", "another right support text", [760, 480, 1040, 550]),
];

#[test]
fn 被左栏吞掉的右栏文字拆回去() {
    let mut raw = page(&COLUMNS, &[]);
    raw.get_mut("prunedResult").unwrap().as_object_mut().unwrap().insert("model_settings", json(r#"{"enable_body_repair": true}"#));
    let document = adapt(&payload(vec![raw]));
    assert_eq!(texts(&document, 0)[1..3], ["left merged text absorbed", "from right column"]);
    let [_, absorber, peer, ..] = blocks(&document, 0) else { panic!("应有五块") };
    assert_eq!(absorber["metadata"]["body_repair_role"].as_str(), Some("absorber"));
    assert_eq!(peer["metadata"]["body_repair_peer_block_id"], absorber["block_id"]);
    assert_json(&document["pages"][0]["metadata"]["body_repair_block_ids"], r#"["p001-b0001", "p001-b0002"]"#);
}

#[test]
fn 没开修复时只标出来() {
    let document = one_page(&COLUMNS, &[]);
    assert_eq!(texts(&document, 0)[1], "left merged text absorbed from right column");
    let metadata = &document["pages"][0]["metadata"];
    assert_eq!(metadata["body_repair_pair_count"].as_i64(), Some(0));
    assert_eq!(metadata["text_missing_but_bbox_present_count"].as_i64(), Some(1));
}

/// 每块写（页，组，跨页组，组内次序）。
fn grouped(groups: &[(usize, &str, &str, Option<i64>)]) -> Value {
    let mut pages = [Vec::new(), Vec::new()];
    for (row, (page, group, global, order)) in (0..).zip(groups) {
        pages[*page].push(object! {
            "block_label" => "text",
            "block_content" => format!("Paragraph number {row} here."),
            "block_bbox" => array![100, 100 + row * 80, 900, 160 + row * 80],
            "group_id" => *group,
            "global_group_id" => *global,
            "block_order" => order.map_or(Value::Null, Value::from),
        });
    }
    adapt(&payload(pages.into_iter().map(|blocks| object! { "prunedResult" => object! { "parsing_res_list" => blocks } }).collect()))
}

#[test]
fn 同组的块连成一段() {
    let document = grouped(&[(0, "12", "", Some(0)), (0, "12", "", Some(1)), (0, "", "global-A", Some(0)), (1, "", "global-A", Some(1))]);
    let hint = |page: usize, order: usize| &blocks(&document, page)[order]["continuation_hint"];
    assert_eq!((hint(0, 0)["scope"].as_str(), hint(0, 0)["role"].as_str()), (Some("intra_page"), Some("head")));
    assert_eq!(hint(0, 1)["role"].as_str(), Some("tail"));
    assert_eq!(hint(0, 0)["group_id"], hint(0, 1)["group_id"]);
    assert_eq!((hint(0, 2)["scope"].as_str(), hint(0, 2)["role"].as_str()), (Some("cross_page"), Some("head")));
    assert_eq!(hint(1, 0)["role"].as_str(), Some("tail"));

    let unordered = grouped(&[(0, "x", "", None), (0, "x", "", Some(1))]);
    assert_eq!(blocks(&unordered, 0)[0]["continuation_hint"]["source"].as_str(), Some(""));
}

#[test]
fn 页数对不上时用每页自己的尺寸() {
    let mut raw = payload(vec![page(&[], &[]), page(&[], &[])]);
    raw.as_object_mut().unwrap().insert("dataInfo", json(r#"{"pages": [{"width": 999, "height": 999}]}"#));
    raw.as_object_mut().unwrap().insert("_meta", json(r#"{"source": "paddle_jsonl"}"#));
    let document = adapt(&raw);
    assert_eq!((document["pages"][0]["width"].as_f64(), document["pages"][1]["height"].as_f64()), (Some(1200.0), Some(1600.0)));
}

#[test]
fn 智谱的结果洗干净并写明来源() {
    let document = adapt(&json(
        r##"{"model": "GLM-OCR", "data_info": {"num_pages": 1, "pages": [{"width": 1200, "height": 1600}]}, "layout_details": [[
            {"index": 1, "label": "text", "native_label": "text", "bbox_2d": [100, 300, 900, 400], "content": "# of samples is 5"},
            {"index": 0, "label": "text", "native_label": "doc_title", "bbox_2d": [100, 100, 900, 200],
             "content": "<div align=\"center\">\n\n# Title\n\n</div>"},
            {"index": 2, "label": "table", "native_label": "table", "bbox_2d": [100, 500, 900, 800],
             "content": "<table border=\"1\"><tr><td>a</td></tr></table>"}
        ]]}"##,
    ));
    // 按 index 排，raw_path 仍指原来的位置。
    assert_eq!(texts(&document, 0), ["Title", "# of samples is 5", "<table><tr><td>a</td></tr></table>"]);
    let title = &blocks(&document, 0)[0];
    assert_eq!(title["source"]["raw_path"].as_str(), Some("/layout_details/0/1"));
    assert_eq!(title["provenance"]["provider"].as_str(), Some("glm_ocr"));
}

#[test]
fn 坏数据报错不崩() {
    let mut raw = payload(vec![page(&[("text", "x", [1, 2, 3, 4])], &[])]);
    raw.get_mut("layoutParsingResults").unwrap().as_array_mut().unwrap()[0].as_object_mut().unwrap().insert("prunedResult", 7);
    let error = try_adapt(&raw).unwrap_err();
    assert_eq!((error.kind, &*error.message), ("AttributeError", "'int' object has no attribute 'get'"));
}
