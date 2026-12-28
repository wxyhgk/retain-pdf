//! `replay.rs` 回放不了的：叫停和等待的时机、互动块的检查器、直接用模型那一层（重排 agent 的用法）。
use retainpdf_ask_agent::http::{Body, Cancel, Failure, Http, Request, Response};
use retainpdf_ask_agent::openui::{node_runner, CheckError, OpenUiTools, Runner};
use retainpdf_ask_agent::server::{Agent, Setup};
use retainpdf_ask_agent::stream::{Connection, Event, Model, ModelClient, Options};
use retainpdf_ask_agent::tools::{BookTools, ToolResult, Tools};
use retainpdf_ask_agent::py::Py;
use retainpdf_ask_agent::{Env, Error, Result};
use retainpdf_json::{array, object, parse, to_string, Object, Style, Value};
use std::io::{Read, Write};
use std::path::{Path, PathBuf};
use std::sync::mpsc::{channel, Receiver, Sender};
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};

fn repo() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).ancestors().nth(3).unwrap().into()
}

fn read_json(path: PathBuf) -> Value {
    parse(&std::fs::read_to_string(path).unwrap()).unwrap()
}

// ---- 服务端 ----

struct Input(Receiver<String>, Vec<u8>);

impl Read for Input {
    fn read(&mut self, out: &mut [u8]) -> std::io::Result<usize> {
        if self.1.is_empty() {
            self.1 = self.0.recv().unwrap_or_default().into();
        }
        let count = self.1.len().min(out.len());
        out[..count].copy_from_slice(&self.1[..count]);
        self.1.drain(..count);
        Ok(count)
    }
}

struct Output(Sender<Value>);

impl Write for Output {
    fn write(&mut self, data: &[u8]) -> std::io::Result<usize> {
        let _ = self.0.send(parse(std::str::from_utf8(data).unwrap()).unwrap());
        Ok(data.len())
    }

    fn flush(&mut self) -> std::io::Result<()> {
        Ok(())
    }
}

struct Talk {
    input: Option<Sender<String>>,
    output: Receiver<Value>,
    session: String,
    agent: Option<std::thread::JoinHandle<()>>,
}

impl Talk {
    fn start(model: impl Model + 'static, setup: Setup) -> Self {
        let (input, lines) = channel();
        let (sender, output) = channel();
        let agent = std::thread::spawn(move || Agent::new(Arc::new(model), Output(sender), setup).serve(Input(lines, Vec::new())));
        let mut talk = Self { input: Some(input), output, session: String::new(), agent: Some(agent) };
        talk.send(1, "session/new", Object::new());
        talk.session = talk.next()["result"]["sessionId"].as_str().unwrap().into();
        talk
    }

    fn send(&self, id: i64, method: &str, mut params: Object) {
        params.insert("sessionId", &*self.session);
        let mut message = object! { "method" => method, "params" => params };
        if id > 0 {
            message.set("id", id).unwrap();
        }
        let _ = self.input.as_ref().unwrap().send(to_string(&message, &Style::default()) + "\n");
    }

    fn ask(&self, id: i64, more: Object) {
        let mut params: Object = [("prompt", array![object! { "type" => "text", "text" => "问" }])].into_iter().collect();
        more.iter().for_each(|(key, value)| drop(params.insert(key, value.clone())));
        self.send(id, "session/prompt", params);
    }

    fn next(&self) -> Value {
        self.output.recv_timeout(Duration::from_secs(20)).expect("没有下一条消息")
    }

    /// 等到这个请求的回复。
    fn reply(&self, id: i64) -> Value {
        loop {
            let message = self.next();
            if message["id"].as_i64() == Some(id) {
                return message;
            }
        }
    }
}

/// 照剧本回；`Wait` 是一直等到叫停。
struct Script(Mutex<Vec<Step>>);

enum Step {
    Say(&'static str),
    Call(&'static str),
    Wait,
    Fail,
    Panic,
}

impl Script {
    fn new(steps: impl IntoIterator<Item = Step>) -> Self {
        let mut steps: Vec<Step> = steps.into_iter().collect();
        steps.reverse();
        Self(Mutex::new(steps))
    }
}

impl Model for Script {
    fn stream(&self, _: &[Value], cancel: &Cancel, _: &Options, emit: &mut dyn FnMut(Event)) -> Result<()> {
        let step = self.0.lock().unwrap().pop();
        match step {
            Some(Step::Say(text)) => emit(Event::Text(text.into())),
            Some(Step::Call(name)) => emit(Event::ToolCall(object! { "id" => "c1", "name" => name, "arguments" => object! {} })),
            Some(Step::Wait) => {
                emit(Event::Text("半句".into()));
                while !cancel.is_set() {
                    std::thread::sleep(Duration::from_millis(5));
                }
                emit(Event::Text("叫停以后的不要".into()));
            }
            Some(Step::Fail) => return Err(Error::runtime("模型坏了")),
            Some(Step::Panic) => panic!("故意的"),
            None => {}
        }
        Ok(())
    }
}

/// 跑起来要四秒的工具。
struct Slow;

impl Tools for Slow {
    fn specs(&self) -> Vec<Value> {
        vec![object! { "name" => "slow", "description" => "", "parameters" => object! {} }]
    }

    fn describe(&self, name: &str, _: &Value) -> Result<(String, String)> {
        Ok((name.into(), "other".into()))
    }

    fn run(&self, _: &str, _: &Value) -> Result<ToolResult> {
        std::thread::sleep(Duration::from_secs(4));
        Ok(ToolResult::ok("晚了", "晚了"))
    }
}

#[test]
fn cancelling_stops_the_answer_and_the_session_goes_on() {
    let talk = Talk::start(Script::new([Step::Wait, Step::Say("第二问")]), Setup::default());
    talk.ask(2, Object::new());
    assert_eq!(talk.next()["params"]["update"]["content"]["text"].as_str(), Some("半句"));
    talk.ask(3, Object::new());
    assert_eq!(talk.next()["error"]["message"].as_str(), Some("this session is still answering; cancel it first"));
    talk.send(0, "session/cancel", Object::new());
    let done = talk.next();
    assert_eq!((done["id"].as_i64(), done["result"]["stopReason"].as_str()), (Some(2), Some("cancelled")));
    talk.ask(4, Object::new());
    assert_eq!(talk.reply(4)["result"]["stopReason"].as_str(), Some("end_turn"));
}

#[test]
fn cancelling_does_not_wait_for_a_running_tool() {
    let talk = Talk::start(Script::new([Step::Call("slow")]), Setup { tools: Some(Arc::new(Slow)), ..Setup::default() });
    talk.ask(2, Object::new());
    assert_eq!(talk.next()["params"]["update"]["status"].as_str(), Some("in_progress"));
    let started = Instant::now();
    talk.send(0, "session/cancel", Object::new());
    let card = talk.next();
    assert_eq!(card["params"]["update"]["status"].as_str(), Some("failed"));
    assert_eq!(card["params"]["update"]["content"][0]["content"]["text"].as_str(), Some("取消了"));
    assert_eq!(talk.reply(2)["result"]["stopReason"].as_str(), Some("cancelled"));
    assert!(started.elapsed() < Duration::from_secs(3));
}

#[test]
fn failures_are_replies_not_a_stuck_session() {
    let talk = Talk::start(Script::new([Step::Fail, Step::Panic, Step::Say("好")]), Setup::default());
    talk.ask(2, Object::new());
    assert_eq!(talk.reply(2)["error"]["message"].as_str(), Some("RuntimeError: 模型坏了"));
    talk.ask(3, Object::new());
    assert_eq!(talk.reply(3)["error"]["code"].as_i64(), Some(-32603));
    // `_meta` 不成样子：Python 版这里整个线程死掉，这一问永远没有回复
    talk.ask(4, [("_meta", object! { "retainpdf" => "x" })].into_iter().collect());
    assert!(!talk.reply(4).is_null());
}

#[test]
fn closing_the_input_waits_for_the_last_answer() {
    let mut talk = Talk::start(Script::new([Step::Call("slow"), Step::Say("好")]), Setup { tools: Some(Arc::new(Slow)), ..Setup::default() });
    talk.ask(2, Object::new());
    talk.input = None;
    assert_eq!(talk.reply(2)["result"]["stopReason"].as_str(), Some("end_turn"));
    talk.agent.take().unwrap().join().unwrap();
    assert!(talk.output.recv().is_err(), "收工以后输出要关掉");
}

// ---- 模型那一层 ----

/// 记下请求体，回一个空的流或者一个错误。
struct Fake(Mutex<Vec<String>>, u16);

struct Nothing;

impl Body for Nothing {
    fn next(&mut self) -> std::result::Result<Option<Vec<u8>>, Failure> {
        Ok(None)
    }
}

impl Http for Fake {
    fn send(&self, request: &Request, _: &Cancel) -> std::result::Result<Response, Failure> {
        self.0.lock().unwrap().push(String::from_utf8(request.body.clone().unwrap_or_default()).unwrap());
        Ok(Response { status: self.1, content_type: String::new(), body: Box::new(Nothing) })
    }
}

fn client(http: &Arc<Fake>, protocol: &str) -> ModelClient {
    let model = if protocol == "anthropic" { "claude-haiku-5-5" } else { "m" };
    let connection = Connection {
        model: model.into(),
        base_url: "http://h/v1".into(),
        protocol: protocol.into(),
        thinking: "low".into(),
        api_key: "k".into(),
    };
    let menu = connection.known_menu();
    ModelClient::new(http.clone(), connection, menu, "")
}

/// 工具来回之后还有消息、长度上限、工具带图：请求体和 Python 版的 `make_stream_fn` 逐字节一样。
#[test]
fn request_bodies_match_python() {
    let record = read_json(Path::new(env!("CARGO_MANIFEST_DIR")).join("tests/fixtures/tool_turns.json"));
    let cases = record["cases"].as_array().unwrap();
    assert!(cases.len() >= 90);
    for case in cases {
        let http = Arc::new(Fake(Mutex::default(), 200));
        let mut client = client(&http, case["protocol"].as_str().unwrap());
        client.max_output_tokens = case["limit"].as_i64();
        let tools = if case["tools"].as_bool() == Some(true) { record["tools"].as_array().unwrap() } else { &[] };
        let options = Options { tools, tool_choice: case["choice"].as_str().unwrap(), thinking_level: "" };
        client.stream(case["messages"].as_array().unwrap(), &Cancel::new(), &options, &mut |_| {}).unwrap();
        assert_eq!(http.0.lock().unwrap()[0], case["body"].as_str().unwrap(), "{case:?}");
    }
}

#[test]
fn http_errors_carry_the_status() {
    let http = Arc::new(Fake(Mutex::default(), 429));
    let error = client(&http, "openai").stream(&[], &Cancel::new(), &Options::default(), &mut |_| {}).unwrap_err();
    assert_eq!(error.response.unwrap().0, 429);
}

// ---- 读书 ----

fn book(reply: impl Fn(&str) -> Result<(u16, String, Vec<u8>)> + Send + Sync + 'static) -> BookTools {
    BookTools::new("job-1", "doc-1", Arc::new(move |_, path, _, _| reply(path))).unwrap()
}

/// 和后端 AI 控制树一字一样，两边读同一份对照。
#[test]
fn book_tools_match_the_control_tree() {
    let data = read_json(repo().join("backend/packages/retainpdf-library/tests/fixtures/ai_control/book_cases.json"));
    let regions = to_string(&object! { "data" => data["regions"].clone() }, &Style::default());
    let book = book(move |_| Ok((200, "application/json".into(), regions.clone().into())));
    assert_eq!(Some(&*book.overview()), data["overview"].as_str());
    let cases = data["cases"].as_array().unwrap();
    assert!(cases.len() >= 30);
    for case in cases {
        let result = book.run(case["op"].as_str().unwrap(), &case["args"]).unwrap();
        assert_eq!((Some(&*result.text), Some(result.is_error)), (case["text"].as_str(), case["is_error"].as_bool()), "{case:?}");
        if !result.is_error {
            assert_eq!(Some(&*result.summary), case["summary"].as_str(), "{case:?}");
        }
    }
    let shortcuts = data["shortcuts"].as_array().unwrap();
    assert_eq!(book.specs(), shortcuts[..3]);
}

#[test]
fn a_question_with_text_does_not_wait_long_for_the_book() {
    let slow = book(|_| {
        std::thread::sleep(Duration::from_secs(8));
        Err(Error::new("URLError", "<urlopen error x>"))
    });
    let started = Instant::now();
    assert!(slow.background(&["我选中的这段：x".into()], &Value::Null).unwrap().is_none());
    assert!((1..6).contains(&started.elapsed().as_secs()), "{:?}", started.elapsed());
}

// ---- 互动块 ----

const PROGRAM: &str = "root = Col([t])\nt = Title(\"x\")";

fn openui(runner: Runner) -> OpenUiTools {
    let prompt = repo().join("contracts/openui/ask-openui-prompt.v1.json");
    OpenUiTools::new(prompt.to_str().unwrap(), Ok(runner)).unwrap()
}

fn check(runner: Runner, program: &str) -> ToolResult {
    openui(runner).run("openui_check", &object! { "program" => program }).unwrap()
}

/// 拿 `sh` 当 node，脚本当检查器。
#[cfg(unix)]
fn shell(name: &str, script: &str, timeout: Duration) -> Runner {
    let file = std::env::temp_dir().join(format!("ask-openui-{}-{name}.sh", std::process::id()));
    std::fs::write(&file, script).unwrap();
    let env = [("PATH", "/usr/bin:/bin"), ("OPENUI_RUNTIME_TELEMETRY_ENABLED", "1"), ("DO_NOT_TRACK", "0"), ("KEPT", "是")];
    let env: Env = env.map(|(key, value)| (key.into(), value.into())).into();
    let run = node_runner("/bin/sh".into(), file.to_str().unwrap().into(), "/lib.json".into(), env, timeout);
    Box::new(move |program| {
        let done = run(program);
        let _ = std::fs::remove_file(&file);
        done
    })
}

#[cfg(unix)]
#[test]
fn the_checker_is_bounded_and_its_telemetry_is_off() {
    let second = Duration::from_secs(1);
    let started = Instant::now();
    let slow = shell("slow", "sleep 30", second / 2)("x");
    assert!(matches!(slow, Err(CheckError::Timeout)) && started.elapsed() < second * 5);
    let flood = check(shell("flood", "head -c 600000 /dev/zero; sleep 30", second * 10), PROGRAM);
    assert!(flood.is_error && flood.text.starts_with("检查器的输出太大（超过 262144 字节）"), "{}", flood.text);
    // 不读输入就退出，写满管道也不会卡住
    let deaf = shell("deaf", "echo '{\"ok\": true, \"text\": \"好\"}'", second * 10);
    assert_eq!(check(deaf, &"x".repeat(40_000)).text, "好");
    let script = "printf '{\"ok\": true, \"text\": \"%s\"}' \"$1 $2 $OPENUI_TELEMETRY_DISABLED $DO_NOT_TRACK [$OPENUI_RUNTIME_TELEMETRY_ENABLED] $ELECTRON_RUN_AS_NODE $KEPT\"";
    assert_eq!(check(shell("env", script, second * 10), PROGRAM).text, "--library /lib.json 1 1 [] 1 是");
}

#[test]
fn long_programs_never_reach_the_checker() {
    let never = || -> Runner { Box::new(|_| panic!("不该起")) };
    assert!(check(never(), &"x".repeat(40_001)).text.starts_with("程序太长（40001 字符，最多 40000）"));
    assert!(check(never(), "   ").is_error);
}

/// pi 扩展、`retainpdf mcp` 给模型的工具说明和兜底的话和这里一字一样。
#[test]
fn the_three_openui_tools_say_the_same_thing() {
    let source = |path: &str| std::fs::read_to_string(repo().join(path)).unwrap();
    let joined = |text: String, pattern: &str| retainpdf_regex::Regex::new(pattern, retainpdf_regex::Flags::NONE).unwrap().sub("", &text).unwrap();
    let pi = joined(source("backend/pi-agent/extension/openui.ts"), r#""\s*\n\s*\+\s*""#);
    let mcp = joined(source("backend/cli/src/cmd/mcp_openui.rs"), r"\\\n\s*");
    let specs = openui(Box::new(|_| Err(CheckError::Timeout))).specs();
    let mut phrases: Vec<&str> = specs.iter().map(|spec| spec["description"].as_str().unwrap()).collect();
    phrases.extend([
        "这次没法检查：照 openui_spec 取的说明仔细写，写简单些；或者不写互动块，用文字回答。", "不认识的段：", "，没有取。可取的段：", "程序太长（",
        "检查器起不来（Node.js：", "检查超时（", "检查器的输出太大（超过 ", "检查器没有回结果（退出码 ", "检查器用不了：",
        "program 要是一段 OpenUI Lang 程序（代码块里面的，不带 ``` 围栏）。", "sections 要是段的 id 列表（字符串）。可取的段：", "（约 ",
    ]);
    for (name, text) in [("pi", pi), ("mcp", mcp)] {
        for phrase in &phrases {
            assert!(text.contains(phrase) || text.contains(&phrase.replace('"', "\\\"")), "{name}: {phrase}");
        }
    }
}

/// 不带任何第三方包。
#[test]
fn only_our_own_packages() {
    let manifest = std::fs::read_to_string(Path::new(env!("CARGO_MANIFEST_DIR")).join("Cargo.toml")).unwrap();
    let dependencies = manifest.split_once("[dependencies]").unwrap().1;
    let foreign: Vec<&str> = dependencies.lines().filter(|line| line.contains('=') && !line.starts_with("retainpdf-")).collect();
    assert!(foreign.is_empty(), "{foreign:?}");
}
