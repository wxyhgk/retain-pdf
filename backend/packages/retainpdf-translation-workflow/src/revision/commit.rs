//! 改译文怎么落盘。
//!
//! 几个文件没法一起换，所以先后固定，动手前先写一份意图记录：
//!
//! 1. 当前这一代的快照补齐（退回要用）；
//! 2. 意图记录：旧断点的哈希、新旧代号、要追加的修订；
//! 3. 页文件；
//! 4. 新一代的快照；
//! 5. 断点。从这里起算改成了；
//! 6. 修订日志；
//! 7. 删意图记录。
//!
//! 出错当场按原来的字节写回去。进程被杀，下次进来看断点：还是旧的就退回，已经是新的就把日志补上。
//! 这件事自己也可以被杀了再来。
use super::{conflict, Outcome};
use crate::checkpoint::{advance, project_progress, Phase, Store, SNAPSHOTS_DIR_NAME};
use retainpdf_json::{object, parse_bytes, to_string, Object, Style, Value};
use retainpdf_py::{dict, int, items, or_empty, read_json, str, Error, Py, Result};
use retainpdf_stage_base::io::{atomic_write_bytes, fsync_parent_dir};
use retainpdf_translation_core::hash::sha256;
use retainpdf_translation_core::payload::load_translation_manifest;
use retainpdf_translation_core::Pages;
use std::collections::BTreeMap;
use std::fs;
use std::io::ErrorKind;
use std::path::{Path, PathBuf};

const REVISIONS_FILE_NAME: &str = "revisions.v1.jsonl";
const INTENT_FILE_NAME: &str = ".translation-revision-intent.v1.json";
const INTENT_SCHEMA: &str = "translation_revision_intent_v1";

/// 已经译完、页文件和断点对得上的一本。
pub(super) struct Publication {
    checkpoint: Value,
    pub(super) generation: i64,
    paths: BTreeMap<i64, PathBuf>,
    pub(super) book: Pages,
}

pub(super) fn load_publication(store: &Store, expected_generation: Option<i64>) -> Outcome<Publication> {
    recover(store).map_err(|Error { message, .. }| {
        let message = format!("Could not recover the interrupted translation revision: {message}");
        conflict("publication_inconsistent", message)
    })?;
    let refuse = |message: &str| Err(conflict("translation_not_committed", message));
    let Some(checkpoint) = store.load()? else {
        return refuse("Translation checkpoint is missing; only committed translations can be revised");
    };
    if checkpoint["status"].as_str() != Some("complete") || checkpoint["phase"].as_str() != Some("committed") {
        return refuse("Translation is not committed yet; finish or resume translation before revising");
    }
    let (Some(generation), Some(pages)) = (checkpoint["generation"].as_i64(), checkpoint["pages"].as_array()) else {
        return refuse("Translation checkpoint has no durable identity");
    };
    if let Some(expected) = expected_generation.filter(|expected| *expected != generation) {
        let message = format!("Translation changed since generation {expected}; current is {generation}");
        let extra = [("current_generation", generation)].into_iter().collect();
        return Err(super::refused_with("conflict", "generation_mismatch", message, extra));
    }
    if let Err(inconsistent) = verify(store, pages) {
        // 页文件比断点新，又没有意图记录（2026-11 以前被杀留下的）。断点说了算，用快照换回去。
        if restore(store, &checkpoint).is_err() {
            return Err(inconsistent);
        }
        verify(store, pages)?;
    }
    let paths = load_translation_manifest(store.dir())?;
    let mut book = Pages::new();
    for (page, path) in &paths {
        book.insert(*page, items(&read_json(path)?)?.into_owned());
    }
    Ok(Publication { generation, checkpoint, paths, book })
}

fn verify(store: &Store, pages: &[Value]) -> Outcome<()> {
    let mut files = Vec::new();
    for page in pages {
        let path = store.dir().join(name_of(page)?);
        files.push((path.is_file(), path, page.text("page_hash")?));
    }
    // 先并着算好，下面逐页比。
    _ = store.hash_files(&files.iter().filter(|file| file.0).map(|file| file.1.clone()).collect::<Vec<_>>());
    for (is_present, path, expected) in files {
        let path = [path];
        if !is_present || !expected.is_empty() && store.hash_files(&path)?[0] != expected {
            let name = path[0].file_name().unwrap_or_default().to_string_lossy();
            let message = format!("Translation page does not match its committed checkpoint: {name}");
            return Err(conflict("publication_inconsistent", message));
        }
    }
    Ok(())
}

fn name_of(page: &Value) -> Result<String> {
    let path = page.text("path")?;
    Ok(Path::new(&*path).file_name().map(|name| name.to_string_lossy().into_owned()).unwrap_or_default())
}

/// 页文件换回断点那一代；旧断点没写快照在哪，按约定补上。
fn restore(store: &Store, checkpoint: &Value) -> Result<()> {
    let mut checkpoint = checkpoint.clone();
    let generation = int(or_empty(checkpoint.field("generation")?)).unwrap_or_default();
    for page in checkpoint.get_mut("pages").and_then(Value::as_array_mut).into_iter().flatten() {
        if page.as_object().is_some() && page.text("snapshot_path")?.is_empty() {
            let path = format!("{SNAPSHOTS_DIR_NAME}/generation-{}/{}", str(&generation), name_of(page)?);
            page.set("snapshot_path", path)?;
        }
    }
    store.restore_committed_pages(&checkpoint)
}

impl Publication {
    /// 写回改过的页。`records` 是要追加的修订，代号、页哈希在这里补上；返回新代号和第一条。
    pub(super) fn commit(
        mut self,
        store: &Store,
        revised: Pages,
        mut records: Vec<Value>,
        is_stopped: &dyn Fn() -> bool,
    ) -> Outcome<(i64, Value)> {
        let dir = store.dir();
        let generation = self.generation + 1;
        let (mut pages, mut old_hashes, mut hashes) = (Vec::new(), Object::new(), Object::new());
        for (page, items) in revised {
            let path = self.paths[&page].clone();
            let name = path.file_name().unwrap_or_default().to_string_lossy().into_owned();
            let old = read(&path)?;
            let items = Value::Array(items);
            let new = to_string(&items, &Style::utf8(Some(2))).into_bytes();
            old_hashes.insert(name.as_str(), sha256(&old));
            hashes.insert(name, sha256(&new));
            let Value::Array(items) = items else { unreachable!() };
            self.book.insert(page, items);
            pages.push((path, old, new));
        }
        for record in &mut records {
            record.set("previous_generation", self.generation)?;
            record.set("generation", generation)?;
            record.set("page_hashes", hashes.clone())?;
        }
        let undo = Undo {
            pages: pages.iter().map(|(path, old, _)| (path.clone(), old.clone())).collect(),
            checkpoint: read(&store.path())?,
            revisions: read_revisions(dir)?,
            new_snapshots: Some(store.snapshot_dir(generation)).filter(|dir| !dir.exists()),
        };

        let current = self.checkpoint["pages"].as_array().unwrap_or_default();
        store.snapshot_pages(self.generation, &mut current.to_vec())?;
        let intent = object! {
            "schema" => INTENT_SCHEMA,
            "revision_id" => records[0]["revision_id"].clone(),
            "previous_generation" => self.generation,
            "new_generation" => generation,
            "previous_checkpoint_sha256" => sha256(&undo.checkpoint),
            "old_page_hashes" => old_hashes,
            "page_hashes" => hashes,
            // 2026-11 以前只有一条，读的人只认 record。
            "record" => records[0].clone(),
            "records" => records.clone(),
        };
        atomic_write_bytes(&dir.join(INTENT_FILE_NAME), to_string(&intent, &Style::utf8(None)).as_bytes(), true)?;

        let go_on = || if is_stopped() { Err(Error::runtime("translation revision was stopped")) } else { Ok(()) };
        let written = (|| {
            for (path, _, new) in &pages {
                go_on()?;
                atomic_write_bytes(path, new, true)?;
            }
            go_on()?;
            self.advance(store, generation)?;
            go_on()?;
            append(dir, &undo.revisions, &records)?;
            go_on()
        })();
        if let Err(error) = written {
            undo.run(store)?;
            return Err(error.into());
        }
        // 已经改成了；意图记录删不掉，下次进来会发现日志里有这一条，再删。
        _ = remove_intent(dir);
        // 旧的快照不删：后端把新页登记进数据库以前，还照旧的页哈希去读它们，登记完由后端删。
        Ok((generation, records.swap_remove(0)))
    }

    fn advance(&mut self, store: &Store, generation: i64) -> Result<()> {
        let (mut pages, progress) = project_progress(store, &mut self.book, &self.paths)?;
        store.snapshot_pages(generation, &mut pages)?;
        let checkpoint = &mut self.checkpoint;
        advance(checkpoint, Phase::Committed, pages, progress.clone())?;
        checkpoint.set("status", "complete")?;
        checkpoint.set("generation", generation)?;
        checkpoint.set("committed_pages", Vec::<Value>::new())?;
        let mut event: Value = dict(or_empty(checkpoint.field("committed_pages_event")?))?.into();
        event.set("schema", "pipeline_checkpoint_v1")?;
        event.set("schema_version", 1)?;
        event.set("stage", "translate")?;
        event.set("phase", "committed")?;
        event.set("status", "complete")?;
        event.set("producer_generation", generation)?;
        event.set("committed_pages", Vec::<Value>::new())?;
        event.set("progress", progress)?;
        checkpoint.set("committed_pages_event", event)?;
        store.save(checkpoint)
    }
}

/// 动手以前的样子。
struct Undo {
    pages: Vec<(PathBuf, Vec<u8>)>,
    checkpoint: Vec<u8>,
    revisions: Vec<u8>,
    new_snapshots: Option<PathBuf>,
}

impl Undo {
    /// 意图记录最后才删：退到一半被杀，下次还能接着退。
    fn run(&self, store: &Store) -> Result<()> {
        for (path, old) in &self.pages {
            atomic_write_bytes(path, old, true)?;
        }
        atomic_write_bytes(&store.path(), &self.checkpoint, true)?;
        let revisions = store.dir().join(REVISIONS_FILE_NAME);
        if !self.revisions.is_empty() {
            atomic_write_bytes(&revisions, &self.revisions, true)?;
        } else if revisions.exists() {
            fs::remove_file(&revisions).map_err(|error| Error::os(&error, &revisions))?;
        }
        if let Some(dir) = &self.new_snapshots {
            remove_dir(dir)?;
        }
        remove_intent(store.dir())
    }
}

/// 上一次没改完的收拾好；没有就什么都不做。
fn recover(store: &Store) -> Result<()> {
    let dir = store.dir();
    let raw = match fs::read(dir.join(INTENT_FILE_NAME)) {
        Ok(raw) => raw,
        Err(error) if error.kind() == ErrorKind::NotFound => return Ok(()),
        Err(error) => return Err(Error::os(&error, &dir.join(INTENT_FILE_NAME))),
    };
    let intent = parse_bytes(&raw).ok().and_then(|intent| Intent::parse(&intent));
    let checkpoint = fs::read(store.path()).ok().and_then(|raw| Some((parse_bytes(&raw).ok()?, raw)));
    let (Some(intent), Some((checkpoint, raw))) = (intent, checkpoint) else { return remove_intent(dir) };

    let mut hashes = BTreeMap::new();
    for page in checkpoint["pages"].as_array().unwrap_or_default().iter().filter(|page| page.as_object().is_some()) {
        hashes.insert(name_of(page)?, page.field("page_hash")?);
    }
    let is_committed = checkpoint["generation"].as_i64() == Some(intent.generation)
        && intent.page_hashes.iter().all(|(name, hash)| hashes.get(name).copied().unwrap_or(&Value::Null) == hash);
    if is_committed {
        // 断点已经是新的，只差日志。
        restore(store, &checkpoint)?;
        let revisions = read_revisions(dir)?;
        let text = String::from_utf8_lossy(&revisions).into_owned();
        let logged: Vec<Value> = text.lines().filter_map(|line| retainpdf_json::parse(line).ok()).collect();
        let is_logged = |record: &Value| logged.iter().any(|line| line["revision_id"] == record["revision_id"]);
        let missing: Vec<_> = intent.records.into_iter().filter(|record| !is_logged(record)).collect();
        if !missing.is_empty() {
            append(dir, &revisions, &missing)?;
        }
    } else if sha256(&raw) == intent.previous_checkpoint {
        restore(store, &checkpoint)?;
        remove_dir(&store.snapshot_dir(intent.generation))?;
    }
    // 都不是：后来重翻过，这份意图作废。
    remove_stale_temporaries(dir);
    remove_intent(dir)
}

struct Intent {
    records: Vec<Value>,
    previous_checkpoint: String,
    generation: i64,
    /// 各条修订改到的页：文件名 → 新哈希。
    page_hashes: Object,
}

impl Intent {
    fn parse(intent: &Value) -> Option<Self> {
        let records = match intent["records"].as_array() {
            Some(records) if !records.is_empty() => records.to_vec(),
            _ => vec![intent.get("record")?.clone()],
        };
        let mut page_hashes = Object::new();
        for record in &records {
            for (name, hash) in record["page_hashes"].as_object()?.iter() {
                page_hashes.insert(name, hash.clone());
            }
        }
        let previous_checkpoint = intent["previous_checkpoint_sha256"].as_str()?.to_owned();
        let generation = intent["new_generation"].as_i64()?;
        (intent["schema"].as_str() == Some(INTENT_SCHEMA)).then_some(Self { records, previous_checkpoint, generation, page_hashes })
    }
}

fn read(path: &Path) -> Result<Vec<u8>> {
    fs::read(path).map_err(|error| Error::os(&error, path))
}

fn read_revisions(dir: &Path) -> Result<Vec<u8>> {
    let path = dir.join(REVISIONS_FILE_NAME);
    if path.exists() { read(&path) } else { Ok(Vec::new()) }
}

fn append(dir: &Path, original: &[u8], records: &[Value]) -> Result<()> {
    let mut data = original.to_vec();
    if !data.is_empty() && !data.ends_with(b"\n") {
        data.push(b'\n');
    }
    for record in records {
        data.extend(to_string(record, &Style::utf8(None)).as_bytes());
        data.push(b'\n');
    }
    atomic_write_bytes(&dir.join(REVISIONS_FILE_NAME), &data, true)
}

fn remove_intent(dir: &Path) -> Result<()> {
    let path = dir.join(INTENT_FILE_NAME);
    match fs::remove_file(&path) {
        Ok(()) => fsync_parent_dir(&path),
        Err(error) if error.kind() == ErrorKind::NotFound => {}
        Err(error) => return Err(Error::os(&error, &path)),
    }
    Ok(())
}

fn remove_dir(dir: &Path) -> Result<()> {
    if dir.symlink_metadata().is_ok_and(|data| data.is_dir()) {
        fs::remove_dir_all(dir).map_err(|error| Error::os(&error, dir))?;
    }
    Ok(())
}

/// 被杀时留下的 `.<名字>.<随机>.tmp`；目录归自己独占，没有别人在写。
fn remove_stale_temporaries(dir: &Path) {
    for entry in fs::read_dir(dir).into_iter().flatten().flatten() {
        let name = entry.file_name();
        let name = name.to_string_lossy();
        if name.starts_with('.') && name.ends_with(".tmp") && entry.file_type().is_ok_and(|kind| kind.is_file()) {
            _ = fs::remove_file(entry.path());
        }
    }
}
