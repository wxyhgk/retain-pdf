//! 阅读页选中高亮（v50，见迁移 `v50_item_annotations.sql`）：一条高亮是主表 `library_items` 的一行（`item_type = 'annotation'`，
//! 挂在这本书的文献条目下面），位置和选中的字在 `item_annotations`（`annotation_type = 'highlight'`）。删是进回收站（主表写
//! `deleted_at`），列表不出现。照笔记（`item_notes.rs`）的做法。
//!
//! 这里只管行：建、列、标成重点、删。校验（框的个数和比例、字数、版本是不是这本书的）在书库包的 `highlights.rs`。

use anyhow::{Context, Result};
use rusqlite::{params, Connection, OptionalExtension, TransactionBehavior};
use serde::{Deserialize, Serialize};

use crate::models::domain::{build_job_id, now_iso};

use super::Db;

/// 页上的一个框，都是这一页宽高的比例（0–1）。
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct HighlightRect {
    pub x: f64,
    pub y: f64,
    pub w: f64,
    pub h: f64,
}

/// 一条高亮（就是接口返回的形状）。
#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct HighlightRecord {
    pub highlight_id: String,
    pub document_id: String,
    /// `source` 原文 / `translated` 译文。
    pub pane: String,
    pub page: u32,
    /// 划在译文上时是哪一版译文；没有是 None。
    pub translation_version_id: Option<String>,
    /// 选区开头那一块的块编号；没有是 None。
    pub item_id: Option<String>,
    pub rects: Vec<HighlightRect>,
    /// 选中的字。
    pub text: String,
    /// 现在只有 `yellow`。
    pub color: String,
    /// 用户标成了重点。
    pub important: bool,
    pub created_at: String,
}

/// 建一条要的东西（调用方校验过）。
pub struct NewHighlight<'a> {
    pub document_id: &'a str,
    pub pane: &'a str,
    pub page: u32,
    pub translation_version_id: Option<&'a str>,
    pub item_id: Option<&'a str>,
    pub rects: &'a [HighlightRect],
    pub text: &'a str,
    pub color: &'a str,
    pub important: bool,
}

pub enum HighlightCreated {
    Created(HighlightRecord),
    /// 这本书的高亮已经到上限。
    LimitReached,
    /// 没有这本书。
    DocumentMissing,
}

const HIGHLIGHT_COLUMNS: &str = "a.item_id, a.file_id, a.pane, a.page, a.translation_version_id, a.block_id, a.rects_json,
     a.quote_exact, a.color, i.created_at, a.important";

fn row_to_highlight(row: &rusqlite::Row<'_>) -> rusqlite::Result<HighlightRecord> {
    let rects_json: String = row.get(6)?;
    let rects = serde_json::from_str(&rects_json)
        .map_err(|error| rusqlite::Error::FromSqlConversionFailure(6, rusqlite::types::Type::Text, Box::new(error)))?;
    Ok(HighlightRecord {
        highlight_id: row.get(0)?,
        document_id: row.get(1)?,
        pane: row.get(2)?,
        page: row.get(3)?,
        translation_version_id: row.get(4)?,
        item_id: row.get(5)?,
        rects,
        text: row.get(7)?,
        color: row.get(8)?,
        created_at: row.get(9)?,
        important: row.get(10)?,
    })
}

fn load_highlight(conn: &Connection, document_id: &str, highlight_id: &str) -> Result<Option<HighlightRecord>> {
    Ok(conn
        .query_row(
            &format!(
                "SELECT {HIGHLIGHT_COLUMNS} FROM item_annotations a JOIN library_items i ON i.item_id = a.item_id
                 WHERE a.item_id = ?1 AND a.file_id = ?2 AND a.annotation_type = 'highlight' AND i.deleted_at IS NULL"
            ),
            params![highlight_id, document_id],
            row_to_highlight,
        )
        .optional()?)
}

impl Db {
    /// 建一条。书上已经有 `max_highlights` 条（不算回收站里的）就不建。
    pub fn create_highlight(&self, new: &NewHighlight<'_>, max_highlights: i64) -> Result<HighlightCreated> {
        let first = new.rects.first().context("a highlight needs at least one rect")?;
        let rects_json = serde_json::to_string(new.rects)?;
        let mut conn = self.connect()?;
        let tx = conn.transaction_with_behavior(TransactionBehavior::Immediate)?;
        let book: Option<(String, String)> = tx
            .query_row(
                "SELECT f.item_id, i.owner_user_id FROM item_files f JOIN library_items i ON i.item_id = f.item_id WHERE f.file_id = ?1",
                params![new.document_id],
                |row| Ok((row.get(0)?, row.get(1)?)),
            )
            .optional()?;
        let Some((book_item, owner)) = book else { return Ok(HighlightCreated::DocumentMissing) };
        let count: i64 = tx.query_row(
            "SELECT COUNT(*) FROM item_annotations a JOIN library_items i ON i.item_id = a.item_id
             WHERE a.file_id = ?1 AND a.annotation_type = 'highlight' AND i.deleted_at IS NULL",
            params![new.document_id],
            |row| row.get(0),
        )?;
        if count >= max_highlights {
            return Ok(HighlightCreated::LimitReached);
        }
        let highlight_id = format!("hl-{}", build_job_id());
        let now = now_iso();
        tx.execute(
            "INSERT INTO library_items (item_id, item_type, parent_item_id, created_at, updated_at, owner_user_id)
             VALUES (?1, 'annotation', ?2, ?3, ?3, ?4)",
            params![highlight_id, book_item, now, owner],
        )?;
        tx.execute(
            "INSERT INTO item_annotations (item_id, file_id, annotation_type, color, pane, page, translation_version_id, block_id,
                 rects_json, sort_y, quote_exact, important)
             VALUES (?1, ?2, 'highlight', ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11)",
            params![
                highlight_id,
                new.document_id,
                new.color,
                new.pane,
                new.page,
                new.translation_version_id,
                new.item_id,
                rects_json,
                first.y,
                new.text,
                new.important,
            ],
        )?;
        let record = load_highlight(&tx, new.document_id, &highlight_id)?.context("load inserted highlight")?;
        tx.commit()?;
        Ok(HighlightCreated::Created(record))
    }

    /// 这本书的高亮（不含回收站里的），按页、第一个框的纵坐标、建的时间排。
    pub fn list_highlights(&self, document_id: &str) -> Result<Vec<HighlightRecord>> {
        let conn = self.connect()?;
        let mut stmt = conn.prepare(&format!(
            "SELECT {HIGHLIGHT_COLUMNS} FROM item_annotations a JOIN library_items i ON i.item_id = a.item_id
             WHERE a.file_id = ?1 AND a.annotation_type = 'highlight' AND i.deleted_at IS NULL
             ORDER BY a.page, a.sort_y, i.created_at, a.item_id"
        ))?;
        let rows = stmt.query_map(params![document_id], row_to_highlight)?;
        Ok(rows.collect::<rusqlite::Result<Vec<_>>>()?)
    }

    /// 一条；不在这本书上、在回收站里返回 None。
    pub fn get_highlight(&self, document_id: &str, highlight_id: &str) -> Result<Option<HighlightRecord>> {
        let conn = self.connect()?;
        load_highlight(&conn, document_id, highlight_id)
    }

    /// 标成重点、取消重点，返回改后的。不在这本书上、在回收站里返回 None。
    pub fn set_highlight_important(&self, document_id: &str, highlight_id: &str, important: bool) -> Result<Option<HighlightRecord>> {
        let mut conn = self.connect()?;
        let tx = conn.transaction_with_behavior(TransactionBehavior::Immediate)?;
        if load_highlight(&tx, document_id, highlight_id)?.is_none() {
            return Ok(None);
        }
        tx.execute("UPDATE item_annotations SET important = ?1 WHERE item_id = ?2", params![important, highlight_id])?;
        tx.execute("UPDATE library_items SET updated_at = ?1 WHERE item_id = ?2", params![now_iso(), highlight_id])?;
        let record = load_highlight(&tx, document_id, highlight_id)?;
        tx.commit()?;
        Ok(record)
    }

    /// 删一条：进回收站（主表写 `deleted_at`）。不在这本书上、已经在回收站里返回 false。
    pub fn trash_highlight(&self, document_id: &str, highlight_id: &str) -> Result<bool> {
        let conn = self.connect()?;
        let now = now_iso();
        Ok(conn.execute(
            "UPDATE library_items SET deleted_at = ?1, updated_at = ?1
             WHERE item_id = ?2 AND item_type = 'annotation' AND deleted_at IS NULL
               AND item_id IN (SELECT item_id FROM item_annotations WHERE file_id = ?3 AND annotation_type = 'highlight')",
            params![now, highlight_id, document_id],
        )? > 0)
    }
}

#[cfg(test)]
#[path = "item_annotations_tests.rs"]
mod tests;
