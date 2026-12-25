use retainpdf_api_base::error::AppError;
use crate::lifecycle::creation::price_to_continue;
use crate::views::{JobResumePlanView, ResumeSubscriptionCharge};
use retainpdf_core::models::domain::{JobSnapshot, WorkflowKind};
use retainpdf_data::db::Db;
use crate::actions::stage_plan::resume_plan;
use crate::actions::streamed_ocr_artifacts::with_streamed_ocr_artifacts;
use retainpdf_api_base::job_loading::load_supported_job;
use crate::query::JobQueries;

impl JobQueries<'_> {
    pub fn resume_plan_view(&self, job_id: &str) -> Result<JobResumePlanView, AppError> {
        let job = load_supported_job(self.db, self.data_root, job_id)?;
        let mut view = build_resume_plan_view(self.db, &job, self.data_root);
        // 原地重渲染不调模型，不扣。
        if view.can_resume && view.resume_workflow == Some(WorkflowKind::Book) {
            view.subscription_charge = price_to_continue(self.db, self.data_root, &job).map(|price| ResumeSubscriptionCharge {
                credits: price.credits,
                already_charged: price.already_charged,
                full_price: price.full_price,
                settling: price.settling,
            });
        }
        Ok(view)
    }
}

/// 父任务记录里没有 OCR 结果、OCR 子任务有时，按补上以后的判（只在内存里补；真续跑时 `rerun` 写回）。
pub(crate) fn build_resume_plan_view(
    db: &Db,
    job: &JobSnapshot,
    data_root: &std::path::Path,
) -> JobResumePlanView {
    let plan = resume_plan(&with_streamed_ocr_artifacts(db, job.clone()), data_root);
    JobResumePlanView {
        can_resume: plan.can_resume,
        job_id: job.job_id.clone(),
        from_stage: plan.from_stage,
        resume_workflow: plan.resume_workflow,
        reuses_artifacts: plan.reuses_artifacts,
        reruns_stages: plan.reruns_stages,
        reason: plan.reason,
        reason_code: plan.reason_code,
        subscription_charge: None,
    }
}
