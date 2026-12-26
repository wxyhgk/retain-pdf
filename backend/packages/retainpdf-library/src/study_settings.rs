//! 学习版的设置（2026-12-26，数据库 v57）：翻完自动生成的开关。照着做的是 rust_api 的后台循环 `app/study_auto.rs`。
//! 方案 docs/ops/planning/study-version/20261226-自动生成的开关.md，契约 `library-documents.v1`。

use retainpdf_api_base::error::AppError;
use retainpdf_data::db::StudySettingsRecord;
use serde::Deserialize;

use crate::LibraryDeps;

/// `PATCH /study-settings`：给了的才改。
#[derive(Debug, Default, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct PatchStudySettingsInput {
    #[serde(default)]
    pub auto_generate: Option<bool>,
}

pub fn get_study_settings_view(deps: &LibraryDeps<'_>) -> Result<StudySettingsRecord, AppError> {
    Ok(deps.db.study_settings()?)
}

pub fn patch_study_settings_view(deps: &LibraryDeps<'_>, payload: &PatchStudySettingsInput) -> Result<StudySettingsRecord, AppError> {
    match payload.auto_generate {
        Some(enabled) => Ok(deps.db.set_study_auto_generate(enabled)?),
        None => get_study_settings_view(deps),
    }
}
