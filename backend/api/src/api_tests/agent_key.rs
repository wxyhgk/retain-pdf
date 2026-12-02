//! AI 专用密钥（`RUST_API_AGENT_KEYS`，2026-11-25；后端自己发的 `<数据目录>/auth/agent-key`，2026-12-01）：
//! 只能调接口登记表里 `by(…)` 写了 `agent` 的接口，改译文只能 `source: "agent"`；主密钥照旧什么都能调。

use std::sync::Arc;

use axum::body::Body;
use axum::http::{Request, StatusCode};
use serde_json::{json, Value};
use tower::util::ServiceExt;

use crate::api_tests::jobs_common::read_json;
use crate::app::{build_app, build_state};
use crate::test_support::config::TestDirs;

const AGENT_KEY: &str = "agent-test-key";

fn state_with_agent_key(name: &str) -> crate::AppState {
    let dirs = TestDirs::create(&format!("rust-api-agent-key-{name}-{}", fastrand::u64(..)));
    let mut config = dirs.config();
    config.agent_keys = [AGENT_KEY.to_string()].into_iter().collect();
    build_state(Arc::new(config)).expect("build state")
}

async fn call(state: &crate::AppState, key: &str, method: &str, uri: &str, body: Option<Value>) -> (StatusCode, Value) {
    let mut builder = Request::builder().method(method).uri(uri).header("X-API-Key", key);
    if body.is_some() {
        builder = builder.header("content-type", "application/json");
    }
    let request = builder
        .body(body.map(|value| Body::from(value.to_string())).unwrap_or_else(Body::empty))
        .expect("request");
    let response = build_app(state.clone()).oneshot(request).await.expect("response");
    let status = response.status();
    (status, read_json(response).await)
}

#[tokio::test]
async fn agent_key_reaches_only_endpoints_registered_for_agent() {
    let state = state_with_agent_key("scope");

    // 登记了 agent 的：放行（书库是空的，照样 200）。
    for uri in ["/api/v1/documents", "/api/v1/search?q=oscillator", "/api/v1/jobs"] {
        let (status, body) = call(&state, AGENT_KEY, "GET", uri, None).await;
        assert_eq!(status, StatusCode::OK, "{uri}: {body}");
    }

    // 没登记 agent 的：403，带稳定原因；同一个地址换个没登记的方法也一样。
    for (method, uri) in [
        ("POST", "/api/v1/backups"),
        ("GET", "/api/v1/credentials"),
        ("DELETE", "/api/v1/documents/doc-x"),
        ("DELETE", "/api/v1/jobs/job-x"),
        // 同意挂着的任务开跑是用户的事
        ("POST", "/api/v1/jobs/job-x/actions/approve"),
    ] {
        let (status, body) = call(&state, AGENT_KEY, method, uri, Some(json!({}))).await;
        assert_eq!(status, StatusCode::FORBIDDEN, "{method} {uri}: {body}");
        assert_eq!(body["code"], 40300, "{method} {uri}");
        assert_eq!(body["error"]["details"]["reason"], "agent_key_not_allowed", "{method} {uri}");
    }

    // 地址不存在的照常 404，不说成 403。
    let (status, _) = call(&state, AGENT_KEY, "GET", "/api/v1/no-such-route", None).await;
    assert_eq!(status, StatusCode::NOT_FOUND);

    // 主密钥不受影响。
    let (status, body) = call(&state, "test-key", "GET", "/api/v1/jobs", None).await;
    assert_eq!(status, StatusCode::OK, "{body}");
    // 不在任何一边的 key 照旧 401。
    let (status, _) = call(&state, "wrong-key", "GET", "/api/v1/documents", None).await;
    assert_eq!(status, StatusCode::UNAUTHORIZED);
}

#[tokio::test]
async fn the_backend_issues_its_own_agent_key_and_follows_rotation() {
    let dirs = TestDirs::create(&format!("rust-api-agent-key-issued-{}", fastrand::u64(..)));
    let state = build_state(Arc::new(dirs.config())).expect("build state");
    let data_root = state.config.data_root.clone();
    let key = retainpdf_core::agent_key::read_agent_key(&data_root).unwrap().expect("启动时生成了 auth/agent-key");

    let (status, body) = call(&state, &key, "GET", "/api/v1/documents", None).await;
    assert_eq!(status, StatusCode::OK, "{body}");
    let (status, body) = call(&state, &key, "GET", "/api/v1/credentials", None).await;
    assert_eq!(status, StatusCode::FORBIDDEN, "后端发的钥匙也只能调标了 agent 的：{body}");
    assert_eq!(body["error"]["details"]["reason"], "agent_key_not_allowed");

    // 再起一次用同一把
    let again = build_state(Arc::new(dirs.config())).expect("build state again");
    assert_eq!(again.issued_agent_key.current().as_deref(), Some(key.as_str()));

    // 换钥匙不用重启：旧的马上 401，新的能用
    let rotated = retainpdf_core::agent_key::rotate_agent_key(&data_root).unwrap();
    let (status, _) = call(&state, &key, "GET", "/api/v1/documents", None).await;
    assert_eq!(status, StatusCode::UNAUTHORIZED);
    let (status, body) = call(&state, &rotated, "GET", "/api/v1/documents", None).await;
    assert_eq!(status, StatusCode::OK, "{body}");

    // 交给阅读页提问 agent 的也是这把（没配 RUST_API_AGENT_KEYS 时）
    let acp = crate::routes::common::build_acp_config(&state);
    assert_eq!(acp.agent_keys, [rotated.clone()].into_iter().collect());
}

#[tokio::test]
async fn multi_user_mode_does_not_issue_an_agent_key() {
    let state = crate::api_tests::accounts::multi_state("no-issued-agent-key");
    assert_eq!(state.issued_agent_key.current(), None);
    assert!(!retainpdf_core::agent_key::agent_key_path(&state.config.data_root).exists());
}

#[tokio::test]
async fn agent_key_revisions_must_be_recorded_as_agent() {
    let state = state_with_agent_key("source");
    let uri = "/api/v1/jobs/job-missing/translations/p001-b001";

    for source in ["user", "refine"] {
        let (status, body) =
            call(&state, AGENT_KEY, "PATCH", uri, Some(json!({"translated_text": "译文", "source": source}))).await;
        assert_eq!(status, StatusCode::FORBIDDEN, "{source}: {body}");
        assert_eq!(body["error"]["details"]["reason"], "agent_source_required", "{source}");
    }
    // source 写 agent 就过了这一关，往下走到「没有这个任务」。
    let (status, body) =
        call(&state, AGENT_KEY, "PATCH", uri, Some(json!({"translated_text": "译文", "source": "agent"}))).await;
    assert_eq!(status, StatusCode::NOT_FOUND, "{body}");
    // 主密钥写什么来源都行（前端编辑框写 user）。
    let (status, body) =
        call(&state, "test-key", "PATCH", uri, Some(json!({"translated_text": "译文", "source": "user"}))).await;
    assert_eq!(status, StatusCode::NOT_FOUND, "{body}");
}

#[tokio::test]
async fn agent_key_translations_go_through_the_page_quota_and_only_the_user_approves() {
    let base = state_with_agent_key("quota");
    // 种子书 12 页、每天 12 页：第一次照跑，第二次就挂起
    let state = crate::AppState {
        agent_limits: crate::app::AgentLimits::Fixed { daily_pages: 12, job_max_pages: 0 },
        ..base
    };
    let document_id = crate::api_tests::library_data::seed_document(&state, b"agent-quota-book");
    let request = json!({
        "workflow": "book",
        "ocr": {"provider": "paddle", "paddle_token": "paddle-test-token", "paddle_api_url": "https://paddle.example.com"},
        "translation": {"api_key": "sk-test", "model": "deepseek-flash", "base_url": "https://api.deepseek.com/v1"}
    });
    let uri = format!("/api/v1/documents/{document_id}/translate");

    let (status, first) = call(&state, AGENT_KEY, "POST", &uri, Some(request.clone())).await;
    assert_eq!(status, StatusCode::OK, "{first}");
    assert!(first["data"].get("hold").is_none(), "{first}");

    let (status, second) = call(&state, AGENT_KEY, "POST", &uri, Some(request.clone())).await;
    assert_eq!(status, StatusCode::OK, "{second}");
    assert_eq!(second["data"]["status"], "queued");
    assert_eq!(second["data"]["hold"]["reason"], "agent_daily_pages", "{second}");
    let held = second["data"]["job_id"].as_str().unwrap().to_string();
    let (_, detail) = call(&state, AGENT_KEY, "GET", &format!("/api/v1/jobs/{held}"), None).await;
    assert_eq!((detail["data"]["hold"]["limit"].as_i64(), detail["data"]["hold"]["used_today"].as_i64()), (Some(12), Some(12)));

    // 用户自己交的不受限、不挂
    let (status, mine) = call(&state, "test-key", "POST", &uri, Some(request)).await;
    assert_eq!(status, StatusCode::OK, "{mine}");
    assert!(mine["data"].get("hold").is_none(), "{mine}");

    // 同意：AI 密钥 403，主密钥放行；再同意 409 job_not_held
    let approve = format!("/api/v1/jobs/{held}/actions/approve");
    let (status, body) = call(&state, AGENT_KEY, "POST", &approve, None).await;
    assert_eq!(status, StatusCode::FORBIDDEN, "{body}");
    let (status, body) = call(&state, "test-key", "POST", &approve, None).await;
    assert_eq!(status, StatusCode::OK, "{body}");
    assert!(body["data"].get("hold").is_none());
    let (status, body) = call(&state, "test-key", "POST", &approve, None).await;
    assert_eq!(status, StatusCode::CONFLICT, "{body}");
    assert_eq!(body["error"]["details"]["reason"], "job_not_held");
}
