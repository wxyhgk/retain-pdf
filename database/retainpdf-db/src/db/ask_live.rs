//! 后端托管的问答会话的存取（v51，见迁移 `v51_ask_live_turns.sql`）：一轮开始时问和空的回答一起落库，回答边答边存，
//! 结束时定状态；agent 那边的会话编号和它听到了哪儿；开着的 agent 进程（重启后清残留）。
//!
//! 回答只在 `streaming` 时能写：定过状态的一轮，迟到的保存改不动它。

use anyhow::{Context, Result};
use rusqlite::{params, Connection, OptionalExtension, TransactionBehavior};

use crate::models::domain::now_iso;

use super::ask_conversations::{
    insert_message, load_conversation, load_message, touch, AskConversationMessageRecord, NewAskConversationMessage,
};
use super::Db;

/// 开始一轮的结果。
#[derive(Debug)]
pub enum AskTurnBegun {
    /// 问和一条 `streaming` 的空回答都在库里了（回答紧跟在问后面）。
    Begun { user: AskConversationMessageRecord, answer: AskConversationMessageRecord },
    /// 这个 `client_message_id` 问过了：什么都没写。
    Duplicate { user: AskConversationMessageRecord, answer: Option<AskConversationMessageRecord> },
    NotFound,
    /// 对话不是 open（结束了、归档了）。
    NotOpen,
    TooMany,
    /// `edited_from` 不是这个对话里已经作废的问。
    BadEditedFrom,
}

/// 存一次回答。`status` 是 `streaming` 就是边答边存，别的是定稿。
#[derive(Debug, Clone, Default)]
pub struct AskAnswerSave {
    pub text: String,
    pub thought: Option<String>,
    pub usage: Option<serde_json::Value>,
    pub blocks: Option<serde_json::Value>,
    pub status: String,
    pub error: Option<serde_json::Value>,
    /// 答它的 agent 会话；问那条也记上（和前端追加时一样）。
    pub session_id: Option<String>,
    /// 这条回答里记下的记忆：出处还空着的补上这条。
    pub memory_ids: Vec<String>,
}

/// 一个对话在一个 agent 那边的会话。
#[derive(Debug, Clone, Default, PartialEq)]
pub struct AskAgentSessionRecord {
    pub session_id: Option<String>,
    pub heard_seq: i64,
    pub superseded_count: i64,
    pub compaction_id: Option<String>,
    pub config: serde_json::Map<String, serde_json::Value>,
    pub options: Option<serde_json::Value>,
    pub options_key: String,
}

/// 一个开着的 agent 进程。
#[derive(Debug, Clone, PartialEq)]
pub struct AskAgentProcessRecord {
    pub run_id: String,
    pub pid: u32,
    pub identity: Option<String>,
    pub agent_id: String,
    pub conversation_id: String,
}

fn superseded_count(conn: &Connection, conversation_id: &str) -> Result<i64> {
    Ok(conn.query_row(
        "SELECT COUNT(*) FROM ask_conversation_messages WHERE conversation_id = ?1 AND superseded_at IS NOT NULL",
        params![conversation_id],
        |row| row.get(0),
    )?)
}

fn live_compaction(conn: &Connection, conversation_id: &str) -> Result<Option<String>> {
    Ok(conn
        .query_row(
            "SELECT compaction_id FROM ask_compactions WHERE conversation_id = ?1 AND superseded_at IS NULL
             ORDER BY covers_to_seq DESC, created_at DESC LIMIT 1",
            params![conversation_id],
            |row| row.get(0),
        )
        .optional()?)
}

/// 紧跟在这条问后面的回答。
fn answer_of(conn: &Connection, user: &AskConversationMessageRecord) -> Result<Option<AskConversationMessageRecord>> {
    let id: Option<String> = conn
        .query_row(
            "SELECT message_id FROM ask_conversation_messages WHERE conversation_id = ?1 AND seq = ?2 AND role = 'assistant'",
            params![user.conversation_id, user.seq + 1],
            |row| row.get(0),
        )
        .optional()?;
    match id {
        Some(id) => load_message(conn, &id),
        None => Ok(None),
    }
}

fn duplicate_of(
    conn: &Connection,
    conversation_id: &str,
    client_message_id: &str,
) -> Result<Option<(AskConversationMessageRecord, Option<AskConversationMessageRecord>)>> {
    let id: Option<String> = conn
        .query_row(
            "SELECT message_id FROM ask_conversation_messages WHERE conversation_id = ?1 AND client_message_id = ?2",
            params![conversation_id, client_message_id],
            |row| row.get(0),
        )
        .optional()?;
    let Some(user) = id.map(|id| load_message(conn, &id)).transpose()?.flatten() else { return Ok(None) };
    let answer = answer_of(conn, &user)?;
    Ok(Some((user, answer)))
}

impl Db {
    /// 开始一轮：一个事务里落下问和一条 `streaming` 的空回答。之后才把问发给 agent。
    pub fn begin_ask_turn(
        &self,
        conversation_id: &str,
        agent_id: &str,
        question: &NewAskConversationMessage,
        max_messages: i64,
    ) -> Result<AskTurnBegun> {
        let mut conn = self.connect()?;
        let tx = conn.transaction_with_behavior(TransactionBehavior::Immediate)?;
        let Some(current) = load_conversation(&tx, conversation_id)? else {
            return Ok(AskTurnBegun::NotFound);
        };
        if let Some(client_id) = question.client_message_id.as_deref() {
            if let Some((user, answer)) = duplicate_of(&tx, conversation_id, client_id)? {
                return Ok(AskTurnBegun::Duplicate { user, answer });
            }
        }
        if current.status != "open" {
            return Ok(AskTurnBegun::NotOpen);
        }
        if current.message_count + 2 > max_messages {
            return Ok(AskTurnBegun::TooMany);
        }
        if let Some(edited_from) = question.edited_from.as_deref() {
            let fine = load_message(&tx, edited_from)?.is_some_and(|edited| {
                edited.conversation_id == conversation_id && edited.role == "user" && edited.superseded_at.is_some()
            });
            if !fine {
                return Ok(AskTurnBegun::BadEditedFrom);
            }
        }
        let user = insert_message(&tx, conversation_id, question)?;
        let answer = NewAskConversationMessage {
            role: "assistant".into(),
            agent_id: Some(agent_id.to_string()),
            document_id: question.document_id.clone(),
            ..Default::default()
        };
        let answer = insert_message(&tx, conversation_id, &answer)?;
        tx.execute("UPDATE ask_conversation_messages SET status = 'streaming' WHERE message_id = ?1", params![answer.message_id])?;
        let answer = load_message(&tx, &answer.message_id)?.context("load streaming answer")?;
        touch(&tx, conversation_id)?;
        tx.commit()?;
        Ok(AskTurnBegun::Begun { user, answer })
    }

    /// 这个 `client_message_id` 问过没有（问，和它的回答）。
    pub fn asked_message(
        &self,
        conversation_id: &str,
        client_message_id: &str,
    ) -> Result<Option<(AskConversationMessageRecord, Option<AskConversationMessageRecord>)>> {
        let conn = self.connect()?;
        duplicate_of(&conn, conversation_id, client_message_id)
    }

    /// 存一次回答。只改还在 `streaming` 的；返回改到了没有（对话删了、已经定过状态是 false）。
    pub fn save_ask_answer(&self, message_id: &str, save: &AskAnswerSave) -> Result<bool> {
        let mut conn = self.connect()?;
        let tx = conn.transaction_with_behavior(TransactionBehavior::Immediate)?;
        let to_json = |value: &Option<serde_json::Value>| value.as_ref().map(serde_json::Value::to_string);
        let changed = tx.execute(
            "UPDATE ask_conversation_messages SET text = ?1, thought = ?2, usage_json = ?3, blocks_json = ?4, status = ?5, error_json = ?6,
                 session_id = COALESCE(?7, session_id)
             WHERE message_id = ?8 AND status = 'streaming'",
            params![save.text, save.thought, to_json(&save.usage), to_json(&save.blocks), save.status, to_json(&save.error), save.session_id, message_id],
        )?;
        if changed == 0 {
            return Ok(false);
        }
        let (conversation_id, seq): (String, i64) = tx.query_row(
            "SELECT conversation_id, seq FROM ask_conversation_messages WHERE message_id = ?1",
            params![message_id],
            |row| Ok((row.get(0)?, row.get(1)?)),
        )?;
        if save.session_id.is_some() {
            tx.execute(
                "UPDATE ask_conversation_messages SET session_id = ?1 WHERE conversation_id = ?2 AND seq = ?3 AND role = 'user' AND session_id IS NULL",
                params![save.session_id, conversation_id, seq - 1],
            )?;
        }
        for memory_id in &save.memory_ids {
            tx.execute(
                "UPDATE ask_memories SET source_message_id = ?1, source_conversation_id = COALESCE(source_conversation_id, ?2)
                 WHERE memory_id = ?3 AND source_message_id IS NULL",
                params![message_id, conversation_id, memory_id],
            )?;
        }
        if save.status != "streaming" {
            touch(&tx, &conversation_id)?;
        }
        tx.commit()?;
        Ok(true)
    }

    /// 还标着 `streaming` 的回答：后端刚起来时，它们都是上次没答完的。
    pub fn streaming_ask_answers(&self) -> Result<Vec<AskConversationMessageRecord>> {
        let conn = self.connect()?;
        let ids = {
            let mut stmt = conn.prepare("SELECT message_id FROM ask_conversation_messages WHERE status = 'streaming' ORDER BY message_id")?;
            let rows = stmt.query_map([], |row| row.get::<_, String>(0))?;
            rows.collect::<rusqlite::Result<Vec<_>>>()?
        };
        ids.iter().filter_map(|id| load_message(&conn, id).transpose()).collect()
    }

    /// 这个对话在这个 agent 那边的会话；没有是空的（设置项借这个 agent 最近一次报的，模型连接一样才借）。
    pub fn ask_agent_session(&self, conversation_id: &str, agent_id: &str, options_key: &str) -> Result<AskAgentSessionRecord> {
        let conn = self.connect()?;
        let own = conn
            .query_row(
                "SELECT session_id, heard_seq, superseded_count, compaction_id, config_json, options_json, options_key
                 FROM ask_agent_sessions WHERE conversation_id = ?1 AND agent_id = ?2",
                params![conversation_id, agent_id],
                |row| {
                    let config: String = row.get(4)?;
                    let options: Option<String> = row.get(5)?;
                    Ok(AskAgentSessionRecord {
                        session_id: row.get(0)?,
                        heard_seq: row.get(1)?,
                        superseded_count: row.get(2)?,
                        compaction_id: row.get(3)?,
                        config: serde_json::from_str(&config).unwrap_or_default(),
                        options: options.and_then(|text| serde_json::from_str(&text).ok()),
                        options_key: row.get(6)?,
                    })
                },
            )
            .optional()?;
        let mut record = own.unwrap_or_default();
        if record.options.is_none() || record.options_key != options_key {
            let borrowed: Option<String> = conn
                .query_row(
                    "SELECT options_json FROM ask_agent_sessions
                     WHERE agent_id = ?1 AND options_key = ?2 AND options_json IS NOT NULL ORDER BY updated_at DESC LIMIT 1",
                    params![agent_id, options_key],
                    |row| row.get(0),
                )
                .optional()?;
            record.options = borrowed.and_then(|text| serde_json::from_str(&text).ok());
            record.options_key = options_key.to_string();
        }
        Ok(record)
    }

    /// `before_seq` 之前的话，这个 agent 的会话是不是都听过、而且没有变过（没人改问、没压缩、没有别的 agent 插进来答过）。
    pub fn ask_agent_session_is_current(&self, conversation_id: &str, agent_id: &str, before_seq: i64) -> Result<bool> {
        let conn = self.connect()?;
        let stored: Option<(Option<String>, i64, i64, Option<String>)> = conn
            .query_row(
                "SELECT session_id, heard_seq, superseded_count, compaction_id FROM ask_agent_sessions
                 WHERE conversation_id = ?1 AND agent_id = ?2",
                params![conversation_id, agent_id],
                |row| Ok((row.get(0)?, row.get(1)?, row.get(2)?, row.get(3)?)),
            )
            .optional()?;
        let Some((Some(_), heard_seq, superseded, compaction)) = stored else { return Ok(false) };
        let unheard: i64 = conn.query_row(
            "SELECT COUNT(*) FROM ask_conversation_messages
             WHERE conversation_id = ?1 AND seq > ?2 AND seq < ?3 AND superseded_at IS NULL",
            params![conversation_id, heard_seq, before_seq],
            |row| row.get(0),
        )?;
        Ok(unheard == 0
            && superseded == superseded_count(&conn, conversation_id)?
            && compaction == live_compaction(&conn, conversation_id)?)
    }

    /// 记下 agent 那边的会话，和它现在听到了第几条。对话没了什么都不做。
    pub fn remember_ask_agent_session(&self, conversation_id: &str, agent_id: &str, session_id: Option<&str>, heard_seq: i64) -> Result<()> {
        let conn = self.connect()?;
        let superseded = superseded_count(&conn, conversation_id)?;
        let compaction = live_compaction(&conn, conversation_id)?;
        conn.execute(
            "INSERT INTO ask_agent_sessions (conversation_id, agent_id, session_id, heard_seq, superseded_count, compaction_id, updated_at)
             SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7 WHERE EXISTS (SELECT 1 FROM ask_conversations WHERE conversation_id = ?1)
             ON CONFLICT(conversation_id, agent_id) DO UPDATE SET session_id = excluded.session_id, heard_seq = excluded.heard_seq,
                 superseded_count = excluded.superseded_count, compaction_id = excluded.compaction_id, updated_at = excluded.updated_at",
            params![conversation_id, agent_id, session_id, heard_seq, superseded, compaction, now_iso()],
        )?;
        Ok(())
    }

    /// 记下用户选过的设置项、agent 报的设置项。对话没了什么都不做。
    pub fn remember_ask_agent_config(
        &self,
        conversation_id: &str,
        agent_id: &str,
        config: &serde_json::Map<String, serde_json::Value>,
        options: Option<&serde_json::Value>,
        options_key: &str,
    ) -> Result<()> {
        let conn = self.connect()?;
        conn.execute(
            "INSERT INTO ask_agent_sessions (conversation_id, agent_id, config_json, options_json, options_key, updated_at)
             SELECT ?1, ?2, ?3, ?4, ?5, ?6 WHERE EXISTS (SELECT 1 FROM ask_conversations WHERE conversation_id = ?1)
             ON CONFLICT(conversation_id, agent_id) DO UPDATE SET config_json = excluded.config_json, options_json = excluded.options_json,
                 options_key = excluded.options_key, updated_at = excluded.updated_at",
            params![
                conversation_id,
                agent_id,
                serde_json::Value::Object(config.clone()).to_string(),
                options.map(serde_json::Value::to_string),
                options_key,
                now_iso()
            ],
        )?;
        Ok(())
    }

    pub fn record_ask_agent_process(&self, record: &AskAgentProcessRecord) -> Result<()> {
        let conn = self.connect()?;
        conn.execute(
            "INSERT OR REPLACE INTO ask_agent_processes (run_id, pid, identity, agent_id, conversation_id, started_at)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6)",
            params![record.run_id, record.pid, record.identity, record.agent_id, record.conversation_id, now_iso()],
        )?;
        Ok(())
    }

    pub fn forget_ask_agent_process(&self, run_id: &str) -> Result<()> {
        self.connect()?.execute("DELETE FROM ask_agent_processes WHERE run_id = ?1", params![run_id])?;
        Ok(())
    }

    pub fn ask_agent_processes(&self) -> Result<Vec<AskAgentProcessRecord>> {
        let conn = self.connect()?;
        let mut stmt = conn.prepare("SELECT run_id, pid, identity, agent_id, conversation_id FROM ask_agent_processes ORDER BY started_at, run_id")?;
        let rows = stmt.query_map([], |row| {
            Ok(AskAgentProcessRecord {
                run_id: row.get(0)?,
                pid: row.get(1)?,
                identity: row.get(2)?,
                agent_id: row.get(3)?,
                conversation_id: row.get(4)?,
            })
        })?;
        Ok(rows.collect::<rusqlite::Result<Vec<_>>>()?)
    }
}

#[cfg(test)]
#[path = "ask_live_tests.rs"]
mod tests;
