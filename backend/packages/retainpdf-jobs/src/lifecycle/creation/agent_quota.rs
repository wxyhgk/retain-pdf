//! AI 专用密钥交的任务按页额度（2026-12-02，方案 `ai-data-access/20261202-用户定：AI超额的任务挂起.md`）。
//!
//! - 只管 AI 交的新任务（路由见到 `Principal::agent()` 才调 [`crate::JobsFacade::submitted_by_agent`]）；用户自己交的不受限、不计入。
//! - 页数和多用户版按页计费同一个算法（`retainpdf_accounts::billable_pages`）。续跑也按整份选页算，偏多不偏少。
//! - 超了单个任务的上限（`job_max_pages`），或加上它当天合计超了（`daily_pages`）：任务照建、状态仍是 `queued`，
//!   记下挂起原因、不发射；启动时、巡检时也不重新排队（`list_stuck_queued_job_ids` 排除）。用户同意（`approve_held_job`）才开跑。
//! - 当天 = 后端本地日期（路由给）；当天用了多少 = 没挂着的、任务还在的合计。两个请求同时来可能都过，这是给守规矩的 AI 记账，不是精确配额。
//! - 记账行先于任务落库写：挂起的任务一落库，别处拉起排队任务时就看得到它挂着。

use std::collections::HashMap;

use retainpdf_api_base::error::AppError;
use retainpdf_core::models::domain::{now_iso, JobSnapshot};
use retainpdf_data::db::{AgentSubmission, Db};
use serde_json::json;

use crate::views::JobHoldView;

/// 单个任务的页数超了上限。
pub const HOLD_JOB_MAX_PAGES: &str = "agent_job_max_pages";
/// 加上它当天合计超了。
pub const HOLD_DAILY_PAGES: &str = "agent_daily_pages";

/// 这次提交用的额度。0 是不限。
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct AgentQuota {
    pub daily_pages: u32,
    pub job_max_pages: u32,
    /// 后端本地日期 `YYYY-MM-DD`。
    pub local_date: String,
}

fn storage_error(error: anyhow::Error) -> AppError {
    AppError::internal(format!("agent quota storage failed: {error:#}"))
}

/// 这个任务按页算几页。定不了价（找不到上传）的算 0。
fn job_pages(db: &Db, job: &JobSnapshot) -> Result<i64, AppError> {
    let source = db
        .billing_source(job.source_upload_id(), job.source_job_id().unwrap_or(""))
        .map_err(storage_error)?;
    Ok(source.map_or(0, |source| i64::from(retainpdf_accounts::billable_pages(&job.request_payload, source.page_count))))
}

/// 算好这一行（还没写库）：挂不挂、为什么。
pub(crate) fn plan(db: &Db, quota: &AgentQuota, job: &JobSnapshot) -> Result<AgentSubmission, AppError> {
    let pages = job_pages(db, job)?;
    let used_today = db.agent_pages_on(&quota.local_date).map_err(storage_error)?;
    let job_max = i64::from(quota.job_max_pages);
    let daily = i64::from(quota.daily_pages);
    let hold = if job_max > 0 && pages > job_max {
        Some((HOLD_JOB_MAX_PAGES, job_max))
    } else if daily > 0 && used_today + pages > daily {
        Some((HOLD_DAILY_PAGES, daily))
    } else {
        None
    };
    Ok(AgentSubmission {
        job_id: job.job_id.clone(),
        pages,
        local_date: quota.local_date.clone(),
        submitted_at: now_iso(),
        hold_reason: hold.map(|(reason, _)| reason.to_string()),
        hold_detail: hold.map(|(_, limit)| json!({ "limit": limit, "used_today": used_today }).to_string()),
        approved_at: None,
    })
}

fn hold_view(row: AgentSubmission) -> Option<JobHoldView> {
    let reason = row.hold_reason?;
    let detail: serde_json::Value = row.hold_detail.as_deref().and_then(|text| serde_json::from_str(text).ok()).unwrap_or_default();
    let number = |key: &str| detail.get(key).and_then(serde_json::Value::as_i64).unwrap_or(0);
    Some(JobHoldView {
        reason,
        pages: row.pages,
        limit: number("limit"),
        used_today: number("used_today"),
        local_date: row.local_date,
    })
}

/// 这个任务挂着没有（读不了库当作没挂着：只是少显示一个提示，挂着的任务照样不会开跑）。
pub(crate) fn job_hold(db: &Db, job_id: &str) -> Option<JobHoldView> {
    db.agent_submission(job_id).ok().flatten().and_then(hold_view)
}

/// 一批任务里挂着的，按任务编号。
pub(crate) fn job_holds(db: &Db, job_ids: &[&str]) -> HashMap<String, JobHoldView> {
    db.held_agent_submissions(job_ids)
        .unwrap_or_default()
        .into_iter()
        .filter_map(|row| {
            let job_id = row.job_id.clone();
            hold_view(row).map(|view| (job_id, view))
        })
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    fn row(reason: Option<&str>, detail: Option<&str>) -> AgentSubmission {
        AgentSubmission {
            job_id: "job-1".into(),
            pages: 120,
            local_date: "2026-12-02".into(),
            submitted_at: "t".into(),
            hold_reason: reason.map(str::to_string),
            hold_detail: detail.map(str::to_string),
            approved_at: None,
        }
    }

    #[test]
    fn only_held_rows_become_a_hold_view() {
        assert_eq!(hold_view(row(None, None)), None);
        let view = hold_view(row(Some(HOLD_DAILY_PAGES), Some(r#"{"limit":200,"used_today":150}"#))).unwrap();
        assert_eq!(
            view,
            JobHoldView {
                reason: HOLD_DAILY_PAGES.into(),
                pages: 120,
                limit: 200,
                used_today: 150,
                local_date: "2026-12-02".into(),
            }
        );
        // 说明写坏了也照样报挂着
        assert_eq!(hold_view(row(Some(HOLD_JOB_MAX_PAGES), Some("not json"))).unwrap().limit, 0);
    }
}
