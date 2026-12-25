//! 阅读页手写笔迹（2026-12-25）：`/documents/:document_id/ink`。行在数据库包的 `reader_ink.rs`，这里校验请求、分段、出错的说法。
//! 方案 docs/ops/planning/reader-redesign/20261225-手写笔迹存书库-后端.md，契约 `reader-ink.v1`。

use std::collections::HashSet;

use retainpdf_api_base::error::AppError;
use retainpdf_data::db::{InkChange, InkChanged, InkPosition, InkRange, InkStroke};
use serde::{Deserialize, Serialize};

use crate::LibraryDeps;

/// 一本书最多几笔。
pub const MAX_INK_STROKES_PER_DOCUMENT: i64 = 50_000;
/// 一笔最多几个点。
pub const MAX_INK_STROKE_POINTS: usize = 2_000;
/// 一次最多存几笔、几个点，删几笔。
pub const MAX_INK_UPSERTS: usize = 200;
pub const MAX_INK_UPSERT_POINTS: usize = 40_000;
pub const MAX_INK_DELETES: usize = 1_000;
/// 一次最多返回几笔、几个点（先到哪个算哪个，后面的用 `next_cursor` 接着取）。
pub const MAX_INK_PAGE_STROKES: usize = 1_000;
pub const MAX_INK_PAGE_POINTS: usize = 200_000;

const INK_PANES: [&str; 2] = ["source", "translated"];
const INK_TOOLS: [&str; 3] = ["pen", "pencil", "highlighter"];
const INK_COLORS: [&str; 4] = ["danger", "accent", "ok", "gold"];
/// 线宽，按页宽的比例。
const INK_WIDTHS: std::ops::RangeInclusive<f64> = 0.0005..=0.1;
const MAX_STROKE_ID_CHARS: usize = 64;
/// JavaScript 里能准确表示的最大整数。
const MAX_DRAWN_AT: i64 = 9_007_199_254_740_991;

/// `GET /documents/:document_id/ink`。
#[derive(Debug, Default, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct ListInkQuery {
    /// 从第几页、到第几页（都含）；都不给是整本书。
    #[serde(default)]
    pub page_from: Option<u32>,
    #[serde(default)]
    pub page_to: Option<u32>,
    /// 上一段的 `next_cursor`。
    #[serde(default)]
    pub cursor: Option<String>,
}

#[derive(Debug, Serialize)]
pub struct InkPageView {
    pub strokes: Vec<InkStroke>,
    /// 后面还有时给，原样带回来接着取；到头了是 null。
    pub next_cursor: Option<String>,
}

/// `POST /documents/:document_id/ink/changes`。
#[derive(Debug, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct InkChangesInput {
    #[serde(default)]
    pub upserts: Vec<InkStroke>,
    #[serde(default)]
    pub deletes: Vec<String>,
}

/// 游标是上一段最后一笔的位置：`<页>.<画的时刻>.<编号>`（编号里不会有点）。
fn cursor_after(stroke: &InkStroke) -> String {
    format!("{}.{}.{}", stroke.page, stroke.drawn_at, stroke.stroke_id)
}

fn checked_cursor(cursor: &str) -> Result<InkPosition, AppError> {
    let mut parts = cursor.splitn(3, '.');
    let mut position = || {
        let page = parts.next()?.parse().ok()?;
        let drawn_at = parts.next()?.parse().ok()?;
        let stroke_id = parts.next().filter(|id| is_stroke_id(id))?.to_string();
        Some(InkPosition { page, drawn_at, stroke_id })
    };
    position().ok_or_else(|| AppError::bad_request("cursor must be a next_cursor returned by this endpoint"))
}

fn is_stroke_id(id: &str) -> bool {
    (1..=MAX_STROKE_ID_CHARS).contains(&id.len()) && id.bytes().all(|byte| byte.is_ascii_alphanumeric() || matches!(byte, b'-' | b'_'))
}

fn checked_stroke_id(id: &str) -> Result<(), AppError> {
    if is_stroke_id(id) {
        return Ok(());
    }
    Err(AppError::bad_request(format!("stroke_id must be 1 to {MAX_STROKE_ID_CHARS} letters, digits, '-' or '_'")))
}

/// 校验一笔，把点收成五位小数（一页宽的十万分之一，肉眼看不出，省一半地方）。
fn checked_stroke(mut stroke: InkStroke) -> Result<InkStroke, AppError> {
    checked_stroke_id(&stroke.stroke_id)?;
    let bad = |what: String| Err(AppError::bad_request(format!("stroke {}: {what}", stroke.stroke_id)));
    if stroke.page < 1 {
        return bad("page must be at least 1".to_string());
    }
    for (field, value, known) in
        [("pane", &stroke.pane, &INK_PANES[..]), ("tool", &stroke.tool, &INK_TOOLS[..]), ("color", &stroke.color, &INK_COLORS[..])]
    {
        if !known.contains(&value.as_str()) {
            return bad(format!("{field} must be one of: {}", known.join(", ")));
        }
    }
    if !INK_WIDTHS.contains(&stroke.width) {
        return bad(format!("width must be between {} and {}", INK_WIDTHS.start(), INK_WIDTHS.end()));
    }
    if !(0..=MAX_DRAWN_AT).contains(&stroke.drawn_at) {
        return bad("drawn_at must be a time in milliseconds".to_string());
    }
    if !(1..=MAX_INK_STROKE_POINTS).contains(&stroke.points.len()) {
        return bad(format!("points must have 1 to {MAX_INK_STROKE_POINTS} items"));
    }
    if !stroke.points.iter().flatten().all(|value| (0.0..=1.0).contains(value)) {
        return bad("points must be between 0 and 1".to_string());
    }
    for value in stroke.points.iter_mut().flatten() {
        *value = (*value * 1e5).round() / 1e5;
    }
    Ok(stroke)
}

pub fn list_ink_view(deps: &LibraryDeps<'_>, document_id: &str, query: &ListInkQuery) -> Result<InkPageView, AppError> {
    if query.page_from == Some(0) || query.page_to == Some(0) {
        return Err(AppError::bad_request("page_from and page_to must be at least 1"));
    }
    if let (Some(from), Some(to)) = (query.page_from, query.page_to) {
        if from > to {
            return Err(AppError::bad_request("page_from must not be after page_to"));
        }
    }
    let after = query.cursor.as_deref().filter(|cursor| !cursor.is_empty()).map(checked_cursor).transpose()?;
    deps.db.get_document(document_id).map_err(|error| AppError::from_lookup(error, format!("document not found: {document_id}")))?;
    let range = InkRange {
        page_from: query.page_from,
        page_to: query.page_to,
        after,
        max_strokes: MAX_INK_PAGE_STROKES,
        max_points: MAX_INK_PAGE_POINTS,
    };
    let (strokes, more) = deps.db.list_ink_strokes(document_id, &range)?;
    let next_cursor = strokes.last().filter(|_| more).map(cursor_after);
    Ok(InkPageView { strokes, next_cursor })
}

pub fn change_ink_view(deps: &LibraryDeps<'_>, document_id: &str, payload: InkChangesInput) -> Result<InkChanged, AppError> {
    let InkChangesInput { upserts, deletes } = payload;
    if upserts.len() > MAX_INK_UPSERTS {
        return Err(AppError::bad_request(format!("upserts must have at most {MAX_INK_UPSERTS} items")));
    }
    if deletes.len() > MAX_INK_DELETES {
        return Err(AppError::bad_request(format!("deletes must have at most {MAX_INK_DELETES} items")));
    }
    if upserts.iter().map(|stroke| stroke.points.len()).sum::<usize>() > MAX_INK_UPSERT_POINTS {
        return Err(AppError::bad_request(format!("upserts must have at most {MAX_INK_UPSERT_POINTS} points in total")));
    }
    let strokes = upserts.into_iter().map(checked_stroke).collect::<Result<Vec<_>, _>>()?;
    for stroke_id in &deletes {
        checked_stroke_id(stroke_id)?;
    }
    let deleted: HashSet<&str> = deletes.iter().map(String::as_str).collect();
    if let Some(both) = strokes.iter().find(|stroke| deleted.contains(stroke.stroke_id.as_str())) {
        return Err(AppError::bad_request(format!("stroke {} is in both upserts and deletes", both.stroke_id)));
    }
    let versions: HashSet<&str> = strokes.iter().filter_map(|stroke| stroke.translation_version_id.as_deref()).collect();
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
    match deps.db.change_ink_strokes(document_id, &strokes, &deletes, MAX_INK_STROKES_PER_DOCUMENT)? {
        InkChange::Done(changed) => Ok(changed),
        InkChange::DocumentMissing => Err(AppError::not_found(format!("document not found: {document_id}"))),
        InkChange::LimitReached => Err(AppError::conflict_because_with(
            "ink_limit",
            format!("document {document_id} can have at most {MAX_INK_STROKES_PER_DOCUMENT} ink strokes; delete some first"),
            serde_json::json!({ "limit": MAX_INK_STROKES_PER_DOCUMENT }),
        )),
    }
}
