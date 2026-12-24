//! 任务运行时的独占锁：同一个任务库同一时刻只许一个进程当 worker 的主人。
//!
//! 启动对账（`reconcile_stale_running_jobs`）假定库里 running 的任务都没人管了，会杀掉记录里的
//! worker、把任务改成 queued/failed。要是另一个运行时还开着、正在管这些任务，第二个进程一启动就把
//! 它的 worker 杀了。jobsd 以前靠「先 bind 端口再对账」挡二次启动，但这只挡得住同一个端口；
//! 进程内模式的 rust_api 换个端口、或者换一个 worktree 指向同一个 `data/` 就挡不住了。
//!
//! 所以按任务库加一把独占文件锁（`flock`，Windows 上是 `LockFileEx`），拿不到就报错退出、不对账。
//! 锁跟着打开的文件走，进程怎么退出（包括被 SIGKILL）都会由内核释放，不会留下要手动删的锁文件。
//! 进程内模式的 rust_api 和 jobsd 拿的是同一把锁，两种模式混着指向同一个库也互相挡得住。
//! 远端模式的壳不拿：它不对账，锁归它监督的 jobsd。
//!
//! 数据库文件损坏、要整个换掉时也看这把锁（[`share_or_acquire`]）：别的进程拿着就不换。

use std::fs::{File, OpenOptions, TryLockError};
use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex, PoisonError, Weak};

use anyhow::{anyhow, Context, Result};

/// 锁文件和任务库放在一起：`jobs.db` → `jobs.db.runtime-owner.lock`。
pub fn runtime_owner_lock_path(jobs_db_path: &Path) -> PathBuf {
    let mut name = jobs_db_path
        .file_name()
        .map(|name| name.to_os_string())
        .unwrap_or_else(|| "jobs.db".into());
    name.push(".runtime-owner.lock");
    jobs_db_path.with_file_name(name)
}

/// 拿着它就是任务运行时的主人；drop（或进程退出）时释放。
#[derive(Debug)]
pub struct RuntimeOwnerLock {
    _file: Arc<File>,
    path: PathBuf,
}

/// 本进程现在拿着的锁（按锁文件路径）。文件锁分不出「别的进程」和「本进程的另一个句柄」，这里记一份。
static HELD: Mutex<Vec<(PathBuf, Weak<File>)>> = Mutex::new(Vec::new());

impl RuntimeOwnerLock {
    pub fn path(&self) -> &Path {
        &self.path
    }
}

/// 不等待地拿锁。已经被别的进程（或本进程里另一个持有者）拿着时报错。
pub fn acquire_runtime_owner_lock(jobs_db_path: &Path) -> Result<RuntimeOwnerLock> {
    try_acquire(jobs_db_path)?.ok_or_else(|| {
        anyhow!(
            "另一个任务运行时（进程内模式的 rust_api 或 retain-jobsd）正在使用任务库 {}；\
             同一个数据目录只能有一个运行时，本进程不做启动对账、直接退出（锁文件 {}）",
            jobs_db_path.display(),
            runtime_owner_lock_path(jobs_db_path).display()
        )
    })
}

/// 同 [`acquire_runtime_owner_lock`]，被占着时返回 `None`。
fn try_acquire(jobs_db_path: &Path) -> Result<Option<RuntimeOwnerLock>> {
    let path = runtime_owner_lock_path(jobs_db_path);
    if let Some(parent) = path.parent() {
        std::fs::create_dir_all(parent)
            .with_context(|| format!("create runtime lock directory {}", parent.display()))?;
    }
    let file = OpenOptions::new()
        .read(true)
        .write(true)
        .create(true)
        .truncate(false)
        .open(&path)
        .with_context(|| format!("open runtime lock {}", path.display()))?;
    match file.try_lock() {
        Ok(()) => {
            let file = Arc::new(file);
            let mut held = HELD.lock().unwrap_or_else(PoisonError::into_inner);
            held.retain(|(_, file)| file.strong_count() > 0);
            held.push((path.clone(), Arc::downgrade(&file)));
            Ok(Some(RuntimeOwnerLock { _file: file, path }))
        }
        Err(TryLockError::WouldBlock) => Ok(None),
        Err(TryLockError::Error(error)) => {
            Err(error).with_context(|| format!("lock runtime owner file {}", path.display()))
        }
    }
}

/// [`share_or_acquire`] 拿到的锁。
pub(super) struct SharedRuntimeOwner {
    _lock: RuntimeOwnerLock,
    /// 锁本来就在本进程手里：本进程就是任务运行时，库里在跑的任务可能真的在跑。
    pub(super) already_ours: bool,
}

/// 本进程已经是任务运行时就共用那把锁（返回值活着期间不会放掉），没人拿着就临时拿来；
/// 别的进程拿着时为 `None`。
pub(super) fn share_or_acquire(jobs_db_path: &Path) -> Result<Option<SharedRuntimeOwner>> {
    let path = runtime_owner_lock_path(jobs_db_path);
    let ours = HELD
        .lock()
        .unwrap_or_else(PoisonError::into_inner)
        .iter()
        .filter(|(held, _)| *held == path)
        .find_map(|(_, file)| file.upgrade());
    if let Some(file) = ours {
        let lock = RuntimeOwnerLock { _file: file, path };
        return Ok(Some(SharedRuntimeOwner { _lock: lock, already_ours: true }));
    }
    Ok(try_acquire(jobs_db_path)?.map(|lock| SharedRuntimeOwner { _lock: lock, already_ours: false }))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn second_owner_is_refused_until_the_first_one_is_dropped() {
        let root = std::env::temp_dir().join(format!(
            "retain-runtime-owner-{}-{}",
            std::process::id(),
            fastrand::u64(..)
        ));
        let db_path = root.join("db/jobs.db");
        let first = acquire_runtime_owner_lock(&db_path).expect("first owner");
        assert_eq!(first.path(), root.join("db/jobs.db.runtime-owner.lock"));
        let error = acquire_runtime_owner_lock(&db_path).expect_err("second owner must be refused");
        assert!(
            format!("{error:#}").contains("另一个任务运行时"),
            "{error:#}"
        );
        drop(first);
        acquire_runtime_owner_lock(&db_path).expect("lock is released on drop");

        // 换库用的那种拿法：本进程拿着就共用，没人拿着就临时拿，别人拿着就没有。
        let ours = acquire_runtime_owner_lock(&db_path).unwrap();
        let shared = share_or_acquire(&db_path).unwrap().expect("shared with this process");
        assert!(shared.already_ours);
        drop(ours);
        assert!(acquire_runtime_owner_lock(&db_path).is_err(), "共用的那份还在，锁没放");
        drop(shared);
        assert!(!share_or_acquire(&db_path).unwrap().expect("free").already_ours);
        let stranger = OpenOptions::new().write(true).open(runtime_owner_lock_path(&db_path)).unwrap();
        stranger.try_lock().unwrap();
        assert!(share_or_acquire(&db_path).unwrap().is_none(), "别的进程拿着");
        let _ = std::fs::remove_dir_all(root);
    }
}
