//! 发一次请求：重试、等待、换字段、记账、叫停。
mod common;

use common::{chat, client, json, with_settings, FakeClock, Reply};
use retainpdf_json::{object, Value};
use retainpdf_model_client::{check_credential, schemas, Call, Connection, IncompleteKind, Settings};
use retainpdf_net::{Cancel, Failure};
use retainpdf_stage_base::usage::Ledger;
use retainpdf_translation_core::artifacts::{DispatchGate, RequestJournal, RunDiagnostics, RunSettings};
use std::path::PathBuf;
use std::sync::Arc;
use std::time::Duration;

fn messages() -> Vec<Value> {
    vec![object! { "role" => "user", "content" => "hi" }]
}

fn call(messages: &[Value]) -> Call<'_> {
    Call { messages, api_key: "secret-key", model: "gpt-5.5", base_url: "https://api.openai.com/v1", ..Call::default() }
}

fn dir(name: &str) -> PathBuf {
    let dir = std::env::temp_dir().join(format!("retainpdf-model-client-{name}-{}", std::process::id()));
    _ = std::fs::remove_dir_all(&dir);
    std::fs::create_dir_all(&dir).unwrap();
    dir
}

fn diagnostics(name: &str, gate: Arc<DispatchGate>) -> (RunDiagnostics, PathBuf) {
    let path = dir(name).join("journal.jsonl");
    let settings = RunSettings {
        provider_family: "openai".into(),
        model: "gpt-5.5".into(),
        base_url: String::new(),
        workers: 1,
        batch_size: 1,
        classify_batch_size: 1,
    };
    (RunDiagnostics::new(settings, Some(RequestJournal::open(&path, "a", gate).unwrap())), path)
}

const BUSY: &str = r#"{"error":{"message":"busy"}}"#;

#[test]
fn network_trouble_is_retried_a_few_more_times() {
    let messages = messages();
    let (ok, _, clock) = client(vec![json(503, BUSY), Reply::Fail(Failure::Disconnected), json(502, BUSY), chat("好")]);
    assert_eq!(ok.request(&call(&messages)).unwrap(), "好");
    assert_eq!(*clock.sleeps.lock().unwrap(), [1.0, 2.0, 4.0]);

    let (down, http, _) = client((0..4).map(|_| json(503, BUSY)).collect());
    let error = down.request(&call(&messages)).unwrap_err();
    assert_eq!((error.kind(), error.http_status(), http.count()), ("HTTPError", Some(503), 4));
    assert!(error.is_transient());
}

#[test]
fn rate_limits_wait_as_told_until_the_budget_is_gone() {
    let messages = messages();
    let limited = |seconds| Reply::Http(429, vec![("Retry-After", seconds)], BUSY.into());
    let (ok, _, clock) = client(vec![limited("7"), chat("好")]);
    ok.request(&call(&messages)).unwrap();
    assert_eq!(*clock.sleeps.lock().unwrap(), [7.0]);

    let (tired, _, _) = client(vec![limited("200"), limited("150")]);
    let error = tired.request(&Call { max_attempts: Some(9), ..call(&messages) }).unwrap_err();
    assert_eq!(error.to_string(), "rate-limit wait budget exceeded (350.0s > 300s)");
    assert_eq!(error.http_status(), Some(429));
}

#[test]
fn a_rejected_key_stops_the_whole_run() {
    let messages = messages();
    let (diagnostics, path) = diagnostics("quota", Arc::default());
    let (client, http, _) = client(vec![json(429, r#"{"error":{"code":"insufficient_quota","message":"x"}}"#)]);
    let call = Call { diagnostics: Some(&diagnostics), ..call(&messages) };
    let first = client.request(&call).unwrap_err();
    assert!(first.is_quota() && first.is_credential_rejection());
    assert_eq!((first.kind(), &*first.info.failure_code), ("UpstreamQuotaExhausted", "upstream_quota_exhausted"));
    let second = client.request(&call).unwrap_err();
    assert!(second.to_string().ends_with("这次没有再发请求"));
    assert_eq!(http.count(), 1);
    let stopped = check_credential(&diagnostics, call.base_url, call.api_key, call.model).unwrap_err();
    assert!(stopped.to_string().starts_with("翻译 API 账户余额或额度不足"));
    check_credential(&diagnostics, call.base_url, "another", call.model).unwrap();
    assert!(std::fs::read_to_string(path).unwrap().contains("rejected"));
}

#[test]
fn fields_the_provider_does_not_know_are_dropped_and_remembered() {
    let messages = messages();
    let (ours, http, clock) = client(vec![
        json(400, r#"{"error":{"message":"temperature is not supported"}}"#),
        json(400, r#"{"error":{"message":"response_format is invalid"}}"#),
        chat_response("好"),
        chat_response("好"),
    ]);
    let call = Call { protocol: "openai_responses", format: Some(schemas::domain_context_response()), ..call(&messages) };
    ours.request(&call).unwrap();
    ours.request(&call).unwrap();
    assert!(clock.sleeps.lock().unwrap().is_empty());
    assert!(!http.body(0)["temperature"].is_null() && http.body(1)["temperature"].is_null());
    assert_eq!(http.body(2)["text"]["format"]["type"], Value::from("json_object"));
    // 记住的只有 temperature：别的请求未必也被拒
    assert_eq!((http.body(3)["temperature"].is_null(), &http.body(3)["text"]["format"]["type"]), (true, &"json_schema".into()));
}

/// 长度上限只给自建的地址带；对方不认就去掉，记住，格式照旧是 `json_schema`。
#[test]
fn length_caps_go_only_to_custom_endpoints_and_are_dropped_when_rejected() {
    let messages = messages();
    let reason = object! { "type" => "string", "maxLength" => 200 };
    let schema = object! { "type" => "object", "properties" => object! { "reason" => reason, "maxLength" => object! { "type" => "string" } } };
    let format = object! { "type" => "json_schema", "json_schema" => object! { "name" => "review", "schema" => schema } };
    let ok = || chat("好");
    let (ours, http, _) = client(vec![ok(), json(400, r#"{"error":{"message":"unknown keyword"}}"#), ok(), ok(), ok()]);
    let custom = Call { model: "m", base_url: "http://10.0.0.2:8000/v1", format: Some(&format), ..call(&messages) };
    for _ in 0..3 {
        ours.request(&custom).unwrap();
    }
    ours.request(&Call { format: Some(&format), ..call(&messages) }).unwrap();
    let sent = |at| http.body(at)["response_format"]["json_schema"]["schema"]["properties"].clone();
    let caps: Vec<_> = (0..5).map(|at| sent(at)["reason"]["maxLength"].as_i64()).collect();
    assert_eq!(caps, [Some(200), Some(200), None, None, None]);
    // 正好叫这个名字的字段不是上限
    assert!((0..5).all(|at| sent(at)["maxLength"]["type"].as_str() == Some("string")));
}

fn chat_response(text: &str) -> Reply {
    json(200, &format!(r#"{{"output":[{{"type":"message","content":[{{"type":"output_text","text":"{text}"}}]}}]}}"#))
}

#[test]
fn registered_connections_pick_the_protocol() {
    let messages = messages();
    let (client, http, _) = client(vec![json(200, r#"{"content":[{"type":"text","text":"好"}],"stop_reason":"end_turn"}"#), chat("好")]);
    let translator = Connection { base_url: "https://relay.example/v1/", model: "m", protocol: "anthropic", thinking: "low" };
    client.connections.register_stage(translator, Connection { thinking: "max", ..Connection::default() });
    let call = Call { base_url: "https://RELAY.example/v1", model: "M", ..call(&messages) };
    client.request(&call).unwrap();
    client.request(&Call { protocol: "openai", ..call }).unwrap();
    let sent = http.sent.lock().unwrap();
    assert_eq!(sent[0].url, "https://RELAY.example/v1/messages");
    assert_eq!(sent[1].url, "https://RELAY.example/v1/chat/completions");
    // 审校和翻译是同一个连接，它的思考深度不能盖掉翻译的
    assert_eq!(client.connections.registered("https://relay.example/v1", "m").unwrap().thinking, "low");
}

#[test]
fn streams_are_read_across_chunk_borders() {
    let messages = messages();
    let text = "data: {\"choices\":[{\"delta\":{\"content\":\"译\"}}]}\r\n\r\ndata: {\"choices\":[{\"delta\":{\"content\":\"文\"},\"finish_reason\":\"length\"}]}\n\ndata: [DONE]\n";
    let settings = Settings::from_vars(|name| (name == "PDF_TRANSLATOR_DEEPSEEK_STREAM").then(|| "1".into()));
    let (client, http, _) = with_settings(vec![Reply::Stream(text.bytes().map(|byte| vec![byte]).collect())], settings);
    let error = client.request(&call(&messages)).unwrap_err();
    let cut = error.incomplete().unwrap();
    assert_eq!((cut.kind, &*cut.partial), (IncompleteKind::Truncated, "译文"));
    assert!(error.is_value() && !error.is_transient());
    assert_eq!(http.body(0)["stream_options"], object! { "include_usage" => true });
}

#[test]
fn an_answer_that_makes_no_sense_still_frees_the_slot() {
    let messages = messages();
    let (diagnostics, path) = diagnostics("odd", Arc::default());
    let (client, _, _) = client(vec![json(200, r#"{"choices":[]}"#), chat("好")]);
    let call = Call { diagnostics: Some(&diagnostics), ..call(&messages) };
    assert_eq!(client.request(&call).unwrap_err().kind(), "IndexError");
    // 只有一路并发：没还回去的话这次会一直等
    client.request(&call).unwrap();
    assert!(std::fs::read_to_string(path).unwrap().contains("invalid_response"));
}

#[test]
fn usage_is_recorded_even_when_the_answer_is_useless() {
    let messages = messages();
    let path = dir("usage").join("ledger.jsonl");
    let (client, _, _) = client(vec![json(200, r#"{"usage":{"prompt_tokens":5},"choices":[{"finish_reason":"content_filter"}]}"#)]);
    let client = client.with_ledger(Ledger::new(&path, "job"));
    client.request(&call(&messages)).unwrap_err();
    assert!(std::fs::read_to_string(path).unwrap().contains("\"openai\""));
}

#[test]
fn cancelling_stops_the_retries() {
    let messages = messages();
    let (client, http, _) = client(vec![json(503, BUSY)]);
    let clock = FakeClock { cancel_on_sleep: true, ..FakeClock::default() };
    let client = client.with_cancel(Cancel::new()).with_clock(Arc::new(clock));
    assert_eq!(client.request(&call(&messages)).unwrap_err().kind(), "Cancelled");
    assert_eq!(http.count(), 1);
}

#[test]
fn nothing_is_sent_while_draining() {
    let gate = Arc::new(DispatchGate::default());
    let (diagnostics, _) = diagnostics("drain", gate.clone());
    let (client, http, _) = client(vec![chat("好")]);
    gate.begin_drain();
    std::thread::spawn(move || {
        let messages = messages();
        client.request(&Call { diagnostics: Some(&diagnostics), ..call(&messages) })
    });
    std::thread::sleep(Duration::from_millis(60));
    assert_eq!(http.count(), 0);
}

#[test]
fn a_broken_key_is_never_shown() {
    let messages = messages();
    let (client, http, _) = client(Vec::new());
    let ask = |api_key, base_url| client.request(&Call { api_key, base_url, ..call(&messages) }).unwrap_err();
    let error = ask("top\nsecret", "https://api.openai.com/v1");
    assert_eq!((error.kind(), error.describe().contains("secret")), ("InvalidHeader", false));
    assert_eq!(ask("密钥", "https://api.openai.com/v1").kind(), "UnicodeEncodeError");
    assert_eq!(ask("k", "localhost:8000/v1").kind(), "InvalidSchema");
    assert_eq!(ask("k", "api.openai.com/v1").kind(), "MissingSchema");
    assert_eq!(http.count(), 0);
}
