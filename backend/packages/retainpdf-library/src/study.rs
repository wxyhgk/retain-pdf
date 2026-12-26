//! 学习版（英语学习，2026-12-25）：把一份翻好的译文按词典换进一部分英文词，做成单独的译文版本，原来的译文不动。
//!
//! 版本规则：来源版本就是换词的那份译文（学习版没覆盖的页照旧读它）；同一份译文再生成一次（换难度）加进同一个
//! 学习版，读的是最新的那次。翻完以后后端自动做一份，见 [`follow_with_study_version`]。学习版不参与自动模式，要用户选了才读，见 `translation_version_jobs_not_in_auto`。

use std::path::Path;

use serde::{Deserialize, Serialize};

use retainpdf_api_base::error::AppError;
use retainpdf_core::models::domain::{JobSnapshot, JobStatusKind, TRANSLATION_VERSION_ORIGIN_STUDY};
use retainpdf_core::models::request::StudyInput;
use retainpdf_jobs::{JobsFacade, VersionLink};

use crate::merge::page_count::book_page_count;
use crate::merge::plan::{merge_plan, PageSource};
use crate::merge::reading::{document_merge_sources, select_sources};
use crate::versions::{auto_selection, reading_base_version, version_selection};

use super::media::document_source;
use super::LibraryDeps;

/// 这本书的学习版正在生成：409 的 `error.details.reason`。
pub(crate) const STUDY_VERSION_RUNNING: &str = "study_version_running";
/// 还没有能用的译文：409 的 `error.details.reason`。
pub(crate) const NOT_TRANSLATED: &str = "not_translated";

/// `POST /documents/:document_id/study-version`。
#[derive(Debug, Clone, Default, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct CreateStudyVersionInput {
    /// 从哪个译文版本生成；不给 = 用户正在看的版本（自动模式是最新的那份译文）。
    #[serde(default)]
    pub version_id: Option<String>,
    /// 难度和换哪些词；不给 = 六级起，通用词和专业词都换。
    #[serde(default)]
    pub study: StudyInput,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct StudyVersionCreatedView {
    /// 学习版的译文版本编号：生成完把它设成当前版本就能读。
    pub version_id: String,
    /// 从哪个译文版本生成的。
    pub base_version_id: String,
    /// 这次建的渲染任务，都成功就生成完了。
    pub job_ids: Vec<String>,
}

pub fn create_study_version(
    deps: &LibraryDeps<'_>,
    jobs: &JobsFacade<'_>,
    document_id: &str,
    input: &CreateStudyVersionInput,
    base_url: &str,
) -> Result<StudyVersionCreatedView, AppError> {
    let (document, source_pdf) = document_source(deps.db, deps.data_root, document_id)?;
    let all_jobs = deps.db.list_jobs_for_document(document_id, 500, 0)?;
    let base = match input.version_id.as_deref().map(str::trim).filter(|id| !id.is_empty()) {
        Some(version_id) => version_id.to_string(),
        None => match reading_base_version(deps.db, document_id)? {
            Some(version_id) => version_id,
            None => record_unversioned_translation(deps, document_id, &all_jobs)?,
        },
    };
    let base_record = deps
        .db
        .get_translation_version(&base)?
        .filter(|version| version.document_id == document_id)
        .ok_or_else(|| AppError::not_found(format!("translation version not found: {base}")))?;
    if base_record.origin == TRANSLATION_VERSION_ORIGIN_STUDY {
        return Err(AppError::bad_request("a study version cannot be made from another study version"));
    }

    if let Some(running) = all_jobs.iter().find(|job| {
        job.study_options().is_some() && matches!(job.status, JobStatusKind::Queued | JobStatusKind::Running)
    }) {
        return Err(AppError::conflict_because(
            STUDY_VERSION_RUNNING,
            format!("a study version of this document is already being made (job {})", running.job_id),
        ));
    }

    let used = jobs_read_by(deps, document_id, &base, &all_jobs, &source_pdf, document.page_count)?;
    if used.is_empty() {
        return Err(not_translated());
    }

    let version = deps
        .db
        .list_translation_versions(document_id, false)?
        .into_iter()
        .rev()
        .find(|version| {
            version.origin == TRANSLATION_VERSION_ORIGIN_STUDY && version.base_version_id.as_deref() == Some(base.as_str())
        })
        .map(|version| version.version_id);
    submit(deps, jobs, document_id, &base, version, &used, &input.study, base_url)
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum StudyFollowUp {
    Created(StudyVersionCreatedView),
    /// 学习版已经跟上了，没有要补的。
    UpToDate,
    /// 现在不该做：读的不是这份译文，或者用户把学习版隐藏了。以后可能又该做。
    NotWanted,
}

/// 翻完以后自动生成（2026-12-26）：`base` 是刚有译文做完的那个版本。
///
/// 和用户点「生成」不一样的地方：
/// - 只给正在读的那份译文做；
/// - 一本书的学习版跟着译文走：重翻了几页以后，原来那个学习版接到新的译文版本上，只补换过的任务，不整本重做；
/// - 难度照这本书上次的，没有就照用户最近一次选的，都没有是默认的；
/// - 用户把学习版隐藏了，就是不要，不再做。
pub fn follow_with_study_version(
    deps: &LibraryDeps<'_>,
    jobs: &JobsFacade<'_>,
    document_id: &str,
    base: &str,
    base_url: &str,
) -> Result<StudyFollowUp, AppError> {
    // 前端也是认最后一个
    let existing =
        deps.db.list_translation_versions(document_id, true)?.into_iter().rev().find(|version| version.origin == TRANSLATION_VERSION_ORIGIN_STUDY);
    let hidden = existing.as_ref().is_some_and(|version| version.hidden_at.is_some());
    if hidden || reading_base_version(deps.db, document_id)?.as_deref() != Some(base) {
        return Ok(StudyFollowUp::NotWanted);
    }
    let (document, source_pdf) = document_source(deps.db, deps.data_root, document_id)?;
    let all_jobs = deps.db.list_jobs_for_document(document_id, 500, 0)?;
    let mut used = jobs_read_by(deps, document_id, base, &all_jobs, &source_pdf, document.page_count)?;
    let study_jobs: Vec<&JobSnapshot> =
        existing.iter().flat_map(|version| &version.job_ids).filter_map(|id| all_jobs.iter().find(|job| &job.job_id == id)).collect();
    let study = match study_jobs.iter().max_by(|a, b| (&a.created_at, &a.job_id).cmp(&(&b.created_at, &b.job_id))) {
        Some(job) => job.study_options().cloned(),
        None => match deps.db.latest_study_job()? {
            Some(job_id) => deps.db.get_job(&job_id)?.study_options().cloned(),
            None => None,
        },
    }
    .unwrap_or_default();
    // 接得上的才接：别的译文版本（换了引擎重翻的整本，没有来源关系）另做一个，免得两份译文混在一起
    let version = existing.filter(|version| is_built_on(deps, base, version.base_version_id.as_deref()));
    if version.is_some() {
        let made_since = |source: &JobSnapshot| {
            study_jobs.iter().any(|study| study.source_job_id() == Some(source.job_id.as_str()) && Some(&study.created_at) >= source.finished_at.as_ref())
        };
        used.retain(|job_id| !all_jobs.iter().any(|job| &job.job_id == job_id && made_since(job)));
    }
    if used.is_empty() {
        return Ok(StudyFollowUp::UpToDate);
    }
    if let Some(version) = version.as_ref().filter(|version| version.base_version_id.as_deref() != Some(base)) {
        deps.db.set_translation_version_base(&version.version_id, base)?;
    }
    submit(deps, jobs, document_id, base, version.map(|version| version.version_id), &used, &study, base_url)
        .map(StudyFollowUp::Created)
}

/// `version` 是不是 `ancestor` 本身，或者一层层以它为底翻出来的。
fn is_built_on(deps: &LibraryDeps<'_>, version: &str, ancestor: Option<&str>) -> bool {
    let mut current = Some(version.to_string());
    for _ in 0..100 {
        let Some(id) = current else { return false };
        if Some(id.as_str()) == ancestor {
            return true;
        }
        current = deps.db.get_translation_version(&id).ok().flatten().and_then(|record| record.base_version_id);
    }
    false
}

/// 这个版本实际读到哪几个任务（和阅读入口同一份合并计划），从旧到新：几个任务翻过同一页时，读的还是最新那个的。
fn jobs_read_by(
    deps: &LibraryDeps<'_>,
    document_id: &str,
    version_id: &str,
    all_jobs: &[JobSnapshot],
    source_pdf: &Path,
    page_count: u32,
) -> Result<Vec<String>, AppError> {
    let selection = version_selection(deps.db, document_id, version_id)?;
    let sources = select_sources(document_merge_sources(all_jobs, deps.data_root), &selection);
    let ranked: Vec<_> = sources.iter().map(|source| source.ranked.clone()).collect();
    let plan = merge_plan(book_page_count(Some(source_pdf), page_count), &ranked);
    let mut used: Vec<_> = ranked
        .iter()
        .filter(|source| {
            plan.iter().any(|page| matches!(page, PageSource::Job { job_id, .. } if *job_id == source.rank.job_id))
        })
        .collect();
    used.sort_by(|a, b| a.rank.cmp(&b.rank));
    Ok(used.into_iter().map(|source| source.rank.job_id.clone()).collect())
}

/// 每个来源任务建一个渲染任务，都进 `version`；没给就新开一个学习版。
#[allow(clippy::too_many_arguments)]
fn submit(
    deps: &LibraryDeps<'_>,
    jobs: &JobsFacade<'_>,
    document_id: &str,
    base: &str,
    mut version: Option<String>,
    source_job_ids: &[String],
    study: &StudyInput,
    base_url: &str,
) -> Result<StudyVersionCreatedView, AppError> {
    let mut job_ids = Vec::new();
    for source_job_id in source_job_ids {
        let link = match version.as_deref() {
            Some(version_id) => VersionLink::Existing(version_id),
            None => VersionLink::New { base: Some(base), origin: TRANSLATION_VERSION_ORIGIN_STUDY },
        };
        let submission = jobs.create_study_submission(base_url, source_job_id, study, document_id, link)?;
        if version.is_none() {
            version = deps.db.translation_version_of_job(&submission.job_id)?;
        }
        job_ids.push(submission.job_id);
    }
    let version_id = version.ok_or_else(|| AppError::internal("study version was not recorded"))?;
    Ok(StudyVersionCreatedView { version_id, base_version_id: base.to_string(), job_ids })
}

/// 从别的设备同步来的书有译文、没有版本（版本不同步）：把自动模式读的那几个任务记成一个版本，和升级时回填的一样。
fn record_unversioned_translation(
    deps: &LibraryDeps<'_>,
    document_id: &str,
    all_jobs: &[JobSnapshot],
) -> Result<String, AppError> {
    let selection = auto_selection(deps.db, document_id)?;
    let sources = select_sources(document_merge_sources(all_jobs, deps.data_root), &selection);
    if sources.is_empty() {
        return Err(not_translated());
    }
    let version_id = deps.db.create_translation_version(document_id, None, "backfill")?;
    for source in &sources {
        deps.db.add_job_to_translation_version(&version_id, &source.ranked.rank.job_id)?;
    }
    Ok(version_id)
}

fn not_translated() -> AppError {
    AppError::conflict_because(NOT_TRANSLATED, "this document has no finished translation to make a study version from")
}
