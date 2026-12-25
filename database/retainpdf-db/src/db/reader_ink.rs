//! 阅读页手写笔迹（v53，见迁移 `v53_reader_ink_strokes.sql`）：一笔一行，编号由客户端给。笔迹只有加和删：已经存着的编号
//! 再来一次原样留着，所以客户端没收到回复可以整批重发。删是真删；不进多设备同步。
//!
//! 这里只管行。校验（编号、比例、点数、版本是不是这本书的）在书库包的 `ink.rs`。

use anyhow::Result;
use rusqlite::{params, OptionalExtension, TransactionBehavior};
use serde::{Deserialize, Serialize};

use super::Db;

/// 一笔（接口的请求和返回都是这个形状）。
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct InkStroke {
    pub stroke_id: String,
    /// 第几页，从 1 起。
    pub page: u32,
    /// `source` 原文 / `translated` 译文。
    pub pane: String,
    /// 画在译文上时是哪一版；None = 没记版本。
    pub translation_version_id: Option<String>,
    /// `pen` / `pencil` / `highlighter`。
    pub tool: String,
    /// 皮肤里的语义色名：`danger` / `accent` / `ok` / `gold`。
    pub color: String,
    /// 线宽，按页宽的比例。
    pub width: f64,
    /// `[x, y]`，按页宽、页高的比例（0–1）。
    pub points: Vec<[f64; 2]>,
    /// 画完的时刻，毫秒。
    pub drawn_at: i64,
}

/// 从哪一笔后面接着列（列表按 页、画的时刻、编号 排）。
#[derive(Debug, Clone, PartialEq)]
pub struct InkPosition {
    pub page: u32,
    pub drawn_at: i64,
    pub stroke_id: String,
}

/// 列哪一段。
#[derive(Debug, Clone, Default)]
pub struct InkRange {
    pub page_from: Option<u32>,
    pub page_to: Option<u32>,
    pub after: Option<InkPosition>,
    /// 最多几笔。
    pub max_strokes: usize,
    /// 最多几个点；第一笔不受它限制，一定往前走。
    pub max_points: usize,
}

/// 一批改动存完的结果。
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
pub struct InkChanged {
    /// 新存了几笔。
    pub saved: usize,
    /// 编号已经存着、没动的几笔。
    pub existing: usize,
    /// 真删掉了几笔。
    pub deleted: usize,
}

pub enum InkChange {
    Done(InkChanged),
    /// 存完会超过一本书的上限，整批都没存。
    LimitReached,
    /// 没有这本书。
    DocumentMissing,
}

impl Db {
    /// 列一段，按 页、画的时刻、编号 排；第二项是后面还有没有。
    pub fn list_ink_strokes(&self, document_id: &str, range: &InkRange) -> Result<(Vec<InkStroke>, bool)> {
        let conn = self.connect()?;
        let after = range.after.as_ref();
        let mut stmt = conn.prepare(
            "SELECT stroke_id, page, pane, translation_version_id, tool, color, width, points_json, drawn_at
             FROM reader_ink_strokes
             WHERE document_id = ?1 AND page >= ?2 AND page <= ?3 AND (page, drawn_at, stroke_id) > (?4, ?5, ?6)
             ORDER BY page, drawn_at, stroke_id",
        )?;
        let mut rows = stmt.query(params![
            document_id,
            // 有起点时直接从起点那一页找起，前面的页不用扫
            range.page_from.unwrap_or(1).max(after.map_or(1, |at| at.page)),
            range.page_to.unwrap_or(u32::MAX),
            after.map_or(0, |at| at.page),
            after.map_or(0, |at| at.drawn_at),
            after.map_or("", |at| at.stroke_id.as_str()),
        ])?;
        let mut strokes: Vec<InkStroke> = Vec::new();
        let mut points_so_far = 0;
        while let Some(row) = rows.next()? {
            if strokes.len() >= range.max_strokes {
                return Ok((strokes, true));
            }
            let points: Vec<[f64; 2]> = serde_json::from_str(row.get_ref(7)?.as_str()?)?;
            points_so_far += points.len();
            if points_so_far > range.max_points && !strokes.is_empty() {
                return Ok((strokes, true));
            }
            strokes.push(InkStroke {
                stroke_id: row.get(0)?,
                page: row.get(1)?,
                pane: row.get(2)?,
                translation_version_id: row.get(3)?,
                tool: row.get(4)?,
                color: row.get(5)?,
                width: row.get(6)?,
                points,
                drawn_at: row.get(8)?,
            });
        }
        Ok((strokes, false))
    }

    /// 存一批改动，要么全成要么全不成。存完这本书超过 `max_strokes` 笔就整批不要（只删不加的不受它限制）。
    pub fn change_ink_strokes(&self, document_id: &str, upserts: &[InkStroke], deletes: &[String], max_strokes: i64) -> Result<InkChange> {
        let mut conn = self.connect()?;
        let tx = conn.transaction_with_behavior(TransactionBehavior::Immediate)?;
        let known: Option<i64> =
            tx.query_row("SELECT 1 FROM item_files WHERE file_id = ?1", params![document_id], |row| row.get(0)).optional()?;
        if known.is_none() {
            return Ok(InkChange::DocumentMissing);
        }
        let mut changed = InkChanged { saved: 0, existing: 0, deleted: 0 };
        {
            let mut delete = tx.prepare("DELETE FROM reader_ink_strokes WHERE document_id = ?1 AND stroke_id = ?2")?;
            for stroke_id in deletes {
                changed.deleted += delete.execute(params![document_id, stroke_id])?;
            }
            let mut insert = tx.prepare(
                "INSERT INTO reader_ink_strokes (document_id, stroke_id, page, pane, translation_version_id, tool, color, width, points_json, drawn_at)
                 VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)
                 ON CONFLICT(document_id, stroke_id) DO NOTHING",
            )?;
            for stroke in upserts {
                changed.saved += insert.execute(params![
                    document_id,
                    stroke.stroke_id,
                    stroke.page,
                    stroke.pane,
                    stroke.translation_version_id,
                    stroke.tool,
                    stroke.color,
                    stroke.width,
                    serde_json::to_string(&stroke.points)?,
                    stroke.drawn_at,
                ])?;
            }
        }
        changed.existing = upserts.len() - changed.saved;
        if changed.saved > 0 {
            let count: i64 =
                tx.query_row("SELECT COUNT(*) FROM reader_ink_strokes WHERE document_id = ?1", params![document_id], |row| row.get(0))?;
            if count > max_strokes {
                return Ok(InkChange::LimitReached);
            }
        }
        tx.commit()?;
        Ok(InkChange::Done(changed))
    }
}

#[cfg(test)]
#[path = "reader_ink_tests.rs"]
mod tests;
