//! 一轮同步:导出本机改动 → 读别的设备的改动 → 重试等待区。合并规则见 `sync` 模块说明。

use std::collections::{BTreeMap, BTreeSet};
use std::fs;
use std::path::{Path, PathBuf};

use anyhow::{bail, Context, Result};
use serde::Serialize;
use serde_json::Value;
use sha2::{Digest, Sha256};

use super::clock::{iso_ms, Hlc};
use super::files::{
    checked_relative, entity_files, file_hash, has_content, local_only_file, missing_references, path_outside_data_root,
    remove_file, MissingReferences,
};
use super::folder::{hex, FolderBackend};
use super::merge::{
    clock_of, conflict_copy, fields, first_version, join, keeps_deleted_content, same_files, untouched_new_columns, Clocks,
    Origin, Version, FILES_FIELD,
};
use super::store::{Backend, BlobLocation, DeviceState, Segment, SyncStore, SYNC_FORMAT_VERSION};
use super::{ChangeRecord, SyncFileEntry};
use crate::db::sync::{
    entity_spec, SyncApplyOutcome, SyncDirty, SyncEntityState, SyncEntityUpdate, SyncFileRef, RETIRED_SYNC_KINDS,
    SyncOrphan, SyncParent, SyncRows, STATE_REJOIN_AFTER_RESTORE, STATE_SEEDED, SYNC_KINDS, SYNC_SEED_VERSIONS,
    upgrade_legacy_sync_record,
};
use crate::db::Db;

#[path = "maintain.rs"]
mod maintain;

pub use maintain::MaintenancePolicy;

pub(super) const DATA_ROOT_TOKEN: &str = "{{data_root}}";
const STATE_DEVICE: &str = "device_id";
const STATE_CLOCK: &str = "clock";
const STATE_SEGMENT: &str = "segment";
const STATE_FOLDER_ID: &str = "folder_id";
const STATE_FINGERPRINT: &str = "fingerprint";
/// 上次读各设备整理状态的时间;各设备的 base(`base:<设备号>`)。
const STATE_STATES_READ_AT: &str = "states_read_at";
const STATE_BASE_PREFIX: &str = "base:";
/// 已经写进同步文件夹的设备说明(设备号 + 名字),没变就不再写。
const STATE_DEVICE_WRITTEN: &str = "device_written";
/// 上次同步时的表结构版本。
const STATE_SCHEMA: &str = "schema_version";
/// 一段改动记录最多放多少条。
const SEGMENT_RECORDS: usize = 200;
/// 一个文件包大约多大就收尾(单个文件更大时自成一包)。
const PACK_BYTES: u64 = 32 << 20;

#[derive(Debug, Default, Clone, Serialize)]
pub struct SyncReport {
    pub device_id: String,
    /// 写进同步文件夹的改动记录条数。
    pub exported: usize,
    /// 新放进同步文件夹的文件内容个数。
    pub blobs_uploaded: usize,
    /// 应用了的别的设备的改动(含删除)。
    pub applied: usize,
    pub deleted: usize,
    /// 没有比本机新的内容、直接跳过的改动。
    pub stale: usize,
    /// 格式不对或路径越界、整条丢弃的改动。
    pub rejected: usize,
    /// 这一轮新放进等待区的。
    pub parked: usize,
    /// 等待区里还剩多少。
    pub pending: usize,
    pub files_written: usize,
    pub files_removed: usize,
    /// 这一轮发现换了同步文件夹,本机书库全部重新发。
    pub folder_changed: bool,
    /// 这一轮发现数据目录是从别处复制来的,换了新设备号。
    pub device_renewed: bool,
    /// 这一轮整理了同步文件夹里本机的目录(见 `maintain.rs`)。
    pub maintained: bool,
    /// 整理掉的改动记录段数。
    pub segments_compacted: usize,
    /// 新停用的包、停用期满删掉的包。
    pub packs_retired: usize,
    pub packs_deleted: usize,
    /// 删掉的包腾出的空间、为了留住还在用的内容重新上传的大小。
    pub bytes_freed: u64,
    pub bytes_repacked: u64,
    /// 整理没做完的原因(不影响这一轮同步本身)。
    pub maintenance_error: Option<String>,
}

/// 同步文件夹里的另一台设备。
#[derive(Debug, Clone, Serialize)]
pub struct SyncPeer {
    pub device_id: String,
    pub name: String,
    /// 已经读完它的多少段改动记录。
    pub segments_read: u64,
}

enum Considered {
    Applied { deleted: bool, written: usize, removed: usize },
    Stale,
    Rejected,
    /// 先放着:原因,以及等的是哪个上级。
    Parked(String, Option<SyncParent>),
}

/// 一个实体合并后要落到本机的样子。
struct Target {
    /// 内容;删掉的(`deleted`)只有还要接着合并的种类留着([`keeps_deleted_content`])。
    content: Option<Version>,
    deleted: bool,
    clock: String,
    /// 写完仍记成没发过,登记时一起发。
    unsent: bool,
}

/// 本机这一份。
#[derive(Default)]
struct Local {
    content: Option<Version>,
    /// 删了的话,删除的时钟。
    tombstone: Option<String>,
    /// 还没发出去过(加入同步之前就有的)。
    unsent: bool,
    /// 刚配好时钟、还没记账。
    adopted: bool,
    files: Vec<SyncFileRef>,
}

/// 加入一个可能已经有内容的同步文件夹:第一次开同步、换了文件夹、恢复备份之后、有了新种类。先收别的设备的内容,
/// 收完再把同步文件夹里没有的本机内容登记成待发送。
///
/// 本机原来就有的内容从没和这个文件夹同步过,别处的删除说的不是它:不论先后都不删,收完以后整条的时钟提到「现在」再发出去,
/// 别的设备上也会重新出现。收的过程里它们一直记成「没发过」(指纹是空的),中断了下一轮照样认得。
struct Joining {
    kinds: BTreeSet<&'static str>,
    /// 恢复备份之后:本机的内容是旧的,一律以对方为准,别处删了的也跟着删(以前同步过,只是记账丢了)。
    restored: bool,
}

impl Joining {
    /// 本机原来就有的不因为别处的删除而删。
    fn keeps_own(&self) -> bool {
        !self.restored
    }
}

pub struct SyncEngine {
    db: Db,
    data_root: PathBuf,
    store: SyncStore,
    device_name: String,
    policy: MaintenancePolicy,
}

/// 记账要的几样(见 `sync_entities`)。
struct Books {
    digest: String,
    base_json: String,
    clocks_json: String,
    files: Vec<SyncFileRef>,
}

impl Books {
    fn of(content: Option<&Version>, deleted: bool, unsent: bool) -> Result<Self> {
        let Some(content) = content else {
            return Ok(Self { digest: String::new(), base_json: String::new(), clocks_json: "{}".into(), files: Vec::new() });
        };
        Ok(Self {
            // 删掉的、没发出去过的,指纹是空的。
            digest: if deleted || unsent { String::new() } else { digest_of(Some(&content.rows), &content.files)? },
            base_json: serde_json::to_string(&content.rows)?,
            clocks_json: serde_json::to_string(&content.clocks)?,
            files: if deleted { Vec::new() } else { file_refs(&content.files) },
        })
    }

    fn update<'a>(&'a self, kind: &'a str, key: &'a str, clock: &'a str, deleted: bool) -> SyncEntityUpdate<'a> {
        SyncEntityUpdate {
            kind,
            key,
            clock,
            deleted,
            digest: &self.digest,
            base_json: &self.base_json,
            clocks_json: &self.clocks_json,
            files: &self.files,
            announce: false,
        }
    }
}

/// 一批待写的改动记录与其中新出现的文件。
#[derive(Default)]
struct Batch {
    items: Vec<(SyncDirty, ChangeRecord)>,
    blobs: Vec<(PathBuf, String)>,
    shas: BTreeSet<String>,
    bytes: u64,
}

fn digest_of(rows: Option<&SyncRows>, files: &[SyncFileEntry]) -> Result<String> {
    let mut hasher = Sha256::new();
    hasher.update(serde_json::to_vec(&(rows, files))?);
    Ok(hex(&hasher.finalize()))
}

fn map_strings(value: &mut Value, f: &dyn Fn(&str) -> Option<String>) {
    match value {
        Value::String(text) => {
            if let Some(replaced) = f(text) {
                *text = replaced;
            }
        }
        Value::Array(items) => items.iter_mut().for_each(|v| map_strings(v, f)),
        Value::Object(map) => map.values_mut().for_each(|v| map_strings(v, f)),
        _ => {}
    }
}

fn map_rows(rows: &mut SyncRows, f: &dyn Fn(&str) -> Option<String>) {
    for table in rows.values_mut() {
        for row in table.iter_mut() {
            for value in row.values_mut() {
                map_strings(value, f);
            }
        }
    }
}

fn is_valid_key(key: &str) -> bool {
    !key.is_empty()
        && key != "."
        && key != ".."
        && key
            .bytes()
            .all(|b| b.is_ascii_alphanumeric() || matches!(b, b'-' | b'_' | b'.' | b'|'))
}

/// 看起来像一种实体(只是本机这个版本还不认识):小写字母与下划线。
fn is_kind_name(kind: &str) -> bool {
    !kind.is_empty() && kind.len() <= 40 && kind.bytes().all(|b| b.is_ascii_lowercase() || b == b'_')
}

/// 还没结束的:任务在排队或运行。
/// 不发,结束后会再发;本机这一条还没结束时,收到别的设备的版本也先不覆盖。
///
/// 正在答的消息(`streaming`,边答边存)也算:答完、停掉、出错、后端停了答到一半(`interrupted`)都是定稿,改状态时触发器会再记一次。
/// 问是完整的,照常先发。
fn in_progress(kind: &str, rows: &SyncRows) -> bool {
    let root = |table: &str, column: &str| {
        rows.get(table)
            .and_then(|r| r.first())
            .and_then(|row| row.get(column))
            .and_then(Value::as_str)
            .unwrap_or("")
            .to_string()
    };
    match kind {
        // 失败的任务也可能已经翻好了一部分。
        // v32 起是 `status`（纯文本）；旧版本设备发来的、同步文件夹里老的包是 `status_json`（`"succeeded"`）。
        "job" => {
            let status = root("jobs", "status");
            let status = if status.is_empty() { root("jobs", "status_json").trim_matches('"').to_string() } else { status };
            !matches!(status.as_str(), "succeeded" | "failed" | "canceled")
        }
        "ask_message" => root("ask_conversation_messages", "status") == "streaming",
        _ => false,
    }
}

fn is_sha256(text: &str) -> bool {
    text.len() == 64 && text.bytes().all(|b| b.is_ascii_hexdigit())
}

fn parse_clocks(json: &str) -> Clocks {
    serde_json::from_str(json).unwrap_or_default()
}

/// 没有它就写不进本机的上级:笔记、高亮、书层记忆的书,消息的对话,副对话的主对话。
fn parent_of(kind: &str, rows: &SyncRows) -> Option<SyncParent> {
    let cell = |table: &str, column: &str| {
        rows.get(table)?.first()?.get(column)?.as_str().filter(|id| !id.is_empty()).map(str::to_string)
    };
    match kind {
        "book_note" => Some(("document", cell("item_notes", "file_id")?)),
        "book_highlight" => Some(("document", cell("item_annotations", "file_id")?)),
        "ask_memory" => Some(("document", cell("ask_memories", "document_id")?)),
        "ask_message" => Some(("ask_conversation", cell("ask_conversation_messages", "conversation_id")?)),
        "ask_conversation" => Some(("ask_conversation", cell("ask_conversations", "parent_id")?)),
        _ => None,
    }
}

/// 以前当成书发出去过的笔记、高亮条目(2026-12-24 前的版本整库登记时没跳过它们)。
fn is_leaked_mark(record: &ChangeRecord) -> bool {
    record.kind == "document"
        && record
            .rows
            .as_ref()
            .and_then(|rows| rows.get("library_items")?.first()?.get("item_type")?.as_str())
            .is_some_and(|kind| matches!(kind, "note" | "annotation"))
}

/// 一条记录(可能是等待区里并好的)里的内容。
fn content_of(record: &ChangeRecord) -> Option<Version> {
    let rows = record.rows.clone()?;
    Some(Version::new(&record.kind, rows, record.files.clone(), &record.clocks, if record.deleted { "" } else { &record.clock }))
}

/// 同一个实体的两条记录并成一条:等待区里只留一条,又不能丢哪台设备的改动。
fn join_records(older: &ChangeRecord, newer: &ChangeRecord) -> (ChangeRecord, Option<Version>) {
    let kind = newer.kind.as_str();
    let tombstone = [older, newer].into_iter().filter(|r| r.deleted).map(|r| r.clock.clone()).max();
    let outlives = |r: &&ChangeRecord| {
        keeps_deleted_content(kind) || (!r.deleted && tombstone.as_ref().map_or(true, |at| r.clock > *at))
    };
    let mut parts = [older, newer].into_iter().filter(outlives).filter_map(content_of);
    let mut conflict = None;
    let content = match (parts.next(), parts.next()) {
        (Some(a), Some(b)) => {
            let joined = join(kind, &a, &b);
            conflict = joined.conflict;
            Some(joined.version)
        }
        (one, _) => one,
    };
    let dead = tombstone.filter(|at| content.as_ref().map_or(true, |c| c.clock <= *at));
    let latest = if newer.clock >= older.clock { newer } else { older };
    let record = ChangeRecord {
        kind: newer.kind.clone(),
        key: newer.key.clone(),
        clock: dead.clone().or_else(|| content.as_ref().map(|c| c.clock.clone())).unwrap_or_else(|| latest.clock.clone()),
        device: latest.device.clone(),
        deleted: dead.is_some(),
        rows: content.as_ref().map(|c| c.rows.clone()),
        files: content.as_ref().map(|c| c.files.clone()).unwrap_or_default(),
        clocks: content.map(|c| c.clocks).unwrap_or_default(),
    };
    (record, conflict)
}

impl SyncEngine {
    /// `data_root`:本机数据目录;`folder`:同步文件夹(本机目录);`device_name`:给人看的设备名。
    pub fn new(db: Db, data_root: &Path, folder: &Path, device_name: &str) -> Result<Self> {
        Self::with_backend(db, data_root, Box::new(FolderBackend::new(folder)), device_name)
    }

    /// 任意「存文件」后端(本机目录、WebDAV)。
    pub fn with_backend(db: Db, data_root: &Path, backend: Box<dyn Backend>, device_name: &str) -> Result<Self> {
        let data_root = fs::canonicalize(data_root)
            .with_context(|| format!("data root not found: {}", data_root.display()))?;
        let work_dir = data_root.join("sync-work");
        Ok(Self {
            db,
            store: SyncStore::new(backend, work_dir),
            data_root,
            device_name: device_name.to_string(),
            policy: MaintenancePolicy::default(),
        })
    }

    /// 改整理的节奏(测试用)。
    pub fn with_policy(mut self, policy: MaintenancePolicy) -> Self {
        self.policy = policy;
        self
    }

    /// 连通性测试(能读写删),返回往返耗时(毫秒)。不碰同步数据。
    pub fn probe(&self) -> Result<u64> {
        self.store.probe()
    }

    /// 本机设备号(第一次调用时生成)。
    pub fn device_id(&self) -> Result<String> {
        if let Some(id) = self.db.sync_state_get(STATE_DEVICE)? {
            return Ok(id);
        }
        let id = format!("{:016x}", fastrand::u64(..));
        self.db.sync_state_set(STATE_DEVICE, &id)?;
        Ok(id)
    }

    fn portable(&self, rows: &mut SyncRows) {
        let root = self.data_root.to_string_lossy().to_string();
        let prefix = format!("{root}/");
        map_rows(rows, &|text| {
            if text == root {
                Some(DATA_ROOT_TOKEN.to_string())
            } else if text.contains(&prefix) {
                Some(text.replace(&prefix, &format!("{DATA_ROOT_TOKEN}/")))
            } else {
                None
            }
        });
        if let Some(jobs) = rows.get_mut("jobs") {
            for job in jobs.iter_mut() {
                // 进程号只在产生它的机器上有意义。
                job.insert("pid".into(), Value::Null);
            }
        }
    }

    fn localized(&self, rows: &SyncRows) -> SyncRows {
        let root = self.data_root.to_string_lossy().to_string();
        let mut rows = rows.clone();
        map_rows(&mut rows, &|text| {
            text.contains(DATA_ROOT_TOKEN).then(|| text.replace(DATA_ROOT_TOKEN, &root))
        });
        rows
    }

    /// 本机当前的内容(可移植形式);实体不存在为 None。
    fn local_rows(&self, kind: &str, key: &str) -> Result<Option<SyncRows>> {
        Ok(self.db.sync_read_entity(kind, key)?.map(|mut rows| {
            self.portable(&mut rows);
            rows
        }))
    }

    /// 这个实体现在有哪些文件;库里指着的都在磁盘上时第二项为 true。
    ///
    /// `known`:上次同步的清单。清单里有、磁盘上没有的分两种:库里还指着它(上传的原文、登记过的产物、整个任务目录没了),
    /// 是丢了不是删了——留在清单里,能从同步文件夹取回就取回来;库里没有任何地方指着它(重新渲染换掉的、清理掉的中间文件),
    /// 是程序删的,照旧从清单里去掉。
    fn manifest(&self, kind: &str, key: &str, rows: &SyncRows, known: &[SyncFileRef]) -> Result<(Vec<SyncFileEntry>, bool)> {
        let mut files = Vec::new();
        for path in entity_files(&self.data_root, kind, key, rows)? {
            if let Some(entry) = file_hash(&self.db, &self.data_root, &path)? {
                files.push(entry);
            }
        }
        let missing: MissingReferences = missing_references(&self.data_root, kind, key, rows);
        if missing.is_empty() {
            return Ok((files, true));
        }
        for file in known {
            if files.iter().any(|entry| entry.path == file.path)
                || !missing.covers(&file.path)
                || local_only_file(kind, key, &file.path)
            {
                continue;
            }
            let path = self.data_root.join(checked_relative(&file.path)?);
            let found = !path.exists() && self.fetch(&file.sha256, &path)?;
            tracing::warn!(kind = %kind, key = %key, path = %file.path, found, "sync: a file is missing from this device; keeping it in the sync folder");
            let entry = file_hash(&self.db, &self.data_root, &path)?.filter(|entry| entry.sha256 == file.sha256);
            files.push(match entry {
                Some(entry) => entry,
                None => SyncFileEntry {
                    path: file.path.clone(),
                    sha256: file.sha256.clone(),
                    size: self.db.sync_blob_locations(&file.sha256)?.first().map_or(0, |at| at.length),
                },
            });
        }
        files.sort_by(|a, b| a.path.cmp(&b.path));
        Ok((files, missing.only_rebuildable()))
    }

    fn load_clock(&self) -> Result<Hlc> {
        Ok(self
            .db
            .sync_state_get(STATE_CLOCK)?
            .and_then(|text| Hlc::parse(&text))
            .unwrap_or_default())
    }

    /// 数据库文件的身份:数据目录 + 文件所在设备与 inode。整个数据目录被复制到别处
    /// (换电脑时最常见的做法)后它会变,哪怕路径一样。
    fn fingerprint(&self) -> String {
        let meta = fs::metadata(self.db.path()).ok();
        #[cfg(unix)]
        let id = meta.map(|m| {
            use std::os::unix::fs::MetadataExt;
            format!("{}:{}", m.dev(), m.ino())
        });
        #[cfg(not(unix))]
        let id = meta.map(|_| String::new());
        format!("{}|{}", self.data_root.display(), id.unwrap_or_default())
    }

    /// 同步文件夹里的其它设备。
    pub fn peers(&self) -> Result<Vec<SyncPeer>> {
        let me = self.db.sync_state_get(STATE_DEVICE)?.unwrap_or_default();
        let mut out = Vec::new();
        for (device_id, name) in self.store.devices()? {
            if device_id == me {
                continue;
            }
            let segments_read = self.db.sync_cursor(&device_id)?;
            out.push(SyncPeer { device_id, name, segments_read });
        }
        Ok(out)
    }

    /// 跑一轮同步。第一次跑时把本机现有的书库全部放进去。
    pub fn run_cycle(&self) -> Result<SyncReport> {
        let (folder_id, mut format_version) = self.store.ensure_version()?;
        // 新格式的行(任务、书)旧版本读不了:发任何东西之前先把文件夹升上去(见 SYNC_FORMAT_VERSION)。
        if format_version < SYNC_FORMAT_VERSION {
            self.store.upgrade_format(&folder_id)?;
            format_version = SYNC_FORMAT_VERSION;
        }
        let mut folder_changed = false;
        match self.db.sync_state_get(STATE_FOLDER_ID)? {
            Some(known) if known == folder_id => {}
            Some(_) => {
                // 换了同步文件夹:新文件夹里没有本机的东西,全部重新发。
                self.db.sync_forget_folder()?;
                self.db.sync_state_set(STATE_FOLDER_ID, &folder_id)?;
                folder_changed = true;
            }
            None => self.db.sync_state_set(STATE_FOLDER_ID, &folder_id)?,
        }
        let mut device_renewed = false;
        let fingerprint = self.fingerprint();
        match self.db.sync_state_get(STATE_FINGERPRINT)? {
            Some(known) if known != fingerprint => {
                // 数据目录是复制来的:原设备可能还在用旧设备号,两边不能写同一个设备目录。
                // 新设备号从第一段写起;旧设备号的改动在本机都已经有了,读到时按旧的跳过。
                let old = self.db.sync_state_get(STATE_DEVICE)?;
                // 复制那一刻旧设备号写到的段,本机已经全部包含:记为读过。之后原设备
                // 再写的段照常读。
                let written: u64 = self
                    .db
                    .sync_state_get(STATE_SEGMENT)?
                    .and_then(|v| v.parse().ok())
                    .unwrap_or(0);
                if let Some(old) = old {
                    self.db.sync_set_cursor(&old, written)?;
                }
                let fresh = format!("{:016x}", fastrand::u64(..));
                self.db.sync_state_set(STATE_DEVICE, &fresh)?;
                self.db.sync_state_set(STATE_SEGMENT, "0")?;
                // 旧设备号的记录与整理状态属于原设备,新设备号从头记。
                self.db.sync_clear_own_records()?;
                device_renewed = true;
            }
            _ => {}
        }
        self.db.sync_state_set(STATE_FINGERPRINT, &fingerprint)?;
        let device = self.device_id()?;
        let written = format!("{device}|{}", self.device_name);
        if self.db.sync_state_get(STATE_DEVICE_WRITTEN)?.as_deref() != Some(written.as_str()) {
            self.store.write_device(&device, &self.device_name)?;
            self.db.sync_state_set(STATE_DEVICE_WRITTEN, &written)?;
        }
        let joining = self.joining()?;
        let mut report = SyncReport {
            device_id: device.clone(),
            folder_changed,
            device_renewed,
            ..SyncReport::default()
        };
        let mut hlc = self.load_clock()?;
        let result = (|| -> Result<DeviceState> {
            // 先看各设备停用了哪些包(导出时不再往里引用)、整理到了哪一段(读时跳过)。
            let states = self.device_states()?;
            self.reapply_after_upgrade()?;
            self.db.sync_resolve_missing_refs()?;
            if let Some(joining) = &joining {
                self.import(&device, &states, &mut hlc, &mut report, Some(joining))?;
                self.finish_joining(&device, joining, &mut hlc)?;
            }
            self.export(&device, &mut hlc, &mut report)?;
            if joining.is_some() {
                // 各设备的段刚读过,只剩「等本机先发」的要再试。
                self.retry_pending(&mut hlc, &mut report, None)?;
            } else {
                self.import(&device, &states, &mut hlc, &mut report, None)?;
            }
            self.db.sync_resolve_missing_refs()?;
            Ok(states.get(&device).cloned().unwrap_or_default())
        })();
        self.db.sync_state_set(STATE_CLOCK, &hlc.encode())?;
        if let Ok(own) = &result {
            if let Err(error) = self.maintain(&device, own.clone(), &folder_id, format_version, &mut report) {
                tracing::warn!("sync maintenance: {error:#}");
                report.maintenance_error = Some(format!("{error:#}"));
            }
        }
        self.store.end_cycle();
        result?;
        report.pending = self.db.sync_pending_summary(0)?.0;
        Ok(report)
    }

    /// 各设备的整理状态;停用的包记进本机(导出、取文件时用)。每台设备一个请求,所以
    /// 隔一段时间(`refresh_states`,默认十分钟)才重读,其间用记下的:停用的包要等 7 天才删,
    /// 晚一会儿知道无妨。
    fn device_states(&self) -> Result<BTreeMap<String, DeviceState>> {
        let now = chrono::Utc::now();
        let due = self
            .db
            .sync_state_get(STATE_STATES_READ_AT)?
            .and_then(|t| chrono::DateTime::parse_from_rfc3339(&t).ok())
            .map_or(true, |t| now - t.with_timezone(&chrono::Utc) >= self.policy.refresh_states);
        let mut out = BTreeMap::new();
        for device in self.store.device_ids()? {
            let state = if due {
                let state = self.store.device_state(&device)?;
                self.remember_state(&device, &state)?;
                state
            } else {
                DeviceState {
                    base: self
                        .db
                        .sync_state_get(&format!("{STATE_BASE_PREFIX}{device}"))?
                        .and_then(|v| v.parse().ok())
                        .unwrap_or(0),
                    retired: self.db.sync_retired_packs(&device)?,
                }
            };
            out.insert(device, state);
        }
        if due {
            self.db.sync_state_set(STATE_STATES_READ_AT, &now.to_rfc3339())?;
        }
        Ok(out)
    }

    /// 记下一台设备的整理状态(本机读到的,或本机自己刚写的)。
    fn remember_state(&self, device: &str, state: &DeviceState) -> Result<()> {
        self.db.sync_set_retired_packs(device, &state.retired)?;
        self.db.sync_state_set(&format!("{STATE_BASE_PREFIX}{device}"), &state.base.to_string())
    }

    fn seeded(&self) -> Result<BTreeMap<String, u32>> {
        Ok(match self.db.sync_state_get(STATE_SEEDED)?.as_deref() {
            None => BTreeMap::new(),
            // 第三期之前只记了「登记过」:当时的六种都是第 1 版。
            Some("1") => ["upload", "document", "collection", "collection_member", "favorite", "job"]
                .into_iter()
                .map(|kind| (kind.to_string(), 1))
                .collect(),
            Some(json) => serde_json::from_str(json).unwrap_or_default(),
        })
    }

    /// 要不要按「加入」来:有从没登记过的种类,或者刚恢复过备份。登记过、只是登记版本旧了的种类(加了表)照旧把现有内容
    /// 全标成待同步,没变的不会重发。
    fn joining(&self) -> Result<Option<Joining>> {
        if self.db.sync_state_get(STATE_REJOIN_AFTER_RESTORE)?.is_some() {
            return Ok(Some(Joining { kinds: SYNC_KINDS.iter().copied().collect(), restored: true }));
        }
        let mut seeded = self.seeded()?;
        let outdated: Vec<&str> = SYNC_SEED_VERSIONS
            .iter()
            .filter(|(kind, version)| seeded.get(*kind).is_some_and(|done| done < version))
            .map(|(kind, _)| *kind)
            .collect();
        if !outdated.is_empty() {
            self.db.sync_seed(&outdated)?;
            for (kind, version) in SYNC_SEED_VERSIONS.iter().filter(|(kind, _)| outdated.contains(kind)) {
                seeded.insert(kind.to_string(), *version);
            }
            self.db.sync_state_set(STATE_SEEDED, &serde_json::to_string(&seeded)?)?;
        }
        let kinds: BTreeSet<&str> =
            SYNC_SEED_VERSIONS.iter().map(|(kind, _)| *kind).filter(|kind| !seeded.contains_key(*kind)).collect();
        Ok((!kinds.is_empty()).then_some(Joining { kinds, restored: false }))
    }

    /// 别的设备的内容收完了:本机有、同步文件夹里没有的,配好时钟记上账,和收的时候留下的「本机更新」一起标成待发送。
    fn finish_joining(&self, device: &str, joining: &Joining, hlc: &mut Hlc) -> Result<()> {
        for kind in &joining.kinds {
            for key in self.db.sync_unrecorded(kind)? {
                if !is_valid_key(&key) {
                    continue;
                }
                let Some(rows) = self.local_rows(kind, &key)? else { continue };
                if in_progress(kind, &rows) {
                    continue; // 结束时触发器会记
                }
                let found = self.first_found(device, kind, &key, rows, joining.restored)?;
                hlc.observe(&found.clock);
                self.record(kind, &key, Some(&found), false, &found.clock, true)?;
            }
        }
        let mut seeded = self.seeded()?;
        for (kind, version) in SYNC_SEED_VERSIONS.iter().filter(|(kind, _)| joining.kinds.contains(kind)) {
            seeded.insert(kind.to_string(), *version);
        }
        let clock = joining.keeps_own().then(|| hlc.tick(super::clock::now_ms(), device));
        self.db.sync_finish_joining(&serde_json::to_string(&seeded)?, clock.as_deref())
    }

    /// 加入之前本机就有的一样东西,配上时钟(见 [`first_version`])。
    fn first_found(&self, device: &str, kind: &str, key: &str, rows: SyncRows, restored: bool) -> Result<Version> {
        let (files, complete) = self.manifest(kind, key, &rows, &[])?;
        let now_ms = super::clock::now_ms();
        let fallback_ms = self.db.sync_dirty_since(kind, key)?.map_or(now_ms, |at| iso_ms(&at));
        let origin = if restored { Origin::Restored { device } } else { Origin::Found { device, fallback_ms, now_ms } };
        Ok(first_version(kind, rows, files, complete, &origin))
    }

    /// 记下一个实体的内容和时钟,不动业务表。`unsent`:还没发出去过。
    fn record(&self, kind: &str, key: &str, content: Option<&Version>, deleted: bool, clock: &str, unsent: bool) -> Result<()> {
        let books = Books::of(content, deleted, unsent)?;
        self.db.sync_record_entity(&books.update(kind, key, clock, deleted))
    }

    // ---------------------------------------------------------------- 导出

    fn export(&self, device: &str, hlc: &mut Hlc, report: &mut SyncReport) -> Result<()> {
        loop {
            let dirty = self.db.sync_dirty(SEGMENT_RECORDS * 4)?;
            if dirty.is_empty() {
                return Ok(());
            }
            let mut batch = Batch::default();
            let mut progressed = false;
            for item in dirty {
                let Some(record) = self.export_record(device, hlc, &item)? else {
                    self.db.sync_clear_dirty(&item)?;
                    progressed = true;
                    continue;
                };
                // 新出现的文件(同步文件夹里还没有的)跟这一段一起打包。
                let mut fresh = Vec::new();
                let mut fresh_bytes = 0;
                for file in &record.files {
                    if batch.shas.contains(&file.sha256)
                        || fresh.iter().any(|(_, sha): &(PathBuf, String)| sha == &file.sha256)
                        || self.db.sync_blob_available(&file.sha256)?
                    {
                        continue;
                    }
                    let path = self.data_root.join(checked_relative(&file.path)?);
                    if !path.is_file() {
                        continue; // 本机丢了、只留在清单里的
                    }
                    fresh.push((path, file.sha256.clone()));
                    fresh_bytes += file.size;
                }
                if !batch.items.is_empty() && batch.bytes + fresh_bytes > PACK_BYTES {
                    self.flush(device, &mut batch, report)?;
                    progressed = true;
                }
                for (path, sha) in fresh {
                    batch.shas.insert(sha.clone());
                    batch.blobs.push((path, sha));
                }
                batch.bytes += fresh_bytes;
                batch.items.push((item, record));
                if batch.items.len() >= SEGMENT_RECORDS || batch.bytes >= PACK_BYTES {
                    self.flush(device, &mut batch, report)?;
                    progressed = true;
                }
            }
            if !batch.items.is_empty() {
                self.flush(device, &mut batch, report)?;
                progressed = true;
            }
            if !progressed {
                return Ok(());
            }
        }
    }

    /// 一条待导出的改动 -> 改动记录(None:不用发,比如没真正变化、任务还没成功)。
    fn export_record(&self, device: &str, hlc: &mut Hlc, item: &SyncDirty) -> Result<Option<ChangeRecord>> {
        if entity_spec(&item.kind).is_none() || !is_valid_key(&item.key) {
            return Ok(None);
        }
        let state = self.db.sync_entity_state(&item.kind, &item.key)?;
        let rows = match &state {
            Some(state) if !state.deleted => self.local_content(&item.kind, &item.key, state)?,
            _ => self.local_rows(&item.kind, &item.key)?,
        };
        let Some(rows) = rows else {
            // 删除:只有别的设备知道它(发过或收到过)才需要告诉它们。消息只跟着对话删,发对话的删除就够了:
            // 别的设备在那之后又接着聊的话,整个对话连同以前的消息一起回来。
            if item.kind == "ask_message" || state.as_ref().map_or(true, |s| s.deleted) {
                return Ok(None);
            }
            let clock = hlc.tick(iso_ms(&item.changed_at), device);
            return Ok(Some(ChangeRecord {
                kind: item.kind.clone(),
                key: item.key.clone(),
                clock,
                device: device.to_string(),
                deleted: true,
                rows: None,
                files: Vec::new(),
                clocks: Clocks::new(),
            }));
        };
        if in_progress(&item.kind, &rows) {
            return Ok(None);
        }
        let live = state.as_ref().filter(|s| !s.deleted);
        let (files, complete) = self.manifest(&item.kind, &item.key, &rows, live.map_or(&[], |s| s.files.as_slice()))?;
        // 对话用过一次就算新的,哪怕这一行一个字没变(时间只记到秒):它得比别处在这之前的删除新。
        let used = item.kind == "ask_conversation";
        if !used && live.is_some_and(|s| Some(&s.digest) == digest_of(Some(&rows), &files).ok().as_ref()) {
            return Ok(None);
        }
        let version = match (live, &state) {
            // 只有变了的字段换新时钟。
            (Some(s), _) => {
                let base: SyncRows = serde_json::from_str(&s.base_json).unwrap_or_default();
                let mut known = parse_clocks(&s.clocks_json);
                let untouched = untouched_new_columns(&item.kind, &rows, &base, device);
                let before = fields(&item.kind, &base, &[]);
                let same_manifest = same_files(&files, &entries_of(&s.files));
                let changed: BTreeSet<String> = fields(&item.kind, &rows, &files)
                    .into_iter()
                    .filter(|(field, value)| {
                        if untouched.contains_key(field) {
                            return false;
                        }
                        let same = if field == FILES_FIELD { same_manifest } else { before.get(field) == Some(value) };
                        !same || clock_of(&known, field).is_none()
                    })
                    .map(|(field, _)| field)
                    .collect();
                known.extend(untouched);
                if changed.is_empty() && !s.digest.is_empty() && !used {
                    return Ok(None); // 只是记的大小不一样
                }
                if changed.is_empty() && s.digest.is_empty() {
                    // 加入同步时记的账,原样发出去。
                    Version::new(&item.kind, rows, files, &known, &s.clock)
                } else {
                    let clock = hlc.tick(iso_ms(&item.changed_at), device);
                    let mut version = Version::new(&item.kind, rows, files, &known, &clock);
                    version.clocks.extend(changed.iter().map(|field| (field.clone(), clock.clone())));
                    version.note_edited(&changed);
                    version
                }
            }
            // 删了又建回来:整条都是新的。
            (None, Some(_)) => {
                let clock = hlc.tick(iso_ms(&item.changed_at), device);
                let mut version = Version::new(&item.kind, rows, files, &Clocks::new(), &clock);
                let all = version.clocks.keys().cloned().collect();
                version.note_edited(&all);
                version
            }
            (None, None) => {
                let clock = hlc.tick(iso_ms(&item.changed_at), device);
                first_version(&item.kind, rows, files, complete, &Origin::New(&clock))
            }
        };
        Ok(Some(ChangeRecord {
            kind: item.kind.clone(),
            key: item.key.clone(),
            clock: version.clock,
            device: device.to_string(),
            deleted: false,
            rows: Some(version.rows),
            files: version.files,
            clocks: version.clocks,
        }))
    }

    fn flush(&self, device: &str, batch: &mut Batch, report: &mut SyncReport) -> Result<()> {
        let records: Vec<ChangeRecord> = batch.items.iter().map(|(_, record)| record.clone()).collect();
        let last = self
            .db
            .sync_state_get(STATE_SEGMENT)?
            .and_then(|v| v.parse().ok())
            .unwrap_or(0);
        let (segment, index) = self.store.write_segment(device, last, &records, &batch.blobs)?;
        self.db.sync_state_set(STATE_SEGMENT, &segment.to_string())?;
        self.db.sync_record_blobs(device, segment, &index)?;
        let entities: Vec<(String, String)> = records.iter().map(|r| (r.kind.clone(), r.key.clone())).collect();
        self.db.sync_note_own_records(&entities, segment)?;
        report.blobs_uploaded += index.len();
        let items = std::mem::take(&mut batch.items);
        *batch = Batch::default();
        for (item, record) in items {
            let content = match &record.rows {
                Some(_) => content_of(&record),
                // 删了还要接着合并的,留着最后的内容。
                None => self.last_content(&record.kind, &record.key)?,
            };
            self.record(&record.kind, &record.key, content.as_ref(), record.deleted, &record.clock, false)?;
            self.db.sync_clear_dirty(&item)?;
            report.exported += 1;
        }
        Ok(())
    }

    // ---------------------------------------------------------------- 导入

    fn retry_pending(&self, hlc: &mut Hlc, report: &mut SyncReport, joining: Option<&Joining>) -> Result<()> {
        // 一条应用成功可能让另一条的依赖到齐(消息等它的对话):反复试到没有进展。
        loop {
            self.bury_orphans()?;
            let before = report.applied + report.stale + report.rejected;
            for pending in self.db.sync_pending()? {
                let record: ChangeRecord = match serde_json::from_str(&pending.record_json) {
                    Ok(record) => record,
                    Err(_) => {
                        self.db.sync_unpark(&pending.kind, &pending.key, &pending.clock)?;
                        continue;
                    }
                };
                self.consider_and_count(record, hlc, report, false, joining)?;
            }
            if report.applied + report.stale + report.rejected == before {
                return Ok(());
            }
        }
    }

    fn import(
        &self,
        device: &str,
        states: &BTreeMap<String, DeviceState>,
        hlc: &mut Hlc,
        report: &mut SyncReport,
        joining: Option<&Joining>,
    ) -> Result<()> {
        self.retry_pending(hlc, report, joining)?;
        for (other, state) in states {
            if other == device {
                continue;
            }
            let mut segment = self.db.sync_cursor(other)?;
            if state.base > segment + 1 {
                // 那台设备整理过:之前的段已经删了,里面还有用的记录都抄进了 base 之后。
                segment = state.base - 1;
                self.db.sync_set_cursor(other, segment)?;
            }
            let other = other.as_str();
            loop {
                match self.store.read_segment(other, segment + 1)? {
                    Segment::Complete { records, packs } => {
                        // 先记下包里有什么,这一段的改动才找得到自己的文件。
                        for (pack_segment, index) in &packs {
                            self.db.sync_record_blobs(other, *pack_segment, index)?;
                        }
                        for record in records {
                            if record.device != other {
                                bail!("change record from {} found in {other}'s folder", record.device);
                            }
                            self.consider_and_count(record, hlc, report, true, joining)?;
                        }
                        segment += 1;
                        self.db.sync_set_cursor(other, segment)?;
                    }
                    Segment::Missing | Segment::Incomplete => break,
                }
            }
        }
        self.retry_pending(hlc, report, joining)
    }

    /// 升级以后表里多了列:以前收到过、那时没有地方放的(记账里都留着),现在写进去。要在发之前做,不然空着的列会当成本机的改动
    /// 发出去,盖掉别的设备上的。
    fn reapply_after_upgrade(&self) -> Result<()> {
        let version = self.db.sync_schema_version()?.to_string();
        let last = self.db.sync_state_get(STATE_SCHEMA)?;
        if last.as_ref() == Some(&version) {
            return Ok(());
        }
        for kind in SYNC_KINDS.iter().filter(|kind| last.is_some() && keeps_deleted_content(kind)) {
            for key in self.db.sync_settled_keys(kind)? {
                let (Some(state), Some(rows)) = (self.db.sync_entity_state(kind, &key)?, self.local_rows(kind, &key)?) else { continue };
                let Some(known) = recorded_content(kind, &state) else { continue };
                let local = fields(kind, &rows, &[]);
                if fields(kind, &known.rows, &[]).iter().all(|(field, value)| local.get(field).map_or(true, |own| own == value)) {
                    continue;
                }
                let known = Version::new(kind, known.rows, known.files, &known.clocks, &state.clock);
                let books = Books::of(Some(&known), false, false)?;
                self.db.sync_apply_entity(&books.update(kind, &key, &state.clock, false), Some(&self.localized(&known.rows)))?;
            }
        }
        self.db.sync_state_set(STATE_SCHEMA, &version)
    }

    /// 上级删了、跟着没了的内容挪进等待区(见 `retainpdf_db` 的 `sync::local_view`)。
    fn bury_orphans(&self) -> Result<()> {
        for orphan in self.db.sync_orphans()? {
            let SyncOrphan { kind, key, clock, base_json, clocks_json } = &orphan;
            let rows: SyncRows = serde_json::from_str(base_json).unwrap_or_default();
            let parent = parent_of(kind, &rows);
            let record = ChangeRecord {
                kind: kind.to_string(),
                key: key.clone(),
                clock: clock.clone(),
                device: clock.splitn(3, '-').nth(2).unwrap_or("").to_string(),
                deleted: false,
                rows: Some(rows),
                files: Vec::new(),
                clocks: parse_clocks(clocks_json),
            };
            let reason = waiting_for(parent.as_ref());
            self.db.sync_bury(&orphan, &serde_json::to_string(&record)?, &reason, parent.as_ref())?;
        }
        Ok(())
    }

    fn consider_and_count(
        &self,
        record: ChangeRecord,
        hlc: &mut Hlc,
        report: &mut SyncReport,
        fresh: bool,
        joining: Option<&Joining>,
    ) -> Result<()> {
        // 旧版本设备发来的(同步文件夹里的老包也是)先按现在的表结构改写,逐字段合并才比得上本机的字段。
        let upgraded = record
            .rows
            .as_ref()
            .and_then(|rows| upgrade_legacy_sync_record(&record.kind, rows, &record.clocks));
        let mut record = match upgraded {
            Some((rows, clocks)) => ChangeRecord { rows: Some(rows), clocks, ..record },
            None => record,
        };
        let mut considered = self.screen(&record);
        if considered.is_none() {
            hlc.observe(&record.clock);
            // 同一实体已经有一条等着的:先并成一条,哪台设备的改动都不丢。
            if fresh {
                if let Some(waiting) = self
                    .db
                    .sync_pending_record(&record.kind, &record.key)?
                    .and_then(|json| serde_json::from_str::<ChangeRecord>(&json).ok())
                    .filter(|waiting| self.screen(waiting).is_none())
                {
                    let (joined, conflict) = join_records(&waiting, &record);
                    record = joined;
                    self.keep_conflict_copy(&record.key, conflict)?;
                }
            }
            considered = Some(self.consider(&record, joining)?);
        }
        match considered.expect("decided above") {
            Considered::Applied { deleted, written, removed } => {
                report.applied += 1;
                report.deleted += usize::from(deleted);
                report.files_written += written;
                report.files_removed += removed;
                self.db.sync_unpark(&record.kind, &record.key, &record.clock)?;
            }
            Considered::Rejected => {
                report.rejected += 1;
                tracing::warn!(kind = %record.kind, key = %record.key, device = %record.device, "sync: rejected a malformed change record");
                self.db.sync_unpark(&record.kind, &record.key, &record.clock)?;
            }
            Considered::Stale => {
                report.stale += 1;
                self.db.sync_unpark(&record.kind, &record.key, &record.clock)?;
            }
            Considered::Parked(reason, parent) => {
                report.parked += usize::from(fresh);
                self.db.sync_park(
                    &record.kind,
                    &record.key,
                    &record.clock,
                    &serde_json::to_string(&record)?,
                    &reason,
                    parent.as_ref(),
                )?;
            }
        }
        Ok(())
    }

    /// 不看本机内容就能定的:过时的种类、不认识的种类、格式不对的。None:往下看。
    fn screen(&self, record: &ChangeRecord) -> Option<Considered> {
        if RETIRED_SYNC_KINDS.contains(&record.kind.as_str()) || is_leaked_mark(record) {
            // 删掉的种类（收藏、RetainPDF 自己的 AI 留下的，2026-11-20）、误当成书发出来的笔记和高亮：当过时改动忽略
            return Some(Considered::Stale);
        }
        if entity_spec(&record.kind).is_none() && is_kind_name(&record.kind) && is_valid_key(&record.key) {
            // 新版本才有的种类:留着,升级后再应用(丢掉的话升级后也收不到了)。
            return Some(Considered::Parked(format!("{} needs a newer version of the app", record.kind), None));
        }
        if entity_spec(&record.kind).is_none()
            || !is_valid_key(&record.key)
            || Hlc::parse(&record.clock).is_none()
            || record.clocks.values().any(|c| Hlc::parse(c).is_none() || c > &record.clock)
            || record.files.iter().any(|f| checked_relative(&f.path).is_err() || !is_sha256(&f.sha256))
            || (!record.deleted && record.rows.is_none())
        {
            return Some(Considered::Rejected);
        }
        if let Some(reason) = record.rows.as_ref().and_then(path_outside_data_root) {
            tracing::warn!(kind = %record.kind, key = %record.key, device = %record.device, "sync: change record points outside the data directory ({reason})");
            return Some(Considered::Rejected);
        }
        None
    }

    /// 删了还要接着合并的种类,记账里最后的内容。
    fn last_content(&self, kind: &str, key: &str) -> Result<Option<Version>> {
        if !keeps_deleted_content(kind) {
            return Ok(None);
        }
        Ok(self.db.sync_entity_state(kind, key)?.and_then(|state| recorded_content(kind, &state)))
    }

    /// 本机表里现在的内容,加上记账里有、这个版本的表里没有的列(新版本的设备发来的):接着合并、再发出去时都不能丢。
    fn local_content(&self, kind: &str, key: &str, state: &SyncEntityState) -> Result<Option<SyncRows>> {
        let Some(mut rows) = self.local_rows(kind, key)? else { return Ok(None) };
        if keeps_deleted_content(kind) {
            let known: SyncRows = serde_json::from_str(&state.base_json).unwrap_or_default();
            for (table, list) in &mut rows {
                let (Some(row), Some(known)) = (list.first_mut(), known.get(table).and_then(|list| list.first())) else { continue };
                for (column, value) in known {
                    if !row.contains_key(column) {
                        row.insert(column.clone(), value.clone());
                    }
                }
            }
        }
        Ok(Some(rows))
    }

    /// 本机这一份:记过账的照账,从没记过账、正在加入的配上时钟。
    fn local(&self, record: &ChangeRecord, joining: Option<&Joining>) -> Result<Local> {
        let kind = record.kind.as_str();
        let Some(state) = self.db.sync_entity_state(kind, &record.key)? else {
            let Some(joining) = joining.filter(|joining| joining.kinds.contains(kind)) else {
                return Ok(Local::default());
            };
            let Some(rows) = self.local_rows(kind, &record.key)? else {
                return Ok(Local::default());
            };
            let found = self.first_found(&self.device_id()?, kind, &record.key, rows, joining.restored)?;
            return Ok(Local {
                files: file_refs(&found.files),
                content: Some(found),
                tombstone: None,
                unsent: true,
                adopted: true,
            });
        };
        if state.deleted {
            let content = keeps_deleted_content(kind).then(|| recorded_content(kind, &state)).flatten();
            return Ok(Local { content, tombstone: Some(state.clock), files: state.files, ..Local::default() });
        }
        let device = self.device_id()?;
        let content = self.local_content(kind, &record.key, &state)?.map(|rows| {
            let recorded: SyncRows = serde_json::from_str(&state.base_json).unwrap_or_default();
            let mut clocks = parse_clocks(&state.clocks_json);
            clocks.extend(untouched_new_columns(kind, &rows, &recorded, &device));
            Version::new(kind, rows, entries_of(&state.files), &clocks, &state.clock)
        });
        Ok(Local { content, unsent: state.digest.is_empty(), files: state.files, ..Local::default() })
    }

    fn consider(&self, record: &ChangeRecord, joining: Option<&Joining>) -> Result<Considered> {
        let kind = record.kind.as_str();
        if self
            .db
            .sync_read_entity(kind, &record.key)?
            .is_some_and(|rows| in_progress(kind, &rows))
        {
            return Ok(Considered::Parked(format!("{kind} is still running on this device"), None));
        }
        // 正在往这个对话(或它的副对话)里答:删掉的话答完就没处存了。答完会改对话,比这次删除新,整个对话留下来。
        if record.deleted && kind == "ask_conversation" && self.db.sync_is_answering(&record.key)? {
            return Ok(Considered::Parked("an answer is still being written on this device".into(), None));
        }
        let mut local = self.local(record, joining)?;
        // 本机还有没发出去的改动(这一轮导出之后才改的):下一轮先导出再合并。加入时还没记过账的不等,现在就并。
        if self.db.sync_dirty_since(kind, &record.key)?.is_some() {
            if !local.adopted {
                return Ok(Considered::Parked("local changes not sent yet".into(), None));
            }
            self.db.sync_drop_dirty(kind, &record.key)?;
        }
        let incoming = content_of(record);
        if let (Some(own), Some(theirs)) = (local.content.as_mut().filter(|_| local.unsent), &incoming) {
            own.agree_where_equal(kind, theirs);
        }
        let mut changed = local.content.is_none();
        let mut ahead = false;
        let mut conflict = None;
        // 对方删了、又不留原文的,没有内容可并。
        let content = match (local.content.take(), incoming) {
            (Some(own), Some(theirs)) => {
                let joined = join(kind, &own, &theirs);
                (changed, ahead, conflict) = (joined.changed, joined.ahead, joined.conflict);
                Some(joined.version)
            }
            (Some(own), None) => {
                changed = false;
                Some(own)
            }
            (None, theirs) => theirs,
        };
        // 正在加入、本机原来就有的:别处的删除不算。
        let own = local.unsent && joining.is_some_and(Joining::keeps_own);
        let tombstone = [record.deleted.then(|| record.clock.clone()).filter(|_| !own), local.tombstone.clone()]
            .into_iter()
            .flatten()
            .max();
        let alive = content
            .as_ref()
            .is_some_and(|content| tombstone.as_ref().map_or(true, |deleted_at| content.clock > *deleted_at));
        self.keep_conflict_copy(&record.key, conflict.filter(|_| alive))?;
        let target = match tombstone {
            Some(deleted_at) if !alive => {
                let content = content.filter(|_| keeps_deleted_content(kind));
                if local.tombstone.is_some() {
                    // 本来就删了:只更新记账。
                    if changed || local.tombstone.as_ref() != Some(&deleted_at) {
                        self.record(kind, &record.key, content.as_ref(), true, &deleted_at, false)?;
                    }
                    return Ok(Considered::Stale);
                }
                Target { content, deleted: true, clock: deleted_at, unsent: false }
            }
            _ => {
                let Some(content) = content else { return Ok(Considered::Stale) };
                if !changed && local.tombstone.is_none() {
                    if local.adopted {
                        self.record(kind, &record.key, Some(&content), false, &content.clock, ahead || own)?;
                    }
                    return Ok(Considered::Stale);
                }
                let clock = content.clock.clone();
                Target { content: Some(content), deleted: false, clock, unsent: local.unsent && (ahead || own) }
            }
        };
        if !target.deleted {
            let parent = target.content.as_ref().and_then(|content| parent_of(kind, &content.rows));
            if let Some(parent) = parent {
                if !self.db.sync_parent_exists(&parent)? {
                    return Ok(Considered::Parked(waiting_for(Some(&parent)), Some(parent)));
                }
            }
        }
        self.apply(record, &local.files, target)
    }

    /// 两边同时改过的正文里没留在原处的那份,另存成一条笔记(已经有了就不动)。书不在本机时不存:真正改的两台设备上都有。
    fn keep_conflict_copy(&self, original: &str, loser: Option<Version>) -> Result<()> {
        let Some((key, copy)) = loser.and_then(|loser| conflict_copy(original, &loser)) else {
            return Ok(());
        };
        let kind = "book_note";
        if self.db.sync_entity_state(kind, &key)?.is_some() || self.db.sync_pending_record(kind, &key)?.is_some() {
            return Ok(());
        }
        let Some(parent) = parent_of(kind, &copy.rows) else { return Ok(()) };
        if !self.db.sync_parent_exists(&parent)? {
            return Ok(());
        }
        let books = Books::of(Some(&copy), false, true)?;
        let update = SyncEntityUpdate { announce: true, ..books.update(kind, &key, &copy.clock, false) };
        let outcome = self.db.sync_apply_entity(&update, Some(&self.localized(&copy.rows)))?;
        if !matches!(outcome, SyncApplyOutcome::Applied) {
            tracing::warn!(note = %original, "sync: could not keep the other version of a note edited on two devices");
        }
        Ok(())
    }

    /// `known`:本机这一份原来有哪些文件。
    fn apply(&self, record: &ChangeRecord, known: &[SyncFileRef], mut target: Target) -> Result<Considered> {
        let mut wanted = match &target.content {
            Some(content) if !target.deleted => content.files.clone(),
            _ => Vec::new(),
        };
        // 旧版本设备发来的书的缓存(合并阅读、页预览)不收:本机自己会重建。
        wanted.retain(|file| !local_only_file(&record.kind, &record.key, &file.path));
        // 本机清单里早就有、磁盘上丢了、哪里都取不到的:不挡别的改动,留在清单里。
        let known_here = |file: &SyncFileEntry| known.iter().any(|k| k.path == file.path && k.sha256 == file.sha256);
        // 先确认文件内容都到了,再动磁盘和数据库。
        let mut missing = Vec::new();
        for file in &wanted {
            if !has_content(&self.db, &self.data_root, file)?
                && !known_here(file)
                && self.db.sync_blob_locations(&file.sha256)?.is_empty()
            {
                missing.push(file.path.clone());
            }
        }
        if !missing.is_empty() {
            return Ok(Considered::Parked(format!("waiting for {} file(s), e.g. {}", missing.len(), missing[0]), None));
        }
        let mut written = 0;
        for file in &wanted {
            if has_content(&self.db, &self.data_root, file)? {
                continue;
            }
            let target_path = self.data_root.join(checked_relative(&file.path)?);
            if self.fetch(&file.sha256, &target_path)? {
                written += 1;
            } else if !known_here(file) {
                return Ok(Considered::Parked(format!("waiting for 1 file(s) to download, e.g. {}", file.path), None));
            }
        }
        // 文件清单里的大小以磁盘为准(合并时本机清单不带大小)。
        let mut files = Vec::new();
        for file in &wanted {
            let path = self.data_root.join(checked_relative(&file.path)?);
            match file_hash(&self.db, &self.data_root, &path)? {
                Some(entry) => files.push(entry),
                None => files.push(file.clone()),
            }
        }
        if let Some(content) = &mut target.content {
            content.files = files.clone();
        }
        let localized = match &target.content {
            Some(content) if !target.deleted => Some(self.localized(&content.rows)),
            _ => None,
        };
        let books = Books::of(target.content.as_ref(), target.deleted, target.unsent)?;
        let outcome = self
            .db
            .sync_apply_entity(&books.update(&record.kind, &record.key, &target.clock, target.deleted), localized.as_ref())?;
        match outcome {
            SyncApplyOutcome::Applied => {}
            SyncApplyOutcome::MissingParent(reason) => {
                return Ok(Considered::Parked(format!("waiting for a related item: {reason}"), None));
            }
            SyncApplyOutcome::ChangedLocally => {
                return Ok(Considered::Parked("local changes not sent yet".into(), None));
            }
            SyncApplyOutcome::Refused(reason) => {
                return Ok(Considered::Parked(format!("this version of the app cannot store it: {reason}"), None));
            }
        }
        if target.deleted && matches!(record.kind.as_str(), "document" | "ask_conversation") {
            self.bury_orphans()?;
        }
        // 不再属于这个实体、也没有别的实体在用的旧文件。
        let keep: BTreeSet<&str> = files.iter().map(|f| f.path.as_str()).collect();
        let mut removed = 0;
        for old in known {
            if keep.contains(old.path.as_str())
                || local_only_file(&record.kind, &record.key, &old.path)
                || self.db.sync_file_shared(&old.path, &record.kind, &record.key)?
            {
                continue;
            }
            remove_file(&self.data_root, &old.path)?;
            removed += 1;
        }
        if target.deleted {
            // 实体自己的目录(渲染缓存等本机生成的东西)一起删。
            let dir = match record.kind.as_str() {
                "job" => Some(self.data_root.join("jobs").join(&record.key)),
                "document" => Some(self.data_root.join("documents").join(&record.key)),
                "upload" => Some(self.data_root.join("uploads").join(&record.key)),
                "calculation" => Some(self.data_root.join("agent-calculations").join(&record.key)),
                "operation" => Some(self.data_root.join("operations").join(&record.key)),
                _ => None,
            };
            if let Some(dir) = dir.filter(|d| d.is_dir()) {
                fs::remove_dir_all(&dir).with_context(|| format!("failed to remove {}", dir.display()))?;
            }
        }
        Ok(Considered::Applied { deleted: target.deleted, written, removed })
    }
}

impl SyncEngine {
    /// 从知道的位置里取出一份内容(没停用的包先试)。停用的包已经被它的设备删了就忘掉那个
    /// 位置、试下一个;都取不到为 false(还没下载到,或者暂时哪里都没有)。没停用的包不在
    /// 不算没了:网盘同步文件不分先后,段可能比包先到。
    fn fetch(&self, sha256: &str, target: &Path) -> Result<bool> {
        for location in self.db.sync_blob_locations(sha256)? {
            let at = BlobLocation {
                device: location.device.clone(),
                segment: location.segment,
                offset: location.offset,
                length: location.length,
            };
            if self.store.fetch_blob(&at, sha256, target)? {
                return Ok(true);
            }
            if location.retired && !self.store.pack_exists(&location.device, location.segment)? {
                self.db.sync_forget_pack(&location.device, location.segment)?;
            }
        }
        Ok(false)
    }
}

/// 记着的清单当成一份清单用(大小没记,用的地方按磁盘补)。
fn entries_of(files: &[SyncFileRef]) -> Vec<SyncFileEntry> {
    files.iter().map(|f| SyncFileEntry { path: f.path.clone(), sha256: f.sha256.clone(), size: 0 }).collect()
}

/// 删掉的内容记账里还留着的原文。
fn recorded_content(kind: &str, state: &SyncEntityState) -> Option<Version> {
    let rows: SyncRows = serde_json::from_str(&state.base_json).ok()?;
    Some(Version::new(kind, rows, entries_of(&state.files), &parse_clocks(&state.clocks_json), ""))
}

fn waiting_for(parent: Option<&SyncParent>) -> String {
    match parent {
        Some((kind, key)) => format!("waiting for its {kind} {key}"),
        None => "waiting for a related item".to_string(),
    }
}

fn file_refs(files: &[SyncFileEntry]) -> Vec<SyncFileRef> {
    files
        .iter()
        .map(|f| SyncFileRef { path: f.path.clone(), sha256: f.sha256.clone() })
        .collect()
}
