//! 手机版（2026-12-26）：从书里挑几页译好的，交给重排 agent 排成手机上看的单栏 PDF。**会调模型，花用户自己 key 的钱。**
//!
//! 这里管从书到任务的那一段：正在看的是哪份译文、这几页各由哪个任务翻的、换成那个任务里的第几页。建任务、连接和
//! 「同一本书同时只许做一个」在任务包（`JobsFacade::create_phone_layout_submission`）。
//! 成品不是译文版本：重新分了页，和原书的页对不上，单独列一份。方案见 `docs/ops/planning/layout-agent/20261226-手机版接进后端.md`。

use std::collections::BTreeSet;

use serde::{Deserialize, Serialize};
use serde_json::json;

use retainpdf_api_base::error::AppError;
use retainpdf_core::models::api::to_absolute_url;
use retainpdf_core::models::domain::{JobSnapshot, JobStatusKind, PHONE_LAYOUT_MAX_PAGES, TRANSLATION_VERSION_ORIGIN_STUDY};
use retainpdf_core::models::request::PhoneInput;
use retainpdf_jobs::{
    job_failure_brief, job_readiness, phone_layout_report, JobFailureBriefView, JobsFacade, PhoneLayoutConnection,
    PhoneLayoutMissingBlock,
};

use crate::merge::page_count::book_page_count;
use crate::merge::reading::{page_owners, ReadingSelection};
use crate::study::NOT_TRANSLATED;
use crate::versions::{auto_selection, version_selection};

use super::media::document_source;
use super::LibraryDeps;

/// 选的页超过上限：400 的 `error.details.reason`。
const TOO_MANY_PAGES: &str = "too_many_pages";
/// 选的页是分几次翻的：409 的 `error.details.reason`。
const PAGES_FROM_SEVERAL_JOBS: &str = "pages_from_several_jobs";

/// `POST /documents/:document_id/phone-layouts`。
#[derive(Debug, Clone, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct CreatePhoneLayoutInput {
    /// 书的第几页，从 1 开始、不重复，最多 [`PHONE_LAYOUT_MAX_PAGES`] 页；按页码从小到大排。
    pub pages: Vec<u32>,
    /// 用哪个译文版本；不给 = 正在看的。是学习版就用它的来源版本。
    #[serde(default)]
    pub version_id: Option<String>,
    /// 用哪个存好的连接；不给 = 这几页翻译时用的。
    #[serde(default)]
    pub connection: Option<PhoneLayoutConnection>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct PhoneLayoutCreatedView {
    pub job_id: String,
    /// 这几页是哪个任务翻的。
    pub source_job_id: String,
    pub pages: Vec<u32>,
    pub status: JobStatusKind,
}

#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct PhoneLayoutListView {
    /// 新的在前。
    pub items: Vec<PhoneLayoutView>,
}

#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct PhoneLayoutView {
    pub job_id: String,
    pub source_job_id: String,
    /// 书的第几页。
    pub pages: Vec<u32>,
    pub status: JobStatusKind,
    pub created_at: String,
    pub finished_at: Option<String>,
    pub model: String,
    /// 到了上限（请求、token、时间），交的是最后一个能打开的版本，可能没排完。
    pub limit_reached: bool,
    /// `limit_reached` 时给用户看的一句话。
    pub notice: Option<String>,
    /// 成品里没找到文字的块。
    pub missing: Vec<PhoneLayoutMissingBlock>,
    /// 成品 PDF 的完整地址；没做成、文件不在本机是 null。
    pub pdf_url: Option<String>,
    /// 没做成的原因和建议。
    pub failure: Option<JobFailureBriefView>,
}

pub fn create_phone_layout(
    deps: &LibraryDeps<'_>,
    jobs: &JobsFacade<'_>,
    document_id: &str,
    input: &CreatePhoneLayoutInput,
    base_url: &str,
) -> Result<PhoneLayoutCreatedView, AppError> {
    let pages = checked_pages(&input.pages)?;
    let (document, source_pdf) = document_source(deps.db, deps.data_root, document_id)?;
    let page_count = book_page_count(Some(&source_pdf), document.page_count);
    if let Some(page) = pages.iter().find(|page| **page > page_count) {
        return Err(AppError::bad_request(format!("page {page} is out of range: this document has {page_count} pages")));
    }
    let owners_with = |selection: &ReadingSelection| {
        page_owners(deps.db, deps.data_root, document_id, &source_pdf, document.page_count, selection)
    };
    let requested = input.version_id.as_deref().map(str::trim).filter(|id| !id.is_empty());
    let mut owners = owners_with(&reading_selection(deps, document_id, requested)?)?;
    // 和阅读入口一样：选着的版本还没有可读的译文（还在翻），看到的是自动那份。
    if requested.is_none() && owners.iter().all(Option::is_none) {
        owners = owners_with(&auto_selection(deps.db, document_id)?)?;
    }
    let (source_job_id, job_pages) = pages_of_one_job(&pages, &owners)?;
    let phone = PhoneInput { document_pages: pages.clone(), job_pages };
    let submission = jobs.create_phone_layout_submission(base_url, &source_job_id, &phone, input.connection.as_ref(), document_id)?;
    Ok(PhoneLayoutCreatedView { job_id: submission.job_id, source_job_id, pages, status: submission.status })
}

pub fn list_phone_layouts(deps: &LibraryDeps<'_>, document_id: &str, base_url: &str) -> Result<PhoneLayoutListView, AppError> {
    deps.db
        .get_document(document_id)
        .map_err(|error| AppError::from_lookup(error, format!("document not found: {document_id}")))?;
    let jobs = deps.db.list_phone_layouts_for_document(document_id)?;
    Ok(PhoneLayoutListView { items: jobs.iter().map(|job| phone_layout_view(deps, job, base_url)).collect() })
}

fn phone_layout_view(deps: &LibraryDeps<'_>, job: &JobSnapshot, base_url: &str) -> PhoneLayoutView {
    let succeeded = job.status == JobStatusKind::Succeeded;
    let report = succeeded.then(|| phone_layout_report(job, deps.data_root)).flatten().unwrap_or_default();
    let (pdf_ready, _, _) = job_readiness(job, deps.data_root);
    PhoneLayoutView {
        job_id: job.job_id.clone(),
        source_job_id: job.source_job_id().unwrap_or_default().to_string(),
        pages: job.phone_options().map(|phone| phone.document_pages.clone()).unwrap_or_default(),
        status: job.status.clone(),
        created_at: job.created_at.clone(),
        finished_at: job.finished_at.clone(),
        model: job.translation_model().to_string(),
        limit_reached: report.limit_reached,
        notice: report.notice,
        missing: report.missing,
        pdf_url: (succeeded && pdf_ready)
            .then(|| to_absolute_url(base_url, &format!("/api/v1/jobs/{}/files/output/translated.pdf", job.job_id))),
        failure: job_failure_brief(job),
    }
}

/// 页码从小到大排好。
fn checked_pages(pages: &[u32]) -> Result<Vec<u32>, AppError> {
    if pages.len() > PHONE_LAYOUT_MAX_PAGES {
        return Err(AppError::bad_request_because(
            TOO_MANY_PAGES,
            format!("a phone layout takes at most {PHONE_LAYOUT_MAX_PAGES} pages, got {}", pages.len()),
        ));
    }
    let sorted: BTreeSet<u32> = pages.iter().copied().collect();
    if sorted.is_empty() || sorted.len() != pages.len() || sorted.contains(&0) {
        return Err(AppError::bad_request("pages must be distinct page numbers of the document, starting at 1"));
    }
    Ok(sorted.into_iter().collect())
}

/// 看的是哪份译文。学习版里混着英文词，用它的来源版本。
fn reading_selection(deps: &LibraryDeps<'_>, document_id: &str, requested: Option<&str>) -> Result<ReadingSelection, AppError> {
    let version_id = match requested {
        Some(version_id) => {
            let version = deps
                .db
                .get_translation_version(version_id)?
                .filter(|version| version.document_id == document_id)
                .ok_or_else(|| AppError::not_found(format!("translation version not found: {version_id}")))?;
            if version.origin == TRANSLATION_VERSION_ORIGIN_STUDY { version.base_version_id } else { Some(version.version_id) }
        }
        None => deps.db.document_text_translation_version(document_id)?,
    };
    match version_id {
        Some(version_id) => version_selection(deps.db, document_id, &version_id),
        None => auto_selection(deps.db, document_id),
    }
}

/// 这几页都是哪个任务翻的，各是它的第几页。`owners[i]` 是书的第 `i + 1` 页。
fn pages_of_one_job(pages: &[u32], owners: &[Option<(String, u32)>]) -> Result<(String, Vec<u32>), AppError> {
    let mut groups: Vec<(&str, Vec<u32>, Vec<u32>)> = Vec::new();
    let mut untranslated = Vec::new();
    for page in pages {
        match owners.get(*page as usize - 1).and_then(Option::as_ref) {
            None => untranslated.push(*page),
            Some((job_id, local)) => match groups.iter_mut().find(|(owner, _, _)| owner == job_id) {
                Some((_, group, job_pages)) => {
                    group.push(*page);
                    job_pages.push(*local);
                }
                None => groups.push((job_id, vec![*page], vec![*local])),
            },
        }
    }
    if !untranslated.is_empty() {
        return Err(AppError::conflict_because_with(
            NOT_TRANSLATED,
            format!("these pages have no finished translation yet: {untranslated:?}"),
            json!({ "pages": untranslated }),
        ));
    }
    if groups.len() > 1 {
        let groups: Vec<&Vec<u32>> = groups.iter().map(|(_, pages, _)| pages).collect();
        return Err(AppError::conflict_because_with(
            PAGES_FROM_SEVERAL_JOBS,
            format!("these pages were translated by different jobs; make them separately: {groups:?}"),
            json!({ "page_groups": groups }),
        ));
    }
    let (job_id, _, job_pages) = groups.remove(0);
    Ok((job_id.to_string(), job_pages))
}

#[cfg(test)]
mod tests {
    use super::*;

    fn owner(job_id: &str, page: u32) -> Option<(String, u32)> {
        Some((job_id.to_string(), page))
    }

    fn refused(error: AppError) -> (&'static str, serde_json::Value) {
        match error {
            AppError::Reasoned { reason, extra, .. } => (reason, extra),
            other => panic!("expected a reason, got {other:?}"),
        }
    }

    #[test]
    fn pages_are_sorted_and_limited() {
        assert_eq!(checked_pages(&[5, 3, 4]).unwrap(), [3, 4, 5]);
        assert!(checked_pages(&(1..=PHONE_LAYOUT_MAX_PAGES as u32).collect::<Vec<_>>()).is_ok());
        assert_eq!(refused(checked_pages(&(1..=PHONE_LAYOUT_MAX_PAGES as u32 + 1).collect::<Vec<_>>()).unwrap_err()).0, TOO_MANY_PAGES);
        for bad in [&[][..], &[0, 1], &[2, 2]] {
            assert!(matches!(checked_pages(bad), Err(AppError::BadRequest(_))), "{bad:?}");
        }
    }

    /// 只翻了书的第 11、12 页的任务：书的页码换成它自己的第 1、2 页。
    #[test]
    fn book_pages_become_pages_of_the_job_that_translated_them() {
        let mut owners = vec![None; 14];
        owners[10] = owner("late", 1);
        owners[11] = owner("late", 2);
        owners[12] = owner("other", 1);
        assert_eq!(pages_of_one_job(&[11, 12], &owners).unwrap(), ("late".to_string(), vec![1, 2]));
        assert_eq!(
            refused(pages_of_one_job(&[11, 12, 13], &owners).unwrap_err()),
            (PAGES_FROM_SEVERAL_JOBS, json!({ "page_groups": [[11, 12], [13]] }))
        );
        // 没翻的先说：分开做也做不了。
        assert_eq!(refused(pages_of_one_job(&[12, 13, 14], &owners).unwrap_err()), (NOT_TRANSLATED, json!({ "pages": [14] })));
    }
}
