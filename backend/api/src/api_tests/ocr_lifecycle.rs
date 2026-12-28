use std::fs;
use std::io::Write;
use std::path::Path;
use std::time::Duration;

use axum::body::{to_bytes, Body};
use axum::http::{header, Request, StatusCode};
use retainpdf_proc::test_fixtures::{is_test_program, program_stdout, test_program};
use serde_json::{json, Value};
use tower::util::ServiceExt;

use super::jobs_common::{minimal_pdf_bytes, read_json, test_state};
use crate::app::build_app;
use crate::models::domain::{CreateJobInput, JobSnapshot, JobStatusKind, WorkflowKind};

const SPEC: &str = "RETAIN_TEST_OCR_SPEC";

/// 平时什么都不做；[`fake_worker`] 起这个测试程序时当 OCR 阶段：照说明把几样产物写好、报出来。
#[test]
fn ocr_program() {
    if !is_test_program("ocr_program") {
        return;
    }
    let spec: Value = serde_json::from_slice(&fs::read(std::env::var(SPEC).unwrap()).unwrap()).unwrap();
    let job_root = Path::new(spec["job"]["job_root"].as_str().unwrap());
    let write = |name: &str, bytes: &[u8]| {
        let path = job_root.join(name);
        fs::create_dir_all(path.parent().unwrap()).unwrap();
        fs::write(&path, bytes).unwrap();
        path.display().to_string()
    };
    let source_pdf = write("source/input.pdf", &fs::read(spec["source"]["file_path"].as_str().unwrap()).unwrap());
    let bbox = [24.0, 36.0, 280.0, 72.0];
    let block = json!({
        "block_id": "p001-b0000", "bbox": bbox, "geometry": {"bbox": bbox}, "reading_order": 0,
        "content": {"kind": "text", "text": "OCR lifecycle source text"}, "text": "OCR lifecycle source text", "type": "text",
    });
    let document = json!({
        "schema": "normalized_document_v1", "schema_version": "1.1", "page_count": 1, "assets": {},
        "pages": [{"page_index": 0, "width": 595.0, "height": 842.0, "unit": "pt", "blocks": [block]}],
    });
    let normalized = write("ocr/normalized/document.v1.json", document.to_string().as_bytes());
    let report = write("ocr/normalized/document.v1.report.json", br#"{"validation": {"valid": true}}"#);
    write("md/full.md", b"# OCR lifecycle\n\nOCR lifecycle source text\n");
    writeln!(
        program_stdout(),
        "job root: {}\nsource pdf: {source_pdf}\nnormalized document json: {normalized}\n\
         normalization report json: {report}\nschema version: 1.1",
        job_root.display()
    )
    .unwrap();
    std::process::exit(0);
}

/// 阶段由后端程序带子命令起自己来跑，这里换成 [`ocr_program`]。
fn fake_worker() -> String {
    let (_, args) = test_program(module_path!(), "ocr_program");
    format!(
        "#!/bin/sh\nwhile [ \"$1\" != --spec ]; do shift; done\nexport {SPEC}=\"$2\"\nset -- '{}'\n{}\n",
        args[2],
        args[1].replace("$0", "$1")
    )
}

fn multipart_upload_request(boundary: &str, pdf_bytes: &[u8]) -> Vec<u8> {
    let mut body = Vec::new();
    body.extend_from_slice(
        format!(
            "--{boundary}\r\nContent-Disposition: form-data; name=\"file\"; filename=\"ocr-only.pdf\"\r\nContent-Type: application/pdf\r\n\r\n"
        )
        .as_bytes(),
    );
    body.extend_from_slice(pdf_bytes);
    body.extend_from_slice(format!("\r\n--{boundary}--\r\n").as_bytes());
    body
}

async fn wait_for_terminal_job(state: &crate::AppState, job_id: &str) -> JobSnapshot {
    tokio::time::timeout(Duration::from_secs(10), async {
        loop {
            let job = state.db.get_job(job_id).expect("load OCR job");
            if matches!(
                job.status,
                JobStatusKind::Succeeded | JobStatusKind::Failed | JobStatusKind::Canceled
            ) {
                return job;
            }
            tokio::time::sleep(Duration::from_millis(25)).await;
        }
    })
    .await
    .expect("OCR job should reach a terminal state")
}

#[tokio::test]
async fn ocr_only_submission_reaches_reader_and_document_outputs() {
    let mut state = test_state("ocr-only-lifecycle");
    let bin_dir = state.config.data_root.join("bin");
    fs::create_dir_all(&bin_dir).expect("create bin dir");
    let worker = bin_dir.join("worker");
    fs::write(&worker, fake_worker()).expect("write fake worker");
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        fs::set_permissions(&worker, fs::Permissions::from_mode(0o700))
            .expect("make stub executable");
    }
    let mut config = (*state.config).clone();
    config.worker_command = worker.to_string_lossy().to_string();
    state.config = std::sync::Arc::new(config);
    let app = build_app(state.clone());
    let boundary = "retainpdf-ocr-lifecycle-boundary";

    // 只做 OCR 的任务：先 POST /uploads 上传 PDF，再 POST /jobs 用 JSON 建任务。
    let upload_response = app
        .clone()
        .oneshot(
            Request::builder()
                .method("POST")
                .uri("/api/v1/uploads")
                .header("X-API-Key", "test-key")
                .header(
                    header::CONTENT_TYPE,
                    format!("multipart/form-data; boundary={boundary}"),
                )
                .body(Body::from(multipart_upload_request(
                    boundary,
                    &minimal_pdf_bytes(595, 842),
                )))
                .expect("upload request"),
        )
        .await
        .expect("upload response");
    assert_eq!(upload_response.status(), StatusCode::OK);
    let upload_payload = read_json(upload_response).await;
    let upload_id = upload_payload["data"]["upload_id"]
        .as_str()
        .expect("upload id")
        .to_string();

    let create_response = app
        .clone()
        .oneshot(
            Request::builder()
                .method("POST")
                .uri("/api/v1/jobs")
                .header("X-API-Key", "test-key")
                .header(header::CONTENT_TYPE, "application/json")
                .body(Body::from(
                    serde_json::json!({
                        "workflow": "ocr",
                        "source": { "upload_id": upload_id },
                        // 本地 OCR 的命令只能服务器定（2026-10-22），请求带 options.command 会 400；
                        // 这里的假 worker 本来也不跑命令。
                        "ocr": { "provider": "local" },
                        "runtime": { "timeout_seconds": 10 }
                    })
                    .to_string(),
                ))
                .expect("OCR create request"),
        )
        .await
        .expect("OCR create response");

    assert_eq!(create_response.status(), StatusCode::OK);
    let create_payload = read_json(create_response).await;
    assert_eq!(create_payload["data"]["status"], "queued");
    assert_eq!(create_payload["data"]["workflow"], "ocr");
    let job_id = create_payload["data"]["job_id"]
        .as_str()
        .expect("created job id")
        .to_string();

    let job = wait_for_terminal_job(&state, &job_id).await;
    assert_eq!(job.workflow, WorkflowKind::Ocr);
    assert_eq!(
        job.status,
        JobStatusKind::Succeeded,
        "OCR worker failed: error={:?} logs={:?}",
        job.error,
        job.log_tail
    );
    let document = state
        .db
        .get_document_by_job_id(&job_id)
        .expect("lookup OCR document")
        .expect("OCR job should be linked to its upload document");
    assert_eq!(document.active_job_id.as_deref(), Some(job_id.as_str()));
    assert_eq!(
        state
            .db
            .job_ids_for_document(&document.document_id)
            .expect("document jobs"),
        vec![job_id.clone()]
    );

    let document_response = app
        .clone()
        .oneshot(
            Request::builder()
                .uri(format!("/api/v1/documents?job_id={job_id}"))
                .header("X-API-Key", "test-key")
                .body(Body::empty())
                .expect("document request"),
        )
        .await
        .expect("document response");
    assert_eq!(document_response.status(), StatusCode::OK);
    let document_payload = read_json(document_response).await;
    assert_eq!(
        document_payload["data"]["documents"][0]["document_id"],
        document.document_id
    );
    assert_eq!(
        document_payload["data"]["documents"][0]["active_job_id"],
        job_id
    );

    let normalized_response = app
        .clone()
        .oneshot(
            Request::builder()
                .uri(format!("/api/v1/jobs/{job_id}/files/internal/normalized-document.json"))
                .header("X-API-Key", "test-key")
                .body(Body::empty())
                .expect("normalized document request"),
        )
        .await
        .expect("normalized document response");
    assert_eq!(normalized_response.status(), StatusCode::OK);
    let normalized: Value = serde_json::from_slice(
        &to_bytes(normalized_response.into_body(), usize::MAX)
            .await
            .expect("normalized body"),
    )
    .expect("normalized JSON");
    assert_eq!(
        normalized["pages"][0]["blocks"][0]["block_id"],
        "p001-b0000"
    );

    let regions_response = app
        .clone()
        .oneshot(
            Request::builder()
                .uri(format!("/api/v1/jobs/{job_id}/reader/regions"))
                .header("X-API-Key", "test-key")
                .body(Body::empty())
                .expect("Reader regions request"),
        )
        .await
        .expect("Reader regions response");
    assert_eq!(regions_response.status(), StatusCode::OK);
    let regions_payload = read_json(regions_response).await;
    assert_eq!(regions_payload["data"]["items"][0]["item_id"], "p001-b0000");
    assert_eq!(regions_payload["data"]["items"][0]["status"], "source_only");
    assert_eq!(
        regions_payload["data"]["items"][0]["source"]["text"],
        "OCR lifecycle source text"
    );

    let markdown_response = app
        .oneshot(
            Request::builder()
                .uri(format!("/api/v1/jobs/{job_id}/files/output/ocr.md"))
                .header("X-API-Key", "test-key")
                .body(Body::empty())
                .expect("markdown request"),
        )
        .await
        .expect("markdown response");
    assert_eq!(markdown_response.status(), StatusCode::OK);
    let markdown = to_bytes(markdown_response.into_body(), usize::MAX)
        .await
        .expect("markdown body");
    assert_eq!(
        std::str::from_utf8(&markdown).expect("markdown UTF-8"),
        "# OCR lifecycle\n\nOCR lifecycle source text\n"
    );
}

/// 取消 normalizing 阶段的 OCR 任务必须真的杀掉 worker 进程。
///
/// 曾经这里有一条豁免：`ocr_only && stage == "normalizing"` 时跳过
/// `terminate_runtime_process`，让 normalize 子进程"跑完再取消"。它保护的是
/// 一个不存在的风险——normalizing 期间唯一的磁盘写入走
/// `normalize_pipeline.py` 的 `save_json_atomic()`（同目录临时文件 +
/// `os.replace`），被杀最坏只留一个孤立 .tmp；而代价是用户点了取消，进程却
/// 继续跑到自然结束。
///
/// 这个用例起一个真实的、自成进程组的子进程（与生产 worker 的
/// `configure_child_process` 同一套），把它的 pid 挂到一个 stage=normalizing
/// 的 OCR 任务上，然后走真实 HTTP 取消路径，断言进程确实退出了。恢复那条
/// 豁免会让 `child.wait()` 等到超时。
#[tokio::test]
async fn canceling_a_normalizing_ocr_job_kills_the_worker_process() {
    let state = test_state("ocr-cancel-normalizing");
    let job_id = "job-cancel-normalizing";

    let mut command = tokio::process::Command::new("sleep");
    command.arg("300");
    retainpdf_proc::configure_child_process(&mut command);
    let mut child = command.spawn().expect("spawn stand-in worker");
    let pid = child.id().expect("worker pid");

    let mut job = JobSnapshot::new(
        job_id.to_string(),
        CreateJobInput::default(),
        vec!["sleep".to_string(), "300".to_string()],
    );
    job.workflow = WorkflowKind::Ocr;
    job.status = JobStatusKind::Running;
    job.stage = Some("normalizing".to_string());
    job.stage_detail = Some("正在归一化".to_string());
    job.started_at = Some(job.updated_at.clone());
    job.pid = Some(pid);
    job.sync_runtime_state();
    state.db.save_job(&job).expect("save normalizing ocr job");

    // 前置条件：进程此刻确实活着，否则后面的"它死了"断言毫无意义。
    assert!(
        child.try_wait().expect("poll worker").is_none(),
        "前置条件：取消之前 worker 必须还在跑"
    );

    let app = build_app(state.clone());
    let response = app
        .oneshot(
            Request::builder()
                .method("POST")
                .uri(format!("/api/v1/jobs/{job_id}/actions/cancel"))
                .header("X-API-Key", "test-key")
                .header(header::CONTENT_TYPE, "application/json")
                .body(Body::empty())
                .expect("cancel request"),
        )
        .await
        .expect("cancel response");
    assert_eq!(response.status(), StatusCode::OK, "取消请求本身必须成功");

    let exited = tokio::time::timeout(Duration::from_secs(10), child.wait())
        .await
        .expect("normalizing 阶段的 worker 必须在取消时被终止，而不是放它跑完");
    exited.expect("reap worker");
}
