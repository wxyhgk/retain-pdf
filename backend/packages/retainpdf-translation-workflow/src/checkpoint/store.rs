//! 断点文件和每一代的页快照。
//!
//! 页文件先写、断点后写。两步之间崩溃，页文件里就有断点不认的内容；所以每记一次断点都给页文件留一份硬链接，
//! 续跑先把页文件退回断点那一代。
use retainpdf_json::Value;
use retainpdf_py::{items, items_or_empty, path_text, read_json, Error, Py, Result};
use retainpdf_stage_base::io::{fsync_parent_dir, replace_file, save_json_atomic, Layout};
use retainpdf_translation_core::hash::sha256;
use std::collections::HashMap;
use std::ffi::OsStr;
use std::fs::{self, File, TryLockError};
use std::path::{Component, Path, PathBuf};
use std::sync::{Mutex, PoisonError};
use std::time::{Duration, SystemTime};

pub const TRANSLATION_CHECKPOINT_FILE_NAME: &str = "translation-checkpoint.v1.json";
const LOCK_FILE_NAME: &str = ".translation-checkpoint.lock";
pub(crate) const SNAPSHOTS_DIR_NAME: &str = ".translation-checkpoints";

/// 一个译文目录的断点。拿着它就独占这个目录，丢掉就放开；两个进程不会同时写一份断点。
pub struct Store {
    dir: PathBuf,
    _lock: File,
    hashes: Mutex<HashMap<PathBuf, (Stamp, String)>>,
}

/// 文件没换过的凭据：编号（Windows 上没有，是 0）、长度、改动时间。
type Stamp = (u64, u64, SystemTime);

impl Store {
    pub fn acquire(translations_dir: &Path) -> Result<Self> {
        fs::create_dir_all(translations_dir).map_err(|error| Error::os(&error, translations_dir))?;
        let path = translations_dir.join(LOCK_FILE_NAME);
        let lock = File::options().read(true).append(true).create(true).open(&path).map_err(|error| Error::os(&error, &path))?;
        match lock.try_lock() {
            Ok(()) => {}
            Err(TryLockError::Error(error)) => return Err(error.into()),
            Err(TryLockError::WouldBlock) => {
                let dir = path_text(translations_dir);
                return Err(Error::runtime(format!("Translation checkpoint is already owned by another worker: {dir}")));
            }
        }
        Ok(Self { dir: translations_dir.into(), _lock: lock, hashes: Mutex::default() })
    }

    pub fn dir(&self) -> &Path {
        &self.dir
    }

    pub fn path(&self) -> PathBuf {
        self.dir.join(TRANSLATION_CHECKPOINT_FILE_NAME)
    }

    /// 任务编号：译文目录的上一级目录名。
    pub fn attempt_id(&self) -> String {
        let name = |path: &Path| path.file_name().map(|name| name.to_string_lossy().into_owned());
        self.dir.parent().and_then(name).or_else(|| name(&self.dir)).unwrap_or_default()
    }

    /// 上一次的断点，还没有是 `None`。
    pub fn load(&self) -> Result<Option<Value>> {
        let path = self.path();
        if !path.is_file() {
            return Ok(None);
        }
        let shown = path_text(&path);
        let payload =
            read_json(&path).map_err(|_| Error::runtime(format!("Invalid translation checkpoint: {shown}")))?;
        if payload.as_object().is_none() {
            return Err(Error::runtime(format!("Invalid translation checkpoint object: {shown}")));
        }
        if payload["schema"].as_str() != Some("translation_checkpoint_v1") {
            return Err(Error::runtime(format!("Unsupported translation checkpoint schema: {shown}")));
        }
        if !retainpdf_py::eq(&payload["schema_version"], &1.into()) {
            return Err(Error::runtime(format!("Unsupported translation checkpoint version: {shown}")));
        }
        Ok(Some(payload))
    }

    pub fn save(&self, payload: &Value) -> Result<()> {
        save_json_atomic(&self.path(), payload, Layout::Indent(2), true)
    }

    // ── 页文件的哈希 ────────────────────────────────────────────────────────

    /// 几个文件的 SHA-256。
    ///
    /// 上千页的书记几千次断点，每次只有几页变了，所以没换过的文件用上次算好的。刚写完两秒内的不记：
    /// 有的文件系统改动时间只精确到秒，紧接着再写一次看不出来（git 的索引也这么做）。
    pub(crate) fn hash_files(&self, paths: &[PathBuf]) -> Result<Vec<String>> {
        let threads = std::thread::available_parallelism().map_or(1, usize::from).min(8);
        if paths.len() < 32 || threads < 2 {
            return paths.iter().map(|path| self.hash(path)).collect();
        }
        std::thread::scope(|scope| {
            let parts: Vec<_> = paths
                .chunks(paths.len().div_ceil(threads))
                .map(|part| scope.spawn(|| part.iter().map(|path| self.hash(path)).collect::<Result<Vec<_>>>()))
                .collect();
            let mut hashes = Vec::with_capacity(paths.len());
            for part in parts {
                hashes.extend(part.join().map_err(|_| Error::runtime("hashing translation pages failed"))??);
            }
            Ok(hashes)
        })
    }

    fn hash(&self, path: &Path) -> Result<String> {
        let stamp = stamp(path).map_err(|error| Error::os(&error, path))?;
        let known = || self.hashes.lock().unwrap_or_else(PoisonError::into_inner);
        if let Some((_, hash)) = known().get(path).filter(|(seen, _)| *seen == stamp) {
            return Ok(hash.clone());
        }
        let hash = hash_file(path)?;
        if stamp.2.elapsed().is_ok_and(|age| age > Duration::from_secs(2)) {
            known().insert(path.into(), (stamp, hash.clone()));
        }
        Ok(hash)
    }

    // ── 页快照 ──────────────────────────────────────────────────────────────

    /// 页文件和断点记的不一样时，用那一代的快照换回来。
    pub fn restore_committed_pages(&self, payload: &Value) -> Result<()> {
        let pages = items(payload.get("pages").unwrap_or(&Value::Array(Vec::new())))?.into_owned();
        let present = |page: &Value| page.text("path").ok().map(|path| self.dir.join(&*path)).filter(|path| path.is_file());
        // 先并着算好，下面逐页比。
        _ = self.hash_files(&pages.iter().filter_map(present).collect::<Vec<_>>());
        for page in &pages {
            if page.as_object().is_none() {
                return Err(Error::runtime(format!("Invalid translation checkpoint page: {}", path_text(&self.path()))));
            }
            let expected = page.text("page_hash")?;
            if expected.is_empty() {
                continue;
            }
            let name = safe_page_name(&page.text("path")?)?;
            let target = self.dir.join(&name);
            if target.is_file() && self.hash(&target)? == expected {
                continue;
            }
            let snapshot = self.dir.join(safe_snapshot_path(&page.text("snapshot_path")?, &name)?);
            if !is_plain_file(&snapshot) {
                let shown = path_text(&snapshot);
                return Err(Error::runtime(format!("Committed translation page snapshot is missing: {shown}")));
            }
            if hash_file(&snapshot)? != expected {
                let shown = path_text(&snapshot);
                return Err(Error::runtime(format!("Committed translation page snapshot hash mismatch: {shown}")));
            }
            replace_with_snapshot(&snapshot, &target)?;
        }
        Ok(())
    }

    /// 给这一代的每一页留快照，位置记进各页的 `snapshot_path`。
    pub(crate) fn snapshot_pages(&self, generation: i64, pages: &mut [Value]) -> Result<()> {
        let pages: Vec<_> = pages.iter_mut().filter(|page| page.as_object().is_some()).collect();
        if pages.is_empty() {
            return Ok(());
        }
        let relative = format!("{SNAPSHOTS_DIR_NAME}/generation-{generation}");
        let dir = self.dir.join(&relative);
        fs::create_dir_all(&dir).map_err(|error| Error::os(&error, &dir))?;
        for page in pages {
            let name = safe_page_name(&page.text("path")?)?;
            let source = self.dir.join(&name);
            if !is_plain_file(&source) {
                return Err(Error::runtime(format!("Translation checkpoint page is missing: {}", path_text(&source))));
            }
            let expected = page.text("page_hash")?.into_owned();
            if expected.is_empty() || self.hash(&source)? != expected {
                let shown = path_text(&source);
                return Err(Error::runtime(format!("Translation checkpoint page hash mismatch: {shown}")));
            }
            let target = dir.join(&name);
            // 上次记到一半留下的。
            if target.symlink_metadata().is_ok() && !(is_plain_file(&target) && hash_file(&target)? == expected) {
                remove(&target)?;
            }
            if !target.exists() && fs::hard_link(&source, &target).is_err() {
                fs::copy(&source, &target).map_err(|error| Error::os(&error, &source))?;
                if hash_file(&target)? != expected {
                    let shown = path_text(&target);
                    return Err(Error::runtime(format!("Translation checkpoint snapshot hash mismatch: {shown}")));
                }
            }
            page.set("snapshot_path", format!("{relative}/{name}"))?;
        }
        fsync_parent_dir(&dir.join(".sentinel"));
        Ok(())
    }

    /// 某一代快照的目录。
    pub(crate) fn snapshot_dir(&self, generation: i64) -> PathBuf {
        self.dir.join(SNAPSHOTS_DIR_NAME).join(format!("generation-{generation}"))
    }

    /// 删掉别的几代的快照。删不掉（Windows 上被占着）只记一行，下次再删，不让任务失败。
    pub(crate) fn prune_snapshots(&self, generation: i64) {
        let root = self.dir.join(SNAPSHOTS_DIR_NAME);
        let keep = format!("generation-{generation}");
        let Ok(entries) = fs::read_dir(&root) else { return };
        for entry in entries.flatten() {
            if entry.file_name() != OsStr::new(&keep) && entry.file_type().is_ok_and(|kind| kind.is_dir()) {
                if let Err(error) = fs::remove_dir_all(entry.path()) {
                    let shown = path_text(&entry.path());
                    retainpdf_stage_base::log_error!("translation checkpoint: cannot prune old snapshot {shown}: {error}");
                }
            }
        }
    }

    // ── 作废 ────────────────────────────────────────────────────────────────

    /// 从 `source_attempt_id` 那次拷过来的断点接不上：把拷来的页、清单、断点删掉，从头翻。原来那次的文件不动，
    /// 自己这次写的断点不许这么删。
    pub fn discard_copied(&self, source_attempt_id: &str) -> Result<()> {
        let Some(checkpoint) = self.load()? else { return Ok(()) };
        let owner = checkpoint.text("attempt_id")?;
        if owner.is_empty() || owner != source_attempt_id || *owner == self.attempt_id() {
            return Err(Error::runtime("Refusing to discard translation checkpoint owned by the current attempt"));
        }
        for page in items_or_empty(checkpoint.field("pages")?)?.iter() {
            if page.as_object().is_none() {
                return Err(Error::runtime("Invalid copied translation checkpoint page entry"));
            }
            let relative = page.text("path")?;
            let name = page_name(&relative)
                .ok_or_else(|| Error::runtime(format!("Unsafe copied translation checkpoint page path: {relative}")))?;
            remove_plain_file(&self.dir.join(name))?;
        }
        remove_plain_file(&self.dir.join("translation-manifest.json"))?;
        let path = self.path();
        fs::remove_file(&path).map_err(|error| Error::os(&error, &path))
    }
}

fn stamp(path: &Path) -> std::io::Result<Stamp> {
    let data = path.metadata()?;
    #[cfg(unix)]
    let number = std::os::unix::fs::MetadataExt::ino(&data);
    #[cfg(not(unix))]
    let number = 0;
    Ok((number, data.len(), data.modified()?))
}

fn hash_file(path: &Path) -> Result<String> {
    Ok(sha256(fs::read(path).map_err(|error| Error::os(&error, path))?))
}

/// 是文件，而且不是符号链接。
fn is_plain_file(path: &Path) -> bool {
    path.symlink_metadata().is_ok_and(|data| data.is_file())
}

fn remove(path: &Path) -> Result<()> {
    let is_dir = path.symlink_metadata().is_ok_and(|data| data.is_dir());
    let removed = if is_dir { fs::remove_dir_all(path) } else { fs::remove_file(path) };
    removed.map_err(|error| Error::os(&error, path))
}

fn remove_plain_file(path: &Path) -> Result<()> {
    if is_plain_file(path) { remove(path) } else { Ok(()) }
}

fn replace_with_snapshot(snapshot: &Path, target: &Path) -> Result<()> {
    // 目录归自己独占，临时文件名不会和别人撞上。
    let name = target.file_name().unwrap_or_default().to_string_lossy();
    let temporary = target.with_file_name(format!(".{name}.restore.tmp"));
    _ = fs::remove_file(&temporary);
    let linked = fs::hard_link(snapshot, &temporary).or_else(|_| fs::copy(snapshot, &temporary).map(|_| ()));
    let replaced =
        linked.map_err(|error| Error::os(&error, snapshot)).and_then(|()| replace_file(&temporary, target));
    match &replaced {
        Ok(()) => fsync_parent_dir(target),
        Err(_) => _ = fs::remove_file(&temporary),
    }
    replaced
}

// ── 断点里写的路径 ──────────────────────────────────────────────────────────

fn parts(relative: &str) -> Vec<&str> {
    let parts = Path::new(relative).components().filter(|part| *part != Component::CurDir);
    parts.map(|part| part.as_os_str().to_str().unwrap_or_default()).collect()
}

/// 断点是别处拷来的，里面的路径不能信：只认 `page-….json`，不许带目录。
fn page_name(relative: &str) -> Option<&str> {
    match parts(relative)[..] {
        [name] if name.starts_with("page-") && name.ends_with(".json") => Some(name),
        _ => None,
    }
}

fn safe_page_name(relative: &str) -> Result<String> {
    let name = page_name(relative).map(str::to_owned);
    name.ok_or_else(|| Error::runtime(format!("Unsafe translation checkpoint page path: {relative}")))
}

fn safe_snapshot_path<'a>(relative: &'a str, page: &str) -> Result<&'a str> {
    match parts(relative)[..] {
        [root, generation, name] if root == SNAPSHOTS_DIR_NAME && generation.starts_with("generation-") && name == page => {
            Ok(relative)
        }
        _ => Err(Error::runtime(format!("Unsafe translation checkpoint snapshot path: {relative}"))),
    }
}
