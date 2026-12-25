//! 阅读页选中高亮（2026-12-03，数据库 v50）：按书列、划、标成重点、删。业务逻辑在书库包的 `highlights.rs`。

use axum::extract::State;
use axum::Json;

use crate::error::AppError;
use crate::models::api::{ApiResponse, CreateHighlightInput, HighlightDeleteResultView, HighlightListView, HighlightRecord, PatchHighlightInput};
use crate::routes::common::{ok_json, run_library_blocking, ApiJson, ApiPath};
use crate::services::library::{create_highlight_view, delete_highlight_view, list_highlights_view, patch_highlight_view};
use crate::AppState;

type Reply<T> = Result<Json<ApiResponse<T>>, AppError>;

pub async fn list_highlights_route(State(state): State<AppState>, ApiPath(document_id): ApiPath<String>) -> Reply<HighlightListView> {
    Ok(ok_json(run_library_blocking(&state, move |library| list_highlights_view(library, &document_id)).await?))
}

pub async fn create_highlight_route(
    State(state): State<AppState>,
    ApiPath(document_id): ApiPath<String>,
    ApiJson(payload): ApiJson<CreateHighlightInput>,
) -> Reply<HighlightRecord> {
    Ok(ok_json(run_library_blocking(&state, move |library| create_highlight_view(library, &document_id, &payload)).await?))
}

pub async fn patch_highlight_route(
    State(state): State<AppState>,
    ApiPath((document_id, highlight_id)): ApiPath<(String, String)>,
    ApiJson(payload): ApiJson<PatchHighlightInput>,
) -> Reply<HighlightRecord> {
    Ok(ok_json(run_library_blocking(&state, move |library| patch_highlight_view(library, &document_id, &highlight_id, &payload)).await?))
}

pub async fn delete_highlight_route(
    State(state): State<AppState>,
    ApiPath((document_id, highlight_id)): ApiPath<(String, String)>,
) -> Reply<HighlightDeleteResultView> {
    Ok(ok_json(run_library_blocking(&state, move |library| delete_highlight_view(library, &document_id, &highlight_id)).await?))
}
