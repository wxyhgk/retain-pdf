//! 阅读页笔记（v48）：建、列（按页和纵坐标排）、改、进回收站、上限、只在自己的书上、删书连笔记一起删。

use super::*;
use crate::db::documents::sha256_hex;
use crate::models::domain::UploadRecord;

fn fixture(name: &str) -> (std::path::PathBuf, Db) {
    let root = std::env::temp_dir().join(format!("retain-notes-{name}-{:016x}", fastrand::u64(..)));
    let db = Db::new(root.join("db.sqlite"), root.join("data"));
    db.init().unwrap();
    (root, db)
}

fn book(db: &Db, upload_id: &str) -> String {
    let upload = UploadRecord {
        upload_id: upload_id.to_string(),
        filename: format!("{upload_id}.pdf"),
        stored_path: format!("uploads/{upload_id}/{upload_id}.pdf"),
        bytes: 10,
        page_count: 3,
        uploaded_at: now_iso(),
        developer_mode: false,
        content_hash: sha256_hex(upload_id.as_bytes()),
    };
    db.save_upload_with_document(&upload).unwrap();
    upload.content_hash
}

fn note<'a>(document_id: &'a str, page: u32, y: Option<f64>, body: &'a str) -> NewNote<'a> {
    NewNote {
        document_id,
        pane: "source",
        page,
        translation_version_id: None,
        item_id: Some("p002-b0003"),
        point: y.map(|y| NotePoint { x: 0.5, y }),
        selected_text: "选中的字",
        body,
        conversation_id: Some("conv-missing"),
        message_id: None,
        important: false,
    }
}

fn created(result: NoteCreated) -> NoteRecord {
    match result {
        NoteCreated::Created(note) => note,
        _ => panic!("expected a note"),
    }
}

fn updated(result: NoteUpdated) -> NoteRecord {
    match result {
        NoteUpdated::Updated(note) => note,
        _ => panic!("expected the note to change"),
    }
}

fn dirty(db: &Db) -> Vec<(String, String)> {
    let conn = db.connect().unwrap();
    let mut stmt = conn.prepare("SELECT kind, entity_key FROM sync_dirty").unwrap();
    stmt.query_map([], |row| Ok((row.get(0)?, row.get(1)?))).unwrap().collect::<rusqlite::Result<_>>().unwrap()
}

#[test]
fn notes_are_items_under_the_book_listed_by_page_and_position() {
    let (root, db) = fixture("list");
    let document = book(&db, "u1");
    let other = book(&db, "u2");
    let before = dirty(&db);
    let late = created(db.create_note(&note(&document, 2, Some(0.8), "下面"), 10).unwrap());
    let early = created(db.create_note(&note(&document, 2, Some(0.1), "上面"), 10).unwrap());
    let whole = created(db.create_note(&note(&document, 1, None, "第一页"), 10).unwrap());
    assert!(late.note_id.starts_with("note-"));
    // 不在库里的对话当没给
    assert_eq!((late.conversation_id.as_deref(), late.item_id.as_deref(), late.selected_text.as_str()), (None, Some("p002-b0003"), "选中的字"));
    let order: Vec<&str> = vec![&whole.body, &early.body, &late.body].into_iter().map(String::as_str).collect();
    assert_eq!(db.list_notes(&document).unwrap().iter().map(|n| n.body.as_str()).collect::<Vec<_>>(), order);
    assert!(db.list_notes(&other).unwrap().is_empty());
    assert!(db.get_note(&other, &late.note_id).unwrap().is_none(), "only on its own book");
    // 主表一行，挂在这本书的文献条目下面；笔记按自己的种类记同步，不当成书
    let conn = db.connect().unwrap();
    let (item_type, parent): (String, String) = conn
        .query_row("SELECT item_type, parent_item_id FROM library_items WHERE item_id = ?1", [&late.note_id], |row| Ok((row.get(0)?, row.get(1)?)))
        .unwrap();
    let book_item: String = conn.query_row("SELECT item_id FROM item_files WHERE file_id = ?1", [&document], |row| row.get(0)).unwrap();
    assert_eq!((item_type.as_str(), parent), ("note", book_item));
    let (marks, rest): (Vec<_>, Vec<_>) = dirty(&db).into_iter().partition(|(kind, _)| kind == "book_note");
    assert_eq!((marks.len(), rest), (3, before), "notes are synced as notes, not as books");
    // 书库的书单照旧只有两本
    let books: i64 = conn.query_row("SELECT COUNT(*) FROM library_documents", [], |row| row.get(0)).unwrap();
    assert_eq!(books, 2);
    let _ = std::fs::remove_dir_all(root);
}

#[test]
fn notes_change_go_to_the_trash_and_respect_the_limit() {
    let (root, db) = fixture("edit");
    let document = book(&db, "u1");
    let first = created(db.create_note(&note(&document, 1, Some(0.5), "原来"), 2).unwrap());
    let changes = NoteChanges {
        body: Some("改过"),
        page: Some(3),
        pane: Some("translated"),
        point: Some(None),
        item_id: Some(None),
        selected_text: Some(""),
        ..Default::default()
    };
    let changed = updated(db.update_note(&document, &first.note_id, &changes).unwrap());
    assert_eq!((changed.body.as_str(), changed.page, changed.pane.as_str(), changed.point, changed.item_id), ("改过", 3, "translated", None, None));
    assert!(changed.updated_at >= first.updated_at);
    created(db.create_note(&note(&document, 1, None, "第二条"), 2).unwrap());
    assert!(matches!(db.create_note(&note(&document, 1, None, "第三条"), 2).unwrap(), NoteCreated::LimitReached));
    assert!(matches!(db.create_note(&note("no-such-book", 1, None, "x"), 2).unwrap(), NoteCreated::DocumentMissing));
    // 进回收站：列表、读、改都看不到它，名额空出来
    assert!(db.trash_note(&document, &first.note_id).unwrap());
    assert!(!db.trash_note(&document, &first.note_id).unwrap());
    assert!(db.get_note(&document, &first.note_id).unwrap().is_none());
    let gone = db.update_note(&document, &first.note_id, &NoteChanges { body: Some("x"), ..Default::default() }).unwrap();
    assert!(matches!(gone, NoteUpdated::Missing));
    assert_eq!(db.list_notes(&document).unwrap().len(), 1);
    created(db.create_note(&note(&document, 1, None, "第三条"), 2).unwrap());
    let _ = std::fs::remove_dir_all(root);
}

#[test]
fn deleting_the_book_takes_its_notes_with_it() {
    let (root, db) = fixture("delete");
    let document = book(&db, "u1");
    let kept = book(&db, "u2");
    created(db.create_note(&note(&document, 1, None, "跟着删"), 10).unwrap());
    created(db.create_note(&note(&kept, 1, None, "留着"), 10).unwrap());
    assert!(db.delete_document(&document).unwrap());
    let conn = db.connect().unwrap();
    let count = |sql: &str| -> i64 { conn.query_row(sql, [], |row| row.get(0)).unwrap() };
    assert_eq!(count("SELECT COUNT(*) FROM item_notes"), 1);
    assert_eq!(count("SELECT COUNT(*) FROM library_items WHERE item_type = 'note'"), 1, "no orphan note items");
    assert_eq!(db.list_notes(&kept).unwrap()[0].body, "留着");
    let _ = std::fs::remove_dir_all(root);
}

/// v54 的库升上来:以前的笔记、高亮都不是重点,能标上。
#[test]
fn marks_from_before_v55_are_not_important() {
    let (root, db) = fixture("important");
    let document = book(&db, "u1");
    let old = created(db.create_note(&note(&document, 1, Some(0.2), "旧的"), 10).unwrap());
    {
        let conn = db.connect().unwrap();
        conn.execute_batch(
            "ALTER TABLE item_notes DROP COLUMN important; ALTER TABLE item_annotations DROP COLUMN important; PRAGMA user_version = 54;",
        )
        .unwrap();
    }
    let db = Db::new(root.join("db.sqlite"), root.join("data"));
    db.init().unwrap();
    assert_eq!(db.list_notes(&document).unwrap(), [old.clone()]);
    assert!(!old.important);
    let marked = updated(db.update_note(&document, &old.note_id, &NoteChanges { important: Some(true), ..Default::default() }).unwrap());
    assert!(marked.important);
    let edited = updated(db.update_note(&document, &old.note_id, &NoteChanges { body: Some("改正文"), ..Default::default() }).unwrap());
    assert!(edited.important, "not given, not changed");
    let new = NewNote { important: true, ..note(&document, 2, None, "新的") };
    assert!(created(db.create_note(&new, 10).unwrap()).important);
    let _ = std::fs::remove_dir_all(root);
}
