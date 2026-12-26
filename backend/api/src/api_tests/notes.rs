//! 阅读页笔记（契约 `reader-notes.v1`，2026-11-29，书库条目模型第 5c 步，数据库 v48）：走真接口，返回对着契约核对键集合；
//! 请求类型和契约字段一一对上；建、按页和纵坐标列、改（给 null 清掉）、进回收站、只在自己的书上、校验。

use axum::http::StatusCode;
use serde_json::{json, Value};

use super::job_view_contract::{assert_exact_object_keys, contract};
use super::jobs_common::test_state;
use super::library_documents_contract::assert_request_fields_match;
use super::library_paging::{seed_document, send};
use crate::models::api::{CreateNoteInput, PatchNoteInput};

const CONTRACT: &str = "reader-notes.v1.schema.json";

#[test]
fn request_bodies_accept_exactly_the_contract_fields() {
    let contract = contract(CONTRACT);
    assert_request_fields_match::<CreateNoteInput>(&contract, "CreateNoteInput");
    assert_request_fields_match::<PatchNoteInput>(&contract, "PatchNoteInput");
}

fn assert_note(note: &Value, contract: &Value, path: &str) {
    assert_exact_object_keys(note, contract, "NoteRecord", path);
    if note["point"].is_object() {
        assert_exact_object_keys(&note["point"], contract, "NotePoint", &format!("{path}.point"));
    }
}

#[tokio::test]
async fn notes_are_pinned_to_the_page_listed_in_order_and_go_to_the_trash() {
    let state = test_state("reader-notes");
    let contract = contract(CONTRACT);
    let document = seed_document(&state, b"a book with notes");
    let other = seed_document(&state, b"another book");
    let base = format!("/api/v1/documents/{document}/notes");

    let (status, empty) = send(&state, "GET", &base, None).await;
    assert_eq!(status, StatusCode::OK, "{empty}");
    assert_exact_object_keys(&empty["data"], &contract, "NoteListView", "list");
    assert_eq!(empty["data"]["notes"], json!([]));

    let create = |body: Value| send(&state, "POST", &base, Some(body));
    let (status, lower) = create(json!({
        "pane": "translated", "page": 2, "body": "**下面**那条", "item_id": "p002-b0003", "point": {"x": 0.4, "y": 0.9},
        "selected_text": "选中的一段", "conversation_id": "conv-not-in-db", "message_id": "msg-not-in-db",
    }))
    .await;
    assert_eq!(status, StatusCode::OK, "{lower}");
    let lower = lower["data"].clone();
    assert_note(&lower, &contract, "created");
    assert!(lower["note_id"].as_str().unwrap().starts_with("note-"));
    assert_eq!((lower["document_id"].as_str(), lower["pane"].as_str(), lower["page"].as_u64()), (Some(document.as_str()), Some("translated"), Some(2)));
    // 不在库里的对话、消息当没给
    assert_eq!((lower["conversation_id"].clone(), lower["message_id"].clone()), (Value::Null, Value::Null));
    let (_, upper) = create(json!({"pane": "source", "page": 2, "body": "上面那条", "point": {"x": 0.1, "y": 0.2}})).await;
    let (_, first) = create(json!({"pane": "source", "page": 1, "body": "整页的一条"})).await;
    let (_, listed) = send(&state, "GET", &base, None).await;
    let bodies: Vec<&str> = listed["data"]["notes"].as_array().unwrap().iter().map(|note| note["body"].as_str().unwrap()).collect();
    assert_eq!(bodies, ["整页的一条", "上面那条", "**下面**那条"]);
    for (index, note) in listed["data"]["notes"].as_array().unwrap().iter().enumerate() {
        assert_note(note, &contract, &format!("list[{index}]"));
    }
    assert_eq!(first["data"]["selected_text"], "");

    // 改：给了的才改，null 清掉
    let lower_id = lower["note_id"].as_str().unwrap();
    let (status, changed) =
        send(&state, "PATCH", &format!("{base}/{lower_id}"), Some(json!({"body": "改过了", "point": null, "item_id": null}))).await;
    assert_eq!(status, StatusCode::OK, "{changed}");
    let changed = &changed["data"];
    assert_note(changed, &contract, "patched");
    assert_eq!((changed["body"].as_str(), changed["point"].clone(), changed["item_id"].clone()), (Some("改过了"), Value::Null, Value::Null));
    assert_eq!(changed["selected_text"], "选中的一段", "not given, not changed");

    // 标成重点：给了才改；不给的时候建出来不是重点，建的时候也能直接标
    assert_eq!(changed["important"], false);
    let (_, marked) = send(&state, "PATCH", &format!("{base}/{lower_id}"), Some(json!({"important": true}))).await;
    assert_eq!((marked["data"]["important"].clone(), marked["data"]["body"].as_str()), (json!(true), Some("改过了")), "{marked}");
    let (_, kept) = send(&state, "PATCH", &format!("{base}/{lower_id}"), Some(json!({"body": "又改了"}))).await;
    assert_eq!(kept["data"]["important"], true);
    let (_, again) = send(&state, "POST", &format!("/api/v1/documents/{other}/notes"), Some(json!({"pane": "source", "page": 1, "body": "x", "important": true}))).await;
    assert_eq!(again["data"]["important"], true, "{again}");

    // 别的书上看不到、改不了、删不了
    let elsewhere = format!("/api/v1/documents/{other}/notes/{lower_id}");
    assert_eq!(send(&state, "PATCH", &elsewhere, Some(json!({"body": "x"}))).await.0, StatusCode::NOT_FOUND);
    assert_eq!(send(&state, "DELETE", &elsewhere, None).await.0, StatusCode::NOT_FOUND);

    // 删：进回收站，列表里没有了，再删 404
    let (status, deleted) = send(&state, "DELETE", &format!("{base}/{lower_id}"), None).await;
    assert_eq!(status, StatusCode::OK, "{deleted}");
    assert_exact_object_keys(&deleted["data"], &contract, "NoteDeleteResultView", "deleted");
    assert_eq!(deleted["data"], json!({"note_id": lower_id, "deleted": true}));
    assert_eq!(send(&state, "DELETE", &format!("{base}/{lower_id}"), None).await.0, StatusCode::NOT_FOUND);
    let (_, listed) = send(&state, "GET", &base, None).await;
    assert_eq!(listed["data"]["notes"].as_array().unwrap().len(), 2);
    let _ = upper;
}

/// 改的时候带版本、旧正文（v56，2026-12-26）。
#[tokio::test]
async fn a_note_changed_elsewhere_is_not_overwritten_and_old_bodies_can_be_read() {
    let state = test_state("reader-notes-versions");
    let contract = contract(CONTRACT);
    let document = seed_document(&state, b"a book with note versions");
    let base = format!("/api/v1/documents/{document}/notes");
    let (_, note) = send(&state, "POST", &base, Some(json!({"pane": "source", "page": 1, "body": "第一稿"}))).await;
    let note = note["data"].clone();
    let one = format!("{base}/{}", note["note_id"].as_str().unwrap());

    let (status, versions) = send(&state, "GET", &format!("{one}/versions"), None).await;
    assert_eq!((status, versions["data"].clone()), (StatusCode::OK, json!({"versions": []})));

    let (status, second) = send(&state, "PATCH", &one, Some(json!({"body": "第二稿", "expected_revision": note["revision"]}))).await;
    assert_eq!(status, StatusCode::OK, "{second}");
    let second = second["data"].clone();
    assert_ne!(second["revision"], note["revision"]);

    let (status, refused) = send(&state, "PATCH", &one, Some(json!({"body": "另一台写的", "expected_revision": note["revision"]}))).await;
    assert_eq!(status, StatusCode::CONFLICT, "{refused}");
    let details = &refused["error"]["details"];
    assert_exact_object_keys(details, &contract, "NoteChangedDetails", "conflict");
    assert_eq!(details["reason"], "note_changed");
    assert_note(&details["note"], &contract, "conflict.note");
    assert_eq!(details["note"], second);

    let (_, versions) = send(&state, "GET", &format!("{one}/versions"), None).await;
    assert_exact_object_keys(&versions["data"], &contract, "NoteVersionListView", "versions");
    let listed = versions["data"]["versions"].as_array().unwrap();
    assert_eq!(listed.len(), 1);
    assert_exact_object_keys(&listed[0], &contract, "NoteVersionSummary", "versions[0]");
    assert_eq!((listed[0]["preview"].as_str(), listed[0]["chars"].as_u64(), &listed[0]["revision"]), (Some("第一稿"), Some(3), &note["revision"]));

    let version = format!("{one}/versions/{}", listed[0]["version_id"].as_str().unwrap());
    let (status, old) = send(&state, "GET", &version, None).await;
    assert_eq!(status, StatusCode::OK, "{old}");
    assert_exact_object_keys(&old["data"], &contract, "NoteVersionRecord", "version");
    assert_eq!((old["data"]["body"].as_str(), &old["data"]["note_id"]), (Some("第一稿"), &note["note_id"]));

    // 恢复就是写回去：版本回到原来那个
    let restore = json!({"body": old["data"]["body"], "expected_revision": second["revision"]});
    let (_, restored) = send(&state, "PATCH", &one, Some(restore)).await;
    assert_eq!(restored["data"]["revision"], note["revision"]);

    assert_eq!(send(&state, "GET", &format!("{one}/versions/nv-999"), None).await.0, StatusCode::NOT_FOUND);
    let other = seed_document(&state, b"another book");
    let elsewhere = format!("/api/v1/documents/{other}/notes/{}/versions", note["note_id"].as_str().unwrap());
    assert_eq!(send(&state, "GET", &elsewhere, None).await.0, StatusCode::NOT_FOUND);
}

#[tokio::test]
async fn bad_notes_are_refused() {
    let state = test_state("reader-notes-bad");
    let document = seed_document(&state, b"a book");
    let base = format!("/api/v1/documents/{document}/notes");
    for (body, why) in [
        (json!({"pane": "left", "page": 1, "body": "x"}), "pane"),
        (json!({"pane": "source", "page": 0, "body": "x"}), "page"),
        (json!({"pane": "source", "page": 1, "body": "   "}), "body"),
        (json!({"pane": "source", "page": 1, "body": "x".repeat(20_001)}), "body"),
        (json!({"pane": "source", "page": 1, "body": "x", "point": {"x": 1.5, "y": 0.2}}), "point"),
        (json!({"pane": "source", "page": 1, "body": "x", "item_id": "p1/../x"}), "item_id"),
        (json!({"pane": "source", "page": 1, "body": "x", "translation_version_id": "tv-not-this-book"}), "translation_version_id"),
        (json!({"pane": "source", "page": 1, "body": "x", "document_id": "other"}), "unknown field"),
    ] {
        let (status, payload) = send(&state, "POST", &base, Some(body)).await;
        assert_eq!(status, StatusCode::BAD_REQUEST, "{why}: {payload}");
    }
    let (status, _) = send(&state, "GET", "/api/v1/documents/no-such-book/notes", None).await;
    assert_eq!(status, StatusCode::NOT_FOUND);
    let (status, _) = send(&state, "POST", "/api/v1/documents/no-such-book/notes", Some(json!({"pane": "source", "page": 1, "body": "x"}))).await;
    assert_eq!(status, StatusCode::NOT_FOUND);
}
