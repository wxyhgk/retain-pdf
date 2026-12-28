//! 照着 Python 版的记录回放：同样的环境变量、输入、服务的回应，标准输出、发出去的请求、落盘的文件要逐字节一样。
//! 记录是 `tools/compare.py --record` 存的（zlib 压过的 JSON），Python 版删掉以后不再重录。
use retainpdf_ask_agent::http::{Body, Cancel, Failure, Http, Request, Response};
use retainpdf_ask_agent::{run, run_summarize, Env};
use retainpdf_json::{parse, Value};
use retainpdf_regex::regex;
use std::io::{Read, Write};
use std::path::Path;
use std::sync::mpsc::{channel, Receiver, Sender};
use std::sync::{Arc, Mutex};

const HOST: &str = "127.0.0.1:59999";
/// 只比这些请求头，和 `compare.py` 一样。
const HEADERS: [&str; 8] = [
    "authorization", "x-api-key", "anthropic-version", "anthropic-beta", "content-type", "x-retainpdf-control-session", "http-referer", "x-title",
];

fn text(value: &Value) -> &str {
    value.as_str().unwrap_or_default()
}

fn is_true(value: &Value) -> bool {
    value.as_bool() == Some(true)
}

fn bytes(value: &Value) -> Vec<u8> {
    match value["latin1"].as_str() {
        Some(latin1) => latin1.chars().map(|char| char as u8).collect(),
        None => text(value).into(),
    }
}

/// 照记录回应；内容每 7 个字节一段，字和行都会被切开。
struct Recorded {
    model: Mutex<std::vec::IntoIter<Value>>,
    replies: Vec<Value>,
    seen: Mutex<(Vec<Value>, Vec<Value>)>,
}

struct Parts(std::vec::IntoIter<Vec<u8>>);

impl Body for Parts {
    fn next(&mut self) -> Result<Option<Vec<u8>>, Failure> {
        Ok(self.0.next())
    }
}

impl Http for Recorded {
    fn send(&self, request: &Request, _: &Cancel) -> Result<Response, Failure> {
        // 编成 multipart 之类的都没有：正文都是 JSON，都是 ASCII 或 UTF-8
        let body = String::from_utf8(request.body.clone().unwrap_or_default()).unwrap();
        let login = regex!(r"^http://([^/@]+)@").match_(&request.url).unwrap().map(|found| found.group(1).unwrap_or_default().to_owned());
        let url = request.url.replace(&format!("{}@", login.as_deref().unwrap_or_default()), "");
        let path = url.strip_prefix(&format!("http://{HOST}")).unwrap_or(&url).to_owned();
        let bare = regex!(r"^http://[^/]+").sub("", &path).unwrap();
        let backend = bare.starts_with("/api/v1/") && !bare.starts_with("/api/v1/models");
        let mut headers: Vec<(String, &str)> = request.headers.iter().map(|(name, value)| (name.to_lowercase(), &**value)).collect();
        headers.retain(|(name, _)| HEADERS.contains(&name.as_ref()));
        if login.is_some() {
            headers.retain(|(name, _)| name != "authorization");
            headers.push(("authorization".into(), "Basic dXNlcjpwdw=="));
        }
        headers.sort();
        let headers: Vec<String> = headers.iter().map(|(name, value)| format!("{name}={value}")).collect();
        let sent = [request.method, &path, &headers.join(" "), &body].map(|part| Value::from(part.replace(HOST, "HOST")));
        {
            let mut seen = self.seen.lock().unwrap();
            let list = if backend { &mut seen.1 } else { &mut seen.0 };
            list.push(sent.into_iter().collect());
        }
        let known = |reply: &&Value| text(&reply[0]) == request.method && text(&reply[1]) == bare && text(&reply[2]).replace("$HOST", HOST) == body;
        let (status, content_type, content, dropped) = match self.replies.iter().find(known) {
            Some(reply) => (&reply[3], &reply[4], &reply[5], &reply[6]),
            None if request.method == "GET" => return Ok(reply(404, "text/plain", b"no such route")),
            None => {
                let Some(next) = self.model.lock().unwrap().next() else { return Ok(reply(500, "text/plain", b"script is over")) };
                return if is_true(&next[3]) { Err(Failure::Disconnected) } else { Ok(reply(next[0].as_i64().unwrap(), text(&next[1]), &bytes(&next[2]))) };
            }
        };
        if is_true(dropped) { Err(Failure::Disconnected) } else { Ok(reply(status.as_i64().unwrap(), text(content_type), &bytes(content))) }
    }
}

fn reply(status: i64, content_type: &str, content: &[u8]) -> Response {
    let parts: Vec<Vec<u8>> = content.chunks(if content.len() < 50_000 { 7 } else { 4096 }).map(<[u8]>::to_vec).collect();
    Response { status: status as u16, content_type: content_type.into(), body: Box::new(Parts(parts.into_iter())) }
}

struct Input(Receiver<Vec<u8>>, Vec<u8>);

impl Read for Input {
    fn read(&mut self, out: &mut [u8]) -> std::io::Result<usize> {
        if self.1.is_empty() {
            self.1 = self.0.recv().unwrap_or_default();
        }
        let count = self.1.len().min(out.len());
        out[..count].copy_from_slice(&self.1[..count]);
        self.1.drain(..count);
        Ok(count)
    }
}

struct Output(Sender<String>);

impl Write for Output {
    fn write(&mut self, data: &[u8]) -> std::io::Result<usize> {
        let _ = self.0.send(String::from_utf8(data.into()).unwrap());
        Ok(data.len())
    }

    fn flush(&mut self) -> std::io::Result<()> {
        Ok(())
    }
}

/// 会话编号、耗时每次不同，抹平。
fn plain(text: &str, folder: &str, sessions: &[String]) -> String {
    let mut text = text.replace(HOST, "HOST").replace("59999", "PORT").replace(folder, "DIR");
    for (index, session) in sessions.iter().enumerate() {
        text = text.replace(&**session, &format!("SID{index}"));
    }
    let text = regex!(r"\bask-[0-9a-f]{16}\b").sub("ask-ID", &text).unwrap();
    let text = regex!(r"\b(call[-_])[0-9a-f]{12}\b").sub(r"\1ID", &text).unwrap();
    regex!(r#""((?:elapsed_|first_token_)?ms|at)": ?[\d.]+"#).sub(r#""\1":0"#, &text).unwrap()
}

fn node() -> Option<std::path::PathBuf> {
    std::env::split_paths(&std::env::var_os("PATH")?).map(|folder| folder.join("node")).find(|node| node.is_file())
}

/// 这几段真的起了互动块检查器；没装 Node 或检查器的依赖（CI 的 Rust 任务）就跳过。
const NEEDS_CHECKER: [&str; 1] = ["openai_responses-fuzz-4"];

fn has_checker() -> bool {
    let modules = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../openui-check/node_modules");
    node().is_some() && modules.is_dir()
}

fn replay(name: &str, scenario: &Value, shared: &[Value]) -> Value {
    let folder = std::env::temp_dir().join(format!("ask-replay-{}-{}", std::process::id(), name.replace(['/', ':'], "_")));
    std::fs::create_dir_all(&folder).unwrap();
    let dir = folder.to_str().unwrap().to_owned();
    let repo = Path::new(env!("CARGO_MANIFEST_DIR")).ancestors().nth(3).unwrap().to_str().unwrap();
    let node = node().map_or_else(|| "/没有/node".into(), |node| node.to_str().unwrap().to_owned());
    let fill = |text: &str| text.replace("$HOST", HOST).replace("$DIR", &dir).replace("$REPO", repo).replace("$NODE", &node);
    for (file, content) in scenario["files"].as_object().unwrap().iter() {
        std::fs::write(folder.join(file), fill(text(content))).unwrap();
    }
    let mut env: Env = [("RETAIN_ASK_MODEL", "fake-model"), ("RETAIN_ASK_BASE_URL", "http://$HOST/v1"), ("RETAIN_ASK_API_KEY", "sk-fake")]
        .map(|(key, value)| (key.into(), fill(value)))
        .into();
    env.extend(scenario["env"].as_object().unwrap().iter().map(|(key, value)| (key.to_owned(), fill(text(value)))));
    scenario["unset"].as_array().unwrap().iter().for_each(|key| drop(env.remove(text(key))));
    let http = Arc::new(Recorded {
        model: Mutex::new(scenario["model"].as_array().unwrap().to_vec().into_iter()),
        replies: scenario["replies"].as_array().unwrap().iter().map(|index| shared[index.as_i64().unwrap() as usize].clone()).collect(),
        seen: Mutex::default(),
    });
    let (to_agent, input) = channel();
    let (output, from_agent) = channel();
    let summarize = scenario["args"].as_array().is_some_and(|args| !args.is_empty());
    let agent = {
        let http = http.clone();
        std::thread::spawn(move || match (input, output) {
            (input, output) if summarize => run_summarize(Input(input, Vec::new()), Output(output), &env, http).map(|done| i32::from(!done)),
            (input, output) => run(Input(input, Vec::new()), Output(output), &env, http).map(|()| 0),
        })
    };
    let (mut lines, mut sessions, mut number) = (Vec::new(), Vec::<String>::new(), 0);
    for step in scenario["steps"].as_array().unwrap() {
        if let Some(raw) = step["raw"].as_str() {
            let _ = to_agent.send(raw.into());
            continue;
        }
        number += 1;
        let mut message = retainpdf_json::object! { "jsonrpc" => "2.0", "id" => number, "method" => step["rpc"].clone(), "params" => step["params"].clone() };
        if is_true(&step["notify"]) {
            message.as_object_mut().unwrap().remove("id");
        }
        let mut line = retainpdf_json::to_string(&message, &retainpdf_json::Style::default());
        for (index, session) in sessions.iter().enumerate() {
            line = line.replace(&format!("$SID{index}"), session);
        }
        let _ = to_agent.send((line + "\n").into());
        while !is_true(&step["notify"]) && !is_true(&step["no_wait"]) {
            let Ok(line) = from_agent.recv() else { break };
            let done = line.starts_with(&format!("{{\"jsonrpc\":\"2.0\",\"id\":{number},"));
            if done && text(&step["rpc"]) == "session/new" {
                sessions.push(text(&parse(&line).unwrap()["result"]["sessionId"]).to_owned());
            }
            lines.push(line);
            if done {
                break;
            }
        }
    }
    drop(to_agent);
    lines.extend(from_agent.iter());
    let exit = agent.join().unwrap().unwrap_or(2);
    let (model, mut backend) = std::mem::take(&mut *http.seen.lock().unwrap());
    let key = |seen: &Value| -> Vec<String> { seen.as_array().unwrap().iter().map(|part| text(part).into()).collect() };
    backend.sort_by_key(key);
    let plain_all = |seen: Vec<Value>| -> Value {
        seen.iter().map(|one| one.as_array().unwrap().iter().map(|part| Value::from(plain(text(part), &dir, &sessions))).collect::<Value>()).collect()
    };
    let mut files = retainpdf_json::Object::new();
    let mut names: Vec<_> = std::fs::read_dir(&folder).unwrap().map(|entry| entry.unwrap().file_name().into_string().unwrap()).collect();
    names.sort();
    for name in names {
        let content = std::fs::read_to_string(folder.join(&name)).unwrap();
        files.insert(&*name, plain(&content, &dir, &sessions));
    }
    std::fs::remove_dir_all(&folder).unwrap();
    retainpdf_json::object! {
        "stdout" => lines.iter().map(|line| Value::from(plain(line, &dir, &sessions))).collect::<Value>(),
        "model requests" => plain_all(model), "backend requests" => plain_all(backend), "exit" => exit, "files" => files,
    }
}

#[test]
fn matches_the_python_original() {
    let packed = std::fs::read(Path::new(env!("CARGO_MANIFEST_DIR")).join("tests/fixtures/replay.json.z")).unwrap();
    let (raw, whole) = retainpdf_flate::inflate(&packed);
    assert!(whole);
    let record = parse(std::str::from_utf8(&raw).unwrap()).unwrap();
    let shared = record["replies"].as_array().unwrap();
    let scenarios = record["scenarios"].as_object().unwrap();
    assert!(scenarios.len() > 300);
    let mut wrong = Vec::new();
    for (name, scenario) in scenarios.iter() {
        if NEEDS_CHECKER.contains(&name.as_ref()) && !has_checker() {
            eprintln!("跳过 {name}：没装检查器的依赖");
            continue;
        }
        let ours = replay(name, scenario, shared);
        for key in ["stdout", "model requests", "backend requests", "exit", "files"] {
            let (ours, theirs) = (&ours[key], &scenario["python"][key]);
            if ours != theirs {
                let at = |value: &Value| value.as_array().map(<[Value]>::to_vec).unwrap_or_else(|| vec![value.clone()]);
                let (ours, theirs) = (at(ours), at(theirs));
                let index = (0..).find(|index| ours.get(*index) != theirs.get(*index)).unwrap();
                wrong.push(format!("{name} {key}[{index}]\n  python {:?}\n  rust   {:?}", theirs.get(index), ours.get(index)));
            }
        }
    }
    assert!(wrong.is_empty(), "{} 处不一样\n{}", wrong.len(), wrong[..wrong.len().min(5)].join("\n"));
}
