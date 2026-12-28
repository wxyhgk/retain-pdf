//! 翻译的模型请求层碰上各家的回答、报错、流式、执行器状态时，发出去的请求、等几次、报什么错，和 Python 版录下来的一样。
//! 用例由 `retainpdf-model-client/tools/compare.py --record` 录（一行一个场景：`[场景, 答案]`）；有意改行为时
//! `UPDATE_REQUESTS=1` 重写答案。
use base64::Engine;
use retainpdf_json::{object, parse, to_string, Style, Value};
use retainpdf_net::{Body, Cancel, Failure, Http, Request, Response};
use retainpdf_py::Py;
use std::collections::VecDeque;
use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::{Arc, Mutex};

#[allow(dead_code)]
#[path = "../examples/model_client.rs"]
mod compare;

/// 按顺序放录下来的回答。
struct Tape {
    replies: Mutex<VecDeque<Value>>,
    sent: Mutex<Vec<Value>>,
}

struct Parts(VecDeque<Vec<u8>>);

impl Body for Parts {
    fn next(&mut self) -> Result<Option<Vec<u8>>, Failure> {
        Ok(self.0.pop_front())
    }
}

impl Http for Tape {
    fn send(&self, request: &Request, _: &Cancel) -> Result<Response, Failure> {
        let body = request.body.as_deref().map_or("", |body| std::str::from_utf8(body).unwrap());
        let (scheme, rest) = request.url.split_once("://").unwrap_or_default();
        let (host, path) = rest.split_once('/').unwrap_or((rest, ""));
        let mut headers: Vec<(String, &str)> = request.headers.iter().map(|(name, value)| (name.to_lowercase(), &**value)).collect();
        let is_opencode = headers.iter().any(|(name, _)| name == "x-opencode-session");
        headers.retain(|(name, _)| !matches!(&**name, "host" | "accept" | "accept-encoding" | "connection" | "content-length") && (is_opencode || name != "user-agent"));
        headers.sort();
        let headers = headers.into_iter().map(|(name, value)| {
            let value = if name == "x-opencode-session" { "session" } else { value };
            Value::from(vec![Value::from(name), value.into()])
        });
        let sent_to = format!("/{scheme}/{}/{path}", host.to_lowercase());
        self.sent.lock().unwrap().push(vec![request.method.into(), sent_to.into(), headers.collect(), Value::from(body)].into());
        let over = || object! { "status" => 500, "reason" => "Internal Server Error", "body" => "script is over" };
        let reply = self.replies.lock().unwrap().pop_front().unwrap_or_else(over);
        let mut parts: VecDeque<Vec<u8>> = match &reply["body"] {
            Value::Array(parts) if reply["mode"].as_str() != Some("receipt") => parts.iter().map(bytes).collect(),
            Value::String(_) => [bytes(&reply["body"])].into(),
            // 执行器的回执里要带着这次的编号
            receipt => {
                let sent = parse(body).unwrap_or(Value::Null);
                let operation = sent["operation_id"].as_str().or(request.url.rsplit('/').next()).unwrap_or_default();
                let unit = operation.split('.').next().unwrap_or_default();
                [to_string(receipt, &Style::default()).replace("$OP", operation).replace("$UNIT", unit).into_bytes()].into()
            }
        };
        parts.retain(|part| !part.is_empty());
        let mut response = Response::new(reply["status"].as_i64().unwrap_or(200) as u16, "application/json", Box::new(Parts(parts)));
        if let Some(headers) = reply["headers"].as_array() {
            let text = |value: &Value| value.as_str().unwrap_or_default().to_owned();
            response.headers = headers.iter().map(|pair| (text(&pair[0]), text(&pair[1]))).collect();
        }
        response.reason = reply["reason"].as_str().unwrap_or_default().into();
        response.url = format!("{scheme}://{}/{path}", host.to_lowercase());
        Ok(response)
    }
}

/// `b64:` 开头的是没法写成文字的。
fn bytes(part: &Value) -> Vec<u8> {
    let text = part.as_str().unwrap();
    match text.strip_prefix("b64:") {
        Some(data) => base64::engine::general_purpose::STANDARD.decode(data).unwrap(),
        None => text.as_bytes().to_vec(),
    }
}

/// `null` 是和前一个一样。
fn unfold(rows: &Value) -> Vec<Value> {
    let mut out: Vec<Value> = Vec::new();
    for row in rows.as_array().unwrap() {
        out.push(if row.is_null() { out.last().cloned().unwrap_or_default() } else { row.clone() });
    }
    out
}

/// 几问的结果，连着一样的写成 `null`。
fn folded(rows: &[Value]) -> Value {
    rows.iter().enumerate().map(|(at, row)| if at > 0 && rows[at - 1] == *row { Value::Null } else { row.clone() }).collect()
}

fn run(it: &Value) -> Value {
    match it["op"].as_str() {
        Some("menu") => return compare::run_menu(it),
        Some("control") => return compare::outcome(compare::run_control(it)),
        _ => {}
    }
    let folder = std::env::temp_dir().join(format!("retainpdf-requests-{}-{}", std::process::id(), it["id"].as_str().unwrap()));
    std::fs::create_dir_all(&folder).unwrap();
    let mut it = it.clone();
    let calls = unfold(&it["calls"]);
    it.set("calls", calls).unwrap();
    it.set("dir", folder.to_str().unwrap()).unwrap();
    let tape = Arc::new(Tape { replies: Mutex::new(unfold(&it["replies"]).into()), sent: Mutex::default() });
    let mut result = compare::outcome(compare::run_client(&it, tape.clone()));
    if let Some(Value::Object(done)) = result.as_object_mut().and_then(|result| result.get_mut("ok")) {
        done.remove("summary");
        let results = folded(done.get("results").and_then(Value::as_array).unwrap());
        done.insert("results", results);
    }
    std::fs::remove_dir_all(folder).unwrap();
    let sent = std::mem::take(&mut *tape.sent.lock().unwrap());
    object! { "result" => result, "sent" => folded(&sent) }
}

#[test]
fn requests_and_errors_are_the_same_as_in_python() {
    let show = |value: &Value| to_string(value, &Style::utf8(None));
    let cases: Vec<Value> = include_str!("model_requests.jsonl").lines().map(|line| parse(line).unwrap()).collect();
    let next = AtomicUsize::new(0);
    let take = || {
        let at = next.fetch_add(1, Ordering::Relaxed);
        (at, cases.get(at))
    };
    let answers = Mutex::new(vec![Value::Null; cases.len()]);
    std::thread::scope(|scope| {
        for _ in 0..4 {
            scope.spawn(|| {
                while let (at, Some(case)) = take() {
                    let answer = run(&case[0]);
                    answers.lock().unwrap()[at] = answer;
                }
            });
        }
    });
    let answers = answers.into_inner().unwrap();
    if std::env::var_os("UPDATE_REQUESTS").is_some() {
        let lines = cases.iter().zip(&answers).map(|(case, answer)| show(&vec![case[0].clone(), answer.clone()].into()) + "\n");
        return std::fs::write(concat!(env!("CARGO_MANIFEST_DIR"), "/tests/model_requests.jsonl"), lines.collect::<String>()).unwrap();
    }
    let mut wrong = Vec::new();
    for (case, answer) in cases.iter().zip(&answers) {
        let (found, expected) = (show(answer), show(&case[1]));
        if found != expected {
            let at = found.chars().zip(expected.chars()).take_while(|(a, b)| a == b).count();
            let around = |text: &str| text.chars().skip(at.saturating_sub(60)).take(260).collect::<String>();
            wrong.push(format!("{}\n  应是 …{}\n  得到 …{}", show(&case[0]["id"]), around(&expected), around(&found)));
        }
    }
    assert!(wrong.is_empty(), "{} 个场景不对：\n{}", wrong.len(), wrong[..wrong.len().min(20)].join("\n"));
}
