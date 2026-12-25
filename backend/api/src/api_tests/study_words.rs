//! 学习版的英文词，点过几次、见过几次（契约 `study-words.v1`，2026-12-25，数据库 v54）：走真接口，返回对着契约核对键集合；
//! 请求类型和契约字段一一对上；重发不重复记、汇总、点击一段一段列、校验、最大的一批装得进请求体。

use axum::http::StatusCode;
use serde_json::{json, Value};

use super::job_view_contract::{assert_exact_object_keys, contract};
use super::jobs_common::test_state;
use super::library_documents_contract::assert_request_fields_match;
use super::library_paging::{seed_document, send};
use crate::models::api::{ListStudyWordClicksQuery, ListStudyWordsQuery, RecordStudyWordsInput};
use crate::services::library::{StudyWordClick, StudyWordSighting, MAX_STUDY_CLICKS, MAX_STUDY_SEEN};

const CONTRACT: &str = "study-words.v1.schema.json";

#[test]
fn requests_accept_exactly_the_contract_fields() {
    let contract = contract(CONTRACT);
    assert_request_fields_match::<StudyWordClick>(&contract, "StudyWordClick");
    assert_request_fields_match::<StudyWordSighting>(&contract, "StudyWordSighting");
    assert_request_fields_match::<RecordStudyWordsInput>(&contract, "RecordStudyWordsInput");
    assert_request_fields_match::<ListStudyWordsQuery>(&contract, "ListStudyWordsQuery");
    assert_request_fields_match::<ListStudyWordClicksQuery>(&contract, "ListStudyWordClicksQuery");
}

fn click(click_id: &str, lemma: &str, clicked_at: i64) -> Value {
    json!({
        "click_id": click_id, "lemma": lemma, "word": lemma, "zh": "推导", "kind": "general", "page": 2,
        "block_id": "p002-b0001", "sentence": "由此 derive 出结论。", "clicked_at": clicked_at,
    })
}

fn seen(lemma: &str, block_id: &str) -> Value {
    json!({"lemma": lemma, "zh": "推导", "kind": "general", "page": 2, "block_id": block_id, "seen_on": "2026-12-25"})
}

#[tokio::test]
async fn clicks_and_sightings_are_recorded_once_and_summed() {
    let state = test_state("study-words");
    let contract = contract(CONTRACT);
    let document = seed_document(&state, b"a study book");
    let version = state.db.create_translation_version(&document, None, "study").unwrap();
    let events = format!("/api/v1/documents/{document}/study-words/events");

    let (status, empty) = send(&state, "GET", "/api/v1/study-words", None).await;
    assert_eq!((status, &empty["data"]), (StatusCode::OK, &json!({"words": [], "total": 0})));

    let mut on_version = click("c-1", "derive", 10);
    on_version["translation_version_id"] = json!(version);
    let batch = json!({
        "clicks": [on_version, click("c-2", "derive", 20), click("c-3", "subset", 30)],
        "seen": [seen("derive", "p002-b0001"), seen("ionic", "p002-b0001")],
    });
    let (status, saved) = send(&state, "POST", &events, Some(batch.clone())).await;
    assert_eq!(status, StatusCode::OK, "{saved}");
    assert_exact_object_keys(&saved["data"], &contract, "StudyWordsRecorded", "saved");
    assert_eq!(saved["data"], json!({"clicks_saved": 3, "clicks_existing": 0, "seen_saved": 2, "seen_existing": 0}));
    // 没收到回复，整批重发
    let (_, again) = send(&state, "POST", &events, Some(batch)).await;
    assert_eq!(again["data"], json!({"clicks_saved": 0, "clicks_existing": 3, "seen_saved": 0, "seen_existing": 2}));

    let (_, listed) = send(&state, "GET", &format!("/api/v1/study-words?document_id={document}&limit=1"), None).await;
    assert_exact_object_keys(&listed["data"], &contract, "StudyWordListView", "words");
    assert_exact_object_keys(&listed["data"]["words"][0], &contract, "StudyWordSummary", "words[0]");
    assert_eq!(listed["data"]["total"], 3);
    assert_eq!(
        listed["data"]["words"],
        json!([{"lemma": "derive", "kind": "general", "zh": ["推导"], "clicks": 2, "seen": 1,
                "last_clicked_at": 20, "last_seen_on": "2026-12-25"}])
    );
    let (_, recent) = send(&state, "GET", "/api/v1/study-words?sort=recent&offset=1", None).await;
    let lemmas: Vec<&str> = recent["data"]["words"].as_array().unwrap().iter().map(|word| word["lemma"].as_str().unwrap()).collect();
    assert_eq!(lemmas, ["derive", "ionic"]);

    // 点击从新到旧，按游标接着取
    let (_, first) = send(&state, "GET", "/api/v1/study-words/clicks?limit=2", None).await;
    assert_exact_object_keys(&first["data"], &contract, "StudyWordClickListView", "clicks");
    assert_exact_object_keys(&first["data"]["clicks"][0], &contract, "StudyWordClickRecord", "clicks[0]");
    assert_eq!((&first["data"]["clicks"][0]["click_id"], &first["data"]["next_cursor"]), (&json!("c-3"), &json!("20.c-2")));
    let (_, rest) = send(&state, "GET", "/api/v1/study-words/clicks?limit=2&cursor=20.c-2", None).await;
    assert_eq!(rest["data"]["next_cursor"], Value::Null);
    let last = &rest["data"]["clicks"][0];
    assert_eq!((&last["click_id"], &last["translation_version_id"], &last["document_id"]), (&json!("c-1"), &json!(version), &json!(document)));
    let (_, one_word) = send(&state, "GET", "/api/v1/study-words/clicks?lemma=subset", None).await;
    assert_eq!(one_word["data"]["clicks"].as_array().unwrap().len(), 1);
}

#[tokio::test]
async fn wrong_batches_are_refused_whole() {
    let state = test_state("study-words-refused");
    let document = seed_document(&state, b"a study book");
    let other = seed_document(&state, b"another book");
    let foreign = state.db.create_translation_version(&other, None, "study").unwrap();
    let events = format!("/api/v1/documents/{document}/study-words/events");
    let with = |mut value: Value, key: &str, bad: Value| {
        value[key] = bad;
        value
    };
    for bad in [
        json!({"clicks": [click("ok", "derive", 1), with(click("x", "derive", 1), "click_id", json!("a b"))]}),
        json!({"clicks": [with(click("x", "derive", 1), "kind", json!("other"))]}),
        json!({"clicks": [with(click("x", "derive", 1), "page", json!(0))]}),
        json!({"clicks": [with(click("x", "derive", 1), "lemma", json!(" "))]}),
        json!({"clicks": [with(click("x", "derive", 1), "clicked_at", json!(-1))]}),
        json!({"clicks": [with(click("x", "derive", 1), "sentence", json!("字".repeat(1001)))]}),
        json!({"clicks": [with(click("x", "derive", 1), "translation_version_id", json!(foreign))]}),
        json!({"seen": [with(seen("derive", "b"), "seen_on", json!("2026-13-01"))]}),
        json!({"seen": [with(seen("derive", "b"), "seen_on", json!("今天"))]}),
        json!({"seen": vec![seen("derive", "b"); MAX_STUDY_SEEN + 1]}),
        json!({"unknown": []}),
    ] {
        let (status, body) = send(&state, "POST", &events, Some(bad.clone())).await;
        assert_eq!(status, StatusCode::BAD_REQUEST, "{body}");
    }
    for uri in ["/api/v1/study-words?sort=az", "/api/v1/study-words?limit=0", "/api/v1/study-words/clicks?cursor=abc"] {
        assert_eq!(send(&state, "GET", uri, None).await.0, StatusCode::BAD_REQUEST, "{uri}");
    }
    let (status, _) = send(&state, "POST", "/api/v1/documents/nope/study-words/events", Some(json!({"clicks": [click("x", "derive", 1)]}))).await;
    assert_eq!(status, StatusCode::NOT_FOUND);
    assert_eq!(send(&state, "GET", "/api/v1/study-words", None).await.1["data"]["total"], 0, "nothing was saved");
}

/// 契约许的最大一批，请求体不能被大小上限挡住。
#[tokio::test]
async fn the_largest_batch_fits() {
    let state = test_state("study-words-largest");
    let document = seed_document(&state, b"a study book");
    let clicks: Vec<Value> = (0..MAX_STUDY_CLICKS)
        .map(|index| {
            let mut click = click(&format!("{index:0>64}"), "derive", index as i64);
            click["sentence"] = json!("字".repeat(1000));
            click
        })
        .collect();
    let places: Vec<Value> = (0..MAX_STUDY_SEEN).map(|index| seen("derive", &format!("{index:0>64}"))).collect();
    let (status, saved) =
        send(&state, "POST", &format!("/api/v1/documents/{document}/study-words/events"), Some(json!({"clicks": clicks, "seen": places}))).await;
    assert_eq!(status, StatusCode::OK, "{saved}");
    assert_eq!((&saved["data"]["clicks_saved"], &saved["data"]["seen_saved"]), (&json!(MAX_STUDY_CLICKS), &json!(MAX_STUDY_SEEN)));
}
