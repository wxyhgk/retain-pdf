//! `GET /jobs/:job_id/reader/citations`：AI 回答里的出处查到的原文、框、译文（2026-11-30）。

use std::fs;

use axum::body::Body;
use axum::http::{Request, StatusCode};
use serde_json::json;
use tower::util::ServiceExt;

use crate::api_tests::job_view_contract::assert_reader_view;
use crate::api_tests::jobs_common::{read_json, test_state};
use crate::app::build_app;
use crate::models::{CreateJobInput, JobArtifacts, JobSnapshot};

#[tokio::test]
async fn citations_resolve_sentences_to_line_boxes_and_the_translation() {
    let state = test_state("reader-citations");
    let job_root = state.config.output_root.join("cite-job");
    let normalized_path = job_root.join("ocr/normalized/document.v1.json");
    let translated_dir = job_root.join("translated");
    fs::create_dir_all(normalized_path.parent().unwrap()).unwrap();
    fs::create_dir_all(&translated_dir).unwrap();
    fs::write(
        &normalized_path,
        serde_json::to_vec(&json!({"pages": [{"page_index": 0, "blocks": [{
            "block_id": "p001-b0001",
            "bbox": [100.0, 100.0, 300.0, 140.0],
            "source_text": "Waves interfere strongly. Particles do not.",
            "block_kind": "text",
            "lines": [
                {"bbox": [100.0, 100.0, 300.0, 118.0], "spans": [{"text": "Waves interfere strongly."}]},
                {"bbox": [100.0, 120.0, 220.0, 138.0], "spans": [{"text": "Particles do not."}]}
            ]
        }]}]}))
        .unwrap(),
    )
    .unwrap();
    fs::write(
        translated_dir.join("page-001.json"),
        serde_json::to_vec(&json!([{"item_id": "p001-b0001", "page_idx": 0, "bbox": [100.0, 100.0, 300.0, 140.0], "translated_text": "波会强烈干涉。粒子不会。"}])).unwrap(),
    )
    .unwrap();
    fs::write(
        translated_dir.join("translation-manifest.json"),
        serde_json::to_vec(&json!({"pages": [{"page_index": 0, "path": "page-001.json"}]})).unwrap(),
    )
    .unwrap();
    let mut input = CreateJobInput::default();
    input.runtime.job_id = "cite-job".to_string();
    let mut job = JobSnapshot::new("cite-job".to_string(), input, vec!["python".to_string()]);
    job.artifacts = Some(JobArtifacts {
        job_root: Some("jobs/cite-job".to_string()),
        normalized_document_json: Some("jobs/cite-job/ocr/normalized/document.v1.json".to_string()),
        translations_dir: Some("jobs/cite-job/translated".to_string()),
        ..JobArtifacts::default()
    });
    state.db.save_job(&job).unwrap();
    let app = build_app(state);

    let get = |uri: &str| {
        let app = app.clone();
        let uri = uri.to_string();
        async move {
            let response = app
                .oneshot(Request::builder().uri(uri).header("X-API-Key", "test-key").body(Body::empty()).unwrap())
                .await
                .unwrap();
            (response.status(), read_json(response).await)
        }
    };

    let (status, payload) = get("/api/v1/jobs/cite-job/reader/citations?refs=p001-b0001%232,p001-b0001,nope%231,p001-b0001%239").await;
    assert_eq!(status, StatusCode::OK, "{payload}");
    let data = &payload["data"];
    assert_reader_view(data, "ReaderCitationsView", "citations");
    for (index, citation) in data["citations"].as_array().unwrap().iter().enumerate() {
        assert_reader_view(citation, "ReaderCitation", &format!("citations[{index}]"));
    }
    assert_eq!(data["version"], "sentences.v1");
    let second = &data["citations"][0];
    assert_eq!(second["ref"], "p001-b0001#2");
    assert_eq!(second["sentence_text"], "Particles do not.");
    assert_eq!(second["page"], 1);
    assert_eq!(second["box_precision"], "line");
    assert_eq!(second["sentence_boxes"], json!([[100.0, 120.0, 220.0, 138.0]]));
    assert_eq!(second["translated_text"], "波会强烈干涉。粒子不会。");
    assert_eq!(second["translated_range"], json!([7, 12]));
    assert_eq!(data["citations"][1]["sentences"], json!([1, 2]));
    assert_eq!(data["citations"][2]["found"], false);
    assert_eq!(data["citations"][3]["found"], false, "句号超了");

    // 前端用 URLSearchParams 拼：逗号编成 %2C，一样认
    let (status, encoded) = get("/api/v1/jobs/cite-job/reader/citations?refs=p001-b0001%232%2Cp001-b0001").await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(encoded["data"]["citations"].as_array().unwrap().len(), 2);
    assert_eq!(encoded["data"]["citations"][0]["sentence_text"], "Particles do not.");

    // agent 给附带的上下文标句号用的切句位置（码点下标）
    let (status, sentences) = get("/api/v1/jobs/cite-job/reader/sentences").await;
    assert_eq!(status, StatusCode::OK);
    assert_reader_view(&sentences["data"], "ReaderSentencesView", "sentences");
    assert_eq!(sentences["data"]["version"], "sentences.v1");
    assert_eq!(sentences["data"]["items"]["p001-b0001"], json!([[0, 25], [26, 43]]));

    let (status, _) = get("/api/v1/jobs/cite-job/reader/citations?refs=p001-b0001&v=sentences.v9").await;
    assert_eq!(status, StatusCode::BAD_REQUEST);
    let (status, _) = get("/api/v1/jobs/cite-job/reader/citations?refs=").await;
    assert_eq!(status, StatusCode::BAD_REQUEST);
    let (status, _) = get("/api/v1/jobs/cite-job/reader/citations?refs=a&extra=1").await;
    assert_eq!(status, StatusCode::BAD_REQUEST);
    let (status, _) = get("/api/v1/jobs/missing-job/reader/citations?refs=a").await;
    assert_eq!(status, StatusCode::NOT_FOUND);
}
