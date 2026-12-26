//! 手机版（2026-12-26）：从一个翻好的任务里挑几页，建一个渲染任务交给重排 agent，排成手机上看的单栏 PDF。
//! **会调模型，花用户自己 key 的钱。** 做一次花一次：不能续跑、重试、原地重排，要再做就再建一个。

use serde::Deserialize;

use retainpdf_api_base::error::AppError;
use retainpdf_api_base::job_loading::load_job_or_404;
use retainpdf_core::models::domain::{JobSnapshot, JobStatusKind, TranslationConnection, WorkflowKind};
use retainpdf_core::models::request::{CreateJobInput, PhoneInput};
use retainpdf_data::credentials::resolve_credential;

use crate::facade::JobsFacade;
use crate::lifecycle::creation::{connection_unavailable, submit_job, subscription_not_supported, NewJob};
use crate::views::JobSubmissionView;

/// 用哪个存好的连接，字段和翻译请求（`translation`）的同名。只有凭据编号，不收密钥。也是接口请求里的 `connection`。
#[derive(Debug, Clone, PartialEq, Eq, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct PhoneLayoutConnection {
    pub credential_ref: String,
    pub model: String,
    pub base_url: String,
    /// 不给按翻译任务的默认值。
    #[serde(default)]
    pub api_protocol: String,
    #[serde(default)]
    pub thinking: String,
}

impl JobsFacade<'_> {
    /// `source_job_id` 是书里翻好这几页的那个任务。`connection` 不给就用它翻译时的连接。走订阅的 409
    /// `subscription_not_supported`，存好的 key 不在了的 409 `connection_unavailable`，都要用户另选一个。
    pub fn create_phone_layout_submission(
        &self,
        base_url: &str,
        source_job_id: &str,
        phone: &PhoneInput,
        connection: Option<&PhoneLayoutConnection>,
        document_id: &str,
    ) -> Result<JobSubmissionView, AppError> {
        let source_job = load_job_or_404(self.command.db, source_job_id)?;
        let connection = match connection {
            Some(connection) if self.has_credential(&connection.credential_ref) => connection.clone(),
            Some(_) => return Err(connection_unavailable("the chosen connection's saved API key does not exist; choose another credential_ref")),
            None => self.translated_with(&source_job)?,
        };
        let mut request = CreateJobInput { workflow: WorkflowKind::Render, ..Default::default() };
        request.source.artifact_job_id = source_job.job_id.clone();
        request.render.phone = Some(phone.clone());
        let translation = &mut request.translation;
        translation.credential_ref = connection.credential_ref;
        translation.model = connection.model;
        translation.base_url = connection.base_url;
        // 空的按任务的默认值（空串过不了参数检查）。
        if !connection.api_protocol.trim().is_empty() {
            translation.api_protocol = connection.api_protocol;
        }
        if !connection.thinking.trim().is_empty() {
            translation.thinking = connection.thinking;
        }
        let job = submit_job(&self.command.submit, NewJob::new(request).phone_layout_of(document_id))?;
        Ok(self.build_submission_view(base_url, &job, JobStatusKind::Queued, WorkflowKind::Render))
    }

    fn has_credential(&self, credential_ref: &str) -> bool {
        resolve_credential(self.command.control.data_root, credential_ref, "translation_api_key").is_ok()
    }

    /// 这几页翻译时用的连接。来源是重新排版的任务时（它不留密钥），往上找到翻译它的那个。
    fn translated_with(&self, source: &JobSnapshot) -> Result<PhoneLayoutConnection, AppError> {
        const MAX_CHAIN: usize = 16;
        let mut job = source.clone();
        for _ in 0..MAX_CHAIN {
            let parent = (job.workflow == WorkflowKind::Render && !job.uses_subscription()).then(|| job.source_job_id()).flatten();
            let Some(parent) = parent.filter(|id| *id != job.job_id) else { break };
            match self.command.db.get_job(parent) {
                Ok(found) => job = found,
                Err(_) => break,
            }
        }
        match job.translation_connection() {
            Some(TranslationConnection::Subscription) => Err(subscription_not_supported()),
            Some(TranslationConnection::OwnKey { credential_ref, model, base_url, api_protocol, thinking, .. })
                if self.has_credential(credential_ref) =>
            {
                Ok(PhoneLayoutConnection {
                    credential_ref: credential_ref.to_string(),
                    model: model.to_string(),
                    base_url: base_url.to_string(),
                    api_protocol: api_protocol.to_string(),
                    thinking: thinking.to_string(),
                })
            }
            _ => Err(connection_unavailable(
                "the saved API key these pages were translated with is gone; choose another connection with its credential_ref",
            )),
        }
    }
}
