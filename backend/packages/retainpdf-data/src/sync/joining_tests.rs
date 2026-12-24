//! 第一次加入一个已经有内容的同步文件夹(含换文件夹、恢复备份之后),和磁盘上缺文件时不当成删除。

use std::fs;

use rusqlite::params;

use super::tests::{setup, Device, DOC, JOB, UPLOAD};
use super::SyncEngine;

impl Device {
    /// 一本刚上传、什么都没改过的书(自动书名、未读),`at` 时加的。
    fn shelve(&self, document_id: &str, filename_title: &str, at: &str) {
        self.conn()
            .execute_batch(&format!(
                "INSERT INTO library_items(item_id, item_type, created_at, updated_at) VALUES('{document_id}', 'reference', '{at}', '{at}');
                 INSERT INTO item_references(item_id, title) VALUES('{document_id}', '{filename_title}');
                 INSERT INTO item_files(file_id, item_id, source_filename, page_count, bytes, added_at, updated_at)
                     VALUES('{document_id}', '{document_id}', '{filename_title}.pdf', 3, 11, '{at}', '{at}');"
            ))
            .unwrap();
    }

    fn title(&self) -> String {
        self.text("SELECT title FROM library_documents WHERE document_id = ?1", DOC).unwrap()
    }

    fn reading_status(&self) -> String {
        self.text("SELECT reading_status FROM library_documents WHERE document_id = ?1", DOC).unwrap()
    }

    /// 打开一次书:只动「上次打开」。
    fn open_book(&self, at: &str) {
        self.conn()
            .execute("UPDATE item_files SET last_opened_at = ?1, updated_at = ?1 WHERE file_id = ?2", params![at, DOC])
            .unwrap();
    }
}

fn pause() {
    std::thread::sleep(std::time::Duration::from_millis(1100));
}

/// 本来就有同一本书、什么都没改过(只打开看过)的设备第一次加入:它的自动书名、未读不能盖掉别处改过的。
#[test]
fn joining_with_an_untouched_copy_of_a_book_keeps_the_edits_made_elsewhere() {
    // 有触发器记着的改动时间 / 没有(老库、换文件夹之后)
    for recorded in [true, false] {
        let (base, _folder, devices) = setup(&["a", "b"]);
        let (a, b) = (&devices[0], &devices[1]);
        a.shelve(DOC, "scan-001", "2026-10-01T00:00:00Z");
        b.shelve(DOC, "download", "2026-10-02T00:00:00Z");
        a.sync();
        a.db.update_document_fields(DOC, Some("量子化学"), Some("read")).unwrap();
        a.sync();
        pause();
        b.open_book(&retainpdf_core::models::domain::now_iso());
        if !recorded {
            b.conn().execute("DELETE FROM sync_dirty", []).unwrap();
        }

        for _ in 0..2 {
            b.sync();
            a.sync();
        }
        for device in [a, b] {
            assert_eq!((device.title().as_str(), device.reading_status().as_str()), ("量子化学", "read"), "recorded: {recorded}");
        }
        fs::remove_dir_all(base).unwrap();
    }
}

/// 加入之前在本机真改过的,按改的时间算:比别处的新就留下、发出去,别的字段照样收。
#[test]
fn edits_made_before_joining_count_from_when_they_were_made() {
    let (base, _folder, devices) = setup(&["a", "b", "c"]);
    let (a, b, c) = (&devices[0], &devices[1], &devices[2]);
    // c 很早以前把它标成在读
    c.shelve(DOC, "old", "2026-10-01T00:00:00Z");
    c.conn().execute("UPDATE item_files SET reading_status = 'reading'", []).unwrap();
    a.shelve(DOC, "scan-001", "2026-10-02T00:00:00Z");
    a.db.update_document_fields(DOC, Some("量子化学"), None).unwrap();
    a.sync();
    pause();
    b.shelve(DOC, "download", "2026-10-03T00:00:00Z");
    b.db.update_document_fields(DOC, None, Some("read")).unwrap();
    for device in [b, a, c, a, b, c] {
        device.sync();
    }
    for device in [a, b, c] {
        assert_eq!((device.title().as_str(), device.reading_status().as_str()), ("量子化学", "read"));
    }
    fs::remove_dir_all(base).unwrap();
}

/// 换到另一个已经有内容的同步文件夹,也是先收再发。
#[test]
fn switching_to_a_folder_with_content_does_not_push_defaults_over_it() {
    let (base, _folder, devices) = setup(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    a.shelve(DOC, "scan-001", "2026-10-01T00:00:00Z");
    a.db.update_document_fields(DOC, Some("量子化学"), Some("read")).unwrap();
    a.sync();
    let first = SyncEngine::new(b.db.clone(), &b.root, &base.join("cloud").join("Mine"), "b").unwrap();
    b.shelve(DOC, "download", "2026-10-02T00:00:00Z");
    assert_eq!(first.run_cycle().unwrap().exported, 1);
    pause();
    let report = b.sync();
    assert!(report.folder_changed);
    a.sync();
    for device in [a, b] {
        assert_eq!((device.title().as_str(), device.reading_status().as_str()), ("量子化学", "read"));
    }
    fs::remove_dir_all(base).unwrap();
}

/// 库里还指着、磁盘上却没了的文件:不当成删除发出去,别的设备自己那份留着;能从同步文件夹取回的取回来。
#[test]
fn files_missing_from_disk_are_not_sent_as_deleted_and_come_back() {
    let (base, _folder, devices) = setup(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    a.add_book(DOC, JOB, UPLOAD, "succeeded");
    a.sync();
    b.sync();
    let source = format!("uploads/{UPLOAD}/book.pdf");
    let output = format!("jobs/{JOB}/rendered/book-translated.pdf");
    fs::remove_file(a.root.join(&source)).unwrap();
    fs::remove_file(a.root.join(&output)).unwrap();
    // 同时有别的改动
    a.conn().execute("UPDATE uploads SET filename = 'renamed.pdf'", []).unwrap();
    a.conn().execute("UPDATE jobs SET updated_at = '2026-10-05T00:00:00Z'", []).unwrap();
    a.sync();
    b.sync();
    for path in [&source, &output] {
        assert!(b.root.join(path).is_file(), "{path} stays on the other device");
    }
    for path in [&source, &output] {
        assert_eq!(fs::read(a.root.join(path)).ok(), fs::read(b.root.join(path)).ok(), "{path} is fetched back");
    }
    assert_eq!(b.text("SELECT filename FROM uploads WHERE upload_id = ?1", UPLOAD).as_deref(), Some("renamed.pdf"));
    fs::remove_dir_all(base).unwrap();
}

/// 整个任务目录没了(盘没挂上、只复制了数据库):里面没登记的文件也不当成删除。
#[test]
fn a_whole_missing_job_directory_is_not_sent_as_deleted() {
    let (base, _folder, devices) = setup(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    a.add_book(DOC, JOB, UPLOAD, "succeeded");
    a.sync();
    b.sync();
    fs::remove_dir_all(a.root.join("jobs").join(JOB)).unwrap();
    a.conn().execute("UPDATE jobs SET updated_at = '2026-10-05T00:00:00Z'", []).unwrap();
    a.sync();
    b.sync();
    for path in [format!("jobs/{JOB}/translated/page-001.json"), format!("jobs/{JOB}/source/book.pdf")] {
        assert!(b.root.join(&path).is_file(), "{path} stays on the other device");
        assert!(a.root.join(&path).is_file(), "{path} is fetched back");
    }
    fs::remove_dir_all(base).unwrap();
}

/// 程序自己删的中间文件(库里没有任何地方指着它,任务目录还在)照旧当成删除传过去。
#[test]
fn files_the_program_pruned_are_still_deleted_everywhere() {
    let (base, _folder, devices) = setup(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    let scratch = format!("jobs/{JOB}/ocr/unpacked/copy.pdf");
    a.write(&scratch, b"a second copy");
    a.add_book(DOC, JOB, UPLOAD, "succeeded");
    a.sync();
    b.sync();
    assert!(b.root.join(&scratch).is_file());
    fs::remove_file(a.root.join(&scratch)).unwrap();
    a.conn().execute("UPDATE jobs SET updated_at = '2026-10-05T00:00:00Z'", []).unwrap();
    a.sync();
    b.sync();
    assert!(!b.root.join(&scratch).exists());
    assert!(b.root.join(format!("jobs/{JOB}/translated/page-001.json")).is_file());
    fs::remove_dir_all(base).unwrap();
}
