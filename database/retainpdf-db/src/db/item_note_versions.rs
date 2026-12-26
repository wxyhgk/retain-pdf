//! 笔记正文的版本和旧正文（v56）。
//!
//! - **版本**（`revision`）是正文的指纹，不存：正文一样版本就一样，谁改的（接口、别的设备同步来的）都算得出来。只看正文——位置、
//!   重点各改各的、互不覆盖，会丢字的只有正文，和多设备同步的规则一致。
//! - **旧正文**在正文被改掉之前留一份（[`keep_replaced_body`]），接口改、同步写进来都走这里。只在本机。

use anyhow::Result;
use rusqlite::{params, Connection, OptionalExtension};
use serde::Serialize;

use crate::models::domain::{now_iso, seconds_since_iso};

use super::documents::sha256_hex;
use super::item_notes::load_note;
use super::Db;

/// 接着写的时候，这么久之内只留一份。
const KEEP_EVERY_SECONDS: i64 = 600;
/// 一条笔记最多留几份，多了丢最早的。
pub const MAX_NOTE_VERSIONS: i64 = 50;
/// 一次换掉、删掉这么多字，不等 10 分钟也留：整段重写、AI 改写、别的设备改的，换下来的字别处没有。
const LARGE_LOSS_CHARS: usize = 200;
/// 短笔记按比例算：至少这么多字、而且占了一半以上。
const SMALL_NOTE_LOSS_CHARS: usize = 20;
/// 列表里带的开头几个字。
const PREVIEW_CHARS: usize = 120;

/// 一份旧正文（列表里的，不带全文）。
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct NoteVersionSummary {
    pub version_id: String,
    pub revision: String,
    /// 什么时候被换下来的。
    pub replaced_at: String,
    /// 全文多少字。
    pub chars: usize,
    /// 开头 120 个字。
    pub preview: String,
}

/// 一份旧正文，带全文。
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct NoteVersionRecord {
    pub version_id: String,
    pub note_id: String,
    pub revision: String,
    pub replaced_at: String,
    pub body: String,
}

/// 正文的版本：正文变了它就变，改回去它也回去。
pub(super) fn revision_of(body: &str) -> String {
    sha256_hex(body.as_bytes())[..16].to_string()
}

fn version_id(seq: i64) -> String {
    format!("nv-{seq}")
}

/// 从 `old` 改成 `new`，`old` 里有多少字不见了：去掉两头一样的，中间剩下的。
fn lost_chars(old: &str, new: &str) -> usize {
    let same_start = old.chars().zip(new.chars()).take_while(|(a, b)| a == b).count();
    let rest = old.chars().count().min(new.chars().count()) - same_start;
    let same_end = old.chars().rev().zip(new.chars().rev()).take(rest).take_while(|(a, b)| a == b).count();
    old.chars().count() - same_start - same_end
}

fn is_large_loss(old: &str, new: &str) -> bool {
    let lost = lost_chars(old, new);
    lost >= LARGE_LOSS_CHARS || (lost >= SMALL_NOTE_LOSS_CHARS && lost * 2 >= old.chars().count())
}

/// 笔记的正文要换成 `new_body` 了：该留的话把现在的留一份。在改正文的同一个事务里、改之前调。没有这条笔记、正文没变就什么都不做。
pub(super) fn keep_replaced_body(conn: &Connection, note_id: &str, new_body: &str) -> Result<()> {
    let old: Option<String> =
        conn.query_row("SELECT body FROM item_notes WHERE item_id = ?1", params![note_id], |row| row.get(0)).optional()?;
    let Some(old) = old.filter(|old| old != new_body) else { return Ok(()) };
    let latest: Option<(String, String)> = conn
        .query_row(
            "SELECT body, replaced_at FROM item_note_versions WHERE item_id = ?1 ORDER BY seq DESC LIMIT 1",
            params![note_id],
            |row| Ok((row.get(0)?, row.get(1)?)),
        )
        .optional()?;
    if let Some((latest_body, replaced_at)) = latest {
        // 时间在将来（时钟往回调过）、解析不出来的，当成很久以前：宁可多留一份。
        let recent = seconds_since_iso(&replaced_at).is_some_and(|age| (0..KEEP_EVERY_SECONDS).contains(&age));
        if latest_body == old || (recent && !is_large_loss(&old, new_body)) {
            return Ok(());
        }
    }
    conn.execute(
        "INSERT INTO item_note_versions (item_id, body, replaced_at) VALUES (?1, ?2, ?3)",
        params![note_id, old, now_iso()],
    )?;
    conn.execute(
        "DELETE FROM item_note_versions WHERE item_id = ?1
           AND seq NOT IN (SELECT seq FROM item_note_versions WHERE item_id = ?1 ORDER BY seq DESC LIMIT ?2)",
        params![note_id, MAX_NOTE_VERSIONS],
    )?;
    Ok(())
}

impl Db {
    /// 一条笔记留着的旧正文，新的在前。笔记不在这本书上、在回收站里返回 None。
    pub fn list_note_versions(&self, document_id: &str, note_id: &str) -> Result<Option<Vec<NoteVersionSummary>>> {
        let conn = self.connect()?;
        if load_note(&conn, document_id, note_id)?.is_none() {
            return Ok(None);
        }
        let mut stmt = conn.prepare("SELECT seq, body, replaced_at FROM item_note_versions WHERE item_id = ?1 ORDER BY seq DESC")?;
        let rows = stmt.query_map(params![note_id], |row| {
            let body: String = row.get(1)?;
            Ok(NoteVersionSummary {
                version_id: version_id(row.get(0)?),
                revision: revision_of(&body),
                replaced_at: row.get(2)?,
                chars: body.chars().count(),
                preview: body.chars().take(PREVIEW_CHARS).collect(),
            })
        })?;
        Ok(Some(rows.collect::<rusqlite::Result<_>>()?))
    }

    /// 一份旧正文的全文。笔记不在这本书上、在回收站里，或者没有这一份（被更新的挤掉了）返回 None。
    pub fn get_note_version(&self, document_id: &str, note_id: &str, version: &str) -> Result<Option<NoteVersionRecord>> {
        let Some(seq) = version.strip_prefix("nv-").and_then(|seq| seq.parse::<i64>().ok()) else { return Ok(None) };
        let conn = self.connect()?;
        if load_note(&conn, document_id, note_id)?.is_none() {
            return Ok(None);
        }
        Ok(conn
            .query_row(
                "SELECT body, replaced_at FROM item_note_versions WHERE seq = ?1 AND item_id = ?2",
                params![seq, note_id],
                |row| {
                    let body: String = row.get(0)?;
                    Ok(NoteVersionRecord {
                        version_id: version_id(seq),
                        note_id: note_id.to_string(),
                        revision: revision_of(&body),
                        replaced_at: row.get(1)?,
                        body,
                    })
                },
            )
            .optional()?)
    }
}

#[cfg(test)]
#[path = "item_note_versions_tests.rs"]
mod tests;
