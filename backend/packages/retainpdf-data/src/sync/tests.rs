//! 两台(或三台)模拟设备通过一个普通目录同步。

use std::fs;
use std::path::{Path, PathBuf};

use rusqlite::{params, Connection};

use super::folder::sha256_file;
use super::store::SYNC_FORMAT_VERSION;
use super::{SyncEngine, SyncReport};
use crate::db::Db;

pub(super) struct Device {
    pub(super) root: PathBuf,
    pub(super) db: Db,
    pub(super) engine: SyncEngine,
}

impl Device {
    pub(super) fn new(base: &Path, name: &str, folder: &Path) -> Self {
        let root = base.join(name);
        fs::create_dir_all(&root).unwrap();
        let root = fs::canonicalize(&root).unwrap();
        let db = Db::new(root.join("db").join("jobs.db"), root.clone());
        db.init().unwrap();
        let engine = SyncEngine::new(db.clone(), &root, folder, name).unwrap();
        Self { root, db, engine }
    }

    /// 同步文件夹在 WebDAV 上。
    fn webdav(base: &Path, name: &str, dav: &super::test_dav::TestDav, password: &str) -> Self {
        let root = base.join(name);
        fs::create_dir_all(&root).unwrap();
        let root = fs::canonicalize(&root).unwrap();
        let db = Db::new(root.join("db").join("jobs.db"), root.clone());
        db.init().unwrap();
        let engine = SyncEngine::with_backend(db.clone(), &root, webdav_backend(&root, dav, password), name).unwrap();
        Self { root, db, engine }
    }

    pub(super) fn conn(&self) -> Connection {
        let conn = Connection::open(self.root.join("db").join("jobs.db")).unwrap();
        conn.execute_batch("PRAGMA foreign_keys=ON;").unwrap();
        conn
    }

    pub(super) fn sync(&self) -> SyncReport {
        self.engine.run_cycle().unwrap()
    }

    pub(super) fn write(&self, relative: &str, bytes: &[u8]) {
        let path = self.root.join(relative);
        fs::create_dir_all(path.parent().unwrap()).unwrap();
        fs::write(path, bytes).unwrap();
    }

    pub(super) fn text(&self, sql: &str, key: &str) -> Option<String> {
        self.conn()
            .query_row(sql, params![key], |row| row.get::<_, Option<String>>(0))
            .ok()
            .flatten()
    }

    pub(super) fn count(&self, sql: &str) -> i64 {
        self.conn().query_row(sql, [], |row| row.get(0)).unwrap()
    }

    /// 一本书:上传、文档、任务(带产物登记、流水线记录与文件)。
    pub(super) fn add_book(&self, document_id: &str, job_id: &str, upload_id: &str, status: &str) {
        let root = self.root.to_string_lossy().to_string();
        self.write(&format!("uploads/{upload_id}/book.pdf"), b"%PDF source");
        self.write(&format!("documents/{document_id}/thumbnail.jpg"), b"jpeg");
        self.write(&format!("jobs/{job_id}/source/book.pdf"), b"%PDF source");
        self.write(&format!("jobs/{job_id}/ocr/normalized/document.v1.json"), br#"{"pages":[]}"#);
        self.write(&format!("jobs/{job_id}/translated/page-001.json"), br#"[{"t":"x"}]"#);
        self.write(&format!("jobs/{job_id}/rendered/book-translated.pdf"), b"%PDF translated");
        self.write(&format!("jobs/{job_id}/rendered/typst/book-overlays/book-overlay.pdf"), b"%PDF overlay");
        self.write(&format!("jobs/{job_id}/rendered/typst/cache/scratch.bin"), b"cache");
        self.write(&format!("jobs/{job_id}/artifacts/render_prewarm/prewarm.json"), b"{}");
        self.write(&format!("jobs/{job_id}/artifacts/render_prewarm/render_source_prewarm_manifest.json"), b"{\"blocks\":[]}");
        self.write(&format!("jobs/{job_id}/artifacts/{job_id}-layout.docx"), b"docx");
        let conn = self.conn();
        conn.execute(
            "INSERT INTO uploads(upload_id, filename, stored_path, bytes, page_count, uploaded_at, developer_mode, content_hash)
             VALUES(?1, 'book.pdf', ?2, 11, 3, '2026-10-01T00:00:00Z', 0, '')",
            params![upload_id, format!("uploads/{upload_id}/book.pdf")],
        )
        .unwrap();
        conn.execute_batch(&format!(
            "INSERT INTO library_items(item_id, item_type, created_at, updated_at)
                 VALUES('{document_id}', 'reference', '2026-10-01T00:00:00Z', '2026-10-01T00:00:00Z');
             INSERT INTO item_references(item_id, title, title_source, title_locked) VALUES('{document_id}', 'Book', 'user', 1);
             INSERT INTO item_files(file_id, item_id, source_filename, page_count, bytes, active_job_id, added_at, updated_at)
                 VALUES('{document_id}', '{document_id}', 'book.pdf', 3, 11, '{job_id}', '2026-10-01T00:00:00Z', '2026-10-01T00:00:00Z');"
        ))
        .unwrap();
        conn.execute(
            "INSERT INTO jobs(job_id, workflow, status, created_at, updated_at, upload_id, pid, command_json, request_json, log_tail_json, document_id)
             VALUES(?1, 'book', ?2, '2026-10-01T00:00:00Z', '2026-10-01T00:00:00Z', ?3, 4242, ?4, '{}', '[]', ?5)",
            params![
                job_id,
                status,
                upload_id,
                format!("[\"python\", \"--spec\", \"{root}/jobs/{job_id}/specs/translate.spec.json\"]"),
                document_id
            ],
        )
        .unwrap();
        for (key, path) in [
            ("source_pdf", format!("jobs/{job_id}/source/book.pdf")),
            ("translated_pdf", format!("jobs/{job_id}/rendered/book-translated.pdf")),
            ("typst_render_pdf", format!("jobs/{job_id}/rendered/typst/book-overlays/book-overlay.pdf")),
            ("job_root", format!("jobs/{job_id}")),
        ] {
            conn.execute(
                "INSERT INTO job_artifact_entries(job_id, artifact_key, artifact_group, artifact_kind, relative_path, content_type, ready, created_at, updated_at)
                 VALUES(?1, ?2, 'g', 'k', ?3, 'application/pdf', 1, 't', 't')",
                params![job_id, key, path],
            )
            .unwrap();
        }
        conn.execute(
            "INSERT INTO pipeline_attempts(job_id, attempt, generation, status, worker_id, created_at, updated_at)
             VALUES(?1, 1, 1, 'succeeded', 'w', 't', 't')",
            params![job_id],
        )
        .unwrap();
        conn.execute(
            "INSERT INTO pipeline_stages(job_id, attempt, stage_key, stage_order, generation, status, created_at, updated_at)
             VALUES(?1, 1, 'translate', 1, 1, 'succeeded', 't', 't')",
            params![job_id],
        )
        .unwrap();
        conn.execute(
            "INSERT INTO pipeline_units(job_id, attempt, stage_key, unit_key, unit_order, generation, status, page_index, page_hash, committed_at, updated_at)
             VALUES(?1, 1, 'translate', 'page-1', 1, 1, 'committed', 0, 'abc', 't', 't')",
            params![job_id],
        )
        .unwrap();
    }
}

/// 同步文件夹里所有文件包索引里的指纹(每出现一次算一次)。
fn pack_entries(folder: &Path) -> Vec<String> {
    let mut out = Vec::new();
    for device in fs::read_dir(folder.join("devices")).unwrap() {
        let changes = device.unwrap().path().join("changes");
        for segment in fs::read_dir(changes).into_iter().flatten() {
            for line in fs::read_to_string(segment.unwrap().path()).unwrap().lines() {
                let value: serde_json::Value = serde_json::from_str(line).unwrap();
                for entry in value.get("pack").and_then(|p| p.as_array()).into_iter().flatten() {
                    out.push(entry[0].as_str().unwrap().to_string());
                }
            }
        }
    }
    out
}

fn webdav_backend(root: &Path, dav: &super::test_dav::TestDav, password: &str) -> Box<dyn super::Backend> {
    let config = super::WebDavConfig {
        url: dav.url.clone(),
        username: "nas-user".into(),
        password: password.into(),
    };
    Box::new(super::WebDavBackend::new(&config, &root.join("sync-work")).unwrap().without_retry_pauses())
}

pub(super) fn setup(devices: &[&str]) -> (PathBuf, PathBuf, Vec<Device>) {
    let base = std::env::temp_dir().join(format!("retain-sync-test-{:016x}", fastrand::u64(..)));
    let folder = base.join("cloud").join("RetainPDF");
    fs::create_dir_all(&folder).unwrap();
    let list = devices.iter().map(|name| Device::new(&base, name, &folder)).collect();
    (base, folder, list)
}

pub(super) const DOC: &str = "d0c0000000000000000000000000000000000000000000000000000000000001";
pub(super) const JOB: &str = "20261001000000-aaaaaa";
pub(super) const UPLOAD: &str = "20261001000000-bbbbbb";

#[test]
fn a_book_arrives_whole_with_paths_rewritten_and_caches_left_behind() {
    let (base, folder, devices) = setup(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    a.add_book(DOC, JOB, UPLOAD, "succeeded");

    let sent = a.sync();
    assert_eq!(sent.exported, 3, "upload, document, job: {sent:?}");
    assert!(folder.join("format.json").is_file());

    let got = b.sync();
    assert_eq!((got.applied, got.pending), (3, 0), "{got:?}");
    assert_eq!(b.text("SELECT title FROM library_documents WHERE document_id = ?1", DOC).as_deref(), Some("Book"));
    assert_eq!(b.count("SELECT COUNT(*) FROM item_references WHERE title_source = 'user' AND title_locked = 1"), 1);
    assert_eq!(b.count("SELECT COUNT(*) FROM pipeline_units"), 1);
    assert_eq!(b.count("SELECT COUNT(*) FROM job_artifact_entries"), 4);
    // 进程号不跟过来;命令里的数据目录换成本机的。
    assert_eq!(b.text("SELECT CAST(pid AS TEXT) FROM jobs WHERE job_id = ?1", JOB), None);
    let command = b.text("SELECT command_json FROM jobs WHERE job_id = ?1", JOB).unwrap();
    assert!(command.contains(&format!("{}/jobs/{JOB}/specs", b.root.display())), "{command}");
    assert!(!command.contains(&a.root.to_string_lossy().to_string()));
    // 文件:原文、OCR、译文、成品、登记过的叠加层都在;渲染缓存与 Word 不带。
    for path in [
        format!("uploads/{UPLOAD}/book.pdf"),
        format!("documents/{DOC}/thumbnail.jpg"),
        format!("jobs/{JOB}/source/book.pdf"),
        format!("jobs/{JOB}/ocr/normalized/document.v1.json"),
        format!("jobs/{JOB}/translated/page-001.json"),
        format!("jobs/{JOB}/rendered/book-translated.pdf"),
        format!("jobs/{JOB}/rendered/typst/book-overlays/book-overlay.pdf"),
        format!("jobs/{JOB}/artifacts/render_prewarm/render_source_prewarm_manifest.json"),
    ] {
        assert_eq!(fs::read(b.root.join(&path)).unwrap(), fs::read(a.root.join(&path)).unwrap(), "{path}");
    }
    for path in [
        format!("jobs/{JOB}/rendered/typst/cache/scratch.bin"),
        format!("jobs/{JOB}/artifacts/render_prewarm/prewarm.json"),
        format!("jobs/{JOB}/artifacts/{JOB}-layout.docx"),
    ] {
        assert!(!b.root.join(&path).exists(), "{path} should stay behind");
    }
    // 同一份原文(上传与任务里各一份)只打包一次。
    let blob = sha256_file(&a.root.join(format!("uploads/{UPLOAD}/book.pdf"))).unwrap();
    assert_eq!(pack_entries(&folder).iter().filter(|sha| **sha == blob).count(), 1);

    // 收到的改动不会被当成本机改动再发出去;再跑也没有新东西。
    assert_eq!(b.count("SELECT COUNT(*) FROM sync_dirty"), 0);
    assert_eq!(b.sync().exported, 0);
    let again = a.sync();
    assert_eq!((again.exported, again.applied), (0, 0), "{again:?}");
    fs::remove_dir_all(base).unwrap();
}

#[test]
fn edits_to_different_fields_on_two_devices_both_survive() {
    let (base, _folder, devices) = setup(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    a.add_book(DOC, JOB, UPLOAD, "succeeded");
    a.sync();
    b.sync();

    a.conn().execute("UPDATE item_references SET title = 'Quantum Chemistry' WHERE item_id = ?1", params![DOC]).unwrap();
    std::thread::sleep(std::time::Duration::from_millis(5));
    b.conn().execute("UPDATE item_files SET reading_status = 'reading' WHERE file_id = ?1", params![DOC]).unwrap();
    a.sync();
    b.sync(); // 收到 a 的书名,保留自己的阅读状态,并把合并结果发出去
    a.sync();
    for device in [a, b] {
        assert_eq!(device.text("SELECT title FROM library_documents WHERE document_id = ?1", DOC).as_deref(), Some("Quantum Chemistry"));
        assert_eq!(device.text("SELECT reading_status FROM library_documents WHERE document_id = ?1", DOC).as_deref(), Some("reading"));
    }
    fs::remove_dir_all(base).unwrap();
}

#[test]
fn the_later_edit_of_the_same_field_wins_everywhere() {
    let (base, _folder, devices) = setup(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    a.add_book(DOC, JOB, UPLOAD, "succeeded");
    a.sync();
    b.sync();

    a.conn().execute("UPDATE item_references SET title = 'From A' WHERE item_id = ?1", params![DOC]).unwrap();
    std::thread::sleep(std::time::Duration::from_millis(5));
    b.conn().execute("UPDATE item_references SET title = 'From B' WHERE item_id = ?1", params![DOC]).unwrap();
    // 先后顺序故意反过来:晚改的 b 先同步。
    b.sync();
    a.sync();
    b.sync();
    a.sync();
    for device in [a, b] {
        assert_eq!(device.text("SELECT title FROM library_documents WHERE document_id = ?1", DOC).as_deref(), Some("From B"));
    }
    fs::remove_dir_all(base).unwrap();
}

#[test]
fn a_deleted_book_goes_away_everywhere_and_stays_away() {
    let (base, _folder, devices) = setup(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    a.add_book(DOC, JOB, UPLOAD, "succeeded");
    a.sync();
    b.sync();
    // b 上生成的渲染缓存(不同步的东西)也要随任务删掉。
    b.write(&format!("jobs/{JOB}/rendered/typst/cache/local.bin"), b"cache");

    let conn = a.conn();
    conn.execute("DELETE FROM jobs WHERE job_id = ?1", params![JOB]).unwrap();
    conn.execute("DELETE FROM uploads WHERE upload_id = ?1", params![UPLOAD]).unwrap();
    conn.execute("DELETE FROM library_items WHERE item_id = ?1", params![DOC]).unwrap();
    fs::remove_dir_all(a.root.join("jobs").join(JOB)).unwrap();
    let sent = a.sync();
    assert_eq!(sent.exported, 3, "{sent:?}");

    let got = b.sync();
    assert_eq!(got.deleted, 3, "{got:?}");
    assert_eq!(b.count("SELECT COUNT(*) FROM library_documents"), 0);
    assert_eq!(b.count("SELECT COUNT(*) FROM jobs"), 0);
    assert_eq!(b.count("SELECT COUNT(*) FROM pipeline_units"), 0);
    assert!(!b.root.join("jobs").join(JOB).exists());
    assert!(!b.root.join("uploads").join(UPLOAD).exists());
    assert!(!b.root.join("documents").join(DOC).exists());
    // 不会复活。
    assert_eq!(b.sync().exported, 0);
    a.sync();
    assert_eq!(a.count("SELECT COUNT(*) FROM library_documents"), 0);
    fs::remove_dir_all(base).unwrap();
}

#[test]
fn a_change_waits_until_its_files_arrive() {
    let (base, folder, devices) = setup(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    a.add_book(DOC, JOB, UPLOAD, "succeeded");
    a.sync();
    // 网盘还没把文件包搬过来(改动记录段已经到了)。
    let pack = folder
        .join("devices")
        .join(a.engine.device_id().unwrap())
        .join("packs")
        .join("00000001.pack");
    let hidden = folder.join("hidden-pack");
    fs::rename(&pack, &hidden).unwrap();

    let first = b.sync();
    assert_eq!((first.parked, first.pending), (3, 3), "{first:?}");
    assert_eq!(b.count("SELECT COUNT(*) FROM jobs"), 0);
    assert!(!b.root.join(format!("jobs/{JOB}/source/book.pdf")).exists(), "nothing written before all files are there");

    fs::rename(&hidden, &pack).unwrap();
    let second = b.sync();
    assert_eq!((second.applied, second.pending), (3, 0), "{second:?}");
    assert_eq!(b.count("SELECT COUNT(*) FROM jobs"), 1);
    assert!(b.root.join(format!("jobs/{JOB}/translated/page-001.json")).is_file());
    fs::remove_dir_all(base).unwrap();
}

#[test]
fn running_jobs_are_sent_once_they_end() {
    let (base, _folder, devices) = setup(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    a.add_book(DOC, JOB, UPLOAD, "running");
    a.sync();
    b.sync();
    assert_eq!(b.count("SELECT COUNT(*) FROM library_documents"), 1);
    assert_eq!(b.count("SELECT COUNT(*) FROM jobs"), 0);

    a.conn().execute("UPDATE jobs SET status = 'succeeded' WHERE job_id = ?1", params![JOB]).unwrap();
    a.sync();
    b.sync();
    assert_eq!(b.count("SELECT COUNT(*) FROM jobs"), 1);
    fs::remove_dir_all(base).unwrap();
}

#[test]
fn half_written_segments_and_malicious_paths_are_not_applied() {
    let (base, folder, devices) = setup(&["a", "b"]);
    let b = &devices[1];
    b.sync();
    let device = "00000000000000ff";
    let changes = folder.join("devices").join(device).join("changes");
    fs::create_dir_all(&changes).unwrap();
    let evil = serde_json::json!({
        "kind": "upload", "key": "x1", "clock": "1790000000000-000000-00000000000000ff", "device": device,
        "rows": {"uploads": [{"upload_id": "x1", "filename": "f", "stored_path": "uploads/x1/f",
            "bytes": 1, "page_count": 1, "uploaded_at": "t", "developer_mode": 0}]},
        "files": [{"path": "../../outside.txt", "sha256": "a".repeat(64), "size": 1}]
    });
    // 第一段没有结束标记:还没同步完整,不读。
    fs::write(changes.join("00000001.jsonl"), format!("{evil}\n")).unwrap();
    let first = b.sync();
    assert_eq!((first.applied, first.rejected), (0, 0), "{first:?}");
    assert_eq!(b.db.sync_cursor(device).unwrap(), 0);
    // 补上结束标记:读到了,但路径越界,整条丢弃。
    fs::write(changes.join("00000001.jsonl"), format!("{evil}\n{{\"segment_end\":1}}\n")).unwrap();
    let second = b.sync();
    assert_eq!((second.applied, second.rejected), (0, 1), "{second:?}");
    assert_eq!(b.count("SELECT COUNT(*) FROM uploads"), 0);
    assert!(!base.join("outside.txt").exists());
    fs::remove_dir_all(base).unwrap();
}

#[test]
fn rows_pointing_outside_the_data_directory_are_not_applied() {
    let (base, folder, devices) = setup(&["a", "b"]);
    let b = &devices[1];
    b.sync();
    let device = "00000000000000fe";
    let changes = folder.join("devices").join(device).join("changes");
    fs::create_dir_all(&changes).unwrap();
    // 文件清单是空的、路径列指到数据目录外：以前会照收，下载接口就会把本机这个文件发出去。
    let lines: Vec<String> = ["/etc/passwd", "{{data_root}}/../outside.txt", "uploads/../../outside.txt"]
        .iter()
        .enumerate()
        .map(|(i, stored)| {
            serde_json::json!({
                "kind": "upload", "key": format!("x{i}"), "clock": format!("179000000000{i}-000000-{device}"), "device": device,
                "rows": {"uploads": [{"upload_id": format!("x{i}"), "filename": "f", "stored_path": stored,
                    "bytes": 1, "page_count": 1, "uploaded_at": "t", "developer_mode": 0}]},
                "files": []
            })
            .to_string()
        })
        .collect();
    fs::write(changes.join("00000001.jsonl"), format!("{}\n{{\"segment_end\":{}}}\n", lines.join("\n"), lines.len())).unwrap();
    let report = b.sync();
    assert_eq!((report.applied, report.rejected), (0, 3), "{report:?}");
    assert_eq!(b.count("SELECT COUNT(*) FROM uploads"), 0);
    fs::remove_dir_all(base).unwrap();
}

#[test]
fn artifact_manifests_are_checked_for_paths_outside_the_data_directory() {
    use super::files::path_outside_data_root;
    let rows = |artifacts: serde_json::Value| -> crate::db::sync::SyncRows {
        serde_json::from_value(serde_json::json!({
            "artifacts": [{"job_id": "j", "artifacts_json": artifacts.to_string()}]
        }))
        .unwrap()
    };
    let fine = rows(serde_json::json!({
        "job_root": "jobs/j", "output_pdf": "{{data_root}}/jobs/j/rendered/out.pdf",
        "trace_id": "abc", "previous_finished_at": "2026-10-24T00:00:00Z"
    }));
    assert_eq!(path_outside_data_root(&fine), None);
    for evil in ["/Users/someone/.ssh/id_rsa", "jobs/j/../../../etc/passwd", "C:\\Windows\\win.ini"] {
        let found = path_outside_data_root(&rows(serde_json::json!({"output_pdf": evil})));
        assert!(found.is_some(), "{evil}");
    }
    let nested = rows(serde_json::json!({
        "ocr_provider_diagnostics": {"artifacts": {"layout_json": "/etc/hosts"}}
    }));
    assert!(path_outside_data_root(&nested).is_some());
}

#[test]
fn a_rerendered_job_replaces_its_files_on_the_other_device() {
    let (base, _folder, devices) = setup(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    a.add_book(DOC, JOB, UPLOAD, "succeeded");
    a.sync();
    b.sync();
    // 在 a 上重新渲染:成品换了名字和内容,登记跟着换。
    fs::remove_file(a.root.join(format!("jobs/{JOB}/rendered/book-translated.pdf"))).unwrap();
    a.write(&format!("jobs/{JOB}/rendered/book-v2-translated.pdf"), b"%PDF translated v2");
    a.conn()
        .execute(
            "UPDATE job_artifact_entries SET relative_path = ?2 WHERE job_id = ?1 AND artifact_key = 'translated_pdf'",
            params![JOB, format!("jobs/{JOB}/rendered/book-v2-translated.pdf")],
        )
        .unwrap();
    a.sync();
    let got = b.sync();
    assert_eq!((got.applied, got.files_written, got.files_removed), (1, 1, 1), "{got:?}");
    assert_eq!(fs::read(b.root.join(format!("jobs/{JOB}/rendered/book-v2-translated.pdf"))).unwrap(), b"%PDF translated v2");
    assert!(!b.root.join(format!("jobs/{JOB}/rendered/book-translated.pdf")).exists());
    // 原文同时被上传和任务管理着,任务的变化不会把它删掉。
    assert!(b.root.join(format!("uploads/{UPLOAD}/book.pdf")).is_file());
    fs::remove_dir_all(base).unwrap();
}

#[test]
fn an_edit_made_after_a_delete_brings_the_item_back_an_older_one_does_not() {
    let (base, _folder, devices) = setup(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    let collection = "col-1";
    let create = |device: &Device| {
        device
            .conn()
            .execute(
                "INSERT INTO collections(collection_id, name, created_at) VALUES(?1, 'Reading list', 't')",
                params![collection],
            )
            .unwrap();
    };
    create(a);
    a.sync();
    b.sync();
    // b 先改名,a 后删:删除更晚,改名被删除盖过。
    b.conn().execute("UPDATE collections SET name = 'Old edit' WHERE collection_id = ?1", params![collection]).unwrap();
    std::thread::sleep(std::time::Duration::from_millis(5));
    a.conn().execute("DELETE FROM collections WHERE collection_id = ?1", params![collection]).unwrap();
    b.sync();
    a.sync();
    b.sync();
    for device in [a, b] {
        assert_eq!(device.count("SELECT COUNT(*) FROM collections"), 0);
    }
    // 删除之后 b 又建了回来(同一个编号):更晚,保留。
    std::thread::sleep(std::time::Duration::from_millis(5));
    create(b);
    b.sync();
    a.sync();
    for device in [a, b] {
        assert_eq!(device.count("SELECT COUNT(*) FROM collections"), 1);
    }
    fs::remove_dir_all(base).unwrap();
}

/// 书库在各设备上看到的样子(比较用)。
fn library_snapshot(device: &Device) -> Vec<String> {
    let conn = device.conn();
    let mut out = Vec::new();
    for sql in [
        "SELECT document_id || ':' || title || ':' || reading_status FROM library_documents ORDER BY 1",
        "SELECT collection_id || ':' || name FROM collections ORDER BY 1",
        "SELECT collection_id || ':' || item_id FROM collection_items ORDER BY 1",
        "SELECT glossary_id || ':' || name FROM glossaries ORDER BY 1",
        "SELECT job_id FROM jobs ORDER BY 1",
    ] {
        let mut stmt = conn.prepare(sql).unwrap();
        let rows = stmt.query_map([], |row| row.get::<_, String>(0)).unwrap();
        out.extend(rows.map(Result::unwrap));
        out.push("--".into());
    }
    out
}

#[test]
fn three_devices_converge_whatever_the_order_of_edits_and_syncs() {
    // 每个种子随机走 40 步，一个要几秒：平时跑 2 个，要多跑设 RETAINPDF_SYNC_CONVERGENCE_SEEDS（以前固定 6 个）
    let seeds = std::env::var("RETAINPDF_SYNC_CONVERGENCE_SEEDS").ok().and_then(|v| v.parse::<u64>().ok()).unwrap_or(2).max(1);
    for seed in 1..=seeds {
        let (base, _folder, devices) = setup(&["a", "b", "c"]);
        let mut rng = fastrand::Rng::with_seed(seed);
        devices[0].add_book(DOC, JOB, UPLOAD, "succeeded");
        devices[0].sync();
        devices[0]
            .conn()
            .execute("INSERT INTO collections(collection_id, name, created_at) VALUES('col-1', 'C', 't')", [])
            .unwrap();
        devices[0].sync();
        for device in &devices[1..] {
            device.sync();
        }
        for step in 0..40 {
            let device = &devices[rng.usize(..devices.len())];
            let conn = device.conn();
            let has_doc: i64 = conn.query_row("SELECT COUNT(*) FROM library_documents", [], |r| r.get(0)).unwrap();
            let has_col: i64 = conn.query_row("SELECT COUNT(*) FROM collections", [], |r| r.get(0)).unwrap();
            match rng.u8(..7) {
                0 if has_doc > 0 => {
                    conn.execute("UPDATE item_references SET title = ?1", params![format!("t{step}")]).unwrap();
                }
                1 if has_doc > 0 => {
                    conn.execute("UPDATE item_files SET reading_status = ?1", params![format!("s{step}")]).unwrap();
                }
                2 if has_doc > 0 && has_col > 0 => {
                    conn.execute(
                        "INSERT OR IGNORE INTO collection_items(collection_id, item_id, added_at) VALUES('col-1', ?1, 't')",
                        params![DOC],
                    )
                    .unwrap();
                }
                3 => {
                    conn.execute("DELETE FROM collection_items", []).unwrap();
                }
                4 if has_col > 0 => {
                    conn.execute("UPDATE collections SET name = ?1", params![format!("c{step}")]).unwrap();
                }
                5 => {
                    // 术语表（以前这一步是收藏，2026-11-20 收藏表删了）
                    conn.execute(
                        "INSERT INTO glossaries(glossary_id, name, entries_json, created_at, updated_at)
                         VALUES(?1, ?2, '[]', 't', 't')
                         ON CONFLICT(glossary_id) DO UPDATE SET name = excluded.name",
                        params![format!("glossary-{}", rng.u8(..3)), format!("g{step}")],
                    )
                    .unwrap();
                }
                _ => {
                    drop(conn);
                    device.sync();
                }
            }
            // 制造同一毫秒内与跨毫秒的改动。
            if rng.bool() {
                std::thread::sleep(std::time::Duration::from_millis(2));
            }
        }
        // 都安静下来:每台设备轮流同步,直到一整圈没有任何新东西。
        for _ in 0..10 {
            let mut quiet = true;
            for device in &devices {
                let report = device.sync();
                if report.exported + report.applied > 0 {
                    quiet = false;
                }
            }
            if quiet {
                break;
            }
        }
        let first = library_snapshot(&devices[0]);
        for device in &devices[1..] {
            assert_eq!(library_snapshot(device), first, "seed {seed}");
        }
        for device in &devices {
            assert_eq!(device.db.sync_pending().unwrap().len(), 0, "seed {seed}: nothing left waiting");
        }
        fs::remove_dir_all(base).unwrap();
    }
}

/// 把整个数据目录复制到另一处(换电脑最常见的做法),在那里打开。
pub(super) fn copy_device(from: &Device, base: &Path, name: &str, folder: &Path) -> Device {
    let root = base.join(name);
    let status = std::process::Command::new("cp").arg("-R").arg(&from.root).arg(&root).status().unwrap();
    assert!(status.success());
    let root = fs::canonicalize(&root).unwrap();
    let db = Db::new(root.join("db").join("jobs.db"), root.clone());
    db.init().unwrap();
    let engine = SyncEngine::new(db.clone(), &root, folder, name).unwrap();
    Device { root, db, engine }
}

#[test]
fn a_copied_data_directory_becomes_a_new_device_and_both_keep_syncing() {
    let (base, folder, devices) = setup(&["a"]);
    let a = &devices[0];
    a.add_book(DOC, JOB, UPLOAD, "succeeded");
    a.sync();
    let a_id = a.engine.device_id().unwrap();
    let copy = copy_device(a, &base, "a-copy", &folder);
    // 复制之后原设备又改了一次(写了新的一段)。
    a.conn().execute("UPDATE item_references SET title = 'After copy' WHERE item_id = ?1", params![DOC]).unwrap();
    a.sync();

    let first = copy.sync();
    assert!(first.device_renewed, "{first:?}");
    assert_ne!(copy.engine.device_id().unwrap(), a_id);
    // 原设备复制之后写的那段照样读到。
    assert_eq!(copy.text("SELECT title FROM library_documents WHERE document_id = ?1", DOC).as_deref(), Some("After copy"));
    // 两台设备各写各的目录,之后的改动互相都收得到。
    copy.conn().execute("UPDATE item_files SET reading_status = 'reading' WHERE file_id = ?1", params![DOC]).unwrap();
    copy.sync();
    a.sync();
    assert_eq!(a.text("SELECT reading_status FROM library_documents WHERE document_id = ?1", DOC).as_deref(), Some("reading"));
    assert!(!copy.sync().device_renewed);
    fs::remove_dir_all(base).unwrap();
}

#[test]
fn switching_to_another_sync_folder_sends_the_whole_library_again() {
    let (base, folder, devices) = setup(&["a"]);
    let a = &devices[0];
    a.add_book(DOC, JOB, UPLOAD, "succeeded");
    assert_eq!(a.sync().exported, 3);
    let other = base.join("cloud").join("Another");
    let moved = SyncEngine::new(a.db.clone(), &a.root, &other, "a").unwrap();
    let report = moved.run_cycle().unwrap();
    assert!(report.folder_changed);
    assert_eq!(report.exported, 3, "{report:?}");
    // 同一个文件夹换了路径(比如网盘目录改了名):不算换文件夹。
    let renamed = base.join("cloud").join("Renamed");
    fs::rename(&other, &renamed).unwrap();
    let again = SyncEngine::new(a.db.clone(), &a.root, &renamed, "a").unwrap().run_cycle().unwrap();
    assert!(!again.folder_changed);
    assert_eq!(again.exported, 0);
    let _ = folder;
    fs::remove_dir_all(base).unwrap();
}

#[test]
fn over_webdav_a_book_arrives_with_few_requests_and_edits_merge() {
    let base = std::env::temp_dir().join(format!("retain-sync-dav-{:016x}", fastrand::u64(..)));
    let dav = super::test_dav::TestDav::start(&base.join("server"), "nas-user", "secret");
    let a = Device::webdav(&base, "a", &dav, "secret");
    let b = Device::webdav(&base, "b", &dav, "secret");
    a.add_book(DOC, JOB, UPLOAD, "succeeded");

    let before = dav.count();
    let sent = a.sync();
    let send_requests = dav.count() - before;
    assert_eq!(sent.exported, 3, "{sent:?}");
    // 文件打成一个包:请求数与文件个数无关。
    assert!(send_requests <= 16, "first send took {send_requests} requests");

    let before = dav.count();
    let got = b.sync();
    let receive_requests = dav.count() - before;
    assert_eq!((got.applied, got.pending), (3, 0), "{got:?}");
    assert!(receive_requests <= 16, "first receive took {receive_requests} requests");
    for path in [
        format!("uploads/{UPLOAD}/book.pdf"),
        format!("jobs/{JOB}/translated/page-001.json"),
        format!("jobs/{JOB}/rendered/book-translated.pdf"),
    ] {
        assert_eq!(fs::read(b.root.join(&path)).unwrap(), fs::read(a.root.join(&path)).unwrap(), "{path}");
    }
    // 下载缓存用完即删。
    assert!(fs::read_dir(b.root.join("sync-work")).map_or(true, |mut d| d.next().is_none()));

    // 没有变化的一轮只要几个请求。
    let before = dav.count();
    let idle = a.sync();
    assert_eq!((idle.exported, idle.applied), (0, 0));
    assert!(dav.count() - before <= 4, "idle cycle took {} requests", dav.count() - before);

    a.conn().execute("UPDATE item_references SET title = 'Over WebDAV' WHERE item_id = ?1", params![DOC]).unwrap();
    std::thread::sleep(std::time::Duration::from_millis(5));
    b.conn().execute("UPDATE item_files SET reading_status = 'reading' WHERE file_id = ?1", params![DOC]).unwrap();
    a.sync();
    b.sync();
    a.sync();
    for device in [&a, &b] {
        assert_eq!(device.text("SELECT title FROM library_documents WHERE document_id = ?1", DOC).as_deref(), Some("Over WebDAV"));
        assert_eq!(device.text("SELECT reading_status FROM library_documents WHERE document_id = ?1", DOC).as_deref(), Some("reading"));
    }
    // 写进 WebDAV 的段文件没有留下临时名。
    let leftovers: Vec<_> = fs::read_dir(dav.root.join("dav/retainpdf/devices").join(a.engine.device_id().unwrap()).join("changes"))
        .unwrap()
        .map(|e| e.unwrap().file_name().to_string_lossy().to_string())
        .filter(|name| name.contains(".tmp-"))
        .collect();
    assert!(leftovers.is_empty(), "{leftovers:?}");
    fs::remove_dir_all(base).unwrap();
}

#[test]
fn a_wrong_webdav_password_says_so_and_the_probe_checks_read_write_delete() {
    let base = std::env::temp_dir().join(format!("retain-sync-dav-{:016x}", fastrand::u64(..)));
    let dav = super::test_dav::TestDav::start(&base.join("server"), "nas-user", "secret");
    let wrong = Device::webdav(&base, "wrong", &dav, "not-the-password");
    let error = wrong.engine.run_cycle().unwrap_err();
    assert!(format!("{error:#}").contains("账号或密码不对"), "{error:#}");
    let right = Device::webdav(&base, "right", &dav, "secret");
    right.engine.probe().unwrap();
    // 探针不留痕迹。
    let left: Vec<_> = fs::read_dir(dav.root.join("dav/retainpdf")).unwrap().map(|e| e.unwrap().file_name()).collect();
    assert!(left.iter().all(|name| !name.to_string_lossy().starts_with(".probe")), "{left:?}");
    fs::remove_dir_all(base).unwrap();
}

#[test]
fn an_interrupted_webdav_download_resumes_instead_of_starting_over() {
    use std::sync::atomic::Ordering;
    let base = std::env::temp_dir().join(format!("retain-sync-dav-{:016x}", fastrand::u64(..)));
    let dav = super::test_dav::TestDav::start(&base.join("server"), "nas-user", "secret");
    let a = Device::webdav(&base, "a", &dav, "secret");
    let b = Device::webdav(&base, "b", &dav, "secret");
    a.add_book(DOC, JOB, UPLOAD, "succeeded");
    a.sync();

    // 断一次:同一轮里接着下完。
    dav.cut_downloads.store(1, Ordering::SeqCst);
    let got = b.sync();
    assert_eq!((got.applied, got.pending), (3, 0), "{got:?}");
    assert_eq!(dav.ranged.load(Ordering::SeqCst), 1, "the retry continued where it stopped");

    // 一直断:这一轮不报错,改动在等待区;下一轮从已下的部分接着下。
    let c = Device::webdav(&base, "c", &dav, "secret");
    dav.cut_downloads.store(100, Ordering::SeqCst);
    let first = c.sync();
    assert_eq!((first.applied, first.pending), (0, 3), "{first:?}");
    assert_eq!(c.count("SELECT COUNT(*) FROM jobs"), 0);
    dav.cut_downloads.store(0, Ordering::SeqCst);
    let ranged_before = dav.ranged.load(Ordering::SeqCst);
    let second = c.sync();
    assert_eq!((second.applied, second.pending), (3, 0), "{second:?}");
    assert!(dav.ranged.load(Ordering::SeqCst) > ranged_before, "resumed from the partial download");
    assert_eq!(fs::read(c.root.join(format!("jobs/{JOB}/rendered/book-translated.pdf"))).unwrap(), b"%PDF translated");
    // 续传用的半截文件下完就清掉。
    assert!(!c.root.join("sync-work").join("webdav-partial").exists());
    fs::remove_dir_all(base).unwrap();
}

#[test]
fn dropped_webdav_connections_are_retried_within_the_cycle() {
    use std::sync::atomic::Ordering;
    let base = std::env::temp_dir().join(format!("retain-sync-dav-{:016x}", fastrand::u64(..)));
    let dav = super::test_dav::TestDav::start(&base.join("server"), "nas-user", "secret");
    let a = Device::webdav(&base, "a", &dav, "secret");
    let b = Device::webdav(&base, "b", &dav, "secret");
    a.add_book(DOC, JOB, UPLOAD, "succeeded");
    a.sync();
    b.sync();
    // 之后两轮里,各有几个请求连接直接断开:不影响结果。
    a.conn().execute("UPDATE item_references SET title = 'Flaky' WHERE item_id = ?1", params![DOC]).unwrap();
    dav.drop_requests.store(2, Ordering::SeqCst);
    let sent = a.engine.run_cycle().expect("a dropped connection is retried");
    assert_eq!(sent.exported, 1);
    dav.drop_requests.store(2, Ordering::SeqCst);
    let got = b.engine.run_cycle().expect("a dropped connection is retried");
    assert_eq!(got.applied, 1);
    assert_eq!(b.text("SELECT title FROM library_documents WHERE document_id = ?1", DOC).as_deref(), Some("Flaky"));
    fs::remove_dir_all(base).unwrap();
}

impl Device {
    /// 术语表和书名建议（同步第三期加的种类里还留着的；对话、截图、AI 计算、AI 改文档 2026-11-20 删了）。
    fn add_glossary_and_suggestion(&self) {
        self.conn()
            .execute_batch(&format!(
                "INSERT INTO glossaries(glossary_id, name, entries_json, created_at, updated_at)
                     VALUES('glossary-1', '化学', '[{{\"source\":\"ligand\",\"target\":\"配体\"}}]', 't', 't');
                 INSERT INTO item_title_suggestions(suggestion_id, item_id, artifact_sha256, candidates_json,
                         selected_title, created_at, updated_at)
                     VALUES('sug-1', '{DOC}', '{zero}', '[]', 'Book', 't', 't');",
                zero = "0".repeat(64),
            ))
            .unwrap();
    }
}

#[test]
fn glossaries_and_title_suggestions_arrive() {
    let (base, _folder, devices) = setup(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    a.add_book(DOC, JOB, UPLOAD, "succeeded");
    a.add_glossary_and_suggestion();
    let sent = a.sync();
    // 上传、书（含书名建议）、任务、术语表。
    assert_eq!(sent.exported, 4, "{sent:?}");
    let got = b.sync();
    assert_eq!((got.applied, got.pending), (4, 0), "{got:?}");
    assert_eq!(b.text("SELECT name FROM glossaries WHERE glossary_id = ?1", "glossary-1").as_deref(), Some("化学"));
    assert_eq!(b.count("SELECT COUNT(*) FROM item_title_suggestions"), 1);
    fs::remove_dir_all(base).unwrap();
}

#[test]
fn a_device_that_synced_before_phase_three_sends_its_existing_glossaries() {
    let (base, _folder, devices) = setup(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    a.add_book(DOC, JOB, UPLOAD, "succeeded");
    a.add_glossary_and_suggestion();
    // 模拟第三期之前:术语表没有触发器(改动没记下),登记标记还是旧写法。
    a.conn().execute_batch("DELETE FROM sync_dirty WHERE kind NOT IN ('upload', 'document', 'job');").unwrap();
    a.db.sync_state_set("seeded", "1").unwrap();
    let sent = a.sync();
    assert_eq!(sent.exported, 4, "{sent:?}");
    let got = b.sync();
    assert_eq!((got.applied, got.pending), (4, 0), "{got:?}");
    assert_eq!(b.text("SELECT name FROM glossaries WHERE glossary_id = ?1", "glossary-1").as_deref(), Some("化学"));
    // 登记过一次就不再重来。
    assert_eq!(a.sync().exported, 0);
    fs::remove_dir_all(base).unwrap();
}

#[test]
fn retired_kinds_from_an_older_device_are_ignored_not_parked() {
    // 收藏、对话、截图、AI 计算、AI 改文档 2026-11-20 删了：旧版本设备还会发来，当过时改动忽略，不存着等「新版本」
    let (base, folder, devices) = setup(&["a", "b"]);
    let b = &devices[1];
    b.sync();
    let device = "00000000000000ef";
    let changes = folder.join("devices").join(device).join("changes");
    fs::create_dir_all(&changes).unwrap();
    let old = serde_json::json!({
        "kind": "conversation", "key": "conv-1", "clock": "1790000000000-000000-00000000000000ef", "device": device,
        "rows": {"ai_conversations": [{"conversation_id": "conv-1"}]}, "files": []
    });
    fs::write(changes.join("00000001.jsonl"), format!("{old}\n{{\"segment_end\":1}}\n")).unwrap();
    let got = b.sync();
    assert_eq!((got.rejected, got.parked, got.pending), (0, 0, 0), "{got:?}");
    fs::remove_dir_all(base).unwrap();
}

/// 书的文件行在写入别的设备的改动时按主键覆盖，不先删：先删会把本机挂在文件下面的译文版本（不同步）连带删掉。
#[test]
fn edits_from_another_device_keep_this_devices_translation_versions() {
    let (base, _folder, devices) = setup(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    a.add_book(DOC, JOB, UPLOAD, "succeeded");
    a.sync();
    b.sync();
    b.conn()
        .execute_batch(&format!(
            "INSERT INTO translation_versions(version_id, document_id, created_at) VALUES('tv-b', '{DOC}', 't');
             UPDATE item_files SET chosen_version_id = 'tv-b' WHERE file_id = '{DOC}';
             INSERT INTO reader_ink_strokes(document_id, stroke_id, page, pane, translation_version_id, tool, color, width, points_json, drawn_at)
             VALUES('{DOC}', 's1', 1, 'translated', 'tv-b', 'pen', 'danger', 0.0035, '[[0.1,0.2]]', 1);
             INSERT INTO study_word_clicks(click_id, document_id, lemma, word, zh, kind, page, block_id, clicked_at)
             VALUES('c1', '{DOC}', 'derive', 'derive', '推导', 'general', 1, 'p001-b0001', 1);"
        ))
        .unwrap();
    assert_eq!(b.sync().exported, 0, "选哪份译文只在本机，不发");
    a.conn().execute("UPDATE item_references SET title = 'Renamed on A' WHERE item_id = ?1", params![DOC]).unwrap();
    a.conn().execute("UPDATE item_files SET reading_status = 'reading' WHERE file_id = ?1", params![DOC]).unwrap();
    a.sync();
    let got = b.sync();
    assert_eq!((got.applied, got.pending), (1, 0), "{got:?}");
    assert_eq!(b.text("SELECT title FROM library_documents WHERE document_id = ?1", DOC).as_deref(), Some("Renamed on A"));
    assert_eq!(b.text("SELECT reading_status FROM library_documents WHERE document_id = ?1", DOC).as_deref(), Some("reading"));
    assert_eq!(b.count("SELECT COUNT(*) FROM translation_versions"), 1);
    assert_eq!(b.text("SELECT chosen_version_id FROM item_files WHERE file_id = ?1", DOC).as_deref(), Some("tv-b"));
    // 手写笔迹也只在本机：别处改了书，这台上画的和它记着的译文版本都还在
    assert_eq!(b.text("SELECT translation_version_id FROM reader_ink_strokes WHERE document_id = ?1", DOC).as_deref(), Some("tv-b"));
    assert_eq!(a.count("SELECT COUNT(*) FROM reader_ink_strokes"), 0);
    // 学习版的点击记录一样：只在本机，还连着这本书
    assert_eq!(b.count("SELECT COUNT(*) FROM study_word_clicks WHERE document_id IS NOT NULL"), 1);
    assert_eq!(a.count("SELECT COUNT(*) FROM study_word_clicks"), 0);
    fs::remove_dir_all(base).unwrap();
}

/// 标签单独同步，书上打的标签跟着书走；同名标签两边是同一个；删标签两边都去掉。
#[test]
fn tags_and_the_tags_on_a_book_arrive_and_a_deleted_tag_goes_away() {
    let (base, _folder, devices) = setup(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    a.add_book(DOC, JOB, UPLOAD, "succeeded");
    a.sync();
    b.sync();
    let (tag, _) = a.db.create_tag("Quantum", "#112233", "local").unwrap();
    a.db.set_document_tags(DOC, &[tag.tag_id.clone()]).unwrap();
    let sent = a.sync();
    assert_eq!(sent.exported, 2, "标签、书: {sent:?}");
    let got = b.sync();
    assert_eq!((got.applied, got.pending), (2, 0), "{got:?}");
    let tags = b.db.get_document(DOC).unwrap().tags;
    assert_eq!(tags.len(), 1);
    assert_eq!((tags[0].name.as_str(), tags[0].color.as_str()), ("Quantum", "#112233"));
    // 两台设备各自建同名标签：编号一样，是同一个。
    assert_eq!(b.db.create_tag("quantum", "", "local").unwrap(), (b.db.get_tag(&tag.tag_id).unwrap().unwrap(), false));

    a.db.delete_tag(&tag.tag_id).unwrap();
    a.sync();
    b.sync();
    assert!(b.db.get_tag(&tag.tag_id).unwrap().is_none());
    assert!(b.db.get_document(DOC).unwrap().tags.is_empty());
    fs::remove_dir_all(base).unwrap();
}

/// v36 以前的设备发来的书（`documents` 一行 + 书名状态）按现在的表写入，逐字段合并照旧：
/// 它只改了书名和作者，本机后改的阅读状态留着。
#[test]
fn a_book_from_a_device_before_library_items_is_rewritten_and_merged_by_field() {
    let (base, folder, devices) = setup(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    a.add_book(DOC, JOB, UPLOAD, "succeeded");
    a.sync();
    b.sync();
    b.conn().execute("UPDATE item_files SET reading_status = 'reading' WHERE file_id = ?1", params![DOC]).unwrap();
    b.sync();
    let device = "00000000000000ed";
    let (old, new) = ("1700000000000-000000-00000000000000ed", "1990000000000-000000-00000000000000ed");
    let mut clocks = serde_json::Map::new();
    for field in [
        "documents.document_id", "documents.source_filename", "documents.page_count", "documents.bytes",
        "documents.active_job_id", "documents.reading_status", "documents.added_at", "documents.updated_at",
        "documents.owner_user_id", "document_title_state", "document_metadata_suggestions", "$files",
    ] {
        clocks.insert(field.into(), old.into());
    }
    clocks.insert("documents.title".into(), new.into());
    clocks.insert("documents.authors_json".into(), new.into());
    let record = serde_json::json!({
        "kind": "document", "key": DOC, "clock": new, "device": device, "files": [], "clocks": clocks,
        "rows": {
            "documents": [{"document_id": DOC, "title": "From an old device", "authors_json": "[\"Ada Lovelace\"]",
                "year": null, "doi": "", "source_filename": "book.pdf", "page_count": 3, "bytes": 11,
                "active_job_id": JOB, "reading_status": "unread", "added_at": "2026-10-01T00:00:00Z",
                "last_opened_at": null, "updated_at": "2026-10-02T00:00:00Z", "active_version_id": null,
                "owner_user_id": "local"}],
            "document_title_state": [{"document_id": DOC, "source": "user", "locked": 1, "suggestion_id": null, "updated_at": "t"}],
            "document_metadata_suggestions": []
        }
    });
    let changes = folder.join("devices").join(device).join("changes");
    fs::create_dir_all(&changes).unwrap();
    fs::write(changes.join("00000001.jsonl"), format!("{record}\n{{\"segment_end\":1}}\n")).unwrap();
    let got = b.sync();
    assert_eq!((got.applied, got.rejected, got.pending), (1, 0, 0), "{got:?}");
    assert_eq!(b.text("SELECT title FROM library_documents WHERE document_id = ?1", DOC).as_deref(), Some("From an old device"));
    assert_eq!(
        b.text("SELECT authors_json FROM library_documents WHERE document_id = ?1", DOC).as_deref(),
        Some("[\"Ada Lovelace\"]")
    );
    assert_eq!(b.text("SELECT reading_status FROM library_documents WHERE document_id = ?1", DOC).as_deref(), Some("reading"));
    fs::remove_dir_all(base).unwrap();
}

#[test]
fn a_kind_this_version_does_not_know_waits_instead_of_being_dropped() {
    let (base, folder, devices) = setup(&["a", "b"]);
    let b = &devices[1];
    b.sync();
    let device = "00000000000000ee";
    let changes = folder.join("devices").join(device).join("changes");
    fs::create_dir_all(&changes).unwrap();
    let future = serde_json::json!({
        "kind": "reading_note", "key": "note-1", "clock": "1790000000000-000000-00000000000000ee", "device": device,
        "rows": {"reading_notes": [{"note_id": "note-1"}]}, "files": []
    });
    fs::write(changes.join("00000001.jsonl"), format!("{future}\n{{\"segment_end\":1}}\n")).unwrap();
    let got = b.sync();
    assert_eq!((got.rejected, got.parked, got.pending), (0, 1, 1), "{got:?}");
    let (_, pending) = b.db.sync_pending_summary(5).unwrap();
    assert!(pending[0].reason.contains("newer version"), "{pending:?}");
    fs::remove_dir_all(base).unwrap();
}

#[test]
fn restoring_an_old_backup_takes_back_what_was_synced_since_and_does_not_push_old_content() {
    let (base, _folder, devices) = setup(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    a.add_book(DOC, JOB, UPLOAD, "succeeded");
    a.sync();
    b.sync();
    let backup = a.db.create_backup(crate::db::backup::KIND_MANUAL).unwrap();
    let old_device = a.engine.device_id().unwrap();

    // 备份之后:a 改了书名(已同步出去),b 改了阅读状态,a 又加了一张术语表(没来得及同步)。
    a.conn().execute("UPDATE item_references SET title = 'Edited after backup' WHERE item_id = ?1", params![DOC]).unwrap();
    a.sync();
    b.conn().execute("UPDATE item_files SET reading_status = 'reading' WHERE file_id = ?1", params![DOC]).unwrap();
    b.sync();
    a.conn()
        .execute("INSERT INTO glossaries(glossary_id, name, entries_json, created_at, updated_at) VALUES('g-late', 'x', '[]', 't', 't')", [])
        .unwrap();

    assert_eq!(a.db.restore_backup(&backup.id).unwrap(), Ok(()));
    assert_eq!(a.text("SELECT title FROM library_documents WHERE document_id = ?1", DOC).as_deref(), Some("Book"));
    assert_eq!(a.count("SELECT COUNT(*) FROM sync_dirty"), 0);

    let back = a.sync();
    // 恢复出来的旧内容一条都不发;换了新设备号,原来的设备号当别的设备从头读。
    assert_eq!(back.exported, 0, "{back:?}");
    assert_ne!(a.engine.device_id().unwrap(), old_device);
    b.sync();
    for device in [a, b] {
        assert_eq!(device.text("SELECT title FROM library_documents WHERE document_id = ?1", DOC).as_deref(), Some("Edited after backup"));
        assert_eq!(device.text("SELECT reading_status FROM library_documents WHERE document_id = ?1", DOC).as_deref(), Some("reading"));
    }
    // 没同步出去的改动随恢复没了(这就是恢复的意思)。
    assert_eq!(a.count("SELECT COUNT(*) FROM glossaries"), 0);
    // 恢复后照常同步:a 的新改动发得出去。
    a.conn().execute("UPDATE item_references SET title = 'After restore' WHERE item_id = ?1", params![DOC]).unwrap();
    assert_eq!(a.sync().exported, 1);
    b.sync();
    assert_eq!(b.text("SELECT title FROM library_documents WHERE document_id = ?1", DOC).as_deref(), Some("After restore"));
    fs::remove_dir_all(base).unwrap();
}

/// 库坏到读不出同步设置时恢复备份：同步关着；用户重新选同一个文件夹打开后，恢复出来的旧内容不会盖掉别的设备上
/// 更新的内容，备份之后同步出去的改动照样收回来。备份是开同步之前存的也一样。
#[test]
fn restoring_over_an_unreadable_database_does_not_push_old_content() {
    let (base, _folder, devices) = setup(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    a.add_book(DOC, JOB, UPLOAD, "succeeded");
    let backup = a.db.create_backup(crate::db::backup::KIND_MANUAL).unwrap();
    a.sync();
    b.sync();
    b.conn().execute("UPDATE item_references SET title = 'Edited on b' WHERE item_id = ?1", params![DOC]).unwrap();
    b.sync();
    a.sync();

    let mut bytes = fs::read(a.db.path()).unwrap();
    bytes[..100].fill(0);
    fs::write(a.db.path(), bytes).unwrap();
    let restored = a.db.restore_over_current(&backup.id).outcome.unwrap().unwrap();
    assert!(restored.sync_reset && restored.damaged_database.is_some());
    assert_eq!(a.db.sync_state_get("enabled").unwrap().as_deref(), Some("0"));

    let back = a.sync();
    assert_eq!(back.exported, 0, "{back:?}");
    b.sync();
    for device in [a, b] {
        assert_eq!(device.text("SELECT title FROM library_documents WHERE document_id = ?1", DOC).as_deref(), Some("Edited on b"));
    }
    fs::remove_dir_all(base).unwrap();
}

// ---------------------------------------------------------------- 整理同步文件夹

/// 每轮都整理、停用的包下一轮就能删、攒 4 段就整理改动记录(真实默认:每天、7 天、64 段)。
pub(super) fn eager() -> super::MaintenancePolicy {
    super::MaintenancePolicy {
        every: chrono::Duration::zero(),
        compact_after_segments: 4,
        retire_grace: chrono::Duration::zero(),
        repack_below: 0.5,
        refresh_states: chrono::Duration::zero(),
        ..Default::default()
    }
}

impl Device {
    fn with_policy(base: &Path, name: &str, folder: &Path, policy: super::MaintenancePolicy) -> Self {
        let mut device = Self::new(base, name, folder);
        device.engine = SyncEngine::new(device.db.clone(), &device.root, folder, name).unwrap().with_policy(policy);
        device
    }

    fn tidy(base: &Path, name: &str, folder: &Path) -> Self {
        Self::with_policy(base, name, folder, eager())
    }

    /// 默认节奏,只是每轮都重读各设备的整理状态(真实情况下最多晚十分钟)。
    fn watchful(base: &Path, name: &str, folder: &Path) -> Self {
        let policy = super::MaintenancePolicy { refresh_states: chrono::Duration::zero(), ..Default::default() };
        Self::with_policy(base, name, folder, policy)
    }

    fn dir_in(&self, folder: &Path, sub: &str) -> Vec<String> {
        let dir = folder.join("devices").join(self.engine.device_id().unwrap()).join(sub);
        let mut names: Vec<String> = fs::read_dir(dir)
            .map(|d| d.map(|e| e.unwrap().file_name().to_string_lossy().to_string()).collect())
            .unwrap_or_default();
        names.sort();
        names
    }
}

fn format_version(folder: &Path) -> (u64, String) {
    let value: serde_json::Value = serde_json::from_slice(&fs::read(folder.join("format.json")).unwrap()).unwrap();
    (value["version"].as_u64().unwrap(), value["folder_id"].as_str().unwrap().to_string())
}

#[test]
fn compaction_keeps_the_latest_records_and_late_or_new_devices_catch_up_from_the_base() {
    let (base, folder, devices) = setup(&["b"]);
    let b = &devices[0];
    let lagging = &Device::watchful(&base, "lagging", &folder);
    // 格式 2 的文件夹:新程序一连上就升到最新,文件夹编号不变,之后照常整理。
    fs::write(folder.join("format.json"), br#"{"format":"retain-pdf-sync","version":2,"folder_id":"00000000000000aa"}"#).unwrap();
    let a = Device::tidy(&base, "a", &folder);
    a.add_book(DOC, JOB, UPLOAD, "succeeded");
    a.sync();
    lagging.sync();
    for i in 0..6 {
        a.conn().execute("UPDATE item_references SET title = ?1 WHERE item_id = ?2", params![format!("Title {i}"), DOC]).unwrap();
        let report = a.sync();
        if i < 2 {
            assert!(!report.maintained || report.segments_compacted == 0, "{report:?}");
        }
    }
    let state: serde_json::Value = serde_json::from_slice(
        &fs::read(folder.join("devices").join(a.engine.device_id().unwrap()).join("state.json")).unwrap(),
    )
    .unwrap();
    let new_base = state["base"].as_u64().unwrap();
    assert!(new_base > 1, "{state}");
    assert_eq!(format_version(&folder), (SYNC_FORMAT_VERSION, "00000000000000aa".to_string()));
    // 之前的段删了;留下的段里每个实体只有最后一条。
    let segments = a.dir_in(&folder, "changes");
    assert!(segments.iter().all(|name| name.as_str() >= format!("{new_base:08}.jsonl").as_str()), "{segments:?}");
    let records: Vec<String> = segments
        .iter()
        .flat_map(|name| {
            fs::read_to_string(folder.join("devices").join(a.engine.device_id().unwrap()).join("changes").join(name))
                .unwrap()
                .lines()
                .map(str::to_string)
                .collect::<Vec<_>>()
        })
        .filter(|line| line.contains("\"kind\""))
        .collect();
    assert_eq!(records.iter().filter(|l| l.contains("\"kind\":\"document\"")).count(), 1, "{records:?}");

    // 从没同步过的设备、读到一半的设备都跟得上:书名是最后的,文件都在。
    for device in [b, lagging] {
        let got = device.sync();
        assert_eq!(got.pending, 0, "{got:?}");
        assert_eq!(device.text("SELECT title FROM library_documents WHERE document_id = ?1", DOC).as_deref(), Some("Title 5"));
        assert_eq!(
            fs::read(device.root.join(format!("jobs/{JOB}/rendered/book-translated.pdf"))).unwrap(),
            b"%PDF translated"
        );
    }
    // 整理之后照常同步。
    a.conn().execute("UPDATE item_references SET title = 'After compaction' WHERE item_id = ?1", params![DOC]).unwrap();
    a.sync();
    b.sync();
    assert_eq!(b.text("SELECT title FROM library_documents WHERE document_id = ?1", DOC).as_deref(), Some("After compaction"));
    fs::remove_dir_all(base).unwrap();
}

#[test]
fn a_deleted_books_pack_is_retired_then_deleted_and_space_comes_back() {
    let (base, folder, devices) = setup(&["b"]);
    let b = &devices[0];
    let a = Device::tidy(&base, "a", &folder);
    a.add_book(DOC, JOB, UPLOAD, "succeeded");
    a.sync();
    b.sync();
    let packs = a.dir_in(&folder, "packs");
    assert_eq!(packs.len(), 1);

    let conn = a.conn();
    conn.execute("DELETE FROM jobs WHERE job_id = ?1", params![JOB]).unwrap();
    conn.execute("DELETE FROM library_items WHERE item_id = ?1", params![DOC]).unwrap();
    conn.execute("DELETE FROM uploads WHERE upload_id = ?1", params![UPLOAD]).unwrap();
    let first = a.sync();
    // 先登记停用,包还在(给别的设备时间看到)。
    assert_eq!((first.packs_retired, first.packs_deleted), (1, 0), "{first:?}");
    assert_eq!(a.dir_in(&folder, "packs"), packs);
    b.sync();
    assert_eq!(b.count("SELECT COUNT(*) FROM library_documents"), 0);
    let second = a.sync();
    assert_eq!(second.packs_deleted, 1, "{second:?}");
    assert!(second.bytes_freed > 0);
    assert!(a.dir_in(&folder, "packs").is_empty());
    fs::remove_dir_all(base).unwrap();
}

#[test]
fn a_device_needing_content_from_a_retired_pack_uploads_its_own_copy() {
    let (base, folder, devices) = setup(&["c"]);
    let c = &devices[0];
    let b = &Device::watchful(&base, "b", &folder);
    let a = Device::tidy(&base, "a", &folder);
    a.add_book(DOC, JOB, UPLOAD, "succeeded");
    a.sync();
    b.sync();
    // a 删了书(包停用);b 又上传了同一个 PDF。
    let conn = a.conn();
    conn.execute("DELETE FROM jobs WHERE job_id = ?1", params![JOB]).unwrap();
    conn.execute("DELETE FROM library_items WHERE item_id = ?1", params![DOC]).unwrap();
    conn.execute("DELETE FROM uploads WHERE upload_id = ?1", params![UPLOAD]).unwrap();
    assert_eq!(a.sync().packs_retired, 1);
    let again = "20261001000000-cccccc";
    b.write(&format!("uploads/{again}/book.pdf"), b"%PDF source");
    b.conn()
        .execute(
            "INSERT INTO uploads(upload_id, filename, stored_path, bytes, page_count, uploaded_at, developer_mode, content_hash)
             VALUES(?1, 'book.pdf', ?2, 11, 3, '2026-10-02T00:00:00Z', 0, '')",
            params![again, format!("uploads/{again}/book.pdf")],
        )
        .unwrap();
    let sent = b.sync();
    // a 的包停用了:不往里引用,自己传一份。
    assert_eq!(sent.blobs_uploaded, 1, "{sent:?}");
    // a 删掉旧包;新设备照样拿到这个 PDF。
    a.sync();
    assert!(a.dir_in(&folder, "packs").is_empty());
    let got = c.sync();
    assert_eq!(got.pending, 0, "{got:?}");
    assert_eq!(fs::read(c.root.join(format!("uploads/{again}/book.pdf"))).unwrap(), b"%PDF source");
    fs::remove_dir_all(base).unwrap();
}

#[test]
fn a_mostly_unused_pack_is_repacked_and_everyone_still_gets_the_live_files() {
    let (base, folder, devices) = setup(&["b", "c"]);
    let (b, c) = (&devices[0], &devices[1]);
    let a = Device::tidy(&base, "a", &folder);
    // 成品 PDF 很大:重新渲染后旧的那份占了包的大半。
    a.add_book(DOC, JOB, UPLOAD, "succeeded");
    a.write(&format!("jobs/{JOB}/rendered/book-translated.pdf"), &vec![b'x'; 200_000]);
    a.sync();
    b.sync();
    a.write(&format!("jobs/{JOB}/rendered/book-translated.pdf"), b"%PDF rerendered");
    a.conn().execute("UPDATE jobs SET updated_at = 'later' WHERE job_id = ?1", params![JOB]).unwrap();
    let first = a.sync();
    assert_eq!(first.packs_retired, 1, "{first:?}");
    assert!(first.bytes_repacked > 0 && first.bytes_repacked < 1_000, "only the small live files: {first:?}");
    // 读得落后的 b、从没同步过的 c:都拿得到在用的文件。
    let second = a.sync();
    assert_eq!(second.packs_deleted, 1, "{second:?}");
    assert!(second.bytes_freed > 200_000);
    for device in [b, c] {
        let got = device.sync();
        assert_eq!(got.pending, 0, "{got:?}");
        for path in [
            format!("uploads/{UPLOAD}/book.pdf"),
            format!("jobs/{JOB}/ocr/normalized/document.v1.json"),
            format!("jobs/{JOB}/rendered/book-translated.pdf"),
        ] {
            assert_eq!(fs::read(device.root.join(&path)).unwrap(), fs::read(a.root.join(&path)).unwrap(), "{path}");
        }
    }
    fs::remove_dir_all(base).unwrap();
}

#[test]
fn a_device_from_before_format_three_compacts_by_reading_its_own_segments() {
    let (base, folder, devices) = setup(&["b"]);
    let b = &devices[0];
    let mut a = Device::new(&base, "a", &folder);
    a.add_book(DOC, JOB, UPLOAD, "succeeded");
    a.sync();
    for i in 0..5 {
        a.conn().execute("UPDATE item_references SET title = ?1 WHERE item_id = ?2", params![format!("Old {i}"), DOC]).unwrap();
        a.sync();
    }
    // 那时还不记「每个实体最后一条在哪一段」。
    a.db.sync_clear_own_records().unwrap();
    a.engine = SyncEngine::new(a.db.clone(), &a.root, &folder, "a").unwrap().with_policy(eager());
    let report = a.sync();
    assert!(report.segments_compacted >= 4, "{report:?}");
    assert_eq!(a.dir_in(&folder, "changes").len(), 1);
    b.sync();
    assert_eq!(b.text("SELECT title FROM library_documents WHERE document_id = ?1", DOC).as_deref(), Some("Old 4"));
    assert_eq!(b.count("SELECT COUNT(*) FROM jobs"), 1);
    fs::remove_dir_all(base).unwrap();
}

#[test]
fn over_webdav_compaction_and_pack_deletion_work_and_a_new_device_still_gets_everything() {
    let base = std::env::temp_dir().join(format!("retain-sync-dav-tidy-{:016x}", fastrand::u64(..)));
    let dav = super::test_dav::TestDav::start(&base.join("server"), "nas-user", "secret");
    let mut a = Device::webdav(&base, "a", &dav, "secret");
    a.engine = SyncEngine::with_backend(a.db.clone(), &a.root, webdav_backend(&a.root, &dav, "secret"), "a")
        .unwrap()
        .with_policy(eager());
    a.add_book(DOC, JOB, UPLOAD, "succeeded");
    a.write(&format!("jobs/{JOB}/rendered/book-translated.pdf"), &vec![b'x'; 100_000]);
    a.sync();
    a.write(&format!("jobs/{JOB}/rendered/book-translated.pdf"), b"%PDF rerendered");
    a.conn().execute("UPDATE jobs SET updated_at = 'later' WHERE job_id = ?1", params![JOB]).unwrap();
    for i in 0..5 {
        a.conn().execute("UPDATE item_references SET title = ?1 WHERE item_id = ?2", params![format!("Dav {i}"), DOC]).unwrap();
        a.sync();
    }
    let root = dav.root.join("dav/retainpdf/devices").join(a.engine.device_id().unwrap());
    let packs: Vec<_> = fs::read_dir(root.join("packs")).unwrap().collect();
    // 大的旧成品 PDF 所在的包重新打包后删掉了。
    let total: u64 = packs.iter().map(|p| p.as_ref().unwrap().metadata().unwrap().len()).sum();
    assert!(total < 50_000, "old pack still there: {total} bytes");
    let b = Device::webdav(&base, "b", &dav, "secret");
    let got = b.sync();
    assert_eq!(got.pending, 0, "{got:?}");
    assert_eq!(b.text("SELECT title FROM library_documents WHERE document_id = ?1", DOC).as_deref(), Some("Dav 4"));
    assert_eq!(fs::read(b.root.join(format!("jobs/{JOB}/rendered/book-translated.pdf"))).unwrap(), b"%PDF rerendered");
    assert_eq!(fs::read(b.root.join(format!("uploads/{UPLOAD}/book.pdf"))).unwrap(), b"%PDF source");
    fs::remove_dir_all(base).unwrap();
}

/// 回归（审计 C5）：「测试连接」以前用正式同步的客户端——单个请求最长 30 分钟、没拿到回复
/// 再重试 3 次，一次测试 5 个请求。测试用单独的短超时、不重试的客户端：连得上但不回的
/// 服务器，一个请求超时就放弃。
#[test]
fn a_probe_against_a_server_that_never_answers_gives_up_after_one_short_request() {
    use std::sync::atomic::{AtomicUsize, Ordering};
    use std::sync::Arc;
    let base = std::env::temp_dir().join(format!("retain-sync-probe-{:016x}", fastrand::u64(..)));
    fs::create_dir_all(&base).unwrap();
    let root = fs::canonicalize(&base).unwrap();
    let listener = std::net::TcpListener::bind("127.0.0.1:0").unwrap();
    let port = listener.local_addr().unwrap().port();
    let accepted = Arc::new(AtomicUsize::new(0));
    let counter = accepted.clone();
    std::thread::spawn(move || {
        // 收下连接，一个字也不回（防火墙吞包、中转断了）。
        let mut held = Vec::new();
        for stream in listener.incoming().flatten() {
            counter.fetch_add(1, Ordering::SeqCst);
            held.push(stream);
        }
    });
    let config = super::WebDavConfig {
        url: format!("http://127.0.0.1:{port}/dav/retainpdf"),
        username: "nas-user".into(),
        password: "secret".into(),
    };
    let backend =
        super::WebDavBackend::for_probe(&config, &root.join("sync-work"), std::time::Duration::from_secs(1)).unwrap();
    let db = Db::new(root.join("db").join("jobs.db"), root.clone());
    db.init().unwrap();
    let engine = SyncEngine::with_backend(db, &root, Box::new(backend), "probe").unwrap();
    let started = std::time::Instant::now();
    let error = engine.probe().unwrap_err();
    assert!(started.elapsed() < std::time::Duration::from_secs(5), "took {:?}", started.elapsed());
    assert!(format!("{error:#}").contains("连不上 WebDAV"), "{error:#}");
    assert_eq!(accepted.load(Ordering::SeqCst), 1, "测试连接不重试");
    fs::remove_dir_all(base).unwrap();
}

/// 测试连接一次只发必要的请求：同步文件夹已在时写、读、删各一个；还没建时先建再写。
#[test]
fn a_probe_sends_few_requests_and_creates_the_folder_only_when_missing() {
    let base = std::env::temp_dir().join(format!("retain-sync-dav-{:016x}", fastrand::u64(..)));
    let dav = super::test_dav::TestDav::start(&base.join("server"), "nas-user", "secret");
    let root = base.join("device");
    fs::create_dir_all(&root).unwrap();
    let root = fs::canonicalize(&root).unwrap();
    let db = Db::new(root.join("db").join("jobs.db"), root.clone());
    db.init().unwrap();
    let config = super::WebDavConfig { url: dav.url.clone(), username: "nas-user".into(), password: "secret".into() };
    let probe = || {
        let backend =
            super::WebDavBackend::for_probe(&config, &root.join("sync-work"), std::time::Duration::from_secs(10)).unwrap();
        SyncEngine::with_backend(db.clone(), &root, Box::new(backend), "probe").unwrap().probe()
    };
    // 文件夹还没有：PUT 回 409 → MKCOL → PUT → GET → DELETE。
    probe().unwrap();
    assert_eq!(dav.count(), 5);
    // 文件夹已在：PUT、GET、DELETE。
    probe().unwrap();
    assert_eq!(dav.count() - 5, 3);
    let left: Vec<_> = fs::read_dir(dav.root.join("dav/retainpdf")).unwrap().map(|e| e.unwrap().file_name()).collect();
    assert!(left.is_empty(), "探针不留痕迹：{left:?}");
    fs::remove_dir_all(base).unwrap();
}

fn control(name: &str) -> (PathBuf, super::SyncControl) {
    let base = std::env::temp_dir().join(format!("retain-sync-control-{name}-{:016x}", fastrand::u64(..)));
    fs::create_dir_all(&base).unwrap();
    let root = fs::canonicalize(&base).unwrap();
    let db = Db::new(root.join("db").join("jobs.db"), root.clone());
    db.init().unwrap();
    (root.clone(), super::SyncControl::new(db, root))
}

/// 回归（审计 C9）：`PUT /sync` 以前先把 transport、地址等写进去，最后才查「开启时目标齐不齐」，
/// 校验失败时已经改了一半（原来开着的同步目标被清掉、后台静默停掉）。现在全部校验完才写，
/// 写在一个事务里。
#[test]
fn settings_that_fail_validation_change_nothing() {
    let (root, control) = control("partial");
    let folder = root.parent().unwrap().join(format!("retain-sync-control-cloud-{:016x}", fastrand::u64(..)));
    fs::create_dir_all(&folder).unwrap();
    let folder = fs::canonicalize(&folder).unwrap();
    let on = retainpdf_core::models::api::SyncSettingsInput {
        enabled: Some(true),
        folder: Some(folder.to_string_lossy().to_string()),
        transport: Some("folder".into()),
        ..Default::default()
    };
    assert!(control.update(&on).unwrap().is_ok());
    let bad = retainpdf_core::models::api::SyncSettingsInput {
        enabled: Some(true),
        transport: Some("webdav".into()),
        webdav_url: Some(String::new()),
        webdav_username: Some("someone".into()),
        ..Default::default()
    };
    let refused = control.update(&bad).unwrap().unwrap_err();
    assert_eq!(refused.0, "请先填写 WebDAV 地址");
    assert_eq!(control.transport().unwrap(), "folder", "校验失败时什么都不改");
    assert!(control.enabled().unwrap());
    assert_eq!(control.get("webdav_username").unwrap(), None);
    assert!(control.target(None).unwrap().is_some(), "原来的同步目标还在");
    fs::remove_dir_all(root).unwrap();
    fs::remove_dir_all(folder).unwrap();
}

/// 书的缓存（合并阅读、页预览）只留在本机：合并目录名是本机算的指纹（带本机路径和文件时间），别的设备用不上，
/// 整本合并 PDF + 译文又大；页预览按需重建（S52）。封面、缩略图照旧带上（书架要用、很小）。
#[test]
fn a_books_merged_reading_and_page_previews_stay_on_this_device() {
    let (base, folder, devices) = setup(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    a.add_book(DOC, JOB, UPLOAD, "succeeded");
    let merged = format!("documents/{DOC}/merged/0123456789abcdef/rendered/merged-translated.pdf");
    let building = format!("documents/{DOC}/merged/.building-0123456789abcdef-1/translated/page-001.json");
    let page = format!("documents/{DOC}/pages/p0001-w1200-d0.jpg");
    a.write(&merged, b"%PDF merged on a");
    a.write(&building, b"half");
    a.write(&page, b"page preview on a");
    a.write(&format!("documents/{DOC}/cover.jpg"), b"cover");

    a.sync();
    let got = b.sync();
    assert_eq!((got.applied, got.pending, got.rejected), (3, 0, 0), "{got:?}");
    assert!(b.root.join(format!("documents/{DOC}/thumbnail.jpg")).is_file());
    assert!(b.root.join(format!("documents/{DOC}/cover.jpg")).is_file());
    for path in [&merged, &building, &page] {
        assert!(!b.root.join(path).exists(), "{path} 不该同步过去");
        let sha = sha256_file(&a.root.join(path)).unwrap();
        assert!(!pack_entries(&folder).contains(&sha), "{path} 不该打包进同步文件夹");
    }
    fs::remove_dir_all(base).unwrap();
}

/// 旧版本设备还会把缓存一起发来：收的一边不写它们、不报错；本机自己的缓存（哪怕以前作为旧版本发出去过、
/// 记在同步状态里）也不会因为对方新发来的文件清单里没有它们而被删（删了合并目录里的文件，目录还在，
/// 阅读会读到半个目录）。
#[test]
fn caches_from_an_older_device_are_ignored_and_this_devices_own_caches_survive() {
    let (base, _folder, devices) = setup(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    a.add_book(DOC, JOB, UPLOAD, "succeeded");
    a.sync();
    b.sync();

    // b 是旧版本：本机生成了合并目录和页预览，改了阅读状态，书连缓存一起发出去。
    let b_merged = format!("documents/{DOC}/merged/bbbbbbbbbbbbbbbb/rendered/merged-translated.pdf");
    let b_page = format!("documents/{DOC}/pages/p0002-w1200-d0.jpg");
    b.write(&b_merged, b"%PDF merged on b");
    b.write(&b_page, b"page preview on b");
    b.conn().execute("UPDATE item_files SET reading_status = 'reading' WHERE file_id = ?1", params![DOC]).unwrap();
    super::files::LEGACY_SENDS_DOCUMENT_CACHES.with(|legacy| legacy.set(true));
    let sent = b.sync();
    super::files::LEGACY_SENDS_DOCUMENT_CACHES.with(|legacy| legacy.set(false));
    assert_eq!(sent.exported, 1, "{sent:?}");

    let got = a.sync();
    assert_eq!((got.applied, got.pending, got.rejected), (1, 0, 0), "{got:?}");
    assert_eq!(a.text("SELECT reading_status FROM library_documents WHERE document_id = ?1", DOC).as_deref(), Some("reading"));
    for path in [&b_merged, &b_page] {
        assert!(!a.root.join(path).exists(), "旧版本发来的缓存 {path} 不该写进本机");
    }

    // a（新版本）改了书名发过去：b 本机的缓存还在。
    a.conn().execute("UPDATE item_references SET title = 'Renamed on A' WHERE item_id = ?1", params![DOC]).unwrap();
    a.sync();
    let got = b.sync();
    assert_eq!((got.applied, got.pending, got.rejected), (1, 0, 0), "{got:?}");
    assert_eq!(b.text("SELECT title FROM library_documents WHERE document_id = ?1", DOC).as_deref(), Some("Renamed on A"));
    for path in [&b_merged, &b_page] {
        assert!(b.root.join(path).is_file(), "本机的缓存 {path} 被同步删了");
    }
    fs::remove_dir_all(base).unwrap();
}

/// 凭据库、订阅的设备令牌和设备密钥只留在本机（2026-12-24）：登记成产物也不发，收到也不写。
#[test]
fn files_under_secrets_are_never_synced() {
    use super::files::{checked_relative, entity_files};
    let base = std::env::temp_dir().join(format!("retainpdf-sync-secrets-{}-{}", std::process::id(), fastrand::u64(..)));
    fs::create_dir_all(base.join("secrets")).unwrap();
    for name in ["credentials.json", "subscription.json", "subscription-device-key.json"] {
        let relative = format!("secrets/{name}");
        fs::write(base.join(&relative), "test").unwrap();
        assert!(checked_relative(&relative).is_err());
        let rows = serde_json::from_value(serde_json::json!({
            "job_artifact_entries": [{"relative_path": relative, "ready": 1}],
            "uploads": [{"stored_path": relative}]
        }))
        .unwrap();
        for kind in ["job", "upload"] {
            assert!(entity_files(&base, kind, "j", &rows).unwrap().is_empty(), "{kind} {relative}");
        }
    }
    fs::remove_dir_all(base).unwrap();
}

/// 把 `job` 改成从别的任务做的手机版（`render.phone`）；`extra` 混进设置里，扮演比本机新的写法。
fn turn_into_phone_layout(device: &Device, job: &str, extra: serde_json::Value) {
    let mut phone = serde_json::json!({"document_pages": [2], "job_pages": [2]});
    phone.as_object_mut().unwrap().extend(extra.as_object().unwrap().clone());
    let input = crate::models::request::CreateJobInput::default();
    let mut request = serde_json::to_value(crate::models::domain::ResolvedJobSpec::from_input(input)).unwrap();
    request["workflow"] = "render".into();
    request["source"]["artifact_job_id"] = JOB.into();
    request["render"]["phone"] = phone;
    device
        .conn()
        .execute("UPDATE jobs SET workflow = 'render', request_json = ?2 WHERE job_id = ?1", params![job, request.to_string()])
        .unwrap();
    device.write(&format!("jobs/{job}/phone/transcript.jsonl"), b"the whole conversation");
    device.write(&format!("jobs/{job}/phone/pages/p002.png"), b"png");
    device.write(&format!("jobs/{job}/artifacts/phone-layout.v1.json"), b"{}");
}

const PHONE_JOB: &str = "20261002000000-cccccc";
const PHONE_UPLOAD: &str = "20261002000000-dddddd";
const PHONE_DOC: &str = "d0c0000000000000000000000000000000000000000000000000000000000002";

/// 手机版：任务、成品、结果摘要照常同步到别的设备；工作目录（页图、和模型的对话记录）只留在做它的那台。
/// 没做成的也一样，留着查问题的工作目录不发出去。
#[test]
fn a_phone_layout_arrives_without_its_work_folder() {
    let (base, folder, devices) = setup(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    a.add_book(DOC, JOB, UPLOAD, "succeeded");
    a.add_book(PHONE_DOC, PHONE_JOB, PHONE_UPLOAD, "failed");
    turn_into_phone_layout(a, PHONE_JOB, serde_json::json!({}));
    a.sync();
    let got = b.sync();
    assert_eq!((got.applied, got.pending), (6, 0), "{got:?}");

    let job = b.db.get_job(PHONE_JOB).expect("the other device reads it");
    assert_eq!(job.phone_options().map(|phone| phone.document_pages.clone()), Some(vec![2]));
    for path in ["rendered/book-translated.pdf", "artifacts/phone-layout.v1.json"] {
        assert!(b.root.join(format!("jobs/{PHONE_JOB}/{path}")).is_file(), "{path}");
    }
    assert!(!b.root.join(format!("jobs/{PHONE_JOB}/phone")).exists(), "工作目录不同步");
    let transcript = sha256_file(&a.root.join(format!("jobs/{PHONE_JOB}/phone/transcript.jsonl"))).unwrap();
    assert!(!pack_entries(&folder).contains(&transcript), "对话记录不能出现在同步文件夹里");
    assert!(a.root.join(format!("jobs/{PHONE_JOB}/phone/transcript.jsonl")).is_file());
    assert_eq!((a.sync().exported, b.sync().exported), (0, 0));
    fs::remove_dir_all(base).unwrap();
}

/// 请求里有本机不认识的设置，整条任务读不出来（以后又加了设置、忘了升同步格式时的兜底）：照常收下、存着、不改，
/// 任务列表里跳过它，同一本书别的任务不受影响；书在旧设备上改过，手机版在别处也不会变样。
#[test]
fn a_device_that_cannot_read_a_phone_layout_keeps_it_untouched_and_skips_it() {
    let (base, _folder, devices) = setup(&["new", "old"]);
    let (new, old) = (&devices[0], &devices[1]);
    new.add_book(DOC, JOB, UPLOAD, "succeeded");
    new.add_book(PHONE_DOC, PHONE_JOB, PHONE_UPLOAD, "succeeded");
    turn_into_phone_layout(new, PHONE_JOB, serde_json::json!({"from_a_later_version": true}));
    let sent = new.text("SELECT request_json FROM jobs WHERE job_id = ?1", PHONE_JOB).unwrap();
    new.sync();
    assert_eq!(old.sync().applied, 6);

    assert_eq!(old.text("SELECT request_json FROM jobs WHERE job_id = ?1", PHONE_JOB).as_deref(), Some(sent.as_str()));
    let error = serde_json::from_str::<crate::models::domain::ResolvedJobSpec>(&sent).expect_err("设置里有不认识的字段");
    assert!(error.to_string().contains("from_a_later_version"), "{error}");
    assert!(old.db.get_job(PHONE_JOB).is_err(), "这一条在旧设备上打不开");
    assert!(old.db.list_jobs_for_document(PHONE_DOC, 50, 0).unwrap().is_empty());

    old.conn().execute("UPDATE item_references SET title = 'Renamed' WHERE item_id = ?1", params![PHONE_DOC]).unwrap();
    old.sync();
    new.sync();
    assert_eq!(new.text("SELECT title FROM library_documents WHERE document_id = ?1", PHONE_DOC).as_deref(), Some("Renamed"));
    assert_eq!(new.text("SELECT request_json FROM jobs WHERE job_id = ?1", PHONE_JOB).as_deref(), Some(sent.as_str()));
    fs::remove_dir_all(base).unwrap();
}

/// 手机版、学习版的任务旧版本读不了：新版本一连上格式 7 的文件夹就升到 8，这时还没有发出任何任务；以前放进去的照常读。
#[test]
fn a_format_7_folder_is_raised_before_anything_is_sent() {
    let (base, folder, devices) = setup(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    a.add_book(DOC, JOB, UPLOAD, "succeeded");
    a.sync();
    let id = format_version(&folder).1;
    let format_7 = format!(r#"{{"format":"retain-pdf-sync","version":7,"folder_id":"{id}"}}"#);
    fs::write(folder.join("format.json"), format_7).unwrap();

    let got = b.sync();
    assert_eq!(got.pending, 0, "{got:?}");
    assert_eq!(b.text("SELECT status FROM jobs WHERE job_id = ?1", JOB).as_deref(), Some("succeeded"), "格式 7 时发的任务照常收下");
    assert_eq!(format_version(&folder), (8, id), "文件夹编号不变，不用重新发");
    assert_eq!((a.sync().exported, b.sync().exported), (0, 0));
    fs::remove_dir_all(base).unwrap();
}

/// 同步文件夹比本机的版本新（旧版本设备碰到升过的文件夹就是这样）：停下来提示更新，不读也不写。
#[test]
fn a_device_older_than_the_folder_stops_and_touches_nothing() {
    let (base, folder, devices) = setup(&["new", "old"]);
    let (new, old) = (&devices[0], &devices[1]);
    new.add_book(DOC, JOB, UPLOAD, "succeeded");
    new.sync();
    let newer = format!(r#"{{"format":"retain-pdf-sync","version":{},"folder_id":"{}"}}"#, SYNC_FORMAT_VERSION + 1, format_version(&folder).1);
    fs::write(folder.join("format.json"), &newer).unwrap();

    old.add_book(PHONE_DOC, PHONE_JOB, PHONE_UPLOAD, "succeeded");
    let error = old.engine.run_cycle().unwrap_err().to_string();
    assert!(error.contains("请先更新 RetainPDF"), "{error}");
    assert_eq!(old.text("SELECT status FROM jobs WHERE job_id = ?1", JOB), None, "没有收");
    assert_eq!(fs::read_dir(folder.join("devices")).unwrap().count(), 1, "没有发");
    assert_eq!(fs::read_to_string(folder.join("format.json")).unwrap(), newer);
    assert_eq!(old.text("SELECT status FROM jobs WHERE job_id = ?1", PHONE_JOB).as_deref(), Some("succeeded"), "本机自己的书不受影响");
    fs::remove_dir_all(base).unwrap();
}
