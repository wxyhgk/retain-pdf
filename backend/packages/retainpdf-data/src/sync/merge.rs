//! 两份内容怎么并成一份,以及一个字段第一次有时钟时该是多少。只算,不碰库和磁盘。
//!
//! 一个实体的内容是一组字段,每个字段带时钟,合并就是逐个字段留时钟新的;各设备不论按什么顺序合并,结果一样。
//! 字段:根表每一列;一对一的子表(`merges_by_column`)也每一列;其余子表整张一个;文件清单一个。
//!
//! # 笔记正文
//!
//! 正文是用户一个字一个字写的,两台设备同时改了,不能按时钟丢一份。每份正文带着「它已经包含了哪些设备改过的正文」
//! (`item_notes.body@<设备号>` = 那台设备最后一次改正文的时钟)。两份谁也没包含谁才是同时改的:时钟新的留在原处,另一份
//! 另存成一条笔记([`conflict_copy`],编号由原编号和内容算出来,各设备算出同一条)。删除(进回收站)也记下删的时候看到的是
//! 哪一份正文(`library_items.deleted_at^body`):别的设备在那之后、或没看到这次删除时改了正文,笔记留着。
//! 这两种键只在字段时钟里,旧版本不认识就忽略。

use std::collections::{BTreeMap, BTreeSet};

use serde_json::{Map, Value};
use sha2::{Digest, Sha256};

use super::folder::hex;
use super::SyncFileEntry;
use crate::db::sync::{entity_spec, merges_by_column, SyncRows};

/// 文件清单的字段名(字段时钟里)。
pub(super) const FILES_FIELD: &str = "$files";
const BODY: &str = "item_notes.body";
const TRASHED: &str = "library_items.deleted_at";
/// 删的时候看到的是哪一份正文。
const TRASHED_SAW_BODY: &str = "library_items.deleted_at^body";
/// 写在冲突副本正文最前面:界面不改也看得出是什么。
pub(super) const CONFLICT_COPY_NOTICE: &str =
    "（同步冲突副本：这条笔记在两台设备上同时改过，这是没有留在原处的那一份）\n\n";

pub(super) type Clocks = BTreeMap<String, String>;

/// 一个实体的一份内容。
#[derive(Debug, Clone, PartialEq)]
pub(super) struct Version {
    pub rows: SyncRows,
    pub files: Vec<SyncFileEntry>,
    /// 每个字段都有;另有几个附加的键(见模块说明)和按列合并的子表整张的时钟(给旧版本看的)。
    pub clocks: Clocks,
    pub clock: String,
}

/// 实体的字段:(字段名, 值)。
pub(super) fn fields(kind: &str, rows: &SyncRows, files: &[SyncFileEntry]) -> BTreeMap<String, Value> {
    let mut out = BTreeMap::new();
    let Some(spec) = entity_spec(kind) else {
        return out;
    };
    for (index, (table, _)) in spec.iter().enumerate() {
        let list = rows.get(*table).map(Vec::as_slice).unwrap_or(&[]);
        if index == 0 || (merges_by_column(table) && list.len() == 1) {
            for (column, value) in list.first().into_iter().flatten() {
                out.insert(format!("{table}.{column}"), value.clone());
            }
        } else {
            out.insert((*table).to_string(), serde_json::to_value(list).unwrap_or(Value::Array(Vec::new())));
        }
    }
    out.insert(FILES_FIELD.to_string(), serde_json::to_value(files).unwrap_or(Value::Null));
    out
}

/// 一个字段的时钟;旧版本只给一对一的子表整张一个时钟。
pub(super) fn clock_of<'a>(clocks: &'a Clocks, field: &str) -> Option<&'a String> {
    clocks.get(field).or_else(|| {
        let (table, _) = field.split_once('.')?;
        merges_by_column(table).then(|| clocks.get(table)).flatten()
    })
}

fn is_extra(key: &str) -> bool {
    key.contains(['@', '^'])
}

impl Version {
    /// `clocks` 里没有的字段按 `clock` 算。
    pub fn new(kind: &str, rows: SyncRows, files: Vec<SyncFileEntry>, clocks: &Clocks, clock: &str) -> Self {
        let mut complete: Clocks = clocks.iter().filter(|(key, _)| is_extra(key)).map(|(k, v)| (k.clone(), v.clone())).collect();
        for field in fields(kind, &rows, &files).into_keys() {
            let at = clock_of(clocks, &field).cloned().unwrap_or_else(|| clock.to_string());
            complete.insert(field, at);
        }
        let mut version = Self { rows, files, clocks: complete, clock: clock.to_string() };
        version.settle_clocks();
        version
    }

    /// 补上旧版本要的整张子表的时钟,`clock` 不小于任何一个字段的。
    fn settle_clocks(&mut self) {
        let mut tables: Clocks = BTreeMap::new();
        for (field, clock) in self.clocks.iter().filter(|(key, _)| !is_extra(key)) {
            if let Some((table, _)) = field.split_once('.').filter(|(table, _)| merges_by_column(table)) {
                let latest = tables.entry(table.to_string()).or_default();
                if clock > latest {
                    *latest = clock.clone();
                }
            }
        }
        self.clocks.extend(tables);
        if let Some(latest) = self.clocks.values().max().filter(|latest| **latest > self.clock) {
            self.clock = latest.clone();
        }
    }

    fn value(&self, table: &str, column: &str) -> Option<&Value> {
        self.rows.get(table)?.first()?.get(column)
    }

    fn body(&self) -> Option<(&str, &str)> {
        Some((self.value("item_notes", "body")?.as_str()?, self.clocks.get(BODY)?.as_str()))
    }

    fn trashed(&self) -> bool {
        self.value("library_items", "deleted_at").is_some_and(|value| !value.is_null())
    }

    /// 这份正文是不是在看过 `clock` 那次改动之后写的。
    fn has_seen_body(&self, clock: &str) -> bool {
        self.clocks.get(&seen_body_key(clock)).is_some_and(|seen| seen.as_str() >= clock)
    }

    /// 本机改过以后:正文、删除带上附加的键。`changed`:这次哪些字段换了时钟。
    pub fn note_edited(&mut self, changed: &BTreeSet<String>) {
        if changed.contains(BODY) {
            if let Some(clock) = self.clocks.get(BODY).cloned() {
                self.clocks.insert(seen_body_key(&clock), clock);
            }
        }
        if changed.contains(TRASHED) {
            match self.clocks.get(BODY).cloned().filter(|_| self.trashed()) {
                Some(body) => self.clocks.insert(TRASHED_SAW_BODY.into(), body),
                None => self.clocks.remove(TRASHED_SAW_BODY),
            };
        }
        self.settle_clocks();
    }

    /// 从没发出去过的内容:和对方一样的字段不必争先后,用对方的时钟(否则一样的内容也要再发一遍)。
    pub fn agree_where_equal(&mut self, kind: &str, other: &Version) {
        let theirs = fields(kind, &other.rows, &other.files);
        for (field, value) in fields(kind, &self.rows, &self.files) {
            let equal = match (field == FILES_FIELD, theirs.get(&field)) {
                (true, _) => same_files(&self.files, &other.files),
                (false, found) => found == Some(&value),
            };
            if let Some(clock) = other.clocks.get(&field).filter(|_| equal) {
                self.clocks.insert(field.clone(), clock.clone());
                if field == BODY {
                    self.clocks.retain(|key, _| !key.starts_with("item_notes.body@"));
                    self.clocks.extend(seen_bodies(&other.clocks));
                }
            }
        }
        self.clock = String::new();
        self.settle_clocks();
    }
}

fn device_of(clock: &str) -> &str {
    clock.splitn(3, '-').nth(2).unwrap_or("")
}

fn seen_body_key(clock: &str) -> String {
    format!("{BODY}@{}", device_of(clock))
}

fn seen_bodies(clocks: &Clocks) -> Clocks {
    clocks.iter().filter(|(key, _)| key.starts_with("item_notes.body@")).map(|(k, v)| (k.clone(), v.clone())).collect()
}

/// 清单里的文件一样(大小不看:合并时本机清单不带大小)。
pub(super) fn same_files(a: &[SyncFileEntry], b: &[SyncFileEntry]) -> bool {
    let of = |list: &[SyncFileEntry]| -> BTreeSet<(String, String)> {
        list.iter().map(|f| (f.path.clone(), f.sha256.clone())).collect()
    };
    of(a) == of(b)
}

/// 合并的结果。
pub(super) struct Joined {
    pub version: Version,
    /// 有字段用了对方的(哪怕值一样,时钟新了)。
    pub changed: bool,
    /// 有字段本机的更新、值也不一样。
    pub ahead: bool,
    /// 两边同时改过正文:没留在原处的那一份。
    pub conflict: Option<Version>,
}

/// 删掉的内容也留着原文、照样合并的种类。三台设备时,一台删、一台改、另一台早先改过别的字段:各台收到的先后不同,
/// 只有删掉的也接着合并,改的那台让它复活时各台才是同样的内容。以前的种类照旧(删了只记时钟)。
pub(super) fn keeps_deleted_content(kind: &str) -> bool {
    matches!(kind, "book_note" | "book_highlight" | "ask_conversation" | "ask_message" | "ask_memory")
}

/// 把 `theirs` 并进 `ours`。
pub(super) fn join(kind: &str, ours: &Version, theirs: &Version) -> Joined {
    let mut out = Joined { version: ours.clone(), changed: false, ahead: false, conflict: None };
    let Some(spec) = entity_spec(kind) else {
        return out;
    };
    let conflict = concurrent_body(kind, ours, theirs);
    let version = &mut out.version;
    // 一对一的子表:两边都正好一行、是同一行才按列合;否则整张用时钟新的那边。
    let mut whole: BTreeSet<&str> = BTreeSet::new();
    for (table, _) in spec.iter().skip(1).filter(|(table, _)| merges_by_column(table)) {
        let list = |v: &Version| v.rows.get(*table).cloned().unwrap_or_default();
        let (a, b) = (list(ours), list(theirs));
        let same_row = a.len() == 1
            && b.len() == 1
            && ["file_id", "item_id"].iter().all(|id| a[0].get(*id).unwrap_or(&Value::Null) == b[0].get(*id).unwrap_or(&Value::Null));
        // 笔记、高亮的 `file_id` 是哪本书,不变;这里只防一个条目下以后有几个文件。
        if same_row {
            continue;
        }
        whole.insert(table);
        let (ca, cb) = (ours.clocks.get(*table), theirs.clocks.get(*table));
        if cb > ca {
            version.rows.insert((*table).to_string(), b);
            version.clocks.retain(|key, _| key != table && key.split_once('.').map_or(true, |(t, _)| t != *table));
            for (key, clock) in &theirs.clocks {
                if key == table || key.split_once('.').is_some_and(|(t, _)| t == *table) && !is_extra(key) {
                    version.clocks.insert(key.clone(), clock.clone());
                }
            }
            out.changed = true;
        } else if a != b {
            out.ahead = true;
        }
    }

    let mine = fields(kind, &ours.rows, &ours.files);
    for (field, value) in fields(kind, &theirs.rows, &theirs.files) {
        let table = field.split_once('.').map_or(field.as_str(), |(table, _)| table);
        if whole.contains(table) {
            continue;
        }
        let their_clock = theirs.clocks.get(&field).unwrap_or(&theirs.clock).clone();
        let take = match (ours.clocks.get(&field), mine.get(&field)) {
            (Some(clock), Some(own)) if *clock == their_clock => {
                // 同一个时钟只会是同一份内容;各设备各自算出来的(冲突副本)有出入时,按内容定,各设备一样。
                keeps_deleted_content(kind) && own != &value && value.to_string() > own.to_string()
            }
            (Some(clock), Some(own)) => {
                let newer = their_clock > *clock;
                let same = if field == FILES_FIELD { same_files(&ours.files, &theirs.files) } else { own == &value };
                out.ahead |= !newer && !same;
                newer
            }
            _ => true,
        };
        if !take {
            continue;
        }
        out.changed = true;
        if field == TRASHED {
            match theirs.clocks.get(TRASHED_SAW_BODY) {
                Some(saw) => version.clocks.insert(TRASHED_SAW_BODY.into(), saw.clone()),
                None => version.clocks.remove(TRASHED_SAW_BODY),
            };
        }
        version.clocks.insert(field.clone(), their_clock);
        if field == FILES_FIELD {
            version.files = theirs.files.clone();
        } else if let Some((table, column)) = field.split_once('.') {
            if let Some(row) = version.rows.get_mut(table).and_then(|rows| rows.first_mut()) {
                row.insert(column.to_string(), value);
            }
        } else {
            version.rows.insert(field.clone(), theirs.rows.get(field.as_str()).cloned().unwrap_or_default());
        }
    }
    for (key, clock) in seen_bodies(&theirs.clocks) {
        if version.clocks.get(&key).map_or(true, |own| *own < clock) {
            version.clocks.insert(key, clock);
            out.changed = true;
        }
    }
    // 整条的时钟决定它压不压得过一次删除:字段都一样、只有它更新(刚加入的设备把自己原来就有的重新发一遍),也要记下。
    if theirs.clock > version.clock {
        version.clock = theirs.clock.clone();
        out.changed = true;
    }
    version.settle_clocks();
    keep_edited_note(kind, version);
    out.conflict = conflict;
    out
}

/// 删的时候没看到现在这份正文:笔记留着。
fn keep_edited_note(kind: &str, version: &mut Version) {
    if kind != "book_note" || !version.trashed() {
        return;
    }
    let saw = version.clocks.get(TRASHED_SAW_BODY).or_else(|| version.clocks.get(TRASHED)).cloned().unwrap_or_default();
    if version.clocks.get(BODY).is_some_and(|body| *body > saw) {
        if let Some(row) = version.rows.get_mut("library_items").and_then(|rows| rows.first_mut()) {
            row.insert("deleted_at".into(), Value::Null);
        }
    }
}

/// 两边同时改了正文(谁也没看过谁的):时钟旧的那份。它自己已经删了的、恢复备份得到的旧正文不算。
fn concurrent_body(kind: &str, ours: &Version, theirs: &Version) -> Option<Version> {
    if kind != "book_note" {
        return None;
    }
    let ((a, a_clock), (b, b_clock)) = (ours.body()?, theirs.body()?);
    if a == b || theirs.has_seen_body(a_clock) || ours.has_seen_body(b_clock) {
        return None;
    }
    let loser = if a_clock < b_clock { ours } else { theirs };
    let (_, clock) = loser.body()?;
    (!loser.trashed() && clock > BASELINE_CEILING).then(|| loser.clone())
}

/// 把没留在原处的那份正文做成另一条笔记:(编号, 内容)。只由原编号和正文决定,每个字段的时钟都是那次改动的时钟,
/// 所以几台设备各自算出来的是同一条,后来删了、改了的也不会被重新算出来的盖掉。
pub(super) fn conflict_copy(original: &str, loser: &Version) -> Option<(String, Version)> {
    let (body, clock) = loser.body()?;
    let mut hasher = Sha256::new();
    hasher.update(original.as_bytes());
    hasher.update([0]);
    hasher.update(body.as_bytes());
    let key = format!("{original}-c{}", &hex(&hasher.finalize())[..16]);
    let body = if body.starts_with(CONFLICT_COPY_NOTICE) { body.to_string() } else { format!("{CONFLICT_COPY_NOTICE}{body}") };
    let mut rows = loser.rows.clone();
    for (table, column, value) in [
        ("library_items", "item_id", Value::from(key.clone())),
        ("library_items", "deleted_at", Value::Null),
        ("item_notes", "item_id", Value::from(key.clone())),
        ("item_notes", "body", Value::from(body)),
    ] {
        rows.get_mut(table)?.first_mut()?.insert(column.into(), value);
    }
    let clocks = Clocks::from([(seen_body_key(clock), clock.to_string())]);
    Some((key, Version::new("book_note", rows, Vec::new(), &clocks, clock)))
}

// ---------------------------------------------------------------- 第一次有时钟

/// 比任何真的改动都早的时钟:恢复备份得到的内容、出厂默认值。
fn baseline(rank: u8, device: &str) -> String {
    format!("{:013}-{:06}-{device}", rank, 0)
}

/// 所有 [`baseline`] 都小于它。
const BASELINE_CEILING: &str = "0000000000002";

/// 本机一样从没记过账的东西,每个字段的时钟从哪来。
pub(super) enum Origin<'a> {
    /// 刚在本机新建的:用这次改动的时钟。
    New(&'a str),
    /// 加入同步之前就有的:用内容里记着的改动时间(没有就 `fallback_ms`),不晚于 `now_ms`。
    Found { device: &'a str, fallback_ms: u64, now_ms: u64 },
    /// 从备份恢复出来的:什么都比它新。
    Restored { device: &'a str },
}

/// 第一次给一份内容配时钟。等于默认值的字段(没读过、自动取的书名、空的)不管什么时候写的都不算改动,压不过别处改过的值。
/// `files_complete`:库里指着的文件都在磁盘上;不全的清单也压不过别处的。
pub(super) fn first_version(
    kind: &str,
    rows: SyncRows,
    files: Vec<SyncFileEntry>,
    files_complete: bool,
    origin: &Origin<'_>,
) -> Version {
    let device = match origin {
        Origin::New(clock) => device_of(clock).to_string(),
        Origin::Found { device, .. } | Origin::Restored { device } => device.to_string(),
    };
    let mut clocks = Clocks::new();
    for (field, value) in fields(kind, &rows, &files) {
        let untouched = is_default(kind, &field, &value, &rows) || (field == FILES_FIELD && !files_complete);
        let clock = match origin {
            Origin::Restored { .. } => baseline(0, &device),
            _ if untouched => baseline(1, &device),
            Origin::New(clock) => clock.to_string(),
            Origin::Found { fallback_ms, now_ms, .. } => {
                let ms = changed_ms(kind, &field, &rows).unwrap_or(*fallback_ms).min(*now_ms);
                format!("{:013}-{:06}-{device}", ms.max(2), 0)
            }
        };
        clocks.insert(field, clock);
    }
    let latest = clocks.values().max().cloned().unwrap_or_default();
    let latest = match origin {
        Origin::New(clock) => clock.to_string(),
        _ => latest,
    };
    let mut version = Version::new(kind, rows, files, &clocks, &latest);
    version.note_edited(&BTreeSet::from([BODY.to_string(), TRASHED.to_string()]));
    version
}

/// 升级以后表里多出来、这样东西的记账里还没有的列,值还是默认的:不是谁改的,时钟配成最早的。
/// 不这样的话它会跟着整张表的时钟,或者当成本机刚改的,盖掉别的设备在这一列上真的改动。
pub(super) fn untouched_new_columns(kind: &str, rows: &SyncRows, recorded: &SyncRows, device: &str) -> Clocks {
    let known = |table: &str, column: &str| {
        recorded.get(table).and_then(|list| list.first()).map_or(true, |row| row.contains_key(column))
    };
    fields(kind, rows, &[])
        .into_iter()
        .filter(|(field, value)| {
            field.split_once('.').is_some_and(|(table, column)| !known(table, column)) && is_default(kind, field, value, rows)
        })
        .map(|(field, _)| (field, baseline(1, device)))
        .collect()
}

fn is_default(kind: &str, field: &str, value: &Value, rows: &SyncRows) -> bool {
    let empty = match value {
        Value::Null => true,
        Value::String(text) => text.is_empty(),
        Value::Array(list) => list.is_empty(),
        _ => false,
    };
    if empty {
        return true;
    }
    match (kind, field) {
        ("document", "item_files.reading_status") => value == "unread",
        ("book_note", "item_notes.important") | ("book_highlight", "item_annotations.important") => value.as_i64() == Some(0),
        // 书目整张一个字段:书名是自动取的、别的都没填过。
        ("document", "item_references") => {
            let Some(row) = rows.get("item_references").and_then(|list| list.first()) else { return true };
            row.iter().all(|(column, value)| match column.as_str() {
                "item_id" | "title" | "title_source" | "title_suggestion_id" => true,
                "title_locked" => value.as_i64() == Some(0),
                "csl_type" => value == "document",
                "extra_csl_json" => value == "{}",
                _ => value.is_null() || value == "",
            })
        }
        // 书名建议都是程序生成的。
        ("document", "item_title_suggestions") => true,
        _ => false,
    }
}

/// 内容里记着的、这个字段最后一次改的时间。
fn changed_ms(kind: &str, field: &str, rows: &SyncRows) -> Option<u64> {
    let table = field.split_once('.').map_or(field, |(table, _)| table);
    let latest = |table: &str, columns: &[&str]| -> Option<u64> {
        rows.get(table)?.iter().filter_map(|row| row_ms(row, columns)).max()
    };
    let root = entity_spec(kind)?.first()?.0;
    let any = &["updated_at", "deleted_at", "superseded_at", "uploaded_at", "added_at", "created_at"];
    match (kind, field) {
        // 加进来以后不会变的几列,不跟着「上次打开」一起变新。
        (
            "document",
            "item_files.file_id" | "item_files.item_id" | "item_files.source_filename" | "item_files.page_count"
            | "item_files.bytes" | "item_files.added_at",
        ) => latest("item_files", &["added_at"]),
        ("document", FILES_FIELD) => latest("item_files", &["added_at"]),
        ("ask_message", _) if field != "ask_conversation_messages.superseded_at" => latest(root, &["created_at"]),
        _ => latest(table, any).or_else(|| latest(root, any)),
    }
}

/// 几列里最晚的那个时间。
fn row_ms(row: &Map<String, Value>, columns: &[&str]) -> Option<u64> {
    columns
        .iter()
        .filter_map(|column| row.get(*column)?.as_str())
        .filter_map(|text| chrono::DateTime::parse_from_rfc3339(text).ok())
        .map(|time| time.timestamp_millis().max(0) as u64)
        .max()
}
