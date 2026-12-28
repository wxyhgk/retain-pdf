//! MinerU 的两种结果：middle.json 和 content_list_v2。
mod support;

use retainpdf_json::{array, object, Value};
use support::*;

fn line(text: &str, bbox: [i64; 4]) -> Value {
    let bbox: Vec<Value> = bbox.into_iter().map(Value::from).collect();
    object! {
        "bbox" => bbox.clone(),
        "spans" => array![object! { "type" => "text", "content" => text, "bbox" => bbox, "score" => 0.99 }],
    }
}

/// 第 `index` 行的一块；`extra` 覆盖、补充字段。
fn block(kind: &str, text: &str, index: i64, extra: &str) -> Value {
    let bbox = [10, 10 + index * 20, 300, 28 + index * 20];
    let mut block = object! {
        "type" => kind,
        "bbox" => bbox.into_iter().map(Value::from).collect::<Vec<_>>(),
        "index" => index,
        "lines" => if text.is_empty() { Vec::new() } else { vec![line(text, bbox)] },
    };
    for (key, value) in json(extra).as_object().unwrap().iter() {
        block.as_object_mut().unwrap().insert(key.to_owned(), value.clone());
    }
    block
}

fn image_body(path: &str) -> Value {
    block(
        "image_body",
        "",
        1,
        &format!(
            r#"{{"lines": [{{"bbox": [10, 30, 300, 48],
                "spans": [{{"type": "image", "image_path": "{path}", "bbox": [10, 30, 300, 48]}}]}}]}}"#
        ),
    )
}

fn payload(blocks: Vec<Value>, discarded: Vec<Value>) -> Value {
    object! {
        "_backend" => "vlm",
        "_version_name" => "3.1.0",
        "pdf_info" => array![object! {
            "page_idx" => 0,
            "page_size" => array![595.0, 842.0],
            "para_blocks" => blocks,
            "discarded_blocks" => discarded,
        }],
    }
}

#[test]
fn 摘要按正文翻译标题也翻译() {
    let document = adapt(&payload(vec![block("doc_title", "Paper title", 0, "{}"), block("abstract", "Abstract body", 1, "{}")], vec![]));
    let [title, summary] = blocks(&document, 0) else { panic!("应有两块") };
    assert_eq!(title["structure_role"].as_str(), Some("document_title"));
    assert_eq!(title["policy"]["translate"].as_bool(), Some(true));
    assert_eq!(summary["layout_role"].as_str(), Some("paragraph"));
    assert_json(&summary["policy"], r#"{"translate": true, "translate_reason": "provider_body_whitelist:abstract"}"#);
}

#[test]
fn 图的容器不重复出图注脚注指向图() {
    let mut image = block("image", "", 1, "{}");
    image.as_object_mut().unwrap().insert(
        "blocks",
        vec![
            image_body("images/figure-1.jpg"),
            block("image_caption", "Figure 1. Example", 2, "{}"),
            block("image_footnote", "Source note", 3, "{}"),
        ],
    );
    let document = adapt(&payload(vec![image], vec![]));
    let [body, caption, footnote] = blocks(&document, 0) else { panic!("应有三块") };
    assert_eq!(body["content"]["asset_id"].as_str(), Some("page-1/figure-1.jpg"));
    let asset = &document["assets"]["page-1/figure-1.jpg"];
    assert_eq!(asset["uri"].as_str(), Some("md/images/page-1/figure-1.jpg"));
    assert_eq!(asset["caption"].as_str(), Some("Figure 1. Example"));
    assert_eq!(caption["metadata"]["caption_target_block_id"], body["block_id"]);
    assert_eq!(caption["content"]["asset_id"], body["content"]["asset_id"]);
    assert_eq!(footnote["metadata"]["footnote_target_block_id"], body["block_id"]);
    assert_json(&body["content"]["footnotes"], r#"["Source note"]"#);
    assert_eq!(document["derived"]["provider_signals"]["structural_containers_not_emitted"].as_i64(), Some(1));
}

#[test]
fn 跑出目录的图片路径不收() {
    let document = adapt(&payload(vec![image_body("../../outside.png")], vec![]));
    assert!(blocks(&document, 0)[0]["content"].get("asset_id").is_none());
    assert_json(&document["assets"], "{}");
}

#[test]
fn 列表合成一块丢弃的页眉留着() {
    let mut list = block("list", "", 2, r#"{"sub_type": "text"}"#);
    list.as_object_mut()
        .unwrap()
        .insert("blocks", vec![block("text", "First item", 2, "{}"), block("text", "Second item", 3, "{}")]);
    let document = adapt(&payload(vec![list], vec![block("header", "Journal header", 0, "{}")]));
    let [header, list] = blocks(&document, 0) else { panic!("应有两块") };
    assert!(header["provenance"]["raw_path"].as_str().unwrap().ends_with("discarded_blocks/0"));
    assert_eq!(header["policy"]["translate"].as_bool(), Some(false));
    assert_eq!(list["content"]["text"].as_str(), Some("First item Second item"));
    assert_json(&list["content"]["line_texts"], r#"["First item", "Second item"]"#);
    assert_eq!(list["layout_role"].as_str(), Some("list_item"));
}

#[test]
fn 不认识的类别记下来不翻译() {
    let document = adapt(&payload(
        vec![block("future_provider_label", "Unclassified", 0, "{}"), block("equation_interline", "x^2", 1, "{}")],
        vec![],
    ));
    let [unknown, formula] = blocks(&document, 0) else { panic!("应有两块") };
    assert_eq!(unknown["semantic_role"].as_str(), Some("metadata"));
    assert_eq!(unknown["policy"]["translate"].as_bool(), Some(false));
    assert_eq!(formula["content"]["kind"].as_str(), Some("formula"));
    assert_json(&document["derived"]["provider_signals"]["unknown_block_types"], r#"["future_provider_label"]"#);
}

#[test]
fn 探出块外的行夹回来() {
    let mut title = block("title", "", 0, r#"{"bbox": [155, 219, 204, 232]}"#);
    title.as_object_mut().unwrap().insert("lines", vec![line("Heading", [156, 219, 203, 233])]);
    let document = adapt(&payload(vec![title], vec![]));
    assert_json(&blocks(&document, 0)[0]["lines"][0]["bbox"], "[156.0, 219.0, 203.0, 232.0]");
}

#[test]
fn 和块不沾边的行拆成另一块() {
    let mut body = block("text", "", 0, r#"{"bbox": [300, 500, 530, 780]}"#);
    let lines = vec![
        line("First coherent line.", [310, 540, 520, 555]),
        line("Second coherent line.", [310, 560, 520, 575]),
        line("Stray top line.", [70, 73, 288, 84]),
    ];
    body.as_object_mut().unwrap().insert("lines", lines);
    let document = adapt(&payload(vec![body], vec![]));
    assert_eq!(texts(&document, 0), ["First coherent line. Second coherent line.", "Stray top line."]);
    assert_eq!(blocks(&document, 0)[1]["block_id"].as_str(), Some("p001-b0001"));
    assert_json(&blocks(&document, 0)[1]["bbox"], "[70.0, 73.0, 288.0, 84.0]");
}

#[test]
fn 合并后剩下的空壳跳过() {
    let shell = block("text", "Stale", 1, r#"{"lines_deleted": true}"#);
    let document = adapt(&payload(vec![block("text", "Kept.", 0, "{}"), shell], vec![]));
    assert_eq!(texts(&document, 0), ["Kept."]);
}

/// 第一页那段的后两行其实在第二页；`preproc_blocks` 里有原样。
fn cross_page() -> Value {
    let tail = r#"{"bbox": [100, 287, 500, 297], "spans": [{"type": "text", "content": "bias may be crucial on the next physical page",
            "bbox": [100, 287, 500, 297], "score": 1 CROSS}]},
        {"bbox": [100, 300, 500, 310], "spans": [{"type": "text", "content": "for language understanding tasks.",
            "bbox": [100, 300, 500, 310], "score": 1 CROSS}]}"#;
    json(&format!(
        r#"{{"_version_name": "3.4.4", "pdf_info": [
            {{"page_size": [612, 792], "preproc_blocks": [], "para_blocks": [{{"type": "text", "index": 12, "bbox": [98, 693, 502, 707],
                "lines": [{{"bbox": [100, 695, 500, 705], "spans": [{{"type": "text", "content": "Our experiments indicate",
                    "bbox": [100, 695, 500, 705], "score": 1}}]}}, {}]}}]}},
            {{"page_size": [700, 900],
              "para_blocks": [{{"type": "text", "index": 3, "bbox": [98, 285, 502, 312], "lines": [], "lines_deleted": true}}],
              "preproc_blocks": [{{"type": "text", "index": 3, "bbox": [98, 285, 502, 312], "lines": [{}]}}]}}]}}"#,
        tail.replace("CROSS", r#", "cross_page": true"#),
        tail.replace("CROSS", "")
    ))
}

fn page_part<'a>(payload: &'a mut Value, page: usize, key: &str) -> &'a mut Vec<Value> {
    payload.get_mut("pdf_info").unwrap().as_array_mut().unwrap()[page].get_mut(key).unwrap().as_array_mut().unwrap()
}

#[test]
fn 跨页合并的段落拆回两页并连上() {
    let document = adapt(&cross_page());
    assert_eq!(texts(&document, 0), ["Our experiments indicate"]);
    assert_eq!(texts(&document, 1), ["bias may be crucial on the next physical page for language understanding tasks."]);
    let (head, tail) = (&blocks(&document, 0)[0]["continuation_hint"], &blocks(&document, 1)[0]["continuation_hint"]);
    assert_eq!(head["group_id"].as_str(), Some("mineru-cross-page-p001-b0000"));
    assert_eq!(head["group_id"], tail["group_id"]);
    assert_eq!((head["role"].as_str(), tail["role"].as_str()), (Some("head"), Some("tail")));
    assert_eq!(head["scope"].as_str(), Some("cross_page"));
    assert_eq!(document["derived"]["provider_signals"]["cross_page_linked_group_count"].as_i64(), Some(1));
}

#[test]
fn 整段都在后一页时前一页不留空块() {
    let mut payload = cross_page();
    page_part(&mut payload, 0, "para_blocks")[0].get_mut("lines").unwrap().as_array_mut().unwrap().remove(0);
    let document = adapt(&payload);
    assert!(blocks(&document, 0).is_empty());
    assert_eq!(blocks(&document, 1).len(), 1);
}

#[test]
fn 分不清在哪一页就报错() {
    let mut no_source = cross_page();
    page_part(&mut no_source, 1, "preproc_blocks").clear();
    let mut no_shell = cross_page();
    page_part(&mut no_shell, 1, "para_blocks").clear();
    let mut incomplete = cross_page();
    page_part(&mut incomplete, 0, "para_blocks")[0].get_mut("lines").unwrap().as_array_mut().unwrap().pop();
    let mut ambiguous = cross_page();
    let copy = ambiguous["pdf_info"][1].clone();
    ambiguous.get_mut("pdf_info").unwrap().as_array_mut().unwrap().push(copy);
    for payload in [no_source, no_shell, incomplete, ambiguous] {
        let error = try_adapt(&payload).unwrap_err();
        assert_eq!(error.kind, "ValueError");
        assert!(error.message.contains("MinerU cross-page"), "{error}");
    }
}

#[test]
fn 内容列表第二版() {
    let document = adapt(&json(
        r#"[[{"type": "title", "content": {"title_content": [{"type": "text", "content": "Heading"}], "level": 1}, "bbox": [10, 10, 300, 30]},
             {"type": "paragraph", "content": {"paragraph_content": [{"type": "text", "content": "Energy "},
                {"type": "equation_inline", "content": "E=mc^2"}, {"type": "text", "content": " holds."}]}, "bbox": [10, 40, 300, 80]},
             {"type": "equation_interline", "content": {"math_content": "x^2"}, "bbox": [10, 90, 300, 120]},
             {"type": "page_footnote", "content": {"page_footnote_content": [{"type": "text", "content": "Note"}]}, "bbox": [10, 700, 300, 720]}]]"#,
    ));
    let [heading, body, equation, footnote] = blocks(&document, 0) else { panic!("应有四块") };
    assert_eq!(heading["layout_role"].as_str(), Some("heading"));
    assert_eq!(body["policy"]["translate"].as_bool(), Some(true));
    let kinds: Vec<_> = body["segments"].as_array().unwrap().iter().map(|segment| segment["type"].as_str().unwrap()).collect();
    assert_eq!(kinds, ["text", "inline_formula", "text"]);
    // 这种结果只有块的框，段落照用、标明是估的。
    assert!(body["segments"].as_array().unwrap().iter().all(|segment| segment["bbox"] == body["bbox"]));
    assert_eq!(equation["segments"][0]["type"].as_str(), Some("formula"));
    assert_eq!(equation["policy"]["translate"].as_bool(), Some(false));
    assert_eq!(footnote["layout_role"].as_str(), Some("footnote"));
}
