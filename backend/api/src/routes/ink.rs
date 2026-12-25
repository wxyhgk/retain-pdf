//! 阅读页手写笔迹（2026-12-25，数据库 v53）：按书列、成批存改动。业务逻辑在书库包的 `ink.rs`。

use axum::extract::State;
use axum::Json;

use crate::error::AppError;
use crate::models::api::{ApiResponse, InkChanged, InkChangesInput, InkPageView, ListInkQuery};
use crate::routes::common::{ok_json, run_library_blocking, ApiJson, ApiPath, ApiQuery};
use crate::services::library::{change_ink_view, list_ink_view};
use crate::AppState;

type Reply<T> = Result<Json<ApiResponse<T>>, AppError>;

pub async fn list_ink_route(
    State(state): State<AppState>,
    ApiPath(document_id): ApiPath<String>,
    ApiQuery(query): ApiQuery<ListInkQuery>,
) -> Reply<InkPageView> {
    Ok(ok_json(run_library_blocking(&state, move |library| list_ink_view(library, &document_id, &query)).await?))
}

pub async fn change_ink_route(
    State(state): State<AppState>,
    ApiPath(document_id): ApiPath<String>,
    ApiJson(payload): ApiJson<InkChangesInput>,
) -> Reply<InkChanged> {
    Ok(ok_json(run_library_blocking(&state, move |library| change_ink_view(library, &document_id, payload)).await?))
}
