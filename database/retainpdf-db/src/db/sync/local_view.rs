//! 笔记、高亮、对话、消息、记忆写进本机时,和「照抄别的设备那一行」不一样的地方(v52)。
//!
//! 同步的内容(`sync_entities` 里记的)各设备最后都一样;本机的表是从它算出来的,算法只看内容、不看到达先后:
//!
//! - **消息排第几**:按 `order_key` 插到该在的位置,后面的顺延(`seq` 只在本机有效)。插进压缩摘要盖住的那段里,
//!   摘要没包含它,摘要作废;盖住的消息在别处被作废,同样作废。摘要不同步,下次再压。
//! - **每本书只开一个主对话**:两个都开着时编号小的留下,另一个归档——归档是真的改动,会发出去。编号小的是:以前随机
//!   编号里建得早的;随机编号比按书算出来的(`conv-main-…`)小。只有「不是最小的」才会被归档,所以不论几台设备、按什么
//!   顺序看到,最后都留下同一个。
//! - **指向本机没有的行**(译文版本不同步、对话或消息还没到、已经删了):那一列置空,原来指向谁记在 `sync_missing_refs`;
//!   发出去时照记着的发,目标到了补上。书不在本机的主对话先按归档写入(和删书时一样),书来了再打开。
//! - **上级没了**(对话删了,它的消息;书删了,它的笔记):留在等待区,不算「还在等」,上级回来就写入。本机正在往对话里答的时候,别处的删除先等答完。

use anyhow::Result;
use rusqlite::{params, Connection, OptionalExtension, Transaction, TransactionBehavior};
use serde_json::{Map, Value};

use super::{entity_spec, insert_row, mark_dirty, park, root_filter, SyncParent, SyncRows, TableInfo};
use super::{DEAD_PARENT, STATE_REJOIN_AFTER_RESTORE, STATE_SEEDED};
use crate::db::Db;
use crate::models::domain::now_iso;

/// 写一行的时候,本机另外定下来的改动(要发出去)。
#[derive(Default)]
pub(super) struct Settled {
    pub changed: Vec<(&'static str, String)>,
}

/// 可缺的外键:(列, 指向的表, 指向的列)。
fn soft_refs(table: &str) -> &'static [(&'static str, &'static str, &'static str)] {
    const CONVERSATION: (&str, &str) = ("ask_conversations", "conversation_id");
    const MESSAGE: (&str, &str) = ("ask_conversation_messages", "message_id");
    const FILE: (&str, &str) = ("item_files", "file_id");
    const VERSION: (&str, &str) = ("translation_versions", "version_id");
    match table {
        "ask_conversations" => {
            &[("forked_from_message_id", MESSAGE.0, MESSAGE.1), ("document_id", FILE.0, FILE.1)]
        }
        "ask_conversation_messages" => {
            &[("side_conversation_id", CONVERSATION.0, CONVERSATION.1), ("document_id", FILE.0, FILE.1)]
        }
        // 书层记忆的 `document_id` 不能空,不在这里(它的上级是书)。
        "ask_memories" => &[
            ("superseded_by", "ask_memories", "memory_id"),
            ("source_conversation_id", CONVERSATION.0, CONVERSATION.1),
            ("source_message_id", MESSAGE.0, MESSAGE.1),
        ],
        "item_notes" => &[
            ("source_conversation_id", CONVERSATION.0, CONVERSATION.1),
            ("source_message_id", MESSAGE.0, MESSAGE.1),
            ("translation_version_id", VERSION.0, VERSION.1),
        ],
        "item_annotations" => &[("translation_version_id", VERSION.0, VERSION.1)],
        _ => &[],
    }
}

const TABLES_WITH_SOFT_REFS: &[&str] =
    &["ask_conversations", "ask_conversation_messages", "ask_memories", "item_notes", "item_annotations"];

fn primary_key(table: &str) -> &'static str {
    match table {
        "ask_conversations" => "conversation_id",
        "ask_conversation_messages" => "message_id",
        "ask_memories" => "memory_id",
        _ => "item_id",
    }
}

fn text<'a>(row: &'a Map<String, Value>, column: &str) -> Option<&'a str> {
    row.get(column).and_then(Value::as_str)
}

fn row_exists(conn: &Connection, table: &str, column: &str, id: &str) -> Result<bool> {
    Ok(conn.query_row(
        &format!("SELECT EXISTS(SELECT 1 FROM \"{table}\" WHERE \"{column}\" = ?1)"),
        params![id],
        |row| row.get(0),
    )?)
}

/// 新行必填、又只在本机算的列:消息的 `seq` 先占最后一位,[`place_message`] 再排。
pub(super) fn required_local_column(
    conn: &Connection,
    table: &str,
    row: &Map<String, Value>,
) -> Result<Option<(&'static str, i64)>> {
    if table != "ask_conversation_messages" {
        return Ok(None);
    }
    let last: i64 = conn.query_row(
        "SELECT COALESCE(MAX(seq), 0) FROM ask_conversation_messages WHERE conversation_id = ?1",
        params![text(row, "conversation_id").unwrap_or("")],
        |row| row.get(0),
    )?;
    Ok(Some(("seq", last + 1)))
}

/// 写别的设备发来的一行(见模块说明)。
pub(super) fn write_row(
    tx: &Transaction<'_>,
    table: &str,
    info: &TableInfo,
    row: &Map<String, Value>,
    upsert: bool,
) -> Result<Settled> {
    let mut settled = Settled::default();
    let refs = soft_refs(table);
    if refs.is_empty() {
        insert_row(tx, table, info, row, upsert)?;
        return Ok(settled);
    }
    let id = text(row, primary_key(table)).unwrap_or("").to_string();
    let mut row = row.clone();
    let mut missing: Vec<(&str, String)> = Vec::new();
    for (column, target_table, target_column) in refs {
        let Some(target) = text(&row, column).map(str::to_string) else { continue };
        if !row_exists(tx, target_table, target_column, &target)? {
            row.insert((*column).to_string(), Value::Null);
            missing.push((column, target));
        }
    }

    let is_main = table == "ask_conversations" && text(&row, "kind") == Some("main");
    let was_open = is_main && conversation_status(tx, &id)?.as_deref() == Some("open");
    if is_main && text(&row, "status") == Some("open") {
        if missing.iter().any(|(column, _)| *column == "document_id") {
            row.insert("status".into(), Value::from("archived"));
            missing.push(("status", "open".into()));
        } else if !settle_open_main(tx, &id, text(&row, "document_id"), &mut settled)? {
            row.insert("status".into(), Value::from("archived"));
        }
    }
    let message = match table {
        "ask_conversation_messages" => Some(message_before(tx, &id)?),
        _ => None,
    };

    insert_row(tx, table, info, &row, upsert)?;

    tx.execute("DELETE FROM sync_missing_refs WHERE table_name = ?1 AND row_id = ?2", params![table, id])?;
    for (column, target) in missing {
        remember_ref(tx, table, &id, column, &target)?;
    }
    if is_main {
        match text(&row, "status") {
            Some("open") => clear_archived_elsewhere(tx, &id)?,
            _ if was_open => note_archived_elsewhere(tx, &id)?,
            _ => {}
        }
    }
    let now_superseded = row.get("superseded_at").is_some_and(|value| !value.is_null());
    match message {
        Some(None) => {
            place_message(tx, text(&row, "conversation_id").unwrap_or(""), &id)?;
        }
        Some(Some(before)) if now_superseded && !before.superseded => {
            void_compactions_from(tx, &before.conversation_id, before.seq)?;
        }
        _ => {}
    }
    Ok(settled)
}

fn remember_ref(conn: &Connection, table: &str, row_id: &str, column: &str, target: &str) -> Result<()> {
    conn.execute(
        "INSERT OR REPLACE INTO sync_missing_refs(table_name, row_id, column_name, target) VALUES(?1, ?2, ?3, ?4)",
        params![table, row_id, column, target],
    )?;
    Ok(())
}

/// 读出来要发的行:本机因为缺目标而置空的列,换回原来指向谁;因为缺书而先归档的主对话,状态换回打开。
pub(super) fn restore_missing_refs(conn: &Connection, rows: &mut SyncRows) -> Result<()> {
    for table in TABLES_WITH_SOFT_REFS {
        let Some(list) = rows.get_mut(*table) else { continue };
        for row in list.iter_mut() {
            let Some(id) = text(row, primary_key(table)).map(str::to_string) else { continue };
            let mut stmt = conn
                .prepare_cached("SELECT column_name, target FROM sync_missing_refs WHERE table_name = ?1 AND row_id = ?2")?;
            let remembered = stmt
                .query_map(params![table, id], |r| Ok((r.get::<_, String>(0)?, r.get::<_, String>(1)?)))?
                .collect::<rusqlite::Result<Vec<_>>>()?;
            for (column, target) in remembered {
                let stands_in = match column.as_str() {
                    "status" => text(row, "status") == Some("archived"),
                    _ => row.get(&column).is_some_and(Value::is_null),
                };
                if stands_in {
                    row.insert(column, Value::from(target));
                }
            }
        }
    }
    Ok(())
}

// ---------------------------------------------------------------- 主对话

fn conversation_status(conn: &Connection, id: &str) -> Result<Option<String>> {
    Ok(conn
        .query_row("SELECT status FROM ask_conversations WHERE conversation_id = ?1", params![id], |row| row.get(0))
        .optional()?)
}

/// 主对话 `id` 要在本机以打开的样子写入:同一本书已经有别的开着的,编号小的留下。返回 `id` 能不能开着。
fn settle_open_main(tx: &Transaction<'_>, id: &str, document_id: Option<&str>, settled: &mut Settled) -> Result<bool> {
    let other: Option<String> = tx
        .query_row(
            "SELECT conversation_id FROM ask_conversations
             WHERE kind = 'main' AND status = 'open' AND document_id IS ?1 AND conversation_id <> ?2",
            params![document_id, id],
            |row| row.get(0),
        )
        .optional()?;
    let Some(other) = other else { return Ok(true) };
    let wins = id < other.as_str();
    if wins {
        tx.execute("UPDATE ask_conversations SET status = 'archived' WHERE conversation_id = ?1", params![other])?;
        note_archived_elsewhere(tx, &other)?;
    }
    settled.changed.push(("ask_conversation", if wins { other } else { id.to_string() }));
    Ok(wins)
}

fn archived_elsewhere_key(conversation_id: &str) -> String {
    format!("ask_archived_elsewhere:{conversation_id}")
}

/// 记下:这个主对话不是在这台设备上归档的。这台设备上可能正聊着,那一轮答完照样收进来(见 `append_ask_conversation_messages`)。
fn note_archived_elsewhere(conn: &Connection, conversation_id: &str) -> Result<()> {
    conn.execute(
        "INSERT OR REPLACE INTO sync_state(key, value) VALUES(?1, ?2)",
        params![archived_elsewhere_key(conversation_id), now_iso()],
    )?;
    Ok(())
}

pub(crate) fn is_archived_elsewhere(conn: &Connection, conversation_id: &str) -> Result<bool> {
    row_exists(conn, "sync_state", "key", &archived_elsewhere_key(conversation_id))
}

/// 用户在这台设备上改了它的状态(或又打开了):标记作废。
pub(crate) fn clear_archived_elsewhere(conn: &Connection, conversation_id: &str) -> Result<()> {
    conn.execute("DELETE FROM sync_state WHERE key = ?1", params![archived_elsewhere_key(conversation_id)])?;
    Ok(())
}

/// 删一本书之前(在应用别的设备的删除时):它开着的主对话先归档,和用户在本机删书一样。不改 `updated_at`、不算本机的改动,
/// 记住原来开着,书回来了还打开。
pub(super) fn before_delete(tx: &Transaction<'_>, kind: &str, key: &str) -> Result<()> {
    if kind != "document" {
        return Ok(());
    }
    let mains: Vec<String> = {
        let mut stmt = tx.prepare(
            "SELECT conversation_id FROM ask_conversations WHERE kind = 'main' AND status = 'open'
               AND document_id IN (SELECT file_id FROM item_files WHERE item_id = ?1)",
        )?;
        let rows = stmt.query_map(params![key], |row| row.get(0))?;
        rows.collect::<rusqlite::Result<_>>()?
    };
    for id in mains {
        tx.execute("UPDATE ask_conversations SET status = 'archived' WHERE conversation_id = ?1", params![id])?;
        remember_ref(tx, "ask_conversations", &id, "status", "open")?;
        note_archived_elsewhere(tx, &id)?;
    }
    Ok(())
}

// ---------------------------------------------------------------- 消息

struct MessageBefore {
    conversation_id: String,
    seq: i64,
    superseded: bool,
}

fn message_before(conn: &Connection, message_id: &str) -> Result<Option<MessageBefore>> {
    Ok(conn
        .query_row(
            "SELECT conversation_id, seq, superseded_at IS NOT NULL FROM ask_conversation_messages WHERE message_id = ?1",
            params![message_id],
            |row| Ok(MessageBefore { conversation_id: row.get(0)?, seq: row.get(1)?, superseded: row.get(2)? }),
        )
        .optional()?)
}

/// `seq` 顺延时先整体挪开的距离(`UNIQUE(conversation_id, seq)` 逐行检查)。
const SHIFT: i64 = 1 << 40;

/// 刚写进来、排在最后的一条消息挪到 `order_key` 该在的位置,后面的顺延。
fn place_message(tx: &Transaction<'_>, conversation_id: &str, message_id: &str) -> Result<()> {
    let position: Option<i64> = tx.query_row(
        "SELECT MIN(m.seq) FROM ask_conversation_messages m
         JOIN ask_conversation_messages new ON new.message_id = ?2
         WHERE m.conversation_id = ?1 AND m.message_id <> ?2
           AND (COALESCE(m.order_key, ''), m.message_id) > (COALESCE(new.order_key, ''), new.message_id)",
        params![conversation_id, message_id],
        |row| row.get(0),
    )?;
    let Some(position) = position else { return Ok(()) };
    tx.execute(
        "UPDATE ask_conversation_messages SET seq = seq + ?3 WHERE conversation_id = ?1 AND seq >= ?2",
        params![conversation_id, position, SHIFT],
    )?;
    tx.execute(
        "UPDATE ask_conversation_messages SET seq = ?2 WHERE message_id = ?1",
        params![message_id, position],
    )?;
    tx.execute(
        "UPDATE ask_conversation_messages SET seq = seq - ?2 + 1 WHERE conversation_id = ?1 AND seq > ?2",
        params![conversation_id, SHIFT],
    )?;
    void_compactions_from(tx, conversation_id, position)
}

/// 盖住第 `seq` 条的压缩摘要作废。
fn void_compactions_from(conn: &Connection, conversation_id: &str, seq: i64) -> Result<()> {
    conn.execute(
        "UPDATE ask_compactions SET superseded_at = ?3
         WHERE conversation_id = ?1 AND covers_to_seq >= ?2 AND superseded_at IS NULL",
        params![conversation_id, seq, now_iso()],
    )?;
    Ok(())
}

// ---------------------------------------------------------------- 上级、待登记

/// 本机记着、但行已经不在的一样东西:它的上级(对话、书)删了,跟着没的。
#[derive(Debug, Clone)]
pub struct SyncOrphan {
    pub kind: &'static str,
    pub key: String,
    pub clock: String,
    pub base_json: String,
    pub clocks_json: String,
}

const KINDS_WITH_PARENTS: &[&str] = &["ask_conversation", "ask_message", "ask_memory", "book_note", "book_highlight"];

impl Db {
    /// 上级在不在本机。
    pub fn sync_parent_exists(&self, parent: &SyncParent) -> Result<bool> {
        let conn = self.connect()?;
        match parent.0 {
            "document" => row_exists(&conn, "item_files", "file_id", &parent.1),
            _ => row_exists(&conn, "ask_conversations", "conversation_id", &parent.1),
        }
    }

    /// 这个对话(或它的副对话)里,本机有没有正在答的一条。
    pub fn sync_is_answering(&self, conversation_id: &str) -> Result<bool> {
        let conn = self.connect()?;
        Ok(conn.query_row(
            "SELECT EXISTS(SELECT 1 FROM ask_conversation_messages m JOIN ask_conversations c ON c.conversation_id = m.conversation_id
                 WHERE m.status = 'streaming' AND (c.conversation_id = ?1 OR c.parent_id = ?1))",
            params![conversation_id],
            |row| row.get(0),
        )?)
    }

    /// 表结构现在是第几版。
    pub fn sync_schema_version(&self) -> Result<i64> {
        Ok(self.connect()?.query_row("PRAGMA user_version", [], |row| row.get(0))?)
    }

    /// 记过账、没删、本机也没有改动要发的这一种的编号。
    pub fn sync_settled_keys(&self, kind: &str) -> Result<Vec<String>> {
        let conn = self.connect()?;
        let mut stmt = conn.prepare(
            "SELECT entity_key FROM sync_entities e WHERE kind = ?1 AND deleted = 0 AND digest <> ''
               AND NOT EXISTS (SELECT 1 FROM sync_dirty d WHERE d.kind = e.kind AND d.entity_key = e.entity_key)
             ORDER BY entity_key",
        )?;
        let rows = stmt.query_map(params![kind], |row| row.get(0))?;
        Ok(rows.collect::<rusqlite::Result<_>>()?)
    }

    /// 跟着上级没了的内容(本机自己的改动还没处理的除外)。还没发出去过的不留。
    pub fn sync_orphans(&self) -> Result<Vec<SyncOrphan>> {
        let conn = self.connect()?;
        let mut out = Vec::new();
        for kind in KINDS_WITH_PARENTS {
            let (root, columns) = entity_spec(kind).expect("known kind")[0];
            let gone = format!(
                "kind = '{kind}' AND deleted = 0
                 AND NOT EXISTS (SELECT 1 FROM \"{root}\" r WHERE r.\"{}\" = sync_entities.entity_key)
                 AND NOT EXISTS (SELECT 1 FROM sync_dirty d WHERE d.kind = sync_entities.kind AND d.entity_key = sync_entities.entity_key)",
                columns[0]
            );
            conn.execute(&format!("DELETE FROM sync_entities WHERE digest = '' AND {gone}"), [])?;
            let mut stmt =
                conn.prepare(&format!("SELECT entity_key, clock, base_json, clocks_json FROM sync_entities WHERE {gone}"))?;
            let rows = stmt.query_map([], |row| {
                Ok(SyncOrphan {
                    kind,
                    key: row.get(0)?,
                    clock: row.get(1)?,
                    base_json: row.get(2)?,
                    clocks_json: row.get(3)?,
                })
            })?;
            for row in rows {
                out.push(row?);
            }
        }
        Ok(out)
    }

    /// 从「本机有的」挪到等待区,等上级回来。
    pub fn sync_bury(
        &self,
        orphan: &SyncOrphan,
        record_json: &str,
        reason: &str,
        parent: Option<&SyncParent>,
    ) -> Result<()> {
        let mut conn = self.connect()?;
        let tx = conn.transaction_with_behavior(TransactionBehavior::Immediate)?;
        park(&tx, orphan.kind, &orphan.key, &orphan.clock, record_json, reason, parent)?;
        for table in ["sync_entities", "sync_entity_files"] {
            tx.execute(
                &format!("DELETE FROM {table} WHERE kind = ?1 AND entity_key = ?2"),
                params![orphan.kind, orphan.key],
            )?;
        }
        tx.commit()?;
        Ok(())
    }

    /// 目标到了的外键补上;行已经没了的记录清掉。
    pub fn sync_resolve_missing_refs(&self) -> Result<()> {
        let mut conn = self.connect()?;
        let tx = conn.transaction_with_behavior(TransactionBehavior::Immediate)?;
        let any: bool = tx.query_row("SELECT EXISTS(SELECT 1 FROM sync_missing_refs)", [], |row| row.get(0))?;
        if !any {
            return Ok(());
        }
        tx.execute("INSERT OR IGNORE INTO sync_apply_guard(singleton) VALUES(1)", [])?;
        let mut settled = Settled::default();
        for table in TABLES_WITH_SOFT_REFS {
            let pk = primary_key(table);
            tx.execute(
                &format!("DELETE FROM sync_missing_refs WHERE table_name = '{table}' AND row_id NOT IN (SELECT {pk} FROM {table})"),
                [],
            )?;
            for (column, target_table, target_column) in soft_refs(table) {
                let found: Vec<(String, String)> = {
                    let mut stmt = tx.prepare(&format!(
                        "SELECT r.row_id, r.target FROM sync_missing_refs r
                         WHERE r.table_name = '{table}' AND r.column_name = '{column}'
                           AND EXISTS (SELECT 1 FROM {target_table} t WHERE t.{target_column} = r.target)"
                    ))?;
                    let rows = stmt.query_map([], |row| Ok((row.get(0)?, row.get(1)?)))?;
                    rows.collect::<rusqlite::Result<_>>()?
                };
                for (row_id, target) in found {
                    if (*table, *column) == ("ask_conversations", "document_id") {
                        self::reattach_conversation(&tx, &row_id, &target, &mut settled)?;
                    } else {
                        tx.execute(
                            &format!("UPDATE {table} SET {column} = ?1 WHERE {pk} = ?2 AND {column} IS NULL"),
                            params![target, row_id],
                        )?;
                    }
                    tx.execute(
                        "DELETE FROM sync_missing_refs WHERE table_name = ?1 AND row_id = ?2 AND column_name = ?3",
                        params![table, row_id, column],
                    )?;
                }
            }
        }
        tx.execute("DELETE FROM sync_apply_guard", [])?;
        for (kind, key) in settled.changed {
            mark_dirty(&tx, kind, &key)?;
        }
        tx.commit()?;
        Ok(())
    }

    /// 本机有、同步记账里没有(也不在等待区)的这一种的编号。
    pub fn sync_unrecorded(&self, kind: &str) -> Result<Vec<String>> {
        let spec = entity_spec(kind).ok_or_else(|| anyhow::anyhow!("unknown sync kind: {kind}"))?;
        let (root, columns) = spec[0];
        let key = columns.iter().map(|c| format!("r.\"{c}\"")).collect::<Vec<_>>().join(" || '|' || ");
        let conn = self.connect()?;
        let mut stmt = conn.prepare(&format!(
            "SELECT {key} AS k FROM \"{root}\" r WHERE {}
               AND NOT EXISTS (SELECT 1 FROM sync_entities e WHERE e.kind = ?1 AND e.entity_key = {key})
               AND NOT EXISTS (SELECT 1 FROM sync_pending p WHERE p.kind = ?1 AND p.entity_key = {key})
             ORDER BY k",
            root_filter(kind)
        ))?;
        let rows = stmt.query_map(params![kind], |row| row.get(0))?;
        Ok(rows.collect::<rusqlite::Result<_>>()?)
    }

    /// 不管本机什么时候改过,这个实体不再当成待发送(重新加入时以别的设备为准)。
    pub fn sync_drop_dirty(&self, kind: &str, key: &str) -> Result<()> {
        let conn = self.connect()?;
        conn.execute("DELETE FROM sync_dirty WHERE kind = ?1 AND entity_key = ?2", params![kind, key])?;
        Ok(())
    }

    /// 加入(或恢复备份后重新加入)同步文件夹收尾:记过账、还没发过的都标成待发送,记下登记到了哪一版,清掉重新加入的标记。
    /// 一个事务:没走到这里就中断的,下一轮从收别的设备的内容接着来。
    ///
    /// `clock`:给了就把这些内容整条的时钟提到它(每个字段的时钟不动),压过别处在这之前的删除。
    pub fn sync_finish_joining(&self, seeded_json: &str, clock: Option<&str>) -> Result<()> {
        let mut conn = self.connect()?;
        let tx = conn.transaction_with_behavior(TransactionBehavior::Immediate)?;
        if let Some(clock) = clock {
            tx.execute("UPDATE sync_entities SET clock = ?1 WHERE deleted = 0 AND digest = '' AND clock < ?1", params![clock])?;
        }
        tx.execute(
            "INSERT OR IGNORE INTO sync_dirty(kind, entity_key, changed_at)
             SELECT kind, entity_key, strftime('%Y-%m-%dT%H:%M:%fZ', 'now') FROM sync_entities
             WHERE deleted = 0 AND digest = ''",
            [],
        )?;
        tx.execute(
            "INSERT INTO sync_state(key, value) VALUES(?1, ?2) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
            params![STATE_SEEDED, seeded_json],
        )?;
        tx.execute("DELETE FROM sync_state WHERE key = ?1", params![STATE_REJOIN_AFTER_RESTORE])?;
        tx.commit()?;
        Ok(())
    }

    /// 删了很久的(删除的时钟早于 `before`)内容清掉:跟着上级留在等待区的、删掉的东西为了合并留着的原文、本机以前发过的
    /// 那几条记录(下次整理同步文件夹时不再抄)。返回清了几条。
    pub fn sync_prune_dead(&self, before: &str) -> Result<usize> {
        let mut conn = self.connect()?;
        let tx = conn.transaction_with_behavior(TransactionBehavior::Immediate)?;
        let long_dead = DEAD_PARENT.replace("e.deleted = 1", "e.deleted = 1 AND e.clock < ?1");
        tx.execute(
            &format!(
                "DELETE FROM sync_own_records WHERE EXISTS (
                     SELECT 1 FROM sync_pending p WHERE p.kind = sync_own_records.kind
                       AND p.entity_key = sync_own_records.entity_key AND ({long_dead}))"
            ),
            params![before],
        )?;
        let pruned = tx.execute(
            &format!(
                "DELETE FROM sync_pending WHERE rowid IN (SELECT p.rowid FROM sync_pending p WHERE {long_dead})"
            ),
            params![before],
        )?;
        tx.execute(
            "UPDATE sync_entities SET base_json = '', clocks_json = '{}'
             WHERE deleted = 1 AND clock < ?1 AND base_json <> ''",
            params![before],
        )?;
        tx.commit()?;
        Ok(pruned)
    }
}

/// 对话的书到了:挂回去;因为缺书先归档的主对话再打开(同一本书已经开着别的,编号小的留下)。
fn reattach_conversation(tx: &Transaction<'_>, id: &str, document_id: &str, settled: &mut Settled) -> Result<()> {
    let reopen: bool = tx.query_row(
        "SELECT EXISTS(SELECT 1 FROM sync_missing_refs r JOIN ask_conversations c ON c.conversation_id = r.row_id
             WHERE r.table_name = 'ask_conversations' AND r.row_id = ?1 AND r.column_name = 'status'
               AND c.kind = 'main' AND c.status = 'archived')",
        params![id],
        |row| row.get(0),
    )?;
    let open = reopen && settle_open_main(tx, id, Some(document_id), settled)?;
    // 用户在缺书期间自己重新打开了它,这本书又另有开着的:书先不挂,免得撞唯一约束。
    tx.execute(
        "UPDATE OR IGNORE ask_conversations SET document_id = ?1, status = CASE WHEN ?2 THEN 'open' ELSE status END
         WHERE conversation_id = ?3 AND document_id IS NULL",
        params![document_id, open, id],
    )?;
    if open {
        clear_archived_elsewhere(tx, id)?;
    }
    tx.execute(
        "DELETE FROM sync_missing_refs WHERE table_name = 'ask_conversations' AND row_id = ?1 AND column_name = 'status'",
        params![id],
    )?;
    Ok(())
}
