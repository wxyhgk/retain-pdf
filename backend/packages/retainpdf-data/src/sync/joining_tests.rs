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

// ---------------------------------------------------------------- 加入时别处已经删过

/// 完整的一本书:原文、任务和成品文件、笔记、高亮、对话、记忆、标签、文件夹。内容都是 2026-10 的(`add_book` 写的时间)。
fn furnish(device: &Device) {
    device.add_book(DOC, JOB, UPLOAD, "succeeded");
    let (tag, _) = device.db.create_tag("Quantum", "", "local").unwrap();
    device.db.set_document_tags(DOC, &[tag.tag_id]).unwrap();
    device
        .conn()
        .execute_batch(&format!(
            "INSERT INTO collections(collection_id, name, created_at) VALUES('col-1', 'Reading', '2026-10-01T00:00:00Z');
             INSERT INTO collection_items(collection_id, item_id, added_at) VALUES('col-1', '{DOC}', '2026-10-01T00:00:00Z');
             INSERT INTO library_items(item_id, item_type, parent_item_id, created_at, updated_at) VALUES
                 ('note-1', 'note', '{DOC}', '2026-10-01T00:00:00Z', '2026-10-01T00:00:00Z'),
                 ('hl-1', 'annotation', '{DOC}', '2026-10-01T00:00:00Z', '2026-10-01T00:00:00Z');
             INSERT INTO item_notes(item_id, file_id, pane, page, body) VALUES('note-1', '{DOC}', 'source', 1, '笔记');
             INSERT INTO item_annotations(item_id, file_id, annotation_type, color, pane, page, rects_json, sort_y, quote_exact)
                 VALUES('hl-1', '{DOC}', 'highlight', 'yellow', 'source', 1, '[]', 0.1, '高亮');
             INSERT INTO ask_conversations(conversation_id, kind, status, document_id, created_at, updated_at)
                 VALUES('conv-main-{DOC}-0001', 'main', 'open', '{DOC}', '2026-10-01T00:00:00Z', '2026-10-01T00:00:00Z');
             INSERT INTO ask_conversation_messages(message_id, conversation_id, seq, role, text, document_id, created_at, order_key) VALUES
                 ('msg-1', 'conv-main-{DOC}-0001', 1, 'user', '问', '{DOC}', '2026-10-01T00:00:00Z', '1790812800000-x-0000'),
                 ('msg-2', 'conv-main-{DOC}-0001', 2, 'assistant', '答', '{DOC}', '2026-10-01T00:00:00Z', '1790812800000-x-0001');
             INSERT INTO ask_memories(memory_id, scope, document_id, category, text, status, origin, created_at, updated_at)
                 VALUES('mem-1', 'book', '{DOC}', 'term', '记忆', 'active', 'user', '2026-10-01T00:00:00Z', '2026-10-01T00:00:00Z');"
        ))
        .unwrap();
}

/// 用户在这台设备上把 [`furnish`] 的都删了。
fn throw_away(device: &Device) {
    device
        .conn()
        .execute_batch(&format!(
            "DELETE FROM ask_conversations;
             DELETE FROM jobs WHERE job_id = '{JOB}';
             DELETE FROM uploads WHERE upload_id = '{UPLOAD}';
             DELETE FROM library_items WHERE item_id = '{DOC}';
             DELETE FROM collections;
             DELETE FROM tags;"
        ))
        .unwrap();
    for dir in [format!("jobs/{JOB}"), format!("uploads/{UPLOAD}"), format!("documents/{DOC}")] {
        fs::remove_dir_all(device.root.join(dir)).unwrap();
    }
}

fn assert_whole_book(device: &Device, context: &str) {
    for (table, rows) in [
        ("library_documents", 1), ("jobs", 1), ("uploads", 1), ("item_notes", 1), ("item_annotations", 1), ("ask_memories", 1),
        ("ask_conversation_messages", 2), ("item_tags", 1), ("tags", 1), ("collection_items", 1), ("job_artifact_entries", 4),
    ] {
        assert_eq!(device.count(&format!("SELECT COUNT(*) FROM {table}")), rows, "{context}: {table}");
    }
    assert_eq!(device.count(&format!("SELECT COUNT(*) FROM ask_conversations WHERE status = 'open' AND document_id = '{DOC}'")), 1, "{context}");
    for path in [
        format!("uploads/{UPLOAD}/book.pdf"),
        format!("documents/{DOC}/thumbnail.jpg"),
        format!("jobs/{JOB}/translated/page-001.json"),
        format!("jobs/{JOB}/rendered/book-translated.pdf"),
    ] {
        assert!(device.root.join(&path).is_file(), "{context}: {path}");
    }
    assert_eq!(device.db.sync_pending_summary(5).unwrap().0, 0, "{context}: {:?}", device.db.sync_pending_summary(5).unwrap());
}

fn settle(devices: &[&Device]) {
    for _ in 0..8 {
        let reports: Vec<_> = devices.iter().map(|device| device.sync()).collect();
        if reports.iter().all(|report| report.exported + report.applied == 0) {
            return;
        }
    }
    panic!("the devices keep sending changes to each other");
}

/// 本机从没和这个同步文件夹同步过的书,别处早就删过同一本:不管哪边晚,连同挂在它下面的全部内容和文件都留着,
/// 并且在别的设备上回来。
#[test]
fn a_book_that_was_never_synced_here_is_not_deleted_by_an_old_tombstone() {
    for touched_after_the_delete in [false, true] {
        for switched_folder in [false, true] {
            let context = format!("touched after: {touched_after_the_delete}, switched folder: {switched_folder}");
            let (base, folder, devices) = setup(&["a", "b", "c"]);
            let (a, b, c) = (&devices[0], &devices[1], &devices[2]);
            furnish(a);
            settle(&[a, c]);
            furnish(b);
            if switched_folder {
                let first = SyncEngine::new(b.db.clone(), &b.root, &base.join("cloud").join("Mine"), "b").unwrap();
                first.run_cycle().unwrap();
            }
            throw_away(a);
            settle(&[a, c]);
            assert_eq!(c.count("SELECT COUNT(*) FROM library_items"), 0);
            if touched_after_the_delete {
                b.db.update_document_fields(DOC, Some("b 改过的"), Some("reading")).unwrap();
            }

            b.sync();
            assert_whole_book(b, &context);
            settle(&[b, a, c]);
            let late = Device::new(&base, "late", &folder);
            settle(&[&late, b, a, c]);
            for device in [a, b, c, &late] {
                assert_whole_book(device, &context);
                assert_eq!(device.title(), if touched_after_the_delete { "b 改过的" } else { "Book" });
            }
            // 加入以后就是平常的规矩:再删就是删了
            throw_away(c);
            settle(&[c, a, b, &late]);
            for device in [a, b, &late] {
                assert_eq!(device.count("SELECT COUNT(*) FROM library_items"), 0, "{context}");
                assert!(!device.root.join(format!("jobs/{JOB}")).exists());
            }
            fs::remove_dir_all(base).unwrap();
        }
    }
}

/// 别处的删除在本机加入以后才露面(那台设备一直没联网):加入之前删的,同样不算数。
#[test]
fn a_delete_made_before_joining_that_shows_up_later_does_not_count_either() {
    let (base, _folder, devices) = setup(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    furnish(a);
    a.sync();
    throw_away(a);
    pause();
    furnish(b);
    b.sync();
    settle(&[a, b]);
    for device in [a, b] {
        assert_whole_book(device, "late tombstone");
    }
    fs::remove_dir_all(base).unwrap();
}

/// 收到一半出错(已经看过别处的删除)再接着来,也留着。
#[test]
fn an_interrupted_first_sync_still_keeps_books_deleted_elsewhere() {
    let (base, folder, devices) = setup(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    furnish(a);
    a.sync();
    throw_away(a);
    a.sync();
    furnish(b);
    let broken = folder.join("devices").join("ffffffffffffffff");
    fs::create_dir_all(broken.join("changes")).unwrap();
    let alien = serde_json::json!({"kind": "tag", "key": "t", "clock": "1-1-x", "device": "somebody-else", "deleted": true});
    fs::write(broken.join("changes").join("00000001.jsonl"), format!("{alien}\n{{\"segment_end\":1}}\n")).unwrap();
    assert!(b.engine.run_cycle().is_err());
    fs::remove_dir_all(broken).unwrap();
    settle(&[b, a]);
    for device in [a, b] {
        assert_whole_book(device, "interrupted");
    }
    fs::remove_dir_all(base).unwrap();
}

/// 对照:以前同步过、只是坏库恢复丢了记账的,别处删了的照样删。
#[test]
fn a_restored_database_still_honours_deletes_made_elsewhere() {
    let (base, _folder, devices) = setup(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    furnish(a);
    settle(&[a, b]);
    let backup = b.db.create_backup(crate::db::backup::KIND_MANUAL).unwrap();
    throw_away(a);
    a.sync();
    let mut bytes = fs::read(b.db.path()).unwrap();
    bytes[..100].fill(0);
    fs::write(b.db.path(), bytes).unwrap();
    assert!(b.db.restore_over_current(&backup.id).outcome.unwrap().unwrap().sync_reset);
    settle(&[b, a]);
    for device in [a, b] {
        for table in ["library_items", "jobs", "uploads", "ask_conversations", "ask_memories", "collection_items"] {
            assert_eq!(device.count(&format!("SELECT COUNT(*) FROM {table}")), 0, "{table}");
        }
        assert!(!device.root.join(format!("jobs/{JOB}")).exists());
    }
    fs::remove_dir_all(base).unwrap();
}
