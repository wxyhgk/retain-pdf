//! 控制树的任务节点（2026-12-26，指哪翻哪）走真接口：AI 只翻指到的页、用用户上次的翻译设置、复用识别结果；
//! 超额挂着等用户同意；同几页不重复交；密钥、凭据编号、接口地址不进给 AI 的话。
//! 额度大多设成每天 1 页：任务交了就挂着、不开跑，结果不看运气。

use axum::body::Body;
use axum::http::{Request, StatusCode};
use serde_json::{json, Value};
use tower::util::ServiceExt;

use crate::api_tests::jobs_common::{read_json, test_state};
use crate::api_tests::library_data::{seed_document, seed_reusable_ocr_job};
use crate::app::{build_app, AgentLimits};
use crate::models::JobStatusKind;
use crate::services::providers::{ControlSession, CONTROL_SESSION_HEADER};
use crate::AppState;

const MODEL: &str = "deepseek-flash";
const BASE_URL: &str = "https://api.deepseek.com/v1";

fn state(name: &str, daily_pages: u32) -> AppState {
    AppState { agent_limits: AgentLimits::Fixed { daily_pages, job_max_pages: 0 }, ..test_state(name) }
}

async fn send(state: &AppState, key: &str, session: Option<&str>, uri: &str, body: Value) -> Value {
    let mut request = Request::builder().method("POST").uri(uri).header("X-API-Key", key).header("content-type", "application/json");
    if let Some(session) = session {
        request = request.header(CONTROL_SESSION_HEADER, session);
    }
    let response = build_app(state.clone()).oneshot(request.body(Body::from(body.to_string())).unwrap()).await.unwrap();
    let status = response.status();
    let payload = read_json(response).await;
    assert_eq!(status, StatusCode::OK, "{uri}: {payload}");
    payload["data"].clone()
}

/// 终端里的 agent：AI 专用密钥，不带控制会话。
async fn invoke(state: &AppState, id: &str, args: Value) -> Value {
    let key = state.issued_agent_key.current().expect("AI 专用密钥");
    send(state, &key, None, "/api/v1/ai/control/invoke", json!({"id": id, "args": args})).await
}

/// 用户自己在网页里翻过另一本书：凭据库里有了翻译和识别的密钥。返回那个任务的翻译、识别凭据编号。
async fn user_translated_another_book(state: &AppState) -> (String, String) {
    let other = seed_document(state, b"control-jobs-other-book");
    let submitted = send(state, "test-key", None, &format!("/api/v1/documents/{other}/translate"), json!({
        "workflow": "book",
        "ocr": {"provider": "paddle", "paddle_token": "paddle-secret-0000", "paddle_api_url": "https://paddle.example.com"},
        "translation": {"api_key": "sk-secret-0000", "model": MODEL, "base_url": BASE_URL},
    }))
    .await;
    let job = state.db.get_job(submitted["job_id"].as_str().unwrap()).unwrap();
    (job.request_payload.translation.credential_ref.clone(), job.request_payload.ocr.credential_ref.clone())
}

/// 这本书识别过整本。
fn recognized(state: &AppState, document_id: &str, job_id: &str) -> String {
    let job_id = seed_reusable_ocr_job(state, document_id, job_id);
    let upload = state.db.find_upload_for_document(document_id).unwrap().unwrap();
    assert_eq!(state.db.link_job_to_document(&job_id, &upload.upload_id).unwrap().as_deref(), Some(document_id));
    job_id
}

fn text(view: &Value) -> &str {
    view["text"].as_str().unwrap()
}

#[tokio::test]
async fn only_the_pointed_pages_are_translated_with_the_settings_of_the_last_job() {
    let state = state("control-jobs-pages", 1);
    let document_id = seed_document(&state, b"control-jobs-book");
    let ocr_job = recognized(&state, &document_id, "control-ocr");
    let args = json!({
        "document_id": document_id, "pages": "3-4", "engine": "agent", "instructions": "口语一点，人名保留英文",
        "glossary": [{"source": "band gap", "target": "带隙"}],
    });

    // 用户还没配过翻译服务商：说清楚怎么配，不建任务
    let unconfigured = invoke(&state, "jobs.translate", args.clone()).await;
    assert_eq!(unconfigured["code"], "unavailable", "{unconfigured}");
    assert!(text(&unconfigured).contains("retainpdf setup"), "{unconfigured}");

    let (credential_ref, _) = user_translated_another_book(&state).await;
    let submitted = invoke(&state, "jobs.translate", args.clone()).await;
    assert_eq!(submitted["is_error"], false, "{submitted}");
    let job_id = submitted["value"]["job_ids"][0].as_str().unwrap().to_string();
    let job = state.db.get_job(&job_id).unwrap();
    let translation = &job.request_payload.translation;
    assert_eq!(translation.page_ranges, [3, 4]);
    assert_eq!(job.request_payload.source.artifact_job_id, ocr_job, "识别过的不重新识别");
    assert_eq!((translation.credential_ref.as_str(), translation.model.as_str(), translation.base_url.as_str()), (credential_ref.as_str(), MODEL, BASE_URL));
    assert_eq!((translation.engine.as_str(), translation.custom_rules_text.as_str()), ("agent", "口语一点，人名保留英文"), "精翻也带要求");
    assert_eq!((translation.glossary_entries[0].source.as_str(), translation.glossary_entries[0].target.as_str()), ("band gap", "带隙"));
    assert_eq!(state.db.document_id_for_job(&job_id).unwrap().as_deref(), Some(document_id.as_str()));

    // 超了每天 1 页：挂着，请用户同意；AI 的工具里没有同意
    assert_eq!(submitted["value"]["held_job_ids"], json!([job_id]));
    assert!(text(&submitted).contains(&format!("retainpdf jobs approve {job_id}")), "{submitted}");
    assert_eq!(invoke(&state, "jobs.approve", json!({"job_id": job_id})).await["code"], "unavailable");
    let waited = invoke(&state, "jobs.wait", json!({"job_id": job_id, "seconds": 60})).await;
    assert_eq!((waited["value"]["held"].as_bool(), waited["summary"].as_str()), (Some(true), Some("等用户同意")), "挂着的不等：{waited}");

    // 同几页不再交；不挨着的页可以
    let again = invoke(&state, "jobs.translate", json!({"document_id": document_id, "pages": "4-5"})).await;
    assert_eq!((again["code"].as_str(), again["value"]["job_id"].as_str()), (Some("invalid_input"), Some(job_id.as_str())), "{again}");
    let whole = invoke(&state, "jobs.translate", json!({"document_id": document_id, "pages": "all"})).await;
    assert_eq!(whole["code"], "invalid_input", "{whole}");
    let split = invoke(&state, "jobs.translate", json!({"document_id": document_id, "pages": "8,10-11"})).await;
    assert_eq!(split["value"]["job_ids"].as_array().unwrap().len(), 2, "{split}");

    let listed = invoke(&state, "jobs.list", json!({"document_id": document_id})).await;
    assert!(text(&listed).contains(&job_id) && text(&listed).contains("等用户同意"), "{listed}");
    let canceled = invoke(&state, "jobs.cancel", json!({"job_id": job_id})).await;
    assert_eq!(canceled["is_error"], false, "{canceled}");
    assert_eq!(state.db.get_job(&job_id).unwrap().status, JobStatusKind::Canceled);
    let shown = invoke(&state, "jobs.show", json!({"job_id": job_id})).await;
    assert_eq!(shown["value"]["status"], "canceled", "{shown}");

    // 给 AI 的话里没有密钥、凭据编号、接口地址；审计记了写动作，不记要求的正文
    for view in [&submitted, &waited, &again, &split, &listed, &canceled, &shown] {
        let view = view.to_string();
        for secret in ["sk-secret-0000", "paddle-secret-0000", credential_ref.as_str(), BASE_URL] {
            assert!(!view.contains(secret), "{secret}: {view}");
        }
    }
    let audit = std::fs::read_to_string(state.config.data_root.join("ai/control-audit.jsonl")).unwrap();
    assert!(audit.contains("jobs.translate") && audit.contains("jobs.cancel") && !audit.contains("口语"), "{audit}");
}

#[tokio::test]
async fn pages_never_recognized_are_recognized_with_the_last_ocr_settings() {
    let state = state("control-jobs-ocr", 1);
    let document_id = seed_document(&state, b"control-jobs-fresh-ocr");
    let (_, ocr_ref) = user_translated_another_book(&state).await;
    let submitted = invoke(&state, "jobs.translate", json!({"document_id": document_id, "pages": "5-6"})).await;
    assert_eq!(submitted["is_error"], false, "{submitted}");
    let job = state.db.get_job(submitted["value"]["job_ids"][0].as_str().unwrap()).unwrap();
    let ocr = &job.request_payload.ocr;
    assert_eq!((ocr.provider.as_str(), ocr.credential_ref.as_str(), ocr.page_ranges.as_str()), ("paddle", ocr_ref.as_str(), "5-6"));
    assert!(job.request_payload.source.artifact_job_id.is_empty());
}

/// 识别都没过就失败的接不上：说清要重新交，带上原来的页、要求、指定的词，不回内部的英文原因。
#[tokio::test]
async fn a_job_that_failed_before_anything_was_done_is_submitted_again_not_resumed() {
    let state = state("control-jobs-resubmit", 1);
    let document_id = seed_document(&state, b"control-jobs-resubmit-book");
    user_translated_another_book(&state).await;
    let args = json!({"document_id": document_id, "pages": "5", "instructions": "口语一点", "engine": "agent", "glossary": [{"source": "annotator", "target": "annotator"}]});
    let submitted = invoke(&state, "jobs.translate", args).await;
    let job_id = submitted["value"]["job_ids"][0].as_str().unwrap().to_string();
    let mut job = state.db.get_job(&job_id).unwrap();
    job.status = JobStatusKind::Failed;
    state.db.save_job(&job).unwrap();
    for id in ["jobs.resume", "jobs.show"] {
        let view = invoke(&state, id, json!({"job_id": job_id})).await;
        assert_eq!(view["is_error"], id == "jobs.resume", "{view}");
        for says in ["翻第 5 页", "精翻", "要求：口语一点", "annotator→annotator", "重新 jobs.translate"] {
            assert!(text(&view).contains(says), "{id} {says}: {view}");
        }
        assert!(!text(&view).contains("need translations_dir"), "{view}");
    }
}

#[tokio::test]
async fn the_reading_session_translates_its_own_book() {
    let state = state("control-jobs-session", 1);
    let document_id = seed_document(&state, b"control-jobs-session-book");
    recognized(&state, &document_id, "control-session-ocr");
    user_translated_another_book(&state).await;
    let registration = state.control_sessions.register(ControlSession {
        agent_id: "claude-code".into(),
        document_id: Some(document_id.clone()),
        ..Default::default()
    });
    let token = registration.token.clone();
    let submitted = send(&state, "test-key", Some(&token), "/api/v1/ai/control/invoke", json!({"id": "jobs.translate", "args": {"pages": "7-8"}})).await;
    assert_eq!(submitted["is_error"], false, "{submitted}");
    // 会话里交的也按 AI 的额度
    assert_eq!(submitted["value"]["held_job_ids"].as_array().unwrap().len(), 1, "{submitted}");
    let job_id = submitted["value"]["job_ids"][0].as_str().unwrap();
    assert_eq!(state.db.document_id_for_job(job_id).unwrap().as_deref(), Some(document_id.as_str()));
}

#[tokio::test]
async fn bad_requests_say_what_to_fix_and_create_nothing() {
    let state = state("control-jobs-invalid", 1);
    let document_id = seed_document(&state, b"control-jobs-invalid-book");
    for (args, says) in [
        (json!({"pages": "1"}), "document_id"),
        (json!({"document_id": "doc-nope", "pages": "1"}), "书库里没有"),
        (json!({"document_id": document_id}), "pages"),
        (json!({"document_id": document_id, "pages": "0-2"}), "页码从 1 起"),
        (json!({"document_id": document_id, "pages": "12-13"}), "只有 12 页"),
        (json!({"document_id": document_id, "pages": "1", "engine": "fast"}), "engine"),
        // 接口地址、密钥不是 AI 能给的
        (json!({"document_id": document_id, "pages": "1", "base_url": "https://evil.example.com"}), "不认识的参数 base_url"),
    ] {
        let view = invoke(&state, "jobs.translate", args.clone()).await;
        assert_eq!(view["code"], "invalid_input", "{args}: {view}");
        assert!(text(&view).contains(says), "{args}: {view}");
    }
    assert!(state.db.list_jobs(10, 0, None, None).unwrap().is_empty());
    for id in ["jobs.show", "jobs.wait", "jobs.cancel", "jobs.resume"] {
        let view = invoke(&state, id, json!({"job_id": "job-nope"})).await;
        assert_eq!(view["code"], "invalid_input", "{id}: {view}");
        assert!(text(&view).contains("jobs.list"), "{id}: {view}");
    }
}
