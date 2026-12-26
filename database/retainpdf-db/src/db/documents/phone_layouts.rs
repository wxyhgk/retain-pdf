//! 一本书的手机版任务（`render.phone`，2026-12-26）：列出来，和「同一本书同时只许做一个」。
//!
//! 手机版要花用户的钱，双击、两个窗口一起点不能做出两份。「有没有在做的」和「落库」在同一个 `BEGIN IMMEDIATE` 事务里，
//! 归属（`jobs.document_id`）也在这个事务里写：分开写的话，后到的请求看得到任务、看不到它是哪本书的。

use anyhow::Result;
use rusqlite::{params, Connection, OptionalExtension, TransactionBehavior};

use super::rows::not_phone_layout_sql;
use crate::db::job_writes::{bump_run_generation, persist_prepared_job, prepare_job_write};
use crate::db::rows::{row_to_job_snapshot, JOB_SELECT_SQL};
use crate::db::Db;
use crate::models::domain::JobSnapshot;

const ACTIVE_PHONE_LAYOUT_SQL: &str = concat!(
    "SELECT j.job_id FROM jobs j WHERE j.document_id = ?1 AND j.job_id <> ?2 AND j.status IN ('queued', 'running') AND NOT ",
    not_phone_layout_sql!("j"),
    " ORDER BY j.created_at DESC, j.job_id DESC LIMIT 1"
);

fn active_phone_layout(conn: &Connection, document_id: &str, except_job_id: &str) -> Result<Option<String>> {
    Ok(conn.query_row(ACTIVE_PHONE_LAYOUT_SQL, params![document_id, except_job_id], |row| row.get(0)).optional()?)
}

impl Db {
    /// 这本书正在做（排队、在跑）的手机版。只是提前看一眼，真正挡住并发的是 [`Db::save_phone_layout_as_new_run`]。
    pub fn active_phone_layout(&self, document_id: &str) -> Result<Option<String>> {
        active_phone_layout(&*self.connect()?, document_id, "")
    }

    /// 落库一个新的手机版任务（同 [`Db::save_job_as_new_run`]，代次加一）并归到这本书下，返回新的运行代次。
    /// 这本书已经有一个在做就什么都不写，返回 `Err(那个任务的编号)`。
    pub fn save_phone_layout_as_new_run(&self, job: &JobSnapshot, document_id: &str) -> Result<std::result::Result<u64, String>> {
        let prepared = prepare_job_write(self, job)?;
        let mut conn = self.connect()?;
        let tx = conn.transaction_with_behavior(TransactionBehavior::Immediate)?;
        if let Some(active_job_id) = active_phone_layout(&tx, document_id, &job.job_id)? {
            return Ok(Err(active_job_id));
        }
        persist_prepared_job(&tx, prepared)?;
        let generation = bump_run_generation(&tx, &job.job_id)?;
        tx.execute("UPDATE jobs SET document_id = ?1 WHERE job_id = ?2", params![document_id, job.job_id])?;
        tx.commit()?;
        Ok(Ok(generation))
    }

    /// 这本书的全部手机版任务，新建的在前（建立时间只到秒，同一秒的按落库先后）。读不出来的行跳过并记日志，和别的任务列表一样。
    pub fn list_phone_layouts_for_document(&self, document_id: &str) -> Result<Vec<JobSnapshot>> {
        let conn = self.connect()?;
        let mut statement = conn.prepare(&format!(
            "{JOB_SELECT_SQL} WHERE jobs.document_id = ?1 AND NOT {} ORDER BY jobs.created_at DESC, jobs.rowid DESC",
            not_phone_layout_sql!("jobs")
        ))?;
        let rows = statement.query_map(params![document_id], row_to_job_snapshot)?;
        Ok(rows
            .filter_map(|row| {
                row.map_err(|error| tracing::warn!("[db] skipping malformed job row during list_phone_layouts_for_document: {error}")).ok()
            })
            .collect())
    }
}
