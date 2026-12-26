//! 阅读页笔记（2026-11-29，书库条目模型第 5c 步，数据库 v48）：按书列、建、改、删，看一条的旧正文（v56）。业务逻辑在书库包的 `notes.rs`。

use axum::extract::State;
use axum::Json;

use crate::error::AppError;
use crate::models::api::{
    ApiResponse, CreateNoteInput, NoteDeleteResultView, NoteListView, NoteRecord, NoteVersionListView, NoteVersionRecord, PatchNoteInput,
};
use crate::routes::common::{ok_json, run_library_blocking, ApiJson, ApiPath};
use crate::services::library::{
    create_note_view, delete_note_view, get_note_version_view, list_note_versions_view, list_notes_view, patch_note_view,
};
use crate::AppState;

type Reply<T> = Result<Json<ApiResponse<T>>, AppError>;

pub async fn list_notes_route(State(state): State<AppState>, ApiPath(document_id): ApiPath<String>) -> Reply<NoteListView> {
    Ok(ok_json(run_library_blocking(&state, move |library| list_notes_view(library, &document_id)).await?))
}

pub async fn create_note_route(
    State(state): State<AppState>,
    ApiPath(document_id): ApiPath<String>,
    ApiJson(payload): ApiJson<CreateNoteInput>,
) -> Reply<NoteRecord> {
    Ok(ok_json(run_library_blocking(&state, move |library| create_note_view(library, &document_id, &payload)).await?))
}

pub async fn patch_note_route(
    State(state): State<AppState>,
    ApiPath((document_id, note_id)): ApiPath<(String, String)>,
    ApiJson(payload): ApiJson<PatchNoteInput>,
) -> Reply<NoteRecord> {
    Ok(ok_json(run_library_blocking(&state, move |library| patch_note_view(library, &document_id, &note_id, &payload)).await?))
}

pub async fn delete_note_route(
    State(state): State<AppState>,
    ApiPath((document_id, note_id)): ApiPath<(String, String)>,
) -> Reply<NoteDeleteResultView> {
    Ok(ok_json(run_library_blocking(&state, move |library| delete_note_view(library, &document_id, &note_id)).await?))
}

pub async fn list_note_versions_route(
    State(state): State<AppState>,
    ApiPath((document_id, note_id)): ApiPath<(String, String)>,
) -> Reply<NoteVersionListView> {
    Ok(ok_json(run_library_blocking(&state, move |library| list_note_versions_view(library, &document_id, &note_id)).await?))
}

pub async fn get_note_version_route(
    State(state): State<AppState>,
    ApiPath((document_id, note_id, version_id)): ApiPath<(String, String, String)>,
) -> Reply<NoteVersionRecord> {
    Ok(ok_json(run_library_blocking(&state, move |library| get_note_version_view(library, &document_id, &note_id, &version_id)).await?))
}
