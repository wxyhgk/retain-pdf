
use crate::views::JobSubmissionView;
use retainpdf_core::models::domain::{JobSnapshot, JobStatusKind, WorkflowKind};

use crate::support::build_submission_view;
use crate::deps::{CommandJobsDeps, QueryJobsDeps};

#[derive(Clone)]
pub struct JobsFacade<'a> {
    pub(crate) command: CommandJobsDeps<'a>,
    pub(crate) query: QueryJobsDeps<'a>,
}

impl<'a> JobsFacade<'a> {
    pub(crate) fn new(command: CommandJobsDeps<'a>, query: QueryJobsDeps<'a>) -> Self {
        Self { command, query }
    }

    pub(crate) fn build_submission_view(
        &self,
        base_url: &str,
        job: &JobSnapshot,
        status: JobStatusKind,
        workflow: WorkflowKind,
    ) -> JobSubmissionView {
        let mut view = build_submission_view(job, status, workflow, base_url);
        view.hold = crate::lifecycle::creation::job_hold(self.command.db, &job.job_id);
        view
    }

    /// 这次提交是 AI 专用密钥发的：新任务按页额度记账，超了挂起不开跑（2026-12-02）。
    pub fn submitted_by_agent(mut self, quota: crate::AgentQuota) -> Self {
        self.command.submit.launcher.agent_quota = Some(quota);
        self
    }
}

pub fn build_jobs_facade<'a>(
    command: CommandJobsDeps<'a>,
    query: QueryJobsDeps<'a>,
) -> JobsFacade<'a> {
    JobsFacade::new(command, query)
}
