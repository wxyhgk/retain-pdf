use crate::{run, Spec};
use retainpdf_json::{array, object, parse_bytes, to_string, Style, Value};
use retainpdf_net::{Body, Cancel, Failure, Http, Request, Response};
use retainpdf_normalize::passes::ocr_model::{OcrModel, Unavailable};
use retainpdf_py::read_json;
use retainpdf_translation_core::artifacts::DispatchGate;
use std::path::{Path, PathBuf};
use std::sync::{Arc, LazyLock, Mutex};

/// 各任务共用的缓存（请求、领域）换到临时目录，不写进仓库的 `data/`。
static SHARED: LazyLock<PathBuf> = LazyLock::new(|| {
    let root = std::env::temp_dir().join(format!("retainpdf-translate-shared-{}", std::process::id()));
    std::env::set_var("OUTPUT_ROOT", &root);
    root
});

/// 假模型：通读、逐页、审校、普通引擎的单块各回一句像样的，发来的请求都记下。`refuses` 时一律说 Key 不对。
#[derive(Default)]
struct Model {
    sent: Mutex<Vec<Value>>,
    refuses: bool,
}

impl Model {
    fn answer(body: &Value) -> Value {
        let payload = body["messages"][0]["content"].as_str().and_then(|text| retainpdf_json::parse(text).ok()).unwrap_or_default();
        let input = match body["tool_choice"]["name"].as_str() {
            Some("submit_reading") => object! { "genre" => "science_paper", "domain" => "物理", "terms" => array![], "headings" => array![] },
            Some(_) => object! { "issues" => array![] },
            None => {
                const CHINESE: &str = "这是译文，讲的是在低温下测量晶体的晶格振动，还有热量怎么散失、怎么得到。";
                let text = match payload["required_ids"].as_array() {
                    Some(ids) => ids.iter().map(|id| format!("@@ {}\n{CHINESE}\n\n", id.as_str().unwrap())).collect(),
                    None => CHINESE.to_owned(),
                };
                return array![object! { "type" => "text", "text" => text }];
            }
        };
        array![object! { "type" => "tool_use", "id" => "t", "name" => body["tool_choice"]["name"].clone(), "input" => input }]
    }
}

struct Whole(Option<Vec<u8>>);

impl Body for Whole {
    fn next(&mut self) -> Result<Option<Vec<u8>>, Failure> {
        Ok(self.0.take())
    }
}

pub(crate) fn reply(request: &Request, status: u16, answer: &Value) -> Response {
    Response {
        status,
        reason: String::new(),
        url: request.url.clone(),
        headers: vec![("content-type".into(), "application/json".into())],
        body: Box::new(Whole(Some(to_string(answer, &Style::utf8(None)).into_bytes()))),
    }
}

impl Http for Model {
    fn send(&self, request: &Request, _: &Cancel) -> Result<Response, Failure> {
        let body = parse_bytes(request.body.as_deref().unwrap()).unwrap();
        let (status, answer) = if self.refuses {
            (401, object! { "error" => object! { "type" => "authentication_error", "message" => "invalid x-api-key" } })
        } else {
            let usage = object! { "input_tokens" => 10, "output_tokens" => 5 };
            (200, object! { "content" => Self::answer(&body), "stop_reason" => "end_turn", "usage" => usage })
        };
        self.sent.lock().unwrap().push(body);
        Ok(reply(request, status, &answer))
    }
}

/// 一个任务目录：两页，每页一段。`topic` 不一样，缓存就不会互相命中。
pub(crate) struct Job(PathBuf);

impl Job {
    pub(crate) fn new(topic: &str) -> Self {
        LazyLock::force(&SHARED);
        let root = std::env::temp_dir().join(format!("retainpdf-translate-{topic}-{}", std::process::id()));
        _ = std::fs::remove_dir_all(&root);
        for dir in ["source", "ocr", "translated", "rendered", "artifacts", "logs", "specs"] {
            std::fs::create_dir_all(root.join(dir)).unwrap();
        }
        // 没有文字层：目录、表格都用不上它
        std::fs::write(root.join("source/a.pdf"), "").unwrap();
        let page = |index: i64| {
            let text = format!("The lattice vibrations of the {topic} crystal are measured at low temperature.");
            let block = object! {
                "block_id" => format!("p{:03}-b0000", index + 1), "page_index" => index, "order" => 0, "type" => "text", "sub_type" => "body",
                "bbox" => array![50, 100, 500, 160], "text" => format!("{text} {}", ["Heat is lost.", "Heat is gained."][index as usize]), "layout_role" => "paragraph", "semantic_role" => "body",
                "structure_role" => "body", "policy" => object! { "translate" => true }, "lines" => array![], "segments" => array![],
                "tags" => array![], "derived" => object! {}, "metadata" => object! {}, "source" => object! {},
            };
            object! { "page_index" => index, "page" => index + 1, "width" => 612, "height" => 792, "unit" => "pt", "blocks" => array![block], "metadata" => object! {} }
        };
        let document = object! {
            "schema" => "normalized_document_v1", "schema_version" => "1.0", "document_id" => "d", "source" => object! { "provider" => "test" },
            "page_count" => 2, "pages" => array![page(0), page(1)], "assets" => object! {}, "derived" => object! {}, "markers" => object! {},
        };
        std::fs::write(root.join("ocr/document.v1.json"), to_string(&document, &Style::utf8(None))).unwrap();
        Self(root)
    }

    /// `fast` 不认领域，少一个请求；Key 随便找个一定有值的环境变量。
    fn spec(&self, engine: &str) -> Spec {
        self.spec_with("engine", engine)
    }

    /// 只改一个参数的说明。
    pub(crate) fn spec_with(&self, name: &str, value: &str) -> Spec {
        let at = |name: &str| self.0.join(name).to_string_lossy().into_owned();
        let mut spec = object! {
            "schema_version" => "translate.stage.v1", "stage" => "translate",
            "job" => object! { "job_id" => "j", "job_root" => at(""), "workflow" => "translate" },
            "inputs" => object! { "source_json" => at("ocr/document.v1.json"), "source_pdf" => at("source/a.pdf"), "layout_json" => Value::Null },
            "params" => object! {
                "mode" => "fast", "model" => "claude-haiku-5-5", "base_url" => "http://127.0.0.1:9/v1",
                "credential_ref" => "env:PATH", "api_protocol" => "anthropic", "workers" => 2, "start_page" => 0, "end_page" => -1,
            },
        };
        spec.get_mut("params").and_then(Value::as_object_mut).unwrap().insert(name, value);
        let path = self.0.join("specs/translate.spec.json");
        std::fs::write(&path, to_string(&spec, &Style::utf8(None))).unwrap();
        Spec::load(&path).unwrap()
    }

    fn run(&self, engine: &str, model: &Arc<Model>) -> Result<(), String> {
        let gate = Arc::new(DispatchGate::default());
        run(&self.spec(engine), model.clone(), &gate, &no_ocr).map_err(|error| error.to_string())
    }

    fn read(&self, name: &str) -> Value {
        read_json(Path::new(&self.0.join(name))).unwrap()
    }
}

pub(crate) fn no_ocr() -> Result<&'static dyn OcrModel, Unavailable> {
    Err(Unavailable { reason: "ocr_engine_unavailable".into(), detail: String::new() })
}

impl Drop for Job {
    fn drop(&mut self) {
        _ = std::fs::remove_dir_all(&self.0);
    }
}

#[test]
fn a_whole_job_is_translated_and_a_second_run_asks_nothing() {
    let (job, model) = (Job::new("silver"), Arc::new(Model::default()));
    job.run("agent", &model).unwrap();
    let pages = model.sent.lock().unwrap().iter().filter(|body| body["tool_choice"].is_null()).count();
    assert_eq!(pages, 2, "一页一次");
    let manifest = job.read("translated/translation-manifest.json");
    assert_eq!(manifest["pages"].as_array().unwrap().len(), 2);
    for page in ["translated/page-001.json", "translated/page-002.json"] {
        assert!(to_string(&job.read(page), &Style::utf8(None)).contains("这是译文"), "{page}");
    }
    let summary = job.read("artifacts/pipeline_summary.json");
    assert_eq!(summary["invocation"]["stage"].as_str(), Some("translate"));

    model.sent.lock().unwrap().clear();
    job.run("agent", &model).unwrap();
    assert_eq!(model.sent.lock().unwrap().len(), 0, "断点里都有了");
}

#[test]
fn a_refused_key_stops_the_job_and_a_good_one_picks_it_up() {
    let job = Job::new("copper");
    let refusing = Arc::new(Model { refuses: true, ..Model::default() });
    assert!(job.run("agent", &refusing).is_err());
    let model = Arc::new(Model::default());
    job.run("agent", &model).unwrap();
    assert!(!model.sent.lock().unwrap().is_empty());
}

#[test]
fn the_classic_engine_translates_a_whole_job_too() {
    let (job, model) = (Job::new("iron"), Arc::new(Model::default()));
    job.run("", &model).unwrap();
    assert!(!model.sent.lock().unwrap().is_empty(), "没写就是普通引擎");
    for page in ["translated/page-001.json", "translated/page-002.json"] {
        assert!(to_string(&job.read(page), &Style::utf8(None)).contains("这是译文"), "{page}");
    }

    model.sent.lock().unwrap().clear();
    job.run("legacy", &model).unwrap();
    assert_eq!(model.sent.lock().unwrap().len(), 0, "断点里都有了");
    assert!(job.run("other", &model).unwrap_err().contains("unknown translation engine 'other'"));
}

#[test]
fn classic_sends_one_paragraph_per_request_even_for_an_old_batch_size() {
    let (job, model) = (Job::new("palladium"), Arc::new(Model::default()));
    let mut spec = job.spec("legacy");
    spec.request.batch_size = 8;
    run(&spec, model.clone(), &Arc::new(DispatchGate::default()), &no_ocr).unwrap();
    let sent = model.sent.lock().unwrap();
    assert_eq!(sent.len(), 2);
    for body in sent.iter() {
        let messages = to_string(&body["messages"], &Style::utf8(None));
        assert!(messages.contains("Heat is lost.") ^ messages.contains("Heat is gained."));
        assert!(!messages.contains("<<<ITEM"));
        let system = to_string(&body["system"], &Style::utf8(None));
        assert_eq!(system.matches("Rule profile (general_sci)").count(), 1);
    }
}

#[test]
fn a_block_is_translated_again_without_touching_the_job() {
    let (job, model) = (Job::new("zinc"), Arc::new(Model::default()));
    job.run("legacy", &model).unwrap();
    let saved = std::fs::read(job.0.join("translated/page-002.json")).unwrap();
    let id = job.read("translated/page-002.json")[0]["item_id"].as_str().unwrap().to_owned();
    let replay = |id: &str, refuses| crate::replay(&job.0, id, Arc::new(Model { refuses, ..Model::default() }));

    // Key 不对写在结果里，不算命令失败
    let refused = replay(&id, true).unwrap();
    assert_eq!(refused["replay_error"]["type"].as_str(), Some("HTTPError"), "{:?}", refused["replay_error"]);
    assert!(refused["replay_result"].is_null() && refused["unit"].is_null());

    let done = replay(&id, false).unwrap();
    assert!(done["replay_error"].is_null(), "{:?}", done["replay_error"]);
    assert!(done["replay_result"]["translated_text"].as_str().unwrap().contains("这是译文"));
    assert_eq!((done["page_idx"].as_i64(), done["policy_after"]["should_translate"].as_bool()), (Some(1), Some(true)));
    assert_eq!(std::fs::read(job.0.join("translated/page-002.json")).unwrap(), saved);

    assert!(replay("没有这块", false).unwrap_err().to_string().contains("translation item not found: 没有这块"));
}

/// 固化的真实任务说明（占位路径换成临时目录）读得进来，每个参数都有人读。写的那一侧由 `retainpdf-data` 的
/// `stage_specs_keep_loader_contract_keys` 拿同一份样本对：加、删参数两边都会红。
#[test]
fn the_golden_spec_loads_and_every_param_is_read() {
    let fixture = concat!(env!("CARGO_MANIFEST_DIR"), "/../../../tests/fixtures/golden-jobs/chem-6ada81-10p/specs/translate.spec.json");
    let job = Job::new("golden-spec");
    let mut spec = retainpdf_json::parse(&std::fs::read_to_string(fixture).unwrap()).unwrap();
    for (key, file) in [("source_json", "ocr/document.v1.json"), ("source_pdf", "source/a.pdf")] {
        let file = job.0.join(file).to_string_lossy().into_owned();
        spec.get_mut("inputs").and_then(Value::as_object_mut).unwrap().insert(key, file);
    }
    let path = job.0.join("specs/translate.spec.json");
    std::fs::write(&path, to_string(&spec, &Style::utf8(None))).unwrap();
    let loaded = Spec::load(&path).unwrap();
    assert_eq!(Some(loaded.request.batch_size as i64), spec["params"]["batch_size"].as_i64());

    let reader = include_str!("spec.rs");
    for (key, _) in spec["params"].as_object().unwrap().iter() {
        // 审校的模型和地址是 `reviewer_` 拼出来的
        let name = if ["reviewer_model", "reviewer_base_url"].contains(&key) { &key["reviewer_".len()..] } else { key };
        assert!(reader.contains(&format!("\"{name}\"")), "没人读参数 {key}");
    }
    // 没写每批几块时用的数，和后端默认的一样；用 1 就等于关掉合并翻译
    assert_eq!(job.spec("legacy").request.batch_size as i64, retainpdf_core::models::request::CreateJobInput::default().translation.batch_size);
}
