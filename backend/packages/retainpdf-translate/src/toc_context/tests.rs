//! 假模型看草稿回动作，不联网。从 Python 的 `test_toc_context_stage.py` 搬来的断言。
use super::*;
use crate::tests::{no_ocr, reply};
use retainpdf_model_client::Connection;
use retainpdf_image::Image;
use retainpdf_json::{array, parse, parse_bytes};
use retainpdf_net::{Cancel, Failure, Http, Request, Response};
use retainpdf_normalize::passes::ocr_model::OcrModel;
use retainpdf_normalize::passes::toc_pages::split_toc_blocks_with_text_layer;
use std::path::PathBuf;
use std::sync::{Arc, Mutex};

/// 论文集的目录：标题一行，下面一行斜体作者，规则把作者行并进了下一篇的标题。
const PAPERS: [[&str; 3]; 3] = [
    ["Infidelity in couples therapy", "Fred Piercy and Jane Doe", "1"],
    ["Treating affairs in practice", "Kathy Smith", "17"],
    ["Prevention and repair", "Lee Wong", "33"],
];
const PLAIN: [[&str; 3]; 3] = [["Analyzing the Audience", "", "1"], ["Choosing Words", "", "3"], ["References", "", "13"]];

struct Model {
    decide: fn(&Value) -> Vec<Value>,
    /// 每次请求的草稿；带没带图。
    asked: Mutex<Vec<(Value, bool)>>,
}

impl Http for Model {
    fn send(&self, request: &Request, _: &Cancel) -> Result<Response, Failure> {
        let body = parse_bytes(request.body.as_deref().unwrap()).unwrap();
        let parts = body["messages"].as_array().unwrap().last().unwrap()["content"].as_array().unwrap().to_vec();
        let view = parse(parts.last().unwrap()["text"].as_str().unwrap()).unwrap();
        let mut actions = (self.decide)(&view);
        actions.push(object! { "tool" => "done" });
        self.asked.lock().unwrap().push((view, parts[0]["type"].as_str() == Some("image")));
        let text = to_string(&object! { "actions" => actions }, &Style::utf8(None));
        Ok(reply(request, 200, &object! { "content" => array![object! { "type" => "text", "text" => text }], "stop_reason" => "end_turn" }))
    }
}

/// 斜体的行是作者：改角色、挂回上一行的那条。
fn authors_back(view: &Value) -> Vec<Value> {
    let (mut actions, mut entry) = (Vec::new(), Value::Null);
    for line in view["lines"].as_array().unwrap() {
        let frags = line["frags"].as_array().unwrap();
        let italic: Value = frags.iter().filter(|frag| truthy(&frag["i"])).map(|frag| frag["id"].clone()).collect();
        if truthy(&italic) && truthy(&entry) {
            actions.push(object! { "tool" => "set_role", "fragments" => italic.clone(), "role" => "author" });
            actions.push(object! { "tool" => "attach", "fragments" => italic, "entry" => entry.clone() });
        } else if let Some(frag) = frags.iter().find(|frag| truthy(&frag["e"])) {
            entry = frag["e"].clone();
        }
    }
    actions
}

struct Job {
    root: PathBuf,
    client: Client,
    model: Arc<Model>,
}

impl Job {
    /// `content` 是目录页上画的东西。
    fn new(name: &str, content: &str, decide: fn(&Value) -> Vec<Value>) -> Self {
        let root = std::env::temp_dir().join(format!("retainpdf-toc-context-{name}-{}", std::process::id()));
        _ = std::fs::remove_dir_all(&root);
        std::fs::create_dir_all(root.join("translated")).unwrap();
        let pdf = format!(
            "%PDF-1.7\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Count 1/Kids[3 0 R]>>endobj\n\
             3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 420 600]/Contents 4 0 R/Resources<</Font<<\
             /F<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>/I<</Type/Font/Subtype/Type1/BaseFont/Times-Italic>>>>>>>>endobj\n\
             4 0 obj<</Length {}>>stream\n{content}\nendstream endobj\ntrailer<</Root 1 0 R>>",
            content.len()
        );
        std::fs::write(root.join("book.pdf"), pdf).unwrap();
        let mut document = parse(
            r#"{"pages": [{"page_index": 0, "width": 420, "height": 600, "blocks": [
                {"block_id": "p001-b0000", "type": "text", "bbox": [50, 80, 400, 240], "text": "contents", "sub_type": "table_of_contents",
                 "layout_role": "toc", "semantic_role": "unknown", "structure_role": "table_of_contents", "metadata": {},
                 "policy": {"translate": true}, "lines": [], "segments": [], "content": {"kind": "text", "text": "contents"}}
            ]}], "derived": {}}"#,
        )
        .unwrap();
        split_toc_blocks_with_text_layer(&mut document, &SourcePdf::open(&root.join("book.pdf")).unwrap()).unwrap();
        save_json_atomic(&root.join("document.v1.json"), &document, Layout::Compact, false).unwrap();
        let model = Arc::new(Model { decide, asked: Mutex::default() });
        Self { root, client: Client::new(model.clone(), Default::default()), model }
    }

    fn check(&self, mode: Mode, ocr: &Loader) {
        self.check_into("translated", mode, ocr);
    }

    fn check_into(&self, output_dir: &str, mode: Mode, ocr: &Loader) {
        let endpoint = Endpoint { model: "claude-haiku-5-5".into(), base_url: "http://127.0.0.1:9/v1".into(), api_key: "k".into() };
        self.client.connections.register(Connection { base_url: &endpoint.base_url, model: &endpoint.model, protocol: "anthropic", thinking: "auto" });
        let at = |name: &str| self.root.join(name);
        let (document, source_pdf, output_dir) = (&*at("document.v1.json"), &*at("book.pdf"), &*at(output_dir));
        run(&Checking { mode, client: &self.client, endpoint: &endpoint, document, source_pdf, output_dir }, ocr).unwrap();
    }

    fn document(&self) -> Value {
        read_json(&self.root.join("document.v1.json")).unwrap()
    }

    fn result(&self) -> Value {
        read_json(&self.root.join("translated").join(RESULT_FILE)).unwrap()
    }

    fn asked(&self) -> usize {
        self.model.asked.lock().unwrap().len()
    }
}

impl Drop for Job {
    fn drop(&mut self) {
        _ = std::fs::remove_dir_all(&self.root);
    }
}

fn contents(rows: &[[&str; 3]]) -> String {
    let (mut y, mut out) = (500, String::new());
    let mut write = |font: &str, x: i32, y: i32, text: &str| out.push_str(&format!("BT /{font} Tf {x} {y} Td ({text}) Tj ET\n"));
    for [title, author, label] in rows {
        write("F 11", 90, y, title);
        write("F 11", 350, y, label);
        if !author.is_empty() {
            y -= 14;
            write("I 9", 90, y, author);
        }
        y -= 22;
    }
    out
}

/// 每条的 `metadata.<key>`。
fn entries(document: &Value, key: &str) -> Vec<String> {
    let blocks = document["pages"][0]["blocks"].as_array().unwrap().iter();
    blocks.filter(|block| block["structure_role"].as_str() == Some("toc_entry")).map(|block| block["metadata"][key].as_str().unwrap().to_owned()).collect()
}

#[test]
fn rules_only_record_which_pages_look_wrong() {
    let job = Job::new("rules", &contents(&PAPERS), |_| panic!("不发请求"));
    let before = job.document();
    job.check(Mode::Rules, &no_ocr);
    assert_eq!((job.asked(), job.document()), (0, before));
    let summary = &job.result()["summary"];
    assert_eq!((summary["flagged"].as_i64(), summary["requests"].as_i64()), (Some(1), Some(0)));
    assert_eq!(summary["signals"]["author_line_unrecognized"].as_i64(), Some(1));
}

#[test]
fn the_model_sets_author_lines_aside_and_the_document_is_rewritten_once() {
    let job = Job::new("model", &contents(&PAPERS), authors_back);
    assert_eq!(entries(&job.document(), "toc_entry_title")[1], "Fred Piercy and Jane Doe Treating affairs in practice");
    job.check(Mode::Model, &no_ocr);
    assert!(job.model.asked.lock().unwrap()[0].1, "带着截图");
    let document = job.document();
    assert_eq!(entries(&document, "toc_entry_title"), PAPERS.map(|row| row[0]));
    assert_eq!(entries(&document, "toc_entry_page_label"), PAPERS.map(|row| row[2]));
    assert_eq!(document["derived"]["toc_context"], object! { "pages_changed" => 1, "result_file" => "translated/toc-context.v1.json" });
    job.check(Mode::Model, &no_ocr);
    assert_eq!((job.asked(), job.document()), (1, document), "改过的不再改、不再问");
}

#[test]
fn a_page_that_looks_right_is_asked_once_and_the_answer_is_kept() {
    let job = Job::new("plain", &contents(&PLAIN), |_| Vec::new());
    let before = job.document();
    job.check(Mode::Model, &no_ocr);
    job.check(Mode::Model, &no_ocr);
    assert_eq!((job.asked(), job.document()), (1, before));
    let summary = &job.result()["summary"];
    assert_eq!((summary["asked"].as_i64(), summary["flagged"].as_i64()), (Some(1), Some(0)));
    assert_eq!(summary["statuses"], object! { "model" => 1 });
}

/// 整个目录区域里三行字，识别按从上到下的顺序给。
#[derive(Default)]
struct ThreeLines(Mutex<usize>);

impl OcrModel for ThreeLines {
    fn detect(&self, image: &Image) -> Result<Vec<Vec<[f64; 2]>>, String> {
        let zoom = image.width as f64 / 350.0;
        let line = |y: f64| [[40.0, y], [310.0, y], [310.0, y + 12.0], [40.0, y + 12.0]].map(|point| point.map(|value| value * zoom)).to_vec();
        Ok([12.0, 34.0, 56.0].map(line).to_vec())
    }

    fn recognize(&self, _: &Image) -> Result<Vec<(String, f64)>, String> {
        let mut read = self.0.lock().unwrap();
        *read += 1;
        Ok(vec![(["Introduction 1", "Methods 9", "Results 20"][*read - 1].into(), 0.95)])
    }
}

#[test]
fn a_scanned_page_is_read_from_the_picture() {
    let job = Job::new("scan", "90 500 210 1 re 90 478 210 1 re 90 456 210 1 re f", |_| Vec::new());
    assert!(entries(&job.document(), "toc_entry_title").is_empty(), "没有文字层，规则拆不了");
    let model = ThreeLines::default();
    job.check(Mode::Model, &|| Ok(&model as &dyn OcrModel));
    {
        let asked = job.model.asked.lock().unwrap();
        assert_eq!((asked[0].0["boxes"].as_str(), asked[0].0["text_layer"].as_str()), (Some("ocr_lines"), Some("none")));
    }
    let document = job.document();
    assert_eq!(entries(&document, "toc_entry_title"), ["Introduction", "Methods", "Results"]);
    assert_eq!(entries(&document, "toc_entry_page_label"), ["1", "9", "20"]);
}

#[test]
fn a_document_of_another_job_is_left_alone() {
    let job = Job::new("other", &contents(&PAPERS), authors_back);
    std::fs::create_dir_all(job.root.join("job/translated")).unwrap();
    let before = job.document();
    job.check_into("job/translated", Mode::Model, &no_ocr);
    assert_eq!((job.asked(), job.document()), (1, before));
}

#[test]
fn every_line_is_numbered_and_only_scans_get_boxes() {
    let part = |id: &str, line: i64, x: i64, y: i64| object! { "id" => id, "line" => line, "text" => "x", "role" => "title", "bbox" => array![x, y, x + 50, y + 10] };
    let fragments = array![part("f1", 1, 60, 100), part("f2", 1, 120, 98), part("f3", 2, 300, 120)];
    let draft = |source: &str| {
        PageDraft::from_json(&object! { "region" => array![50, 80, 400, 400], "fragments" => fragments.clone(), "entries" => array![], "box_source" => source }).unwrap()
    };
    let [numbers, boxes] = notes(&draft("text_layer"), 34.0);
    let texts: Vec<_> = numbers.texts.iter().map(|text| (&*text.text, text.x, text.size)).collect();
    assert_eq!(texts, [("1", 35.0, 7.0), ("2", 300.0 - 7.0 * 1.8, 7.0)], "右栏的写在右栏左边");
    assert!(boxes.fills.is_empty() && boxes.texts.is_empty());
    let [_, boxes] = notes(&draft("ocr_lines"), 34.0);
    assert_eq!((boxes.fills.len(), boxes.texts.len()), (12, 3));
}
