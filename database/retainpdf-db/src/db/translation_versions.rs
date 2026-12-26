//! 译文版本（v30）：一本书的几份译文，前端能切换。规则见迁移 `v30_translation_versions.sql` 开头。
//!
//! 这里只管行：建版本、把任务挂进版本、列出、改名、隐藏、书的当前版本。哪些任务算一个版本、读的时候怎么合成，
//! 在任务包（建任务时）和书库包（阅读入口）。

use anyhow::Result;
use rusqlite::{params, OptionalExtension};

use crate::models::domain::build_job_id;
use crate::models::domain::{now_iso, TRANSLATION_VERSION_ORIGIN_STUDY};

use crate::db::Db;

/// 来源版本链最多往上找几层（防环、防异常数据）。
const MAX_VERSION_CHAIN: usize = 32;

#[derive(Debug, Clone, PartialEq, Eq, serde::Serialize)]
pub struct TranslationVersionRecord {
    pub version_id: String,
    pub document_id: String,
    /// 只重翻一部分页时，其余页沿用的版本。
    pub base_version_id: Option<String>,
    /// translate（整本翻译）/ retranslate（重新翻译）/ backfill（迁移时从已有任务回填）/ study（学习版）。
    pub origin: String,
    /// 用户起的名字；空 = 由调用方按翻译设置生成。
    pub label: String,
    pub hidden_at: Option<String>,
    pub created_at: String,
    /// 这个版本的任务，按提交时间排。
    pub job_ids: Vec<String>,
}

const VERSION_COLUMNS: &str = "version_id, document_id, base_version_id, origin, label, hidden_at, created_at";

fn version_from_row(row: &rusqlite::Row<'_>) -> rusqlite::Result<TranslationVersionRecord> {
    Ok(TranslationVersionRecord {
        version_id: row.get(0)?,
        document_id: row.get(1)?,
        base_version_id: row.get(2)?,
        origin: row.get(3)?,
        label: row.get(4)?,
        hidden_at: row.get(5)?,
        created_at: row.get(6)?,
        job_ids: Vec::new(),
    })
}

/// 一份做完的译文：哪个任务、什么时候做完的、在哪个版本、哪本书。
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct FinishedTranslation {
    pub job_id: String,
    pub finished_at: String,
    pub version_id: String,
    pub document_id: String,
}

impl Db {
    /// 新建一个版本（还没有任务）。返回版本编号。
    pub fn create_translation_version(&self, document_id: &str, base_version_id: Option<&str>, origin: &str) -> Result<String> {
        let version_id = format!("tv-{}", build_job_id());
        let conn = self.connect()?;
        conn.execute(
            "INSERT INTO translation_versions (version_id, document_id, base_version_id, origin, created_at)
             VALUES (?1, ?2, ?3, ?4, ?5)",
            params![version_id, document_id, base_version_id, origin, now_iso()],
        )?;
        Ok(version_id)
    }

    /// 把任务挂进版本。一个任务只属于一个版本：已经挂过的不动（返回 false）。
    pub fn add_job_to_translation_version(&self, version_id: &str, job_id: &str) -> Result<bool> {
        let conn = self.connect()?;
        let changed = conn.execute(
            "INSERT OR IGNORE INTO translation_version_jobs (job_id, version_id) VALUES (?1, ?2)",
            params![job_id, version_id],
        )?;
        Ok(changed > 0)
    }

    pub fn translation_version_of_job(&self, job_id: &str) -> Result<Option<String>> {
        let conn = self.connect()?;
        Ok(conn
            .query_row("SELECT version_id FROM translation_version_jobs WHERE job_id = ?1", params![job_id], |row| row.get(0))
            .optional()?)
    }

    pub fn get_translation_version(&self, version_id: &str) -> Result<Option<TranslationVersionRecord>> {
        let conn = self.connect()?;
        let record = conn
            .query_row(
                &format!("SELECT {VERSION_COLUMNS} FROM translation_versions WHERE version_id = ?1"),
                params![version_id],
                version_from_row,
            )
            .optional()?;
        let Some(mut record) = record else { return Ok(None) };
        record.job_ids = version_job_ids(&conn, &record.version_id)?;
        Ok(Some(record))
    }

    /// 一本书的版本，从旧到新：按版本里最早那个任务的提交时间排（同一秒建的版本也按任务先后），再按创建时间、编号兜底。
    /// `include_hidden=false` 时不含隐藏的。没有任务的版本（任务都删了）不列。
    pub fn list_translation_versions(&self, document_id: &str, include_hidden: bool) -> Result<Vec<TranslationVersionRecord>> {
        let conn = self.connect()?;
        let mut statement = conn.prepare(&format!(
            "SELECT {VERSION_COLUMNS} FROM translation_versions tv
             WHERE document_id = ?1 AND (?2 OR hidden_at IS NULL)
             ORDER BY (SELECT MIN(j.created_at) FROM translation_version_jobs tvj JOIN jobs j ON j.job_id = tvj.job_id
                       WHERE tvj.version_id = tv.version_id),
                      created_at, version_id"
        ))?;
        let records = statement
            .query_map(params![document_id, include_hidden], version_from_row)?
            .collect::<rusqlite::Result<Vec<_>>>()?;
        let mut out = Vec::with_capacity(records.len());
        for mut record in records {
            record.job_ids = version_job_ids(&conn, &record.version_id)?;
            if !record.job_ids.is_empty() {
                out.push(record);
            }
        }
        Ok(out)
    }

    /// 自动模式（逐页取最新）不用的任务：隐藏版本里的，和学习版（英语学习，译文里混着英文，用户选了才读）。
    /// 手机版也不用：它重新分了页，和原书的页对不上，不是译文。
    /// 学习版、手机版按任务自己的设置认：同步到另一台设备的任务可能还没有版本。
    pub fn translation_version_jobs_not_in_auto(&self, document_id: &str) -> Result<Vec<String>> {
        let conn = self.connect()?;
        let mut statement = conn.prepare(
            "SELECT tvj.job_id FROM translation_version_jobs tvj
             JOIN translation_versions tv ON tv.version_id = tvj.version_id
             WHERE tv.document_id = ?1 AND tv.hidden_at IS NOT NULL
             UNION
             SELECT job_id FROM jobs
             WHERE document_id = ?1 AND workflow = 'render'
               AND CASE WHEN json_valid(request_json) THEN json_type(request_json, '$.render.study') = 'object'
                        OR json_type(request_json, '$.render.phone') = 'object' END",
        )?;
        let jobs = statement.query_map(params![document_id], |row| row.get(0))?.collect::<rusqlite::Result<Vec<String>>>()?;
        Ok(jobs)
    }

    /// `since` 以后做完、还没有照它生成过学习版的译文，先做完的在前。
    ///
    /// 生成过的不管成没成都算（失败了不来回重试），译文后来又重排过、续跑过（完成时间变新）的算没生成过。书上还有任务在排队、在跑的先不列。
    /// 隐藏的版本、学习版自己不列；别的设备同步来的任务没有版本，也不在里面。
    pub fn translations_without_study_version(&self, since: &str) -> Result<Vec<FinishedTranslation>> {
        let conn = self.connect()?;
        let mut statement = conn.prepare(
            "SELECT j.job_id, j.finished_at, tv.version_id, tv.document_id
             FROM jobs j
             JOIN translation_version_jobs tvj ON tvj.job_id = j.job_id
             JOIN translation_versions tv ON tv.version_id = tvj.version_id
             WHERE j.status = 'succeeded' AND j.finished_at >= ?1 AND tv.origin <> 'study' AND tv.hidden_at IS NULL
               AND NOT EXISTS (SELECT 1 FROM jobs busy WHERE busy.document_id = tv.document_id AND busy.status IN ('queued', 'running'))
               AND NOT EXISTS (
                   SELECT 1 FROM translation_versions sv
                   JOIN translation_version_jobs svj ON svj.version_id = sv.version_id
                   JOIN jobs s ON s.job_id = svj.job_id
                   WHERE sv.document_id = tv.document_id AND sv.origin = 'study' AND s.created_at >= j.finished_at
                     AND CASE WHEN json_valid(s.request_json) THEN json_extract(s.request_json, '$.source.artifact_job_id') END = j.job_id)
             ORDER BY j.finished_at, j.job_id",
        )?;
        let rows = statement.query_map(params![since], |row| {
            Ok(FinishedTranslation { job_id: row.get(0)?, finished_at: row.get(1)?, version_id: row.get(2)?, document_id: row.get(3)? })
        })?;
        Ok(rows.collect::<rusqlite::Result<_>>()?)
    }

    /// 最近一次生成学习版的任务（哪本书的都算）：自动生成时照它的难度。
    pub fn latest_study_job(&self) -> Result<Option<String>> {
        let conn = self.connect()?;
        Ok(conn
            .query_row(
                "SELECT j.job_id FROM translation_versions tv
                 JOIN translation_version_jobs tvj ON tvj.version_id = tv.version_id
                 JOIN jobs j ON j.job_id = tvj.job_id
                 WHERE tv.origin = 'study' ORDER BY j.created_at DESC, j.job_id DESC LIMIT 1",
                [],
                |row| row.get(0),
            )
            .optional()?)
    }

    /// 改一个版本的来源版本（学习版跟到新的译文上时用）。
    pub fn set_translation_version_base(&self, version_id: &str, base_version_id: &str) -> Result<bool> {
        let conn = self.connect()?;
        Ok(conn.execute(
            "UPDATE translation_versions SET base_version_id = ?1 WHERE version_id = ?2",
            params![base_version_id, version_id],
        )? > 0)
    }

    pub fn set_translation_version_label(&self, version_id: &str, label: &str) -> Result<bool> {
        let conn = self.connect()?;
        Ok(conn.execute("UPDATE translation_versions SET label = ?1 WHERE version_id = ?2", params![label, version_id])? > 0)
    }

    /// 隐藏或恢复。隐藏的正好是书的当前版本时，书退回自动模式。
    pub fn set_translation_version_hidden(&self, version_id: &str, hidden: bool) -> Result<bool> {
        let mut conn = self.connect()?;
        let tx = conn.transaction()?;
        let hidden_at = hidden.then(now_iso);
        let changed = tx.execute("UPDATE translation_versions SET hidden_at = ?1 WHERE version_id = ?2", params![hidden_at, version_id])?;
        if hidden {
            tx.execute("UPDATE item_files SET chosen_version_id = NULL WHERE chosen_version_id = ?1", params![version_id])?;
        }
        tx.commit()?;
        Ok(changed > 0)
    }

    /// 读这个版本要用的任务，分层：最底下的来源版本在前，这个版本在最后（只重翻一部分页时其余页沿用来源版本）。
    /// 版本不存在或不属于这本书返回 `None`。来源链最多往上找 [`MAX_VERSION_CHAIN`] 层（防环、防异常数据）。
    /// 阅读入口（书库包 `versions::version_selection`）和全文索引（`rebuild_document_fts`）共用这一条规则。
    pub fn translation_version_layers(&self, document_id: &str, version_id: &str) -> Result<Option<Vec<Vec<String>>>> {
        let Some(first) = self.get_translation_version(version_id)?.filter(|version| version.document_id == document_id) else {
            return Ok(None);
        };
        let mut layers = Vec::new();
        let mut seen = std::collections::BTreeSet::new();
        let mut next = Some(first);
        while let Some(version) = next.take() {
            if !seen.insert(version.version_id.clone()) || layers.len() >= MAX_VERSION_CHAIN {
                break;
            }
            next = match version.base_version_id.as_deref() {
                Some(base) => self.get_translation_version(base)?.filter(|base| base.document_id == document_id),
                None => None,
            };
            layers.push(version.job_ids);
        }
        layers.reverse();
        Ok(Some(layers))
    }

    /// 书的当前版本：None = 自动（逐页取最新）。存在文件上（`item_files.chosen_version_id`，v36 以前是单独一张表），只在本机、不同步。
    pub fn document_current_translation_version(&self, document_id: &str) -> Result<Option<String>> {
        let conn = self.connect()?;
        Ok(conn
            .query_row("SELECT chosen_version_id FROM item_files WHERE file_id = ?1", params![document_id], |row| row.get(0))
            .optional()?
            .flatten())
    }

    /// 要整段中文译文的地方（全文索引、给 AI 读的书文件夹）按哪个版本读：当前版本；当前是学习版时用它的来源版本。
    pub fn document_text_translation_version(&self, document_id: &str) -> Result<Option<String>> {
        let Some(current) = self.document_current_translation_version(document_id)? else { return Ok(None) };
        Ok(match self.get_translation_version(&current)? {
            Some(version) if version.origin == TRANSLATION_VERSION_ORIGIN_STUDY => version.base_version_id,
            _ => Some(current),
        })
    }

    /// 选当前版本；`None` 回到自动。
    pub fn set_document_current_translation_version(&self, document_id: &str, version_id: Option<&str>) -> Result<()> {
        let conn = self.connect()?;
        conn.execute(
            "UPDATE item_files SET chosen_version_id = ?2 WHERE file_id = ?1",
            params![document_id, version_id],
        )?;
        Ok(())
    }
}

fn version_job_ids(conn: &rusqlite::Connection, version_id: &str) -> Result<Vec<String>> {
    let mut statement = conn.prepare(
        "SELECT tvj.job_id FROM translation_version_jobs tvj
         JOIN jobs j ON j.job_id = tvj.job_id
         WHERE tvj.version_id = ?1
         ORDER BY j.created_at, j.job_id",
    )?;
    let ids = statement.query_map(params![version_id], |row| row.get(0))?.collect::<rusqlite::Result<Vec<String>>>()?;
    Ok(ids)
}

#[cfg(test)]
#[path = "translation_versions_tests.rs"]
mod tests;
