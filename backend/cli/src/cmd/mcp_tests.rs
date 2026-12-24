use std::cell::RefCell;
use std::rc::Rc;

use anyhow::Result;
use serde_json::{json, Value};

use super::{Server, Transport};

/// 记下发出去的请求，按地址回预先放好的答复。
#[derive(Default)]
struct Fake {
    calls: RefCell<Vec<(String, String, Option<Value>)>>,
    json_reply: RefCell<Option<(u16, Value)>>,
    bytes_reply: RefCell<Option<(u16, Vec<u8>)>>,
}

struct Handle(Rc<Fake>);

impl Transport for Handle {
    fn json(&self, method: &str, path: &str, body: Option<&Value>) -> Result<(u16, Value)> {
        self.0.calls.borrow_mut().push((method.into(), path.into(), body.cloned()));
        // 没放答复：当后端不认（列工具时退回四个控制工具）
        Ok(self.0.json_reply.borrow().clone().unwrap_or((503, json!({}))))
    }

    fn bytes(&self, path: &str) -> Result<(u16, Vec<u8>)> {
        self.0.calls.borrow_mut().push(("GET".into(), path.into(), None));
        Ok(self.0.bytes_reply.borrow().clone().expect("bytes reply"))
    }
}

fn server(fake: &Rc<Fake>) -> Server<impl Fn() -> Result<Box<dyn Transport>, String>> {
    let fake = fake.clone();
    Server::new(move || Ok(Box::new(Handle(fake.clone())) as Box<dyn Transport>))
}

fn call(server: &Server<impl Fn() -> Result<Box<dyn Transport>, String>>, name: &str, arguments: Value) -> Value {
    let line = json!({"jsonrpc": "2.0", "id": 7, "method": "tools/call", "params": {"name": name, "arguments": arguments}});
    server.handle_line(&line.to_string()).expect("reply")["result"].clone()
}

fn text_of(result: &Value) -> String {
    result["content"].as_array().unwrap().iter().filter_map(|part| part["text"].as_str()).collect::<Vec<_>>().join("\n")
}

#[test]
fn handshake_works_offline_and_lists_the_four_control_tools() {
    let server = Server::new(|| Err("RetainPDF 没开（后端没在运行）".to_string()));

    let init = server
        .handle_line(r#"{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-03-26","capabilities":{},"clientInfo":{"name":"t","version":"0"}}}"#)
        .unwrap();
    assert_eq!(init["id"], 1);
    assert_eq!(init["result"]["protocolVersion"], "2025-03-26", "认识的旧版本照客户端的回");
    assert_eq!(init["result"]["capabilities"]["tools"]["listChanged"], false);
    assert_eq!(init["result"]["serverInfo"]["name"], "retainpdf");
    let unknown = server.handle_line(r#"{"jsonrpc":"2.0","id":2,"method":"initialize","params":{"protocolVersion":"1999-01-01"}}"#).unwrap();
    assert_eq!(unknown["result"]["protocolVersion"], super::PROTOCOL_VERSION);

    assert!(server.handle_line(r#"{"jsonrpc":"2.0","method":"notifications/initialized"}"#).is_none());
    assert_eq!(server.handle_line(r#"{"jsonrpc":"2.0","id":3,"method":"ping"}"#).unwrap()["result"], json!({}));

    // 后端没开：只列四个控制工具，照样能调（回一句先打开 RetainPDF）
    let tools = server.handle_line(r#"{"jsonrpc":"2.0","id":4,"method":"tools/list"}"#).unwrap();
    let names: Vec<_> = tools["result"]["tools"].as_array().unwrap().iter().map(|tool| tool["name"].as_str().unwrap()).collect();
    assert_eq!(names, ["control_list", "control_read", "control_invoke", "control_write"]);
    let result = call(&server, "control_list", json!({}));
    assert_eq!(result["isError"], true);
    assert!(text_of(&result).contains("RetainPDF 没开"), "{result}");

    let missing = server.handle_line(r#"{"jsonrpc":"2.0","id":5,"method":"resources/list"}"#).unwrap();
    assert_eq!(missing["error"]["code"], -32601);
    let garbage = server.handle_line("{not json").unwrap();
    assert_eq!(garbage["error"]["code"], -32700);
    // 以前的两个老工具不认了
    for name in ["revise_translation", "view_page", "delete_book"] {
        let line = json!({"jsonrpc": "2.0", "id": 6, "method": "tools/call", "params": {"name": name, "arguments": {}}});
        assert_eq!(server.handle_line(&line.to_string()).unwrap()["error"]["code"], -32602, "{name}");
    }
}

/// 终端里（没有控制会话，2026-12-03）：工具要 `?session=none` 那套，调用不带令牌转给控制树；`control_read` 带上 `document_id`。
struct TerminalFake {
    calls: RefCell<Vec<(String, String, Option<Value>, Option<String>)>>,
}

struct TerminalHandle(Rc<TerminalFake>);

impl Transport for TerminalHandle {
    fn json(&self, method: &str, path: &str, body: Option<&Value>) -> Result<(u16, Value)> {
        self.control(method, path, body, None)
    }

    fn bytes(&self, path: &str) -> Result<(u16, Vec<u8>)> {
        self.0.calls.borrow_mut().push(("GET".into(), path.into(), None, None));
        Ok((200, b"jpeg".to_vec()))
    }

    fn control(&self, method: &str, path: &str, body: Option<&Value>, token: Option<&str>) -> Result<(u16, Value)> {
        self.0.calls.borrow_mut().push((method.into(), path.into(), body.cloned(), token.map(str::to_string)));
        Ok(match path {
            "/api/v1/ai/control/tools?session=none" => (200, json!({"code": 0, "data": {"version": 1, "tools": [
                {"name": "control_list", "description": "看能做什么", "input_schema": {"type": "object"}, "kind": "read", "read_only": true},
                {"name": "control_read", "description": "读状态", "input_schema": {"type": "object"}, "kind": "read", "read_only": true},
                {"name": "list_books", "description": "列书", "input_schema": {"type": "object"}, "kind": "search", "invokes": "library.list_books", "read_only": true},
            ]}})),
            "/api/v1/ai/control/invoke" => (200, json!({"data": {"text": "- 《电双层》 document_id doc-1", "is_error": false}})),
            "/api/v1/ai/control/read" => (200, json!({"data": {"text": "共 12 页", "is_error": false}})),
            other => panic!("unexpected {other}"),
        })
    }
}

#[test]
fn in_a_terminal_the_tools_come_from_the_control_tree_without_a_session() {
    let fake = Rc::new(TerminalFake { calls: RefCell::new(Vec::new()) });
    let handle = fake.clone();
    let server = Server::new(move || Ok(Box::new(TerminalHandle(handle.clone())) as Box<dyn Transport>)).with_books_folder(false);

    let init = server.handle_line(r#"{"jsonrpc":"2.0","id":1,"method":"initialize","params":{}}"#).unwrap();
    let instructions = init["result"]["instructions"].as_str().unwrap();
    assert!(instructions.starts_with("RetainPDF 书库（") && instructions.contains("list_books") && instructions.contains("control_list /"), "{instructions}");

    let list = server.handle_line(r#"{"jsonrpc":"2.0","id":2,"method":"tools/list"}"#).unwrap();
    let names: Vec<&str> = list["result"]["tools"].as_array().unwrap().iter().map(|tool| tool["name"].as_str().unwrap()).collect();
    assert_eq!(names, ["control_list", "control_read", "list_books"]);

    let books = call(&server, "list_books", json!({"query": "电双层"}));
    assert_eq!((text_of(&books).as_str(), books["isError"].as_bool()), ("- 《电双层》 document_id doc-1", Some(false)));
    let overview = call(&server, "control_read", json!({"path": "/book/overview", "document_id": "doc-1"}));
    assert_eq!(text_of(&overview), "共 12 页");

    let calls = fake.calls.borrow();
    assert!(calls.iter().all(|call| call.3.is_none()), "no session token in a terminal");
    assert_eq!(calls[1].2, Some(json!({"id": "library.list_books", "args": {"query": "电双层"}})));
    assert_eq!(calls[2].2, Some(json!({"path": "/book/overview", "document_id": "doc-1"})));
}

// ---------- 互动块（OpenUI，2026-11-26） ----------

mod openui {
    use std::path::{Path, PathBuf};
    use std::rc::Rc;
    use std::time::Duration;

    use serde_json::{json, Value};

    use super::super::openui::{check_result, checker_command, run_checker, CheckOutcome, Checker, OpenUi, MAX_CHECK_OUTPUT_BYTES};
    use super::{call, server, text_of, Fake};

    fn repo() -> PathBuf {
        Path::new(env!("CARGO_MANIFEST_DIR")).ancestors().nth(2).unwrap().to_path_buf()
    }

    fn prompt() -> PathBuf {
        repo().join("contracts/openui/ask-openui-prompt.v1.json")
    }

    fn library() -> PathBuf {
        repo().join("contracts/openui/ask-openui-library.v1.json")
    }

    fn script() -> PathBuf {
        repo().join("backend/openui-check/bin/openui-check.mjs")
    }

    /// 前端演示模式的那段程序（MOCK_OPENUI_BLOCK），解析器挑不出错。
    fn good_program() -> String {
        std::fs::read_to_string(repo().join("backend/openui-check/tests/fixtures/good-program.txt")).unwrap()
    }

    fn node() -> Option<PathBuf> {
        let name = if cfg!(windows) { "node.exe" } else { "node" };
        std::env::split_paths(&std::env::var_os("PATH")?).map(|dir| dir.join(name)).find(|path| path.is_file())
    }

    /// 真起检查器要 node 和 backend/openui-check 的依赖；没有就跳过（CI 的 Tests 装了）。
    fn real_checker_ready() -> bool {
        node().is_some() && repo().join("backend/openui-check/node_modules/@openuidev/lang-core").is_dir()
    }

    fn openui() -> OpenUi {
        OpenUi::load(&prompt(), Some(library()), Some(script()), node()).expect("contract file loads")
    }

    fn intro() -> String {
        let payload: Value = serde_json::from_slice(&std::fs::read(prompt()).unwrap()).unwrap();
        payload["intro"].as_str().unwrap().trim().to_string()
    }

    fn section(id: &str) -> String {
        let payload: Value = serde_json::from_slice(&std::fs::read(prompt()).unwrap()).unwrap();
        payload["sections"].as_array().unwrap().iter().find(|item| item["id"] == id).unwrap()["text"].as_str().unwrap().trim().to_string()
    }

    #[test]
    fn with_openui_the_instructions_carry_l0_and_two_more_tools_are_listed() {
        let fake = Rc::new(Fake::default());
        let server = server(&fake).with_openui(Some(openui()));
        let init = server.handle_line(r#"{"jsonrpc":"2.0","id":1,"method":"initialize","params":{}}"#).unwrap();
        let instructions = init["result"]["instructions"].as_str().unwrap();
        assert!(instructions.starts_with("RetainPDF 书库（"));
        assert!(instructions.ends_with(&format!("\n\n{}", intro())));
        let tools = server.handle_line(r#"{"jsonrpc":"2.0","id":2,"method":"tools/list"}"#).unwrap();
        let names: Vec<_> = tools["result"]["tools"].as_array().unwrap().iter().map(|tool| tool["name"].as_str().unwrap()).collect();
        assert_eq!(names, ["control_list", "control_read", "control_invoke", "control_write", "openui_spec", "openui_check"]);

        // 取说明：认识的、多段（按给的顺序、去重）、不认识的
        let one = call(&server, "openui_spec", json!({"sections": ["core"]}));
        assert_eq!((text_of(&one), one["isError"].clone()), (section("core"), json!(false)));
        let many = call(&server, "openui_spec", json!({"sections": ["components:inputs", "core", "components:inputs"]}));
        assert_eq!(text_of(&many), format!("{}\n\n{}", section("components:inputs"), section("core")));
        let unknown = call(&server, "openui_spec", json!({"sections": ["components:image"]}));
        assert_eq!(unknown["isError"], true);
        assert!(text_of(&unknown).starts_with("不认识的段：`components:image`。可取的段：\n- `core`："));
        let mixed = call(&server, "openui_spec", json!({"sections": ["core", "nope"]}));
        assert!(text_of(&mixed).contains("（不认识的段：`nope`，没有取。可取的段：`core`、"));
        assert_eq!(call(&server, "openui_spec", json!({"sections": []}))["isError"], true);
        assert!(fake.calls.borrow().iter().all(|call| call.1.starts_with("/api/v1/ai/control/tools")), "互动块的工具不碰后端");
    }

    #[test]
    fn without_openui_nothing_changes() {
        let fake = Rc::new(Fake::default());
        let server = server(&fake);
        let init = server.handle_line(r#"{"jsonrpc":"2.0","id":1,"method":"initialize","params":{}}"#).unwrap();
        assert!(!init["result"]["instructions"].as_str().unwrap().contains("openui"));
        let reply = server.handle_line(r#"{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"openui_spec","arguments":{}}}"#).unwrap();
        assert_eq!(reply["error"]["code"], -32602);
        assert!(OpenUi::load(Path::new("/nonexistent.json"), None, None, None).is_none());
    }

    #[test]
    fn the_real_checker_passes_the_demo_block_and_names_unknown_components() {
        if !real_checker_ready() {
            eprintln!("skip: needs node and backend/openui-check/node_modules");
            return;
        }
        let fake = Rc::new(Fake::default());
        let server = server(&fake).with_openui(Some(openui()));
        let good = call(&server, "openui_check", json!({"program": good_program()}));
        assert_eq!((text_of(&good), good["isError"].clone()), ("没问题。".to_string(), json!(false)));
        for (program, name, statement) in [("root = Col([t])\nt = Titel(\"x\")", "Titel", "t"), ("root = Col([i])\ni = Image(\"https://example.com/a.png\")", "Image", "i")] {
            let result = call(&server, "openui_check", json!({"program": program}));
            let text = text_of(&result);
            assert_eq!(result["isError"], false, "检查出问题不算工具出错");
            assert!(text.contains(&format!("1. [unknown-component] {statement}：Unknown component \"{name}\"")), "{text}");
            assert!(text.contains("Available components: Col, Row"), "{text}");
        }
    }

    #[test]
    fn check_when_node_is_missing_or_not_configured() {
        let missing = Checker { node: "/nonexistent/node".into(), script: script(), library: library(), timeout: Duration::from_secs(5) };
        let result = check_result(Some(|program: &str| run_checker(&missing, program)), Some(&json!(good_program())), Duration::from_secs(5), "");
        assert!(text_of(&result).starts_with("检查器起不来（Node.js："), "{result}");
        assert_eq!(result["isError"], true);
        let no_node = OpenUi::load(&prompt(), Some(library()), Some(script()), Some("/nonexistent/node".into())).unwrap();
        let result = no_node.call("openui_check", &json!({"program": good_program()}));
        assert!(text_of(&result).starts_with("检查器用不了（没找到 Node.js）"), "{result}");
        assert_eq!(no_node.call("openui_spec", &json!({"sections": ["core"]}))["isError"], false);
        let never = Some(|_: &str| -> CheckOutcome { panic!("should not start") });
        assert!(text_of(&check_result(never, Some(&json!("x".repeat(40_001))), Duration::from_secs(1), "")).starts_with("程序太长"));
        let never = Some(|_: &str| -> CheckOutcome { panic!("should not start") });
        assert_eq!(check_result(never, Some(&json!("  ")), Duration::from_secs(1), "")["isError"], true);
    }

    #[test]
    fn check_reports_timeouts_oversized_output_and_garbage() {
        let timeout = check_result(Some(|_: &str| CheckOutcome::Timeout), Some(&json!("x")), Duration::from_millis(500), "");
        assert!(text_of(&timeout).starts_with("检查超时（0.5 秒）"));
        let big = check_result(Some(|_: &str| CheckOutcome::Done(Some(0), vec![b'x'; MAX_CHECK_OUTPUT_BYTES + 1])), Some(&json!("x")), Duration::from_secs(1), "");
        assert!(text_of(&big).contains("输出太大"));
        let garbage = check_result(Some(|_: &str| CheckOutcome::Done(Some(0), b"hello\n".to_vec())), Some(&json!("x")), Duration::from_secs(1), "");
        assert!(text_of(&garbage).starts_with("检查器没有回结果（退出码 0）"));
        let fatal = check_result(
            Some(|_: &str| CheckOutcome::Done(Some(2), r#"{"ok":false,"fatal":"读不了组件库 x"}"#.as_bytes().to_vec())),
            Some(&json!("x")),
            Duration::from_secs(1),
            "",
        );
        assert!(text_of(&fatal).starts_with("检查器用不了：读不了组件库 x"));
    }

    #[cfg(unix)]
    #[test]
    fn a_real_timeout_kills_the_checker() {
        let dir = std::env::temp_dir().join(format!("retainpdf-openui-{}-{}", std::process::id(), line!()));
        std::fs::create_dir_all(&dir).unwrap();
        std::fs::write(dir.join("slow.sh"), "sleep 30\n").unwrap();
        let slow = Checker { node: "/bin/sh".into(), script: dir.join("slow.sh"), library: library(), timeout: Duration::from_millis(300) };
        let started = std::time::Instant::now();
        assert!(matches!(run_checker(&slow, "x"), CheckOutcome::Timeout));
        assert!(started.elapsed() < Duration::from_secs(10));
        let _ = std::fs::remove_dir_all(dir);
    }

    #[cfg(unix)]
    #[test]
    fn the_checker_runs_with_telemetry_off() {
        let checker = Checker { node: "/bin/sh".into(), script: "/s".into(), library: library(), timeout: Duration::from_secs(5) };
        let command = checker_command(&checker);
        let envs: Vec<(String, Option<String>)> = command
            .get_envs()
            .map(|(name, value)| (name.to_string_lossy().into_owned(), value.map(|value| value.to_string_lossy().into_owned())))
            .collect();
        assert!(envs.contains(&("OPENUI_TELEMETRY_DISABLED".into(), Some("1".into()))));
        assert!(envs.contains(&("DO_NOT_TRACK".into(), Some("1".into()))));
        assert!(envs.contains(&("OPENUI_RUNTIME_TELEMETRY_ENABLED".into(), None)), "removed even when the parent has it");

        // 子进程里真看到的：假检查器（sh 脚本）把它们写进 text
        let dir = std::env::temp_dir().join(format!("retainpdf-openui-{}-{}", std::process::id(), line!()));
        std::fs::create_dir_all(&dir).unwrap();
        std::fs::write(
            dir.join("env.sh"),
            "cat >/dev/null\nprintf '{\"ok\":true,\"errors\":[],\"text\":\"%s|%s|%s\"}\\n' \"$OPENUI_TELEMETRY_DISABLED\" \"$DO_NOT_TRACK\" \"${OPENUI_RUNTIME_TELEMETRY_ENABLED-unset}\"\n",
        )
        .unwrap();
        let checker = Checker { node: "/bin/sh".into(), script: dir.join("env.sh"), library: library(), timeout: Duration::from_secs(5) };
        let result = check_result(Some(|program: &str| run_checker(&checker, program)), Some(&json!("x")), Duration::from_secs(5), "");
        assert_eq!(text_of(&result), "1|1|unset");
        let _ = std::fs::remove_dir_all(dir);
    }
}

/// 有控制会话（2026-11-29，AI 控制树第二期）：工具照后端列，调用转给 `/ai/control/*`，带令牌；页图按结果里的地址取。
struct ControlFake {
    calls: RefCell<Vec<(String, String, Option<Value>, String)>>,
}

struct ControlHandle(Rc<ControlFake>);

fn control_tools_reply() -> Value {
    json!({"code": 0, "data": {"version": 1, "tools": [
        {"name": "control_list", "description": "看能做什么", "input_schema": {"type": "object"}, "kind": "read", "read_only": true},
        {"name": "control_invoke", "description": "调动作", "input_schema": {"type": "object"}, "kind": "other", "read_only": false},
        {"name": "read_pages", "description": "读页", "input_schema": {"type": "object"}, "kind": "read", "invokes": "book.read_pages", "read_only": true},
        {"name": "view_page", "description": "看页图", "input_schema": {"type": "object"}, "kind": "fetch", "invokes": "book.page_image", "read_only": true},
    ]}})
}

impl Transport for ControlHandle {
    fn json(&self, _method: &str, path: &str, _body: Option<&Value>) -> Result<(u16, Value)> {
        panic!("without the control token: {path}")
    }

    fn bytes(&self, path: &str) -> Result<(u16, Vec<u8>)> {
        self.0.calls.borrow_mut().push(("GET".into(), path.into(), None, String::new()));
        Ok((200, b"jpeg".to_vec()))
    }

    fn control(&self, method: &str, path: &str, body: Option<&Value>, token: Option<&str>) -> Result<(u16, Value)> {
        self.0.calls.borrow_mut().push((method.into(), path.into(), body.cloned(), token.unwrap_or_default().into()));
        Ok(match path {
            "/api/v1/ai/control/tools" => (200, control_tools_reply()),
            "/api/v1/ai/control/invoke" if body.unwrap()["id"] == "book.page_image" => (200, json!({"data": {
                "text": "第 2 页原文的图（宽 1000 像素）。", "is_error": false,
                "image": {"path": "/api/v1/documents/doc-1/files/pages/2.jpg?width=1000", "mime": "image/jpeg"}}})),
            "/api/v1/ai/control/invoke" => (200, json!({"data": {"text": "=== 第 2 页（1 块）===", "is_error": false}})),
            "/api/v1/ai/control/list" => (401, json!({"message": "control session required"})),
            other => panic!("unexpected {other}"),
        })
    }
}

#[test]
fn with_a_control_session_the_tools_come_from_the_control_tree() {
    let fake = Rc::new(ControlFake { calls: RefCell::new(Vec::new()) });
    let handle = fake.clone();
    let server = Server::new(move || Ok(Box::new(ControlHandle(handle.clone())) as Box<dyn Transport>)).with_control(Some("ctl-1".into()));

    let init = server.handle_line(r#"{"jsonrpc":"2.0","id":1,"method":"initialize","params":{}}"#).unwrap();
    let instructions = init["result"]["instructions"].as_str().unwrap();
    assert!(instructions.starts_with("这次会话正在读的书由 RetainPDF 定好了，书的内容只用 RetainPDF 的读书工具读"), "{instructions}");
    assert!(instructions.contains("/book/overview"), "{instructions}");
    assert!(!instructions.contains("revise_translation（job_id"), "the old revise tool is not offered");

    let list = server.handle_line(r#"{"jsonrpc":"2.0","id":2,"method":"tools/list"}"#).unwrap();
    let tools = list["result"]["tools"].as_array().unwrap();
    let names: Vec<&str> = tools.iter().map(|tool| tool["name"].as_str().unwrap()).collect();
    assert_eq!(names, ["control_list", "control_invoke", "read_pages", "view_page"]);
    assert_eq!(tools[2]["inputSchema"], json!({"type": "object"}));
    assert_eq!(tools[2]["annotations"]["readOnlyHint"], true);

    // 快捷方式：invoke 它对的那个操作，参数原样给
    let page = call(&server, "read_pages", json!({"pages": [2]}));
    assert_eq!((text_of(&page).as_str(), page["isError"].as_bool()), ("=== 第 2 页（1 块）===", Some(false)));
    // 页图：按结果里的地址取来，图在前
    let image = call(&server, "view_page", json!({"page": 2}));
    assert_eq!(image["content"][0]["type"], "image");
    assert_eq!(image["content"][1]["text"], "第 2 页原文的图（宽 1000 像素）。");
    // 令牌作废了：工具结果里说清楚
    let gone = call(&server, "control_list", json!({}));
    assert!(gone["isError"].as_bool().unwrap() && text_of(&gone).contains("HTTP 401"), "{gone}");
    // 不在后端工具里的名字（以前的 revise_translation）不认
    let unknown = server
        .handle_line(r#"{"jsonrpc":"2.0","id":9,"method":"tools/call","params":{"name":"revise_translation","arguments":{}}}"#)
        .unwrap();
    assert_eq!(unknown["error"]["code"], -32602);

    let calls = fake.calls.borrow();
    assert!(calls.iter().filter(|call| call.1.starts_with("/api/v1/ai/control")).all(|call| call.3 == "ctl-1"), "every control call carries the token");
    assert_eq!(calls.iter().filter(|call| call.1 == "/api/v1/ai/control/tools").count(), 1, "the tool list is fetched once");
    let invoke = calls.iter().find(|call| call.1 == "/api/v1/ai/control/invoke").unwrap();
    assert_eq!(invoke.2, Some(json!({"id": "book.read_pages", "args": {"pages": [2]}})));
    assert!(calls.iter().any(|call| call.0 == "GET" && call.1 == "/api/v1/documents/doc-1/files/pages/2.jpg?width=1000"));
}

/// 书文件夹那段只在 `<数据目录>/books/` 真的有时才带（2026-12-02）：没有时 agent 照着去翻就扑空，还会翻到数据目录别处。
#[test]
fn the_books_folder_is_only_mentioned_when_it_exists() {
    let init = |control: bool, books: bool| {
        let server = Server::new(|| Err("offline".to_string()))
            .with_control(control.then(|| "ctl-1".to_string()))
            .with_books_folder(books);
        let reply = server.handle_line(r#"{"jsonrpc":"2.0","id":1,"method":"initialize","params":{}}"#).unwrap();
        reply["result"]["instructions"].as_str().unwrap().to_string()
    };
    assert!(init(true, true).contains("<数据目录>/books/"));
    let control_only = init(true, false);
    assert!(!control_only.contains("books/") && control_only.contains("read_pages"), "{control_only}");
    let terminal = init(false, true);
    assert!(terminal.starts_with("RetainPDF 书库（") && terminal.contains("<数据目录>/books/"), "{terminal}");
    let no_folder = init(false, false);
    assert!(no_folder.contains("list_books") && !no_folder.contains("books/") && !no_folder.contains("grep"), "{no_folder}");
}
