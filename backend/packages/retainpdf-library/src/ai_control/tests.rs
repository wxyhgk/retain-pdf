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
    let tools = control_tools_view().tools;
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
    let root = control_list_view(&caller(true), &ControlPathInput { path: None });
    assert!(!root.is_error);
    let dirs: Vec<&str> = root.value.as_ref().unwrap().as_array().unwrap().iter().map(|entry| entry["path"].as_str().unwrap()).collect();
    assert_eq!(dirs, ["/book", "/memories", "/settings"]);
    // 没有书的会话看不到 /book
    let bookless = control_list_view(&caller(false), &ControlPathInput { path: Some("/".into()) });
    let dirs: Vec<&str> = bookless.value.as_ref().unwrap().as_array().unwrap().iter().map(|entry| entry["path"].as_str().unwrap()).collect();
    assert_eq!(dirs, ["/memories", "/settings"]);
    assert_eq!(control_list_view(&caller(false), &ControlPathInput { path: Some("/book".into()) }).code, Some("unavailable"));

    let book = control_list_view(&caller(true), &ControlPathInput { path: Some("/book".into()) });
    let entries = book.value.unwrap();
    let revise = entries.as_array().unwrap().iter().find(|entry| entry["id"] == "book.revise_translation").unwrap();
    assert_eq!((revise["kind"].as_str(), revise["access"].as_str(), revise["confirm"].as_bool()), (Some("action"), Some("write"), Some(true)));
    assert!(revise["input_schema"]["required"].as_array().unwrap().contains(&json!("item_id")));
    // 没有快捷方式的动作在文字里带参数说明
    assert!(book.text.contains("动作 book.revise_translation，会改东西、先问用户"), "{}", book.text);
    assert!(book.text.contains("参数："));

    assert_eq!(control_list_view(&caller(true), &ControlPathInput { path: Some("/Book".into()) }).code, Some("invalid_input"));
    assert_eq!(control_list_view(&caller(true), &ControlPathInput { path: Some("/nothing".into()) }).code, Some("unavailable"));
    // 叶子也能 list：给它自己的说明
    let leaf = control_list_view(&caller(true), &ControlPathInput { path: Some("/book/overview".into()) });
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
    let got = format!("{}\n", serde_json::to_string_pretty(&control_tools_view()).unwrap());
    if std::env::var_os("UPDATE_CONTROL_TOOLS").is_some() {
        std::fs::write(path, &got).unwrap();
        return;
    }
    assert_eq!(std::fs::read_to_string(path).unwrap_or_default(), got, "UPDATE_CONTROL_TOOLS=1 cargo test -p retainpdf-library control_tools_snapshot");
}
