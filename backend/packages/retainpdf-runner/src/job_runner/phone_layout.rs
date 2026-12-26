//! 手机版（`render.phone`，2026-12-26）在运行时这一侧的规矩。
//!
//! 它走渲染任务，但每跑一次都调模型、花用户自己 key 的钱，做到一半也接不上，所以**一个任务只跑一次**：
//!
//! - 起进程前查一遍（[`launch_refusal`]）：开始过的、走订阅的、取不到密钥的都按失败收尾，不起进程。
//!   重启后重新发射、巡检、从备份恢复，走的都是这一道门。
//! - 重启时发现它做到一半（[`settle_interrupted`]）：成品登记过算成功，否则失败，不放回队列。

use std::path::Path;

use retainpdf_core::job_failure_catalogue::recovery_for_phone_layout;
use retainpdf_data::credentials::resolve_credential;

use crate::db::Db;
use crate::models::domain::{now_iso, JobArtifacts, JobFailureInfo, JobRecord, JobSnapshot, JobStatusKind};
use crate::storage_paths::JobPaths;

/// 工作目录和做完后留下的报告，名字同 `runtime/pipeline/phone_layout.py`。
const WORK_DIR_NAME: &str = "phone";
const REPORT_FILE_NAME: &str = "phone-layout.v1.json";
const PIPELINE_SUMMARY_FILE_NAME: &str = "pipeline_summary.json";

/// 为什么没做成。`code` 登记在 `job_failure_catalogue`。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(super) enum PhoneLayoutFailure {
    /// 开始过一次，没有登记过的成品。
    Interrupted,
    /// 走订阅额度（第一版不能用，2026-12-26 用户定）。
    Subscription,
    /// 存好的 API Key 取不到。
    ConnectionUnavailable,
}

impl PhoneLayoutFailure {
    pub(super) fn code(self) -> &'static str {
        match self {
            Self::Interrupted => "phone_layout_interrupted",
            Self::Subscription => "subscription_not_supported",
            Self::ConnectionUnavailable => "connection_unavailable",
        }
    }

    fn summary(self) -> &'static str {
        match self {
            Self::Interrupted => "手机版上次做到一半断了",
            Self::Subscription => "手机版还不能用 RetainPDF 订阅的额度",
            Self::ConnectionUnavailable => "做手机版要用的 API Key 取不到",
        }
    }

    fn failure_category(self) -> &'static str {
        match self {
            Self::Interrupted => "render",
            Self::Subscription | Self::ConnectionUnavailable => "auth",
        }
    }
}

/// 取这个手机版任务要用的密钥：只认它自己的 `credential_ref`，别的（明文、审校的、环境变量里的）一概不顶上。
pub(super) fn resolve_api_key(data_root: &Path, job: &JobRecord) -> Result<String, PhoneLayoutFailure> {
    let translation = &job.request_payload.translation;
    if job.uses_subscription() {
        return Err(PhoneLayoutFailure::Subscription);
    }
    let credential_ref = translation.credential_ref.trim();
    if credential_ref.is_empty() || translation.execution_connection.is_some() {
        return Err(PhoneLayoutFailure::ConnectionUnavailable);
    }
    match resolve_credential(data_root, credential_ref, "translation_api_key") {
        Ok(credential) if credential.subscription_order => Err(PhoneLayoutFailure::Subscription),
        Ok(credential) if !credential.secret.trim().is_empty() => Ok(credential.secret),
        _ => Err(PhoneLayoutFailure::ConnectionUnavailable),
    }
}

/// 起进程之前的检查，返回 `Some` 就不能起。
///
/// 「开始过」看两处：库里有开始时间（起进程前就写下），或任务目录里有工作目录、报告、成品。只看一处不够：
/// 从备份恢复出来的库可能停在排队，而目录里已经跑过一遍；反过来目录也可能被清理过。
pub(super) fn launch_refusal(data_root: &Path, output_root: &Path, job: &JobRecord) -> Option<PhoneLayoutFailure> {
    if job.started_at.is_some() || has_started_on_disk(&JobPaths::for_job(output_root, &job.job_id)) {
        return Some(PhoneLayoutFailure::Interrupted);
    }
    resolve_api_key(data_root, job).err()
}

fn has_started_on_disk(paths: &JobPaths) -> bool {
    // 用 symlink_metadata：坏掉的符号链接也算「有」。
    let exists = |path: &Path| std::fs::symlink_metadata(path).is_ok();
    exists(&paths.root.join(WORK_DIR_NAME))
        || exists(&paths.artifacts_dir.join(REPORT_FILE_NAME))
        || std::fs::read_dir(&paths.rendered_dir).is_ok_and(|mut entries| {
            entries.any(|entry| entry.is_ok_and(|entry| entry.path().extension().is_some_and(|ext| ext.eq_ignore_ascii_case("pdf"))))
        })
}

/// 按失败收尾（只改内存里的，落库由调用方）。`detail` 写给看日志的人，不放密钥和凭据编号。
pub(super) fn mark_failed(job: &mut JobSnapshot, reason: PhoneLayoutFailure, detail: &str) {
    let timestamp = now_iso();
    job.append_log(&format!("ERROR: {detail}"));
    job.status = JobStatusKind::Failed;
    job.stage = Some("failed".to_string());
    job.stage_detail = Some(reason.summary().to_string());
    job.error = Some(detail.to_string());
    job.pid = None;
    job.updated_at = timestamp.clone();
    job.finished_at = Some(timestamp);
    let recovery = recovery_for_phone_layout(reason.code());
    job.replace_failure_info(Some(JobFailureInfo {
        stage: "render".to_string(),
        category: reason.code().to_string(),
        code: None,
        failed_stage: Some("render".to_string()),
        failure_code: Some(reason.code().to_string()),
        failure_category: Some(reason.failure_category().to_string()),
        provider_stage: None,
        provider_code: None,
        summary: reason.summary().to_string(),
        root_cause: Some(detail.to_string()),
        retryable: reason == PhoneLayoutFailure::Interrupted,
        upstream_host: None,
        provider: None,
        suggestion: Some(recovery.hint.to_string()),
        last_log_line: Some(detail.to_string()),
        raw_excerpt: Some(detail.to_string()),
        raw_error_excerpt: Some(detail.to_string()),
        raw_diagnostic: None,
        ai_diagnostic: None,
        resume_from: None,
        recovery_hint: Some(recovery.hint.to_string()),
        upstream: None,
    }));
    job.sync_runtime_state();
}

/// 起进程前就拒绝时给看日志的人的说明。
pub(super) fn refusal_detail(reason: PhoneLayoutFailure) -> &'static str {
    match reason {
        PhoneLayoutFailure::Interrupted => "这个手机版任务已经开始过一次，没有再起进程，也没有再调模型",
        PhoneLayoutFailure::Subscription => "手机版第一版不能用订阅额度，没有起进程，也没有调模型",
        PhoneLayoutFailure::ConnectionUnavailable => "凭据库里取不到这个任务要用的 API Key，没有起进程，也没有换用别的 Key",
    }
}

/// 重启后收拾做到一半的手机版：成品已经登记过、文件还在，算做成了（返回 true），否则按失败收尾。
/// `detail` 是对账写的「进程去哪了」。
pub(super) fn settle_interrupted(output_root: &Path, job: &mut JobSnapshot, committed_output: Option<String>, detail: &str) -> bool {
    if let Some(output_pdf) = committed_output.filter(|path| Path::new(path).is_file()) {
        let summary = JobPaths::for_job(output_root, &job.job_id).artifacts_dir.join(PIPELINE_SUMMARY_FILE_NAME);
        let artifacts = job.artifacts.get_or_insert_with(JobArtifacts::default);
        artifacts.output_pdf = Some(output_pdf);
        // 摘要文件先写好才登记成品，但它的路径是进程最后打印的：断在中间时补上。
        if artifacts.summary.is_none() && summary.is_file() {
            artifacts.summary = Some(summary.to_string_lossy().into_owned());
        }
        return true;
    }
    mark_failed(job, PhoneLayoutFailure::Interrupted, &format!("{detail}；手机版做到一半接不上，不自动重做，免得重复花钱"));
    false
}

/// 登记过的成品路径。不看阶段有没有标成完成：登记和标完成是先后两次写，断在中间时成品已经是最终的了。
pub(super) fn committed_output(db: &Db, job_id: &str) -> anyhow::Result<Option<String>> {
    let Some(stage) = db.running_pipeline_stage_state(job_id)?.filter(|stage| stage.stage_key == "render") else {
        return Ok(None);
    };
    super::startup_recovery::render_output_unit_path(db, job_id, stage.attempt)
}

#[cfg(test)]
#[path = "phone_layout_tests.rs"]
mod tests;
