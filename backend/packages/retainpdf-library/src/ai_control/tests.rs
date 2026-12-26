//! 控制树：路径、谁看得到什么、快捷方式的定义，以及读书和 Python 自带 agent 一字一样（对照用例
//! `tests/fixtures/ai_control/book_cases.json`，Python 那边 `backend/ask-agent/tests/test_control_parity.py` 读同一份）。

use super::*;

fn fixture() -> Value {
    let path = concat!(env!("CARGO_MANIFEST_DIR"), "/tests/fixtures/ai_control/book_cases.json");
    serde_json::from_str(&std::fs::read_to_string(path).unwrap()).unwrap()
}

fn caller(book: bool) -> ControlCaller {
    ControlCaller {
        agent_id: "claude-code".into(),
        job_id: book.then(|| "job-1".into()),
        document_id: book.then(|| "doc-1".into()),
        conversation_id: None,
        unbound: false,
    }
}

#[test]
fn book_tools_match_the_python_agent_word_for_word() {
    let data = fixture();
    let book = Book::new("job-1", Some("doc-1"), &data["regions"]);
    assert_eq!(book.overview(), data["overview"].as_str().unwrap());
    let cases = data["cases"].as_array().unwrap();
    assert!(cases.len() >= 30);
    for case in cases {
        let args = &case["args"];
        let result = match case["op"].as_str().unwrap() {
            "read_pages" => book.read_pages(args),
            "search_book" => book.search(args),
            other => panic!("unknown op {other}"),
        };
        assert_eq!(result.text, case["text"].as_str().unwrap(), "{} {args}", case["op"]);
        assert_eq!(result.is_error, case["is_error"].as_bool().unwrap(), "{} {args}", case["op"]);
        if !result.is_error {
            assert_eq!(result.summary, case["summary"].as_str().unwrap(), "{} {args}", case["op"]);
        }
    }
}

#[test]
fn shortcuts_are_the_python_agent_tools() {
    let data = fixture();
    let tools = control_tools_view(false).tools;
    let shortcuts: Vec<&ControlToolView> = tools.iter().filter(|tool| tool.invokes.is_some()).collect();
    let expected = data["shortcuts"].as_array().unwrap();
    assert_eq!(shortcuts.len(), expected.len());
    for (tool, spec) in shortcuts.iter().zip(expected) {
        assert_eq!(tool.name, spec["name"].as_str().unwrap());
        assert_eq!(tool.description, spec["description"].as_str().unwrap(), "{}", tool.name);
        assert_eq!(tool.input_schema, spec["parameters"], "{}", tool.name);
    }
    let names: Vec<&str> = tools.iter().map(|tool| tool.name).collect();
    assert_eq!(&names[..4], ["control_list", "control_read", "control_invoke", "control_write"]);
}

#[test]
fn paths_must_be_canonical() {
    for good in ["/", "/book", "/book/overview", "/settings/confirm-edits", "/a1"] {
        assert!(valid_path(good), "{good}");
    }
    for bad in ["", "book", "/book/", "//book", "/Book", "/book/../x", "/book/.", "/1book", "/bo%6Fk", "/book\\x", "/bo ok", "/书"] {
        assert!(!valid_path(bad), "{bad}");
    }
}

#[test]
fn list_shows_what_this_session_can_use() {
    let root = control_list_view(&caller(true), &ControlPathInput { path: None, document_id: None });
    assert!(!root.is_error);
    let dirs: Vec<&str> = root.value.as_ref().unwrap().as_array().unwrap().iter().map(|entry| entry["path"].as_str().unwrap()).collect();
    assert_eq!(dirs, ["/book", "/jobs", "/library", "/memories", "/settings"]);
    // 没有书的会话看不到 /book
    let bookless = control_list_view(&caller(false), &ControlPathInput { path: Some("/".into()), document_id: None });
    let dirs: Vec<&str> = bookless.value.as_ref().unwrap().as_array().unwrap().iter().map(|entry| entry["path"].as_str().unwrap()).collect();
    assert_eq!(dirs, ["/jobs", "/library", "/memories", "/settings"]);
    assert_eq!(control_list_view(&caller(false), &ControlPathInput { path: Some("/book".into()), document_id: None }).code, Some("unavailable"));

    let book = control_list_view(&caller(true), &ControlPathInput { path: Some("/book".into()), document_id: None });
    let entries = book.value.unwrap();
    let revise = entries.as_array().unwrap().iter().find(|entry| entry["id"] == "book.revise_translation").unwrap();
    assert_eq!((revise["kind"].as_str(), revise["access"].as_str(), revise["confirm"].as_bool()), (Some("action"), Some("write"), Some(true)));
    assert!(revise["input_schema"]["required"].as_array().unwrap().contains(&json!("item_id")));
    // 没有快捷方式的动作在文字里带参数说明
    assert!(book.text.contains("动作 book.revise_translation，会改东西、先问用户"), "{}", book.text);
    assert!(book.text.contains("参数："));

    assert_eq!(control_list_view(&caller(true), &ControlPathInput { path: Some("/Book".into()), document_id: None }).code, Some("invalid_input"));
    assert_eq!(control_list_view(&caller(true), &ControlPathInput { path: Some("/nothing".into()), document_id: None }).code, Some("unavailable"));
    // 叶子也能 list：给它自己的说明
    let leaf = control_list_view(&caller(true), &ControlPathInput { path: Some("/book/overview".into()), document_id: None });
    assert!(leaf.text.starts_with("- /book/overview（状态"), "{}", leaf.text);
}

#[test]
fn nothing_is_writable_by_the_ai_yet() {
    let write = |path: &str| control_write_view(&caller(true), &ControlWriteInput { path: path.into(), value: json!(false) }).code;
    assert_eq!(write("/settings/confirm-edits"), Some("not_writable"));
    assert_eq!(write("/book/read-pages"), Some("invalid_input"));
    assert_eq!(write("/nothing"), Some("unavailable"));
    assert_eq!(write("nothing"), Some("invalid_input"));
}

#[test]
fn shortcut_names_and_operation_ids_both_find_the_action() {
    assert_eq!(find_op("read_pages").map(|node| node.op), Some("book.read_pages"));
    assert_eq!(find_op("book.read_pages").map(|node| node.op), Some("book.read_pages"));
    assert!(find_op("book.overview").is_some_and(|node| node.kind == Kind::State));
    assert!(find_op("rm_rf").is_none());
    assert_eq!(invoke_title(find_op("read_pages"), &json!({"pages": [3, 4]})), "读第 3、4 页");
    assert_eq!(invoke_title(find_op("view_page"), &json!({"page": 2, "side": "translated"})), "看第 2 页的译文图");
    assert_eq!(invoke_title(find_op("search_memories"), &json!({"query": "术语"})), "查记忆「术语」");
}

#[test]
fn every_node_is_well_formed() {
    let mut seen = std::collections::HashSet::new();
    for node in NODES {
        assert!(valid_path(node.path), "{}", node.path);
        assert!(seen.insert(node.path) && seen.insert(node.op), "{} {}", node.path, node.op);
        // 目录和叶子不冲突：没有节点的路径是别的节点的前缀
        assert!(!NODES.iter().any(|other| other.path.starts_with(&format!("{}/", node.path))), "{}", node.path);
        assert_eq!(node.kind == Kind::Action, node.schema.is_some(), "{}", node.path);
        assert!(!node.confirm || node.access == Access::Write, "{}", node.path);
    }
}

/// 工具定义的快照 `tests/fixtures/ai_control/control_tools.json`（2026-11-29 第二期）：pi 的扩展在加载时就要注册工具、取不了后端，
/// 照这份写死，`backend/pi-agent/tests/control.test.ts` 比对；改了定义 `UPDATE_CONTROL_TOOLS=1` 重新生成。
#[test]
fn the_control_tools_snapshot_is_up_to_date() {
    let path = concat!(env!("CARGO_MANIFEST_DIR"), "/tests/fixtures/ai_control/control_tools.json");
    let got = format!("{}\n", serde_json::to_string_pretty(&control_tools_view(false)).unwrap());
    if std::env::var_os("UPDATE_CONTROL_TOOLS").is_some() {
        std::fs::write(path, &got).unwrap();
        return;
    }
    assert_eq!(std::fs::read_to_string(path).unwrap_or_default(), got, "UPDATE_CONTROL_TOOLS=1 cargo test -p retainpdf-library control_tools_snapshot");
}

// ---------- 终端里的 agent（没有控制会话，2026-12-03） ----------

fn terminal() -> ControlCaller {
    ControlCaller { agent_id: "agent".into(), unbound: true, ..ControlCaller::default() }
}

#[test]
fn terminal_tools_take_a_document_id_and_add_list_books() {
    let bound = control_tools_view(false).tools;
    assert!(bound.iter().all(|tool| tool.name != "list_books"), "reader-ask sessions keep the tool set the bundled agents match");
    let tools = control_tools_view(true).tools;
    let tool = |name: &str| tools.iter().find(|tool| tool.name == name).unwrap_or_else(|| panic!("{name}"));
    for name in ["read_pages", "search_book", "view_page"] {
        let schema = &tool(name).input_schema;
        assert_eq!(schema["required"][0], "document_id", "{name}");
        assert!(schema["properties"]["document_id"].is_object(), "{name}");
    }
    // 记忆的书层可以带书，不是必填
    let remember = &tool("remember").input_schema;
    assert!(remember["properties"]["document_id"].is_object());
    assert!(!remember["required"].as_array().unwrap().contains(&json!("document_id")));
    assert_eq!(tool("list_books").invokes, Some("library.list_books"));
    assert!(tool("control_read").input_schema["properties"]["document_id"].is_object());
    assert!(tool("control_list").description.contains("list_books"));
    // 终端里列 /book：没有快捷方式的动作（改译文）参数说明里也有 document_id
    let book = control_list_view(&terminal(), &ControlPathInput { path: Some("/book".into()), document_id: None });
    assert!(!book.is_error, "{}", book.text);
    let entries = book.value.unwrap();
    let revise = entries.as_array().unwrap().iter().find(|entry| entry["id"] == "book.revise_translation").unwrap();
    assert_eq!(revise["input_schema"]["required"][0], "document_id");
}

#[test]
fn which_calls_need_the_book_looked_up_first() {
    for id in ["read_pages", "book.search", "/book/overview", "/book/status", "remember", "memories.search", "book.revise_translation"] {
        assert!(control_uses_book(id), "{id}");
    }
    for id in ["list_books", "library.get_book", "/library/tags", "/settings/memory", "nothing"] {
        assert!(!control_uses_book(id), "{id}");
    }
    let mut caller = terminal();
    let missing = control_bind_book(&mut caller, "doc-x", Err(AppError::not_found("document not found: doc-x"))).unwrap();
    assert_eq!(missing.code, Some("invalid_input"));
    assert!(missing.text.contains("list_books"), "{}", missing.text);
    assert!(control_bind_book(&mut caller, " doc-1 ", Ok(Some("job-1".into()))).is_none());
    assert_eq!((caller.document_id.as_deref(), caller.job_id.as_deref()), (Some("doc-1"), Some("job-1")));
}

struct Fixture {
    db: retainpdf_data::db::Db,
    root: std::path::PathBuf,
}

impl Fixture {
    fn new() -> Self {
        let root = std::env::temp_dir().join(format!("retainpdf-control-library-{:016x}", fastrand::u64(..)));
        let db = retainpdf_data::db::Db::new(root.join("db.sqlite"), root.join("data"));
        db.init().unwrap();
        Self { db, root }
    }

    fn deps(&self) -> LibraryDeps<'_> {
        LibraryDeps {
            db: &self.db,
            data_root: &self.root,
            output_root: &self.root,
            downloads_dir: &self.root,
            scripts_dir: &self.root,
            python_bin: "python3",
            pipeline_command: "",
        }
    }

    /// 一本书（document_id 就是 content_hash）。
    fn book(&self, id: &str, filename: &str, pages: u32) {
        let upload = retainpdf_core::models::domain::UploadRecord {
            upload_id: format!("up-{id}"),
            filename: filename.into(),
            stored_path: format!("uploads/up-{id}/{filename}"),
            bytes: 10,
            page_count: pages,
            uploaded_at: retainpdf_core::models::domain::now_iso(),
            developer_mode: false,
            content_hash: id.into(),
        };
        self.db.save_upload_with_document(&upload).unwrap();
    }
}

impl Drop for Fixture {
    fn drop(&mut self) {
        let _ = std::fs::remove_dir_all(&self.root);
    }
}

fn invoke(deps: &LibraryDeps<'_>, caller: &ControlCaller, id: &str, args: Value) -> ControlResultView {
    match control_invoke_view(deps, caller, &ControlInvokeInput { id: id.into(), args, turn: None }) {
        ControlInvoke::Done(view) => view,
        ControlInvoke::Confirm(request) => panic!("unexpected confirm {request:?}"),
        ControlInvoke::Job(call) => panic!("unexpected job call {call:?}"),
    }
}

#[test]
fn the_library_nodes_list_show_update_and_take_notes() {
    let fixture = Fixture::new();
    let deps = fixture.deps();
    fixture.book("doc-a", "electric-double-layer.pdf", 12);
    fixture.book("doc-b", "battery-review.pdf", 30);
    let caller = terminal();

    let all = invoke(&deps, &caller, "list_books", json!({}));
    assert!(!all.is_error, "{}", all.text);
    assert!(all.text.starts_with("符合的书共 2 本") && all.text.contains("document_id doc-a") && all.text.contains("30 页"), "{}", all.text);
    let found = invoke(&deps, &caller, "library.list_books", json!({"query": "battery", "limit": 1}));
    assert_eq!(found.value.as_ref().unwrap()["books"][0]["document_id"], "doc-b", "{}", found.text);
    assert_eq!(invoke(&deps, &caller, "list_books", json!({"limit": 500})).code, Some("invalid_input"));
    assert_eq!(invoke(&deps, &caller, "list_books", json!({"q": "battery"})).code, Some("invalid_input"), "typo'd keys are not ignored");

    let shown = invoke(&deps, &caller, "library.get_book", json!({"document_id": "doc-a"}));
    assert!(shown.text.contains("electric-double-layer.pdf，12 页") && shown.text.contains("笔记：0 条"), "{}", shown.text);
    let missing = invoke(&deps, &caller, "library.get_book", json!({"document_id": "doc-zzz"}));
    assert_eq!(missing.code, Some("invalid_input"));
    assert!(missing.text.contains("list_books"), "{}", missing.text);

    // 改书名、阅读状态、标签
    let (tag, _) = fixture.db.create_tag("电化学", "", "local").unwrap();
    let tags = control_read_view(&deps, &caller, &ControlPathInput { path: Some("/library/tags".into()), document_id: None });
    assert!(tags.text.contains(&format!("电化学（tag_id {}", tag.tag_id)), "{}", tags.text);
    let updated = invoke(&deps, &caller, "library.update_book", json!({
        "document_id": "doc-a", "title": "电双层综述", "reading_status": "reading", "tag_ids": [tag.tag_id]
    }));
    assert!(!updated.is_error, "{}", updated.text);
    let document = fixture.db.get_document("doc-a").unwrap();
    assert_eq!((document.title.as_str(), document.reading_status.as_str()), ("电双层综述", "reading"));
    assert!(updated.text.contains("标签现在是 电化学"), "{}", updated.text);
    assert_eq!(invoke(&deps, &caller, "library.update_book", json!({"document_id": "doc-a"})).code, Some("invalid_input"));
    let bad_tag = invoke(&deps, &caller, "library.update_book", json!({"document_id": "doc-a", "tag_ids": ["tag-nope"]}));
    assert_eq!(bad_tag.code, Some("invalid_input"), "{}", bad_tag.text);
    assert_eq!(invoke(&deps, &caller, "library.update_book", json!({"document_id": "doc-a", "reading_status": "half"})).code, Some("invalid_input"));

    // 笔记
    let added = invoke(&deps, &caller, "library.add_note", json!({"document_id": "doc-a", "page": 3, "body": "这里的模型假设了稀溶液"}));
    assert!(!added.is_error, "{}", added.text);
    assert_eq!(invoke(&deps, &caller, "library.add_note", json!({"document_id": "doc-a", "page": 0, "body": "x"})).code, Some("invalid_input"));
    let notes = invoke(&deps, &caller, "library.list_notes", json!({"document_id": "doc-a"}));
    assert!(notes.text.contains("第 3 页原文") && notes.text.contains("稀溶液"), "{}", notes.text);

    // 写动作记审计（不记参数）
    let audit = std::fs::read_to_string(fixture.root.join(AUDIT_FILE)).unwrap();
    assert!(audit.contains("\"op\":\"library.update_book\"") && audit.contains("\"op\":\"library.add_note\""), "{audit}");
    assert!(!audit.contains("稀溶液"), "{audit}");
    // 有控制会话（阅读页提问）也能用书库节点
    assert!(!invoke(&deps, &self::caller(false), "library.list_books", json!({})).is_error);
}

#[test]
fn terminal_book_calls_say_which_book_is_missing() {
    let fixture = Fixture::new();
    let deps = fixture.deps();
    let no_book = invoke(&deps, &terminal(), "read_pages", json!({"pages": [1]}));
    assert_eq!(no_book.code, Some("invalid_input"));
    assert!(no_book.text.contains("document_id"), "{}", no_book.text);
    let read = control_read_view(&deps, &terminal(), &ControlPathInput { path: Some("/book/overview".into()), document_id: None });
    assert_eq!(read.code, Some("invalid_input"));
    // 有这本书但还没有能读的任务（路由层找过阅读任务，job_id 空着）
    let unread = ControlCaller { document_id: Some("doc-a".into()), ..terminal() };
    let view = invoke(&deps, &unread, "search_book", json!({"query": "x"}));
    assert_eq!(view.code, Some("unavailable"));
    assert!(view.text.contains("还没有能读的内容"), "{}", view.text);
}
