//! 照参数文件翻一本书，`tools/compare.py` 拿它和 Python 版对。请求只该往本机的假服务发。
use retainpdf_json::{object, to_string, Object, Style, Value};
use retainpdf_model_client::{Client, Clock, ControlContext, ExecutorRoute, Result, Settings};
use retainpdf_net::{Cancel, Failure, Http, Request as HttpRequest, Response};
use retainpdf_providers::AskHttp;
use retainpdf_py::{read_json, str_or_empty};
use retainpdf_stage_base::events::{EventWriter, Events};
use retainpdf_translation_classic::{Classic, Refine};
use retainpdf_translation_core::terms::glossary_from_values;
use retainpdf_translation_core::Pages;
use retainpdf_translation_workflow::engine::{Endpoint, Glossary, Plan, Preparation, Request, Shared};
use retainpdf_translation_workflow::execute::{execute, Finished};
use retainpdf_translation_workflow::pages::PagePaths;
use std::path::PathBuf;
use std::sync::Arc;
use std::time::{Duration, Instant};

/// 最多等一秒。
struct Impatient(AskHttp);

impl Http for Impatient {
    fn send(&self, request: &HttpRequest, cancel: &Cancel) -> std::result::Result<Response, Failure> {
        assert!(request.url.starts_with("http://127.0.0.1:"), "只许发给本机的假服务");
        let second = Duration::from_secs(1);
        self.0.send(&HttpRequest { connect_timeout: second, read_timeout: second, ..request.clone() }, cancel)
    }
}

/// 该等的只等百分之一。
struct Hurried(Instant);

impl Clock for Hurried {
    fn now(&self) -> Duration {
        self.0.elapsed()
    }

    fn sleep(&self, time: Duration, _: &Cancel) {
        std::thread::sleep(time / 100);
    }

    fn random(&self) -> f64 {
        0.37
    }
}

/// 别的包的几步，两边都不做。
struct Nothing;

impl Refine for Nothing {
    fn prepare(&self, _: &Plan, _: &str) -> Result<Preparation> {
        Ok(Preparation::default())
    }

    fn rebuild_garbled(&self, _: &Plan, _: &mut Pages, _: &PagePaths) -> Result<()> {
        Ok(())
    }

    fn repair(&self, _: &Plan, _: &ControlContext, _: &mut Pages, _: &PagePaths) -> Result<()> {
        Ok(())
    }

    fn recover(&self, _: &Plan, _: &ControlContext, _: &mut Pages, _: &PagePaths) -> Result<()> {
        Ok(())
    }
}

fn run(it: &Value) -> Result<Object> {
    let text = |key: &str| str_or_empty(&it[key]).into_owned();
    let number = |key: &str, default: i64| it[key].as_i64().unwrap_or(default);
    let entries = glossary_from_values(it["glossary"].as_array().unwrap_or_default());
    let request = Request {
        document: text("document").into(),
        ocr_dir: Some(PathBuf::from(text("ocr_dir"))).filter(|dir| !dir.as_os_str().is_empty()),
        source_pdf: None,
        output_dir: text("output_dir").into(),
        start_page: 0,
        end_page: -1,
        translator: Endpoint { model: text("model"), base_url: text("base_url"), api_key: "test-key".into() },
        reviewer: Endpoint::default(),
        workers: number("workers", 4) as usize,
        batch_size: number("batch_size", 1) as usize,
        classify_batch_size: 12,
        mode: text("mode"),
        math_mode: text("math_mode"),
        skips_titles: false,
        rule_profile_name: "general_sci".into(),
        custom_rules_text: text("rules"),
        context_mode: text("context_mode"),
        glossary_mode: "matched".into(),
        memory_mode: text("memory_mode"),
        preparation: "off".into(),
        glossary: Glossary { inline_entries: entries.len() as i64, entries, ..Default::default() },
        invocation: Object::new(),
    };
    let events = Events::from(EventWriter::new("job", &PathBuf::from(text("logs_dir")), "", |_: &Value| Ok(()))?);
    let client = Client::new(Arc::new(Impatient(AskHttp::default())), Settings::from_env())
        .with_clock(Arc::new(Hurried(Instant::now())))
        .with_events(events.clone())
        .with_executor(ExecutorRoute::from_env()?);
    let (client, gate) = (Arc::new(client), Arc::default());
    let shared = Shared { client: &client, events: &events, sink: &|_: &Value| Ok(()), gate: &gate };
    let Finished { diagnostics, total_items, translated_items, review, glossary, .. } =
        execute(request, &Classic { refine: &Nothing }, shared, None)?;
    let result = object! {
        "diagnostics" => diagnostics.build_summary(), "total" => total_items, "translated" => translated_items,
        "review" => review, "glossary" => glossary,
    };
    Ok(result.as_object().cloned().unwrap_or_default())
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let result = match read_json(args[1].as_ref()).map_err(Into::into).and_then(|it| run(&it)) {
        Ok(result) => result.into(),
        Err(error) => object! { "error" => error.kind(), "message" => error.to_string() },
    };
    std::fs::write(&args[2], to_string(&result, &Style::utf8(None))).expect("写结果");
}
