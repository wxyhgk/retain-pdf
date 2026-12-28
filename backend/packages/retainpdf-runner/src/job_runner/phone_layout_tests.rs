//! 手机版一个任务只跑一次：重启对账、巡检、恢复备份、重新发射，每条路各一条测试。

use std::fs;
use std::path::PathBuf;
use std::sync::{Arc, Mutex};
use std::time::Duration;

use super::*;
use crate::db::PipelineUnitCommit;
use crate::job_runner::driverless_sweep::sweep_driverless_jobs_with;
use crate::job_runner::process_runner::tests::test_runtime_deps;
use crate::job_runner::startup_recovery::{reconcile_stale_running_jobs, requeue_stuck_queued_jobs};
use crate::job_runner::test_support::write_credential_vault;
use crate::job_runner::ProcessRuntimeDeps;
use crate::models::domain::WorkflowKind;
use crate::models::request::{CreateJobInput, PhoneInput};
use crate::storage_paths::TRANSLATION_MANIFEST_FILE_NAME;

const SECRET: &str = "sk-phone-secret-value";
const OTHER_SECRET: &str = "sk-somebody-elses-key";

fn phone_job(id: &str, status: JobStatusKind) -> JobSnapshot {
    let mut input = CreateJobInput { workflow: WorkflowKind::Render, ..Default::default() };
    input.source.artifact_job_id = "source".into();
    input.render.phone = Some(PhoneInput { document_pages: vec![7], job_pages: vec![1] });
    input.translation.credential_ref = "cred_mine".into();
    input.translation.base_url = "https://api.example.test/v1".into();
    input.translation.model = "some-model".into();
    let mut job = JobSnapshot::new(id.to_string(), input, vec!["python".into()]);
    job.status = status;
    if status_is_running(&job) {
        job.started_at = Some(now_iso());
        job.stage = Some("rendering".into());
    }
    job
}

fn status_is_running(job: &JobSnapshot) -> bool {
    job.status == JobStatusKind::Running
}

fn deps_with_key() -> ProcessRuntimeDeps {
    let deps = test_runtime_deps(1);
    let data_root = &deps.config.data_root;
    fs::create_dir_all(data_root.join("secrets")).unwrap();
    write_credential_vault(data_root, "cred_mine", "translation_api_key", "openai_compatible", SECRET);
    deps
}

/// 来源任务：有原文、有译文，手机版能起得来。
fn seed_source(deps: &ProcessRuntimeDeps) {
    let root = deps.config.data_root.join("source-files");
    fs::create_dir_all(root.join("translated")).unwrap();
    fs::write(root.join("source.pdf"), b"%PDF source").unwrap();
    fs::write(root.join("translated").join(TRANSLATION_MANIFEST_FILE_NAME), br#"{"pages":[]}"#).unwrap();
    let mut source = JobSnapshot::new("source".into(), CreateJobInput::default(), vec![]);
    source.status = JobStatusKind::Succeeded;
    source.artifacts = Some(JobArtifacts {
        source_pdf: Some("source-files/source.pdf".into()),
        translations_dir: Some("source-files/translated".into()),
        normalized_document_json: Some("source-files/document.v1.json".into()),
        ..Default::default()
    });
    deps.db.save_job(&source).unwrap();
}

/// 把流水线换成一个只记「起过一次」的脚本，返回记录文件：文件不在就是没起过进程。
#[cfg(unix)]
fn count_worker_starts(deps: &mut ProcessRuntimeDeps) -> PathBuf {
    use std::os::unix::fs::PermissionsExt;
    let root = deps.config.project_root.clone();
    let started = root.join("worker-started");
    let script = root.join("fake-pipeline.sh");
    fs::write(&script, format!("#!/bin/sh\necho \"key=$RETAIN_TRANSLATION_API_KEY\" >> '{}'\nexit 3\n", started.display())).unwrap();
    fs::set_permissions(&script, fs::Permissions::from_mode(0o755)).unwrap();
    let mut config = (*deps.config).clone();
    config.pipeline_command = script.to_string_lossy().into_owned();
    config.python_bin = script.to_string_lossy().into_owned();
    config.worker_command = script.to_string_lossy().into_owned();
    deps.config = Arc::new(config);
    started
}

async fn run_to_end(deps: &ProcessRuntimeDeps, job_id: &str) -> JobSnapshot {
    crate::job_runner::lifecycle::spawn_job(deps.clone(), job_id.to_string());
    for _ in 0..600 {
        let job = deps.db.get_job(job_id).unwrap();
        if !matches!(job.status, JobStatusKind::Queued | JobStatusKind::Running) && !deps.job_drivers.is_live(job_id) {
            return job;
        }
        tokio::time::sleep(Duration::from_millis(25)).await;
    }
    panic!("job {job_id} never finished: {:?}", deps.db.get_job(job_id).unwrap().status);
}

fn assert_failed_with(job: &JobSnapshot, code: &str) {
    assert_eq!(job.status, JobStatusKind::Failed, "{:?}", job.stage_detail);
    let failure = job.failure.as_ref().expect("failure");
    assert_eq!(failure.failure_code.as_deref(), Some(code), "{failure:?}");
    assert_eq!(failure.resume_from, None);
    let hint = failure.recovery_hint.as_deref().unwrap();
    assert!(hint.contains("从书里"), "{hint}");
    assert!(!hint.contains("续跑"), "{hint}");
}

fn clean(deps: ProcessRuntimeDeps) {
    let root = deps.config.project_root.clone();
    drop(deps);
    let _ = fs::remove_dir_all(root);
}

fn commit_output(deps: &ProcessRuntimeDeps, job_id: &str, complete: bool) -> (PathBuf, PathBuf) {
    let paths = JobPaths::for_job(&deps.config.output_root, job_id);
    fs::create_dir_all(&paths.rendered_dir).unwrap();
    fs::create_dir_all(&paths.artifacts_dir).unwrap();
    let output = paths.rendered_dir.join("phone-layout.pdf");
    let summary = paths.artifacts_dir.join(PIPELINE_SUMMARY_FILE_NAME);
    fs::write(&output, b"%PDF phone").unwrap();
    fs::write(&summary, b"{}").unwrap();
    let mut cursor = deps.db.acquire_pipeline_attempt(job_id, "worker:1", "render", 2).unwrap();
    let checkpoint = deps
        .db
        .commit_pipeline_unit(
            &cursor,
            &PipelineUnitCommit {
                unit_key: "output-pdf".into(),
                unit_order: i64::MAX as u64,
                page_index: None,
                page_hash: "a".repeat(64),
                producer_generation: None,
                payload: serde_json::json!({
                    "unit_kind": "render_output", "artifact_key": "output_pdf", "path": output.to_string_lossy(), "hash_kind": "sha256",
                }),
            },
        )
        .unwrap();
    cursor.generation = checkpoint.generation;
    if complete {
        deps.db.complete_pipeline_stage(&cursor).unwrap();
    }
    (output, summary)
}

/// 重启：做到一半的按失败收尾，attempt 收掉，不在续跑名单、也不在重新排队的名单里。
#[test]
fn restart_fails_a_half_done_phone_layout_instead_of_resuming_it() {
    let deps = deps_with_key();
    let db = deps.db.as_ref();
    db.save_job(&phone_job("phone", JobStatusKind::Running)).unwrap();
    db.acquire_pipeline_attempt("phone", "worker:1", "render", 2).unwrap();
    // 对照：普通渲染照旧放回队列。
    let mut plain = phone_job("plain", JobStatusKind::Running);
    plain.request_payload.render.phone = None;
    db.save_job(&plain).unwrap();
    db.acquire_pipeline_attempt("plain", "worker:2", "render", 2).unwrap();

    reconcile_stale_running_jobs(&deps.config, db).unwrap();

    assert_failed_with(&db.get_job("phone").unwrap(), "phone_layout_interrupted");
    assert!(!db.has_running_pipeline_attempt("phone").unwrap());
    assert_eq!(db.list_resumable_pipeline_job_ids().unwrap(), vec!["plain".to_string()]);
    assert!(requeue_stuck_queued_jobs(&deps.config, db).unwrap().is_empty());
    // 再重启一次也不变。
    reconcile_stale_running_jobs(&deps.config, db).unwrap();
    assert_eq!(db.get_job("phone").unwrap().status, JobStatusKind::Failed);
    clean(deps);
}

/// 刚起进程、还没来得及认领 attempt 就断了：同样不重来。
#[test]
fn restart_fails_a_phone_layout_that_never_reported_anything() {
    let deps = deps_with_key();
    deps.db.save_job(&phone_job("phone", JobStatusKind::Running)).unwrap();
    reconcile_stale_running_jobs(&deps.config, &deps.db).unwrap();
    assert_failed_with(&deps.db.get_job("phone").unwrap(), "phone_layout_interrupted");
    clean(deps);
}

/// 成品登记过就算成功，哪怕断在标完成之前、进程还没打印摘要路径（摘要在盘上，补上）。
#[test]
fn restart_keeps_a_phone_layout_whose_pdf_was_already_registered() {
    for complete in [true, false] {
        let deps = deps_with_key();
        deps.db.save_job(&phone_job("phone", JobStatusKind::Running)).unwrap();
        let (output, summary) = commit_output(&deps, "phone", complete);

        reconcile_stale_running_jobs(&deps.config, &deps.db).unwrap();

        let job = deps.db.get_job("phone").unwrap();
        assert_eq!(job.status, JobStatusKind::Succeeded, "complete={complete} {:?}", job.error);
        assert!(job.failure.is_none());
        let artifacts = job.artifacts.unwrap();
        let ends = |path: Option<String>, whole: &std::path::Path| path.is_some_and(|path| whole.ends_with(path));
        assert!(ends(artifacts.output_pdf.clone(), &output), "{:?}", artifacts.output_pdf);
        assert!(ends(artifacts.summary.clone(), &summary), "{:?}", artifacts.summary);
        assert!(!deps.db.has_running_pipeline_attempt("phone").unwrap());
        clean(deps);
    }
}

/// 登记过、文件却不在了：不能算成功，也不重来。
#[test]
fn restart_fails_when_the_registered_pdf_is_gone() {
    let deps = deps_with_key();
    deps.db.save_job(&phone_job("phone", JobStatusKind::Running)).unwrap();
    let (output, _) = commit_output(&deps, "phone", true);
    fs::remove_file(output).unwrap();
    reconcile_stale_running_jobs(&deps.config, &deps.db).unwrap();
    assert_failed_with(&deps.db.get_job("phone").unwrap(), "phone_layout_interrupted");
    clean(deps);
}

/// 运行期巡检、从备份恢复（宽限期 0）：做到一半的按失败收尾，不发射；还没开始的照常发射。
#[test]
fn the_sweep_and_a_restored_backup_only_launch_phone_layouts_that_never_started() {
    let deps = deps_with_key();
    deps.db.save_job(&phone_job("half-done", JobStatusKind::Running)).unwrap();
    deps.db.acquire_pipeline_attempt("half-done", "worker:1", "render", 2).unwrap();
    deps.db.save_job(&phone_job("waiting", JobStatusKind::Queued)).unwrap();
    let launched = Arc::new(Mutex::new(Vec::new()));
    let sink = launched.clone();
    sweep_driverless_jobs_with(&deps, Duration::ZERO, move |_, id| sink.lock().unwrap().push(id)).unwrap();
    assert_eq!(*launched.lock().unwrap(), vec!["waiting".to_string()]);
    assert_failed_with(&deps.db.get_job("half-done").unwrap(), "phone_layout_interrupted");
    clean(deps);
}

/// 排队的正常开始，只起一次进程；密钥只在环境变量里，不进库、日志、事件、任务目录。
#[cfg(unix)]
#[tokio::test]
async fn a_queued_phone_layout_runs_once_and_the_key_stays_in_the_environment() {
    let mut deps = deps_with_key();
    let started = count_worker_starts(&mut deps);
    seed_source(&deps);
    deps.db.save_job(&phone_job("phone", JobStatusKind::Queued)).unwrap();

    let job = run_to_end(&deps, "phone").await;
    assert_eq!(job.status, JobStatusKind::Failed, "假流水线退出码是 3");
    assert_eq!(fs::read_to_string(&started).unwrap(), format!("key={SECRET}\n"));
    assert!(job.failure.as_ref().unwrap().resume_from.is_none());
    assert!(!job.failure.as_ref().unwrap().recovery_hint.as_deref().unwrap().contains("续跑"));

    // 只读来源任务的译文，不登记成自己的。
    let artifacts = job.artifacts.clone().unwrap();
    assert!(artifacts.translations_dir.is_none() && artifacts.source_pdf.is_none() && artifacts.normalized_document_json.is_none(), "{artifacts:?}");
    assert!(artifacts.job_root.is_some());

    fs::remove_file(&started).unwrap();
    fs::remove_file(deps.config.data_root.join("secrets/credentials.json")).unwrap();
    let mut left = Vec::new();
    find_text(&deps.config.data_root, SECRET, &mut left);
    assert!(left.is_empty(), "密钥留在了 {left:?}");
    clean(deps);
}

#[cfg(unix)]
fn find_text(dir: &std::path::Path, needle: &str, found: &mut Vec<PathBuf>) {
    for entry in fs::read_dir(dir).unwrap().flatten() {
        let path = entry.path();
        if path.is_dir() {
            find_text(&path, needle, found);
        } else if fs::read(&path).unwrap().windows(needle.len()).any(|part| part == needle.as_bytes()) {
            found.push(path);
        }
    }
}

/// 任务又被发射了一次（恢复备份、手动改库……）：库里有开始时间、或目录里有上次的东西，都不再起进程。
#[cfg(unix)]
#[tokio::test]
async fn a_relaunched_phone_layout_never_starts_a_second_process() {
    let mut deps = deps_with_key();
    let started = count_worker_starts(&mut deps);
    seed_source(&deps);
    let output_root = deps.config.output_root.clone();
    let mut by_time = phone_job("by-time", JobStatusKind::Queued);
    by_time.started_at = Some(now_iso());
    deps.db.save_job(&by_time).unwrap();
    for (id, leftover) in [("by-dir", "phone/layout.typ"), ("by-report", "artifacts/phone-layout.v1.json"), ("by-pdf", "rendered/phone-layout.pdf")] {
        deps.db.save_job(&phone_job(id, JobStatusKind::Queued)).unwrap();
        let path = output_root.join(id).join(leftover);
        fs::create_dir_all(path.parent().unwrap()).unwrap();
        fs::write(path, b"left over").unwrap();
    }
    for id in ["by-time", "by-dir", "by-report", "by-pdf"] {
        assert_failed_with(&run_to_end(&deps, id).await, "phone_layout_interrupted");
    }
    assert!(!started.exists(), "又起了一次进程");
    clean(deps);
}

/// 订阅额度、取不到的密钥：起进程前失败，写清原因，不换别的 key。
#[cfg(unix)]
#[tokio::test]
async fn subscription_and_missing_keys_are_refused_before_any_process_starts() {
    let mut deps = deps_with_key();
    let started = count_worker_starts(&mut deps);
    seed_source(&deps);
    let vault = deps.config.data_root.join("secrets/credentials.json");
    let mut content: serde_json::Value = serde_json::from_slice(&fs::read(&vault).unwrap()).unwrap();
    content["credentials"]["cred_order"] = serde_json::json!({
        "kind": "translation_api_key", "provider": "retainpdf", "secret": OTHER_SECRET, "managed_by": "subscription_order",
    });
    fs::write(&vault, content.to_string()).unwrap();

    let refused = |id: &str, change: fn(&mut JobSnapshot)| {
        let mut job = phone_job(id, JobStatusKind::Queued);
        change(&mut job);
        deps.db.save_job(&job).unwrap();
    };
    refused("subscribed", |job| job.request_payload.translation.subscription = true);
    refused("order-key", |job| job.request_payload.translation.credential_ref = "cred_order".into());
    refused("deleted-key", |job| job.request_payload.translation.credential_ref = "cred_deleted".into());
    refused("no-key", |job| {
        job.request_payload.translation.credential_ref.clear();
        job.request_payload.translation.reviewer_credential_ref = "cred_mine".into();
    });
    for (id, code) in [
        ("subscribed", "subscription_not_supported"),
        ("order-key", "subscription_not_supported"),
        ("deleted-key", "connection_unavailable"),
        ("no-key", "connection_unavailable"),
    ] {
        let job = run_to_end(&deps, id).await;
        assert_failed_with(&job, code);
        assert!(job.started_at.is_none(), "{id} 没有起过进程");
    }
    assert!(!started.exists(), "被拒的任务起了进程");
    clean(deps);
}

/// 做成了也不上书卡，旧的翻译任务还是当前任务。
#[test]
fn a_finished_phone_layout_never_becomes_the_book_card() {
    let deps = deps_with_key();
    let db = deps.db.as_ref();
    let upload = crate::models::domain::UploadRecord {
        upload_id: "up-1".into(), filename: "book.pdf".into(), stored_path: "uploads/up-1/book.pdf".into(), bytes: 1,
        page_count: 10, uploaded_at: now_iso(), developer_mode: false, content_hash: "d".repeat(64),
    };
    db.save_upload(&upload).unwrap();
    db.upsert_document_from_upload(&upload).unwrap();
    let document_id = "d".repeat(64);
    let mut translated = JobSnapshot::new("translated".into(), CreateJobInput::default(), vec![]);
    translated.status = JobStatusKind::Succeeded;
    translated.created_at = "2026-10-01T00:00:00Z".into();
    for job in [translated, phone_job("phone", JobStatusKind::Succeeded)] {
        db.save_job(&job).unwrap();
        db.link_job_to_document(&job.job_id, "up-1").unwrap();
    }
    let card = || db.get_document(&document_id).unwrap().active_job_id;
    let finish = |id: &str| {
        crate::job_runner::lifecycle::maintain_document_for_terminal(&deps.config, db, id, Some("up-1"), &JobStatusKind::Succeeded)
    };
    finish("phone");
    assert_eq!(card().filter(|id| !id.is_empty()), None, "书卡空着也轮不到手机版");
    // 更新的手机版在旁边，翻译任务完成照样上书卡。
    finish("translated");
    assert_eq!(card().as_deref(), Some("translated"));
    clean(deps);
}
