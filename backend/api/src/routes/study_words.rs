//! 学习版的英文词，点过几次、见过几次（2026-12-25，数据库 v54）。业务逻辑在书库包的 `study_words.rs`。

use axum::extract::State;
use axum::Json;

use crate::error::AppError;
use crate::models::api::{
    ApiResponse, ListStudyWordClicksQuery, ListStudyWordsQuery, RecordStudyWordsInput, StudyWordClickListView, StudyWordListView,
    StudyWordsRecorded,
};
use crate::routes::common::{ok_json, run_library_blocking, ApiJson, ApiPath, ApiQuery};
use crate::services::library::{list_study_word_clicks_view, list_study_words_view, record_study_words_view};
use crate::AppState;

type Reply<T> = Result<Json<ApiResponse<T>>, AppError>;

pub async fn record_study_words_route(
    State(state): State<AppState>,
    ApiPath(document_id): ApiPath<String>,
    ApiJson(payload): ApiJson<RecordStudyWordsInput>,
) -> Reply<StudyWordsRecorded> {
    Ok(ok_json(run_library_blocking(&state, move |library| record_study_words_view(library, &document_id, &payload)).await?))
}

pub async fn list_study_words_route(
    State(state): State<AppState>,
    ApiQuery(query): ApiQuery<ListStudyWordsQuery>,
) -> Reply<StudyWordListView> {
    Ok(ok_json(run_library_blocking(&state, move |library| list_study_words_view(library, &query)).await?))
}

pub async fn list_study_word_clicks_route(
    State(state): State<AppState>,
    ApiQuery(query): ApiQuery<ListStudyWordClicksQuery>,
) -> Reply<StudyWordClickListView> {
    Ok(ok_json(run_library_blocking(&state, move |library| list_study_word_clicks_view(library, &query)).await?))
}
