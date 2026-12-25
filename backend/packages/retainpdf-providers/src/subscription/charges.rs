//! 订阅任务扣过多少页额度、用了多少模型：续跑时减掉没做完的那几次已经扣的（2026-12-25 用户定：合起来不超过一次跑完的价）。
//!
//! 每个结过单的任务记一个 `<数据目录>/subscription/charges/<任务编号>.json`，记的是这一串（原任务和它续跑出来的）到它为止
//! 一共扣了多少。任务删了，记录跟着清掉。

use std::path::{Path, PathBuf};

use retainpdf_api_base::error::AppError;
use retainpdf_core::models::domain::JobSnapshot;
use retainpdf_core::storage_paths::{resolve_job_root, JobPaths};
use retainpdf_data::db::Db;
use serde::{Deserialize, Serialize};
use serde_json::Value;

#[derive(Serialize, Deserialize)]
struct Charge {
    credits: i64,
}

fn dir(data_root: &Path) -> PathBuf {
    data_root.join("subscription").join("charges")
}

/// 到这个任务为止一共扣了多少；没走过订阅、没扣过是 0。
pub(super) fn charged_for(data_root: &Path, job_id: &str) -> i64 {
    std::fs::read_to_string(dir(data_root).join(format!("{job_id}.json")))
        .ok()
        .and_then(|text| serde_json::from_str::<Charge>(&text).ok())
        .map_or(0, |charge| charge.credits.max(0))
}

/// 记下来，顺手清掉已经删除的任务的。写不进只记日志：续跑时当没扣过。
pub(super) fn remember(db: &Db, data_root: &Path, job_id: &str, credits: i64) {
    let dir = dir(data_root);
    for entry in std::fs::read_dir(&dir).into_iter().flatten().flatten() {
        let path = entry.path();
        let gone = path
            .file_stem()
            .and_then(|stem| stem.to_str())
            .is_some_and(|id| matches!(db.get_job(id), Err(error) if AppError::is_record_missing(&error)));
        if gone {
            let _ = std::fs::remove_file(path);
        }
    }
    if credits <= 0 || db.get_job(job_id).is_err() {
        return;
    }
    let path = dir.join(format!("{job_id}.json"));
    let temp = path.with_extension("json.tmp");
    let written = std::fs::create_dir_all(&dir)
        .and_then(|()| std::fs::write(&temp, serde_json::json!(Charge { credits }).to_string()))
        .and_then(|()| std::fs::rename(&temp, &path));
    if let Err(error) = written {
        tracing::warn!("cannot remember what subscription job {job_id} was charged: {error}");
    }
}

/// 一个任务的翻译请求数和计费 token（和中转 `Usage::billable_tokens` 一样：不算读缓存的）。
pub(super) struct JobUsage {
    pub(super) requests: u64,
    pub(super) tokens: i64,
}

/// 从任务目录的用量账读（流水线每次模型返回追加一行）；没有账就是一次都没调。任务目录不知道在哪、账读不了是 None。
pub(super) fn job_usage(job: &JobSnapshot, data_root: &Path) -> Option<JobUsage> {
    let root = resolve_job_root(job, data_root)?;
    let path = JobPaths::for_job(root.parent()?, root.file_name()?.to_str()?).token_usage_ledger();
    let text = match std::fs::read_to_string(path) {
        Ok(text) => text,
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => String::new(),
        Err(_) => return None,
    };
    let mut usage = JobUsage { requests: 0, tokens: 0 };
    for line in text.lines().filter_map(|line| serde_json::from_str::<Value>(line).ok()) {
        if line["stage"] == "ocr" {
            continue;
        }
        let count = |key: &str| line[key].as_i64().unwrap_or(0).max(0);
        usage.requests += 1;
        usage.tokens += (count("input") - count("cache_hit")).max(0) + count("output");
    }
    Some(usage)
}
