//! 阅读页笔记（2026-11-29，书库条目模型第 5c 步）：`/documents/:document_id/notes`。行在数据库包的 `item_notes.rs`（主表一行 + 子表一行），
//! 这里校验请求、出错的说法。方案 docs/ops/planning/database-redesign/20261129-书库条目第5c步：阅读页笔记.md，契约 `reader-notes.v1`。

use retainpdf_api_base::error::AppError;
use retainpdf_data::db::{NewNote, NoteChanges, NoteCreated, NotePoint, NoteRecord, NoteUpdated, NoteVersionRecord, NoteVersionSummary};
use serde::{Deserialize, Serialize};

use crate::LibraryDeps;

/// 一本书最多几条笔记（不算回收站里的）。
pub const MAX_NOTES_PER_DOCUMENT: i64 = 2000;
pub const MAX_NOTE_BODY_CHARS: usize = 20_000;
pub const MAX_SELECTED_TEXT_CHARS: usize = 4_000;
const MAX_ID_CHARS: usize = 200;

#[derive(Debug, Clone, Copy, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct NotePointInput {
    pub x: f64,
    pub y: f64,
}

/// `POST /documents/:document_id/notes`。
#[derive(Debug, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct CreateNoteInput {
    /// `source` / `translated`。
    pub pane: String,
    /// 第几页，从 1 起。
    pub page: u32,
    pub body: String,
    #[serde(default)]
    pub translation_version_id: Option<String>,
    /// 块编号（`p012-b0003`）。
    #[serde(default)]
    pub item_id: Option<String>,
    #[serde(default)]
    pub point: Option<NotePointInput>,
    #[serde(default)]
    pub selected_text: Option<String>,
    #[serde(default)]
    pub conversation_id: Option<String>,
    #[serde(default)]
    pub message_id: Option<String>,
    /// 标成重点；不给是 false。
    #[serde(default)]
    pub important: bool,
}

/// `PATCH /documents/:document_id/notes/:note_id`：给了的才改；`translation_version_id`、`item_id`、`point` 给 null 是清掉。
#[derive(Debug, Default, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct PatchNoteInput {
    #[serde(default)]
    pub body: Option<String>,
    #[serde(default)]
    pub pane: Option<String>,
    #[serde(default)]
    pub page: Option<u32>,
    #[serde(default, deserialize_with = "present_or_null")]
    pub translation_version_id: Option<Option<String>>,
    #[serde(default, deserialize_with = "present_or_null")]
    pub item_id: Option<Option<String>>,
    #[serde(default, deserialize_with = "present_or_null")]
    pub point: Option<Option<NotePointInput>>,
    #[serde(default)]
    pub selected_text: Option<String>,
    #[serde(default)]
    pub important: Option<bool>,
    /// 改之前这条笔记的 `revision`；正文已经被别处改过就 409 `note_changed`、什么都不改。不给就直接改。
    #[serde(default)]
    pub expected_revision: Option<String>,
}

/// 字段在就是 `Some`（null 是 `Some(None)`），不在由 `#[serde(default)]` 给 `None`。
fn present_or_null<'de, D, T>(deserializer: D) -> Result<Option<Option<T>>, D::Error>
where
    D: serde::Deserializer<'de>,
    T: Deserialize<'de>,
{
    Option::<T>::deserialize(deserializer).map(Some)
}

#[derive(Debug, Serialize)]
pub struct NoteListView {
    pub notes: Vec<NoteRecord>,
}

/// 一条笔记留着的旧正文，新的在前。
#[derive(Debug, Serialize)]
pub struct NoteVersionListView {
    pub versions: Vec<NoteVersionSummary>,
}

#[derive(Debug, Serialize)]
pub struct NoteDeleteResultView {
    pub note_id: String,
    pub deleted: bool,
}

fn checked_pane(pane: &str) -> Result<&str, AppError> {
    match pane {
        "source" | "translated" => Ok(pane),
        _ => Err(AppError::bad_request("pane must be source or translated")),
    }
}

fn checked_page(page: u32) -> Result<u32, AppError> {
    if page < 1 {
        return Err(AppError::bad_request("page must be at least 1"));
    }
    Ok(page)
}

fn checked_body(body: &str) -> Result<&str, AppError> {
    if body.trim().is_empty() {
        return Err(AppError::bad_request("body must not be empty"));
    }
    if body.chars().count() > MAX_NOTE_BODY_CHARS {
        return Err(AppError::bad_request(format!("body must be at most {MAX_NOTE_BODY_CHARS} characters")));
    }
    Ok(body)
}

fn checked_selected_text(text: &str) -> Result<&str, AppError> {
    if text.chars().count() > MAX_SELECTED_TEXT_CHARS {
        return Err(AppError::bad_request(format!("selected_text must be at most {MAX_SELECTED_TEXT_CHARS} characters")));
    }
    Ok(text)
}

fn checked_point(point: &NotePointInput) -> Result<NotePoint, AppError> {
    let in_page = |value: f64| value.is_finite() && (0.0..=1.0).contains(&value);
    if !in_page(point.x) || !in_page(point.y) {
        return Err(AppError::bad_request("point.x and point.y must be between 0 and 1"));
    }
    Ok(NotePoint { x: point.x, y: point.y })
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

fn note_not_found(document_id: &str, note_id: &str) -> AppError {
    AppError::not_found(format!("note not found on document {document_id}: {note_id}"))
}

pub fn list_notes_view(deps: &LibraryDeps<'_>, document_id: &str) -> Result<NoteListView, AppError> {
    deps.db.get_document(document_id).map_err(|error| AppError::from_lookup(error, format!("document not found: {document_id}")))?;
    Ok(NoteListView { notes: deps.db.list_notes(document_id)? })
}

pub fn create_note_view(deps: &LibraryDeps<'_>, document_id: &str, payload: &CreateNoteInput) -> Result<NoteRecord, AppError> {
    let point = payload.point.as_ref().map(checked_point).transpose()?;
    let new = NewNote {
        document_id,
        pane: checked_pane(&payload.pane)?,
        page: checked_page(payload.page)?,
        translation_version_id: checked_version(deps, document_id, payload.translation_version_id.as_deref())?,
        item_id: checked_id(payload.item_id.as_deref(), "item_id")?,
        point,
        selected_text: checked_selected_text(payload.selected_text.as_deref().unwrap_or("").trim())?,
        body: checked_body(&payload.body)?,
        conversation_id: checked_id(payload.conversation_id.as_deref(), "conversation_id")?,
        message_id: checked_id(payload.message_id.as_deref(), "message_id")?,
        important: payload.important,
    };
    match deps.db.create_note(&new, MAX_NOTES_PER_DOCUMENT)? {
        NoteCreated::Created(note) => Ok(note),
        NoteCreated::DocumentMissing => Err(AppError::not_found(format!("document not found: {document_id}"))),
        NoteCreated::LimitReached => Err(AppError::conflict_because_with(
            "note_limit",
            format!("document {document_id} already has {MAX_NOTES_PER_DOCUMENT} notes; delete some first"),
            serde_json::json!({ "limit": MAX_NOTES_PER_DOCUMENT }),
        )),
    }
}

pub fn patch_note_view(deps: &LibraryDeps<'_>, document_id: &str, note_id: &str, payload: &PatchNoteInput) -> Result<NoteRecord, AppError> {
    let translation_version_id = match &payload.translation_version_id {
        Some(version) => Some(checked_version(deps, document_id, version.as_deref())?),
        None => None,
    };
    let point = match &payload.point {
        Some(Some(point)) => Some(Some(checked_point(point)?)),
        Some(None) => Some(None),
        None => None,
    };
    let changes = NoteChanges {
        body: payload.body.as_deref().map(checked_body).transpose()?,
        pane: payload.pane.as_deref().map(checked_pane).transpose()?,
        page: payload.page.map(checked_page).transpose()?,
        translation_version_id,
        item_id: payload.item_id.as_ref().map(|id| checked_id(id.as_deref(), "item_id")).transpose()?,
        point,
        selected_text: payload.selected_text.as_deref().map(str::trim).map(checked_selected_text).transpose()?,
        important: payload.important,
        expected_revision: payload.expected_revision.as_deref(),
    };
    match deps.db.update_note(document_id, note_id, &changes)? {
        NoteUpdated::Updated(note) => Ok(note),
        NoteUpdated::Missing => Err(note_not_found(document_id, note_id)),
        NoteUpdated::BodyChanged(note) => Err(AppError::conflict_because_with(
            "note_changed",
            format!("note {note_id} was changed elsewhere; error.details.note is what it says now"),
            serde_json::json!({ "note": note }),
        )),
    }
}

pub fn list_note_versions_view(deps: &LibraryDeps<'_>, document_id: &str, note_id: &str) -> Result<NoteVersionListView, AppError> {
    let versions = deps.db.list_note_versions(document_id, note_id)?.ok_or_else(|| note_not_found(document_id, note_id))?;
    Ok(NoteVersionListView { versions })
}

pub fn get_note_version_view(
    deps: &LibraryDeps<'_>,
    document_id: &str,
    note_id: &str,
    version_id: &str,
) -> Result<NoteVersionRecord, AppError> {
    deps.db
        .get_note_version(document_id, note_id, version_id)?
        .ok_or_else(|| AppError::not_found(format!("version not found on note {note_id}: {version_id}")))
}

pub fn delete_note_view(deps: &LibraryDeps<'_>, document_id: &str, note_id: &str) -> Result<NoteDeleteResultView, AppError> {
    if !deps.db.trash_note(document_id, note_id)? {
        return Err(note_not_found(document_id, note_id));
    }
    Ok(NoteDeleteResultView { note_id: note_id.to_string(), deleted: true })
}
