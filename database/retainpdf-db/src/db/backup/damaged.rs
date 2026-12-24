//! 正在用的数据库文件坏了时怎么恢复备份。
//!
//! 平时的恢复要先从当前的库存一份「恢复前」备份、读同步设置、查在跑的任务，再用 SQLite 的写事务把内容换进去。
//! 库坏了这几步都做不成，所以改成换文件：把备份在旁边准备好，坏库连同 `-wal`、`-shm`、`-journal` 改名留着，
//! 再把准备好的文件改名放到原位。
//!
//! - **只认损坏**（[`is_database_damage`]：主错误码 `SQLITE_CORRUPT`、`SQLITE_NOTADB`）。库忙、磁盘满、没权限照旧报错。
//! - **没有别人在用才换**：别的进程拿着任务运行时锁（后端、retain-jobsd）、本进程或别的进程还有连接开着，都不换。
//! - **任何一步失败都退回原样**，坏库文件不删。顺序见 [`swap_files`]。
//!
//! 坏库上读不出来的东西：
//!
//! - 在跑的任务：本进程就是任务运行时的话，读得到就照旧挡；读不到就当没有（数据库都坏了，任务也跑不下去）。
//!   没有任务运行时的话（后端没开）一律不看：库里的「运行中」是上次没收尾的，而后端因为库坏了起不来，没有机会去收尾。
//! - 同步设置：读得到就照旧保留；读不到就用备份里的设置，关掉同步，并且记成「书库已经登记过」，
//!   以后再打开时不会把恢复出来的旧内容当新改动发出去（见 `sync_after_restore_without_previous`）。

use std::ffi::OsString;
use std::fs;
use std::io;
use std::path::{Path, PathBuf};
use std::time::{Duration, Instant};

use anyhow::{bail, Context, Result};
use chrono::Utc;
use rusqlite::{ffi, Connection, ErrorCode, OpenFlags};

use super::{blockers_on, create_private, prepare_copy, CheckedBackup, PreviousSync, RestoreRefusal, Restored, STAMP};
use crate::db::{configure_sqlite_process, db_busy_timeout, runtime_owner, Db};

/// 等别的连接关掉，最多等这么久（测试里不用真等）。
const QUIET_TIMEOUT: Duration = Duration::from_millis(if cfg!(test) { 300 } else { 10_000 });
/// SQLite 放在库文件旁边的文件。坏库的留在原位会被套到新库上，要跟着坏库一起挪走。
const SIDECARS: &[&str] = &["-wal", "-shm", "-journal"];

/// 错误是不是「数据库文件坏了」。只看 SQLite 的主错误码，不看文字。
pub fn is_database_damage(error: &anyhow::Error) -> bool {
    error.chain().any(|cause| cause.downcast_ref::<rusqlite::Error>().is_some_and(is_damage_code))
}

fn is_damage_code(error: &rusqlite::Error) -> bool {
    matches!(error.sqlite_error_code(), Some(ErrorCode::DatabaseCorrupt | ErrorCode::NotADatabase))
}

/// [`explain_damage`] 加在错误最外层的说明。
#[derive(Debug)]
struct DamageHelp(PathBuf);

impl std::fmt::Display for DamageHelp {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        let data = self.0.display();
        write!(
            f,
            "数据库文件已损坏，要从备份恢复：先运行 `retainpdf --data \"{data}\" backup list` 看有哪些备份，\
             再运行 `retainpdf --data \"{data}\" backup restore <编号或序号>` 恢复选中的那份。\
             坏的数据库会改名留在 {}，不会删掉",
            self.0.join("db").display()
        )
    }
}

/// 库坏了（[`is_database_damage`]）时在错误最外层写明怎么从备份恢复；别的错误、已经写过的原样返回。
pub fn explain_damage(error: anyhow::Error, data_root: &Path) -> anyhow::Error {
    if is_database_damage(&error) && error.downcast_ref::<DamageHelp>().is_none() {
        return error.context(DamageHelp(data_root.to_path_buf()));
    }
    error
}

/// 直接打开库文件：不建表、不跑迁移。
fn open_as_is(path: &Path) -> rusqlite::Result<Connection> {
    configure_sqlite_process();
    let conn = Connection::open_with_flags(path, OpenFlags::SQLITE_OPEN_READ_WRITE)?;
    conn.busy_timeout(db_busy_timeout())?;
    Ok(conn)
}

/// 从坏库里读点东西：读不出来为 `None`；库忙不算读不出来，照旧报错。
fn salvage<T>(path: &Path, what: &str, read: impl FnOnce(&Connection) -> Result<T>) -> Result<Option<T>> {
    match open_as_is(path).map_err(anyhow::Error::from).and_then(|conn| read(&conn)) {
        Ok(value) => Ok(Some(value)),
        Err(error) if is_busy(&error) => Err(error.context(format!("reading {what} from the damaged database"))),
        Err(error) => {
            tracing::warn!("could not read {what} from the damaged database: {error:#}");
            Ok(None)
        }
    }
}

fn is_busy(error: &anyhow::Error) -> bool {
    error.chain().any(|cause| {
        cause.downcast_ref::<rusqlite::Error>().is_some_and(|error| {
            matches!(error.sqlite_error_code(), Some(ErrorCode::DatabaseBusy | ErrorCode::DatabaseLocked))
        })
    })
}

fn with_suffix(path: &Path, suffix: &str) -> PathBuf {
    let mut name = OsString::from(path);
    name.push(suffix);
    PathBuf::from(name)
}

fn in_use(who: &str) -> RestoreRefusal {
    RestoreRefusal::InUse(format!(
        "数据库文件已损坏，要整个换掉，但{who}。什么都没有改。请先退出 RetainPDF（后端和任务服务都停掉），\
         再在命令行运行 `retainpdf backup restore` 恢复"
    ))
}

impl Db {
    /// 命令行直接操作数据目录（后端没开）时，恢复前要先停下来的事。同 [`Db::restore_blockers`]，只是库坏了、
    /// 又没有任务运行时在用它的话，不管库里记着的「运行中」：后端因为库坏了起不来，没有谁会去收尾，会一直挡着。
    pub fn restore_blockers_without_backend(&self) -> Result<Vec<String>> {
        let blockers = self.restore_blockers()?;
        if blockers.is_empty() {
            return Ok(blockers);
        }
        let Some(owner) = runtime_owner::share_or_acquire(&self.path)? else {
            return Ok(blockers);
        };
        if owner.already_ours {
            return Ok(blockers);
        }
        let check = salvage(&self.path, "the integrity check", |conn| {
            Ok(conn.query_row("PRAGMA quick_check(1)", [], |row| row.get::<_, String>(0))?)
        })?;
        Ok(if check.as_deref() == Some("ok") { blockers } else { Vec::new() })
    }

    /// 当前的库坏了：把检查过的备份换到它的位置上（见模块说明）。`Err`、拒绝时坏库都还在原来的位置，
    /// 除非拒绝的说明里另写了。
    pub(super) fn replace_damaged(
        &self,
        checked: CheckedBackup,
    ) -> Result<std::result::Result<Restored, RestoreRefusal>> {
        // 拿到换完为止：这期间后端、jobsd 起不来。
        let Some(owner) = runtime_owner::share_or_acquire(&self.path)? else {
            return Ok(Err(in_use("别的进程（RetainPDF 后端或任务服务 retain-jobsd）正在用它")));
        };
        // 符号链接指向的才是真正的库文件，`-wal` 也在它旁边。
        let live = fs::canonicalize(&self.path).with_context(|| format!("failed to locate {}", self.path.display()))?;
        let previous = salvage(&live, "the sync settings", PreviousSync::read)?;
        let sync_reset = previous.is_none();
        let prepared = prepare_copy(&checked, previous.unwrap_or(PreviousSync::Lost))?;
        // 最后一条连接关掉时 WAL 并进库文件，副本才能单独拿走。
        prepared.close().map_err(|(_, error)| error)?;
        ensure_standalone(&checked.unpacked)?;
        let staged = match StagedCopy::write(&checked.unpacked, &live) {
            Ok(staged) => staged,
            Err(error) => {
                return Ok(Err(RestoreRefusal::NotReplaced(format!(
                    "没有恢复：备份写不进 {}（{error}）。坏的数据库没有动，还在 {}",
                    live.parent().unwrap_or(&live).display(),
                    live.display()
                ))))
            }
        };

        let Some(_quiet) = self.connections.close(QUIET_TIMEOUT) else {
            return Ok(Err(in_use("后端里还有操作没做完")));
        };
        if owner.already_ours {
            // 本进程就是任务运行时：准备的这几秒里可能又有任务进来了。
            let blockers = salvage(&live, "running jobs", blockers_on)?.unwrap_or_default();
            if !blockers.is_empty() {
                return Ok(Err(RestoreRefusal::Blocked(blockers)));
            }
        }
        let Some(exclusive) = ExclusiveFileLock::acquire(&live, QUIET_TIMEOUT)? else {
            return Ok(Err(in_use("别的程序正开着它")));
        };
        // Windows 上开着的文件改不了名，只能先放开；别的程序这时打开它的话改名会失败，照样退回。
        #[cfg(windows)]
        drop(exclusive);
        let kept = match swap_files(&live, &staged.path, |from, to| fs::hard_link(from, to)) {
            Ok(kept) => kept,
            Err(message) => return Ok(Err(RestoreRefusal::NotReplaced(message))),
        };
        #[cfg(not(windows))]
        drop(exclusive);
        tracing::warn!(kept = %kept.display(), "replaced a damaged database with a backup; the damaged file was kept");
        *self.schema_ready.lock().expect("db schema_ready mutex poisoned") = true;
        Ok(Ok(Restored { damaged_database: Some(kept), sync_reset }))
    }
}

/// 放在库文件旁边、准备改名过去的备份。没换成就删掉。
struct StagedCopy {
    path: PathBuf,
}

impl StagedCopy {
    /// 和库文件放在同一个目录，改名才是一步完成的。权限、属主照坏库的来（用 root 在容器里恢复时后端也要打得开）。
    fn write(from: &Path, live: &Path) -> io::Result<Self> {
        let staged = Self { path: with_suffix(live, &format!(".restoring-{:016x}", fastrand::u64(..))) };
        let mut out = create_private(&staged.path)?;
        io::copy(&mut fs::File::open(from)?, &mut out)?;
        #[cfg(unix)]
        {
            use std::os::unix::fs::MetadataExt;
            let (old, new) = (fs::metadata(live)?, out.metadata()?);
            if (old.uid(), old.gid()) != (new.uid(), new.gid()) {
                if let Err(error) = std::os::unix::fs::fchown(&out, Some(old.uid()), Some(old.gid())) {
                    tracing::warn!("could not give the restored database its previous owner: {error}");
                }
            }
            out.set_permissions(old.permissions())?;
        }
        out.sync_all()?;
        Ok(staged)
    }
}

impl Drop for StagedCopy {
    fn drop(&mut self) {
        let _ = fs::remove_file(&self.path);
    }
}

/// SQLite 自己的独占文件锁，直接对着库文件拿（库坏了，走 SQL 拿不到）。WAL 模式的连接从第一次读起就一直拿着
/// 共享锁，所以拿得到它就说明别的进程、本进程里都没有连接在用这个文件；拿着它时别人也读不了。
struct ExclusiveFileLock {
    conn: Connection,
}

impl ExclusiveFileLock {
    /// 等到 `timeout` 还有人用着为 `None`。
    fn acquire(path: &Path, timeout: Duration) -> Result<Option<Self>> {
        configure_sqlite_process();
        let lock = Self { conn: Connection::open_with_flags(path, OpenFlags::SQLITE_OPEN_READ_WRITE)? };
        let deadline = Instant::now() + timeout;
        loop {
            match lock.try_lock() {
                ffi::SQLITE_OK => return Ok(Some(lock)),
                code if code & 0xff == ffi::SQLITE_BUSY => {
                    lock.unlock();
                    if Instant::now() >= deadline {
                        return Ok(None);
                    }
                    std::thread::sleep(Duration::from_millis(50));
                }
                code => {
                    return Err(rusqlite::Error::SqliteFailure(ffi::Error::new(code), None))
                        .with_context(|| format!("failed to lock {}", path.display()))
                }
            }
        }
    }

    fn file(&self) -> *mut ffi::sqlite3_file {
        let mut file: *mut ffi::sqlite3_file = std::ptr::null_mut();
        // SAFETY: 连接还开着；`SQLITE_FCNTL_FILE_POINTER` 只把主库的 `sqlite3_file*` 写进给的指针，不读库内容。
        unsafe {
            ffi::sqlite3_file_control(
                self.conn.handle(),
                c"main".as_ptr(),
                ffi::SQLITE_FCNTL_FILE_POINTER,
                (&mut file as *mut *mut ffi::sqlite3_file).cast(),
            );
        }
        file
    }

    fn try_lock(&self) -> i32 {
        let file = self.file();
        // SAFETY: `file` 属于 `self.conn`，连接活着就有效；这条连接没跑过 SQL，pager 没拿锁，不会和它冲突。
        // 按 SQLite 规定的次序升级：共享 → 保留 → 独占。
        unsafe {
            let Some(lock) = file.as_ref().and_then(|file| file.pMethods.as_ref()).and_then(|methods| methods.xLock) else {
                return ffi::SQLITE_MISUSE;
            };
            for level in [ffi::SQLITE_LOCK_SHARED, ffi::SQLITE_LOCK_RESERVED, ffi::SQLITE_LOCK_EXCLUSIVE] {
                let code = lock(file, level);
                if code != ffi::SQLITE_OK {
                    return code;
                }
            }
        }
        ffi::SQLITE_OK
    }

    fn unlock(&self) {
        let file = self.file();
        // SAFETY: 同 `try_lock`；没拿着锁时 `xUnlock` 什么都不做。
        unsafe {
            if let Some(unlock) = file.as_ref().and_then(|file| file.pMethods.as_ref()).and_then(|methods| methods.xUnlock) {
                unlock(file, ffi::SQLITE_LOCK_NONE);
            }
        }
    }
}

impl Drop for ExclusiveFileLock {
    fn drop(&mut self) {
        self.unlock();
    }
}

/// 坏库留下来用的名字：`jobs.db.damaged-<UTC 时刻>`，已经有同名的（包括它的 `-wal` 等）就加序号。
fn kept_name(live: &Path, stamp: &str) -> PathBuf {
    let free = |path: &Path| {
        std::iter::once("").chain(SIDECARS.iter().copied()).all(|suffix| {
            matches!(fs::symlink_metadata(with_suffix(path, suffix)), Err(error) if error.kind() == io::ErrorKind::NotFound)
        })
    };
    (1..)
        .map(|n| with_suffix(live, &if n == 1 { format!(".damaged-{stamp}") } else { format!(".damaged-{stamp}-{n}") }))
        .find(|path| free(path))
        .expect("an unused name exists")
}

fn sync_dir(path: &Path) {
    #[cfg(unix)]
    if let Some(dir) = path.parent() {
        // 尽力而为：有的文件系统不支持对目录 fsync。
        let _ = fs::File::open(dir).and_then(|dir| dir.sync_all());
    }
    #[cfg(not(unix))]
    let _ = path;
}

/// 把坏库连同 `-wal` 等改名留着，再把 `staged` 改名到 `live`。返回坏库现在的位置；失败时已经退回原样，
/// 返回给用户看的说明。
///
/// 次序：先给坏库多起一个名字（硬链接，原来的名字还在），挪走 `-wal` 等，最后用改名一步盖掉原来的名字。这样
/// 随时断电，原位都有一个库文件——空着的话下次启动会建出一个空库——而且旧的 `-wal` 一定在新库就位之前挪走。
/// 文件系统不支持硬链接（exFAT、有的网络盘）时，挪走 `-wal` 等之后直接改名，中间有一瞬间原位没有文件。
fn swap_files(
    live: &Path,
    staged: &Path,
    link: impl Fn(&Path, &Path) -> io::Result<()>,
) -> std::result::Result<PathBuf, String> {
    let kept = kept_name(live, &Utc::now().format(STAMP).to_string());
    let linked = link(live, &kept).is_ok();
    let mut moved: Vec<(PathBuf, PathBuf)> = Vec::new();
    let outcome = (|| -> std::result::Result<(), (PathBuf, io::Error)> {
        let mut set_aside = |from: PathBuf, to: PathBuf| match fs::rename(&from, &to) {
            Ok(()) => {
                moved.push((from, to));
                Ok(())
            }
            Err(error) => Err((from, error)),
        };
        for suffix in SIDECARS {
            match set_aside(with_suffix(live, suffix), with_suffix(&kept, suffix)) {
                Err((_, error)) if error.kind() == io::ErrorKind::NotFound => {}
                other => other?,
            }
        }
        if !linked {
            set_aside(live.to_path_buf(), kept.clone())?;
        }
        sync_dir(live);
        fs::rename(staged, live).map_err(|error| (live.to_path_buf(), error))
    })();
    let Err((path, error)) = outcome else {
        sync_dir(live);
        return Ok(kept);
    };
    let mut stranded = Vec::new();
    for (from, to) in moved.iter().rev() {
        if let Err(error) = fs::rename(to, from) {
            stranded.push(format!("{} 没能改回 {}（{error}）", to.display(), from.display()));
        }
    }
    if linked && stranded.is_empty() {
        // 只是多起的那个名字，坏库本身还在原位。
        let _ = fs::remove_file(&kept);
    }
    sync_dir(live);
    let hint = if cfg!(windows) { "。多半是有程序还开着这个文件，先退出 RetainPDF 和别的数据库工具再试" } else { "" };
    Err(if stranded.is_empty() {
        format!("没有恢复：换不了 {}（{error}）{hint}。坏的数据库已经放回原位，和恢复前一样", path.display())
    } else {
        format!(
            "没有恢复：换不了 {}（{error}）{hint}。文件都还在，但有的没能改回原名，请手动改：{}",
            path.display(),
            stranded.join("；")
        )
    })
}

/// 准备好的副本旁边不能还有没并进去的内容。
fn ensure_standalone(path: &Path) -> Result<()> {
    for suffix in SIDECARS {
        if fs::metadata(with_suffix(path, suffix)).is_ok_and(|meta| meta.len() > 0) {
            bail!("the prepared copy still has a {suffix} file");
        }
    }
    Ok(())
}

#[cfg(test)]
#[path = "damaged_tests.rs"]
mod tests;
