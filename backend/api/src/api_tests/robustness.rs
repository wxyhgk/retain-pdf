//! 接口层的鲁棒性（2026-12-24，`docs/ops/planning/backend-review/20261224-接口层鲁棒性.md`）：
//! 库忙回 503 而不是 500、报错都是统一信封、上传里客户端的错回 4xx、处理函数 panic 也有回应。

use axum::body::Body;
use axum::http::{header, HeaderMap, Method, Request, StatusCode};
use serde_json::{json, Value};
use tower::util::ServiceExt;

use super::jobs_common::test_state;
use crate::app::build_app;

const BOUNDARY: &str = "retainpdf-robustness-test";

async fn send(app: axum::Router, request: Request<Body>) -> (StatusCode, HeaderMap, Value) {
    let response = app.oneshot(request).await.expect("response");
    let (parts, body) = response.into_parts();
    let bytes = axum::body::to_bytes(body, usize::MAX).await.expect("read body");
    let value = serde_json::from_slice(&bytes)
        .unwrap_or_else(|_| panic!("{}: 不是 JSON 信封: {}", parts.status, String::from_utf8_lossy(&bytes)));
    (parts.status, parts.headers, value)
}

fn request(method: Method, uri: &str, content_type: Option<&str>, body: impl Into<Body>) -> Request<Body> {
    let mut builder = Request::builder().method(method).uri(uri).header("X-API-Key", "test-key");
    if let Some(content_type) = content_type {
        builder = builder.header(header::CONTENT_TYPE, content_type);
    }
    builder.body(body.into()).expect("request")
}

fn upload(filename: &str, pdf: &[u8]) -> Request<Body> {
    let mut body = format!(
        "--{BOUNDARY}\r\nContent-Disposition: form-data; name=\"file\"; filename=\"{filename}\"\r\n\
         Content-Type: application/pdf\r\n\r\n"
    )
    .into_bytes();
    body.extend_from_slice(pdf);
    body.extend_from_slice(format!("\r\n--{BOUNDARY}--\r\n").as_bytes());
    request(
        Method::POST,
        "/api/v1/uploads",
        Some(&format!("multipart/form-data; boundary={BOUNDARY}")),
        body,
    )
}

fn assert_database_busy(what: &str, status: StatusCode, headers: &HeaderMap, body: &Value) {
    assert_eq!(status, StatusCode::SERVICE_UNAVAILABLE, "{what}: {body}");
    assert_eq!(body["code"], 50300, "{what}: {body}");
    assert_eq!(body["error"]["code"], "SERVICE_UNAVAILABLE", "{what}: {body}");
    assert_eq!(body["error"]["details"], json!({ "reason": "database_busy" }), "{what}: {body}");
    let retry_after = headers.get(header::RETRY_AFTER).and_then(|value| value.to_str().ok());
    assert!(retry_after.is_some_and(|value| value.parse::<u64>().is_ok_and(|secs| secs > 0)), "{what}: {headers:?}");
}

/// 别的连接占着写锁：写接口等满 `busy_timeout` 以后回 503 `database_busy`，锁放开以后照常。
/// 建合集走 `From<anyhow::Error>`；上传以前把原因丢了、只剩「Failed to publish uploaded PDF」。
#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn writes_answer_503_while_another_connection_holds_the_write_lock() {
    let state = test_state("database-busy");
    let app = build_app(state.clone());
    let collection = || {
        request(Method::POST, "/api/v1/collections", Some("application/json"), json!({"name": "锁着"}).to_string())
    };
    let pdf = crate::test_support::pdf::build_test_pdf_bytes();

    let blocker = rusqlite::Connection::open(&state.config.jobs_db_path).expect("open db");
    blocker.execute_batch("BEGIN IMMEDIATE").expect("take the write lock");
    let (created, uploaded) =
        tokio::join!(send(app.clone(), collection()), send(app.clone(), upload("busy.pdf", &pdf)));
    blocker.execute_batch("ROLLBACK").expect("release the write lock");

    assert_database_busy("POST /collections", created.0, &created.1, &created.2);
    assert_database_busy("POST /uploads", uploaded.0, &uploaded.1, &uploaded.2);

    let (status, _, body) = send(app.clone(), collection()).await;
    assert_eq!(status, StatusCode::OK, "锁放开以后照常: {body}");
    let (status, _, body) = send(app, upload("free.pdf", &pdf)).await;
    assert_eq!(status, StatusCode::OK, "锁放开以后照常: {body}");
}

/// 地址参数不是合法 UTF-8：以前 `enforce_access` 的 `RawPathParams` 直接回纯文本。
#[tokio::test]
async fn invalid_utf8_in_the_path_uses_the_error_envelope() {
    let app = build_app(test_state("invalid-utf8-path"));
    for uri in ["/api/v1/jobs/%ff%fe", "/api/v1/documents/%ff%fe"] {
        let (status, _, body) = send(app.clone(), request(Method::GET, uri, None, Body::empty())).await;
        assert_eq!(status, StatusCode::BAD_REQUEST, "{uri}: {body}");
        assert_eq!(body["code"], 40000, "{uri}: {body}");
        assert_eq!(body["error"]["code"], "BAD_REQUEST", "{uri}: {body}");
        assert_eq!(body["message"], "invalid path parameters", "{uri}");
    }
}

/// 直接收原始字节的接口，请求体超限也回信封。
#[tokio::test]
async fn oversized_raw_bodies_use_the_error_envelope() {
    let app = build_app(test_state("oversized-raw-body"));
    for uri in ["/api/v1/jobs/job-x/actions/resume", "/api/v1/ai/ask-conversations/main"] {
        let big = vec![b' '; 3 * 1024 * 1024];
        let (status, _, body) = send(app.clone(), request(Method::POST, uri, Some("application/json"), big)).await;
        assert_eq!(status, StatusCode::PAYLOAD_TOO_LARGE, "{uri}: {body}");
        assert_eq!(body["code"], 41300, "{uri}: {body}");
        assert_eq!(body["error"]["code"], "PAYLOAD_TOO_LARGE", "{uri}: {body}");
        assert_eq!(body["message"], "request body is too large", "{uri}");
    }
}

/// WebSocket 接口收到普通请求：以前是 axum 的纯文本。
#[tokio::test]
async fn a_plain_request_to_a_websocket_route_uses_the_error_envelope() {
    let app = build_app(test_state("plain-websocket"));
    let (status, _, body) =
        send(app, request(Method::GET, "/api/v1/ai/agents/retainpdf/acp", None, Body::empty())).await;
    assert!(status.is_client_error(), "{status}: {body}");
    assert_eq!(body["error"]["http_status"], status.as_u16(), "{body}");
}

/// 0 页的 PDF（页面树指向自己）：以前 200、`page_count: 0`，再建任务时按 0 页算、绕过 AI 专用密钥的页数额度。
#[tokio::test]
async fn a_pdf_without_pages_is_refused() {
    const NO_PAGES: &[u8] = b"%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[2 0 R 2 0 R]/Count 5>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF";
    let state = test_state("upload-no-pages");
    let uploads_dir = state.config.uploads_dir.clone();
    let (status, _, body) = send(build_app(state), upload("empty.pdf", NO_PAGES)).await;
    assert_eq!(status, StatusCode::BAD_REQUEST, "{body}");
    assert_eq!(body["error"]["code"], "BAD_REQUEST");
    assert!(body["message"].as_str().unwrap().contains("no usable pages"), "{body}");
    let left: Vec<_> = std::fs::read_dir(uploads_dir).unwrap().map(|entry| entry.unwrap().file_name()).collect();
    assert!(left.iter().all(|name| name == ".incoming"), "拒绝的上传不留文件: {left:?}");
}

/// 文件名太长是请求写错了。
#[tokio::test]
async fn an_overlong_upload_filename_is_a_client_error() {
    let app = build_app(test_state("upload-long-name"));
    let pdf = crate::test_support::pdf::build_test_pdf_bytes();
    for length in [300, 3000] {
        let (status, _, body) = send(app.clone(), upload(&format!("{}.pdf", "a".repeat(length)), &pdf)).await;
        assert!(status.is_client_error(), "{length}: {status} {body}");
    }
}

/// 处理函数 panic：回 500 信封（内容不回给调用方），日志里有 panic 的内容和请求编号；同一个应用接着能用。
#[tokio::test]
async fn a_panicking_handler_answers_the_500_envelope_and_logs_the_panic() {
    async fn boom() -> &'static str {
        panic!("synthetic panic detail")
    }
    let state = test_state("handler-panic");
    let extra = axum::Router::new().route("/api/v1/test-panic", axum::routing::get(boom));
    let app = crate::app::build_app_with(state, extra);
    // `request` span 是 info 级的，抓到 info 才看得到请求编号。
    let logs = super::request_log::capture_logs(tracing::Level::INFO);

    // 日志的兴趣缓存是全进程共享的，偶尔一条都抓不到（见 `request_log.rs`）：抓到为止，最多试 20 次。
    let mut logged = None;
    for _ in 0..20 {
        tracing::callsite::rebuild_interest_cache();
        let mut panicking = request(Method::GET, "/api/v1/test-panic", None, Body::empty());
        panicking.headers_mut().insert("x-request-id", "req-panic-1".parse().unwrap());
        panicking.headers_mut().insert(header::ORIGIN, "http://127.0.0.1:3000".parse().unwrap());
        let (status, headers, body) = send(app.clone(), panicking).await;
        assert_eq!(status, StatusCode::INTERNAL_SERVER_ERROR);
        assert_eq!(body["code"], 50000);
        assert_eq!(body["error"]["code"], "INTERNAL");
        let error_id = body["error"]["details"]["error_id"].as_str().expect("error_id").to_string();
        assert!(!body.to_string().contains("synthetic panic"), "{body}");
        assert_eq!(headers["x-request-id"], "req-panic-1");
        assert!(headers.contains_key(header::ACCESS_CONTROL_ALLOW_ORIGIN), "网页要读得到这个 500: {headers:?}");
        logged = logs.text().lines().find(|line| line.contains(&error_id) && line.contains("req-panic-1")).map(str::to_string);
        if logged.is_some() {
            break;
        }
    }
    let line = logged.expect("日志里有这次 panic，带错误编号和请求编号");
    assert!(line.contains("synthetic panic detail"), "{line}");

    let (status, _, _) = send(app, request(Method::GET, "/health", None, Body::empty())).await;
    assert_eq!(status, StatusCode::OK);
}
