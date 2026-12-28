//! 请求交给后端的执行器：编号、次数、失败以后整份停下。
mod common;

use common::{client, json, FakeClock, FakeHttp, Reply};
use retainpdf_json::{array, object, to_string, Object, Value};
use retainpdf_model_client::{Call, Client, Error, ExecutorRoute, Translated, Unit};
use std::sync::Arc;

fn var(name: &str) -> Option<String> {
    let value = match name {
        "RETAIN_TRANSLATION_TRANSPORT" => "rust".into(),
        "RETAIN_MODEL_EXECUTOR_URL" => "http://127.0.0.1:9".into(),
        "RETAIN_MODEL_JOB_ID" => "job-1".into(),
        "RETAIN_MODEL_CAPABILITY" => "ab".repeat(32),
        "RETAIN_MODEL_WAIT_SECONDS" => "1".into(),
        _ => return None,
    };
    Some(value)
}

fn executor(replies: Vec<Reply>) -> (Client, Arc<FakeHttp>, Arc<FakeClock>) {
    let (client, http, clock) = client(replies);
    (client.with_executor(ExecutorRoute::from_vars(var).unwrap()), http, clock)
}

/// `["domain",["preview"]]` 的 sha256。
fn unit_of(kind: &str, ids: Value) -> String {
    retainpdf_translation_core::hash::sha256(to_string(&array![kind, ids], &retainpdf_json::Style { separators: retainpdf_json::Style::COMPACT, ..Default::default() }))
}

fn receipt(unit: &str, purpose: &str, rest: &str) -> Reply {
    json(200, &format!(r#"{{"operation_id":"{unit}.{purpose}","unit_id":"{unit}",{rest}}}"#))
}

fn done(unit: &str, purpose: &str, content: &str) -> Reply {
    let content = to_string(&content.into(), &Default::default());
    receipt(unit, purpose, &format!(r#""status":"succeeded","result":{{"content":{content}}}"#))
}

fn ask(client: &Client, unit: Option<&Unit>) -> Result<String, Error> {
    client.request(&Call { messages: &[object! { "role" => "user", "content" => "hi" }], unit, ..Call::default() })
}

#[test]
fn a_request_is_submitted_once_and_polled() {
    let unit = unit_of("domain", array!["preview"]);
    let (client, http, clock) = executor(vec![receipt(&unit, "primary", r#""status":"running""#), done(&unit, "primary", "好")]);
    assert_eq!(client.scoped("domain", array!["preview"], |unit| ask(&client, unit)).unwrap(), "好");
    let sent = http.sent.lock().unwrap();
    assert_eq!((sent[0].method, sent[1].method), ("POST", "GET"));
    assert_eq!(sent[1].url, format!("http://127.0.0.1:9/api/v1/internal/model/jobs/job-1/requests/{unit}.primary"));
    assert_eq!(*clock.sleeps.lock().unwrap(), [0.15]);
}

#[test]
fn waiting_too_long_does_not_ask_again() {
    let unit = unit_of("domain", array!["preview"]);
    let (client, http, _) = executor((0..9).map(|_| receipt(&unit, "primary", r#""status":"queued""#)).collect());
    let ask = || client.scoped("domain", array!["preview"], |unit| ask(&client, unit)).unwrap_err();
    assert_eq!(ask().kind(), "ExecutorUnavailable");
    let count = http.count();
    assert_eq!(ask().kind(), "ExecutorUnavailable");
    assert_eq!((count, http.count()), (8, 8));
    assert!(client.check_executor().is_err());
}

/// 回答是「编号 → 译文」，没给全的再来一遍。
fn translate(client: &Client, items: &[Value]) -> Result<Translated, Error> {
    client.translate_unit(None, items, |items, unit| {
        let reply = retainpdf_json::parse(&ask(client, unit)?).map_err(retainpdf_py::Error::from)?;
        let retry: Vec<Value> = items.iter().filter(|item| reply[item["item_id"].as_str().unwrap()].is_null()).cloned().collect();
        let accepted: Object = reply.as_object().unwrap().clone();
        Ok(if retry.is_empty() { Translated::All(accepted) } else { Translated::Part(accepted, retry) })
    })
}

#[test]
fn a_batch_gets_one_repair_and_then_stops_the_run() {
    let items = [object! { "item_id" => "b" }, object! { "item_id" => "a" }];
    let unit = unit_of("translation", array!["a", "b"]);
    let (client, _, _) = executor(vec![done(&unit, "primary", r#"{"a":"一"}"#), done(&unit, "repair", r#"{"b":"二"}"#)]);
    let Ok(Translated::All(all)) = translate(&client, &items) else { panic!("应该翻好") };
    assert_eq!(Value::from(all), object! { "a" => "一", "b" => "二" });

    let (client, http, _) = executor(vec![done(&unit, "primary", "坏的"), done(&unit, "repair", "还是坏的")]);
    assert_eq!(translate(&client, &items).unwrap_err().kind(), "ExecutorError");
    assert_eq!(http.count(), 2);
    assert!(client.check_batch(&items[..1]).is_err());
    client.check_batch(&[object! { "item_id" => "c" }]).unwrap();
}

#[test]
fn content_rejection_only_loses_its_own_block() {
    let unit = unit_of("domain", array!["preview"]);
    let failed = r#""status":"failed","error_code":"content_rejected","result":{"upstream_status":400,"upstream_code":"1301","upstream_provider":"zhipu"}"#;
    let (client, _, _) = executor(vec![receipt(&unit, "primary", failed)]);
    let error = client.scoped("domain", array!["preview"], |unit| ask(&client, unit)).unwrap_err();
    assert!(error.is_content_rejected() && !error.is_executor());
    client.check_executor().unwrap();
}

#[test]
fn only_a_complete_local_setup_is_accepted() {
    let with = |name: &'static str, value: &'static str| ExecutorRoute::from_vars(move |key| if key == name { Some(value.into()) } else { var(key) });
    assert!(with("RETAIN_TRANSLATION_TRANSPORT", "legacy").unwrap().is_none());
    for url in ["http://example.com", "https://127.0.0.1:9", "http://user@127.0.0.1:9", "http://127.0.0.1:9/x"] {
        assert!(with("RETAIN_MODEL_EXECUTOR_URL", url).is_err(), "{url}");
    }
    assert!(with("RETAIN_MODEL_CAPABILITY", "short").is_err());
    let (client, _, _) = executor(Vec::new());
    assert_eq!(client.api_key("", "SOME_UNSET_KEY", true).unwrap(), "");
    assert_eq!(ask(&client, None).unwrap_err().to_string(), "model call has no explicit stable unit scope");
}
