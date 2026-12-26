use crate::models::domain::{JobRuntimeState, JobSnapshot};

mod active_job;
mod artifact_requirements;
mod cancel_registry;
mod domain_prewarm;
mod driver_registry;
mod driverless_sweep;
mod execution_queue;
mod lifecycle;
mod ocr_flow;
mod ocr_stream;
mod phone_layout;
mod pipeline_plan;
mod process_contract;
mod process_runner;
mod render_flow;
mod render_flow_artifacts;
mod render_prepare;
mod revision_publication;
mod runtime_credentials;
mod runtime_deps;
mod runtime_state;
mod shutdown_workers;
mod source_document;
mod stage_contract;
mod startup_recovery;
mod stdout_parser;
mod translation_flow;
mod worker_identity;
mod worker_process;

#[cfg(test)]
mod test_support;

pub use source_document::{adopt_job_source_document, adopt_unlinked_job_sources};
pub use cancel_registry::{clear_cancel_request_with_registry, request_cancel_with_registry};
pub use driver_registry::JobDriverRegistry;
pub use driverless_sweep::{
    recover_jobs_after_database_restore, spawn_driverless_job_sweeper, sweep_driverless_jobs,
    DRIVERLESS_GRACE_SECS, DRIVERLESS_SWEEP_INTERVAL_SECS,
};
pub use lifecycle::{fail_unlaunched_job, launch_job, spawn_job};
pub(crate) use process_runner::{execute_process_job, execute_process_job_stage, ProcessStageKind};
pub use runtime_deps::{JobPersistDeps, ProcessRuntimeDeps};
// 锁本身在数据库包里：换掉损坏的库文件之前也要看它（`retainpdf-db` 的 `backup/damaged.rs`，2026-12-24 挪过去）。
pub use retainpdf_data::db::runtime_owner::{acquire_runtime_owner_lock, runtime_owner_lock_path, RuntimeOwnerLock};
pub(crate) use runtime_state::{
    attach_job_paths, attach_job_provider_failure, clear_canceled_runtime_artifacts,
    clear_job_failure, job_artifacts_mut, ocr_provider_diagnostics_mut, refresh_job_failure,
    register_job_retry, sync_runtime_state,
};
pub use stage_contract::{
    translation_artifacts_are_ready, translation_checkpoint_candidate_is_ready,
};
pub use shutdown_workers::{
    stop_owned_workers_after_runtime_shutdown, terminate_running_workers_on_shutdown,
};
pub use startup_recovery::reconcile_stale_running_jobs;
pub use startup_recovery::requeue_stuck_queued_jobs;
pub use worker_process::{
    configure_child_process, terminate_job_process_tree_blocking, worker_process_exists,
};
pub use worker_process::{terminate_child_process_tree, terminate_job_process_tree};
pub use worker_identity::{
    classify_process_record, classify_recorded_worker, recorded_worker_is_ours,
    registered_running_worker, RecordedWorker,
};

pub(crate) fn format_error_chain(err: &anyhow::Error) -> String {
    let causes: Vec<String> = err
        .chain()
        .map(|cause| cause.to_string().trim().to_string())
        .filter(|cause| !cause.is_empty())
        .collect();
    if causes.is_empty() {
        return "unknown error".to_string();
    }
    if causes.len() == 1 {
        return causes[0].clone();
    }
    let mut message = causes[0].clone();
    message.push_str("\nCaused by:");
    for cause in causes.iter().skip(1) {
        message.push_str("\n- ");
        message.push_str(cause);
    }
    message
}

pub(crate) trait LogAppend {
    fn push_job_log(&mut self, line: &str);
}

impl LogAppend for JobSnapshot {
    fn push_job_log(&mut self, line: &str) {
        self.append_log(line);
    }
}

impl LogAppend for JobRuntimeState {
    fn push_job_log(&mut self, line: &str) {
        self.append_log(line);
    }
}

fn append_error_chain_log<T: LogAppend>(job: &mut T, err: &anyhow::Error) {
    for (idx, cause) in err.chain().enumerate() {
        let text = cause.to_string().trim().to_string();
        if text.is_empty() {
            continue;
        }
        if idx == 0 {
            job.push_job_log(&format!("ERROR: {text}"));
        } else {
            job.push_job_log(&format!("CAUSE[{idx}]: {text}"));
        }
    }
}
