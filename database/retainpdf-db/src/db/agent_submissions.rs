//! AI 交的任务记账、超额挂起（`agent_submissions`，v49）。什么时候挂、谁能放行由任务包的
//! `lifecycle/creation/agent_quota.rs` 决定；这里只管存取。表的说明见迁移 `v49_agent_submissions.sql`。

use anyhow::Result;
use rusqlite::{params, OptionalExtension};

use super::Db;

/// 一个任务的记账行。
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct AgentSubmission {
    pub job_id: String,
    pub pages: i64,
    pub local_date: String,
    pub submitted_at: String,
    /// `agent_job_max_pages` / `agent_daily_pages`；没挂起是 None。
    pub hold_reason: Option<String>,
    /// 挂起时的额度和当天已用（JSON 文本）。
    pub hold_detail: Option<String>,
    pub approved_at: Option<String>,
}

impl AgentSubmission {
    fn from_row(row: &rusqlite::Row<'_>) -> rusqlite::Result<Self> {
        Ok(Self {
            job_id: row.get(0)?,
            pages: row.get(1)?,
            local_date: row.get(2)?,
            submitted_at: row.get(3)?,
            hold_reason: row.get(4)?,
            hold_detail: row.get(5)?,
            approved_at: row.get(6)?,
        })
    }
}

const COLUMNS: &str = "job_id, pages, local_date, submitted_at, hold_reason, hold_detail, approved_at";

impl Db {
    /// 记一行（任务落库之前调；同一个任务再记一次就覆盖）。
    pub fn record_agent_submission(&self, row: &AgentSubmission) -> Result<()> {
        let conn = self.connect()?;
        conn.execute(
            &format!("INSERT OR REPLACE INTO agent_submissions ({COLUMNS}) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)"),
            params![
                row.job_id,
                row.pages,
                row.local_date,
                row.submitted_at,
                row.hold_reason,
                row.hold_detail,
                row.approved_at
            ],
        )?;
        Ok(())
    }

    /// 任务没建成：删掉先记的那一行。
    pub fn forget_agent_submission(&self, job_id: &str) -> Result<()> {
        self.connect()?.execute("DELETE FROM agent_submissions WHERE job_id = ?1", params![job_id])?;
        Ok(())
    }

    pub fn agent_submission(&self, job_id: &str) -> Result<Option<AgentSubmission>> {
        let conn = self.connect()?;
        conn.query_row(
            &format!("SELECT {COLUMNS} FROM agent_submissions WHERE job_id = ?1"),
            params![job_id],
            AgentSubmission::from_row,
        )
        .optional()
        .map_err(Into::into)
    }

    /// 这几个任务里挂着的（列表页一次查完）。
    pub fn held_agent_submissions(&self, job_ids: &[&str]) -> Result<Vec<AgentSubmission>> {
        if job_ids.is_empty() {
            return Ok(Vec::new());
        }
        let conn = self.connect()?;
        let placeholders = vec!["?"; job_ids.len()].join(", ");
        let mut stmt = conn.prepare(&format!(
            "SELECT {COLUMNS} FROM agent_submissions WHERE hold_reason IS NOT NULL AND job_id IN ({placeholders})"
        ))?;
        let rows = stmt.query_map(rusqlite::params_from_iter(job_ids.iter()), AgentSubmission::from_row)?;
        rows.collect::<std::result::Result<Vec<_>, _>>().map_err(Into::into)
    }

    /// 这一天 AI 交的、没挂着的任务页数合计（任务还在的才算）。
    pub fn agent_pages_on(&self, local_date: &str) -> Result<i64> {
        let conn = self.connect()?;
        let total: i64 = conn.query_row(
            "SELECT COALESCE(SUM(a.pages), 0) FROM agent_submissions AS a
             WHERE a.local_date = ?1 AND a.hold_reason IS NULL
               AND EXISTS (SELECT 1 FROM jobs WHERE jobs.job_id = a.job_id)",
            params![local_date],
            |row| row.get(0),
        )?;
        Ok(total)
    }

    /// 用户同意：清掉挂起、记下时间。返回 true 表示这次放行了（本来就没挂着、或者别的请求先放行了返回 false）。
    pub fn approve_agent_submission(&self, job_id: &str, approved_at: &str) -> Result<bool> {
        let changed = self.connect()?.execute(
            "UPDATE agent_submissions SET hold_reason = NULL, approved_at = ?2
             WHERE job_id = ?1 AND hold_reason IS NOT NULL",
            params![job_id, approved_at],
        )?;
        Ok(changed == 1)
    }
}
