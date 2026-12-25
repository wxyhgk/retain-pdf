//! 阅读页选中高亮（契约 `reader-highlights.v1`，2026-12-03，数据库 v50）：走真接口，返回对着契约核对键集合；
//! 请求类型和契约字段一一对上；划、按页和第一个框的纵坐标列、进回收站、只在自己的书上、译文版本要是这本书的、校验。

use axum::http::StatusCode;
use serde_json::{json, Value};

use super::job_view_contract::{assert_exact_object_keys, contract};
use super::jobs_common::test_state;
use super::library_documents_contract::assert_request_fields_match;
use super::library_paging::{seed_document, send};
use crate::models::api::{CreateHighlightInput, PatchHighlightInput};

const CONTRACT: &str = "reader-highlights.v1.schema.json";

#[test]
fn request_body_accepts_exactly_the_contract_fields() {
    let contract = contract(CONTRACT);
    assert_request_fields_match::<CreateHighlightInput>(&contract, "CreateHighlightInput");
    assert_request_fields_match::<PatchHighlightInput>(&contract, "PatchHighlightInput");
}

fn assert_highlight(highlight: &Value, contract: &Value, path: &str) {
    assert_exact_object_keys(highlight, contract, "HighlightRecord", path);
    for (index, rect) in highlight["rects"].as_array().unwrap().iter().enumerate() {
        assert_exact_object_keys(rect, contract, "HighlightRect", &format!("{path}.rects[{index}]"));
    }
}

fn rect(y: f64) -> Value {
    json!({"x": 0.1, "y": y, "w": 0.6, "h": 0.02})
}

#[tokio::test]
async fn highlights_are_listed_in_page_order_and_go_to_the_trash() {
    let state = test_state("reader-highlights");
    let contract = contract(CONTRACT);
    let document = seed_document(&state, b"a book with highlights");
    let other = seed_document(&state, b"another book");
    let version = state.db.create_translation_version(&document, None, "translate").unwrap();
    let base = format!("/api/v1/documents/{document}/highlights");

    let (status, empty) = send(&state, "GET", &base, None).await;
    assert_eq!(status, StatusCode::OK, "{empty}");
    assert_exact_object_keys(&empty["data"], &contract, "HighlightListView", "list");
    assert_eq!(empty["data"]["highlights"], json!([]));

    let create = |body: Value| send(&state, "POST", &base, Some(body));
    let (status, lower) = create(json!({
        "pane": "translated", "page": 2, "rects": [rect(0.9), rect(0.93)], "text": "下面那段",
        "translation_version_id": version, "item_id": "p002-b0003", "color": "yellow",
    }))
    .await;
    assert_eq!(status, StatusCode::OK, "{lower}");
    let lower = lower["data"].clone();
    assert_highlight(&lower, &contract, "created");
    assert!(lower["highlight_id"].as_str().unwrap().starts_with("hl-"));
    assert_eq!(
        (lower["document_id"].as_str(), lower["pane"].as_str(), lower["page"].as_u64(), lower["translation_version_id"].as_str()),
        (Some(document.as_str()), Some("translated"), Some(2), Some(version.as_str()))
    );
    assert_eq!(lower["rects"], json!([rect(0.9), rect(0.93)]));
    // 不给颜色是黄色，不给块和版本是 null
    let (_, upper) = create(json!({"pane": "source", "page": 2, "rects": [rect(0.2)], "text": "上面那段"})).await;
    assert_eq!((upper["data"]["color"].as_str(), upper["data"]["item_id"].clone()), (Some("yellow"), Value::Null));
    let (_, _first) = create(json!({"pane": "source", "page": 1, "rects": [rect(0.7)], "text": "第一页的一段"})).await;
    let (_, listed) = send(&state, "GET", &base, None).await;
    let texts: Vec<&str> = listed["data"]["highlights"].as_array().unwrap().iter().map(|h| h["text"].as_str().unwrap()).collect();
    assert_eq!(texts, ["第一页的一段", "上面那段", "下面那段"]);
    for (index, highlight) in listed["data"]["highlights"].as_array().unwrap().iter().enumerate() {
        assert_highlight(highlight, &contract, &format!("list[{index}]"));
    }

    // 别的书上删不了
    let lower_id = lower["highlight_id"].as_str().unwrap();
    assert_eq!(send(&state, "DELETE", &format!("/api/v1/documents/{other}/highlights/{lower_id}"), None).await.0, StatusCode::NOT_FOUND);

    // 删：进回收站，列表里没有了，再删 404
    let (status, deleted) = send(&state, "DELETE", &format!("{base}/{lower_id}"), None).await;
    assert_eq!(status, StatusCode::OK, "{deleted}");
    assert_exact_object_keys(&deleted["data"], &contract, "HighlightDeleteResultView", "deleted");
    assert_eq!(deleted["data"], json!({"highlight_id": lower_id, "deleted": true}));
    assert_eq!(send(&state, "DELETE", &format!("{base}/{lower_id}"), None).await.0, StatusCode::NOT_FOUND);
    let (_, listed) = send(&state, "GET", &base, None).await;
    assert_eq!(listed["data"]["highlights"].as_array().unwrap().len(), 2);
}

#[tokio::test]
async fn a_highlight_can_be_marked_important() {
    let state = test_state("reader-highlights-important");
    let contract = contract(CONTRACT);
    let document = seed_document(&state, b"a book");
    let other = seed_document(&state, b"another book");
    let base = format!("/api/v1/documents/{document}/highlights");
    let body = json!({"pane": "source", "page": 1, "rects": [rect(0.5)], "text": "x"});
    let (_, created) = send(&state, "POST", &base, Some(body.clone())).await;
    assert_eq!(created["data"]["important"], false, "{created}");
    let one = format!("{base}/{}", created["data"]["highlight_id"].as_str().unwrap());

    let (status, marked) = send(&state, "PATCH", &one, Some(json!({"important": true}))).await;
    assert_eq!(status, StatusCode::OK, "{marked}");
    assert_highlight(&marked["data"], &contract, "patched");
    let mut expected = created["data"].clone();
    expected["important"] = json!(true);
    assert_eq!(marked["data"], expected);
    // 什么都不给就原样返回
    let (_, same) = send(&state, "PATCH", &one, Some(json!({}))).await;
    assert_eq!(same["data"], expected);
    let (_, listed) = send(&state, "GET", &base, None).await;
    assert_eq!(listed["data"]["highlights"][0], expected);

    // 撤销删除是重新建一条,带上重点
    let mut again = body;
    again["important"] = json!(true);
    let (_, again) = send(&state, "POST", &base, Some(again)).await;
    assert_eq!(again["data"]["important"], true, "{again}");

    for (body, why) in [(json!({"important": "yes"}), "not a bool"), (json!({"text": "y"}), "only important can change")] {
        assert_eq!(send(&state, "PATCH", &one, Some(body)).await.0, StatusCode::BAD_REQUEST, "{why}");
    }
    let elsewhere = one.replace(&document, &other);
    assert_eq!(send(&state, "PATCH", &elsewhere, Some(json!({"important": false}))).await.0, StatusCode::NOT_FOUND);
    send(&state, "DELETE", &one, None).await;
    for body in [json!({"important": false}), json!({})] {
        assert_eq!(send(&state, "PATCH", &one, Some(body)).await.0, StatusCode::NOT_FOUND);
    }
}

#[tokio::test]
async fn bad_highlights_are_refused() {
    let state = test_state("reader-highlights-bad");
    let document = seed_document(&state, b"a book");
    let other = seed_document(&state, b"another book");
    let foreign_version = state.db.create_translation_version(&other, None, "translate").unwrap();
    let base = format!("/api/v1/documents/{document}/highlights");
    let ok = || json!({"pane": "source", "page": 1, "rects": [rect(0.5)], "text": "x"});
    let with = |key: &str, value: Value| {
        let mut body = ok();
        body[key] = value;
        body
    };
    let too_many: Vec<Value> = (0..201).map(|_| rect(0.5)).collect();
    for (body, why) in [
        (with("pane", json!("left")), "pane"),
        (with("page", json!(0)), "page"),
        (with("rects", json!([])), "no rects"),
        (with("rects", Value::Array(too_many)), "too many rects"),
        (with("rects", json!([{"x": 0.1, "y": 1.2, "w": 0.1, "h": 0.1}])), "rect out of page"),
        (with("rects", json!([{"x": 0.1, "y": 0.2, "w": 0.1}])), "rect missing h"),
        (with("text", json!("   ")), "empty text"),
        (with("text", json!("x".repeat(4_001))), "text too long"),
        (with("color", json!("red")), "color"),
        (with("item_id", json!("p1/../x")), "item_id"),
        (with("document_id", json!("other")), "unknown field"),
    ] {
        let (status, payload) = send(&state, "POST", &base, Some(body)).await;
        assert_eq!(status, StatusCode::BAD_REQUEST, "{why}: {payload}");
    }
    let (status, payload) = send(&state, "POST", &base, Some(with("translation_version_id", json!(foreign_version)))).await;
    assert_eq!(status, StatusCode::BAD_REQUEST, "{payload}");
    assert_eq!(payload["error"]["details"]["reason"], "translation_version_not_in_document", "{payload}");
    let (status, _) = send(&state, "GET", "/api/v1/documents/no-such-book/highlights", None).await;
    assert_eq!(status, StatusCode::NOT_FOUND);
    let (status, _) = send(&state, "POST", "/api/v1/documents/no-such-book/highlights", Some(ok())).await;
    assert_eq!(status, StatusCode::NOT_FOUND);
}

#[tokio::test]
async fn a_full_book_refuses_more_highlights_with_highlight_limit() {
    use crate::services::library::MAX_HIGHLIGHTS_PER_DOCUMENT;
    use retainpdf_data::db::{HighlightRect, NewHighlight};

    let state = test_state("reader-highlights-limit");
    let document = seed_document(&state, b"a full book");
    let rects = [HighlightRect { x: 0.1, y: 0.1, w: 0.1, h: 0.1 }];
    let new = NewHighlight { document_id: &document, pane: "source", page: 1, translation_version_id: None, item_id: None, rects: &rects, text: "x", color: "yellow", important: false };
    let seeded = match state.db.create_highlight(&new, MAX_HIGHLIGHTS_PER_DOCUMENT).unwrap() {
        retainpdf_data::db::HighlightCreated::Created(highlight) => highlight,
        _ => panic!("expected a highlight"),
    };
    // 把这一条照抄到上限（一个事务里批量写，一条条走接口太慢）
    let mut conn = rusqlite::Connection::open(state.db.path()).unwrap();
    let tx = conn.transaction().unwrap();
    for index in 1..MAX_HIGHLIGHTS_PER_DOCUMENT {
        let id = format!("{}-{index}", seeded.highlight_id);
        tx.execute(
            "INSERT INTO library_items (item_id, item_type, parent_item_id, created_at, updated_at, owner_user_id)
             SELECT ?1, item_type, parent_item_id, created_at, updated_at, owner_user_id FROM library_items WHERE item_id = ?2",
            rusqlite::params![id, seeded.highlight_id],
        )
        .unwrap();
        tx.execute(
            "INSERT INTO item_annotations (item_id, file_id, annotation_type, color, pane, page, translation_version_id, block_id, rects_json, sort_y, quote_exact)
             SELECT ?1, file_id, annotation_type, color, pane, page, translation_version_id, block_id, rects_json, sort_y, quote_exact
             FROM item_annotations WHERE item_id = ?2",
            rusqlite::params![id, seeded.highlight_id],
        )
        .unwrap();
    }
    tx.commit().unwrap();
    let body = json!({"pane": "source", "page": 1, "rects": [rect(0.5)], "text": "one too many"});
    let (status, payload) = send(&state, "POST", &format!("/api/v1/documents/{document}/highlights"), Some(body)).await;
    assert_eq!(status, StatusCode::CONFLICT, "{payload}");
    assert_eq!(payload["error"]["details"]["reason"], "highlight_limit", "{payload}");
    assert_eq!(payload["error"]["details"]["limit"], MAX_HIGHLIGHTS_PER_DOCUMENT, "{payload}");
}
