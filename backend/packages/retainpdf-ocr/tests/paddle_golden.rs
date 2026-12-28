//! 一页合成的 Paddle 结果从头跑到尾：双栏、行内和块级公式、表、两张图带图注（`fixtures/paddle_complex_ocr.golden.json`）。
mod common;

use common::{file, json, pdf, reply, text, Fake, FakeClock, Got, Task};
use retainpdf_json::{array, object, Value};

const FIGURES: [(&str, &str, &str); 2] = [
    ("page-1/imgs/img_in_image_box_80_980_550_1250.png", "Figure 1. Offline pipeline overview.", "p001-b0010"),
    ("page-1/imgs/img_in_image_box_650_980_1120_1250.png", "Figure 2. Citation region map.", "p001-b0013"),
];

fn numbers(value: &Value) -> Vec<f64> {
    value.as_array().unwrap_or_default().iter().filter_map(Value::as_f64).collect()
}

fn content(block: &Value) -> &str {
    block["content"]["text"].as_str().unwrap()
}

#[test]
fn a_complex_page_keeps_its_structure() {
    let raw = retainpdf_json::parse(include_str!("fixtures/paddle_complex_ocr.golden.json")).unwrap();
    let (task, clock) = (Task::new("paddle-golden"), FakeClock::default());
    let source = task.base.join("golden.pdf");
    let page = String::from_utf8(pdf(1)).unwrap().replace("[0 0 200 300]", "[0 0 600 800]");
    std::fs::write(&source, page).unwrap();
    let line = text(&object! { "result" => raw.clone() });
    let http = Fake::new(|got: &Got| {
        if got.method == "POST" {
            return json(object! { "code" => 0, "data" => object! { "jobId" => "golden" } });
        }
        if got.url.ends_with(".jsonl") {
            return reply(200, &line);
        }
        let url = object! { "jsonUrl" => "https://paddle.test/golden.jsonl" };
        json(object! { "code" => 0, "data" => object! { "state" => "done", "resultUrl" => url } })
    });
    assert!(task.run("paddle", file(&source), object! {}, &http, &clock));

    let document = task.json("ocr/normalized/document.v1.json");
    let page = &document["pages"][0];
    let blocks = page["blocks"].as_array().unwrap();
    assert_eq!(page["metadata"]["column_layout_mode"].as_str(), Some("double"));
    assert_eq!(blocks.len(), 14);
    for (index, block) in blocks.iter().enumerate() {
        assert_eq!(block["block_id"].as_str(), Some(format!("p001-b{index:04}").as_str()));
        assert_eq!((block["page_index"].as_i64(), block["reading_order"].as_i64()), (Some(0), Some(index as i64)));
        let bbox = numbers(&block["bbox"]);
        assert!(bbox[2] > bbox[0] && bbox[3] > bbox[1]);
        assert_eq!(bbox, numbers(&block["geometry"]["bbox"]));
        for segment in block["segments"].as_array().unwrap_or_default() {
            if let [left, top, right, bottom] = numbers(&segment["bbox"])[..] {
                assert!(left >= bbox[0] && top >= bbox[1] && right <= bbox[2] && bottom <= bbox[3], "块 {index}");
            }
        }
    }

    let title = blocks.iter().find(|block| block["sub_type"].as_str() == Some("title")).unwrap();
    assert_eq!((content(title), title["layout_role"].as_str()), ("Offline Golden Document", Some("title")));
    let formula = blocks.iter().find(|block| block["type"].as_str() == Some("formula")).unwrap();
    assert_eq!(content(formula), "E = mc^2");
    let inline = object! {
        "type" => "inline_formula", "raw_type" => "text", "text" => "a^2+b^2=c^2",
        "bbox" => array![125.0, 125.0, 205.0, 145.0], "score" => 0.99, "bbox_precision" => "provider_layout",
    };
    let segments = blocks[2]["segments"].as_array().unwrap().iter();
    let found: Vec<_> = segments.filter(|segment| segment["type"].as_str() == Some("inline_formula")).collect();
    assert_eq!(found, [&inline]);
    // 阅读页引用要靠这几个字段找回原文的位置
    assert_eq!(numbers(&blocks[4]["bbox"]), [325.0, 110.0, 560.0, 195.0]);
    assert!(content(&blocks[4]).starts_with("The right column starts here"));

    let (caption, table) = (&blocks[7], &blocks[8]);
    assert!(content(table).contains("<table>"));
    assert_eq!(caption["sub_type"].as_str(), Some("table_caption"));
    assert_eq!(caption["content"]["related_block_ids"], array!["p001-b0008"]);
    assert_eq!(table["content"]["caption"].as_str(), Some("Table 1. Offline quality metrics."));
    assert_eq!(table["content"]["caption_block_ids"], array!["p001-b0007"]);

    let images: Vec<_> = blocks.iter().filter(|block| block["type"].as_str() == Some("image")).collect();
    assert_eq!((images.len(), document["assets"].as_object().unwrap().iter().count()), (2, 2));
    for (block, (id, caption, caption_id)) in images.into_iter().zip(FIGURES) {
        assert_eq!(block["content"]["asset_id"].as_str(), Some(id));
        assert_eq!(block["content"]["caption_block_ids"], array![caption_id]);
        let asset = object! {
            "kind" => "image", "uri" => format!("md/images/{id}"), "source" => "markdown_image", "caption" => caption,
            "captions" => array![caption], "caption_block_ids" => array![caption_id],
        };
        assert_eq!(document["assets"][id], asset);
        let sent = &raw["layoutParsingResults"][0]["markdown"]["images"][id.strip_prefix("page-1/").unwrap()];
        let saved = std::fs::read(task.root.join("md/images").join(id)).unwrap();
        assert_eq!(saved, common::from_base64(sent.as_str().unwrap()));
    }

    let markdown = task.read("md/full.md");
    for part in ["# Offline Golden Document", "$a^2+b^2=c^2$", "$$E = mc^2$$", "| Metric | Value |"] {
        assert!(markdown.contains(part), "{part}");
    }
    for (name, (id, ..)) in ["Pipeline figure", "Citation map"].into_iter().zip(FIGURES) {
        assert!(markdown.contains(&format!("![{name}](images/{id})")));
    }
    assert!(!markdown.contains("<img"));

    let report = &task.json("ocr/normalized/document.v1.report.json")["validation"];
    let count = |name: &str| report[name].as_i64().unwrap_or_else(|| panic!("{name}"));
    assert!(["valid", "complete", "geometry_bbox_consistent", "segment_bbox_within_block"].iter().all(|name| report[*name].as_bool() == Some(true)));
    assert_eq!((count("asset_count"), count("referenced_asset_count"), count("unlinked_asset_block_count")), (2, 2, 0));
    assert_eq!(count("zero_segment_bbox_count"), 0);
    let (known, guessed) = (count("provider_formula_segment_bbox_count"), count("approximate_formula_segment_bbox_count"));
    assert!(known >= 1 && known + guessed == count("formula_segment_count"));
}
