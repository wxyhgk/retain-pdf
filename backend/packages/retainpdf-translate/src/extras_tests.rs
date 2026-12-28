//! 目录补拆、目录和符号表的定译、表格、开头预热：从 Python 的 `test_toc_upgrade_stage.py`、`test_translation_toc_entries.py`、
//! `test_tables_stage.py`、`test_domain_prewarm.py`、`test_failure_ai_diagnosis_worker.py` 搬来的断言。模型是假的，不联网。
use crate::tables::{self, Tables};
use crate::tests::{reply, Job};
use crate::toc::{self, Fixing};
use crate::toc_upgrade::{prepare, Prepared};
use crate::{diagnose_failure, prewarm_domain};
use retainpdf_json::{array, object, parse, parse_bytes, to_string, Object, Style, Value};
use retainpdf_model_client::{Client, Settings};
use retainpdf_net::{Cancel, Failure, Http, Request, Response};
use retainpdf_py::read_json;
use retainpdf_stage_base::toc_upgrade::upgraded_document_for;
use retainpdf_translation_core::terms::glossary_from_values;
use retainpdf_translation_workflow::engine::Endpoint;
use std::collections::BTreeMap;
use std::fs;
use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex};

/// 收到的请求交给 `answer`，它回状态码和模型说的话。
struct Fake<F> {
    answer: F,
    sent: Mutex<Vec<Value>>,
}

impl<F: Fn(&Value) -> (u16, String) + Send + Sync + 'static> Fake<F> {
    fn new(answer: F) -> Arc<Self> {
        Arc::new(Self { answer, sent: Mutex::default() })
    }

    fn sent(&self) -> usize {
        self.sent.lock().unwrap().len()
    }
}

impl<F: Fn(&Value) -> (u16, String) + Send + Sync> Http for Fake<F> {
    fn send(&self, request: &Request, _: &Cancel) -> Result<Response, Failure> {
        let body = parse_bytes(request.body.as_deref().unwrap()).unwrap();
        let (status, text) = (self.answer)(&body);
        self.sent.lock().unwrap().push(body);
        let choice = object! { "message" => object! { "content" => text }, "finish_reason" => "stop" };
        Ok(reply(request, status, &object! { "choices" => array![choice] }))
    }
}

fn client(http: Arc<dyn Http>) -> Arc<Client> {
    Arc::new(Client::new(http, Settings { stream: false, recovery_attempts: 0, ..Settings::from_env() }))
}

fn endpoint() -> Endpoint {
    Endpoint { model: "m".into(), base_url: "http://127.0.0.1:9/v1".into(), api_key: "k".into() }
}

fn write(path: &Path, value: &Value) {
    fs::create_dir_all(path.parent().unwrap()).unwrap();
    fs::write(path, to_string(value, &Style::utf8(None))).unwrap();
}

/// 一页 420×600 的 PDF；字的位置从左上角量。
fn pdf(path: &Path, words: &[(f64, f64, &str)]) {
    let content: String = words.iter().map(|(x, y, text)| format!("BT /F 9 Tf {x} {} Td ({text}) Tj ET\n", 600.0 - y)).collect();
    let bytes = format!(
        "%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj 2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj \
         3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 420 600]/Resources<</Font<</F 5 0 R>>>>/Contents 4 0 R>>endobj \
         4 0 obj<</Length {}>>stream\n{content}\nendstream endobj 5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj trailer<</Root 1 0 R>>",
        content.len()
    );
    fs::create_dir_all(path.parent().unwrap()).unwrap();
    fs::write(path, bytes).unwrap();
}

struct Dir(PathBuf);

impl Dir {
    fn new(name: &str) -> Self {
        let root = std::env::temp_dir().join(format!("retainpdf-extras-{name}-{}", std::process::id()));
        _ = fs::remove_dir_all(&root);
        fs::create_dir_all(&root).unwrap();
        Self(root.canonicalize().unwrap())
    }
}

impl Drop for Dir {
    fn drop(&mut self) {
        _ = fs::remove_dir_all(&self.0);
    }
}

fn files(dir: &Path) -> BTreeMap<PathBuf, Vec<u8>> {
    let mut out = BTreeMap::new();
    for path in fs::read_dir(dir).unwrap().map(|entry| entry.unwrap().path()) {
        if path.is_dir() {
            out.extend(files(&path));
        } else {
            out.insert(path.clone(), fs::read(path).unwrap());
        }
    }
    out
}

// ── 目录补拆 ────────────────────────────────────────────────────────────────

const ROWS: [(&str, &str, &str); 6] = [
    ("1", "Analyzing the Audience", "1"),
    ("", "Analyze who your audience is", "3"),
    ("", "References", "13"),
    ("2", "Balancing Precision and Clarity", "15"),
    ("", "Choose the right word", "15"),
    ("", "References", "35"),
];

/// 旧任务：目录还是一整块，旁边有原文 PDF 和识别出来的图片。
fn old_job(root: &Path, has_text: bool) -> (PathBuf, PathBuf) {
    let block = |id: &str, text: &str, bbox: [f64; 4], role: &str| {
        object! {
            "block_id" => id, "type" => "text", "sub_type" => if role == "table_of_contents" { role } else { "body" }, "bbox" => bbox.into_iter().collect::<Value>(),
            "text" => text, "layout_role" => if role == "table_of_contents" { "toc" } else { role }, "semantic_role" => role, "structure_role" => role,
            "metadata" => object! {}, "policy" => object! { "translate" => true }, "lines" => array![], "segments" => array![],
            "content" => object! { "kind" => "text", "text" => text },
        }
    };
    let blocks = array![
        block("p001-b0000", "Contents", [60.0, 50.0, 200.0, 70.0], "heading"),
        block("p001-b0001", "whole toc", [50.0, 80.0, 380.0, 240.0], "table_of_contents"),
        block("p001-b0002", "after", [60.0, 500.0, 300.0, 520.0], "body"),
    ];
    let page = object! { "width" => 420, "height" => 600, "unit" => "pt", "blocks" => blocks };
    let (document, source_pdf) = (root.join("ocr/normalized/document.v1.json"), root.join("source/book.pdf"));
    write(&document, &object! { "schema" => "normalized_document_v1", "pages" => array![page], "derived" => object! {} });
    write(&document.with_file_name("document.v1.report.json"), &object! { "defaults" => object! { "pages_seen" => 1 } });
    fs::create_dir_all(root.join("md/images/page-1")).unwrap();
    fs::write(root.join("md/images/page-1/fig.png"), "png").unwrap();
    let mut words = Vec::new();
    for (row, (number, title, label)) in ROWS.iter().enumerate().filter(|_| has_text) {
        let y = 100.0 + 22.0 * row as f64;
        words.extend([(60.0, y, *number), (90.0, y, *title), (350.0, y, *label)].into_iter().filter(|word| !word.2.is_empty()));
    }
    pdf(&source_pdf, &words);
    (document, source_pdf)
}

fn upgrade(document: &Path, source_pdf: &Path, job: &Path) -> Prepared {
    prepare(document, source_pdf, job, &job.join("translated"), false)
}

fn status(prepared: &Prepared) -> &str {
    prepared.summary.get("status").and_then(Value::as_str).unwrap()
}

fn entries(document: &Value) -> Vec<&Value> {
    let blocks = document["pages"][0]["blocks"].as_array().unwrap();
    blocks.iter().filter(|block| block["structure_role"].as_str() == Some("toc_entry")).collect()
}

#[test]
fn a_whole_contents_block_is_split_into_the_new_job_only() {
    let dir = Dir::new("toc-upgrade");
    let (old, new) = (dir.0.join("old"), dir.0.join("new"));
    let (document, source_pdf) = old_job(&old, true);
    let before = files(&old);
    assert_eq!(upgraded_document_for(&new, &document), None, "没补拆过，照旧用原来那份");

    let done = upgrade(&document, &source_pdf, &new);
    assert_eq!((status(&done), done.is_replaced), ("upgraded", true));
    let split = read_json(&done.document).unwrap();
    assert_eq!(entries(&split).len(), ROWS.len());
    assert!(entries(&split).iter().all(|entry| entry["metadata"]["toc_entry_title_lines"].as_array().is_some()));
    assert_eq!(split["derived"]["toc_upgrade"]["split"].as_i64(), Some(1));
    let report = read_json(&done.document.with_file_name("document.v1.report.json")).unwrap();
    assert_eq!((report["toc_upgrade"]["split"].as_i64(), report["defaults"]["pages_seen"].as_i64()), (Some(1), Some(1)));
    assert_eq!(fs::read(new.join("md/images/page-1/fig.png")).unwrap(), b"png");
    // 排版只在标记指着这份文档时才换
    assert_eq!(upgraded_document_for(&new, &document), Some(done.document.clone()));
    assert_eq!(upgraded_document_for(&new, &dir.0.join("other.json")), None);
    assert_eq!(files(&old), before, "原任务一个字节不动");

    // 再跑用上次那份；另一个任务补拆出来的逐字节一样（断点认它的 sha256）
    let first = fs::read(&done.document).unwrap();
    let again = upgrade(&document, &source_pdf, &new);
    assert_eq!((status(&again), &again.document), ("reused", &done.document));
    assert_eq!(fs::read(&again.document).unwrap(), first);
    let retry = upgrade(&document, &source_pdf, &dir.0.join("retry"));
    assert_eq!((status(&retry), fs::read(&retry.document).unwrap()), ("upgraded", first));
    // 已经拆好的不再拆
    assert_eq!(status(&upgrade(&done.document, &source_pdf, &dir.0.join("third"))), "not_needed");

    // 11-25 的旧拆法拆的（没有后来加的字段）重新拆一遍
    let mut legacy = split.clone();
    for block in legacy["pages"][0]["blocks"].as_array().unwrap().to_vec().iter().enumerate().filter(|(_, block)| block["structure_role"].as_str() == Some("toc_entry")).map(|(at, _)| at) {
        let blocks = legacy.get_mut("pages").unwrap().as_array_mut().unwrap()[0].get_mut("blocks").unwrap().as_array_mut().unwrap();
        let metadata = blocks[block].get_mut("metadata").unwrap().as_object_mut().unwrap();
        for key in ["toc_entry_title_lines", "toc_split_parent_bbox", "toc_entry_title", "toc_entry_number_bbox", "toc_entry_label", "toc_entry_label_bbox"] {
            metadata.remove(key);
        }
    }
    write(&document, &legacy);
    let resplit = upgrade(&document, &source_pdf, &dir.0.join("fourth"));
    assert_eq!((status(&resplit), resplit.summary.get("legacy_resplit").and_then(Value::as_i64)), ("upgraded", Some(1)));
    assert_eq!(entries(&read_json(&resplit.document).unwrap()).len(), ROWS.len());
}

#[test]
fn the_contents_are_left_alone_when_splitting_would_not_help() {
    let dir = Dir::new("toc-alone");
    let (document, source_pdf) = old_job(&dir.0.join("old"), true);
    let new = dir.0.join("new");
    let left = |done: &Prepared, expected: &str| {
        assert_eq!((status(done), done.is_replaced, &done.document), (expected, false, &document));
    };
    left(&prepare(&document, &source_pdf, &new, &new.join("translated"), true), "skipped_ocr_stream");
    left(&prepare(&document, &source_pdf, &dir.0.join("old"), &new, false), "own_document");
    left(&upgrade(&document, &dir.0.join("没有.pdf"), &new), "skipped_no_source");
    // 按原文档翻了一半的断点：换了文档就得整本重翻
    let digest = retainpdf_py::hash::sha256_hex(&fs::read(&document).unwrap());
    let checkpoint = new.join("translated/translation-checkpoint.v1.json");
    write(&checkpoint, &object! { "normalized_document_sha256" => digest, "pages" => array![object! { "page_index" => 0 }] });
    left(&upgrade(&document, &source_pdf, &new), "skipped_checkpoint_on_original");
    fs::remove_file(checkpoint).unwrap();
    // 任务里已经有一份说不清来历的文档
    let own = new.join("ocr/normalized/document.v1.json");
    write(&own, &object! {});
    left(&upgrade(&document, &source_pdf, &new), "own_document_exists");
    assert_eq!(fs::read(&own).unwrap(), b"{}");
    // 没有文字层，拆不出来，什么都不写
    let (document, source_pdf) = old_job(&dir.0.join("scan"), false);
    let done = upgrade(&document, &source_pdf, &dir.0.join("fifth"));
    assert_eq!((status(&done), done.is_replaced), ("no_split", false));
    assert!(!dir.0.join("fifth/ocr").exists() && !dir.0.join("fifth/md").exists());
    // 文档坏了照旧往下翻
    fs::write(&document, "{坏").unwrap();
    assert_eq!(status(&upgrade(&document, &source_pdf, &dir.0.join("sixth"))), "failed");
}

// ── 目录、符号表的定译 ──────────────────────────────────────────────────────

#[test]
fn contents_and_symbols_are_translated_once_and_headings_follow() {
    let dir = Dir::new("toc-fix");
    let block = |id: &str, role: &str, text: &str, metadata: Value| {
        object! { "block_id" => id, "structure_role" => role, "content" => object! { "text" => text }, "policy" => object! { "translate" => true }, "metadata" => metadata }
    };
    let document = object! { "pages" => array![object! { "blocks" => array![
        block("a", "toc_entry", "1 Analyzing the Audience", object! { "toc_entry_number" => "1", "toc_entry_level" => 1 }),
        block("label", "toc_page_label", "13", object! {}),
        block("math", "toc_entry", "The $x$ axis", object! {}),
        block("b", "heading", "Analyzing the Audience", object! {}),
        block("s", "symbol_entry", "k rate constant", object! { "symbol_entry_symbol" => "k", "symbol_entry_description" => "rate constant" }),
    ] }] };
    let is_symbols = |body: &Value| to_string(&body["messages"], &Style::utf8(None)).contains("rate constant");
    let model = Fake::new(move |body: &Value| {
        let rows = parse(body["messages"][1]["content"].as_str().unwrap()).unwrap()["entries"].as_array().unwrap().len();
        let zh = if is_symbols(body) { "速率常数" } else { "分析受众" };
        let done = (0..rows).map(|k| object! { "k" => k as i64, "zh" => zh }).collect::<Value>();
        (200, to_string(&object! { "translations" => done }, &Style::utf8(None)))
    });
    let (client, endpoint) = (client(model.clone()), endpoint());
    let how = |skips_titles| Fixing { client: &client, endpoint: &endpoint, output_dir: &dir.0, glossary: &[], skips_titles };
    let fixed = toc::fix(&document, &how(false)).unwrap();
    let text = |id: &str| fixed.get(id).and_then(Value::as_str);
    assert_eq!((text("a"), text("b")), (Some("1 分析受众"), Some("分析受众")));
    assert!(text("s").unwrap().contains("速率常数"), "{fixed:?}");
    assert_eq!(fixed.len(), 3, "页码、带公式的不碰：{fixed:?}");
    let asked = model.sent();
    assert_eq!(asked, 2);
    assert_eq!(toc::fix(&document, &how(false)).unwrap(), fixed);
    assert_eq!(model.sent(), asked, "输入一样直接用上次的");
    assert!(toc::fix(&document, &how(true)).unwrap().get("b").is_none(), "标题不翻的时候也不定标题");

    // 请求失败：照普通翻译，结果里写着原因，下次再试
    let failing = Fake::new(|_: &Value| (500, String::new()));
    let broken = Dir::new("toc-fail");
    let client = self::client(failing.clone());
    let how = Fixing { client: &client, endpoint: &endpoint, output_dir: &broken.0, glossary: &[], skips_titles: false };
    assert!(toc::fix(&document, &how).unwrap().is_empty());
    let saved = read_json(&broken.0.join("toc-agent.v1.json")).unwrap();
    assert_eq!(saved["status"].as_str(), Some("request_failed"));
    let asked = failing.sent();
    toc::fix(&document, &how).unwrap();
    assert!(failing.sent() > asked);
}

// ── 表格 ────────────────────────────────────────────────────────────────────

/// 表题框进了表格、两行数据被识别成一行，要先修结构。
fn table_job(dir: &Path) -> (PathBuf, PathBuf) {
    let rows = [["Table 4", "Synthetic", "batches"], ["Batch", "Status", "Density"], ["B-01", "stable", "1.92"], ["B-02", "cracked", "1.95"], ["B-03", "stable", "1.89"]];
    let words: Vec<_> = rows.iter().enumerate().flat_map(|(at, row)| [50.0, 160.0, 270.0].into_iter().zip(*row).map(move |(x, text)| (x, 100.0 + 16.0 * at as f64, text))).collect();
    let html = "<table><tr><td>Table 4 Synthetic batches Batch</td><td>Status</td><td>Density</td></tr>\
                <tr><td>B-01 B-02</td><td>stable cracked</td><td>1.92 1.95</td></tr><tr><td>B-03</td><td>stable</td><td>1.89</td></tr></table>";
    let near = |sub_type: &str, text: &str| object! { "block_id" => sub_type, "type" => "text", "sub_type" => sub_type, "text" => text };
    let blocks = array![
        near("table_caption", "Batches of 2020"),
        object! { "block_id" => "t", "type" => "table", "sub_type" => "table_html", "page_index" => 0, "bbox" => array![40, 85, 390, 175], "text" => html },
        near("table_footnote", "a See text."),
        near("body", "Body text."),
    ];
    let (document, source_pdf) = (dir.join("document.json"), dir.join("a.pdf"));
    write(&document, &object! { "pages" => array![object! { "page_index" => 0, "blocks" => blocks }] });
    pdf(&source_pdf, &words);
    (document, source_pdf)
}

fn is_structure(body: &Value) -> bool {
    body["messages"][1]["content"].as_array().is_some()
}

/// 每个要翻的格子译成「译」加原文。
fn cells(body: &Value) -> String {
    let mut cells = Object::new();
    for line in body["messages"][1]["content"].as_str().unwrap().lines() {
        if let [id, _, "?", text] = line.splitn(4, ' ').collect::<Vec<_>>()[..] {
            cells.insert(id, format!("译{text}"));
        }
    }
    to_string(&object! { "action" => "submit", "cells" => cells, "terms" => object! { "batch" => "批次" } }, &Style::utf8(None))
}

const FIX: &str = r#"{"action":"edit","done":true,"edits":[{"tool":"move_to_caption","lines":[0]},{"tool":"split_row","row":1,"at_lines":[3]}]}"#;

fn translate_tables(dir: &Path, http: Arc<dyn Http>) -> retainpdf_model_client::Result<Value> {
    let (document, source_pdf) = table_job(dir);
    let glossary = glossary_from_values(&[object! { "source" => "cracked", "target" => "开裂" }]);
    let (client, endpoint, output_dir) = (client(http), endpoint(), dir.join("translated"));
    fs::create_dir_all(&output_dir).unwrap();
    let terms = object! { "a" => object! { "key" => "density", "value" => "密度", "prompt_eligible" => true }, "b" => object! { "key" => "stable", "value" => "稳", "prompt_eligible" => false } };
    write(&output_dir.join("job-memory.json"), &object! { "terms" => terms });
    let how = Tables { client: &client, endpoint: &endpoint, document: &document, source_pdf: &source_pdf, output_dir: &output_dir, glossary: &glossary, start_page: 0, end_page: -1 };
    tables::translate(&how)?;
    Ok(read_json(&output_dir.join(tables::FILE_NAME)).unwrap())
}

#[test]
fn a_table_is_fixed_from_a_screenshot_then_translated_once() {
    let dir = Dir::new("tables");
    let model = Fake::new(|body: &Value| (200, if is_structure(body) { FIX.into() } else { cells(body) }));
    let done = translate_tables(&dir.0, model.clone()).unwrap();
    let count = |done: &Value, key: &str| done["summary"][key].as_i64().unwrap_or(0);
    assert_eq!((count(&done, "structure:fixed"), count(&done, "status:translated")), (1, 1), "{:?}", done["summary"]);
    let sent = model.sent.lock().unwrap().clone();
    assert_eq!(sent.iter().map(is_structure).collect::<Vec<_>>(), [true, false]);
    let image = &sent[0]["messages"][1]["content"][0];
    assert!(image["image_url"]["url"].as_str().unwrap().starts_with("data:image/png;base64,"));
    // 表题、表注、术语表、正文定下的译法都给到模型，正文和不够格的译法不给
    let asked = sent[1]["messages"][1]["content"].as_str().unwrap();
    for shown in ["Batches of 2020", "a See text.", "开裂", "密度"] {
        assert!(asked.contains(shown), "没有 {shown}：{asked}");
    }
    assert!(!asked.contains("Body text.") && !asked.contains('稳'));

    let table = &done["tables"][0];
    assert_eq!((table["result"]["structure"]["status"].as_str(), table["model"]["structure_source"].as_str()), (Some("fixed"), Some("ocr_html+agent")));
    assert_eq!((table["model"]["n_rows"].as_i64(), table["model"]["n_cols"].as_i64()), (Some(4), Some(3)));
    assert!(retainpdf_py::float(&table["bbox"][1]).unwrap() > 85.0, "框收到表题下面，译文不盖掉表题");
    assert_eq!(table["result"]["cells"]["r2c1"]["translation"].as_str(), Some("译cracked"));
    assert!(table["translated_html"].as_str().unwrap().contains("译cracked"));

    // 再跑用存下的修好的结构，不再请求
    let again = translate_tables(&dir.0, model.clone()).unwrap();
    assert_eq!((model.sent(), count(&again, "cache_hits")), (2, 1));
    assert_eq!((&again["tables"][0]["model"], &again["tables"][0]["result"]), (&table["model"], &table["result"]));
}

#[test]
fn a_table_that_cannot_be_done_stays_as_it_was() {
    let table = |name: &str, answer: fn(&Value) -> (u16, String)| {
        let (dir, model) = (Dir::new(name), Fake::new(answer));
        (translate_tables(&dir.0, model.clone()), model.sent())
    };
    let (done, asked) = table("gives-up", |_| (200, r#"{"action":"give_up","reason":"看不清"}"#.into()));
    let done = done.unwrap();
    let kept = &done["tables"][0];
    assert_eq!((asked, kept["result"]["status"].as_str(), kept["model"]["structure_source"].as_str()), (1, Some("skipped"), Some("ocr_html")));
    assert_eq!(kept["result"]["reason"].as_str(), Some("structure_unreliable:row_swallows_rows"));
    assert_eq!(kept["result"]["structure"]["reason"].as_str(), Some("model_gave_up"));

    let (done, _) = table("flaky", |_| (500, String::new()));
    let done = done.unwrap();
    let kept = &done["tables"][0];
    assert_eq!((kept["result"]["status"].as_str(), kept["result"]["reason"].as_str()), (Some("kept"), Some("request_failed:HTTPError")));
    assert!(kept["translated_html"].is_null());

    let (done, _) = table("refused", |_| (401, String::new()));
    let error = done.unwrap_err().to_string();
    assert!(error.contains("API Key 被上游拒绝"), "{error}");
}

// ── 开头预热、失败诊断 ──────────────────────────────────────────────────────

#[test]
fn the_domain_asked_during_ocr_is_not_asked_again() {
    // 共用缓存换到临时目录
    let _job = Job::new("prewarm");
    let dir = Dir::new("prewarm");
    let book = dir.0.join("book.pdf");
    pdf(&book, &[(72.0, 72.0, "Geometry optimization finds stationary points on the potential energy surface.")]);
    let model = Fake::new(|_: &Value| (200, r#"{"domain":"计算化学","summary":"教材章节","translation_guidance":"术语前后一致"}"#.into()));
    let spec = |name: &str, mode: &str, key: &str, book: &Path| {
        let path = dir.0.join(name);
        let params = object! { "mode" => mode, "model" => "m", "base_url" => "http://127.0.0.1:9/v1", "credential_ref" => key };
        write(&path, &object! { "schema_version" => "domain_prewarm.stage.v1", "inputs" => object! { "source_pdf" => &*book.to_string_lossy() }, "params" => params });
        path
    };
    // 翻译阶段不会问的，这里也不问；PDF 没有、说明坏了都不出错
    prewarm_domain(&spec("fast", "fast", "env:PATH", &book), model.clone());
    prewarm_domain(&spec("keyless", "sci", "env:RETAINPDF_NOT_SET_ANYWHERE", &book), model.clone());
    prewarm_domain(&spec("missing", "sci", "env:PATH", &dir.0.join("没有.pdf")), model.clone());
    fs::write(dir.0.join("broken"), "{坏").unwrap();
    prewarm_domain(&dir.0.join("broken"), model.clone());
    assert_eq!(model.sent(), 0);

    let good = spec("sci", "sci", "env:PATH", &book);
    prewarm_domain(&good, model.clone());
    assert_eq!(model.sent(), 1);
    assert!(to_string(&model.sent.lock().unwrap()[0], &Style::utf8(None)).contains("Geometry optimization"));
    prewarm_domain(&good, model.clone());
    assert_eq!(model.sent(), 1, "存进共用缓存了");
}

#[test]
fn a_failure_is_not_diagnosed_without_a_key() {
    let dir = Dir::new("diagnose");
    let context = dir.0.join("context.json");
    write(&context, &object! { "error" => "boom" });
    let model = Fake::new(|_: &Value| (200, "{}".into()));
    if std::env::var_os("DEEPSEEK_API_KEY").is_none() {
        // 后端给的 Key 不叫这个名字，所以一直不问，见 `diagnose_failure`
        if let Ok(done) = diagnose_failure(&context, "", "http://127.0.0.1:9/v1", model.clone()) {
            assert_eq!(done["status"].as_str(), Some("skipped"));
        }
    }
    assert_eq!(model.sent(), 0);
}
