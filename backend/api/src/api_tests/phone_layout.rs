//! 端到端：手机版（`render.phone`，2026-12-26）任务这一侧。建任务的接口还没有，直接调任务包的
//! `create_phone_layout_submission`；别的入口都不能带出一个手机版，建好之后也不当译文用、不能再跑一次。

use std::path::Path;
use std::sync::Arc;

use axum::body::Body;
use axum::http::{Request, StatusCode};
use serde_json::{json, Value};
use tower::util::ServiceExt;

use super::jobs_common::read_json;
use super::jobs_retry::common::hold_job_drivers;
use super::merged_reading::{seed_document, seed_range_job, state_with_real_pipeline};
use crate::app::{build_app, build_jobs_facade_from_state};
use crate::error::AppError;
use crate::models::domain::{JobArtifacts, JobStatusKind, WorkflowKind};
use crate::models::request::PhoneInput;
use crate::services::jobs::{relaunch_in_place, JobLaunchDeps, JobRuntimeLauncher, PhoneLayoutConnection, RunFence};
use crate::AppState;

const SECRET: &str = "synthetic-phone-secret";

async fn call(app: &axum::Router, method: &str, uri: &str, body: Value) -> (StatusCode, Value) {
    let request = Request::builder()
        .method(method)
        .uri(uri)
        .header("X-API-Key", "test-key")
        .header("content-type", "application/json")
        .body(if method == "GET" { Body::empty() } else { Body::from(body.to_string()) })
        .unwrap();
    let response = app.clone().oneshot(request).await.unwrap();
    let status = response.status();
    (status, read_json(response).await)
}

async fn get(app: &axum::Router, uri: &str) -> Value {
    let (status, payload) = call(app, "GET", uri, json!({})).await;
    assert_eq!(status, StatusCode::OK, "GET {uri}: {payload}");
    payload["data"].clone()
}

/// 用户自己的一把 key、订阅那一单的一把。
fn write_vault(data_root: &Path) {
    let dir = data_root.join("secrets");
    std::fs::create_dir_all(&dir).unwrap();
    let path = dir.join("credentials.json");
    let vault = json!({"schema": "retainpdf_credential_vault_v1", "credentials": {
        "cred_mine": {"kind": "translation_api_key", "provider": "x", "secret": SECRET},
        "cred_order": {"kind": "translation_api_key", "provider": "x", "secret": "synthetic-order-secret", "managed_by": "subscription_order"},
    }});
    std::fs::write(&path, vault.to_string()).unwrap();
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        std::fs::set_permissions(&dir, std::fs::Permissions::from_mode(0o700)).unwrap();
        std::fs::set_permissions(&path, std::fs::Permissions::from_mode(0o600)).unwrap();
    }
}

/// 一本 2 页的书，`job-book` 用 `cred_mine` 翻好了；driver 不真跑。
fn translated_book(name: &str) -> (AppState, String) {
    let mut state = state_with_real_pipeline(name);
    hold_job_drivers(&mut state);
    write_vault(&state.config.data_root);
    let document_id = seed_document(&state, &["SRC 1", "SRC 2"]);
    seed_range_job(&state, &document_id, "job-book", "2026-11-01T00:00:00", &[1, 2], &["OLD 1", "OLD 2"]);
    change(&state, "job-book", |job| {
        job.request_payload.translation.credential_ref = "cred_mine".into();
        job.request_payload.translation.model = "some-model".into();
        job.request_payload.translation.base_url = "https://api.example.test/v1".into();
    });
    let version = state.db.create_translation_version(&document_id, None, "translate").unwrap();
    state.db.add_job_to_translation_version(&version, "job-book").unwrap();
    state.db.set_document_active_job(&document_id, "job-book", None).unwrap();
    (state, document_id)
}

fn change(state: &AppState, job_id: &str, edit: impl FnOnce(&mut crate::models::domain::JobSnapshot)) {
    let mut job = state.db.get_job(job_id).unwrap();
    edit(&mut job);
    state.db.save_job(&job).unwrap();
}

fn page(number: u32) -> PhoneInput {
    PhoneInput { document_pages: vec![number], job_pages: vec![number] }
}

fn make(state: &AppState, document_id: &str, connection: Option<&PhoneLayoutConnection>) -> Result<String, AppError> {
    build_jobs_facade_from_state(state)
        .create_phone_layout_submission("http://127.0.0.1", "job-book", &page(1), connection, document_id)
        .map(|view| view.job_id)
}

fn reason(result: Result<String, AppError>) -> &'static str {
    match result.unwrap_err() {
        AppError::Reasoned { reason, .. } => reason,
        other => panic!("expected a reason, got {other:?}"),
    }
}

fn job_count(state: &AppState) -> usize {
    state.db.list_jobs(100, 0, None, None).unwrap().len()
}

/// 1 页做成 1 页，页数正好对得上——最容易被当成那一页译文的情形。
fn finish(state: &AppState, job_id: &str) {
    let root = state.config.data_root.join("jobs").join(job_id).join("rendered");
    std::fs::create_dir_all(&root).unwrap();
    super::merged_reading::make_pdf(&root.join("phone-layout.pdf"), &["PHONE"]);
    change(state, job_id, |job| {
        job.status = JobStatusKind::Succeeded;
        job.artifacts = Some(JobArtifacts {
            job_root: Some(format!("jobs/{job_id}")),
            output_pdf: Some(format!("jobs/{job_id}/rendered/phone-layout.pdf")),
            ..JobArtifacts::default()
        });
        job.sync_runtime_state();
    });
}

/// 建出来的任务：归书所有，连接是翻译这几页时的，只有凭据编号；书卡、译文版本、阅读、覆盖都和没有它一样。
#[tokio::test]
async fn a_phone_layout_belongs_to_the_book_and_changes_nothing_else() {
    let (state, document_id) = translated_book("phone-layout");
    let app = build_app(state.clone());
    let uris = ["reading", "translation-coverage", "translation-versions"].map(|name| format!("/api/v1/documents/{document_id}/{name}"));
    let mut before = Vec::new();
    for uri in &uris {
        before.push(get(&app, uri).await);
    }

    let job_id = make(&state, &document_id, None).unwrap();
    let job = state.db.get_job(&job_id).unwrap();
    assert_eq!((&job.workflow, job.source_job_id()), (&WorkflowKind::Render, Some("job-book")));
    assert_eq!(job.phone_options(), Some(&page(1)));
    assert_eq!(job.translation_credential_ref(), Some("cred_mine"));
    assert_eq!(job.translation_model(), "some-model");
    assert_eq!(state.db.document_id_for_job(&job_id).unwrap().as_deref(), Some(document_id.as_str()));
    assert_eq!(state.db.translation_version_of_job(&job_id).unwrap(), None);

    for finished in [false, true] {
        if finished {
            finish(&state, &job_id);
        }
        for (uri, before) in uris.iter().zip(&before) {
            assert_eq!(&get(&app, uri).await, before, "finished={finished} {uri}");
        }
        let book = get(&app, &format!("/api/v1/documents/{document_id}")).await;
        assert_eq!(book["active_job_id"], "job-book", "finished={finished}");
    }
    // 书的任务列表照旧列着它，删任务、看进度都靠这里。
    assert!(get(&app, &format!("/api/v1/documents/{document_id}/jobs")).await.to_string().contains(&job_id));
}

/// 密钥只在凭据库里：库、任务目录、接口返回都没有。
#[tokio::test]
async fn the_key_is_nowhere_but_the_vault() {
    let (state, document_id) = translated_book("phone-layout-key");
    let job_id = make(&state, &document_id, None).unwrap();
    let app = build_app(state.clone());
    for uri in [format!("/api/v1/jobs/{job_id}"), format!("/api/v1/jobs/{job_id}/progress/events")] {
        assert!(!get(&app, &uri).await.to_string().contains(SECRET), "{uri}");
    }
    let mut stack = vec![state.config.data_root.clone()];
    while let Some(dir) = stack.pop() {
        for entry in std::fs::read_dir(dir).unwrap().flatten() {
            let path = entry.path();
            if path.is_dir() {
                stack.push(path);
            } else if !path.ends_with("secrets/credentials.json") {
                let bytes = std::fs::read(&path).unwrap();
                assert!(!bytes.windows(SECRET.len()).any(|part| part == SECRET.as_bytes()), "{}", path.display());
            }
        }
    }
}

/// 订阅额度不能用：这几页是用订阅翻的、点名用订阅那一单的凭证，都回同一个原因，一个任务也不建。
#[tokio::test]
async fn the_subscription_is_refused_without_falling_back_to_another_key() {
    let (state, document_id) = translated_book("phone-layout-subscription");
    let order = PhoneLayoutConnection {
        credential_ref: "cred_order".into(),
        model: "some-model".into(),
        base_url: "https://api.example.test/v1".into(),
        api_protocol: String::new(),
        thinking: String::new(),
    };
    let jobs = job_count(&state);
    assert_eq!(reason(make(&state, &document_id, Some(&order))), "subscription_not_supported");
    change(&state, "job-book", |job| job.request_payload.translation.subscription = true);
    assert_eq!(reason(make(&state, &document_id, None)), "subscription_not_supported");
    assert_eq!(job_count(&state), jobs);
    // 用户另选一把自己的 key 就行。
    assert!(make(&state, &document_id, Some(&PhoneLayoutConnection { credential_ref: "cred_mine".into(), ..order })).is_ok());
}

#[tokio::test]
async fn a_deleted_key_is_refused_without_falling_back_to_another_key() {
    let (state, document_id) = translated_book("phone-layout-no-key");
    let jobs = job_count(&state);
    change(&state, "job-book", |job| job.request_payload.translation.credential_ref = "cred_deleted".into());
    assert_eq!(reason(make(&state, &document_id, None)), "connection_unavailable");
    assert_eq!(job_count(&state), jobs);
}

/// 做完、失败、取消之后，哪一种重来都不行；计划里也写着不行。
#[tokio::test]
async fn no_way_to_run_a_phone_layout_again() {
    let (state, document_id) = translated_book("phone-layout-again");
    let job_id = make(&state, &document_id, None).unwrap();
    let app = build_app(state.clone());
    for status in [JobStatusKind::Succeeded, JobStatusKind::Failed, JobStatusKind::Canceled] {
        finish(&state, &job_id);
        change(&state, &job_id, |job| {
            job.status = status.clone();
            job.started_at = Some("2026-12-26T00:00:00Z".into());
            job.sync_runtime_state();
        });
        let jobs = job_count(&state);
        let mut attempts = vec![(format!("/api/v1/jobs/{job_id}/actions/resume"), json!({}))];
        for stage in ["ocr", "translation", "render", "refine"] {
            for create_new_job in [false, true] {
                attempts.push((
                    format!("/api/v1/jobs/{job_id}/actions/retry-stage"),
                    json!({"stage": stage, "create_new_job": create_new_job}),
                ));
            }
        }
        for (uri, body) in attempts {
            let (code, payload) = call(&app, "POST", &uri, body.clone()).await;
            assert!(code.is_client_error(), "{status:?} {uri} {body}: {code} {payload}");
        }
        assert_eq!(job_count(&state), jobs, "{status:?}：建出了新任务");
        assert_eq!(state.db.get_job(&job_id).unwrap().status, status);
        // 绕过上面的计划、直接原地重排（以后新加的入口忘了先看计划）：落库前也拦。
        let job = state.db.get_job(&job_id).unwrap();
        let read_as = RunFence::of(&job);
        let deps = JobLaunchDeps::new(state.db.as_ref(), &state.config.data_root, &state.config.output_root, JobRuntimeLauncher::new(Arc::new(|_| {})));
        assert!(matches!(relaunch_in_place(&deps, job, &read_as), Err(AppError::Reasoned { .. })));
        assert_eq!(state.db.get_job(&job_id).unwrap().status, status);
        let plan = get(&app, &format!("/api/v1/jobs/{job_id}/actions/resume")).await;
        assert_eq!(plan["can_resume"], false, "{plan}");
    }
}

/// 别的入口带着 `render.phone` 一律 400：`POST /jobs`、书的翻译入口、重试的 overrides。
#[tokio::test]
async fn other_entries_cannot_ask_for_a_phone_layout() {
    let (state, document_id) = translated_book("phone-layout-entries");
    let app = build_app(state.clone());
    let jobs = job_count(&state);
    let phone = json!({"phone": {"document_pages": [1], "job_pages": [1]}});
    let translation = json!({"credential_ref": "cred_mine", "model": "some-model", "base_url": "https://api.example.test/v1"});
    for (uri, body) in [
        ("/api/v1/jobs".to_string(), json!({"workflow": "render", "source": {"artifact_job_id": "job-book"}, "render": phone, "translation": translation})),
        ("/api/v1/jobs".to_string(), json!({"workflow": "book", "source": {"upload_id": "up-1"}, "render": phone, "translation": translation})),
        (format!("/api/v1/documents/{document_id}/translate"), json!({"workflow": "book", "render": phone, "translation": translation})),
        ("/api/v1/jobs/job-book/actions/retry-stage".to_string(), json!({"stage": "render", "overrides": {"render": phone}})),
    ] {
        let (status, payload) = call(&app, "POST", &uri, body.clone()).await;
        assert_eq!(status, StatusCode::BAD_REQUEST, "{uri} {body}: {payload}");
        assert!(payload.to_string().contains("render.phone"), "{uri} {body}: {payload}");
    }
    assert_eq!(job_count(&state), jobs);
}

/// 手机版没有自己的译文，不能再拿它当来源重新排版或做学习版。
#[tokio::test]
async fn a_phone_layout_is_never_a_source() {
    let (state, document_id) = translated_book("phone-layout-source");
    let job_id = make(&state, &document_id, None).unwrap();
    finish(&state, &job_id);
    let app = build_app(state.clone());
    let (status, payload) = call(&app, "POST", "/api/v1/jobs", json!({"workflow": "render", "source": {"artifact_job_id": job_id}})).await;
    assert_eq!(status, StatusCode::BAD_REQUEST, "{payload}");
    let (status, created) = call(&app, "POST", &format!("/api/v1/documents/{document_id}/study-version"), json!({})).await;
    assert_eq!(status, StatusCode::OK, "{created}");
    let study = created["data"]["job_ids"][0].as_str().unwrap();
    assert_eq!(state.db.get_job(study).unwrap().source_job_id(), Some("job-book"));
}

/// 手机版花的 token 算进这本书的用量，但不当「翻一整本要多少钱」的参照。
#[tokio::test]
async fn its_usage_counts_for_the_book_but_not_for_estimates() {
    let (state, document_id) = translated_book("phone-layout-usage");
    let job_id = make(&state, &document_id, None).unwrap();
    finish(&state, &job_id);
    let ledger = crate::services::jobs::job_usage_ledger_path(&state.config.output_root, &job_id);
    std::fs::create_dir_all(ledger.parent().unwrap()).unwrap();
    std::fs::write(
        &ledger,
        r#"{"ts":"2026-12-26T00:00:00Z","stage":"phone_layout","model":"some-model","host":"api.example.test","input":900000,"output":90000,"cache_hit":null}"#,
    )
    .unwrap();
    let app = build_app(state.clone());
    let usage = get(&app, &format!("/api/v1/documents/{document_id}/usage")).await;
    assert_eq!(usage["totals"]["total_tokens"], 990_000, "{usage}");
    let estimate = get(&app, &format!("/api/v1/documents/{document_id}/usage/estimate?model=deepseek-chat&base_url=https%3A%2F%2Fapi.deepseek.com%2Fv1")).await;
    assert_eq!(estimate["basis"], "none", "手机版被当成了翻译的参照：{estimate}");
}

/// 一直回 401 的假模型服务。返回地址和它收到的每个请求的头。
#[cfg(unix)]
fn refusing_model() -> (String, Arc<std::sync::Mutex<Vec<String>>>) {
    use std::io::{Read, Write};
    let listener = std::net::TcpListener::bind("127.0.0.1:0").unwrap();
    let url = format!("http://{}/v1", listener.local_addr().unwrap());
    let seen = Arc::new(std::sync::Mutex::new(Vec::new()));
    let sink = seen.clone();
    std::thread::spawn(move || {
        for stream in listener.incoming() {
            let Ok(mut stream) = stream else { return };
            let mut request = Vec::new();
            let mut buffer = [0_u8; 8192];
            let head_end = loop {
                let read = stream.read(&mut buffer).unwrap_or(0);
                request.extend_from_slice(&buffer[..read]);
                if let Some(end) = request.windows(4).position(|part| part == b"\r\n\r\n") {
                    break end + 4;
                }
                if read == 0 {
                    return;
                }
            };
            let head = String::from_utf8_lossy(&request[..head_end]).to_lowercase();
            let length = head.lines().find_map(|line| line.strip_prefix("content-length:")?.trim().parse::<usize>().ok()).unwrap_or(0);
            while request.len() < head_end + length {
                match stream.read(&mut buffer) {
                    Ok(read) if read > 0 => request.extend_from_slice(&buffer[..read]),
                    _ => break,
                }
            }
            sink.lock().unwrap().push(head);
            let body = r#"{"error":{"message":"invalid api key"}}"#;
            let _ = write!(
                stream,
                "HTTP/1.1 401 Unauthorized\r\ncontent-type: application/json\r\ncontent-length: {}\r\nconnection: close\r\n\r\n{body}",
                body.len()
            );
        }
    });
    (url, seen)
}

/// 流水线外面包一层，给它一个假的 Typst：这条测试走不到编译，跑 Rust 测试的机器上也不一定装了。
#[cfg(unix)]
fn with_stand_in_typst(state: &mut AppState) {
    use std::os::unix::fs::PermissionsExt;
    let write = |name: &str, body: String| {
        let path = state.config.data_root.join(name);
        std::fs::write(&path, format!("#!/bin/sh\n{body}\n")).unwrap();
        std::fs::set_permissions(&path, std::fs::Permissions::from_mode(0o755)).unwrap();
        path.to_string_lossy().into_owned()
    };
    let typst = write("stand-in-typst", "exit 1".to_string());
    let pipeline_command = write("pipeline", format!("TYPST_BIN='{typst}' exec '{}' \"$@\"", state.config.pipeline_command));
    state.config = Arc::new(crate::config::AppConfig { pipeline_command, ..(*state.config).clone() });
}

/// 真起流水线：Rust 写的 spec 它读得懂、密钥它拿得到、失败按手机版说话。模型是本机假的，不花钱。
#[cfg(unix)]
#[tokio::test]
async fn the_real_worker_reads_the_spec_and_its_failure_never_suggests_resuming() {
    let (mut state, document_id) = translated_book("phone-layout-worker");
    state.job_slots = Arc::new(tokio::sync::Semaphore::new(1));
    with_stand_in_typst(&mut state);
    let (base_url, seen) = refusing_model();
    let refusing = PhoneLayoutConnection {
        credential_ref: "cred_mine".into(),
        model: "some-model".into(),
        base_url,
        api_protocol: String::new(),
        thinking: String::new(),
    };
    let job_id = make(&state, &document_id, Some(&refusing)).unwrap();
    let mut job = state.db.get_job(&job_id).unwrap();
    for _ in 0..1200 {
        if !matches!(job.status, JobStatusKind::Queued | JobStatusKind::Running) {
            break;
        }
        tokio::time::sleep(std::time::Duration::from_millis(100)).await;
        job = state.db.get_job(&job_id).unwrap();
    }
    assert_eq!(job.status, JobStatusKind::Failed, "{:?}", job.stage_detail);
    let failure = job.failure.as_ref().unwrap();
    assert_eq!(failure.failure_code.as_deref(), Some("auth_failed"), "{failure:?}\n{:?}", job.log_tail);
    assert_eq!((failure.resume_from.as_deref(), failure.failed_stage.as_deref()), (None, Some("render")));
    assert!(failure.recovery_hint.as_deref().unwrap().contains("从书里做一次手机版"), "{failure:?}");
    let requests = seen.lock().unwrap().clone();
    assert_eq!(requests.len(), 1, "密钥不对只问一次：{requests:?}");
    assert!(requests[0].contains(&format!("authorization: bearer {SECRET}")), "{requests:?}");
    assert!(!serde_json::to_string(&job).unwrap().contains(SECRET));
    let spec = std::fs::read_to_string(state.config.data_root.join("jobs").join(&job_id).join("specs/render.spec.json")).unwrap();
    assert!(!spec.contains(SECRET) && spec.contains("env:RETAIN_TRANSLATION_API_KEY"), "{spec}");
}
