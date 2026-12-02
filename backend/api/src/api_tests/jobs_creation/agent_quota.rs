//! AI 专用密钥交的任务按页额度（2026-12-02）：没超就开跑；超了单个上限或当天合计就挂起——状态仍是 queued、
//! 不发射、启动时不重新排队；用户同意才开跑；用户自己交的不计入。

use std::sync::{Arc, Mutex};

use crate::app::build_jobs_facade_with_launcher;
use crate::error::AppError;
use crate::models::domain::{now_iso, JobStatusKind, UploadRecord, WorkflowKind};
use crate::services::jobs::{AgentQuota, JobRuntimeLauncher, JobSubmitDeps, HOLD_DAILY_PAGES, HOLD_JOB_MAX_PAGES, JOB_NOT_HELD};
use crate::test_support::pdf::build_test_pdf_bytes;
use crate::AppState;

use super::{base_translation_input, submit_context, submit_input, test_state};

fn quota(daily_pages: u32, job_max_pages: u32) -> AgentQuota {
    AgentQuota { daily_pages, job_max_pages, local_date: "2026-12-02".to_string() }
}

/// 交任务用的依赖，发射的任务记在 `launched` 里。
fn agent_context<'a>(state: &'a AppState, quota: Option<AgentQuota>, launched: &Arc<Mutex<Vec<String>>>) -> JobSubmitDeps<'a> {
    let mut deps = submit_context(state);
    let sink = launched.clone();
    deps.launcher.runtime = JobRuntimeLauncher::new(Arc::new(move |job_id| sink.lock().unwrap().push(job_id)));
    deps.launcher.agent_quota = quota;
    deps
}

fn seed_upload(state: &AppState, upload_id: &str, page_count: u32) -> String {
    let upload_dir = state.config.uploads_dir.join(upload_id);
    std::fs::create_dir_all(&upload_dir).expect("create upload dir");
    let upload_path = upload_dir.join("input.pdf");
    std::fs::write(&upload_path, build_test_pdf_bytes()).expect("write upload pdf");
    let upload = UploadRecord {
        upload_id: upload_id.to_string(),
        filename: "input.pdf".to_string(),
        stored_path: upload_path.to_string_lossy().to_string(),
        bytes: std::fs::metadata(&upload_path).expect("metadata").len(),
        page_count,
        uploaded_at: now_iso(),
        developer_mode: false,
        content_hash: format!("hash-{upload_id}"),
    };
    state.db.save_upload_with_document(&upload).expect("save upload");
    upload_id.to_string()
}

fn book_input(upload_id: &str) -> crate::models::request::CreateJobInput {
    let mut input = base_translation_input(WorkflowKind::Book);
    input.source.upload_id = upload_id.to_string();
    input
}

#[test]
fn agent_jobs_within_quota_run_and_are_counted_users_are_not() {
    let state = test_state("agent-quota-within");
    let launched = Arc::new(Mutex::new(Vec::new()));
    let upload = seed_upload(&state, "up-agent-a", 30);

    let job = submit_input(&agent_context(&state, Some(quota(200, 100)), &launched), &book_input(&upload)).expect("submit");
    assert_eq!(job.status, JobStatusKind::Queued);
    assert_eq!(*launched.lock().unwrap(), vec![job.job_id.clone()], "没超就发射");
    let row = state.db.agent_submission(&job.job_id).unwrap().expect("记了账");
    assert_eq!((row.pages, row.hold_reason.as_deref(), row.local_date.as_str()), (30, None, "2026-12-02"));
    assert_eq!(state.db.agent_pages_on("2026-12-02").unwrap(), 30);

    // 用户自己交的：不记账、不受限
    let mine = submit_input(&agent_context(&state, None, &launched), &book_input(&upload)).expect("submit");
    assert_eq!(state.db.agent_submission(&mine.job_id).unwrap(), None);
    assert_eq!(state.db.agent_pages_on("2026-12-02").unwrap(), 30);
    assert_eq!(launched.lock().unwrap().len(), 2);
}

#[test]
fn over_quota_agent_jobs_are_held_and_run_only_after_approval() {
    let state = test_state("agent-quota-hold");
    let launched = Arc::new(Mutex::new(Vec::new()));
    let big = seed_upload(&state, "up-agent-big", 150);
    let small = seed_upload(&state, "up-agent-small", 60);

    // 单个任务超了上限
    let held = submit_input(&agent_context(&state, Some(quota(200, 100)), &launched), &book_input(&big)).expect("submit");
    assert_eq!(held.status, JobStatusKind::Queued, "照建、状态仍是排队");
    assert!(launched.lock().unwrap().is_empty(), "挂着不发射");
    let row = state.db.agent_submission(&held.job_id).unwrap().unwrap();
    assert_eq!((row.pages, row.hold_reason.as_deref()), (150, Some(HOLD_JOB_MAX_PAGES)));
    assert!(
        !state.db.list_stuck_queued_job_ids().unwrap().contains(&held.job_id),
        "启动时、巡检时不把挂着的当成卡住的拉起来"
    );
    assert_eq!(state.db.agent_pages_on("2026-12-02").unwrap(), 0, "挂着的不算当天用量");

    // 当天合计：60 + 60 > 100 时第二个挂起
    let first = submit_input(&agent_context(&state, Some(quota(100, 0)), &launched), &book_input(&small)).expect("submit");
    let second = submit_input(&agent_context(&state, Some(quota(100, 0)), &launched), &book_input(&small)).expect("submit");
    assert_eq!(*launched.lock().unwrap(), vec![first.job_id.clone()]);
    let row = state.db.agent_submission(&second.job_id).unwrap().unwrap();
    assert_eq!(row.hold_reason.as_deref(), Some(HOLD_DAILY_PAGES));
    assert_eq!(row.hold_detail.as_deref(), Some(r#"{"limit":100,"used_today":60}"#));

    // 0 是不限
    let unlimited = submit_input(&agent_context(&state, Some(quota(0, 0)), &launched), &book_input(&big)).expect("submit");
    assert!(launched.lock().unwrap().contains(&unlimited.job_id));

    // 详情、列表、提交结果都带 hold
    let sink = launched.clone();
    let facade = build_jobs_facade_with_launcher(&state, JobRuntimeLauncher::new(Arc::new(move |job_id| sink.lock().unwrap().push(job_id))));
    let detail = crate::services::jobs::JobQueries::new(state.db.as_ref(), &state.config.data_root)
        .job_detail_view("http://test", &second.job_id)
        .unwrap();
    let hold = detail.hold.expect("详情带 hold");
    assert_eq!((hold.reason.as_str(), hold.pages, hold.limit, hold.used_today), (HOLD_DAILY_PAGES, 60, 100, 60));
    let list = crate::services::jobs::JobQueries::new(state.db.as_ref(), &state.config.data_root)
        .list_jobs_view("http://test", &serde_json::from_value(serde_json::json!({ "include_live_stage": false })).unwrap())
        .unwrap();
    let held_in_list: Vec<&str> =
        list.items.iter().filter(|item| item.hold.is_some()).map(|item| item.job_id.as_str()).collect();
    assert_eq!(held_in_list.len(), 2, "{held_in_list:?}");
    let first_in_list = list.items.iter().find(|item| item.job_id == first.job_id).unwrap();
    assert!(first_in_list.hold.is_none());
    let json = serde_json::to_value(first_in_list).unwrap();
    assert!(json.get("hold").is_none(), "没挂着整个键不出现");

    // 用户同意：清掉挂起、开跑、计入当天；再同意一次 409
    let approved = facade.approve_submission("http://test", &second.job_id).expect("approve");
    assert!(approved.hold.is_none());
    assert!(launched.lock().unwrap().contains(&second.job_id));
    let row = state.db.agent_submission(&second.job_id).unwrap().unwrap();
    assert!(row.hold_reason.is_none() && row.approved_at.is_some());
    assert_eq!(state.db.agent_pages_on("2026-12-02").unwrap(), 120 + 150);
    match facade.approve_submission("http://test", &second.job_id) {
        Err(AppError::Reasoned { reason, .. }) => assert_eq!(reason, JOB_NOT_HELD),
        other => panic!("expected 409 job_not_held, got {other:?}"),
    }

    // 没挂着的、不存在的
    assert!(facade.approve_submission("http://test", &first.job_id).is_err());
    assert!(matches!(facade.approve_submission("http://test", "job-missing"), Err(AppError::NotFound(_))));

    // 任务删了，记账行跟着没
    state.db.delete_job(&held.job_id).unwrap();
    assert_eq!(state.db.agent_submission(&held.job_id).unwrap(), None);
}
