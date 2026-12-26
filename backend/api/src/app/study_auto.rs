//! 翻完以后自动生成学习版（2026-12-26 用户定：「后端以后自动生成学习版」）。只按词典换词、重新排版，不调模型、不花钱。
//!
//! 后台循环每隔一会儿看库里有没有做完了、还没照着生成过学习版的译文，不挂在任务完成的那一刻：翻译可能跑在 jobsd 里，做完时
//! 后端也可能正好关着，下次起来照样补上。只看最近几天做完的，升级上来的老书不会一下子全做一遍（阅读页上点一下就能生成）。
//! 一次只做一本，而且要没有别的任务在排队：不和用户自己的任务抢位置。
//!
//! 用户能在设置里关（`PATCH /study-settings`，默认开）：每一步都重新看，改了马上生效；关着时做完的，再打开也不补。
//! 设 `RUST_API_AUTO_STUDY_VERSION=0` 整个循环都不开，设置里开着也不做。

use std::collections::HashSet;
use std::time::Duration;

use super::jobs::build_jobs_facade_from_state;
use super::state::AppState;
use crate::models::api::StudyVersionCreatedView;
use crate::models::domain::JobStatusKind;
use crate::routes::common::build_library_route_deps;
use crate::services::library::{follow_with_study_version, StudyFollowUp};

const TICK: Duration = Duration::from_secs(10);
/// 做完多久以内的才补。
const LOOK_BACK_DAYS: i64 = 7;

/// 这个进程里看过、不用再看的译文：没做成的不来回试，已经跟上的不每次重算。`(任务, 做完的时间)`，重排过就是新的一条。
pub(crate) type Settled = HashSet<(String, String)>;

/// 走一步：该做、能做就建一本的任务并返回。
pub(crate) fn run_once(state: &AppState, settled: &mut Settled) -> anyhow::Result<Option<StudyVersionCreatedView>> {
    let settings = state.db.study_settings()?;
    if !settings.auto_generate {
        return Ok(None);
    }
    if state.db.count_jobs_with_status(&JobStatusKind::Queued)? > 0 {
        return Ok(None);
    }
    let since = (chrono::Utc::now() - chrono::Duration::days(LOOK_BACK_DAYS)).to_rfc3339_opts(chrono::SecondsFormat::Secs, true);
    let since = settings.auto_since.map_or(since.clone(), |on| on.max(since));
    let deps = build_library_route_deps(state);
    for done in state.db.translations_without_study_version(&since)? {
        let key = (done.job_id.clone(), done.finished_at);
        if settled.contains(&key) {
            continue;
        }
        // 链接用不上（没人看这次提交的返回），给个本机地址
        match follow_with_study_version(&deps.library, &build_jobs_facade_from_state(state), &done.document_id, &done.version_id, "http://127.0.0.1") {
            Ok(StudyFollowUp::Created(created)) => {
                tracing::info!("study version: making {} after job {}: {:?}", created.version_id, done.job_id, created.job_ids);
                return Ok(Some(created));
            }
            Ok(StudyFollowUp::UpToDate) => {
                settled.insert(key);
            }
            // 不记下来：以后换过去读、把学习版放出来，再做
            Ok(StudyFollowUp::NotWanted) => {}
            Err(error) => {
                tracing::warn!("study version: nothing made after job {}: {error:?}", done.job_id);
                settled.insert(key);
            }
        }
    }
    Ok(None)
}

/// 后台循环，只在真实服务里开（单测直接调 [`run_once`]）。
pub(crate) fn spawn(state: AppState) -> tokio::task::JoinHandle<()> {
    tokio::spawn(async move {
        let mut interval = tokio::time::interval(TICK);
        interval.set_missed_tick_behavior(tokio::time::MissedTickBehavior::Delay);
        let mut settled = Settled::new();
        loop {
            interval.tick().await;
            let state = state.clone();
            let mut before = std::mem::take(&mut settled);
            let step = tokio::task::spawn_blocking(move || {
                let result = run_once(&state, &mut before);
                (result, before)
            });
            match step.await {
                Ok((result, after)) => {
                    settled = after;
                    if let Err(error) = result {
                        tracing::warn!("study version step failed: {error:#}");
                    }
                }
                Err(error) => tracing::warn!("study version step panicked: {error}"),
            }
        }
    })
}
