//! 阅读页的笔记、高亮、AI 对话、消息、记忆在几台设备之间同步(2026-12-24)。

use std::fs;
use std::path::Path;

use rusqlite::params;

use super::merge::CONFLICT_COPY_NOTICE;
use super::store::SYNC_FORMAT_VERSION;
use super::tests::{eager, setup, Device};
use super::SyncEngine;
use crate::db::{
    AskAnswerSave, AskCompactionInserted, AskConversationChanges, AskConversationDeleted, AskConversationFilter, AskMemoryCreated,
    AskMessagesAppended, AskMessagesSuperseded, AskSideClosed, AskSideCreated, AskTurnBegun, HighlightCreated, HighlightRect,
    NewAskCompaction, NewAskConversationMessage, NewAskMemory, NewAskSideConversation, NewHighlight, NewNote, NoteChanges,
    NoteCreated, NotePoint, NoteUpdated,
};

const BOOK: &str = "b00c000000000000000000000000000000000000000000000000000000000001";
const OTHER_BOOK: &str = "b00c000000000000000000000000000000000000000000000000000000000002";

fn pause() {
    std::thread::sleep(std::time::Duration::from_millis(3));
}

impl Device {
    fn shelf(&self, book: &str) {
        self.conn()
            .execute_batch(&format!(
                "INSERT INTO library_items(item_id, item_type, created_at, updated_at)
                     VALUES('{book}', 'reference', '2026-12-01T00:00:00Z', '2026-12-01T00:00:00Z');
                 INSERT INTO item_references(item_id, title) VALUES('{book}', 'Book');
                 INSERT INTO item_files(file_id, item_id, source_filename, page_count, bytes, added_at, updated_at)
                     VALUES('{book}', '{book}', 'book.pdf', 3, 11, '2026-12-01T00:00:00Z', '2026-12-01T00:00:00Z');"
            ))
            .unwrap();
    }

    fn note(&self, book: &str, body: &str) -> String {
        let new = NewNote {
            document_id: book,
            pane: "source",
            page: 2,
            translation_version_id: None,
            item_id: Some("p002-b0001"),
            point: Some(NotePoint { x: 0.25, y: 0.5 }),
            selected_text: "Fock",
            body,
            conversation_id: None,
            message_id: None,
            important: false,
        };
        match self.db.create_note(&new, 1000).unwrap() {
            NoteCreated::Created(note) => note.note_id,
            _ => panic!("note"),
        }
    }

    fn write_note(&self, book: &str, id: &str, body: &str) {
        let changed = self.db.update_note(book, id, &NoteChanges { body: Some(body), ..Default::default() }).unwrap();
        assert!(matches!(changed, NoteUpdated::Updated(_)), "note is there");
    }

    fn mark_note(&self, id: &str, important: bool) {
        let changes = NoteChanges { important: Some(important), ..Default::default() };
        assert!(matches!(self.db.update_note(BOOK, id, &changes).unwrap(), NoteUpdated::Updated(_)), "note is there");
    }

    /// 书上唯一的那条笔记、那条高亮是不是重点。
    fn marks(&self) -> (bool, bool) {
        (self.db.list_notes(BOOK).unwrap()[0].important, self.db.list_highlights(BOOK).unwrap()[0].important)
    }

    fn bodies(&self, book: &str) -> Vec<String> {
        let mut out: Vec<String> = self.db.list_notes(book).unwrap().into_iter().map(|note| note.body).collect();
        out.sort();
        out
    }

    fn highlight(&self, book: &str, text: &str) -> String {
        let new = NewHighlight {
            document_id: book,
            pane: "source",
            page: 1,
            translation_version_id: None,
            item_id: None,
            rects: &[HighlightRect { x: 0.1, y: 0.2, w: 0.3, h: 0.01 }],
            text,
            color: "yellow",
            important: false,
        };
        match self.db.create_highlight(&new, 1000).unwrap() {
            HighlightCreated::Created(highlight) => highlight.highlight_id,
            _ => panic!("highlight"),
        }
    }

    fn main_of(&self, book: Option<&str>) -> String {
        match book {
            Some(book) => self.db.ensure_book_main_ask_conversation(book).unwrap().expect("book").conversation_id,
            None => self.db.ensure_main_ask_conversation().unwrap().conversation_id,
        }
    }

    /// 一问一答,返回两条的编号。
    fn ask(&self, conversation: &str, book: Option<&str>, text: &str) -> Vec<String> {
        let message = |role: &str| NewAskConversationMessage {
            role: role.into(),
            text: format!("{text}{}", if role == "user" { "?" } else { "!" }),
            document_id: book.map(str::to_string),
            page: Some(1),
            session_id: Some(format!("session-of-{}", self.root.file_name().unwrap().to_string_lossy())),
            client_message_id: Some(format!("{role}-{text}-{:08x}", fastrand::u32(..))),
            ..Default::default()
        };
        match self.db.append_ask_conversation_messages(conversation, &[message("user"), message("assistant")], 1000).unwrap() {
            AskMessagesAppended::Appended(messages) => messages.into_iter().map(|m| m.message_id).collect(),
            AskMessagesAppended::NotOpen => panic!("{conversation} is not open"),
            _ => panic!("append"),
        }
    }

    fn texts(&self, conversation: &str) -> Vec<String> {
        self.db.list_ask_conversation_messages(conversation, None, 10_000).unwrap().into_iter().map(|m| m.text).collect()
    }

    fn archive(&self, conversation: &str) {
        let changes = AskConversationChanges { status: Some("archived"), ..Default::default() };
        self.db.update_ask_conversation(conversation, &changes).unwrap();
    }

    fn delete_conversation(&self, conversation: &str) {
        assert!(matches!(self.db.delete_ask_conversation(conversation).unwrap(), AskConversationDeleted::Deleted { .. }));
    }

    fn remember(&self, book: Option<&str>, text: &str, replaces: Option<&str>) -> String {
        let new = NewAskMemory {
            scope: if book.is_some() { "book" } else { "user" }.into(),
            document_id: book.map(str::to_string),
            category: "other".into(),
            text: text.into(),
            origin: "user".into(),
            replaces: replaces.map(str::to_string),
            ..Default::default()
        };
        match self.db.create_ask_memory(&new, 1000).unwrap() {
            AskMemoryCreated::Created(memory) => memory.memory_id,
            _ => panic!("memory"),
        }
    }

    /// 用户在本机删一本书。
    fn remove_book(&self, book: &str) {
        assert!(self.db.delete_document(book).unwrap());
    }

    fn waiting(&self) -> usize {
        self.db.sync_pending_summary(10).unwrap().0
    }
}

/// 几台设备轮流同步,直到一整圈没有新东西。
fn settle(devices: &[&Device]) {
    for _ in 0..12 {
        let mut quiet = true;
        for device in devices {
            let report = device.sync();
            quiet &= report.exported + report.applied == 0;
        }
        if quiet {
            return;
        }
    }
    panic!("the devices keep sending changes to each other");
}

/// 一台设备上看得到的阅读内容(各设备最后要一模一样;只在本机有意义的列不看)。
fn reading(device: &Device) -> Vec<String> {
    let conn = device.conn();
    let mut out = Vec::new();
    for sql in [
        "SELECT 'note ' || i.item_id || '|' || COALESCE(i.deleted_at, '-') || '|' || i.updated_at || '|' || n.page || '|' || n.body
             || '|' || COALESCE(n.point_x, '') || '|' || COALESCE(n.source_conversation_id, '') || '|' || COALESCE(n.source_message_id, '')
         FROM item_notes n JOIN library_items i ON i.item_id = n.item_id",
        "SELECT 'highlight ' || i.item_id || '|' || COALESCE(i.deleted_at, '-') || '|' || a.quote_exact || '|' || a.rects_json
         FROM item_annotations a JOIN library_items i ON i.item_id = a.item_id",
        "SELECT 'conversation ' || conversation_id || '|' || kind || '|' || status || '|' || COALESCE(document_id, '') || '|' || title
             || '|' || COALESCE(parent_id, '') || '|' || COALESCE(forked_from_message_id, '') || '|' || COALESCE(summary, '') || '|' || updated_at
         FROM ask_conversations",
        "SELECT 'message ' || conversation_id || '|' || printf('%05d', seq) || '|' || message_id || '|' || role || '|' || text
             || '|' || COALESCE(superseded_at, '') || '|' || COALESCE(document_id, '') || '|' || COALESCE(side_conversation_id, '')
             || '|' || status || '|' || COALESCE(blocks_json, '') || '|' || COALESCE(error_json, '')
         FROM ask_conversation_messages",
        "SELECT 'memory ' || memory_id || '|' || status || '|' || text || '|' || COALESCE(superseded_by, '') || '|' || COALESCE(deleted_at, '')
             || '|' || COALESCE(source_message_id, '')
         FROM ask_memories",
        "SELECT 'fts ' || memory_id || '|' || text FROM ask_memories_fts",
    ] {
        let mut stmt = conn.prepare(&format!("{sql} ORDER BY 1")).unwrap();
        let rows = stmt.query_map([], |row| row.get::<_, String>(0)).unwrap();
        out.extend(rows.map(Result::unwrap));
    }
    out
}

/// 各设备内容一致;每个对话的消息从 1 连着数、问后面紧跟着它的答;每本书最多一个开着的主对话;没有东西卡着。
fn assert_same(devices: &[&Device], context: &str) {
    let first = reading(devices[0]);
    for device in &devices[1..] {
        let other = reading(device);
        let missing: Vec<_> = first.iter().filter(|line| !other.contains(line)).collect();
        let extra: Vec<_> = other.iter().filter(|line| !first.contains(line)).collect();
        assert!(missing.is_empty() && extra.is_empty(), "{context}\nonly on the first: {missing:#?}\nonly on this one: {extra:#?}");
    }
    for device in devices {
        assert_eq!(device.waiting(), 0, "{context}: {:?}", device.db.sync_pending_summary(5).unwrap());
        for conversation in device.db.list_ask_conversations(&AskConversationFilter::default()).unwrap() {
            let messages = device.db.list_ask_conversation_messages(&conversation.conversation_id, None, 10_000).unwrap();
            let seqs: Vec<i64> = messages.iter().map(|m| m.seq).collect();
            assert_eq!(seqs, (1..=messages.len() as i64).collect::<Vec<_>>(), "{context}");
            for (index, message) in messages.iter().enumerate().filter(|(_, m)| m.role == "user" && m.text.ends_with('?')) {
                assert_eq!(messages[index + 1].text, message.text.replace('?', "!"), "{context}: the answer follows its question");
            }
        }
        let twice = device.count(
            "SELECT COUNT(*) FROM (SELECT 1 FROM ask_conversations WHERE kind = 'main' AND status = 'open'
                 GROUP BY COALESCE(document_id, '') HAVING COUNT(*) > 1)",
        );
        assert_eq!(twice, 0, "{context}");
    }
}

/// 几台设备都有同一本书。
fn with_book(names: &[&str]) -> (std::path::PathBuf, std::path::PathBuf, Vec<Device>) {
    let (base, folder, devices) = setup(names);
    devices[0].shelf(BOOK);
    settle(&devices.iter().collect::<Vec<_>>());
    (base, folder, devices)
}

// ---------------------------------------------------------------- 笔记、高亮

#[test]
fn notes_and_highlights_arrive_change_and_go_to_the_trash() {
    let (base, _folder, devices) = with_book(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    let note = a.note(BOOK, "第一版");
    let highlight = a.highlight(BOOK, "Fock operator");
    let sent = a.sync();
    assert_eq!(sent.exported, 2, "笔记、高亮各一条,不再当成书发: {sent:?}");
    assert_eq!(b.sync().applied, 2);
    assert_eq!(b.db.get_note(BOOK, &note).unwrap(), a.db.get_note(BOOK, &note).unwrap());
    assert_eq!(b.db.list_highlights(BOOK).unwrap(), a.db.list_highlights(BOOK).unwrap());
    assert_eq!(b.sync().exported, 0, "收到的不再发出去");

    b.write_note(BOOK, &note, "第二版");
    settle(&[b, a]);
    assert_eq!(a.bodies(BOOK), ["第二版"]);

    assert!(a.db.trash_note(BOOK, &note).unwrap());
    assert!(b.db.trash_highlight(BOOK, &highlight).unwrap());
    settle(&[a, b]);
    for device in [a, b] {
        assert!(device.db.list_notes(BOOK).unwrap().is_empty());
        assert!(device.db.list_highlights(BOOK).unwrap().is_empty());
    }
    assert_same(&[a, b], "trash");
    fs::remove_dir_all(base).unwrap();
}

#[test]
fn different_edits_to_one_note_both_stay() {
    let (base, _folder, devices) = with_book(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    let note = a.note(BOOK, "原来的");
    settle(&[a, b]);
    a.write_note(BOOK, &note, "a 改了正文");
    pause();
    let moved = NoteChanges { page: Some(3), point: Some(Some(NotePoint { x: 0.9, y: 0.9 })), ..Default::default() };
    b.db.update_note(BOOK, &note, &moved).unwrap();
    settle(&[b, a]);
    for device in [a, b] {
        let got = device.db.get_note(BOOK, &note).unwrap().unwrap();
        assert_eq!((got.body.as_str(), got.page, got.point.unwrap().x), ("a 改了正文", 3, 0.9));
        assert_eq!(device.db.list_notes(BOOK).unwrap().len(), 1, "没有同时改正文,不另存");
    }
    fs::remove_dir_all(base).unwrap();
}

/// 两台设备离线都改了正文:晚的留在原处,早的另存成一条;每台设备都是同样的两条,再怎么同步也不多出来。
#[test]
fn a_note_body_edited_on_two_devices_keeps_both_versions() {
    let (base, folder, devices) = with_book(&["a", "b", "c"]);
    let (a, b, c) = (&devices[0], &devices[1], &devices[2]);
    let note = a.note(BOOK, "原来的");
    settle(&[a, b, c]);
    a.write_note(BOOK, &note, "a 写的一大段");
    pause();
    b.write_note(BOOK, &note, "b 写的一大段");
    settle(&[b, c, a]);
    for device in [a, b, c] {
        assert_eq!(device.db.get_note(BOOK, &note).unwrap().unwrap().body, "b 写的一大段");
        let notes = device.db.list_notes(BOOK).unwrap();
        assert_eq!(notes.len(), 2);
        let copy = notes.iter().find(|n| n.note_id != note).unwrap();
        assert_eq!(copy.body, format!("{CONFLICT_COPY_NOTICE}a 写的一大段"));
        assert!(copy.note_id.starts_with(&format!("{note}-c")), "{}", copy.note_id);
        assert_eq!((copy.page, copy.point), (2, Some(NotePoint { x: 0.25, y: 0.5 })), "同一个位置");
    }
    // 之后轮着改(都看过对方的)不算同时改
    c.write_note(BOOK, &note, "c 接着改");
    settle(&[c, a, b]);
    a.write_note(BOOK, &note, "a 再接着改");
    settle(&[a, b, c]);
    // 副本可以删,不会再长出来
    let copy = a.db.list_notes(BOOK).unwrap().into_iter().find(|n| n.note_id != note).unwrap().note_id;
    b.db.trash_note(BOOK, &copy).unwrap();
    settle(&[b, a, c]);
    let late = Device::new(&base, "late", &folder);
    settle(&[&late, a, b, c]);
    for device in [a, b, c, &late] {
        assert_eq!(device.bodies(BOOK), ["a 再接着改"]);
    }
    assert_same(&[a, b, c, &late], "conflict copies");
    fs::remove_dir_all(base).unwrap();
}

/// 一台删、一台改正文,谁先谁后都一样:笔记留着,是改过的样子。看过那次改动之后再删的才算删。
#[test]
fn a_note_edited_on_one_device_survives_the_delete_on_another() {
    for delete_first in [true, false] {
        let (base, _folder, devices) = with_book(&["a", "b", "c"]);
        let (a, b, c) = (&devices[0], &devices[1], &devices[2]);
        let note = a.note(BOOK, "原来的");
        settle(&[a, b, c]);
        let edit = || b.write_note(BOOK, &note, "b 改过的");
        let delete = || assert!(a.db.trash_note(BOOK, &note).unwrap());
        if delete_first {
            delete();
            pause();
            edit();
        } else {
            edit();
            pause();
            delete();
        }
        settle(&[a, c, b]);
        for device in [a, b, c] {
            assert_eq!(device.bodies(BOOK), ["b 改过的"], "delete_first: {delete_first}");
        }
        c.db.trash_note(BOOK, &note).unwrap();
        settle(&[c, b, a]);
        for device in [a, b, c] {
            assert!(device.bodies(BOOK).is_empty(), "delete_first: {delete_first}");
        }
        assert_same(&[a, b, c], "edit and delete");
        fs::remove_dir_all(base).unwrap();
    }
}

/// 译文版本不同步:钉在译文上的笔记、高亮照样到,那一列在别的设备上空着;别的设备改了正文发回来,这台设备上还指着原来的版本。
#[test]
fn a_missing_translation_version_neither_blocks_nor_loses_the_reference() {
    let (base, _folder, devices) = with_book(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    a.conn()
        .execute("INSERT INTO translation_versions(version_id, document_id, created_at) VALUES('tv-a', ?1, 't')", params![BOOK])
        .unwrap();
    let note = a.note(BOOK, "钉在译文上");
    a.db.update_note(BOOK, &note, &NoteChanges { translation_version_id: Some(Some("tv-a")), ..Default::default() }).unwrap();
    let highlight = a.highlight(BOOK, "x");
    a.conn().execute("UPDATE item_annotations SET translation_version_id = 'tv-a' WHERE item_id = ?1", params![highlight]).unwrap();
    settle(&[a, b]);
    assert_eq!(b.waiting(), 0);
    assert_eq!(b.db.get_note(BOOK, &note).unwrap().unwrap().translation_version_id, None);
    assert_eq!(b.db.list_highlights(BOOK).unwrap().len(), 1);

    b.write_note(BOOK, &note, "b 改过的");
    settle(&[b, a]);
    let back = a.db.get_note(BOOK, &note).unwrap().unwrap();
    assert_eq!((back.body.as_str(), back.translation_version_id.as_deref()), ("b 改过的", Some("tv-a")));
    // 在 b 上清掉它是真的改动
    b.db.update_note(BOOK, &note, &NoteChanges { translation_version_id: Some(None), ..Default::default() }).unwrap();
    settle(&[b, a]);
    assert_eq!(a.db.get_note(BOOK, &note).unwrap().unwrap().translation_version_id, None);
    fs::remove_dir_all(base).unwrap();
}

// ---------------------------------------------------------------- 对话

/// 两台设备离线各开主对话、各聊几轮:是同一个对话,两边的消息都在,逐条一样,问和答挨着。
#[test]
fn two_devices_asking_offline_end_up_with_one_conversation_and_every_message() {
    for book in [Some(BOOK), None] {
        let (base, folder, devices) = with_book(&["a", "b"]);
        let (a, b) = (&devices[0], &devices[1]);
        let (on_a, on_b) = (a.main_of(book), b.main_of(book));
        assert_eq!(on_a, on_b, "编号由书算出来");
        for turn in 0..4 {
            a.ask(&on_a, book, &format!("a{turn}"));
            pause();
            b.ask(&on_b, book, &format!("b{turn}"));
            pause();
        }
        settle(&[b, a]);
        let expected: Vec<String> =
            (0..4).flat_map(|turn| ["a", "b"].map(|d| [format!("{d}{turn}?"), format!("{d}{turn}!")])).flatten().collect();
        for device in [a, b] {
            assert_eq!(device.texts(&on_a), expected);
        }
        // 只在本机有意义的不发
        assert_eq!(b.count("SELECT COUNT(DISTINCT session_id) FROM ask_conversation_messages"), 1);
        assert_eq!(b.count("SELECT COUNT(*) FROM ask_conversation_messages WHERE session_id IS NULL AND client_message_id IS NULL"), 8);
        // 分页接得上
        let page = b.db.list_ask_conversation_messages(&on_a, Some(9), 4).unwrap();
        assert_eq!(page.iter().map(|m| m.seq).collect::<Vec<_>>(), [5, 6, 7, 8]);
        // 接着问的排在看过的消息后面,后加入的设备也一样
        a.ask(&on_a, book, "after");
        let late = Device::new(&base, "late", &folder);
        settle(&[a, &late, b]);
        assert_eq!(late.texts(&on_a).last().unwrap(), "after!");
        assert_same(&[a, b, &late], "offline turns");
        fs::remove_dir_all(base).unwrap();
    }
}

/// 别的设备时钟快很多:看过它的消息以后再问,照样排在它后面。
#[test]
fn a_question_asked_after_seeing_messages_from_a_fast_clock_comes_after_them() {
    let (base, _folder, devices) = with_book(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    let main = a.main_of(Some(BOOK));
    a.ask(&main, Some(BOOK), "fast");
    a.conn()
        .execute("UPDATE ask_conversation_messages SET order_key = '9' || substr(order_key, 2)", [])
        .unwrap();
    settle(&[a, b]);
    b.ask(&main, Some(BOOK), "later");
    settle(&[b, a]);
    for device in [a, b] {
        assert_eq!(device.texts(&main), ["fast?", "fast!", "later?", "later!"]);
    }
    fs::remove_dir_all(base).unwrap();
}

/// 以前的随机编号:两台设备各开了一个。建得早的留着开,另一个归档,消息都在、查得到;正在归档那个里聊的,那一轮照样存。
#[test]
fn two_open_main_conversations_with_old_ids_settle_on_the_same_one() {
    for book in [Some(BOOK), None] {
        let (base, _folder, devices) = with_book(&["a", "b", "c"]);
        let (a, b, c) = (&devices[0], &devices[1], &devices[2]);
        for (device, id) in [(a, "conv-20261127000001-aaaaaa"), (b, "conv-20261126000001-bbbbbb")] {
            device
                .conn()
                .execute(
                    "INSERT INTO ask_conversations(conversation_id, kind, status, document_id, created_at, updated_at)
                     VALUES(?1, 'main', 'open', ?2, '2026-12-02T00:00:00Z', '2026-12-02T00:00:00Z')",
                    params![id, book],
                )
                .unwrap();
        }
        let (on_a, on_b, on_c) = (a.main_of(book), b.main_of(book), c.main_of(book));
        a.ask(&on_a, book, "a");
        b.ask(&on_b, book, "b");
        c.ask(&on_c, book, "c");
        a.sync();
        c.sync();
        b.sync();
        a.sync();
        a.ask(&on_a, book, "a while syncing");
        settle(&[c, a, b]);
        for device in [a, b, c] {
            assert_eq!(device.main_of(book), on_b, "最早的那个");
            assert_eq!(device.texts(&on_a), ["a?", "a!", "a while syncing?", "a while syncing!"]);
            assert_eq!((device.texts(&on_b).len(), device.texts(&on_c).len()), (2, 2));
            let archived = AskConversationFilter { kind: Some("main"), status: Some("archived"), document_id: book, ..Default::default() };
            assert_eq!(device.db.list_ask_conversations(&archived).unwrap().len(), 2, "归档的查得到");
        }
        // 归档以后开新的:又是同一个编号
        b.archive(&on_b);
        settle(&[b, a, c]);
        assert_eq!(a.main_of(book), c.main_of(book));
        a.ask(&a.main_of(book), book, "next");
        settle(&[c, a, b]);
        assert_same(&[a, b, c], "old main conversations");
        fs::remove_dir_all(base).unwrap();
    }
}

/// 压缩摘要不同步。别的设备的消息插进摘要盖住的那段,或者盖住的问在别处作废了,摘要作废;插在后面的不影响。
#[test]
fn a_summary_is_dropped_when_messages_arrive_inside_what_it_covers() {
    let (base, _folder, devices) = with_book(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    let main = a.main_of(Some(BOOK));
    let first = a.ask(&main, Some(BOOK), "1");
    settle(&[a, b]);
    let compact = |device: &Device, upto: i64| {
        let id = device.db.list_ask_conversation_messages(&main, Some(upto + 1), 1).unwrap()[0].message_id.clone();
        let superseded_before = device.db.superseded_ask_messages_up_to(&main, upto).unwrap();
        let new = NewAskCompaction {
            covers_to_seq: upto,
            covers_to_message_id: Some(id),
            summary: format!("前 {upto} 条"),
            superseded_before,
            ..Default::default()
        };
        matches!(device.db.insert_ask_compaction(&main, &new).unwrap(), AskCompactionInserted::Inserted(_))
    };
    let covered = |device: &Device| device.db.latest_ask_compaction(&main).unwrap().map(|c| c.covers_to_seq);
    // b 离线问了一轮,a 后来又问了几轮、压到第 4 条
    b.ask(&main, Some(BOOK), "from b");
    pause();
    a.ask(&main, Some(BOOK), "2");
    a.ask(&main, Some(BOOK), "3");
    assert!(compact(a, 2));
    assert!(compact(a, 4));
    // 生成摘要的时候同步进来的消息插到了前面:存的时候核对出来
    let stale = NewAskCompaction {
        covers_to_seq: 6,
        covers_to_message_id: Some(a.db.list_ask_conversation_messages(&main, None, 1).unwrap()[0].message_id.clone()),
        summary: "x".into(),
        ..Default::default()
    };
    settle(&[b, a]);
    assert_eq!(a.texts(&main), ["1?", "1!", "from b?", "from b!", "2?", "2!", "3?", "3!"]);
    assert_eq!(covered(a), Some(2), "盖到第 4 条的没包含 b 的那轮,退回盖到第 2 条的");
    assert!(matches!(a.db.insert_ask_compaction(&main, &stale).unwrap(), AskCompactionInserted::Stale));
    assert_eq!(covered(b), None, "摘要只在压的那台设备上");

    // 插在后面的不影响
    b.ask(&main, Some(BOOK), "4");
    settle(&[b, a]);
    assert_eq!(covered(a), Some(2));
    // 盖住的问在 b 上改了
    let AskMessagesSuperseded::Superseded { message_ids, .. } = b.db.supersede_ask_messages_from(&main, &first[0]).unwrap() else {
        panic!("supersede")
    };
    assert_eq!(message_ids.len(), 10);
    settle(&[b, a]);
    assert_eq!(covered(a), None);
    assert!(a.db.list_live_ask_conversation_messages(&main, None, 100).unwrap().is_empty());
    assert_same(&[a, b], "compactions");
    fs::remove_dir_all(base).unwrap();
}

/// 作废只作废改问那时看得到的;别的设备同时另问的一轮不受影响。
#[test]
fn editing_a_question_does_not_drop_turns_asked_elsewhere_meanwhile() {
    let (base, _folder, devices) = with_book(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    let main = a.main_of(None);
    let first = a.ask(&main, None, "1");
    settle(&[a, b]);
    b.ask(&main, None, "from b");
    pause();
    assert!(matches!(a.db.supersede_ask_messages_from(&main, &first[0]).unwrap(), AskMessagesSuperseded::Superseded { .. }));
    a.ask(&main, None, "1 again");
    settle(&[a, b]);
    for device in [a, b] {
        let live: Vec<String> =
            device.db.list_live_ask_conversation_messages(&main, None, 100).unwrap().into_iter().map(|m| m.text).collect();
        assert_eq!(live, ["from b?", "from b!", "1 again?", "1 again!"]);
    }
    assert_same(&[a, b], "supersede");
    fs::remove_dir_all(base).unwrap();
}

/// 删对话:各设备都没了(连同消息、副对话)。另一台没看到删除、在那之后又聊了:整个对话连同以前的消息都回来。
/// 在删除之前聊的:跟着删。
#[test]
fn a_deleted_conversation_comes_back_whole_only_if_it_was_used_after_the_delete() {
    for asked_after in [true, false] {
        let (base, folder, devices) = with_book(&["a", "b", "c"]);
        let (a, b, c) = (&devices[0], &devices[1], &devices[2]);
        let main = a.main_of(Some(BOOK));
        let forked = a.ask(&main, Some(BOOK), "1");
        let side = NewAskSideConversation { parent_id: &main, forked_from_message_id: Some(&forked[0]), title: "side", document_id: None };
        let AskSideCreated::Created(side) = a.db.create_side_ask_conversation(&side).unwrap() else { panic!("side") };
        a.ask(&side.conversation_id, None, "in the side");
        settle(&[a, b, c]);
        assert_eq!(c.texts(&side.conversation_id).len(), 2);

        let ask = || {
            b.ask(&main, Some(BOOK), "offline");
        };
        let delete = || {
            a.archive(&main);
            a.delete_conversation(&main);
        };
        if asked_after {
            delete();
            pause();
            ask();
        } else {
            ask();
            pause();
            delete();
        }
        // 先只让 c 看到删除
        a.sync();
        c.sync();
        assert_eq!(c.count("SELECT COUNT(*) FROM ask_conversations"), 0);
        assert_eq!(c.waiting(), 0);
        let late = Device::new(&base, "late", &folder);
        settle(&[b, &late, c, a]);
        for device in [a, b, c, &late] {
            if asked_after {
                assert_eq!(device.texts(&main), ["1?", "1!", "offline?", "offline!"]);
                assert_eq!(device.texts(&side.conversation_id), ["in the side?", "in the side!"]);
            } else {
                assert_eq!(device.count("SELECT COUNT(*) FROM ask_conversations"), 0);
                assert_eq!(device.count("SELECT COUNT(*) FROM ask_conversation_messages"), 0);
            }
        }
        assert_same(&[a, b, c, &late], &format!("asked_after: {asked_after}"));
        if !asked_after {
            // 删掉的编号不再用
            assert_ne!(a.main_of(Some(BOOK)), main);
        }
        fs::remove_dir_all(base).unwrap();
    }
}

/// 时间只记到秒:同一秒里先发出去、别处删掉、又接着聊,对话那一行一个字没变,也要算在删除之后用过。
#[test]
fn a_conversation_used_again_within_the_same_second_still_outlives_the_delete() {
    let (base, _folder, devices) = with_book(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    let main = a.main_of(None);
    a.ask(&main, None, "1");
    settle(&[a, b]);
    a.archive(&main);
    a.delete_conversation(&main);
    pause();
    let same_second = b.text("SELECT updated_at FROM ask_conversations WHERE conversation_id = ?1", &main).unwrap();
    b.ask(&main, None, "2");
    b.conn().execute("UPDATE ask_conversations SET updated_at = ?1", params![same_second]).unwrap();
    settle(&[a, b]);
    for device in [a, b] {
        assert_eq!(device.texts(&main), ["1?", "1!", "2?", "2!"]);
    }
    assert_same(&[a, b], "same second");
    fs::remove_dir_all(base).unwrap();
}

/// 只删副对话,主对话和它的结论卡片留着。
#[test]
fn deleting_a_side_conversation_leaves_its_card() {
    let (base, _folder, devices) = with_book(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    let main = a.main_of(None);
    let side = NewAskSideConversation { parent_id: &main, forked_from_message_id: None, title: "", document_id: Some(BOOK) };
    let AskSideCreated::Created(side) = a.db.create_side_ask_conversation(&side).unwrap() else { panic!("side") };
    a.ask(&side.conversation_id, Some(BOOK), "deep");
    let AskSideClosed::Closed(_, Some(card)) = a.db.close_side_ask_conversation(&side.conversation_id, Some("结论")).unwrap() else {
        panic!("card")
    };
    settle(&[a, b]);
    let got = b.db.get_ask_conversation_message(&card.message_id).unwrap().unwrap();
    assert_eq!((got.role.as_str(), got.side_conversation_id), ("side_summary", Some(side.conversation_id.clone())));
    b.delete_conversation(&side.conversation_id);
    settle(&[b, a]);
    for device in [a, b] {
        assert!(device.db.get_ask_conversation(&side.conversation_id).unwrap().is_none());
        assert_eq!(device.texts(&main), ["结论"]);
    }
    assert_same(&[a, b], "side");
    fs::remove_dir_all(base).unwrap();
}

/// 删了很久以后,留着备用的原文清掉;整理同步文件夹时也不再抄。
#[test]
fn long_deleted_conversations_are_wiped_from_this_device_and_its_folder() {
    let (base, folder, _) = setup(&[]);
    let policy = || super::MaintenancePolicy { keep_deleted: chrono::Duration::zero(), ..eager() };
    let mut a = Device::new(&base, "a", &folder);
    a.engine = SyncEngine::new(a.db.clone(), &a.root, &folder, "a").unwrap().with_policy(policy());
    let main = a.main_of(None);
    a.ask(&main, None, "secret");
    a.sync();
    a.archive(&main);
    a.sync();
    a.delete_conversation(&main);
    for _ in 0..8 {
        pause();
        a.note_or_shelf(BOOK);
        a.sync();
    }
    assert_eq!(a.count("SELECT COUNT(*) FROM sync_pending"), 0);
    assert_eq!(a.count("SELECT COUNT(*) FROM sync_entities WHERE base_json LIKE '%secret%'"), 0);
    assert!(!folder_text(&folder).contains("secret"));
    fs::remove_dir_all(base).unwrap();
}

impl Device {
    /// 随便改点什么,好让同步有东西发。
    fn note_or_shelf(&self, book: &str) {
        if self.count("SELECT COUNT(*) FROM item_files") == 0 {
            self.shelf(book);
        }
        self.note(book, "x");
    }
}

fn folder_text(folder: &Path) -> String {
    let mut out = String::new();
    for device in fs::read_dir(folder.join("devices")).unwrap() {
        for segment in fs::read_dir(device.unwrap().path().join("changes")).into_iter().flatten() {
            out.push_str(&fs::read_to_string(segment.unwrap().path()).unwrap());
        }
    }
    out
}

// ---------------------------------------------------------------- 后端托管的会话:问先落库,回答边答边存

impl Device {
    /// 开始一轮,返回(问, 回答)的编号。回答是 `streaming`。
    fn begin(&self, conversation: &str, text: &str) -> (String, String) {
        let question = NewAskConversationMessage { role: "user".into(), text: format!("{text}?"), ..Default::default() };
        match self.db.begin_ask_turn(conversation, "agent", &question, 1000).unwrap() {
            AskTurnBegun::Begun { user, answer, .. } => (user.message_id, answer.message_id),
            other => panic!("{other:?}"),
        }
    }

    fn save(&self, answer: &str, text: &str, status: &str) -> bool {
        let save = AskAnswerSave {
            text: text.into(),
            status: status.into(),
            blocks: Some(serde_json::json!([{"type": "text", "text": text}])),
            error: (status != "complete" && status != "streaming").then(|| serde_json::json!({"reason": status, "message": "没答完"})),
            session_id: Some("s-local".into()),
            ..Default::default()
        };
        self.db.save_ask_answer(answer, &save).unwrap()
    }

    fn message(&self, id: &str) -> Option<crate::db::AskConversationMessageRecord> {
        self.db.get_ask_conversation_message(id).unwrap()
    }
}

/// 问先发;正在答的不发;答完、停掉、出错、后端停了答到一半都是定稿,连状态、内容块、原因一起发。
#[test]
fn an_answer_is_sent_once_it_is_settled_with_its_status_blocks_and_error() {
    let (base, folder, devices) = with_book(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    let main = a.main_of(None);
    for status in ["complete", "cancelled", "failed", "interrupted"] {
        let (question, answer) = a.begin(&main, status);
        assert!(a.save(&answer, "答到", "streaming"));
        settle(&[a, b]);
        assert!(b.message(&question).is_some(), "the question goes first");
        assert!(b.message(&answer).is_none(), "half an answer is not sent");
        assert!(!folder_text(&folder).contains("答到\""));
        // b 看到了问、还没看到答就接着问
        b.ask(&main, None, &format!("{status} meanwhile"));
        assert!(a.save(&answer, &format!("{status}!"), status));
        settle(&[a, b]);
        let (ours, theirs) = (a.message(&answer).unwrap(), b.message(&answer).unwrap());
        assert_eq!((theirs.status.as_str(), &theirs.blocks, &theirs.error), (status, &ours.blocks, &ours.error));
        assert_eq!(theirs.session_id, None);
        assert_eq!(theirs.seq, b.message(&question).unwrap().seq + 1, "the answer follows its question");
    }
    assert_same(&[a, b], "settled answers");
    fs::remove_dir_all(base).unwrap();
}

/// 正在答的时候,别的设备的消息插进来、把对话归档、把对话删掉:这边照样答完、存好、发出去;归档的还能接着问。
#[test]
fn an_answer_in_progress_survives_whatever_other_devices_do_to_the_conversation() {
    for what in ["insert", "archive", "delete", "delete main of a side"] {
        let (base, _folder, devices) = with_book(&["a", "b"]);
        let (a, b) = (&devices[0], &devices[1]);
        let main = a.main_of(Some(BOOK));
        a.ask(&main, Some(BOOK), "1");
        let conversation = if what == "delete main of a side" {
            let new = NewAskSideConversation { parent_id: &main, forked_from_message_id: None, title: "", document_id: None };
            let AskSideCreated::Created(side) = a.db.create_side_ask_conversation(&new).unwrap() else { panic!("side") };
            side.conversation_id
        } else {
            main.clone()
        };
        settle(&[a, b]);
        if what == "insert" {
            b.ask(&main, Some(BOOK), "from b");
        }
        pause();
        let (question, answer) = a.begin(&conversation, "2");
        assert!(a.save(&answer, "答到", "streaming"));
        a.sync();
        pause();
        match what {
            "insert" => {}
            "archive" => b.archive(&main),
            _ => {
                b.archive(&main);
                b.delete_conversation(&main);
            }
        }
        for device in [b, a, b, a] {
            device.sync();
        }
        assert!(a.save(&answer, "还在答", "streaming"), "{what}");
        assert!(a.save(&answer, "2!", "complete"), "{what}");
        settle(&[a, b]);
        for device in [a, b] {
            assert_eq!(device.message(&question).unwrap().seq + 1, device.message(&answer).unwrap().seq, "{what}");
            assert_eq!(device.message(&answer).unwrap().text, "2!", "{what}");
        }
        match what {
            "insert" => assert_eq!(a.texts(&main), ["1?", "1!", "from b?", "from b!", "2?", "2!"]),
            "archive" => {
                assert_eq!(b.db.get_ask_conversation(&main).unwrap().unwrap().status, "archived");
                let (_, more) = a.begin(&main, "3");
                assert!(a.save(&more, "3!", "complete"));
                settle(&[a, b]);
                // 用户自己在这台设备上归档的照旧不收
                b.archive(&main);
                let refused = b.db.begin_ask_turn(&main, "agent", &NewAskConversationMessage { role: "user".into(), ..Default::default() }, 10);
                assert!(matches!(refused.unwrap(), AskTurnBegun::NotOpen));
                settle(&[b, a]);
            }
            _ => assert_eq!(a.texts(&main)[..2], ["1?", "1!"], "{what}: 整个对话回来"),
        }
        assert_same(&[a, b], what);
        fs::remove_dir_all(base).unwrap();
    }
}

/// agent 会话、进程只在本机。收到别的设备的消息、别处作废了问,本机记着的会话就没听全。
#[test]
fn agent_sessions_stay_here_and_go_stale_when_messages_arrive() {
    let (base, folder, devices) = with_book(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    let main = a.main_of(None);
    // 问一轮、答完、记下 agent 听到了哪儿;返回开始时能不能接着用原来的会话
    let turn = |device: &Device, text: &str| -> bool {
        let question = NewAskConversationMessage { role: "user".into(), text: format!("{text}?"), ..Default::default() };
        let AskTurnBegun::Begun { answer, heard, .. } = device.db.begin_ask_turn(&main, "agent", &question, 1000).unwrap() else { panic!() };
        let current = device.db.ask_agent_session_is_current(&main, "agent", &heard.before).unwrap();
        device.db.remember_ask_agent_session(&main, "agent", Some("agent-session-1"), &heard.after).unwrap();
        assert!(device.save(&answer.message_id, &format!("{text}!"), "complete"));
        current
    };
    assert!(!turn(a, "1"));
    assert!(turn(a, "2"));
    settle(&[a, b]);
    assert_eq!(b.count("SELECT COUNT(*) FROM ask_agent_sessions"), 0);
    assert!(!folder_text(&folder).contains("agent-session-1"));
    assert!(turn(a, "3"), "同步本身不影响");
    // b 离线问的(没看到 3)插在中间:a 的会话里没有它
    b.ask(&main, None, "from b");
    pause();
    assert!(turn(a, "4"));
    settle(&[b, a]);
    assert!(!turn(a, "5"));
    assert!(turn(a, "6"));
    settle(&[a, b]);
    // b 把一条旧的问作废了:a 的会话还记得它
    let last = a.db.list_ask_conversation_messages(&main, None, 2).unwrap()[0].message_id.clone();
    b.db.supersede_ask_messages_from(&main, &last).unwrap();
    settle(&[b, a]);
    assert!(!turn(a, "7"));
    fs::remove_dir_all(base).unwrap();
}

/// 对方的版本没有这几列:它发来的不会把本机的清空;它改过再发回来,别处的还在;它升级以后,以前收到的补上,不会用空的盖掉别处的。
#[test]
fn columns_the_other_version_does_not_have_are_not_lost() {
    let (base, _folder, devices) = with_book(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    let main = a.main_of(None);
    b.sync();
    for column in ["blocks_json", "error_json"] {
        b.conn().execute_batch(&format!("ALTER TABLE ask_conversation_messages DROP COLUMN {column}")).unwrap();
    }
    let (question, answer) = a.begin(&main, "1");
    assert!(a.save(&answer, "1!", "failed"));
    let sent = a.message(&answer).unwrap();
    settle(&[a, b]);
    let superseded = "UPDATE ask_conversation_messages SET superseded_at = '2026-12-24T00:00:00Z' WHERE message_id = ?1";
    b.conn().execute(superseded, params![answer]).unwrap();
    settle(&[b, a]);
    let back = a.message(&answer).unwrap();
    assert!(back.superseded_at.is_some());
    assert_eq!((back.blocks, back.error), (sent.blocks.clone(), sent.error.clone()));

    // b 升级:列回来了,是空的
    for column in ["blocks_json", "error_json"] {
        b.conn().execute_batch(&format!("ALTER TABLE ask_conversation_messages ADD COLUMN {column} TEXT")).unwrap();
    }
    b.db.sync_state_set("schema_version", "50").unwrap();
    settle(&[b, a]);
    b.conn().execute("UPDATE ask_conversation_messages SET superseded_at = '2026-12-25T00:00:00Z' WHERE message_id = ?1", params![answer]).unwrap();
    settle(&[b, a]);
    for device in [a, b] {
        let message = device.message(&answer).unwrap();
        assert_eq!((message.blocks, message.error), (sent.blocks.clone(), sent.error.clone()));
        assert_eq!(message.superseded_at.as_deref(), Some("2026-12-25T00:00:00Z"));
        assert!(device.message(&question).is_some());
    }
    assert_same(&[a, b], "columns");
    fs::remove_dir_all(base).unwrap();
}

/// 旧正文(v56)只在本机:别的设备改了正文,被换下来的那份留在收到的这台上;版本号两台算出来一样。
#[test]
fn a_body_replaced_by_another_device_is_kept_here_and_not_sent() {
    let (base, _folder, devices) = with_book(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    let note = a.note(BOOK, "a 写的");
    settle(&[a, b]);
    pause();
    b.write_note(BOOK, &note, "b 整段换掉了");
    a.mark_note(&note, true);
    settle(&[a, b]);
    let old = |device: &Device| -> Vec<String> {
        device.db.list_note_versions(BOOK, &note).unwrap().unwrap().into_iter().map(|version| version.preview).collect()
    };
    assert_eq!((old(a), old(b)), (vec!["a 写的".to_string()], vec!["a 写的".to_string()]));
    let revision = |device: &Device| device.db.get_note(BOOK, &note).unwrap().unwrap().revision;
    assert_eq!(revision(a), revision(b));
    // 旧正文多一份不算改了笔记,没有东西要发
    a.conn().execute("INSERT INTO item_note_versions(item_id, body, replaced_at) VALUES(?1, '只在 a 上', '2026-01-01T00:00:00Z')", params![note]).unwrap();
    assert_eq!(a.db.sync_dirty_count().unwrap(), 0);
    settle(&[a, b]);
    assert_eq!((old(a).len(), old(b).len()), (2, 1));
    // 真删(清空的墓碑同步过来)旧正文跟着走
    a.conn().execute("DELETE FROM library_items WHERE item_id = ?1", params![note]).unwrap();
    settle(&[a, b]);
    for device in [a, b] {
        assert_eq!(device.count("SELECT COUNT(*) FROM item_note_versions"), 0);
    }
    fs::remove_dir_all(base).unwrap();
}

/// 标成重点(v55)跟着同步;两台各改各的,重点和正文都留下。
#[test]
fn important_marks_travel_and_survive_other_edits() {
    let (base, _folder, devices) = with_book(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    let (note, highlight) = (a.note(BOOK, "原来的"), a.highlight(BOOK, "x"));
    settle(&[a, b]);
    b.db.set_highlight_important(BOOK, &highlight, true).unwrap().unwrap();
    b.mark_note(&note, true);
    pause();
    a.write_note(BOOK, &note, "a 改正文");
    settle(&[a, b]);
    for device in [a, b] {
        assert_eq!(device.marks(), (true, true));
        assert_eq!(device.bodies(BOOK), ["a 改正文"]);
    }
    a.db.set_highlight_important(BOOK, &highlight, false).unwrap().unwrap();
    settle(&[a, b]);
    assert_eq!((a.marks(), b.marks()), ((true, false), (true, false)));
    assert_same(&[a, b], "important");
    fs::remove_dir_all(base).unwrap();
}

/// 两台都是升级上来的(记账里还没有「重点」这一列):一台标了重点,另一台在那之后改过、升级后这一列还是默认的「不是」,
/// 不能把标的盖掉。不论谁先同步、另一台的改动发没发出去。
#[test]
fn a_new_column_left_at_its_default_never_overrides_a_real_mark() {
    for (edit_sent_first, b_first) in [(false, false), (false, true), (true, false), (true, true)] {
        let (base, _folder, devices) = with_book(&["a", "b"]);
        let (a, b) = (&devices[0], &devices[1]);
        let (note, highlight) = (a.note(BOOK, "原来的"), a.highlight(BOOK, "x"));
        let old = |device: &Device| {
            for table in ["item_notes", "item_annotations"] {
                device.conn().execute_batch(&format!("ALTER TABLE {table} DROP COLUMN important")).unwrap();
            }
        };
        let upgrade = |device: &Device| {
            for table in ["item_notes", "item_annotations"] {
                device.conn().execute_batch(&format!("ALTER TABLE {table} ADD COLUMN important INTEGER NOT NULL DEFAULT 0")).unwrap();
            }
            device.db.sync_state_set("schema_version", "54").unwrap();
        };
        old(a);
        old(b);
        settle(&[a, b]);

        upgrade(a);
        a.db.set_highlight_important(BOOK, &highlight, true).unwrap().unwrap();
        a.mark_note(&note, true);
        pause();
        b.conn().execute("UPDATE item_notes SET body = 'b 改正文'", []).unwrap();
        b.conn().execute("UPDATE item_annotations SET quote_exact = 'y'", []).unwrap();
        if edit_sent_first {
            b.sync();
        }
        upgrade(b);
        if b_first { settle(&[b, a]) } else { settle(&[a, b]) }
        for device in [a, b] {
            assert_eq!(device.marks(), (true, true), "sent first {edit_sent_first}, b first {b_first}");
            assert_eq!(device.bodies(BOOK), ["b 改正文"]);
        }
        assert_same(&[a, b], "new column");
        fs::remove_dir_all(base).unwrap();
    }
}

/// 备份的那一刻正在答:恢复出来的半截算没答完,不盖掉别的设备上答完的那份。
#[test]
fn a_restored_half_answer_does_not_replace_the_finished_one() {
    let (base, _folder, devices) = with_book(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    let main = a.main_of(None);
    let (_, answer) = a.begin(&main, "1");
    assert!(a.save(&answer, "答到", "streaming"));
    let backup = a.db.create_backup(crate::db::backup::KIND_MANUAL).unwrap();
    assert!(a.save(&answer, "1!", "complete"));
    settle(&[a, b]);
    assert_eq!(a.db.restore_backup(&backup.id).unwrap(), Ok(()));
    assert_eq!(a.message(&answer).unwrap().status, "interrupted");
    settle(&[a, b]);
    for device in [a, b] {
        let message = device.message(&answer).unwrap();
        assert_eq!((message.text.as_str(), message.status.as_str()), ("1!", "complete"));
    }
    assert_same(&[a, b], "restored half answer");
    fs::remove_dir_all(base).unwrap();
}

// ---------------------------------------------------------------- 记忆

#[test]
fn memories_arrive_change_are_searchable_and_stay_forgotten() {
    let (base, _folder, devices) = with_book(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    let main = a.main_of(Some(BOOK));
    let asked = a.ask(&main, Some(BOOK), "1");
    let old = a.remember(None, "回答用英文写", None);
    let new = a.remember(None, "回答用中文写", Some(&old));
    let term = a.remember(Some(BOOK), "Hamiltonian 定译为哈密顿量", None);
    a.conn()
        .execute("UPDATE ask_memories SET source_conversation_id = ?1, source_message_id = ?2 WHERE memory_id = ?3", params![main, asked[1], term])
        .unwrap();
    settle(&[a, b]);
    let search = |device: &Device, text: &str| {
        let filter = crate::db::AskMemoryFilter { query: Some(text), limit: 10, ..Default::default() };
        device.db.list_ask_memories(&filter).unwrap().into_iter().map(|m| m.memory_id).collect::<Vec<_>>()
    };
    assert_eq!(search(b, "哈密顿量"), [term.clone()]);
    assert_eq!(b.db.get_ask_memory(&old).unwrap().unwrap().superseded_by.as_deref(), Some(new.as_str()));
    assert_eq!(b.db.get_ask_memory(&term).unwrap().unwrap().source_message_id.as_deref(), Some(asked[1].as_str()));

    b.db.update_ask_memory(&term, Some("Hamiltonian 定译为哈密尔顿算符"), None).unwrap();
    settle(&[b, a]);
    assert!(search(a, "哈密顿量").is_empty(), "全文索引跟着收到的改动走");
    assert_eq!(search(a, "哈密尔顿算符"), [term.clone()]);

    // 一台忘掉、一台同时改字:忘掉的留着忘掉
    a.db.delete_ask_memory(&term).unwrap();
    pause();
    b.db.update_ask_memory(&term, Some("又改了一次字"), None).unwrap();
    settle(&[b, a]);
    for device in [a, b] {
        assert_eq!(device.db.get_ask_memory(&term).unwrap().unwrap().status, "deleted");
    }
    // 删了出处的对话,记忆留着、出处空了
    a.archive(&main);
    a.delete_conversation(&main);
    settle(&[a, b]);
    assert_eq!(b.db.get_ask_memory(&term).unwrap().unwrap().source_message_id, None);
    assert_same(&[a, b], "memories");
    fs::remove_dir_all(base).unwrap();
}

// ---------------------------------------------------------------- 删书

/// 删书:笔记、高亮、书层记忆一起没,它的主对话归档留着。另一台离线时在这本书上记的不卡在等待区。
#[test]
fn deleting_a_book_takes_its_marks_along_and_keeps_the_conversation() {
    let (base, folder, devices) = with_book(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    a.note(BOOK, "a 的");
    a.highlight(BOOK, "x");
    a.remember(Some(BOOK), "这本书的记忆", None);
    let main = a.main_of(Some(BOOK));
    a.ask(&main, Some(BOOK), "1");
    settle(&[a, b]);
    b.note(BOOK, "b 离线记的");
    b.ask(&main, Some(BOOK), "b 离线问的");
    pause();
    a.remove_book(BOOK);
    let late = Device::new(&base, "late", &folder);
    settle(&[b, a, &late]);
    for device in [a, b, &late] {
        for table in ["item_notes", "item_annotations", "ask_memories", "library_items"] {
            assert_eq!(device.count(&format!("SELECT COUNT(*) FROM {table}")), 0, "{table}");
        }
        let kept = device.db.get_ask_conversation(&main).unwrap().unwrap();
        assert_eq!((kept.status.as_str(), kept.document_id, kept.message_count), ("archived", None, 4));
    }
    assert_same(&[a, b, &late], "book deleted");
    fs::remove_dir_all(base).unwrap();
}

/// 对话比书先到(书的文件还在路上):先收下,书到了再挂回去、打开。
#[test]
fn a_conversation_that_arrives_before_its_book_is_attached_when_the_book_comes() {
    let (base, _folder, devices) = setup(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    a.shelf(BOOK);
    let main = a.main_of(Some(BOOK));
    a.ask(&main, Some(BOOK), "1");
    a.note(BOOK, "note");
    // 书先不发
    a.conn().execute("DELETE FROM sync_dirty", []).unwrap();
    a.db.sync_state_set("seeded", &seeded_without(&["document"])).unwrap();
    a.conn().execute("UPDATE ask_conversations SET title = 't'", []).unwrap();
    a.conn().execute("UPDATE ask_conversation_messages SET usage_json = NULL", []).unwrap();
    a.conn().execute("UPDATE item_notes SET page = 1", []).unwrap();
    a.db.sync_state_set("seeded", &seeded_without(&[])).unwrap();
    a.sync();
    b.sync();
    let early = b.db.get_ask_conversation(&main).unwrap().unwrap();
    assert_eq!((early.status.as_str(), early.document_id, early.message_count), ("archived", None, 2));
    assert_eq!(b.waiting(), 1, "笔记没有书放不下,等着");
    assert_eq!(b.sync().exported, 0, "先归档只是本机的样子,不发出去");

    a.conn().execute("UPDATE library_items SET updated_at = '2026-12-02T00:00:00Z' WHERE item_id = ?1", params![BOOK]).unwrap();
    settle(&[a, b]);
    let attached = b.db.get_ask_conversation(&main).unwrap().unwrap();
    assert_eq!((attached.status.as_str(), attached.document_id.as_deref()), ("open", Some(BOOK)));
    assert_same(&[a, b], "book arrived");
    fs::remove_dir_all(base).unwrap();
}

fn seeded_without(kinds: &[&str]) -> String {
    let map: std::collections::BTreeMap<&str, u32> =
        crate::db::sync::SYNC_SEED_VERSIONS.iter().copied().filter(|(kind, _)| !kinds.contains(kind)).collect();
    serde_json::to_string(&map).unwrap()
}

// ---------------------------------------------------------------- 老数据、旧版本

/// 开着同步的设备升级上来:以前的笔记、对话第一轮就登记发出去;别的设备在这之前发来、放在等待区的也写入。
#[test]
fn a_device_that_synced_before_these_kinds_existed_sends_what_it_already_has() {
    let (base, _folder, devices) = with_book(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    let new_kinds = ["book_note", "book_highlight", "ask_conversation", "ask_message", "ask_memory"];
    for (device, name) in [(a, "a"), (b, "b")] {
        device.note(BOOK, name);
        device.highlight(BOOK, name);
        device.remember(None, name, None);
        device.ask(&device.main_of(Some(BOOK)), Some(BOOK), name);
        device.conn().execute("DELETE FROM sync_dirty", []).unwrap();
        device.db.sync_state_set("seeded", &seeded_without(&new_kinds)).unwrap();
    }
    assert_eq!(a.sync().exported, 6);
    settle(&[b, a]);
    for device in [a, b] {
        assert_eq!(device.bodies(BOOK), ["a", "b"]);
        assert_eq!(device.texts(&device.main_of(Some(BOOK))).len(), 4);
    }
    assert_same(&[a, b], "upgrade");
    assert_eq!(SYNC_FORMAT_VERSION, 8, "加新种类不用升格式(旧版本收到放进等待区);8 是为手机版、学习版的任务升的");
    fs::remove_dir_all(base).unwrap();
}

/// 以前把笔记、高亮当成一本书发出来的记录:不收,也不因为它们的「删除」删掉真的笔记。
#[test]
fn marks_once_sent_as_books_are_ignored() {
    let (base, folder, devices) = with_book(&["a", "b"]);
    let b = &devices[1];
    let note = b.note(BOOK, "真的笔记");
    b.sync();
    let device = "00000000000000ab";
    let changes = folder.join("devices").join(device).join("changes");
    fs::create_dir_all(&changes).unwrap();
    let leaked = serde_json::json!({
        "kind": "document", "key": "note-old", "clock": format!("1990000000000-000000-{device}"), "device": device,
        "rows": {"library_items": [{"item_id": "note-old", "item_type": "note", "parent_item_id": BOOK, "created_at": "t", "updated_at": "t"}]}
    });
    let gone = serde_json::json!({
        "kind": "document", "key": note, "clock": format!("1990000000000-000001-{device}"), "device": device, "deleted": true
    });
    fs::write(changes.join("00000001.jsonl"), format!("{leaked}\n{gone}\n{{\"segment_end\":2}}\n")).unwrap();
    let got = b.sync();
    assert_eq!((got.rejected, got.pending), (0, 0), "{got:?}");
    assert_eq!(b.bodies(BOOK), ["真的笔记"]);
    assert_eq!(b.count("SELECT COUNT(*) FROM library_items"), 2);
    // 登记整库时也不再把笔记当成书
    b.db.sync_seed(&["document"]).unwrap();
    assert_eq!(b.count("SELECT COUNT(*) FROM sync_dirty"), 1);
    fs::remove_dir_all(base).unwrap();
}

/// 取值是新版本才有的(颜色、批注类型):这一条先放着,不影响别的。
#[test]
fn a_value_this_version_cannot_store_waits_without_stopping_the_rest() {
    let (base, folder, devices) = with_book(&["a", "b"]);
    let b = &devices[1];
    let device = "00000000000000ac";
    let changes = folder.join("devices").join(device).join("changes");
    fs::create_dir_all(&changes).unwrap();
    let record = |key: &str, color: &str| {
        serde_json::json!({
            "kind": "book_highlight", "key": key, "clock": format!("1790000000000-000000-{device}"), "device": device,
            "rows": {
                "library_items": [{"item_id": key, "item_type": "annotation", "parent_item_id": BOOK, "created_at": "t",
                    "updated_at": "t", "deleted_at": null, "owner_user_id": "local"}],
                "item_annotations": [{"item_id": key, "file_id": BOOK, "annotation_type": "highlight", "color": color, "pane": "source",
                    "page": 1, "translation_version_id": null, "block_id": null, "rects_json": "[]", "sort_y": 0.1, "quote_exact": "x"}]
            }
        })
    };
    fs::write(changes.join("00000001.jsonl"), format!("{}\n{}\n{{\"segment_end\":2}}\n", record("hl-1", "green"), record("hl-2", "yellow")))
        .unwrap();
    let got = b.sync();
    assert_eq!((got.applied, got.pending), (1, 1), "{got:?}");
    fs::remove_dir_all(base).unwrap();
}

/// 等待区里同一样东西:几台设备各改各的,都并进去,不是只留最后一条。
#[test]
fn changes_from_several_devices_waiting_for_the_same_note_are_all_kept() {
    let (base, folder, devices) = with_book(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    let note = a.note(BOOK, "原来的");
    settle(&[a, b]);
    a.write_note(BOOK, &note, "a 改正文");
    pause();
    b.db.update_note(BOOK, &note, &NoteChanges { page: Some(7), ..Default::default() }).unwrap();
    a.sync();
    b.sync();
    // 新设备上书的记录还没到(先从同步文件夹里拿走):笔记的几条都在等书
    let late = Device::new(&base, "late", &folder);
    let taken = take_out(&folder, "document");
    late.sync();
    assert_eq!(late.waiting(), 1);
    put_back(&taken);
    // 读过的段不再读:笔记的改动只剩等待区里那一条
    a.conn().execute("UPDATE library_items SET updated_at = '2026-12-02T00:00:00Z' WHERE item_id = ?1", params![BOOK]).unwrap();
    a.sync();
    late.sync();
    let got = late.db.get_note(BOOK, &note).unwrap().unwrap();
    assert_eq!((got.body.as_str(), got.page), ("a 改正文", 7));
    settle(&[&late, a, b]);
    assert_same(&[a, b, &late], "merged while waiting");
    fs::remove_dir_all(base).unwrap();
}

/// 从同步文件夹的改动记录里拿走一种,返回原来的样子。
fn take_out(folder: &Path, kind: &str) -> Vec<(std::path::PathBuf, String)> {
    let mut taken = Vec::new();
    for device in fs::read_dir(folder.join("devices")).unwrap() {
        for segment in fs::read_dir(device.unwrap().path().join("changes")).into_iter().flatten() {
            let path = segment.unwrap().path();
            let before = fs::read_to_string(&path).unwrap();
            let mut lines: Vec<&str> = before.lines().filter(|line| !line.contains(&format!("\"kind\":\"{kind}\""))).collect();
            let end = format!("{{\"segment_end\":{}}}", lines.iter().filter(|line| line.contains("\"kind\"")).count());
            lines.retain(|line| !line.contains("segment_end"));
            lines.push(&end);
            fs::write(&path, lines.join("\n") + "\n").unwrap();
            taken.push((path, before));
        }
    }
    taken
}

fn put_back(taken: &[(std::path::PathBuf, String)]) {
    for (path, text) in taken {
        fs::write(path, text).unwrap();
    }
}

/// 三台设备:一台改了标题,一台没看到就删了,一台都没看到又往里问。对话回来时,各台都是改过的标题。
#[test]
fn a_conversation_that_comes_back_keeps_edits_older_than_the_delete() {
    let (base, _folder, devices) = with_book(&["a", "b", "c"]);
    let (a, b, c) = (&devices[0], &devices[1], &devices[2]);
    let main = a.main_of(Some(BOOK));
    a.ask(&main, Some(BOOK), "1");
    settle(&[a, b, c]);
    b.db.update_ask_conversation(&main, &AskConversationChanges { title: Some("改过的标题"), ..Default::default() }).unwrap();
    pause();
    a.archive(&main);
    a.delete_conversation(&main);
    pause();
    c.ask(&main, Some(BOOK), "2");
    settle(&[b, a, c]);
    for device in [a, b, c] {
        assert_eq!(device.db.get_ask_conversation(&main).unwrap().unwrap().title, "改过的标题");
        assert_eq!(device.texts(&main).len(), 4);
    }
    assert_same(&[a, b, c], "revived");
    fs::remove_dir_all(base).unwrap();
}

// ---------------------------------------------------------------- 恢复备份

fn lose_and_restore(device: &Device, backup: &str) {
    let mut bytes = fs::read(device.db.path()).unwrap();
    bytes[..100].fill(0);
    fs::write(device.db.path(), bytes).unwrap();
    let restored = device.db.restore_over_current(backup).outcome.unwrap().unwrap();
    assert!(restored.sync_reset);
}

/// 坏库恢复、其实从没开过同步:第一次打开时已有的内容都发得出去(以前一条都不发,也不提示)。
#[test]
fn after_restoring_over_a_broken_database_a_first_sync_still_sends_everything() {
    let (base, _folder, devices) = setup(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    a.shelf(BOOK);
    a.note(BOOK, "恢复出来的");
    a.ask(&a.main_of(Some(BOOK)), Some(BOOK), "1");
    let backup = a.db.create_backup(crate::db::backup::KIND_MANUAL).unwrap();
    lose_and_restore(a, &backup.id);
    assert_eq!(a.sync().exported, 5, "书、笔记、对话、两条消息");
    settle(&[b, a]);
    assert_eq!(b.bodies(BOOK), ["恢复出来的"]);
    assert_same(&[a, b], "restored");
    fs::remove_dir_all(base).unwrap();
}

/// 坏库恢复、以前同步过:先收别的设备的,对方改过的、删掉的都以对方为准;同步文件夹里没有的本机内容收完再发。中途失败下次接着来。
#[test]
fn after_restoring_over_a_broken_database_other_devices_win_and_unknown_content_is_sent() {
    let (base, folder, devices) = with_book(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    let edited = a.note(BOOK, "旧正文");
    let trashed = a.note(BOOK, "后来删掉的");
    let main = a.main_of(Some(BOOK));
    a.ask(&main, Some(BOOK), "1");
    a.archive(&main);
    settle(&[a, b]);
    // 只在备份里、从没同步出去过的
    let only_here = a.note(BOOK, "没同步过的");
    let backup = a.db.create_backup(crate::db::backup::KIND_MANUAL).unwrap();
    a.db.trash_note(BOOK, &only_here).unwrap();
    pause();
    b.write_note(BOOK, &edited, "b 上更新的");
    b.db.trash_note(BOOK, &trashed).unwrap();
    b.delete_conversation(&main);
    b.sync();

    lose_and_restore(a, &backup.id);
    // 恢复以后打开过书、动过旧笔记(还没同步):照样以别的设备为准
    a.conn().execute("UPDATE item_files SET last_opened_at = '2027-01-01T00:00:00Z', updated_at = '2027-01-01T00:00:00Z'", []).unwrap();

    // 第一次收到一半出错:标记还在,什么都没登记
    let broken = folder.join("devices").join("ffffffffffffffff").join("changes");
    fs::create_dir_all(&broken).unwrap();
    let alien = serde_json::json!({"kind": "tag", "key": "t", "clock": "1-1-x", "device": "somebody-else", "deleted": true});
    fs::write(broken.join("00000001.jsonl"), format!("{alien}\n{{\"segment_end\":1}}\n")).unwrap();
    assert!(a.engine.run_cycle().is_err());
    assert!(a.db.sync_state_get("rejoin_after_restore").unwrap().is_some());
    assert_eq!(a.count("SELECT COUNT(*) FROM sync_own_records"), 0);
    fs::remove_dir_all(broken.parent().unwrap()).unwrap();

    let back = a.sync();
    assert_eq!(back.exported, 1, "只有没同步过的那条笔记: {back:?}");
    assert!(a.db.sync_state_get("rejoin_after_restore").unwrap().is_none());
    settle(&[b, a]);
    for device in [a, b] {
        assert_eq!(device.bodies(BOOK), ["b 上更新的", "没同步过的"], "没有多出冲突副本");
        assert!(device.db.get_ask_conversation(&main).unwrap().is_none());
    }
    assert_same(&[a, b], "restored");
    fs::remove_dir_all(base).unwrap();
}

/// 恢复出来的内容发出去时,别的设备还没露面(同步文件夹没下载完)的改动后来到了,照样以它为准。
#[test]
fn restored_content_never_outranks_changes_that_show_up_later() {
    let (base, folder, devices) = with_book(&["a", "b"]);
    let (a, b) = (&devices[0], &devices[1]);
    let note = a.note(BOOK, "旧正文");
    settle(&[a, b]);
    let backup = a.db.create_backup(crate::db::backup::KIND_MANUAL).unwrap();
    b.write_note(BOOK, &note, "b 上更新的");
    b.sync();
    lose_and_restore(a, &backup.id);
    let hidden = base.join("hidden");
    fs::rename(folder.join("devices"), &hidden).unwrap();
    fs::create_dir_all(folder.join("devices")).unwrap();
    assert!(a.sync().exported > 0);
    for device in fs::read_dir(&hidden).unwrap() {
        let device = device.unwrap();
        fs::rename(device.path(), folder.join("devices").join(device.file_name())).unwrap();
    }
    settle(&[a, b]);
    for device in [a, b] {
        assert_eq!(device.bodies(BOOK), ["b 上更新的"]);
    }
    assert_same(&[a, b], "late folder");
    fs::remove_dir_all(base).unwrap();
}

// ---------------------------------------------------------------- 随机

/// 三台设备随机地记、改、删、问、归档、开副对话、删书,随机地同步,几百步以后内容一模一样。
/// 一个种子约半分钟,平时跑 1 个,要多跑设 RETAINPDF_SYNC_CONVERGENCE_SEEDS。
#[test]
fn reading_content_converges_whatever_happens() {
    let seeds = std::env::var("RETAINPDF_SYNC_CONVERGENCE_SEEDS").ok().and_then(|v| v.parse::<u64>().ok()).unwrap_or(1).max(1);
    for seed in 1..=seeds {
        let (base, folder, devices) = with_book(&["a", "b", "c"]);
        devices[0].shelf(OTHER_BOOK);
        settle(&devices.iter().collect::<Vec<_>>());
        let mut rng = fastrand::Rng::with_seed(seed);
        for step in 0..300 {
            let device = &devices[rng.usize(..devices.len())];
            random_step(device, &mut rng, step);
            if rng.bool() {
                pause();
            }
        }
        for device in &devices {
            // 答到一半的都答完(后端停了再起来时也会定下来)
            let mut unfinished = device.db.streaming_ask_answers().unwrap();
            for answer in unfinished.drain(..) {
                let question = device.db.list_ask_conversation_messages(&answer.conversation_id, Some(answer.seq), 1).unwrap()[0].text.clone();
                assert!(device.save(&answer.message_id, &question.replace('?', "!"), "interrupted"));
            }
        }
        let late = Device::new(&base, "late", &folder);
        let mut all: Vec<&Device> = devices.iter().collect();
        all.push(&late);
        settle(&all);
        assert_same(&all, &format!("seed {seed}"));
        fs::remove_dir_all(base).unwrap();
    }
}

fn pick(rng: &mut fastrand::Rng, device: &Device, sql: &str) -> Option<String> {
    let conn = device.conn();
    let mut stmt = conn.prepare(sql).unwrap();
    let ids: Vec<String> = stmt.query_map([], |row| row.get(0)).unwrap().map(Result::unwrap).collect();
    (!ids.is_empty()).then(|| ids[rng.usize(..ids.len())].clone())
}

fn random_step(device: &Device, rng: &mut fastrand::Rng, step: usize) {
    const NOTES: &str = "SELECT item_id FROM library_items WHERE item_type = 'note' AND deleted_at IS NULL ORDER BY 1";
    const OPEN: &str = "SELECT conversation_id FROM ask_conversations WHERE status = 'open' ORDER BY 1";
    let book = pick(rng, device, "SELECT file_id FROM item_files ORDER BY 1");
    match rng.u8(..24) {
        0 | 1 if book.is_some() => {
            device.note(&book.unwrap(), &format!("n{step}"));
        }
        2 | 3 => {
            if let Some(id) = pick(rng, device, NOTES) {
                let book = device.text("SELECT file_id FROM item_notes WHERE item_id = ?1", &id).unwrap();
                device.write_note(&book, &id, &format!("e{step}"));
            }
        }
        4 => {
            if let Some(id) = pick(rng, device, NOTES) {
                let book = device.text("SELECT file_id FROM item_notes WHERE item_id = ?1", &id).unwrap();
                if rng.bool() {
                    device.db.trash_note(&book, &id).unwrap();
                } else {
                    let changes = NoteChanges { page: Some(rng.u32(1..9)), ..Default::default() };
                    device.db.update_note(&book, &id, &changes).unwrap();
                }
            }
        }
        5 if book.is_some() => {
            device.highlight(&book.unwrap(), &format!("h{step}"));
        }
        6 | 7 | 8 => {
            let main = device.main_of(book.as_deref().filter(|_| rng.u8(..4) > 0));
            device.ask(&main, book.as_deref(), &format!("q{step}"));
        }
        9 => {
            if let Some(id) = pick(rng, device, OPEN) {
                device.ask(&id, None, &format!("s{step}"));
            }
        }
        10 => {
            if let Some(parent) = pick(rng, device, "SELECT conversation_id FROM ask_conversations WHERE kind = 'main' ORDER BY 1") {
                let new = NewAskSideConversation { parent_id: &parent, forked_from_message_id: None, title: "side", document_id: book.as_deref() };
                assert!(matches!(device.db.create_side_ask_conversation(&new).unwrap(), AskSideCreated::Created(_)));
            }
        }
        11 => {
            if let Some(side) = pick(rng, device, "SELECT conversation_id FROM ask_conversations WHERE kind = 'side' ORDER BY 1") {
                device.db.close_side_ask_conversation(&side, Some(&format!("c{step}"))).unwrap();
            }
        }
        12 => {
            if let Some(id) = pick(rng, device, OPEN) {
                device.archive(&id);
            }
        }
        13 => {
            // 正在答的不删:用户在本机删掉它,没答完的那条就是没了,别处剩一条没有回答的问
            const DELETABLE: &str = "SELECT conversation_id FROM ask_conversations c WHERE (kind = 'side' OR status = 'archived')
                AND NOT EXISTS (SELECT 1 FROM ask_conversation_messages m JOIN ask_conversations o ON o.conversation_id = m.conversation_id
                    WHERE m.status = 'streaming' AND (o.conversation_id = c.conversation_id OR o.parent_id = c.conversation_id)) ORDER BY 1";
            if let Some(id) = pick(rng, device, DELETABLE) {
                device.delete_conversation(&id);
            }
        }
        14 => {
            if let Some(id) = pick(rng, device, "SELECT message_id FROM ask_conversation_messages WHERE role = 'user' AND superseded_at IS NULL ORDER BY 1") {
                let conversation = device.text("SELECT conversation_id FROM ask_conversation_messages WHERE message_id = ?1", &id).unwrap();
                device.db.supersede_ask_messages_from(&conversation, &id).unwrap();
            }
        }
        15 => {
            device.remember(book.as_deref().filter(|_| rng.bool()), &format!("m{step} 记住"), None);
        }
        16 => {
            if let Some(id) = pick(rng, device, "SELECT memory_id FROM ask_memories WHERE status = 'active' ORDER BY 1") {
                match rng.u8(..3) {
                    0 => drop(device.db.delete_ask_memory(&id).unwrap()),
                    1 => drop(device.db.update_ask_memory(&id, Some(&format!("m{step} 改过")), None).unwrap()),
                    _ => drop(device.remember(None, &format!("m{step} 换掉"), Some(&id))),
                }
            }
        }
        17 if step % 5 == 0 && device.count("SELECT COUNT(*) FROM item_files") > 1 => device.remove_book(OTHER_BOOK),
        19 => {
            // 后端托管的会话:有正在答的就答完它,没有就开始一轮
            match pick(rng, device, "SELECT message_id FROM ask_conversation_messages WHERE status = 'streaming' ORDER BY 1") {
                Some(answer) => {
                    let question = device
                        .text("SELECT q.text FROM ask_conversation_messages a JOIN ask_conversation_messages q
                                   ON q.conversation_id = a.conversation_id AND q.seq = a.seq - 1 WHERE a.message_id = ?1", &answer)
                        .unwrap();
                    assert!(device.save(&answer, &question.replace('?', "!"), ["complete", "interrupted"][rng.usize(..2)]));
                }
                None => {
                    if let Some(id) = pick(rng, device, OPEN) {
                        device.begin(&id, &format!("live{step}"));
                    }
                }
            }
        }
        18 if device.count("SELECT COUNT(*) FROM item_files") == 1 => device.shelf(OTHER_BOOK),
        _ => {
            device.sync();
        }
    }
}
