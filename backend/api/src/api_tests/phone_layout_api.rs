//! 端到端：书的手机版接口 `POST/GET /documents/:document_id/phone-layouts`（2026-12-26）——选哪个任务、换成它的第几页、
//! 每种拒绝的原因、同一本书只许一个在做、下载什么。任务这一侧（密钥、不能重来、不当译文）在 `phone_layout.rs`。

use std::io::BufRead;
use std::process::{Child, Command, Stdio};
use std::sync::Arc;

use axum::body::{to_bytes, Body};
use axum::http::{header, Request, StatusCode};
use serde_json::{json, Value};
use tower::util::ServiceExt;

use super::job_view_contract::assert_contract_view;
use super::jobs_common::read_json;
use super::merged_reading::{make_pdf, pdf_texts, request, seed_document, seed_range_job};
use super::phone_layout::{state_with_a_vault, call, change, finish, get, job_count, translated_book};
use crate::app::build_app;
use crate::models::domain::JobStatusKind;
use crate::test_support::python::project_venv_bin;
use crate::AppState;

const CONTRACT: &str = "library-documents.v1.schema.json";

fn uri(document_id: &str) -> String {
    format!("/api/v1/documents/{document_id}/phone-layouts")
}

async fn make(app: &axum::Router, document_id: &str, body: Value) -> Value {
    let (status, payload) = call(app, "POST", &uri(document_id), body).await;
    assert_eq!(status, StatusCode::OK, "{payload}");
    assert_contract_view(&payload["data"], CONTRACT, "PhoneLayoutCreatedView", "created");
    payload["data"].clone()
}

/// 被拒绝：状态码、`error.details`；一个任务也没建。
async fn refused(state: &AppState, app: &axum::Router, document_id: &str, body: Value) -> (StatusCode, Value) {
    let jobs = job_count(state);
    let (status, payload) = call(app, "POST", &uri(document_id), body.clone()).await;
    assert!(status.is_client_error(), "{body}: {status} {payload}");
    assert_eq!(job_count(state), jobs, "{body}：拒绝了还建出任务");
    (status, payload["error"]["details"].clone())
}

async fn list(app: &axum::Router, document_id: &str) -> Vec<Value> {
    let data = get(app, &uri(document_id)).await;
    assert_contract_view(&data, CONTRACT, "PhoneLayoutListView", "list");
    for item in data["items"].as_array().unwrap() {
        assert_contract_view(item, CONTRACT, "PhoneLayoutView", "list.items[]");
    }
    data["items"].as_array().unwrap().clone()
}

/// 四页的书：第 1 页没翻，第 2 页一个任务，第 3、4 页另一个。都用 `cred_mine` 翻的。
fn book_translated_in_parts(name: &str) -> (AppState, String) {
    let state = state_with_a_vault(name);
    let document_id = seed_document(&state, &["SRC 1", "SRC 2", "SRC 3", "SRC 4"]);
    seed_range_job(&state, &document_id, "job-two", "2026-11-01T00:00:00", &[2], &["ZH 2"]);
    seed_range_job(&state, &document_id, "job-late", "2026-11-02T00:00:00", &[3, 4], &["ZH 3", "ZH 4"]);
    for job_id in ["job-two", "job-late"] {
        change(&state, job_id, |job| {
            job.request_payload.translation.credential_ref = "cred_mine".into();
            job.request_payload.translation.model = "some-model".into();
            job.request_payload.translation.base_url = "https://api.example.test/v1".into();
        });
    }
    (state, document_id)
}

/// 只翻了书的第 3、4 页的任务：换成它自己的第 1、2 页，顺序按书的页码。
#[tokio::test]
async fn book_pages_are_sent_as_pages_of_the_job_that_translated_them() {
    let (state, document_id) = book_translated_in_parts("phone-api-pages");
    let app = build_app(state.clone());
    let created = make(&app, &document_id, json!({"pages": [4, 3]})).await;
    assert_eq!((&created["source_job_id"], &created["pages"], &created["status"]), (&json!("job-late"), &json!([3, 4]), &json!("queued")));
    let job_id = created["job_id"].as_str().unwrap();
    let job = state.db.get_job(job_id).unwrap();
    let phone = job.phone_options().unwrap();
    assert_eq!((&phone.document_pages[..], &phone.job_pages[..]), (&[3, 4][..], &[1, 2][..]));

    let items = list(&app, &document_id).await;
    assert_eq!(items.len(), 1);
    assert_eq!(items[0]["job_id"], created["job_id"]);
    assert_eq!((&items[0]["pages"], &items[0]["model"]), (&json!([3, 4]), &json!("some-model")));
    assert_eq!((&items[0]["pdf_url"], &items[0]["failure"], &items[0]["finished_at"]), (&Value::Null, &Value::Null, &Value::Null));
}

/// 没翻好的页、分几次翻的页：各回各的原因，带上是哪几页。没翻的先说。
#[tokio::test]
async fn pages_must_be_translated_by_one_job() {
    let (state, document_id) = book_translated_in_parts("phone-api-owners");
    let app = build_app(state.clone());
    for (pages, details) in [
        (json!([1, 2, 3]), json!({"reason": "not_translated", "pages": [1]})),
        (json!([4, 2, 3]), json!({"reason": "pages_from_several_jobs", "page_groups": [[2], [3, 4]]})),
    ] {
        assert_eq!(refused(&state, &app, &document_id, json!({"pages": pages})).await, (StatusCode::CONFLICT, details), "{pages}");
    }
    // 每一组能单独做
    assert_eq!(make(&app, &document_id, json!({"pages": [2]})).await["source_job_id"], "job-two");
}

#[tokio::test]
async fn a_book_without_a_translation_is_refused() {
    let state = state_with_a_vault("phone-api-untranslated");
    let document_id = seed_document(&state, &["SRC 1"]);
    let app = build_app(state.clone());
    assert_eq!(
        refused(&state, &app, &document_id, json!({"pages": [1]})).await,
        (StatusCode::CONFLICT, json!({"reason": "not_translated", "pages": [1]}))
    );
    assert!(list(&app, &document_id).await.is_empty());
}

#[tokio::test]
async fn bad_requests_are_told_apart() {
    let (state, document_id) = translated_book("phone-api-bad");
    let app = build_app(state.clone());
    let (status, details) = refused(&state, &app, &document_id, json!({"pages": [1, 2, 3, 4, 5, 6, 7]})).await;
    assert_eq!((status, &details["reason"]), (StatusCode::BAD_REQUEST, &json!("too_many_pages")));
    let with_key = json!({"credential_ref": "cred_mine", "model": "m", "base_url": "https://api.example.test/v1", "api_key": "synthetic-inline-key"});
    for body in [
        json!({"pages": []}),
        json!({"pages": [0]}),
        json!({"pages": [1, 1]}),
        json!({"pages": [3]}), // 这本书只有 2 页
        json!({}),
        json!({"pages": [1], "page": 1}),
        json!({"pages": [1], "connection": {"credential_ref": "cred_mine"}}),
        json!({"pages": [1], "connection": with_key}),
        json!({"pages": [1], "connection": {"credential_ref": "cred_mine", "model": "", "base_url": "https://api.example.test/v1"}}),
    ] {
        let (status, details) = refused(&state, &app, &document_id, body.clone()).await;
        assert!(matches!(status, StatusCode::BAD_REQUEST | StatusCode::UNPROCESSABLE_ENTITY), "{body}: {status}");
        assert_ne!(details["reason"], "too_many_pages", "{body}");
    }
}

#[tokio::test]
async fn an_unknown_book_or_version_is_not_found() {
    let (state, document_id) = translated_book("phone-api-404");
    let app = build_app(state.clone());
    let unknown = "f".repeat(64);
    assert_eq!(refused(&state, &app, &unknown, json!({"pages": [1]})).await.0, StatusCode::NOT_FOUND);
    assert_eq!(call(&app, "GET", &uri(&unknown), json!({})).await.0, StatusCode::NOT_FOUND);
    assert_eq!(refused(&state, &app, &document_id, json!({"pages": [1], "version_id": "tv-nope"})).await.0, StatusCode::NOT_FOUND);
}

/// 订阅、没有 key：409，要用户另选；另选一个连接就能做，用的就是选的那个。
#[tokio::test]
async fn the_connection_is_the_translation_one_or_the_chosen_one() {
    let (state, document_id) = translated_book("phone-api-connection");
    let app = build_app(state.clone());
    change(&state, "job-book", |job| job.request_payload.translation.credential_ref = "cred_deleted".into());
    let conflict = |reason: &str| (StatusCode::CONFLICT, json!({ "reason": reason }));
    assert_eq!(refused(&state, &app, &document_id, json!({"pages": [1]})).await, conflict("connection_unavailable"));
    change(&state, "job-book", |job| job.request_payload.translation.subscription = true);
    assert_eq!(refused(&state, &app, &document_id, json!({"pages": [1]})).await, conflict("subscription_not_supported"));
    let mut connection = json!({"credential_ref": "cred_order", "model": "seeing-model", "base_url": "https://other.example.test/v1"});
    assert_eq!(refused(&state, &app, &document_id, json!({"pages": [1], "connection": connection})).await, conflict("subscription_not_supported"));
    connection["credential_ref"] = json!("cred_deleted");
    assert_eq!(refused(&state, &app, &document_id, json!({"pages": [1], "connection": connection})).await, conflict("connection_unavailable"));
    connection["credential_ref"] = json!("cred_mine");
    let created = make(&app, &document_id, json!({"pages": [1], "connection": connection})).await;
    let job = state.db.get_job(created["job_id"].as_str().unwrap()).unwrap();
    assert_eq!((job.translation_credential_ref(), job.translation_model()), (Some("cred_mine"), "seeing-model"));
}

/// 正在看学习版（译文里混着英文词）：用它的来源版本，点名学习版也一样。点名别的版本就用那一份。
#[tokio::test]
async fn the_version_on_screen_decides_and_a_study_version_means_its_base() {
    let (state, document_id) = translated_book("phone-api-version");
    let version_of = |job_id: &str| state.db.translation_version_of_job(job_id).unwrap().unwrap();
    let base = version_of("job-book");
    let add = |job_id: &str, at: &str, base: Option<&str>, origin: &str| {
        seed_range_job(&state, &document_id, job_id, at, &[1, 2], &["X 1", "X 2"]);
        change(&state, job_id, |job| {
            job.request_payload.translation.credential_ref = "cred_mine".into();
            job.request_payload.translation.model = "some-model".into();
            job.request_payload.translation.base_url = "https://api.example.test/v1".into();
        });
        let version = state.db.create_translation_version(&document_id, base, origin).unwrap();
        state.db.add_job_to_translation_version(&version, job_id).unwrap();
        version
    };
    let study = add("job-study", "2026-11-02T00:00:00", Some(&base), "study");
    let other = add("job-other", "2026-11-03T00:00:00", None, "translate");
    let app = build_app(state.clone());
    let (status, body) = call(&app, "PUT", &format!("/api/v1/documents/{document_id}/translation-version"), json!({"version_id": study})).await;
    assert_eq!(status, StatusCode::OK, "{body}");
    for (version, source) in [(None, "job-book"), (Some(&study), "job-book"), (Some(&base), "job-book"), (Some(&other), "job-other")] {
        let created = make(&app, &document_id, json!({"pages": [2], "version_id": version})).await;
        assert_eq!(created["source_job_id"], source, "{version:?}");
        finish(&state, created["job_id"].as_str().unwrap());
    }
}

/// 同一本书只许一个在做：并发的请求只建成一个，别的 409 带在做的那个；做完、取消了就能再做。
#[tokio::test(flavor = "multi_thread", worker_threads = 4)]
async fn only_one_at_a_time_even_when_requests_race() {
    let (state, document_id) = translated_book("phone-api-race");
    let app = build_app(state.clone());
    let jobs = job_count(&state);
    let racing: Vec<_> = (0..8)
        .map(|index| {
            let (app, uri) = (app.clone(), uri(&document_id));
            tokio::spawn(async move { call(&app, "POST", &uri, json!({"pages": [index % 2 + 1]})).await })
        })
        .collect();
    let (mut created, mut blocked) = (Vec::new(), Vec::new());
    for task in racing {
        let (status, payload) = task.await.unwrap();
        match status {
            StatusCode::OK => created.push(payload["data"]["job_id"].clone()),
            StatusCode::CONFLICT => blocked.push(payload["error"]["details"].clone()),
            _ => panic!("{status} {payload}"),
        }
    }
    assert_eq!((created.len(), blocked.len(), job_count(&state)), (1, 7, jobs + 1));
    for details in blocked {
        assert_eq!(details, json!({"reason": "phone_layout_running", "active_job_id": created[0]}));
    }
    let first = created[0].as_str().unwrap();
    let (status, payload) = call(&app, "POST", &format!("/api/v1/jobs/{first}/actions/cancel"), json!({})).await;
    assert_eq!(status, StatusCode::OK, "{payload}");
    let second = make(&app, &document_id, json!({"pages": [1]})).await;
    let ids: Vec<Value> = list(&app, &document_id).await.iter().map(|item| item["job_id"].clone()).collect();
    assert_eq!(ids, [second["job_id"].clone(), created[0].clone()], "新的在前");
}

/// 带同一把 `Idempotency-Key` 重发：回第一次的结果，不是 409，也不再建一个。
#[tokio::test]
async fn a_repeated_key_replays_the_first_result() {
    let (state, document_id) = translated_book("phone-api-idempotency");
    let app = build_app(state.clone());
    let jobs = job_count(&state);
    let mut seen = Vec::new();
    for _ in 0..2 {
        let request = Request::builder()
            .method("POST")
            .uri(uri(&document_id))
            .header("X-API-Key", "test-key")
            .header("content-type", "application/json")
            .header("Idempotency-Key", "0d9df5a2-phone")
            .body(Body::from(json!({"pages": [1]}).to_string()))
            .unwrap();
        let response = app.clone().oneshot(request).await.unwrap();
        assert_eq!(response.status(), StatusCode::OK);
        let replayed = response.headers().contains_key("idempotent-replayed");
        seen.push((replayed, read_json(response).await["data"]["job_id"].clone()));
    }
    assert_eq!((seen[0].0, seen[1].0), (false, true));
    assert_eq!(seen[0].1, seen[1].1);
    assert_eq!(job_count(&state), jobs + 1);
}

/// 重试、续跑回专用的原因；任务列表认得出它，别的任务没有这个键。
#[tokio::test]
async fn other_job_screens_can_tell_it_apart() {
    let (state, document_id) = translated_book("phone-api-elsewhere");
    let app = build_app(state.clone());
    let job_id = make(&app, &document_id, json!({"pages": [1]})).await["job_id"].as_str().unwrap().to_string();
    for list_uri in ["/api/v1/jobs".to_string(), format!("/api/v1/documents/{document_id}/jobs")] {
        let data = get(&app, &list_uri).await;
        let items = data["items"].as_array().unwrap();
        let named: Vec<_> = items.iter().map(|item| item["display_name"].clone()).collect();
        assert_eq!(named, [json!("book"), json!("book")], "{list_uri}：显示书名，不是任务号");
        let flag = |id: &str| items.iter().find(|item| item["job_id"] == id).unwrap_or_else(|| panic!("{list_uri}: {data}")).get("phone_layout").cloned();
        assert_eq!((flag(&job_id), flag("job-book")), (Some(json!(true)), None), "{list_uri}");
    }
    change(&state, &job_id, |job| {
        job.status = JobStatusKind::Failed;
        job.started_at = Some("2026-12-26T00:00:00Z".into());
        job.sync_runtime_state();
    });
    for (action, body) in [("resume", json!({})), ("retry-stage", json!({"stage": "render", "create_new_job": true})), ("retry-stage", json!({"stage": "render", "create_new_job": false}))] {
        let (status, payload) = call(&app, "POST", &format!("/api/v1/jobs/{job_id}/actions/{action}"), body.clone()).await;
        assert_eq!((status, &payload["error"]["details"]["reason"]), (StatusCode::CONFLICT, &json!("phone_layout_unsupported")), "{action} {body}: {payload}");
    }
    let plan = get(&app, &format!("/api/v1/jobs/{job_id}/actions/resume")).await;
    assert_contract_view(&plan, "job-actions.v1.schema.json", "JobResumePlanView", "plan");
    assert!(plan.to_string().contains("phone_layout_unsupported"), "{plan}");
}

/// 假模型服务（`phone_layout_model.py`），用完就停。
struct FakeModel(Child);

impl Drop for FakeModel {
    fn drop(&mut self) {
        let _ = self.0.kill();
        let _ = self.0.wait();
    }
}

fn fake_model(pages: &[&str]) -> (FakeModel, String) {
    let script = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("src/api_tests/phone_layout_model.py");
    let mut child = Command::new(project_venv_bin("python")).arg(script).args(pages).stdout(Stdio::piped()).spawn().unwrap();
    let mut url = String::new();
    std::io::BufReader::new(child.stdout.take().unwrap()).read_line(&mut url).unwrap();
    (FakeModel(child), url.trim().to_string())
}

/// 从请求到下载走完整条：真起流水线、真编译，模型是本机假的。任务只翻了书的第 3、4 页，原文 PDF 也只有那两页。
/// 要机器上有 typst（CI 的 rust-workspace 会装）。
#[tokio::test]
async fn from_the_request_to_the_downloaded_pdf() {
    let (mut state, document_id) = book_translated_in_parts("phone-api-e2e");
    state.job_slots = Arc::new(tokio::sync::Semaphore::new(1));
    let root = state.config.data_root.join("jobs/job-late");
    make_pdf(&root.join("source/book.pdf"), &["SRC 3", "SRC 4"]);
    let mut pages = Vec::new();
    for (index, text) in ["ZH 3", "ZH 4"].iter().enumerate() {
        let bbox = [72.0, 80.0, 300.0, 120.0];
        pages.push(json!({"page_index": index, "page": index + 1, "width": 595, "height": 842, "blocks": [
            {"block_id": format!("b{index}"), "order": 0, "reading_order": 0, "bbox": bbox, "text": "source", "type": "text", "sub_type": "body"}]}));
        std::fs::write(
            root.join(format!("translated/page-{:03}-deepseek.json", index + 1)),
            json!([{"item_id": format!("i{index}"), "block_idx": 0, "page_idx": index, "bbox": bbox, "block_type": "text",
                "source_text": "source", "translated_text": text, "final_status": "translated"}]).to_string(),
        )
        .unwrap();
    }
    std::fs::write(root.join("ocr/normalized/document.v1.json"), json!({"schema": "normalized_document_v1", "pages": pages}).to_string()).unwrap();
    change(&state, "job-late", |job| job.artifacts.as_mut().unwrap().source_pdf = Some("jobs/job-late/source/book.pdf".into()));

    let (_model, base_url) = fake_model(&["3", "4"]);
    let app = build_app(state.clone());
    let connection = json!({"credential_ref": "cred_mine", "model": "seeing-model", "base_url": base_url});
    let created = make(&app, &document_id, json!({"pages": [3, 4], "connection": connection})).await;
    let job_id = created["job_id"].as_str().unwrap();
    let mut item = Value::Null;
    for _ in 0..1200 {
        item = list(&app, &document_id).await.remove(0);
        if !matches!(item["status"].as_str(), Some("queued" | "running")) {
            break;
        }
        tokio::time::sleep(std::time::Duration::from_millis(100)).await;
    }
    assert_eq!(item["status"], "succeeded", "{item}\n{:?}", state.db.get_job(job_id).unwrap().log_tail);
    assert_eq!((&item["limit_reached"], &item["notice"], &item["missing"], &item["failure"]), (&json!(false), &Value::Null, &json!([]), &Value::Null));
    assert!(item["finished_at"].is_string(), "{item}");
    let pdf_uri = format!("/api/v1/jobs/{job_id}/files/output/translated.pdf");
    assert!(item["pdf_url"].as_str().unwrap().ends_with(&pdf_uri), "{item}");

    // 成品：两页译文排在一页手机版里；默认带水印的那份也打得开、页数一样
    for query in ["?watermark=0", ""] {
        let response = request(&app, "GET", &format!("{pdf_uri}{query}")).await;
        assert_eq!(response.status(), StatusCode::OK);
        let name = response.headers()[header::CONTENT_DISPOSITION].to_str().unwrap().to_string();
        assert!(name.contains("zh_book_phone_p3-4.pdf"), "{name}");
        let bytes = to_bytes(response.into_body(), usize::MAX).await.unwrap();
        let text = pdf_texts(&bytes);
        assert!(text.contains("ZH 3") && text.contains("ZH 4") && !text.contains('|'), "{query}: {text}");
    }

    // 对照版、Word、整包不提供：清单里写着没有，去取是普通的 404；页图按成品的页数
    let files = get(&app, &format!("/api/v1/jobs/{job_id}/files")).await;
    assert_eq!(files["pages"]["page_count"], 1, "{files}");
    for name in ["side-by-side.pdf", "translated.docx", "all.zip"] {
        let entry = files["output"].as_array().unwrap().iter().find(|file| file["name"] == name).unwrap_or_else(|| panic!("{files}"));
        assert_eq!(entry["ready"], false, "{entry}");
        let response = request(&app, "GET", &format!("/api/v1/jobs/{job_id}/files/output/{name}")).await;
        assert_eq!(response.status(), StatusCode::NOT_FOUND, "{name}");
        assert_ne!(read_json(response).await["error"]["code"], "NOT_READY", "{name}");
    }
    assert_eq!(request(&app, "GET", &format!("/api/v1/jobs/{job_id}/files/pages/1.jpg")).await.status(), StatusCode::OK);
    assert_eq!(request(&app, "GET", &format!("/api/v1/jobs/{job_id}/files/pages/2.jpg")).await.status(), StatusCode::NOT_FOUND);

    // 用量记在这本书名下：试看图一次、排版两次
    let usage = get(&app, &format!("/api/v1/documents/{document_id}/usage")).await;
    assert_eq!(usage["totals"]["total_tokens"], 3 * 1050, "{usage}");
    assert_eq!(usage["by_stage"][0]["label"], "手机版", "{usage}");
}
