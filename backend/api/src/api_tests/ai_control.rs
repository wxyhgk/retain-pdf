//! AI 控制树（2026-11-29）：`/ai/control/*` 走真接口。控制会话作废了 401；会话绑的书就是 `/book`，参数里写别的书不认；
//! 改译文默认经桥问用户（这里直接接控制会话的确认通道当浏览器），不同意不写，「以后都不用问」关掉提问设置里的确认。
//! 不带控制会话（终端里的 agent 拿 AI 专用密钥直接调，2026-12-03）：不绑书，书的节点按参数里的 `document_id` 找。

use std::fs;

use axum::body::Body;
use axum::http::{Request, StatusCode};
use serde_json::{json, Value};
use tower::util::ServiceExt;

use crate::api_tests::jobs_common::{read_json, test_state};
use crate::app::build_app;
use crate::models::{CreateJobInput, JobArtifacts, JobSnapshot};
use crate::services::providers::{ControlSession, PermissionAnswer, CONTROL_SESSION_HEADER};

const JOB: &str = "control-book-job";

fn seed_book(state: &crate::AppState) {
    let job_root = state.config.output_root.join(JOB);
    let normalized = job_root.join("ocr/normalized/document.v1.json");
    let translated = job_root.join("translated");
    fs::create_dir_all(normalized.parent().unwrap()).unwrap();
    fs::create_dir_all(&translated).unwrap();
    fs::write(
        &normalized,
        serde_json::to_vec(&json!({"pages": [{"page_index": 7, "blocks": [
            {"block_id": "p008-b0001", "bbox": [72.0, 60.0, 300.0, 80.0], "source_text": "Wave Mechanics", "block_kind": "text", "sub_type": "title"},
            {"block_id": "p008-b0002", "bbox": [72.0, 100.0, 300.0, 180.0], "source_text": "The Schrodinger equation is linear.", "block_kind": "text"},
        ]}]}))
        .unwrap(),
    )
    .unwrap();
    fs::write(
        translated.join("page-008-deepseek.json"),
        serde_json::to_vec(&json!([
            {"item_id": "p008-b001", "page_idx": 7, "bbox": [72.0, 60.0, 300.0, 80.0], "translated_text": "波动力学"},
            {"item_id": "p008-b002", "page_idx": 7, "bbox": [72.0, 100.0, 300.0, 180.0], "translated_text": "薛定谔方程是线性的。"},
        ]))
        .unwrap(),
    )
    .unwrap();
    fs::write(
        translated.join("translation-manifest.json"),
        serde_json::to_vec(&json!({"pages": [{"page_index": 7, "path": "page-008-deepseek.json"}]})).unwrap(),
    )
    .unwrap();
    let mut input = CreateJobInput::default();
    input.runtime.job_id = JOB.to_string();
    let mut job = JobSnapshot::new(JOB.to_string(), input, vec!["python".to_string()]);
    job.artifacts = Some(JobArtifacts {
        job_root: Some(format!("jobs/{JOB}")),
        normalized_document_json: Some(format!("jobs/{JOB}/ocr/normalized/document.v1.json")),
        translations_dir: Some(format!("jobs/{JOB}/translated")),
        ..JobArtifacts::default()
    });
    state.db.save_job(&job).unwrap();
}

async fn call(state: &crate::AppState, method: &str, uri: &str, token: Option<&str>, body: Option<Value>) -> (StatusCode, Value) {
    let mut request = Request::builder().method(method).uri(uri).header("X-API-Key", "test-key");
    if let Some(token) = token {
        request = request.header(CONTROL_SESSION_HEADER, token);
    }
    let body = match body {
        Some(body) => {
            request = request.header("content-type", "application/json");
            Body::from(body.to_string())
        }
        None => Body::empty(),
    };
    let response = build_app(state.clone()).oneshot(request.body(body).unwrap()).await.unwrap();
    let status = response.status();
    (status, read_json(response).await)
}

async fn data(state: &crate::AppState, uri: &str, token: &str, body: Value) -> Value {
    let (status, payload) = call(state, "POST", uri, Some(token), Some(body)).await;
    assert_eq!(status, StatusCode::OK, "{uri}: {payload}");
    payload["data"].clone()
}

#[tokio::test]
async fn tools_are_public_and_a_dead_control_session_is_refused() {
    let state = test_state("ai-control-session");
    let (status, tools) = call(&state, "GET", "/api/v1/ai/control/tools", None, None).await;
    assert_eq!(status, StatusCode::OK);
    let names: Vec<&str> = tools["data"]["tools"].as_array().unwrap().iter().map(|tool| tool["name"].as_str().unwrap()).collect();
    assert_eq!(names, ["control_list", "control_read", "control_invoke", "control_write", "read_pages", "search_book", "view_page", "remember", "search_memories"]);
    assert_eq!(tools["data"]["tools"][4]["invokes"], "book.read_pages");

    let (status, _) = call(&state, "POST", "/api/v1/ai/control/list", Some("ctl-made-up"), Some(json!({}))).await;
    assert_eq!(status, StatusCode::UNAUTHORIZED);
    let registration = state.control_sessions.register(ControlSession { agent_id: "claude-code".into(), ..Default::default() });
    let token = registration.token.clone();
    let root = data(&state, "/api/v1/ai/control/list", &token, json!({})).await;
    // 没有书的会话：没有 /book
    let paths: Vec<&str> = root["value"].as_array().unwrap().iter().map(|entry| entry["path"].as_str().unwrap()).collect();
    assert_eq!(paths, ["/jobs", "/library", "/memories", "/settings"]);
    let confirm = data(&state, "/api/v1/ai/control/read", &token, json!({"path": "/settings/confirm-edits"})).await;
    assert_eq!(confirm["value"], json!({"confirm_agent_edits": true}));
    let write = data(&state, "/api/v1/ai/control/write", &token, json!({"path": "/settings/confirm-edits", "value": false})).await;
    assert_eq!(write["code"], "not_writable");
    // 连接断了：令牌作废
    drop(registration);
    let (status, _) = call(&state, "POST", "/api/v1/ai/control/list", Some(&token), Some(json!({}))).await;
    assert_eq!(status, StatusCode::UNAUTHORIZED);
}

#[tokio::test]
async fn the_session_book_is_read_through_the_tree_and_the_shortcuts() {
    let state = test_state("ai-control-book");
    seed_book(&state);
    let registration = state.control_sessions.register(ControlSession {
        agent_id: "opencode".into(),
        job_id: Some(JOB.into()),
        ..Default::default()
    });
    let token = registration.token.clone();
    let overview = data(&state, "/api/v1/ai/control/read", &token, json!({"path": "/book/overview"})).await;
    assert!(overview["text"].as_str().unwrap().starts_with("用户正在读的书共 8 页"), "{overview}");
    let status = data(&state, "/api/v1/ai/control/read", &token, json!({"path": "/book/status"})).await;
    assert_eq!(status["value"], json!({"pages": 8, "blocks": 2, "translated_blocks": 2}));

    // 快捷方式的名字和操作 ID 都认；参数里写别的书没用（没有这个参数）
    for id in ["read_pages", "book.read_pages"] {
        let page = data(&state, "/api/v1/ai/control/invoke", &token, json!({"id": id, "args": {"pages": [8]}})).await;
        assert_eq!(page["title"], "读第 8 页");
        let text = page["text"].as_str().unwrap();
        assert!(text.starts_with("=== 第 8 页（2 块）===") && text.contains("译文：薛定谔方程是线性的。"), "{text}");
    }
    let search = data(&state, "/api/v1/ai/control/invoke", &token, json!({"id": "search_book", "args": {"query": "LINEAR"}})).await;
    assert!(search["text"].as_str().unwrap().contains("[p008-b0002]"), "{search}");
    let image = data(&state, "/api/v1/ai/control/invoke", &token, json!({"id": "view_page", "args": {"page": 8, "side": "translated"}})).await;
    assert_eq!(image["image"], json!({"path": format!("/api/v1/jobs/{JOB}/files/pages/8.jpg?width=1000"), "mime": "image/jpeg"}));
    let bad = data(&state, "/api/v1/ai/control/invoke", &token, json!({"id": "read_pages", "args": {"pages": [99]}})).await;
    assert_eq!((bad["is_error"].as_bool(), bad["code"].as_str()), (Some(true), Some("invalid_input")));
    let unknown = data(&state, "/api/v1/ai/control/invoke", &token, json!({"id": "rm_rf", "args": {}})).await;
    assert_eq!(unknown["code"], "unavailable");
    let (status, _) = call(&state, "POST", "/api/v1/ai/control/invoke", Some(&token), Some(json!({"id": "x", "job_id": "other"}))).await;
    assert_eq!(status, StatusCode::BAD_REQUEST, "unknown request fields are refused");

    // 记忆：用户层记一条，再查到
    let remembered = data(&state, "/api/v1/ai/control/invoke", &token, json!({"id": "remember", "args": {"text": "用户喜欢短回答", "scope": "user"}, "turn": {"page": 8}})).await;
    assert!(remembered["text"].as_str().unwrap().starts_with("记住了"), "{remembered}");
    assert_eq!(remembered["meta"]["memory"]["scope"], "user");
    let found = data(&state, "/api/v1/ai/control/invoke", &token, json!({"id": "search_memories", "args": {"query": "短回答"}})).await;
    assert!(found["text"].as_str().unwrap().contains("用户喜欢短回答（关于用户）"), "{found}");
    // 书层：这本书没登记书编号，记不了
    let book_memory = data(&state, "/api/v1/ai/control/invoke", &token, json!({"id": "remember", "args": {"text": "这本书读到第 8 页", "scope": "book"}})).await;
    assert_eq!(book_memory["code"], "invalid_input");
}

#[tokio::test]
async fn revising_a_translation_asks_the_user_first() {
    let state = test_state("ai-control-revise");
    seed_book(&state);
    let registration = state.control_sessions.register(ControlSession { agent_id: "claude-code".into(), job_id: Some(JOB.into()), ..Default::default() });
    let (token, mut asks, _keep) = registration.split();
    let revise = json!({"id": "book.revise_translation", "args": {"item_id": "p008-b0002", "new_text": "薛定谔方程是线性方程。", "expected_old_text": "薛定谔方程是线性的。"}});

    // 不在这本书里的块：直接拒，不打扰用户
    let missing = data(&state, "/api/v1/ai/control/invoke", &token, json!({"id": "book.revise_translation", "args": {"item_id": "p001-b0001", "new_text": "x", "expected_old_text": "y"}})).await;
    assert_eq!(missing["code"], "invalid_input");
    assert!(asks.try_recv().is_err());

    // 用户点「不改」
    let answering = tokio::spawn(async move {
        let ask = asks.recv().await.unwrap();
        assert_eq!((ask.title.as_str(), ask.item_id.as_str(), ask.old_text.as_str()), ("改第 8 页的译文", "p008-b0002", "薛定谔方程是线性的。"));
        ask.reply.send(PermissionAnswer::Reject).unwrap();
        // 再一次：「以后都不用问」
        let ask = asks.recv().await.unwrap();
        ask.reply.send(PermissionAnswer::AllowAlways).unwrap();
        asks
    });
    let rejected = data(&state, "/api/v1/ai/control/invoke", &token, revise.clone()).await;
    assert_eq!((rejected["code"].as_str(), rejected["title"].as_str()), (Some("rejected"), Some("改第 8 页的译文")));
    let allowed = data(&state, "/api/v1/ai/control/invoke", &token, revise.clone()).await;
    assert_ne!(allowed["code"], "rejected", "{allowed}");
    let mut asks = answering.await.unwrap();
    let (_, settings) = call(&state, "GET", "/api/v1/ai/ask-settings", None, None).await;
    assert_eq!(settings["data"]["confirm_agent_edits"], false);
    // 关了确认以后直接改，不再问
    let direct = data(&state, "/api/v1/ai/control/invoke", &token, revise).await;
    assert_ne!(direct["code"], "rejected", "{direct}");
    assert!(asks.try_recv().is_err());

    // 写动作都记了审计，不记正文
    let audit = fs::read_to_string(state.config.data_root.join("ai/control-audit.jsonl")).unwrap();
    let lines: Vec<Value> = audit.lines().map(|line| serde_json::from_str(line).unwrap()).collect();
    assert_eq!(lines.iter().map(|line| line["outcome"].as_str().unwrap()).collect::<Vec<_>>()[..2], ["invalid_input", "rejected"]);
    assert!(lines.iter().all(|line| line["op"] == "book.revise_translation" && line["agent_id"] == "claude-code"));
    assert!(!audit.contains("薛定谔"));
}

/// 终端里的 agent（2026-12-03）：AI 专用密钥、不带控制会话。工具要 `?session=none` 那套；书库节点直接用；
/// 书的节点按 `document_id` 找阅读任务，没给、没这本书、这本书还没有能读的内容都说清楚。
#[tokio::test]
async fn a_terminal_agent_uses_the_tree_with_the_agent_key_and_a_document_id() {
    let state = test_state("ai-control-terminal");
    let key = state.issued_agent_key.current().expect("单机模式发了 AI 专用密钥");
    let document_id = crate::api_tests::library_data::seed_document(&state, b"control-terminal-book");
    let send = |method: &'static str, uri: &'static str, body: Option<Value>| {
        let (state, key) = (state.clone(), key.clone());
        async move {
            let mut request = Request::builder().method(method).uri(uri).header("X-API-Key", key);
            if body.is_some() {
                request = request.header("content-type", "application/json");
            }
            let body = body.map(|body| Body::from(body.to_string())).unwrap_or_else(Body::empty);
            let response = build_app(state).oneshot(request.body(body).unwrap()).await.unwrap();
            let status = response.status();
            let payload = read_json(response).await;
            assert_eq!(status, StatusCode::OK, "{uri}: {payload}");
            payload["data"].clone()
        }
    };

    let tools = send("GET", "/api/v1/ai/control/tools?session=none", None).await;
    let tool = |name: &str| tools["tools"].as_array().unwrap().iter().find(|tool| tool["name"] == name).cloned().unwrap_or(Value::Null);
    assert_eq!(tool("list_books")["invokes"], "library.list_books");
    assert_eq!(tool("read_pages")["input_schema"]["required"][0], "document_id");

    let root = send("POST", "/api/v1/ai/control/list", Some(json!({}))).await;
    let paths: Vec<&str> = root["value"].as_array().unwrap().iter().map(|entry| entry["path"].as_str().unwrap()).collect();
    assert_eq!(paths, ["/book", "/jobs", "/library", "/memories", "/settings"]);

    let books = send("POST", "/api/v1/ai/control/invoke", Some(json!({"id": "list_books", "args": {}}))).await;
    assert_eq!(books["value"]["books"][0]["document_id"], document_id.as_str(), "{books}");
    let shown = send("POST", "/api/v1/ai/control/invoke", Some(json!({"id": "library.get_book", "args": {"document_id": document_id}}))).await;
    assert!(shown["text"].as_str().unwrap().contains(&format!("- document_id：{document_id}")), "{shown}");

    let no_book = send("POST", "/api/v1/ai/control/invoke", Some(json!({"id": "read_pages", "args": {"pages": [1]}}))).await;
    assert_eq!(no_book["code"], "invalid_input");
    let unknown = send("POST", "/api/v1/ai/control/invoke", Some(json!({"id": "read_pages", "args": {"document_id": "doc-nope", "pages": [1]}}))).await;
    assert_eq!(unknown["code"], "invalid_input");
    assert!(unknown["text"].as_str().unwrap().contains("书库里没有"), "{unknown}");
    // 这本书只有上传、没有任务：没有能读的内容
    let unread = send("POST", "/api/v1/ai/control/read", Some(json!({"path": "/book/overview", "document_id": document_id}))).await;
    assert_eq!(unread["code"], "unavailable", "{unread}");

    let renamed = send("POST", "/api/v1/ai/control/invoke", Some(json!({"id": "library.update_book", "args": {"document_id": document_id, "title": "终端改的书名"}}))).await;
    assert_eq!(renamed["is_error"], false, "{renamed}");
    assert_eq!(state.db.get_document(&document_id).unwrap().title, "终端改的书名");
    let audit = fs::read_to_string(state.config.data_root.join("ai/control-audit.jsonl")).unwrap();
    assert!(audit.contains("\"agent_id\":\"agent\"") && audit.contains("library.update_book"), "{audit}");
}
