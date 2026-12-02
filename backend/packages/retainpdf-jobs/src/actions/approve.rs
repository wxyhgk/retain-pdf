//! 用户同意 AI 交的、超了额度挂着的任务开跑（`POST /jobs/{job_id}/actions/approve`，2026-12-02）。
//! AI 专用密钥调不了这个接口（登记表里不写 `agent`）。规则见 `lifecycle/creation/agent_quota.rs`。

use retainpdf_api_base::error::AppError;

use crate::facade::JobsFacade;
use crate::lifecycle::creation::approve_held_job;
use crate::views::JobSubmissionView;

impl<'a> JobsFacade<'a> {
    pub fn approve_submission(&self, base_url: &str, job_id: &str) -> Result<JobSubmissionView, AppError> {
        let job = approve_held_job(&self.command.submit.launcher, job_id)?;
        Ok(self.build_submission_view(base_url, &job, job.status.clone(), job.workflow.clone()))
    }
}
