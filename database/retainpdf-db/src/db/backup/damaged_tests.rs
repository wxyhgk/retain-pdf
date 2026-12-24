use std::io::{Seek, SeekFrom, Write};

use super::*;
use crate::db::backup::{KIND_BEFORE_RESTORE, KIND_MANUAL};

struct TestDb {
    root: PathBuf,
    db: Db,
}

impl Drop for TestDb {
    fn drop(&mut self) {
        let _ = fs::remove_dir_all(&self.root);
    }
}

impl TestDb {
    /// 一个书库，书名是 Before，带一份手动备份；之后书名改成 After。够大，坏了中间的页也一定坏在有内容的地方。
    fn with_backup() -> (Self, String) {
        let root = std::env::temp_dir().join(format!("retain-damaged-{:016x}", fastrand::u64(..)));
        fs::create_dir_all(&root).unwrap();
        let root = fs::canonicalize(root).unwrap();
        let test = Self { db: Db::new(root.join("db").join("jobs.db"), root.clone()), root };
        test.db.init().unwrap();
        test.sql(
            "INSERT INTO library_items(item_id, item_type, created_at, updated_at) VALUES('d1', 'reference', 't', 't');
             INSERT INTO item_references(item_id, title) VALUES('d1', 'Before');
             WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 600)
             INSERT INTO glossaries(glossary_id, name, entries_json, created_at, updated_at)
             SELECT 'g' || i, 'x', hex(randomblob(1500)), 't', 't' FROM n;",
        );
        let id = test.db.create_backup(KIND_MANUAL).unwrap().id;
        test.sql("UPDATE item_references SET title = 'After'");
        (test, id)
    }

    fn sql(&self, statement: &str) {
        self.db.connect().unwrap().execute_batch(statement).unwrap();
    }

    fn live(&self) -> PathBuf {
        self.root.join("db").join("jobs.db")
    }

    fn title(&self) -> String {
        let text = |db: &Db| -> String {
            db.connect().unwrap().query_row("SELECT title FROM item_references WHERE item_id = 'd1'", [], |r| r.get(0)).unwrap()
        };
        // 新开的一个 Db（像重启后的后端）和正在用的这个读到的一样。
        let reopened = Db::new(self.live(), self.root.clone());
        reopened.init().unwrap();
        assert_eq!(text(&reopened), text(&self.db));
        text(&self.db)
    }

    fn damage(&self, how: Damage) {
        assert!(!with_suffix(&self.live(), "-wal").exists(), "没有连接开着，WAL 已经并进去");
        damage(&self.live(), how);
    }

    /// `db/` 里除了库文件、运行时锁以外的东西。
    fn extras(&self) -> Vec<String> {
        let mut names: Vec<String> = fs::read_dir(self.root.join("db"))
            .unwrap()
            .map(|entry| entry.unwrap().file_name().to_string_lossy().to_string())
            .filter(|name| !["jobs.db", "jobs.db-wal", "jobs.db-shm", "jobs.db.runtime-owner.lock"].contains(&name.as_str()))
            .collect();
        names.sort();
        names
    }

    fn restore(&self, id: &str) -> (Option<String>, Result<std::result::Result<Restored, RestoreRefusal>>) {
        let attempt = self.db.restore_over_current(id);
        (attempt.safety_backup, attempt.outcome)
    }

    /// 坏库没被动过：还在原位，内容一样，旁边没多出东西，备份也没多。
    fn assert_untouched(&self, before: &[u8]) {
        assert!(fs::read(self.live()).unwrap() == before, "坏库还在原位，一个字节没变");
        assert_eq!(self.extras(), Vec::<String>::new());
        assert!(self.db.list_backups().unwrap().iter().all(|b| b.kind != KIND_BEFORE_RESTORE));
    }
}

#[derive(Debug, Clone, Copy)]
enum Damage {
    Header,
    SchemaPage,
    MiddlePages,
    Truncated,
}

const ALL_DAMAGE: [Damage; 4] = [Damage::Header, Damage::SchemaPage, Damage::MiddlePages, Damage::Truncated];

fn damage(path: &Path, how: Damage) {
    let mut file = fs::OpenOptions::new().write(true).open(path).unwrap();
    let len = file.metadata().unwrap().len();
    let (at, bytes) = match how {
        Damage::Header => (0, vec![0; 100]),
        Damage::SchemaPage => (100, vec![0xA5; 3900]),
        Damage::MiddlePages => (len / 2 / 4096 * 4096, vec![0xA5; 20 * 4096]),
        Damage::Truncated => return file.set_len(len / 2).unwrap(),
    };
    file.seek(SeekFrom::Start(at)).unwrap();
    file.write_all(&bytes).unwrap();
}

#[test]
fn a_backup_replaces_a_damaged_database_and_the_damaged_file_is_kept() {
    for how in ALL_DAMAGE {
        let (test, id) = TestDb::with_backup();
        test.damage(how);
        let broken = fs::read(test.live()).unwrap();

        assert_eq!(test.db.restore_blockers().unwrap(), Vec::<String>::new(), "{how:?}");
        let (safety, outcome) = test.restore(&id);
        let restored = outcome.unwrap_or_else(|error| panic!("{how:?}: {error:#}")).unwrap();
        assert_eq!(safety, None, "坏库存不了恢复前备份");
        let kept = restored.damaged_database.expect("说明坏库在哪");
        assert!(fs::read(&kept).unwrap() == broken, "{how:?}: 坏库原样留着");
        let kept_name = kept.file_name().unwrap().to_string_lossy().to_string();
        assert!(kept_name.starts_with("jobs.db.damaged-"), "{kept_name}");
        assert!(test.extras().iter().all(|name| name.starts_with(&kept_name)), "没留下临时文件：{:?}", test.extras());

        assert_eq!(test.title(), "Before", "{how:?}");
        let conn = test.db.connect().unwrap();
        assert_eq!(conn.query_row("PRAGMA integrity_check", [], |r| r.get::<_, String>(0)).unwrap(), "ok");
        assert_eq!(conn.query_row("PRAGMA journal_mode", [], |r| r.get::<_, String>(0)).unwrap(), "wal");
        drop(conn);
        test.sql("UPDATE item_references SET title = 'Written later'");
        assert_eq!(test.title(), "Written later", "{how:?}: 恢复后能再写");

        // 恢复以后照常：这次存得了恢复前备份。
        let (safety, outcome) = test.restore(&id);
        assert_eq!(outcome.unwrap().unwrap(), Restored::default());
        assert!(safety.is_some_and(|id| id.starts_with("before-restore-")));
        assert_eq!(test.title(), "Before");
    }
}

/// 后端、jobsd 起不来时的错误写明怎么恢复，只写一次；库是好的、别的错误不加。
#[test]
fn a_damaged_database_that_cannot_be_opened_says_how_to_restore() {
    for how in ALL_DAMAGE {
        let (test, _) = TestDb::with_backup();
        test.damage(how);
        let Err(error) = Db::new(test.live(), test.root.clone()).init() else {
            // 坏在中间的页，建表、迁移碰不到它，打得开；后面读到时由启动的最外层加说明。
            assert!(matches!(how, Damage::MiddlePages), "{how:?} 应该打不开");
            continue;
        };
        let help = format!("{:#}", explain_damage(error, &test.root));
        assert_eq!((help.matches("backup list").count(), help.matches("backup restore").count()), (1, 1), "{how:?}: {help}");
        assert!(help.contains(&*test.root.to_string_lossy()), "{help}");
    }
}

/// 坏库旁边还留着能用的 `-wal`（后端被强杀）：不能被套到恢复出来的库上。
#[test]
fn a_leftover_wal_is_never_applied_to_the_restored_database() {
    let (test, id) = TestDb::with_backup();
    let writer = open_as_is(&test.live()).unwrap();
    writer.execute_batch("PRAGMA wal_autocheckpoint = 0; UPDATE item_references SET title = 'Only in the WAL';").unwrap();
    let wal = with_suffix(&test.live(), "-wal");
    let (main_bytes, wal_bytes) = (fs::read(test.live()).unwrap(), fs::read(&wal).unwrap());
    assert!(!wal_bytes.is_empty());
    drop(writer);
    fs::write(test.live(), main_bytes).unwrap();
    fs::write(&wal, wal_bytes).unwrap();
    let _ = fs::remove_file(with_suffix(&test.live(), "-shm"));
    damage(&test.live(), Damage::Truncated);

    let (_, outcome) = test.restore(&id);
    assert!(outcome.unwrap().unwrap().damaged_database.is_some());
    assert_eq!(test.title(), "Before");
    test.sql("UPDATE item_references SET title = 'Written later'");
    assert_eq!(test.title(), "Written later");
}

#[test]
fn only_corruption_codes_count_as_damage() {
    let error = |code: i32| {
        let sqlite = rusqlite::Error::SqliteFailure(ffi::Error::new(code), Some("database disk image is malformed".into()));
        anyhow::Error::from(sqlite).context("VACUUM INTO failed").context("outer")
    };
    for code in [ffi::SQLITE_CORRUPT, ffi::SQLITE_CORRUPT_VTAB, ffi::SQLITE_NOTADB] {
        assert!(is_database_damage(&error(code)), "{code}");
    }
    for code in [
        ffi::SQLITE_BUSY, ffi::SQLITE_LOCKED, ffi::SQLITE_FULL, ffi::SQLITE_READONLY, ffi::SQLITE_PERM,
        ffi::SQLITE_CANTOPEN, ffi::SQLITE_IOERR, ffi::SQLITE_ERROR,
    ] {
        let error = error(code);
        assert!(!is_database_damage(&error), "{code}");
        assert!(!format!("{:#}", explain_damage(error, Path::new("/data"))).contains("backup restore"));
    }
    assert!(!is_database_damage(&anyhow::anyhow!("database disk image is malformed")), "不看文字");
}

#[test]
fn a_busy_database_is_reported_as_busy_and_nothing_is_moved() {
    let (test, id) = TestDb::with_backup();
    let holder = Connection::open(test.live()).unwrap();
    holder.execute_batch("PRAGMA locking_mode = EXCLUSIVE; BEGIN IMMEDIATE; UPDATE item_references SET title = 'Held';").unwrap();
    let (safety, outcome) = test.restore(&id);
    let error = outcome.expect_err("忙就报错");
    assert!(is_busy(&error) && !is_database_damage(&error), "{error:#}");
    assert_eq!((safety, test.extras()), (None, Vec::new()));
    holder.execute_batch("ROLLBACK").unwrap();
    drop(holder);
    assert_eq!(test.title(), "After");
}

#[test]
fn a_damaged_backup_leaves_the_damaged_database_where_it_is() {
    let (test, _) = TestDb::with_backup();
    test.damage(Damage::MiddlePages);
    let broken = fs::read(test.live()).unwrap();
    let bad = "manual-20261009T120000000Z-v19";
    fs::write(test.db.backups_dir().join(format!("{bad}.db.gz")), b"not gzip").unwrap();
    assert!(matches!(test.restore(bad), (None, Ok(Err(RestoreRefusal::Damaged(_))))));
    assert!(matches!(test.restore("manual-nope"), (None, Ok(Err(RestoreRefusal::NotFound)))));
    test.assert_untouched(&broken);
}

#[test]
fn a_database_someone_else_is_using_is_not_replaced() {
    let (test, id) = TestDb::with_backup();
    test.damage(Damage::MiddlePages);
    let broken = fs::read(test.live()).unwrap();
    let refused = |who: &str| match test.restore(&id) {
        (None, Ok(Err(RestoreRefusal::InUse(message)))) => assert!(message.contains(who), "{message}"),
        (safety, outcome) => panic!("{safety:?} {outcome:?}"),
    };

    // 别的进程是任务运行时（直接锁文件，不经本进程的登记）。
    let lock = fs::File::create(runtime_owner::runtime_owner_lock_path(&test.live())).unwrap();
    lock.try_lock().unwrap();
    refused("retain-jobsd");
    drop(lock);

    // 本进程里还有连接开着。
    let open = open_as_is(&test.live()).unwrap();
    open.query_row("SELECT COUNT(*) FROM sync_state", [], |r| r.get::<_, i64>(0)).unwrap();
    refused("别的程序");
    drop(open);
    let permit = test.db.connections.enter();
    refused("后端里还有操作");
    drop(permit);

    test.assert_untouched(&broken);
    assert!(test.restore(&id).1.unwrap().is_ok(), "都放开以后能恢复");
    assert_eq!(test.title(), "Before");
}

/// 库里记着有任务在跑：本进程就是任务运行时就照旧挡；后端没开时，坏库里的不算数，好库里的照旧挡。
#[test]
fn running_jobs_in_a_damaged_database_block_only_the_process_that_runs_them() {
    let (test, id) = TestDb::with_backup();
    test.sql(
        "INSERT INTO jobs(job_id, workflow, status, created_at, updated_at, command_json, request_json, log_tail_json)
         VALUES('j1', 'book', 'running', 't', 't', '[]', '{}', '[]')",
    );
    assert_eq!(test.db.restore_blockers_without_backend().unwrap().len(), 1, "库是好的：照旧挡");
    test.damage(Damage::MiddlePages);
    let broken = fs::read(test.live()).unwrap();

    let runtime = runtime_owner::acquire_runtime_owner_lock(&test.live()).unwrap();
    assert_eq!(test.db.restore_blockers_without_backend().unwrap().len(), 1);
    assert!(matches!(test.restore(&id), (None, Ok(Err(RestoreRefusal::Blocked(_))))));
    test.assert_untouched(&broken);
    drop(runtime);

    assert_eq!(test.db.restore_blockers_without_backend().unwrap(), Vec::<String>::new());
    assert!(test.restore(&id).1.unwrap().is_ok());
    assert_eq!(test.title(), "Before");
}

/// 同步设置读得到就照旧保留；读不到就用备份里的、关掉同步，并且不把旧内容当新的发出去。
#[test]
fn sync_settings_survive_when_readable_and_are_switched_off_when_not() {
    for (how, readable) in [(Damage::MiddlePages, true), (Damage::Header, false)] {
        let (test, _) = TestDb::with_backup();
        let set = |entries: &[(&str, &str)]| test.db.sync_state_set_many(entries).unwrap();
        set(&[("enabled", "1"), ("folder", "/old"), ("device_id", "aaaa"), ("folder_id", "f1"), ("seeded", "1")]);
        let id = test.db.create_backup(KIND_MANUAL).unwrap().id;
        set(&[("folder", "/new"), ("webdav_password", "secret")]);
        test.damage(how);
        let restored = test.restore(&id).1.unwrap().unwrap();
        assert_eq!(restored.sync_reset, !readable, "{how:?}");
        let get = |key: &str| test.db.sync_state_get(key).unwrap();
        assert_ne!(get("device_id").as_deref(), Some("aaaa"), "换了设备号");
        assert!(get("seeded").is_some_and(|seeded| seeded.contains("document")), "旧内容不当新的发");
        assert_eq!(test.db.connect().unwrap().query_row("SELECT COUNT(*) FROM sync_dirty", [], |r| r.get::<_, i64>(0)).unwrap(), 0);
        if readable {
            assert_eq!((get("enabled").as_deref(), get("folder").as_deref()), (Some("1"), Some("/new")));
            assert_eq!(get("webdav_password").as_deref(), Some("secret"));
        } else {
            assert_eq!((get("enabled").as_deref(), get("folder").as_deref()), (Some("0"), Some("/old")));
            assert_eq!(get("folder_id"), None);
        }
    }
}

fn no_links(_: &Path, _: &Path) -> io::Result<()> {
    Err(io::ErrorKind::Unsupported.into())
}

type Link = fn(&Path, &Path) -> io::Result<()>;
const LINKS: [Link; 2] = [|from, to| fs::hard_link(from, to), no_links];

fn swap_fixture() -> (PathBuf, PathBuf) {
    let dir = std::env::temp_dir().join(format!("retain-swap-{:016x}", fastrand::u64(..)));
    fs::create_dir_all(&dir).unwrap();
    let live = dir.join("jobs.db");
    for suffix in ["", "-wal", "-shm", "-journal"] {
        fs::write(with_suffix(&live, suffix), format!("old{suffix}")).unwrap();
    }
    (dir, live)
}

#[test]
fn swapping_moves_the_old_files_aside_together() {
    for link in LINKS {
        let (dir, live) = swap_fixture();
        let staged = dir.join("staged");
        fs::write(&staged, "new").unwrap();
        let kept = swap_files(&live, &staged, link).unwrap();
        assert_eq!(fs::read_to_string(&live).unwrap(), "new");
        for suffix in ["", "-wal", "-shm", "-journal"] {
            assert_eq!(fs::read_to_string(with_suffix(&kept, suffix)).unwrap(), format!("old{suffix}"));
        }
        assert_eq!(fs::read_dir(&dir).unwrap().count(), 5, "新库旁边没有旧的 -wal、-shm、-journal");
        fs::remove_dir_all(dir).unwrap();
    }
}

#[test]
fn a_swap_that_fails_puts_every_file_back() {
    for link in LINKS {
        let (dir, live) = swap_fixture();
        let message = swap_files(&live, &dir.join("missing"), link).unwrap_err();
        assert!(message.contains("没有恢复") && message.contains("放回原位"), "{message}");
        for suffix in ["", "-wal", "-shm", "-journal"] {
            assert_eq!(fs::read_to_string(with_suffix(&live, suffix)).unwrap(), format!("old{suffix}"));
        }
        assert_eq!(fs::read_dir(&dir).unwrap().count(), 4, "没有多出来的文件");
        fs::remove_dir_all(dir).unwrap();
    }
}

/// 数据库目录写不进去：说清楚，坏库不动。
#[cfg(unix)]
#[test]
fn a_database_directory_without_write_permission_changes_nothing() {
    use std::os::unix::fs::PermissionsExt;
    let (test, id) = TestDb::with_backup();
    test.damage(Damage::Header);
    let broken = fs::read(test.live()).unwrap();
    drop(runtime_owner::acquire_runtime_owner_lock(&test.live()).unwrap());
    let dir = test.root.join("db");
    fs::set_permissions(&dir, fs::Permissions::from_mode(0o500)).unwrap();
    let writable_anyway = fs::write(dir.join("probe"), b"x").is_ok();
    let (_, outcome) = test.restore(&id);
    fs::set_permissions(&dir, fs::Permissions::from_mode(0o700)).unwrap();
    if writable_anyway {
        return; // root 不受权限限制
    }
    match outcome.unwrap().unwrap_err() {
        RestoreRefusal::NotReplaced(message) => assert!(message.contains("没有动"), "{message}"),
        other => panic!("{other:?}"),
    }
    test.assert_untouched(&broken);
}

#[test]
fn a_kept_file_never_overwrites_an_earlier_one() {
    let (dir, live) = swap_fixture();
    assert_eq!(kept_name(&live, "T"), dir.join("jobs.db.damaged-T"));
    // 只剩 `-wal` 占着名字也要避开。
    fs::write(dir.join("jobs.db.damaged-T-wal"), "earlier").unwrap();
    fs::write(dir.join("jobs.db.damaged-T-2"), "earlier").unwrap();
    assert_eq!(kept_name(&live, "T"), dir.join("jobs.db.damaged-T-3"));
    fs::remove_dir_all(dir).unwrap();
}
