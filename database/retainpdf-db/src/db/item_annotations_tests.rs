//! 阅读页选中高亮（v50）：建、列（按页和第一个框的纵坐标排）、进回收站、上限、只在自己的书上、删书连高亮一起删；高亮不进同步。

use super::*;
use crate::db::documents::sha256_hex;
use crate::models::domain::UploadRecord;

fn fixture(name: &str) -> (std::path::PathBuf, Db) {
    let root = std::env::temp_dir().join(format!("retain-highlights-{name}-{:016x}", fastrand::u64(..)));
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

fn rects(y: f64) -> Vec<HighlightRect> {
    vec![HighlightRect { x: 0.1, y, w: 0.5, h: 0.02 }, HighlightRect { x: 0.1, y: y + 0.03, w: 0.3, h: 0.02 }]
}

fn highlight<'a>(document_id: &'a str, page: u32, rects: &'a [HighlightRect], text: &'a str) -> NewHighlight<'a> {
    NewHighlight { document_id, pane: "source", page, translation_version_id: None, item_id: Some("p002-b0003"), rects, text, color: "yellow", important: false }
}

fn created(result: HighlightCreated) -> HighlightRecord {
    match result {
        HighlightCreated::Created(highlight) => highlight,
        _ => panic!("expected a highlight"),
    }
}

fn dirty(db: &Db) -> Vec<(String, String)> {
    let conn = db.connect().unwrap();
    let mut stmt = conn.prepare("SELECT kind, entity_key FROM sync_dirty").unwrap();
    stmt.query_map([], |row| Ok((row.get(0)?, row.get(1)?))).unwrap().collect::<rusqlite::Result<_>>().unwrap()
}

#[test]
fn highlights_are_items_under_the_book_listed_by_page_and_first_rect() {
    let (root, db) = fixture("list");
    let document = book(&db, "u1");
    let other = book(&db, "u2");
    let before = dirty(&db);
    let (low, high, first_page) = (rects(0.8), rects(0.1), rects(0.5));
    let late = created(db.create_highlight(&highlight(&document, 2, &low, "下面"), 10).unwrap());
    let early = created(db.create_highlight(&highlight(&document, 2, &high, "上面"), 10).unwrap());
    let first = created(db.create_highlight(&highlight(&document, 1, &first_page, "第一页"), 10).unwrap());
    assert!(late.highlight_id.starts_with("hl-"));
    assert_eq!((late.rects.clone(), late.item_id.as_deref(), late.color.as_str()), (low.clone(), Some("p002-b0003"), "yellow"));
    let order: Vec<&str> = vec![&first.text, &early.text, &late.text].into_iter().map(String::as_str).collect();
    assert_eq!(db.list_highlights(&document).unwrap().iter().map(|h| h.text.as_str()).collect::<Vec<_>>(), order);
    assert!(db.list_highlights(&other).unwrap().is_empty());
    assert!(db.get_highlight(&other, &late.highlight_id).unwrap().is_none(), "only on its own book");
    assert_eq!(db.get_highlight(&document, &late.highlight_id).unwrap().unwrap(), late);
    // 主表一行（annotation），挂在这本书的文献条目下面；高亮按自己的种类记同步，不当成书
    let conn = db.connect().unwrap();
    let (item_type, parent): (String, String) = conn
        .query_row("SELECT item_type, parent_item_id FROM library_items WHERE item_id = ?1", [&late.highlight_id], |row| {
            Ok((row.get(0)?, row.get(1)?))
        })
        .unwrap();
    let book_item: String = conn.query_row("SELECT item_id FROM item_files WHERE file_id = ?1", [&document], |row| row.get(0)).unwrap();
    assert_eq!((item_type.as_str(), parent), ("annotation", book_item));
    let (marks, rest): (Vec<_>, Vec<_>) = dirty(&db).into_iter().partition(|(kind, _)| kind == "book_highlight");
    assert_eq!((marks.len(), rest), (3, before), "highlights are synced as highlights, not as books");
    // 书库的书单照旧只有两本
    let books: i64 = conn.query_row("SELECT COUNT(*) FROM library_documents", [], |row| row.get(0)).unwrap();
    assert_eq!(books, 2);
    let _ = std::fs::remove_dir_all(root);
}

#[test]
fn highlights_go_to_the_trash_and_respect_the_limit() {
    let (root, db) = fixture("trash");
    let document = book(&db, "u1");
    let boxes = rects(0.5);
    let first = created(db.create_highlight(&highlight(&document, 1, &boxes, "一"), 2).unwrap());
    created(db.create_highlight(&highlight(&document, 1, &boxes, "二"), 2).unwrap());
    assert!(matches!(db.create_highlight(&highlight(&document, 1, &boxes, "三"), 2).unwrap(), HighlightCreated::LimitReached));
    assert!(matches!(db.create_highlight(&highlight("no-such-book", 1, &boxes, "x"), 2).unwrap(), HighlightCreated::DocumentMissing));
    // 别的书删不了；进回收站后列表、读都看不到，名额空出来
    let other = book(&db, "u2");
    assert!(!db.trash_highlight(&other, &first.highlight_id).unwrap());
    assert!(db.trash_highlight(&document, &first.highlight_id).unwrap());
    assert!(!db.trash_highlight(&document, &first.highlight_id).unwrap());
    assert!(db.get_highlight(&document, &first.highlight_id).unwrap().is_none());
    assert_eq!(db.list_highlights(&document).unwrap().len(), 1);
    created(db.create_highlight(&highlight(&document, 1, &boxes, "三"), 2).unwrap());
    let _ = std::fs::remove_dir_all(root);
}

#[test]
fn deleting_the_book_takes_its_highlights_with_it() {
    let (root, db) = fixture("delete");
    let document = book(&db, "u1");
    let kept = book(&db, "u2");
    let boxes = rects(0.5);
    created(db.create_highlight(&highlight(&document, 1, &boxes, "跟着删"), 10).unwrap());
    created(db.create_highlight(&highlight(&kept, 1, &boxes, "留着"), 10).unwrap());
    assert!(db.delete_document(&document).unwrap());
    let conn = db.connect().unwrap();
    let count = |sql: &str| -> i64 { conn.query_row(sql, [], |row| row.get(0)).unwrap() };
    assert_eq!(count("SELECT COUNT(*) FROM item_annotations"), 1);
    assert_eq!(count("SELECT COUNT(*) FROM library_items WHERE item_type = 'annotation'"), 1, "no orphan highlight items");
    assert_eq!(db.list_highlights(&kept).unwrap()[0].text, "留着");
    let _ = std::fs::remove_dir_all(root);
}

#[test]
fn a_highlight_can_be_marked_important_and_back() {
    let (root, db) = fixture("important");
    let (document, other) = (book(&db, "u1"), book(&db, "u2"));
    let boxes = rects(0.5);
    let plain = created(db.create_highlight(&highlight(&document, 1, &boxes, "一"), 10).unwrap());
    let kept = created(db.create_highlight(&NewHighlight { important: true, ..highlight(&document, 2, &boxes, "二") }, 10).unwrap());
    assert_eq!((plain.important, kept.important), (false, true));
    db.connect().unwrap().execute("DELETE FROM sync_dirty", []).unwrap();
    let marked = db.set_highlight_important(&document, &plain.highlight_id, true).unwrap().unwrap();
    assert_eq!(marked, HighlightRecord { important: true, ..plain.clone() });
    assert_eq!(dirty(&db), [("book_highlight".to_string(), plain.highlight_id.clone())]);
    assert_eq!(db.set_highlight_important(&document, &plain.highlight_id, false).unwrap().unwrap(), plain);
    // 别的书上、回收站里的改不了
    assert!(db.set_highlight_important(&other, &plain.highlight_id, true).unwrap().is_none());
    assert!(db.trash_highlight(&document, &plain.highlight_id).unwrap());
    assert!(db.set_highlight_important(&document, &plain.highlight_id, true).unwrap().is_none());
    let _ = std::fs::remove_dir_all(root);
}
