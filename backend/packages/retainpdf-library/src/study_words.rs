//! 学习版的英文词，点过几次、见过几次（2026-12-25，数据库 v54）。行在数据库包的 `study_words.rs`，这里校验请求、分段。
//! 方案 docs/ops/planning/study-version/20261225-记录点击和见过.md，契约 `study-words.v1`。

use std::collections::HashSet;

use retainpdf_api_base::error::AppError;
use retainpdf_data::db::{
    StudyClickFilter, StudyWordClick, StudyWordClickRecord, StudyWordSighting, StudyWordSort, StudyWordSummary, StudyWordsRecorded,
};
use serde::{Deserialize, Serialize};

use crate::LibraryDeps;

/// 一次最多记几次点击、几处见过。
pub const MAX_STUDY_CLICKS: usize = 200;
pub const MAX_STUDY_SEEN: usize = 1_000;
/// 一次最多返回几条。
const MAX_LIST_LIMIT: u32 = 500;
const DEFAULT_LIST_LIMIT: u32 = 100;
const MAX_ID_CHARS: usize = 64;
const MAX_WORD_CHARS: usize = 80;
const MAX_ZH_CHARS: usize = 40;
const MAX_SENTENCE_CHARS: usize = 1_000;
const KINDS: [&str; 2] = ["general", "term"];
/// JavaScript 里能准确表示的最大整数。
const MAX_CLICKED_AT: i64 = 9_007_199_254_740_991;

/// `POST /documents/:document_id/study-words/events`。
#[derive(Debug, Default, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct RecordStudyWordsInput {
    #[serde(default)]
    pub clicks: Vec<StudyWordClick>,
    #[serde(default)]
    pub seen: Vec<StudyWordSighting>,
}

/// `GET /study-words`。
#[derive(Debug, Default, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct ListStudyWordsQuery {
    #[serde(default)]
    pub document_id: Option<String>,
    /// `clicks`（默认）/ `seen` / `recent`。
    #[serde(default)]
    pub sort: Option<String>,
    #[serde(default)]
    pub limit: Option<u32>,
    #[serde(default)]
    pub offset: Option<u32>,
}

#[derive(Debug, Serialize)]
pub struct StudyWordListView {
    pub words: Vec<StudyWordSummary>,
    /// 一共几个词（不受 limit、offset 影响）。
    pub total: u32,
}

/// `GET /study-words/clicks`。
#[derive(Debug, Default, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct ListStudyWordClicksQuery {
    #[serde(default)]
    pub document_id: Option<String>,
    #[serde(default)]
    pub lemma: Option<String>,
    #[serde(default)]
    pub limit: Option<u32>,
    /// 上一段的 `next_cursor`。
    #[serde(default)]
    pub cursor: Option<String>,
}

#[derive(Debug, Serialize)]
pub struct StudyWordClickListView {
    pub clicks: Vec<StudyWordClickRecord>,
    /// 后面还有时给，原样带回来接着取；到头了是 null。
    pub next_cursor: Option<String>,
}

fn checked_id(field: &str, id: &str) -> Result<(), AppError> {
    if (1..=MAX_ID_CHARS).contains(&id.len()) && id.bytes().all(|byte| byte.is_ascii_alphanumeric() || matches!(byte, b'-' | b'_')) {
        return Ok(());
    }
    Err(AppError::bad_request(format!("{field} must be 1 to {MAX_ID_CHARS} letters, digits, '-' or '_'")))
}

fn checked_text(field: &str, text: &str, max: usize) -> Result<(), AppError> {
    if text.trim().is_empty() || text.trim() != text || text.chars().count() > max {
        return Err(AppError::bad_request(format!("{field} must be 1 to {max} characters without surrounding spaces")));
    }
    Ok(())
}

/// 点击和见过共有的几样。
fn checked_place(lemma: &str, zh: &str, kind: &str, page: u32, block_id: &str) -> Result<(), AppError> {
    checked_text("lemma", lemma, MAX_WORD_CHARS)?;
    checked_text("zh", zh, MAX_ZH_CHARS)?;
    checked_id("block_id", block_id)?;
    if !KINDS.contains(&kind) {
        return Err(AppError::bad_request(format!("kind must be one of: {}", KINDS.join(", "))));
    }
    if page < 1 {
        return Err(AppError::bad_request("page must be at least 1"));
    }
    Ok(())
}

/// `YYYY-MM-DD`，月、日在范围里。
fn is_date(text: &str) -> bool {
    let bytes = text.as_bytes();
    let digits = |range: std::ops::Range<usize>| -> Option<u32> {
        let part = bytes.get(range)?;
        part.iter().all(u8::is_ascii_digit).then(|| part.iter().fold(0, |sum, byte| sum * 10 + u32::from(byte - b'0')))
    };
    bytes.len() == 10
        && bytes[4] == b'-'
        && bytes[7] == b'-'
        && digits(0..4).is_some()
        && digits(5..7).is_some_and(|month| (1..=12).contains(&month))
        && digits(8..10).is_some_and(|day| (1..=31).contains(&day))
}

pub fn record_study_words_view(
    deps: &LibraryDeps<'_>,
    document_id: &str,
    payload: &RecordStudyWordsInput,
) -> Result<StudyWordsRecorded, AppError> {
    let RecordStudyWordsInput { clicks, seen } = payload;
    if clicks.len() > MAX_STUDY_CLICKS {
        return Err(AppError::bad_request(format!("clicks must have at most {MAX_STUDY_CLICKS} items")));
    }
    if seen.len() > MAX_STUDY_SEEN {
        return Err(AppError::bad_request(format!("seen must have at most {MAX_STUDY_SEEN} items")));
    }
    for click in clicks {
        checked_id("click_id", &click.click_id)?;
        checked_text("word", &click.word, MAX_WORD_CHARS)?;
        checked_place(&click.lemma, &click.zh, &click.kind, click.page, &click.block_id)?;
        if click.sentence.chars().count() > MAX_SENTENCE_CHARS {
            return Err(AppError::bad_request(format!("sentence must be at most {MAX_SENTENCE_CHARS} characters")));
        }
        if !(0..=MAX_CLICKED_AT).contains(&click.clicked_at) {
            return Err(AppError::bad_request("clicked_at must be a time in milliseconds"));
        }
    }
    for place in seen {
        checked_place(&place.lemma, &place.zh, &place.kind, place.page, &place.block_id)?;
        if !is_date(&place.seen_on) {
            return Err(AppError::bad_request("seen_on must be a date like 2026-12-25"));
        }
    }
    let missing = || AppError::not_found(format!("document not found: {document_id}"));
    let versions: HashSet<&str> = clicks.iter().filter_map(|click| click.translation_version_id.as_deref()).collect();
    if !versions.is_empty() {
        // 书都没有时说书没有，不说版本不对
        deps.db.get_document(document_id).map_err(|error| AppError::from_lookup(error, format!("document not found: {document_id}")))?;
    }
    for version in versions {
        if !deps.db.translation_version_belongs(document_id, version)? {
            return Err(AppError::bad_request_because(
                "translation_version_not_in_document",
                format!("translation version {version} is not a version of document {document_id}"),
            ));
        }
    }
    deps.db.record_study_words(document_id, clicks, seen)?.ok_or_else(missing)
}

fn checked_limit(limit: Option<u32>) -> Result<u32, AppError> {
    let limit = limit.unwrap_or(DEFAULT_LIST_LIMIT);
    if !(1..=MAX_LIST_LIMIT).contains(&limit) {
        return Err(AppError::bad_request(format!("limit must be between 1 and {MAX_LIST_LIMIT}")));
    }
    Ok(limit)
}

fn given(value: &Option<String>) -> Option<&str> {
    value.as_deref().map(str::trim).filter(|value| !value.is_empty())
}

pub fn list_study_words_view(deps: &LibraryDeps<'_>, query: &ListStudyWordsQuery) -> Result<StudyWordListView, AppError> {
    let sort = match given(&query.sort) {
        None | Some("clicks") => StudyWordSort::Clicks,
        Some("seen") => StudyWordSort::Seen,
        Some("recent") => StudyWordSort::Recent,
        Some(_) => return Err(AppError::bad_request("sort must be clicks, seen or recent")),
    };
    let limit = checked_limit(query.limit)?;
    let (words, total) = deps.db.list_study_words(given(&query.document_id), sort, limit, query.offset.unwrap_or(0))?;
    Ok(StudyWordListView { words, total })
}

pub fn list_study_word_clicks_view(
    deps: &LibraryDeps<'_>,
    query: &ListStudyWordClicksQuery,
) -> Result<StudyWordClickListView, AppError> {
    let limit = checked_limit(query.limit)?;
    // 游标是上一段最后一条的位置：`<点的时刻>.<编号>`（编号里不会有点）
    let before = given(&query.cursor)
        .map(|cursor| {
            cursor
                .split_once('.')
                .and_then(|(time, id)| Some((time.parse::<i64>().ok()?, id)))
                .filter(|(_, id)| checked_id("cursor", id).is_ok())
                .ok_or_else(|| AppError::bad_request("cursor must be a next_cursor returned by this endpoint"))
        })
        .transpose()?;
    let filter =
        StudyClickFilter { document_id: given(&query.document_id), lemma: given(&query.lemma), before, limit: limit + 1 };
    let mut clicks = deps.db.list_study_word_clicks(&filter)?;
    let more = clicks.len() > limit as usize;
    clicks.truncate(limit as usize);
    let next_cursor = clicks.last().filter(|_| more).map(|click| format!("{}.{}", click.clicked_at, click.click_id));
    Ok(StudyWordClickListView { clicks, next_cursor })
}
