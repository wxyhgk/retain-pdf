//! 后端托管的问答会话（契约 `ask-sessions.v1`，2026-12-24）：起真的后端，自带 agent 换成假 ACP agent
//! （服务商包的 `acp/live/tests/fake_agent.rs`，真子进程）。钉键集合，看断开重连、两个窗口、重发、重启、停机。
#![cfg(unix)]

use std::path::Path;
use std::sync::Arc;
use std::time::{Duration, Instant};

use axum::http::StatusCode;
use retainpdf_proc::test_fixtures::{is_test_program, test_program};
use serde_json::{json, Value};

use super::job_view_contract::{assert_definition, contract};
use super::library_documents_contract::assert_request_fields_match;
use super::library_paging::send;
use crate::app::{build_app, build_state};
use crate::config::AppConfig;
use crate::models::api::{
    AnswerAskRequestInput, AskEventsQuery, AskPromptInput, AskSessionSnapshot, OpenAskSessionInput, ResumeAskSessionInput, SetAskConfigInput,
};
use crate::services::providers::AskEventEnvelope;
use crate::test_support::config::TestDirs;
use crate::AppState;

const CONTRACT: &str = "ask-sessions.v1.schema.json";
const BASE: &str = "/api/v1/ai/ask-sessions";

#[path = "../../../packages/retainpdf-providers/src/acp/live/tests/fake_agent.rs"]
mod fake_agent;

/// 平时什么都不做；[`fake_worker`] 起这个测试程序时当假 agent。
#[test]
fn agent_program() {
    if is_test_program("agent_program") {
        fake_agent::run();
    }
}

/// 假 agent 当 worker 程序：不管参数，起假 agent。
fn fake_worker(dir: &Path, fake: &str) -> String {
    use std::os::unix::fs::PermissionsExt;
    let (path, sessions) = (dir.join("fake-worker"), dir.join("fake-sessions"));
    std::fs::create_dir_all(&sessions).unwrap();
    let (_, args) = test_program(module_path!(), "agent_program");
    let text = format!(
        "#!/bin/sh\nexport FAKE='{fake}' FAKE_LOG='{}' FAKE_STATE='{}'\nset -- '{}'\n{}\n",
        dir.join("heard.log").display(),
        sessions.display(),
        args[2],
        args[1].replace("$0", "$1")
    );
    std::fs::write(&path, text).unwrap();
    std::fs::set_permissions(&path, std::fs::Permissions::from_mode(0o755)).unwrap();
    path.to_string_lossy().into_owned()
}

fn write_vault(data_root: &Path) {
    use std::os::unix::fs::PermissionsExt;
    let dir = data_root.join("secrets");
    std::fs::create_dir_all(&dir).unwrap();
    std::fs::set_permissions(&dir, std::fs::Permissions::from_mode(0o700)).unwrap();
    let path = dir.join("credentials.json");
    std::fs::write(&path, r#"{"schema":"retainpdf_credential_vault_v1","credentials":{"cred_ask":{"kind":"translation_api_key","provider":"x","secret":"synthetic-secret-value"}}}"#).unwrap();
    std::fs::set_permissions(&path, std::fs::Permissions::from_mode(0o600)).unwrap();
}

fn config(name: &str, fake: &str) -> AppConfig {
    let dirs = TestDirs::create(&format!("rust-api-ask-sessions-{name}-{}", fastrand::u64(..)));
    let mut config = dirs.config();
    config.worker_command = fake_worker(&config.data_root, fake);
    write_vault(&config.data_root);
    config
}

fn state(name: &str, fake: &str) -> AppState {
    build_state(Arc::new(config(name, fake))).expect("build state")
}

async fn data(state: &AppState, method: &str, uri: &str, body: Option<Value>) -> Value {
    let (status, payload) = send(state, method, uri, body).await;
    assert!(status.is_success(), "{method} {uri}: {status} {payload}");
    payload["data"].clone()
}

async fn conversation(state: &AppState) -> String {
    data(state, "POST", "/api/v1/ai/ask-conversations/main", None).await["conversation_id"].as_str().unwrap().to_string()
}

fn open_body(conversation: &str) -> Value {
    json!({"conversation_id": conversation, "agent_id": "retainpdf", "connection": {"model": "m", "credential_ref": "cred_ask"}})
}

/// 打开会话，返回它的地址。
async fn open(state: &AppState, conversation: &str) -> String {
    let snapshot = data(state, "POST", BASE, Some(open_body(conversation))).await;
    format!("{BASE}/{}", snapshot["session_id"].as_str().unwrap())
}

async fn ask(state: &AppState, session: &str, id: &str, text: &str) -> Value {
    data(state, "POST", &format!("{session}/prompts"), Some(json!({"client_message_id": id, "text": text}))).await
}

async fn until(state: &AppState, session: &str, what: &str, done: impl Fn(&Value) -> bool) -> Value {
    let deadline = Instant::now() + Duration::from_secs(30);
    loop {
        let snapshot = data(state, "GET", session, None).await;
        if done(&snapshot) {
            return snapshot;
        }
        assert!(Instant::now() < deadline, "never happened: {what}: {snapshot:#}");
        tokio::time::sleep(Duration::from_millis(20)).await;
    }
}

fn answered(id: &str) -> impl Fn(&Value) -> bool + '_ {
    move |state| state["turn"]["client_message_id"] == id && state["turn"]["status"] != "streaming"
}

async fn messages(state: &AppState, conversation: &str) -> Vec<Value> {
    data(state, "GET", &format!("/api/v1/ai/ask-conversations/{conversation}/messages"), None).await["messages"].as_array().unwrap().clone()
}

/// 一条事件流：真的 HTTP 连接，按 SSE 的写法拆。
struct Events {
    response: reqwest::Response,
    buffer: String,
}

#[derive(Debug)]
struct Sse {
    id: Option<u64>,
    event: String,
    data: Value,
}

impl Events {
    async fn connect(address: &str, session: &str, after: u64, last_event_id: Option<u64>) -> Self {
        let mut request = reqwest::Client::new().get(format!("http://{address}{session}/events?after={after}")).header("X-API-Key", "test-key");
        if let Some(id) = last_event_id {
            request = request.header("Last-Event-ID", id.to_string());
        }
        let response = request.send().await.unwrap();
        assert_eq!(response.status().as_u16(), 200);
        assert_eq!(response.headers()["content-type"], "text/event-stream");
        Self { response, buffer: String::new() }
    }

    /// 下一条（跳过保活）；流结束是 None。
    async fn next(&mut self) -> Option<Sse> {
        loop {
            while let Some(end) = self.buffer.find("\n\n") {
                let block: String = self.buffer.drain(..end + 2).collect();
                let field = |name: &str| block.lines().find_map(|line| line.strip_prefix(name)).map(|value| value.trim().to_string());
                if let Some(text) = field("data:") {
                    return Some(Sse {
                        id: field("id:").map(|id| id.parse().unwrap()),
                        event: field("event:").unwrap(),
                        data: serde_json::from_str(&text).unwrap(),
                    });
                }
            }
            let chunk = tokio::time::timeout(Duration::from_secs(30), self.response.chunk()).await.expect("the stream went quiet");
            // 测试里一个字符不会正好切在两块中间：每条事件一次写出去
            self.buffer.push_str(std::str::from_utf8(&chunk.ok()??).unwrap());
        }
    }
}

async fn serve(state: AppState) -> String {
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let address = listener.local_addr().unwrap().to_string();
    tokio::spawn(async move { axum::serve(listener, build_app(state)).await.unwrap() });
    address
}

#[test]
fn request_bodies_accept_exactly_the_contract_fields() {
    let contract = contract(CONTRACT);
    assert_request_fields_match::<OpenAskSessionInput>(&contract, "OpenAskSessionInput");
    assert_request_fields_match::<AskPromptInput>(&contract, "AskPromptInput");
    assert_request_fields_match::<AnswerAskRequestInput>(&contract, "AnswerAskRequestInput");
    assert_request_fields_match::<SetAskConfigInput>(&contract, "SetAskConfigInput");
    assert_request_fields_match::<ResumeAskSessionInput>(&contract, "ResumeAskSessionInput");
    assert_request_fields_match::<AskEventsQuery>(&contract, "AskEventsQuery");
}

/// 事件流每一条都合契约；从头按事件拼出来的，和快照接口回的一字不差；断开以后用 `Last-Event-ID` 接上，不缺不重。
#[tokio::test]
async fn events_follow_the_contract_and_rebuild_the_snapshot() {
    let state = state("events", "image,early=2");
    let contract = contract(CONTRACT);
    let conversation = conversation(&state).await;
    let first = data(&state, "POST", BASE, Some(open_body(&conversation))).await;
    assert_definition(&first, &contract, "AskSessionSnapshot", "opened");
    assert_eq!((first["state"].as_str(), first["seq"].as_u64()), (Some("idle"), Some(0)));
    let again = data(&state, "POST", BASE, Some(open_body(&conversation))).await;
    assert_eq!(again["session_id"], first["session_id"], "opening twice gives the same session");
    let session = format!("{BASE}/{}", first["session_id"].as_str().unwrap());
    let address = serve(state.clone()).await;
    let mut events = Events::connect(&address, &session, 0, None).await;

    let accepted = ask(&state, &session, "c1", "tools").await;
    assert_definition(&accepted, &contract, "PromptAccepted", "accepted");
    until(&state, &session, "tools", answered("c1")).await;
    ask(&state, &session, "c2", "say").await;
    until(&state, &session, "say", answered("c2")).await;
    let config = data(&state, "POST", &format!("{session}/config"), Some(json!({"config_id": "thought_level", "value": "high"}))).await;
    assert_definition(&config, &contract, "AskSessionConfigView", "config");
    let listed = data(&state, "GET", BASE, None).await;
    assert_definition(&listed, &contract, "AskSessionListView", "listed");
    assert_eq!(listed["sessions"][0]["watchers"], 1);

    let mut rebuilt: AskSessionSnapshot = serde_json::from_value(first).unwrap();
    let mut names = std::collections::BTreeSet::new();
    let mut apply = |sse: Sse, rebuilt: &mut AskSessionSnapshot| {
        assert_definition(&sse.data, &contract, "AskSessionEvent", &sse.event);
        assert_eq!((sse.data["type"].as_str(), sse.data["seq"].as_u64()), (Some(sse.event.as_str()), sse.id));
        assert_eq!(sse.id, Some(rebuilt.seq + 1), "no gap, no repeat");
        names.insert(sse.event);
        rebuilt.apply(&serde_json::from_value::<AskEventEnvelope>(sse.data).unwrap());
    };
    for _ in 0..5 {
        apply(events.next().await.unwrap(), &mut rebuilt);
    }
    // 断开，地址里还是老的 after，浏览器带上最后收到的编号
    drop(events);
    let mut events = Events::connect(&address, &session, 0, Some(rebuilt.seq)).await;
    ask(&state, &session, "c3", "permission").await;
    let asked = until(&state, &session, "asked", |state| state["requests"].as_array().unwrap().len() == 1).await;
    assert_definition(&asked, &contract, "AskSessionSnapshot", "asked");
    let request = asked["requests"][0]["request_id"].as_str().unwrap().to_string();
    let resolution = data(&state, "POST", &format!("{session}/requests/{request}"), Some(json!({"option_id": "yes", "client_id": "left"}))).await;
    assert_definition(&resolution, &contract, "AskRequestResolution", "resolution");
    let last = until(&state, &session, "answered", answered("c3")).await;
    let last = until(&state, &session, "at rest", |state| state["state"] == "ready" && state["seq"].as_u64() >= last["seq"].as_u64()).await;
    while rebuilt.seq < last["seq"].as_u64().unwrap() {
        apply(events.next().await.unwrap(), &mut rebuilt);
    }
    assert_eq!(serde_json::to_value(&rebuilt).unwrap(), last);
    let closed = data(&state, "DELETE", &session, None).await;
    assert_definition(&closed, &contract, "AskSessionClosedView", "closed");
    while let Some(event) = events.next().await {
        apply(event, &mut rebuilt);
    }
    for name in ["state_changed", "turn_started", "turn_phase", "block_added", "block_updated", "block_delta", "usage_updated", "context_updated",
        "config_changed", "request_opened", "request_resolved", "turn_finished", "closed"]
    {
        assert!(names.contains(name), "{name} never came: {names:?}");
    }
    let (status, _) = send(&state, "GET", &session, None).await;
    assert_eq!(status, StatusCode::NOT_FOUND);
    // 消息里存着状态和内容块，也合对话的契约
    let stored = messages(&state, &conversation).await;
    let conversations = super::job_view_contract::contract("ask-conversations.v1.schema.json");
    assert_definition(&stored[1], &conversations, "AskConversationMessageRecord", "stored");
    assert_eq!((stored.len(), stored[1]["status"].as_str(), stored[1]["blocks"][1]["type"].as_str()), (6, Some("complete"), Some("tool_call")));
}

/// 落后太多（或者序号对不上）：一条没有编号的 `reset`，流结束。
#[tokio::test]
async fn a_client_too_far_off_is_told_to_reset() {
    let state = state("reset", "");
    let session = open(&state, &conversation(&state).await).await;
    let address = serve(state.clone()).await;
    let mut events = Events::connect(&address, &session, 999, None).await;
    let reset = events.next().await.unwrap();
    assert_definition(&reset.data, &contract(CONTRACT), "AskResetEvent", "reset");
    assert_eq!((reset.id, reset.event.as_str(), reset.data["seq"].as_u64()), (None, "reset", Some(0)));
    assert!(events.next().await.is_none());
}

/// 两个窗口同时答一个权限请求：一个 200，一个 409 说得出是谁、怎么答的。
#[tokio::test]
async fn two_windows_answering_at_once() {
    let state = state("race", "");
    let session = open(&state, &conversation(&state).await).await;
    ask(&state, &session, "c1", "permission").await;
    let asked = until(&state, &session, "asked", |state| state["requests"].as_array().unwrap().len() == 1).await;
    let uri = format!("{session}/requests/{}", asked["requests"][0]["request_id"].as_str().unwrap());
    let (left, right) = tokio::join!(
        send(&state, "POST", &uri, Some(json!({"option_id": "yes", "client_id": "left"}))),
        send(&state, "POST", &uri, Some(json!({"option_id": "no", "client_id": "right"}))),
    );
    let (won, lost) = if left.0 == StatusCode::OK { (left, right) } else { (right, left) };
    assert_eq!((won.0, lost.0), (StatusCode::OK, StatusCode::CONFLICT));
    let details = &lost.1["error"]["details"];
    assert_eq!((details["reason"].as_str(), &details["resolution"]), (Some("ask_request_already_answered"), &won.1["data"]));
    until(&state, &session, "answered", answered("c1")).await;
}

/// 重发同一个 `client_message_id`：第一次 202，之后 200，库里、agent 那边都只有一次——重开会话以后再发也一样。
#[tokio::test]
async fn resending_a_question_does_not_ask_it_twice() {
    let state = state("resend", "");
    let conversation = conversation(&state).await;
    let session = open(&state, &conversation).await;
    let body = json!({"client_message_id": "c1", "text": "say"});
    let (status, first) = send(&state, "POST", &format!("{session}/prompts"), Some(body.clone())).await;
    assert_eq!((status, &first["data"]["duplicate"]), (StatusCode::ACCEPTED, &json!(false)));
    until(&state, &session, "answered", answered("c1")).await;
    let (status, again) = send(&state, "POST", &format!("{session}/prompts"), Some(body.clone())).await;
    assert_eq!((status, again["data"]["state"].as_str()), (StatusCode::OK, Some("finished")));
    data(&state, "DELETE", &session, None).await;
    let session = open(&state, &conversation).await;
    let (status, again) = send(&state, "POST", &format!("{session}/prompts"), Some(body)).await;
    assert_eq!((status, &again["data"]["answer_message_id"]), (StatusCode::OK, &first["data"]["answer_message_id"]));
    assert_eq!(messages(&state, &conversation).await.len(), 2);
    let heard = std::fs::read_to_string(state.config.data_root.join("heard.log")).unwrap();
    assert_eq!(heard.matches("session/prompt").count(), 1);
}

/// 后端被强杀再起来：留下的 agent 清掉，没答完的标 `interrupted`、已有的字还在；接着能问。
#[tokio::test]
async fn a_restart_cleans_up_what_the_last_run_left() {
    use std::os::unix::process::CommandExt;
    let config = Arc::new(config("restart", ""));
    let first = build_state(config.clone()).unwrap();
    let conversation = conversation(&first).await;
    // 强杀的样子：库里一条答到一半、一个还活着的 agent
    let question = crate::db::NewAskConversationMessage { role: "user".into(), text: "问".into(), ..Default::default() };
    let crate::db::AskTurnBegun::Begun { answer, .. } = first.db.begin_ask_turn(&conversation, "retainpdf", &question, 100).unwrap() else { panic!() };
    let partial = crate::db::AskAnswerSave { text: "已有的字".into(), status: "streaming".into(), ..Default::default() };
    first.db.save_ask_answer(&answer.message_id, &partial).unwrap();
    let mut leftover = std::process::Command::new("sleep").arg("600").process_group(0).spawn().unwrap();
    first
        .db
        .record_ask_agent_process(&crate::db::AskAgentProcessRecord {
            run_id: "run-left".into(),
            pid: leftover.id(),
            identity: retainpdf_proc::process_identity(leftover.id()),
            agent_id: "retainpdf".into(),
            conversation_id: conversation.clone(),
        })
        .unwrap();
    drop(first);

    let state = tokio::task::spawn_blocking(move || build_state(config).unwrap()).await.unwrap();
    assert!(!leftover.wait().unwrap().success());
    assert!(state.db.ask_agent_processes().unwrap().is_empty());
    let stored = messages(&state, &conversation).await;
    assert_eq!((stored[1]["text"].as_str(), stored[1]["status"].as_str(), stored[1]["error"]["reason"].as_str()), (Some("已有的字"), Some("interrupted"), Some("interrupted")));
    let session = open(&state, &conversation).await;
    ask(&state, &session, "c2", "say").await;
    assert_eq!(until(&state, &session, "answered", answered("c2")).await["turn"]["status"], "complete");
}

/// 停机：事件流马上结束、不占宽限；在答的标 `interrupted`；返回时 agent 进程已经没了。
#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn shutdown_ends_streams_and_interrupts_the_answer() {
    let free_port = || std::net::TcpListener::bind("127.0.0.1:0").and_then(|listener| listener.local_addr()).unwrap().port();
    let config = AppConfig { port: free_port(), simple_port: free_port(), shutdown_grace_secs: 30, ..config("shutdown", "") };
    let (address, db_path, data_root) = (format!("127.0.0.1:{}", config.port), config.jobs_db_path.clone(), config.data_root.clone());
    let servers = crate::app::spawn_servers(config);
    let client = reqwest::Client::new();
    let call = |method: reqwest::Method, path: String, body: Value| {
        let request = client.request(method, format!("http://{address}{path}")).header("X-API-Key", "test-key").json(&body);
        async move { request.send().await?.json::<Value>().await }
    };
    let deadline = Instant::now() + Duration::from_secs(30);
    let conversation = loop {
        if let Ok(reply) = call(reqwest::Method::POST, "/api/v1/ai/ask-conversations/main".into(), json!({})).await {
            break reply["data"]["conversation_id"].as_str().unwrap().to_string();
        }
        assert!(Instant::now() < deadline, "the server never came up");
        tokio::time::sleep(Duration::from_millis(50)).await;
    };
    let opened = call(reqwest::Method::POST, BASE.into(), open_body(&conversation)).await.unwrap();
    let session = format!("{BASE}/{}", opened["data"]["session_id"].as_str().unwrap());
    let mut events = Events::connect(&address, &session, 0, None).await;
    call(reqwest::Method::POST, format!("{session}/prompts"), json!({"client_message_id": "c1", "text": "stubborn"})).await.unwrap();
    while events.next().await.expect("still open").event != "block_added" {}
    let db = crate::db::Db::new(db_path, data_root);
    let agent = db.ask_agent_processes().unwrap()[0].pid;

    let started = Instant::now();
    servers.shutdown().await.unwrap();
    assert!(started.elapsed() < Duration::from_secs(15), "did not sit out the grace period: {:?}", started.elapsed());
    let mut last = String::new();
    while let Some(event) = events.next().await {
        last = event.event;
    }
    assert_eq!(last, "closed");
    assert!(retainpdf_proc::process_start(agent).is_none());
    let answer = &db.list_ask_conversation_messages(&conversation, None, 10).unwrap()[1];
    assert_eq!((answer.text.as_str(), answer.status.as_str()), ("停不下来", "interrupted"));
}

/// 来源不对、AI 专用密钥、局域网页面用本机 agent 都不行；没有的东西 404；写法不对 400。
#[tokio::test]
async fn who_may_use_a_session() {
    use axum::body::Body;
    use axum::http::Request;
    use tower::ServiceExt;
    let state = state("gate", "");
    let conversation = conversation(&state).await;
    let post = |headers: &[(&str, &str)], body: Value| {
        let mut request = Request::post(BASE).header("content-type", "application/json");
        for (name, value) in headers {
            request = request.header(*name, *value);
        }
        build_app(state.clone()).oneshot(request.body(Body::from(body.to_string())).unwrap())
    };
    let agent_key = state.issued_agent_key.current().unwrap();
    let local = json!({"conversation_id": conversation, "agent_id": "opencode"});
    for (headers, body, expected, what) in [
        (vec![], open_body(&conversation), 401, "no key"),
        (vec![("x-api-key", agent_key.as_str())], open_body(&conversation), 403, "the AI key"),
        (vec![("x-api-key", "test-key"), ("origin", "https://evil.example")], open_body(&conversation), 403, "another site"),
        (vec![("x-api-key", "test-key"), ("host", "192.168.1.5:41000")], local.clone(), 403, "a local agent from the LAN"),
        (vec![("x-api-key", "test-key"), ("host", "localhost"), ("x-forwarded-for", "10.0.0.9")], local, 403, "a local agent through a proxy"),
        (vec![("x-api-key", "test-key")], json!({"conversation_id": conversation, "agent_id": "bash"}), 404, "unknown agent"),
        (vec![("x-api-key", "test-key")], open_body("conv-nope"), 404, "unknown conversation"),
        (vec![("x-api-key", "test-key")], json!({"conversation_id": conversation, "agent_id": "retainpdf", "job_id": "job-nope"}), 404, "unknown book"),
        (vec![("x-api-key", "test-key")], json!({"conversation_id": conversation}), 400, "no agent"),
    ] {
        assert_eq!(post(&headers, body).await.unwrap().status().as_u16(), expected, "{what}");
    }
    assert!(state.ask_sessions.list().is_empty());
    // 模型配置不对：起的时候才知道，说得清是哪一步
    let body = json!({"conversation_id": conversation, "agent_id": "retainpdf", "connection": {"model": "m", "credential_ref": "cred_gone"}});
    let opened = data(&state, "POST", BASE, Some(body)).await;
    let session = format!("{BASE}/{}", opened["session_id"].as_str().unwrap());
    ask(&state, &session, "c1", "say").await;
    let failed = until(&state, &session, "failed", answered("c1")).await;
    assert_eq!(failed["turn"]["error"]["reason"], "agent_start_failed");
    assert!(failed["turn"]["error"]["message"].as_str().unwrap().contains("credential"), "{failed:#}");
    // 换成对的模型：同一个会话
    let mut body = open_body(&conversation);
    body["switch"] = json!(true);
    assert_eq!(data(&state, "POST", BASE, Some(body)).await["session_id"], opened["session_id"]);
    ask(&state, &session, "c2", "say").await;
    assert_eq!(until(&state, &session, "answered", answered("c2")).await["turn"]["status"], "complete");
}

/// 对话归档了问不进去（409，和追加消息一样）；对话删了，它的会话跟着关。
#[tokio::test]
async fn the_session_follows_its_conversation() {
    let state = state("follow", "");
    let conversation = conversation(&state).await;
    let session = open(&state, &conversation).await;
    ask(&state, &session, "c1", "say").await;
    until(&state, &session, "answered", answered("c1")).await;
    let uri = format!("/api/v1/ai/ask-conversations/{conversation}");
    data(&state, "PATCH", &uri, Some(json!({"status": "archived"}))).await;
    let (status, refused) = send(&state, "POST", &format!("{session}/prompts"), Some(json!({"client_message_id": "c2", "text": "say"}))).await;
    assert_eq!((status, refused["error"]["details"]["reason"].as_str()), (StatusCode::CONFLICT, Some("ask_conversation_not_open")));
    assert_eq!(messages(&state, &conversation).await.len(), 2);
    data(&state, "DELETE", &uri, None).await;
    assert_eq!(send(&state, "GET", &session, None).await.0, StatusCode::NOT_FOUND);
}
