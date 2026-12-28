//! 从标准输入一行读一个场景，跑翻译的模型请求层，结果写到标准输出。`retainpdf-model-client` 的 `tools/compare.py` 拿它和 Python 版对。
use retainpdf_json::{object, parse, to_string, Object, Style, Value};
use retainpdf_model_client::*;
use retainpdf_net::{Cancel, Failure, Http, Request, Response};
use retainpdf_http::ModelHttp;
use retainpdf_py::{str_or_empty, Py};
use retainpdf_stage_base::events::{EventWriter, Events};
use retainpdf_stage_base::usage::Ledger;
use retainpdf_translation_core::artifacts::{RequestJournal, RunDiagnostics, RunSettings};
use retainpdf_translation_core::terms::glossary_from_values;
use std::path::PathBuf;
use std::sync::{Arc, Mutex};
use std::time::Duration;

/// 请求都改道到本机的假服务，原来的主机写在路径里。
struct Detour {
    http: ModelHttp,
    /// `http://127.0.0.1:端口/场景`
    to: String,
}

impl Http for Detour {
    fn send(&self, request: &Request, cancel: &Cancel) -> std::result::Result<Response, Failure> {
        let (scheme, rest) = request.url.split_once("://").unwrap_or_default();
        if rest.starts_with("127.0.0.1:") || rest.contains(".invalid/") {
            return self.http.send(request, cancel);
        }
        let (host, path) = rest.split_once('/').unwrap_or((rest, ""));
        let rest = format!("{}/{path}", host.to_lowercase());
        let detour = Request {
            method: request.method,
            url: format!("{}/{scheme}/{rest}", self.to),
            headers: request.headers.clone(),
            body: request.body.clone(),
            connect_timeout: request.connect_timeout,
            read_timeout: request.read_timeout,
            direct: request.direct,
        };
        let mut response = self.http.send(&detour, cancel)?;
        response.url = format!("{scheme}://{rest}");
        Ok(response)
    }
}

/// 只有等待才走字的钟。
#[derive(Default)]
struct FakeClock(Mutex<(Duration, Vec<Value>)>);

impl Clock for FakeClock {
    fn now(&self) -> Duration {
        self.0.lock().unwrap().0
    }

    fn sleep(&self, time: Duration, _: &Cancel) {
        let mut state = self.0.lock().unwrap();
        state.0 += time;
        state.1.push(retainpdf_py::round(time.as_secs_f64(), 6).into());
    }

    fn random(&self) -> f64 {
        0.37
    }
}

fn describe(error: &Error) -> Value {
    let info = &error.info;
    object! {
        "kind" => error.kind(),
        "message" => error.to_string(),
        "failure" => vec![Value::from(&*info.failure_code), (&*info.failure_summary).into(), (&*info.failure_suggestion).into()],
        "status_code" => info.status_code,
        "provider_code" => &*info.provider_code,
        "upstream" => vec![Value::from(&*info.upstream_provider), info.upstream_http_status.into(), (&*info.upstream_code).into()],
        "http_status" => error.http_status(),
        "cause" => info.cause.as_ref().map(|cause| format!("{}: {}", cause.kind, cause.message)),
        "describe" => error.describe(),
        "is" => vec![
            Value::from(error.is_quota()), error.is_auth().into(), error.is_model_unavailable().into(),
            error.is_content_rejected().into(), error.is_non_retryable().into(), error.is_credential_rejection().into(),
            error.is_transient().into(), error.is_request_too_long().into(),
        ],
        "retry_after" => error.retry_after(),
        "partial" => error.incomplete().map(|it| format!("{}|{}", it.kind.name(), it.partial)),
        "rejection" => error.rejection().map(|it| it.describe()),
    }
}

pub fn outcome<T: Into<Value>>(result: Result<T>) -> Value {
    match result {
        Ok(value) => object! { "ok" => value },
        Err(error) => describe(&error),
    }
}

fn text(value: &Value, key: &str) -> String {
    str_or_empty(&value[key]).into_owned()
}

fn list(value: &Value) -> &[Value] {
    value.as_array().unwrap_or_default()
}

fn connection(value: &Value) -> Connection<'_> {
    let get = |key: &str| value[key].as_str().unwrap_or_default();
    Connection { base_url: get("base_url"), model: get("model"), protocol: get("protocol"), thinking: get("thinking") }
}

pub fn run_client(it: &Value, http: Arc<dyn Http>) -> Result<Value> {
    let dir = PathBuf::from(text(it, "dir"));
    let var = |name: &str| it["env"][name].as_str().map(str::to_owned);
    let clock = Arc::new(FakeClock::default());
    let events = Events::from(EventWriter::new("job", &dir, "", |_: &Value| Ok(()))?);
    let client = Client::new(http, Settings::from_vars(var))
        .with_clock(clock.clone())
        .with_events(events)
        .with_ledger(Ledger::new(&dir.join("ledger.jsonl"), "job"));
    let client = match ExecutorRoute::from_vars(var) {
        Ok(executor) => Arc::new(client.with_executor(executor)),
        Err(error) => return Ok(object! { "results" => vec![describe(&error)] }),
    };
    if it["translator"].as_object().is_some() {
        client.connections.register_stage(connection(&it["translator"]), connection(&it["reviewer"]));
    }
    let diagnostics = it["diagnostics"].as_object().is_some().then(|| {
        let of = &it["diagnostics"];
        let settings = RunSettings {
            provider_family: text(of, "family"),
            model: text(of, "model"),
            base_url: text(of, "base_url"),
            workers: of["workers"].as_i64().unwrap_or(4) as usize,
            batch_size: 1,
            classify_batch_size: 1,
        };
        let journal = RequestJournal::open(&dir.join("journal.jsonl"), "attempt", Arc::default()).ok();
        Arc::new(RunDiagnostics::new(settings, journal))
    });
    let mut results = Vec::new();
    for call in list(&it["calls"]) {
        let done = run_call(&client, call, diagnostics.as_ref(), &dir);
        results.push(outcome(done));
        if let (Some(diagnostics), Some(url)) = (&diagnostics, call["base_url"].as_str()) {
            if let Err(error) = check_credential(diagnostics, url, &text(call, "api_key"), &text(call, "model")) {
                results.push(describe(&error));
            }
        }
    }
    let sleeps = std::mem::take(&mut clock.0.lock().unwrap().1);
    Ok(object! { "results" => results, "sleeps" => sleeps, "summary" => diagnostics.map(|it| it.build_summary()) })
}

fn run_call(client: &Arc<Client>, call: &Value, diagnostics: Option<&Arc<RunDiagnostics>>, dir: &std::path::Path) -> Result<Value> {
    if call["domain"].as_str().is_some() {
        let how = Infer {
            api_key: text(call, "api_key"),
            model: text(call, "model"),
            base_url: text(call, "base_url"),
            output_dir: Some(dir.join("translated")),
            diagnostics: diagnostics.cloned(),
        };
        return infer_domain_context(client, &text(call, "domain"), &how).map(Value::from);
    }
    let request = |unit: Option<&Unit>| {
        client.request(&Call {
            messages: list(&call["messages"]),
            api_key: call["api_key"].as_str().unwrap_or_default(),
            model: call["model"].as_str().unwrap_or_default(),
            base_url: call["base_url"].as_str().unwrap_or_default(),
            temperature: call["temperature"].as_f64().unwrap_or(0.2),
            format: Some(&call["format"]).filter(|format| !format.is_null()),
            timeout_s: call["timeout"].as_i64().unwrap_or(5) as u64,
            label: call["label"].as_str().unwrap_or_default(),
            max_attempts: call["max_attempts"].as_i64().map(|count| count as u32),
            protocol: call["protocol"].as_str().unwrap_or_default(),
            thinking: call["thinking"].as_str().unwrap_or_default(),
            diagnostics: diagnostics.map(|it| &**it),
            unit,
        })
    };
    if call["scope"].is_null() && call["items"].is_null() {
        return request(None).map(Value::from);
    }
    if !call["scope"].is_null() {
        return client.scoped(&text(call, "scope"), call["identities"].clone(), request).map(Value::from);
    }
    if call["check_batch"].as_bool() == Some(true) {
        return client.check_batch(list(&call["items"])).map(|()| Value::Null);
    }
    // 回答是一个对象：编号 → 译文；没给全的要重来，不是 JSON 的是格式坏了
    let done = client.translate_unit(None, list(&call["items"]), |items, unit| {
        let reply = parse(&request(unit)?).map_err(retainpdf_py::Error::from)?;
        let (mut accepted, mut retry) = (Object::new(), Vec::new());
        for item in items {
            let id = item.trimmed("item_id")?;
            match reply.find(&id)? {
                Some(translated) => accepted.insert(id, translated.clone()),
                None => {
                    retry.push(item.clone());
                    None
                }
            };
        }
        Ok(if retry.is_empty() { Translated::All(accepted) } else { Translated::Part(accepted, retry) })
    })?;
    Ok(match done {
        Translated::All(result) => result.into(),
        Translated::Part(result, _) => vec![Value::from(result)].into(),
    })
}

pub fn run_control(it: &Value) -> Result<Value> {
    let context = ControlContext {
        domain_guidance: text(it, "domain"),
        rule_guidance: text(it, "rule"),
        style_guidance: text(it, "style"),
        extra_guidance: text(it, "extra"),
        glossary_mode: GlossaryMode::parse(&text(it, "mode")),
        glossary: glossary_from_values(list(&it["glossary"])),
        term_base: glossary_from_values(list(&it["term_base"])),
        timeouts: Timeouts::for_provider(&text(it, "base_url")),
        ..ControlContext::default()
    };
    let item = &it["item"];
    let guidance = |it: &ControlContext| -> Result<Value> {
        Ok(vec![Value::from(it.terms_guidance()?), it.merged_guidance()?.into(), it.system_guidance().into()].into())
    };
    let scoped = context.for_item(item)?;
    let timeouts = scoped.timeouts;
    Ok(vec![
        guidance(&context)?,
        guidance(&scoped)?,
        guidance(context.for_batch(&[item.clone(), item.clone()])?.as_ref())?,
        context.term_scope_summary(item)?,
        scoped.term_scope_summary(item)?,
        [timeouts.plain_text, timeouts.batch, timeouts.formula_segments, timeouts.long_plain_text, timeouts.tail]
            .map(|it| Value::from(it as i64))
            .to_vec()
            .into(),
    ]
    .into())
}

pub fn run_text(it: &Value) -> Value {
    let (content, id) = (text(it, "text"), text(it, "item_id"));
    let pairs = |pairs: Vec<(String, &'static str)>| pairs.into_iter().collect::<Object>();
    vec![
        outcome(structured::extract_json_text(&content)),
        outcome(structured::extract_single_translation(&content, &id)),
        outcome(Ok(structured::unwrap_translation_shell(&content, &id))),
        outcome(Ok(structured::escape_latex_backslashes(&content))),
        outcome(structured::parse_structured_json(&content)),
        outcome(structured::parse_domain_context(&content, "preview")),
        outcome(structured::parse_continuation_review(&content).map(pairs)),
        outcome(structured::parse_garbled_reconstruction(&content)),
        outcome(structured::extract_string_field(&content, &["translated_text", "decision"])),
        outcome(Ok(payload::result_entry(&id, &content))),
        outcome(Ok(payload::text_preview(&content, 30))),
    ]
    .into()
}

/// 一个模型的思考档位表。
pub fn run_menu(it: &Value) -> Value {
    let protocol = retainpdf_model_wire::Protocol::parse(&text(it, "protocol"));
    let Some(menu) = retainpdf_model_wire::thinking_menu(protocol, &text(it, "model"), &text(it, "base_url")) else { return Value::Null };
    let levels = menu.levels.iter().map(|level| object! { "value" => &*level.value, "fields" => fields(&level.candidates) });
    object! {
        "levels" => levels.collect::<Vec<_>>(),
        "by_setting" => menu.by_setting.iter().map(|value| Value::from(&**value)).collect::<Vec<_>>(),
        "guessed" => menu.guessed,
        "source" => &*menu.source,
    }
}

fn fields(candidates: &[Object]) -> Vec<Value> {
    candidates.iter().cloned().map(Value::from).collect()
}

fn main() {
    let port = std::env::args().nth(1).expect("要假服务的端口");
    for line in std::io::stdin().lines() {
        let it = parse(&line.expect("读不了标准输入")).expect("场景不是 JSON");
        println!("\u{1}begin");
        let result = match it["op"].as_str() {
            Some("text") => run_text(&it),
            Some("control") => outcome(run_control(&it)),
            Some("menu") => run_menu(&it),
            _ => {
                let to = format!("http://127.0.0.1:{port}/r-{}", text(&it, "id"));
                outcome(run_client(&it, Arc::new(Detour { http: ModelHttp::default(), to })))
            }
        };
        println!("\u{1}{}", to_string(&result, &Style::default()));
    }
}
