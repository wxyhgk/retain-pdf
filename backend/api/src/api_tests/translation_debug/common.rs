use std::fs;

use serde_json::json;

use crate::models::{CreateJobInput, JobArtifacts, JobSnapshot};

use super::revisions::state_with_worker_command;

pub(super) const JOB_ID: &str = "job-translation-debug";
pub(super) const ITEM_ID: &str = "p001-b001";

/// 假的后端程序：只认 `translation-replay`，先打一行日志，再回一段带密钥的输出（测脱敏）。
fn fake_replay_command(dir: &std::path::Path) -> String {
    let command = dir.join("fake-retainpdf-worker");
    fs::write(
        &command,
        r#"#!/bin/sh
[ "$1" = "translation-replay" ] || { echo "unexpected subcommand: $1" >&2; exit 2; }
echo 'replay p001-b001: requesting'
tr -d '\n' <<'JSON'
{"api_key": "sk-debug-secret", "message": "replay sk-debug-secret", "item_id": "p001-b001", "replay_error": null,
 "replay_result": {"decision": "translate", "translated_text": "前半后半"},
 "unit": {"translated_text": "前半后半", "members": [
  {"item_id": "p001-b000", "translated_text": "前半"}, {"item_id": "p001-b001", "translated_text": "后半"}]}}
JSON
"#,
    )
    .expect("write fake worker command");
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        fs::set_permissions(&command, fs::Permissions::from_mode(0o755)).expect("chmod fake command");
    }
    command.to_string_lossy().into_owned()
}

/// 种一个有译文的任务，返回换上假 worker 的状态。
pub(super) fn seed_translation_debug_job(state: crate::AppState) -> crate::AppState {
    let job_root = state.config.output_root.join(JOB_ID);
    let artifacts_dir = job_root.join("artifacts");
    let translated_dir = job_root.join("translated");
    fs::create_dir_all(&artifacts_dir).expect("artifacts dir");
    fs::create_dir_all(&translated_dir).expect("translated dir");
    fs::create_dir_all(state.config.scripts_dir.join("devtools")).expect("create devtools dir");
    fs::write(
        artifacts_dir.join("translation_diagnostics.json"),
        serde_json::to_vec_pretty(&json!({
            "api_key": "sk-debug-secret",
            "message": "contains sk-debug-secret"
        }))
        .expect("diagnostics json"),
    )
    .expect("write diagnostics");
    fs::write(
        translated_dir.join("page-1.json"),
        serde_json::to_vec_pretty(&json!([
            {
                "item_id": ITEM_ID,
                "page_idx": 0,
                "source_text": "English sk-debug-secret",
                "api_key": "sk-debug-secret"
            }
        ]))
        .expect("page json"),
    )
    .expect("write page");
    fs::write(
        translated_dir.join("translation-manifest.json"),
        serde_json::to_vec_pretty(&json!({
            "pages": [{"page_index": 0, "path": "page-1.json"}]
        }))
        .expect("manifest json"),
    )
    .expect("write manifest");
    let state = state_with_worker_command(state, fake_replay_command(&job_root));

    let mut input = CreateJobInput::default();
    input.translation.api_key = "sk-debug-secret".to_string();
    let mut job = JobSnapshot::new(JOB_ID.to_string(), input, vec!["python".to_string()]);
    job.artifacts = Some(JobArtifacts {
        job_root: Some(job_root.to_string_lossy().to_string()),
        translations_dir: Some(translated_dir.to_string_lossy().to_string()),
        ..JobArtifacts::default()
    });
    state.db.save_job(&job).expect("save job");
    state
}
