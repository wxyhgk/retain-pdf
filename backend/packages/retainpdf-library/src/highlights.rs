//! 阅读页选中高亮（2026-12-03）：`/documents/:document_id/highlights`。行在数据库包的 `item_annotations.rs`（主表一行 + 子表一行），
//! 这里校验请求、出错的说法，照笔记（`notes.rs`）的做法。方案 docs/ops/planning/reader-redesign/20261203-选中高亮-后端.md，
//! 契约 `reader-highlights.v1`。

use retainpdf_api_base::error::AppError;
use retainpdf_data::db::{HighlightCreated, HighlightRecord, HighlightRect, NewHighlight};
use serde::{Deserialize, Serialize};

use crate::LibraryDeps;

/// 一本书最多几条高亮（不算回收站里的）。
pub const MAX_HIGHLIGHTS_PER_DOCUMENT: i64 = 5000;
pub const MAX_HIGHLIGHT_RECTS: usize = 200;
pub const MAX_HIGHLIGHT_TEXT_CHARS: usize = 4_000;
/// 现在只有一种颜色；以后加颜色只往这里加（数据库的 CHECK 跟着加）。
pub const HIGHLIGHT_COLORS: [&str; 1] = ["yellow"];
const MAX_ID_CHARS: usize = 200;

#[derive(Debug, Clone, Copy, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct HighlightRectInput {
    pub x: f64,
    pub y: f64,
    pub w: f64,
    pub h: f64,
}

/// `POST /documents/:document_id/highlights`。
#[derive(Debug, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct CreateHighlightInput {
    /// `source` / `translated`。
    pub pane: String,
    /// 第几页，从 1 起。
    pub page: u32,
    pub rects: Vec<HighlightRectInput>,
    pub text: String,
    #[serde(default)]
    pub translation_version_id: Option<String>,
    /// 选区开头那一块的块编号（`p012-b0003`）。
    #[serde(default)]
    pub item_id: Option<String>,
    /// 不给是 `yellow`。
    #[serde(default)]
    pub color: Option<String>,
    /// 标成重点；不给是 false。
    #[serde(default)]
    pub important: bool,
}

/// `PATCH /documents/:document_id/highlights/:highlight_id`：给了的才改；现在只能改是不是重点。
#[derive(Debug, Default, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct PatchHighlightInput {
    #[serde(default)]
    pub important: Option<bool>,
}

#[derive(Debug, Serialize)]
pub struct HighlightListView {
    pub highlights: Vec<HighlightRecord>,
}

#[derive(Debug, Serialize)]
pub struct HighlightDeleteResultView {
    pub highlight_id: String,
    pub deleted: bool,
}

fn checked_pane(pane: &str) -> Result<&str, AppError> {
    match pane {
        "source" | "translated" => Ok(pane),
        _ => Err(AppError::bad_request("pane must be source or translated")),
    }
}

fn checked_rects(rects: &[HighlightRectInput]) -> Result<Vec<HighlightRect>, AppError> {
    if rects.is_empty() || rects.len() > MAX_HIGHLIGHT_RECTS {
        return Err(AppError::bad_request(format!("rects must have 1 to {MAX_HIGHLIGHT_RECTS} items")));
    }
    let in_page = |value: f64| value.is_finite() && (0.0..=1.0).contains(&value);
    rects
        .iter()
        .map(|rect| {
            if [rect.x, rect.y, rect.w, rect.h].into_iter().all(in_page) {
                Ok(HighlightRect { x: rect.x, y: rect.y, w: rect.w, h: rect.h })
            } else {
                Err(AppError::bad_request("rects x, y, w and h must be between 0 and 1"))
            }
        })
        .collect()
}

fn checked_text(text: &str) -> Result<&str, AppError> {
    if text.trim().is_empty() {
        return Err(AppError::bad_request("text must not be empty"));
    }
    if text.chars().count() > MAX_HIGHLIGHT_TEXT_CHARS {
        return Err(AppError::bad_request(format!("text must be at most {MAX_HIGHLIGHT_TEXT_CHARS} characters")));
    }
    Ok(text)
}

fn checked_color(color: Option<&str>) -> Result<&str, AppError> {
    let color = color.map(str::trim).filter(|color| !color.is_empty()).unwrap_or(HIGHLIGHT_COLORS[0]);
    HIGHLIGHT_COLORS
        .iter()
        .copied()
        .find(|known| *known == color)
        .ok_or_else(|| AppError::bad_request(format!("color must be one of: {}", HIGHLIGHT_COLORS.join(", "))))
}

/// 编号：去掉空白，空的当没给；只许字母、数字和 `-_.:`。
fn checked_id<'a>(value: Option<&'a str>, field: &str) -> Result<Option<&'a str>, AppError> {
    let Some(value) = value.map(str::trim).filter(|value| !value.is_empty()) else { return Ok(None) };
    let ok = value.chars().count() <= MAX_ID_CHARS
        && value.chars().all(|ch| ch.is_ascii_alphanumeric() || matches!(ch, '-' | '_' | '.' | ':'));
    if !ok {
        return Err(AppError::bad_request(format!("{field} may only contain letters, digits, '-', '_', '.' and ':'")));
    }
    Ok(Some(value))
}

fn checked_version<'a>(deps: &LibraryDeps<'_>, document_id: &str, version: Option<&'a str>) -> Result<Option<&'a str>, AppError> {
    let Some(version) = checked_id(version, "translation_version_id")? else { return Ok(None) };
    if !deps.db.translation_version_belongs(document_id, version)? {
        return Err(AppError::bad_request_because(
            "translation_version_not_in_document",
            format!("translation version {version} is not a version of document {document_id}"),
        ));
    }
    Ok(Some(version))
}

fn highlight_not_found(document_id: &str, highlight_id: &str) -> AppError {
    AppError::not_found(format!("highlight not found on document {document_id}: {highlight_id}"))
}

pub fn list_highlights_view(deps: &LibraryDeps<'_>, document_id: &str) -> Result<HighlightListView, AppError> {
    deps.db.get_document(document_id).map_err(|error| AppError::from_lookup(error, format!("document not found: {document_id}")))?;
    Ok(HighlightListView { highlights: deps.db.list_highlights(document_id)? })
}

pub fn create_highlight_view(deps: &LibraryDeps<'_>, document_id: &str, payload: &CreateHighlightInput) -> Result<HighlightRecord, AppError> {
    let rects = checked_rects(&payload.rects)?;
    if payload.page < 1 {
        return Err(AppError::bad_request("page must be at least 1"));
    }
    let new = NewHighlight {
        document_id,
        pane: checked_pane(&payload.pane)?,
        page: payload.page,
        translation_version_id: checked_version(deps, document_id, payload.translation_version_id.as_deref())?,
        item_id: checked_id(payload.item_id.as_deref(), "item_id")?,
        rects: &rects,
        text: checked_text(&payload.text)?,
        color: checked_color(payload.color.as_deref())?,
        important: payload.important,
    };
    match deps.db.create_highlight(&new, MAX_HIGHLIGHTS_PER_DOCUMENT)? {
        HighlightCreated::Created(highlight) => Ok(highlight),
        HighlightCreated::DocumentMissing => Err(AppError::not_found(format!("document not found: {document_id}"))),
        HighlightCreated::LimitReached => Err(AppError::conflict_because_with(
            "highlight_limit",
            format!("document {document_id} already has {MAX_HIGHLIGHTS_PER_DOCUMENT} highlights; delete some first"),
            serde_json::json!({ "limit": MAX_HIGHLIGHTS_PER_DOCUMENT }),
        )),
    }
}

pub fn patch_highlight_view(
    deps: &LibraryDeps<'_>,
    document_id: &str,
    highlight_id: &str,
    payload: &PatchHighlightInput,
) -> Result<HighlightRecord, AppError> {
    let highlight = match payload.important {
        Some(important) => deps.db.set_highlight_important(document_id, highlight_id, important)?,
        None => deps.db.get_highlight(document_id, highlight_id)?,
    };
    highlight.ok_or_else(|| highlight_not_found(document_id, highlight_id))
}

pub fn delete_highlight_view(deps: &LibraryDeps<'_>, document_id: &str, highlight_id: &str) -> Result<HighlightDeleteResultView, AppError> {
    if !deps.db.trash_highlight(document_id, highlight_id)? {
        return Err(highlight_not_found(document_id, highlight_id));
    }
    Ok(HighlightDeleteResultView { highlight_id: highlight_id.to_string(), deleted: true })
}
