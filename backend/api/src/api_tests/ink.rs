//! 阅读页手写笔迹（契约 `reader-ink.v1`，2026-12-25，数据库 v53）：走真接口，返回对着契约核对键集合；请求类型和契约字段
//! 一一对上；成批存、重发、撤销、一段一段取、只在自己的书上、校验、上限、最大的一批装得进请求体。

use axum::http::StatusCode;
use serde_json::{json, Value};

use super::job_view_contract::{assert_exact_object_keys, contract};
use super::jobs_common::test_state;
use super::library_documents_contract::assert_request_fields_match;
use super::library_paging::{seed_document, send};
use crate::models::api::{InkChangesInput, InkStroke, ListInkQuery};
use crate::services::library::{
    MAX_INK_PAGE_POINTS, MAX_INK_PAGE_STROKES, MAX_INK_STROKES_PER_DOCUMENT, MAX_INK_STROKE_POINTS, MAX_INK_UPSERTS, MAX_INK_UPSERT_POINTS,
};

const CONTRACT: &str = "reader-ink.v1.schema.json";

#[test]
fn requests_accept_exactly_the_contract_fields() {
    let contract = contract(CONTRACT);
    assert_request_fields_match::<InkStroke>(&contract, "InkStroke");
    assert_request_fields_match::<InkChangesInput>(&contract, "InkChangesInput");
    assert_request_fields_match::<ListInkQuery>(&contract, "ListInkQuery");
}

fn stroke(stroke_id: &str, page: u32, drawn_at: i64) -> Value {
    json!({
        "stroke_id": stroke_id, "page": page, "pane": "source", "translation_version_id": null, "tool": "pen", "color": "danger",
        "width": 0.0035, "points": [[0.1, 0.2], [0.3, 1.0]], "drawn_at": drawn_at,
    })
}

fn stroke_ids(payload: &Value) -> Vec<&str> {
    payload["data"]["strokes"].as_array().unwrap().iter().map(|stroke| stroke["stroke_id"].as_str().unwrap()).collect()
}

#[tokio::test]
async fn ink_is_saved_in_batches_and_listed_by_page_and_time() {
    let state = test_state("reader-ink");
    let contract = contract(CONTRACT);
    let document = seed_document(&state, b"a book with ink");
    let other = seed_document(&state, b"another book");
    let version = state.db.create_translation_version(&document, None, "translate").unwrap();
    let base = format!("/api/v1/documents/{document}/ink");
    let changes = format!("{base}/changes");

    let (status, empty) = send(&state, "GET", &base, None).await;
    assert_eq!(status, StatusCode::OK, "{empty}");
    assert_exact_object_keys(&empty["data"], &contract, "InkPageView", "empty");
    assert_eq!(empty["data"], json!({"strokes": [], "next_cursor": null}));

    let mut on_translation = stroke("t_1", 2, 5);
    on_translation["pane"] = json!("translated");
    on_translation["translation_version_id"] = json!(version);
    on_translation["tool"] = json!("pencil");
    on_translation["color"] = json!("gold");
    on_translation["points"] = json!([[0.123456789, 0.5], [0, 1]]);
    let batch = json!({"upserts": [stroke("b", 2, 20), on_translation, stroke("a", 1, 90)]});
    let (status, saved) = send(&state, "POST", &changes, Some(batch.clone())).await;
    assert_eq!(status, StatusCode::OK, "{saved}");
    assert_exact_object_keys(&saved["data"], &contract, "InkChanged", "saved");
    assert_eq!(saved["data"], json!({"saved": 3, "existing": 0, "deleted": 0}));

    let (_, listed) = send(&state, "GET", &base, None).await;
    assert_eq!(stroke_ids(&listed), ["a", "t_1", "b"]);
    for (index, stroke) in listed["data"]["strokes"].as_array().unwrap().iter().enumerate() {
        assert_exact_object_keys(stroke, &contract, "InkStroke", &format!("strokes[{index}]"));
    }
    assert_eq!(listed["data"]["strokes"][2], stroke("b", 2, 20));
    // 点收成五位小数
    assert_eq!(listed["data"]["strokes"][1]["points"], json!([[0.12346, 0.5], [0.0, 1.0]]));
    let (_, second_page) = send(&state, "GET", &format!("{base}?page_from=2&page_to=2"), None).await;
    assert_eq!(stroke_ids(&second_page), ["t_1", "b"]);
    assert!(stroke_ids(&send(&state, "GET", &format!("/api/v1/documents/{other}/ink"), None).await.1).is_empty());

    // 整批重发：什么都不变，内容不一样也以存着的为准
    let mut changed = batch.clone();
    changed["upserts"][0]["color"] = json!("ok");
    let (_, again) = send(&state, "POST", &changes, Some(changed)).await;
    assert_eq!(again["data"], json!({"saved": 0, "existing": 3, "deleted": 0}));
    assert_eq!(send(&state, "GET", &base, None).await.1, listed);

    // 删掉再撤销：原来的编号和时刻存回来，先后不变；没有的编号不算错
    let (_, deleted) = send(&state, "POST", &changes, Some(json!({"deletes": ["t_1", "never-there"]}))).await;
    assert_eq!(deleted["data"], json!({"saved": 0, "existing": 0, "deleted": 1}));
    send(&state, "POST", &changes, Some(json!({"upserts": [batch["upserts"][1]], "deletes": []}))).await;
    assert_eq!(send(&state, "GET", &base, None).await.1, listed);
}

#[tokio::test]
async fn bad_ink_is_refused_and_nothing_of_the_batch_is_saved() {
    let state = test_state("reader-ink-bad");
    let document = seed_document(&state, b"a book");
    let other = seed_document(&state, b"another book");
    let foreign_version = state.db.create_translation_version(&other, None, "translate").unwrap();
    let base = format!("/api/v1/documents/{document}/ink");
    let changes = format!("{base}/changes");
    let with = |key: &str, value: Value| {
        let mut bad = stroke("bad", 1, 1);
        bad[key] = value;
        json!({"upserts": [stroke("good", 1, 1), bad]})
    };
    let without = |key: &str| {
        let mut bad = stroke("bad", 1, 1);
        bad.as_object_mut().unwrap().remove(key);
        json!({"upserts": [bad]})
    };
    let points = |count: usize| json!(vec![[0.5, 0.5]; count]);
    let many: Vec<Value> = (0..=MAX_INK_UPSERTS).map(|index| stroke(&format!("s{index}"), 1, 1)).collect();
    let mut too_many_points = Vec::new();
    for index in 0..=MAX_INK_UPSERT_POINTS / MAX_INK_STROKE_POINTS {
        let mut full = stroke(&format!("s{index}"), 1, 1);
        full["points"] = points(MAX_INK_STROKE_POINTS);
        too_many_points.push(full);
    }
    for (body, why) in [
        (with("stroke_id", json!("")), "empty id"),
        (with("stroke_id", json!("a.b")), "id with a dot"),
        (with("stroke_id", json!("x".repeat(65))), "long id"),
        (with("page", json!(0)), "page"),
        (with("pane", json!("compare")), "pane"),
        (with("tool", json!("eraser")), "tool"),
        (with("color", json!("#ff0000")), "color"),
        (with("width", json!(0)), "width"),
        (with("width", json!(0.2)), "wide"),
        (with("drawn_at", json!(-1)), "drawn_at"),
        (with("drawn_at", json!(9_007_199_254_740_992_i64)), "drawn_at too big"),
        (with("points", json!([])), "no points"),
        (with("points", points(MAX_INK_STROKE_POINTS + 1)), "too many points"),
        (with("points", json!([[0.5, 1.01]])), "outside the page"),
        (with("points", json!([[0.5]])), "one number"),
        (with("points", json!([[0.5, 0.5, 0.5]])), "three numbers"),
        (with("pressure", json!(1)), "unknown field"),
        (without("drawn_at"), "no drawn_at"),
        (json!({"upserts": many}), "too many strokes"),
        (json!({"upserts": too_many_points}), "too many points in total"),
        (json!({"deletes": vec!["a"; 1001]}), "too many deletes"),
        (json!({"deletes": ["../a"]}), "bad delete id"),
        (json!({"upserts": [stroke("a", 1, 1)], "deletes": ["a"]}), "saved and deleted at once"),
        (json!({"strokes": []}), "unknown list"),
    ] {
        let (status, payload) = send(&state, "POST", &changes, Some(body)).await;
        assert_eq!(status, StatusCode::BAD_REQUEST, "{why}: {payload}");
    }
    let (status, payload) = send(&state, "POST", &changes, Some(with("translation_version_id", json!(foreign_version)))).await;
    assert_eq!(status, StatusCode::BAD_REQUEST, "{payload}");
    assert_eq!(payload["error"]["details"]["reason"], "translation_version_not_in_document", "{payload}");
    assert!(stroke_ids(&send(&state, "GET", &base, None).await.1).is_empty());

    for query in ["page_from=0", "page_to=0", "page_from=3&page_to=2", "cursor=x", "cursor=1.2", "cursor=1.2.a/b", "page=1"] {
        let (status, payload) = send(&state, "GET", &format!("{base}?{query}"), None).await;
        assert_eq!(status, StatusCode::BAD_REQUEST, "{query}: {payload}");
    }
    let missing = "/api/v1/documents/no-such-book/ink";
    assert_eq!(send(&state, "GET", missing, None).await.0, StatusCode::NOT_FOUND);
    for body in [json!({"upserts": [stroke("a", 1, 1)]}), with("translation_version_id", json!(foreign_version))] {
        assert_eq!(send(&state, "POST", &format!("{missing}/changes"), Some(body)).await.0, StatusCode::NOT_FOUND);
    }
}

/// 点一位小数都不省、笔数点数都到顶的一批，要装得进默认的请求体上限。
#[tokio::test]
async fn the_biggest_allowed_batch_fits_in_the_request_body() {
    let state = test_state("reader-ink-big");
    let document = seed_document(&state, b"a book");
    let per_stroke = MAX_INK_UPSERT_POINTS / MAX_INK_UPSERTS;
    let upserts: Vec<Value> = (0..MAX_INK_UPSERTS)
        .map(|index| {
            let mut full = stroke(&format!("{index:0>64}"), 1, 1_766_600_000_000);
            full["points"] = json!(vec![[0.123_456_789_012_345_68, 0.987_654_321_098_765_4]; per_stroke]);
            full
        })
        .collect();
    let deletes: Vec<String> = (0..1000).map(|index| format!("d{index:0>63}")).collect();
    let body = json!({"upserts": upserts, "deletes": deletes});
    let (status, payload) = send(&state, "POST", &format!("/api/v1/documents/{document}/ink/changes"), Some(body)).await;
    assert_eq!(status, StatusCode::OK, "{payload}");
    assert_eq!(payload["data"]["saved"], MAX_INK_UPSERTS);
}

/// 写满一本书（直接写库，走接口太慢）。
fn fill_book(state: &crate::AppState, document: &str, points: usize, count: i64) {
    let points = json!(vec![[0.12345, 0.54321]; points]).to_string();
    let mut conn = rusqlite::Connection::open(state.db.path()).unwrap();
    let tx = conn.transaction().unwrap();
    {
        let mut insert = tx
            .prepare(
                "INSERT INTO reader_ink_strokes (document_id, stroke_id, page, pane, tool, color, width, points_json, drawn_at)
                 VALUES (?1, ?2, ?3, 'source', 'pen', 'danger', 0.0035, ?4, ?5)",
            )
            .unwrap();
        for index in 0..count {
            insert.execute(rusqlite::params![document, format!("s{index:05}"), 1 + index / 500, points, index]).unwrap();
        }
    }
    tx.commit().unwrap();
}

#[tokio::test]
async fn a_full_book_refuses_more_ink_with_ink_limit() {
    let state = test_state("reader-ink-limit");
    let document = seed_document(&state, b"a full book");
    fill_book(&state, &document, 1, MAX_INK_STROKES_PER_DOCUMENT);
    let changes = format!("/api/v1/documents/{document}/ink/changes");
    let (status, payload) = send(&state, "POST", &changes, Some(json!({"upserts": [stroke("more", 1, 1)]}))).await;
    assert_eq!(status, StatusCode::CONFLICT, "{payload}");
    assert_eq!(payload["error"]["details"]["reason"], "ink_limit", "{payload}");
    assert_eq!(payload["error"]["details"]["limit"], MAX_INK_STROKES_PER_DOCUMENT, "{payload}");
    let (status, _) = send(&state, "POST", &changes, Some(json!({"upserts": [stroke("more", 1, 1)], "deletes": ["s00000"]}))).await;
    assert_eq!(status, StatusCode::OK);
}

#[tokio::test]
async fn a_long_list_comes_in_parts_cut_by_strokes_or_points() {
    let state = test_state("reader-ink-parts");
    for (name, points, count) in [("many strokes", 1, 2 * MAX_INK_PAGE_STROKES + 1), ("many points", MAX_INK_STROKE_POINTS, 2 * MAX_INK_PAGE_POINTS / MAX_INK_STROKE_POINTS + 1)] {
        let document = seed_document(&state, name.as_bytes());
        fill_book(&state, &document, points, count as i64);
        let base = format!("/api/v1/documents/{document}/ink");
        let (mut query, mut seen, mut parts) = (String::new(), Vec::new(), 0);
        loop {
            let (status, part) = send(&state, "GET", &format!("{base}{query}"), None).await;
            assert_eq!(status, StatusCode::OK, "{part}");
            seen.extend(stroke_ids(&part).into_iter().map(str::to_string));
            parts += 1;
            let Some(cursor) = part["data"]["next_cursor"].as_str() else { break };
            query = format!("?cursor={cursor}");
        }
        assert_eq!(parts, 3, "{name}");
        assert_eq!(seen, (0..count).map(|index| format!("s{index:05}")).collect::<Vec<_>>(), "{name}");
    }
}
