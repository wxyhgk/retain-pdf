//! 和 Python 对照用，由 `tools/compare_refine.py` 调：第一个参数是场景文件，第二个是本机假模型服务的端口。
//! 日志照常写到标准输出，最后一行是结果。
use retainpdf_json::{object, parse, to_string, Object, Style, Value};
use retainpdf_model_client::{Client, Clock, ControlContext, Result, Settings};
use retainpdf_net::{Body, Cancel, Failure, Http, Request, Response};
use retainpdf_py::{read_json, str_or_empty};
use retainpdf_stage_base::events::{EventWriter, Events};
use retainpdf_translation_core::artifacts::{DispatchGate, RequestJournal, RunDiagnostics, RunSettings};
use retainpdf_translation_core::payload::load_translations;
use retainpdf_translation_core::terms::glossary_from_values;
use retainpdf_translation_core::Pages;
use retainpdf_translation_refine::{preparation, refine, repair};
use retainpdf_translation_services::policy::PolicyConfig;
use retainpdf_translation_workflow::engine::{self, Endpoint, Glossary, Plan, Shared};
use retainpdf_translation_workflow::pages::PagePaths;
use std::io::{Read, Write};
use std::net::TcpStream;
use std::path::{Path, PathBuf};
use std::sync::Arc;
use std::time::{Duration, Instant};

/// 所有请求都发给本机的假服务，原来的地址写在路径里。
struct Fake(String);

impl Http for Fake {
    fn send(&self, request: &Request, _: &Cancel) -> std::result::Result<Response, Failure> {
        let failed = |error: std::io::Error| Failure::Other(error.to_string());
        let mut stream = TcpStream::connect(format!("127.0.0.1:{}", self.0)).map_err(failed)?;
        let body = request.body.clone().unwrap_or_default();
        let mut head = format!("{} /{} HTTP/1.1\r\nHost: fake\r\nContent-Length: {}\r\n", request.method, request.url, body.len());
        for (name, value) in &request.headers {
            head += &format!("{name}: {value}\r\n");
        }
        stream.write_all((head + "\r\n").as_bytes()).and_then(|()| stream.write_all(&body)).map_err(failed)?;
        let mut answer = Vec::new();
        stream.read_to_end(&mut answer).map_err(failed)?;
        let at = answer.windows(4).position(|window| window == b"\r\n\r\n").ok_or(Failure::Disconnected)?;
        let head = String::from_utf8_lossy(&answer[..at]).into_owned();
        let status = head.split(' ').nth(1).and_then(|status| status.parse().ok()).unwrap_or(0);
        let headers = head.lines().skip(1).filter_map(|line| line.split_once(": "));
        Ok(Response {
            status,
            reason: head.lines().next().unwrap_or_default().splitn(3, ' ').nth(2).unwrap_or_default().to_owned(),
            url: request.url.clone(),
            headers: headers.map(|(name, value)| (name.into(), value.into())).collect(),
            body: Box::new(Whole(Some(answer[at + 4..].to_vec()))),
        })
    }
}

struct Whole(Option<Vec<u8>>);

impl Body for Whole {
    fn next(&mut self) -> std::result::Result<Option<Vec<u8>>, Failure> {
        Ok(self.0.take().filter(|body| !body.is_empty()))
    }
}

/// 重试之间不等。
struct NoWait(Instant);

impl Clock for NoWait {
    fn now(&self) -> Duration {
        self.0.elapsed()
    }

    fn sleep(&self, _: Duration, _: &Cancel) {}

    fn random(&self) -> f64 {
        0.5
    }
}

fn text(case: &Value, key: &str) -> String {
    str_or_empty(&case[key]).into_owned()
}

fn number(case: &Value, key: &str) -> usize {
    case[key].as_i64().unwrap_or(0) as usize
}

fn run(case: &Value, port: &str) -> Result<Value> {
    let root = PathBuf::from(text(case, "root"));
    let translated = root.join("translated");
    let events = Events::from(EventWriter::new("job", &root.join("logs"), "", |_: &Value| Ok(()))?);
    let client = Client::new(Arc::new(Fake(port.into())), Settings::from_env()).with_clock(Arc::new(NoWait(Instant::now())));
    let client = Arc::new(client.with_events(events.clone()));
    if case["op"].as_str() == Some("refine") {
        return Ok(refine::run(&client, &events, &root, &translated, &refine::Config::read(&case["config"])).into());
    }
    let entries = glossary_from_values(case["glossary"].as_array().unwrap_or_default());
    let request = engine::Request {
        document: root.join("document.json"),
        output_dir: translated.clone(),
        translator: Endpoint { model: text(case, "model"), base_url: text(case, "base_url"), api_key: text(case, "api_key") },
        workers: number(case, "workers"),
        glossary: Glossary { entries: entries.clone(), ..Default::default() },
        ..Default::default()
    };
    let settings = RunSettings {
        provider_family: "fake".into(),
        model: request.translator.model.clone(),
        base_url: request.translator.base_url.clone(),
        workers: request.workers,
        batch_size: 1,
        classify_batch_size: 1,
    };
    let journal = RequestJournal::open(&root.join("journal.jsonl"), "attempt", Arc::default()).ok();
    let mut policy = PolicyConfig::new("sci", "direct_typst", false, &text(case, "rule_profile"), &text(case, "custom_rules"));
    policy.domain_context = case["domain"].as_object().cloned().unwrap_or_default();
    let gate = Arc::new(DispatchGate::default());
    let plan = Plan {
        request: &request,
        shared: Shared { client: &client, events: &events, sink: &|_: &Value| Ok(()), gate: &gate },
        diagnostics: Arc::new(RunDiagnostics::new(settings, journal)),
        document: if case["op"].as_str() == Some("prepare") { read_json(&request.document)? } else { Value::Null },
        pages: number(case, "start")..=number(case, "end"),
        policy,
        fixed_translations: Object::new(),
        book_terms: Vec::new(),
    };
    let done = if case["op"].as_str() == Some("prepare") {
        let prepared = preparation::prepare(&plan, &text(case, "mode"))?;
        let terms = prepared.term_base.iter().map(|entry| entry.to_json().into()).collect::<Vec<Value>>();
        object! { "style" => prepared.style_guidance, "terms" => terms, "identity" => prepared.identity }
    } else {
        let (mut book, mut paths) = (Pages::new(), PagePaths::new());
        for (page, name) in case["pages"].as_object().into_iter().flat_map(Object::iter) {
            let (page, path) = (page.parse().unwrap_or(0), translated.join(&*str_or_empty(name)));
            book.insert(page, load_translations(&path, true)?);
            paths.insert(page, path);
        }
        let context = ControlContext { glossary: entries, ..Default::default() };
        repair::rebuild_garbled(&plan, &mut book, &paths)?;
        repair::repair_flawed(&plan, &mut book, &paths, &context)?;
        repair::recover_untranslated(&plan, &mut book, &paths, &context)?;
        book.into_values().map(Value::from).collect::<Vec<_>>().into()
    };
    Ok(object! { "done" => done, "summary" => plan.diagnostics.build_summary() })
}

fn main() {
    let args: Vec<_> = std::env::args().collect();
    let case = parse(&std::fs::read_to_string(Path::new(&args[1])).expect("场景文件")).expect("JSON");
    let result = run(&case, &args[2]).unwrap_or_else(|error| object! { "error" => vec![error.kind().to_owned(), error.to_string()] });
    println!("RESULT {}", to_string(&result, &Style::utf8(None)));
}
