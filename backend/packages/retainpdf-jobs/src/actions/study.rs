//! 学习版（英语学习，2026-12-25）：从一个翻好的任务建一个渲染任务，渲染前按词典把一部分中文词换成英文。
//! 不调模型、不花钱。换词在渲染进程里做（Python `retainpdf_pipeline/study`）。

use retainpdf_api_base::error::AppError;
use retainpdf_api_base::job_loading::load_job_or_404;
use retainpdf_core::models::request::StudyInput;

use crate::actions::stage_retry_request::build_retry_request;
use crate::facade::JobsFacade;
use crate::lifecycle::launcher::VersionLink;
use crate::views::{JobSubmissionView, RetryStageKind};

impl JobsFacade<'_> {
    /// `source_job_id` 是书里的一个翻译任务（或它的重新排版），不能是学习版。排版设置照抄它的。
    pub fn create_study_submission(
        &self,
        base_url: &str,
        source_job_id: &str,
        study: &StudyInput,
        document_id: &str,
        version: VersionLink<'_>,
    ) -> Result<JobSubmissionView, AppError> {
        let source_job = load_job_or_404(self.command.db, source_job_id)?;
        if source_job.study_options().is_some() {
            return Err(AppError::bad_request("a study version cannot be made from another study version"));
        }
        let mut request = build_retry_request(&source_job, &RetryStageKind::Render)?;
        // 换词和排版都不联网：不带任何密钥和凭据编号。
        request.ocr.credential_ref.clear();
        request.ocr.mineru_token.clear();
        request.ocr.paddle_token.clear();
        let translation = &mut request.translation;
        translation.api_key.clear();
        translation.credential_ref.clear();
        translation.reviewer_api_key.clear();
        translation.reviewer_credential_ref.clear();
        translation.execution_connection = None;
        request.render.study = Some(study.clone());
        self.create_document_submission_in_version(base_url, &request, document_id, version)
    }
}
