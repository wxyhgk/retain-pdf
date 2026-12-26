//! 学习版的英文词，点过几次、见过几次（2026-12-25，数据库 v54），业务逻辑在书库包的 `study_words.rs`；
//! 学习版的设置（2026-12-26，v57），在 `study_settings.rs`。

use axum::extract::State;
use axum::Json;

use crate::error::AppError;
use crate::models::api::{
    ApiResponse, ListStudyWordClicksQuery, ListStudyWordsQuery, PatchStudySettingsInput, RecordStudyWordsInput, StudySettingsRecord,
    StudyWordClickListView, StudyWordListView, StudyWordsRecorded,
};
use crate::routes::common::{ok_json, run_library_blocking, ApiJson, ApiPath, ApiQuery};
use crate::services::library::{
    get_study_settings_view, list_study_word_clicks_view, list_study_words_view, patch_study_settings_view, record_study_words_view,
};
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

pub async fn get_study_settings_route(State(state): State<AppState>) -> Reply<StudySettingsRecord> {
    Ok(ok_json(run_library_blocking(&state, get_study_settings_view).await?))
}

pub async fn patch_study_settings_route(
    State(state): State<AppState>,
    ApiJson(payload): ApiJson<PatchStudySettingsInput>,
) -> Reply<StudySettingsRecord> {
    Ok(ok_json(run_library_blocking(&state, move |library| patch_study_settings_view(library, &payload)).await?))
}
