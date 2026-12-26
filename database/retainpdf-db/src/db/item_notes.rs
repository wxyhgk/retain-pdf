//! 阅读页笔记（v48，书库条目模型第 5c 步，见迁移 `v48_item_notes.sql`）：一条笔记是主表 `library_items` 的一行（`item_type = 'note'`，
//! 挂在这本书的文献条目下面），正文和位置在 `item_notes`。删是进回收站（主表写 `deleted_at`），列表不出现。
//!
//! 这里只管行：建、列、读、改、删。校验（长度、比例、版本是不是这本书的）在书库包的 `notes.rs`。

use anyhow::{Context, Result};
use rusqlite::{params, Connection, OptionalExtension, TransactionBehavior};
use serde::Serialize;

use crate::models::domain::{build_job_id, now_iso};

use super::item_note_versions::{keep_replaced_body, revision_of};
use super::Db;

/// 页内位置（占整页的比例，0–1）。
#[derive(Debug, Clone, Copy, PartialEq, Serialize)]
pub struct NotePoint {
    pub x: f64,
    pub y: f64,
}

/// 一条笔记（就是接口返回的形状）。
#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct NoteRecord {
    pub note_id: String,
    pub document_id: String,
    /// `source` 原文 / `translated` 译文。
    pub pane: String,
    pub page: u32,
    /// 钉在译文上时是哪一版译文；没有是 None。
    pub translation_version_id: Option<String>,
    /// 那一块的块编号；没有是 None。
    pub item_id: Option<String>,
    pub point: Option<NotePoint>,
    /// 选中的字；没选是空串。
    pub selected_text: String,
    pub body: String,
    /// 正文的版本：正文变了它就变（见 `item_note_versions.rs`）。
    pub revision: String,
    /// 用户标成了重点。
    pub important: bool,
    pub conversation_id: Option<String>,
    pub message_id: Option<String>,
    pub created_at: String,
    pub updated_at: String,
}

/// 建一条要的东西（调用方校验过）。
pub struct NewNote<'a> {
    pub document_id: &'a str,
    pub pane: &'a str,
    pub page: u32,
    pub translation_version_id: Option<&'a str>,
    pub item_id: Option<&'a str>,
    pub point: Option<NotePoint>,
    pub selected_text: &'a str,
    pub body: &'a str,
    pub important: bool,
    pub conversation_id: Option<&'a str>,
    pub message_id: Option<&'a str>,
}

/// 改一条：给了的才改；`Some(None)` 是清掉。
#[derive(Default)]
pub struct NoteChanges<'a> {
    pub body: Option<&'a str>,
    pub pane: Option<&'a str>,
    pub page: Option<u32>,
    pub translation_version_id: Option<Option<&'a str>>,
    pub item_id: Option<Option<&'a str>>,
    pub point: Option<Option<NotePoint>>,
    pub selected_text: Option<&'a str>,
    pub important: Option<bool>,
    /// 改之前正文该是哪个版本；对不上就什么都不改（[`NoteUpdated::BodyChanged`]）。不给不查。
    pub expected_revision: Option<&'a str>,
}

pub enum NoteUpdated {
    Updated(NoteRecord),
    /// 正文已经不是 `expected_revision` 那个版本：什么都没改，带现在的整条。
    BodyChanged(NoteRecord),
    /// 没有这条（不在这本书上、在回收站里）。
    Missing,
}

pub enum NoteCreated {
    Created(NoteRecord),
    /// 这本书的笔记已经到上限。
    LimitReached,
    /// 没有这本书。
    DocumentMissing,
}

const NOTE_COLUMNS: &str = "n.item_id, n.file_id, n.pane, n.page, n.translation_version_id, n.block_id, n.point_x, n.point_y,
     n.quote_exact, n.body, n.source_conversation_id, n.source_message_id, i.created_at, i.updated_at, n.important";

fn row_to_note(row: &rusqlite::Row<'_>) -> rusqlite::Result<NoteRecord> {
    let point_x: Option<f64> = row.get(6)?;
    let point_y: Option<f64> = row.get(7)?;
    let body: String = row.get(9)?;
    Ok(NoteRecord {
        note_id: row.get(0)?,
        document_id: row.get(1)?,
        pane: row.get(2)?,
        page: row.get(3)?,
        translation_version_id: row.get(4)?,
        item_id: row.get(5)?,
        point: point_x.zip(point_y).map(|(x, y)| NotePoint { x, y }),
        selected_text: row.get(8)?,
        revision: revision_of(&body),
        body,
        conversation_id: row.get(10)?,
        message_id: row.get(11)?,
        created_at: row.get(12)?,
        updated_at: row.get(13)?,
        important: row.get(14)?,
    })
}

pub(super) fn load_note(conn: &Connection, document_id: &str, note_id: &str) -> Result<Option<NoteRecord>> {
    Ok(conn
        .query_row(
            &format!(
                "SELECT {NOTE_COLUMNS} FROM item_notes n JOIN library_items i ON i.item_id = n.item_id
                 WHERE n.item_id = ?1 AND n.file_id = ?2 AND i.deleted_at IS NULL"
            ),
            params![note_id, document_id],
            row_to_note,
        )
        .optional()?)
}

/// 出处的对话、消息不在库里就当没给（删了的对话不挡记笔记）。
fn existing<'a>(conn: &Connection, table: &str, column: &str, id: Option<&'a str>) -> Result<Option<&'a str>> {
    let Some(id) = id else { return Ok(None) };
    let found = conn
        .query_row(&format!("SELECT 1 FROM {table} WHERE {column} = ?1"), params![id], |_| Ok(()))
        .optional()?
        .is_some();
    Ok(found.then_some(id))
}

impl Db {
    /// 这一版译文是不是这本书的。
    pub fn translation_version_belongs(&self, document_id: &str, version_id: &str) -> Result<bool> {
        let conn = self.connect()?;
        Ok(conn
            .query_row(
                "SELECT 1 FROM translation_versions WHERE version_id = ?1 AND document_id = ?2",
                params![version_id, document_id],
                |_| Ok(()),
            )
            .optional()?
            .is_some())
    }

    /// 建一条。书上已经有 `max_notes` 条（不算回收站里的）就不建。
    pub fn create_note(&self, new: &NewNote<'_>, max_notes: i64) -> Result<NoteCreated> {
        let mut conn = self.connect()?;
        let tx = conn.transaction_with_behavior(TransactionBehavior::Immediate)?;
        let book: Option<(String, String)> = tx
            .query_row(
                "SELECT f.item_id, i.owner_user_id FROM item_files f JOIN library_items i ON i.item_id = f.item_id WHERE f.file_id = ?1",
                params![new.document_id],
                |row| Ok((row.get(0)?, row.get(1)?)),
            )
            .optional()?;
        let Some((book_item, owner)) = book else { return Ok(NoteCreated::DocumentMissing) };
        let count: i64 = tx.query_row(
            "SELECT COUNT(*) FROM item_notes n JOIN library_items i ON i.item_id = n.item_id WHERE n.file_id = ?1 AND i.deleted_at IS NULL",
            params![new.document_id],
            |row| row.get(0),
        )?;
        if count >= max_notes {
            return Ok(NoteCreated::LimitReached);
        }
        let conversation_id = existing(&tx, "ask_conversations", "conversation_id", new.conversation_id)?;
        let message_id = existing(&tx, "ask_conversation_messages", "message_id", new.message_id)?;
        let note_id = format!("note-{}", build_job_id());
        let now = now_iso();
        tx.execute(
            "INSERT INTO library_items (item_id, item_type, parent_item_id, created_at, updated_at, owner_user_id)
             VALUES (?1, 'note', ?2, ?3, ?3, ?4)",
            params![note_id, book_item, now, owner],
        )?;
        tx.execute(
            "INSERT INTO item_notes (item_id, file_id, pane, page, translation_version_id, block_id, point_x, point_y, quote_exact, body,
                 source_conversation_id, source_message_id, important)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13)",
            params![
                note_id,
                new.document_id,
                new.pane,
                new.page,
                new.translation_version_id,
                new.item_id,
                new.point.map(|point| point.x),
                new.point.map(|point| point.y),
                new.selected_text,
                new.body,
                conversation_id,
                message_id,
                new.important,
            ],
        )?;
        let record = load_note(&tx, new.document_id, &note_id)?.context("load inserted note")?;
        tx.commit()?;
        Ok(NoteCreated::Created(record))
    }

    /// 这本书的笔记（不含回收站里的），按页、页内纵坐标（没有的排在这一页最后）、建的时间排。
    pub fn list_notes(&self, document_id: &str) -> Result<Vec<NoteRecord>> {
        let conn = self.connect()?;
        let mut stmt = conn.prepare(&format!(
            "SELECT {NOTE_COLUMNS} FROM item_notes n JOIN library_items i ON i.item_id = n.item_id
             WHERE n.file_id = ?1 AND i.deleted_at IS NULL
             ORDER BY n.page, n.point_y IS NULL, n.point_y, i.created_at, n.item_id"
        ))?;
        let rows = stmt.query_map(params![document_id], row_to_note)?;
        Ok(rows.collect::<rusqlite::Result<Vec<_>>>()?)
    }

    /// 一条；不在这本书上、在回收站里返回 None。
    pub fn get_note(&self, document_id: &str, note_id: &str) -> Result<Option<NoteRecord>> {
        let conn = self.connect()?;
        load_note(&conn, document_id, note_id)
    }

    /// 改一条（见 [`NoteChanges`]），`updated_at` 换成现在；正文换掉之前该留的留一份。
    ///
    /// 正文已经是要存的样子不算对不上：上一次其实存上了、只是没收到回答，重发一次照样成功。
    pub fn update_note(&self, document_id: &str, note_id: &str, changes: &NoteChanges<'_>) -> Result<NoteUpdated> {
        let mut conn = self.connect()?;
        let tx = conn.transaction_with_behavior(TransactionBehavior::Immediate)?;
        let Some(current) = load_note(&tx, document_id, note_id)? else { return Ok(NoteUpdated::Missing) };
        let already_saved = changes.body == Some(current.body.as_str());
        if changes.expected_revision.is_some_and(|expected| expected != current.revision) && !already_saved {
            return Ok(NoteUpdated::BodyChanged(current));
        }
        let set = |column: &str, value: &dyn rusqlite::ToSql| -> Result<()> {
            tx.execute(&format!("UPDATE item_notes SET {column} = ?1 WHERE item_id = ?2"), params![value, note_id])?;
            Ok(())
        };
        if let Some(body) = changes.body {
            keep_replaced_body(&tx, note_id, body)?;
            set("body", &body)?;
        }
        if let Some(pane) = changes.pane {
            set("pane", &pane)?;
        }
        if let Some(page) = changes.page {
            set("page", &page)?;
        }
        if let Some(version) = changes.translation_version_id {
            set("translation_version_id", &version)?;
        }
        if let Some(block) = changes.item_id {
            set("block_id", &block)?;
        }
        if let Some(point) = changes.point {
            tx.execute(
                "UPDATE item_notes SET point_x = ?1, point_y = ?2 WHERE item_id = ?3",
                params![point.map(|point| point.x), point.map(|point| point.y), note_id],
            )?;
        }
        if let Some(text) = changes.selected_text {
            set("quote_exact", &text)?;
        }
        if let Some(important) = changes.important {
            set("important", &important)?;
        }
        tx.execute("UPDATE library_items SET updated_at = ?1 WHERE item_id = ?2", params![now_iso(), note_id])?;
        let record = load_note(&tx, document_id, note_id)?.context("load updated note")?;
        tx.commit()?;
        Ok(NoteUpdated::Updated(record))
    }

    /// 删一条：进回收站（主表写 `deleted_at`）。不在这本书上、已经在回收站里返回 false。
    pub fn trash_note(&self, document_id: &str, note_id: &str) -> Result<bool> {
        let conn = self.connect()?;
        let now = now_iso();
        Ok(conn.execute(
            "UPDATE library_items SET deleted_at = ?1, updated_at = ?1
             WHERE item_id = ?2 AND item_type = 'note' AND deleted_at IS NULL
               AND item_id IN (SELECT item_id FROM item_notes WHERE file_id = ?3)",
            params![now, note_id, document_id],
        )? > 0)
    }
}

#[cfg(test)]
#[path = "item_notes_tests.rs"]
mod tests;
