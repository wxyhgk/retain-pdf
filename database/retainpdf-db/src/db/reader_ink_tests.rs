//! 阅读页手写笔迹（v53）：按页和画的时刻列、一段一段接着列、重发不重复存、整批要么全成要么全不成、上限、只在自己的书上、
//! 删书和删译文版本、不进同步。

use super::*;
use crate::db::documents::sha256_hex;
use crate::models::domain::{now_iso, UploadRecord};

fn fixture(name: &str) -> (std::path::PathBuf, Db) {
    let root = std::env::temp_dir().join(format!("retain-ink-{name}-{:016x}", fastrand::u64(..)));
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

fn stroke(stroke_id: &str, page: u32, drawn_at: i64) -> InkStroke {
    InkStroke {
        stroke_id: stroke_id.to_string(),
        page,
        pane: "source".to_string(),
        translation_version_id: None,
        tool: "pen".to_string(),
        color: "danger".to_string(),
        width: 0.0035,
        points: vec![[0.1, 0.2], [0.12345, 1.0]],
        drawn_at,
    }
}

fn change(db: &Db, document: &str, upserts: &[InkStroke], deletes: &[&str], max: i64) -> InkChanged {
    let deletes: Vec<String> = deletes.iter().map(|id| id.to_string()).collect();
    match db.change_ink_strokes(document, upserts, &deletes, max).unwrap() {
        InkChange::Done(changed) => changed,
        InkChange::LimitReached => panic!("limit reached"),
        InkChange::DocumentMissing => panic!("document missing"),
    }
}

fn whole() -> InkRange {
    InkRange { max_strokes: 1000, max_points: 1_000_000, ..InkRange::default() }
}

fn ids(db: &Db, document: &str, range: &InkRange) -> (Vec<String>, bool) {
    let (strokes, more) = db.list_ink_strokes(document, range).unwrap();
    (strokes.into_iter().map(|stroke| stroke.stroke_id).collect(), more)
}

#[test]
fn strokes_come_back_unchanged_ordered_by_page_and_time_and_only_on_their_book() {
    let (root, db) = fixture("list");
    let (document, other) = (book(&db, "u1"), book(&db, "u2"));
    let version = db.create_translation_version(&document, None, "translate").unwrap();
    let mut on_translation = stroke("t", 2, 5);
    on_translation.pane = "translated".to_string();
    on_translation.translation_version_id = Some(version);
    on_translation.tool = "highlighter".to_string();
    let batch = [stroke("c", 2, 30), stroke("b", 2, 10), stroke("a", 2, 10), on_translation.clone(), stroke("z", 1, 99)];
    assert_eq!(change(&db, &document, &batch, &[], 10), InkChanged { saved: 5, existing: 0, deleted: 0 });
    // 两本书可以有同一个编号
    assert_eq!(change(&db, &other, &[stroke("c", 1, 1)], &[], 10).saved, 1);

    assert_eq!(ids(&db, &document, &whole()), (["z", "t", "a", "b", "c"].map(String::from).to_vec(), false));
    assert_eq!(ids(&db, &other, &whole()).0, ["c"]);
    let (strokes, _) = db.list_ink_strokes(&document, &whole()).unwrap();
    assert_eq!(strokes[1], on_translation);

    let pages = |from, to| ids(&db, &document, &InkRange { page_from: from, page_to: to, ..whole() }).0;
    assert_eq!(pages(None, Some(1)), ["z"]);
    assert_eq!(pages(Some(2), None), ["t", "a", "b", "c"]);
    assert!(pages(Some(3), None).is_empty());
    std::fs::remove_dir_all(root).unwrap();
}

#[test]
fn a_list_is_cut_by_strokes_or_points_and_goes_on_from_the_last_one() {
    let (root, db) = fixture("cut");
    let document = book(&db, "u1");
    // 同一时刻的几笔也不能漏、不能重
    let batch: Vec<InkStroke> = (0..7).map(|index| stroke(&format!("s{index}"), 1 + index / 4, 10)).collect();
    change(&db, &document, &batch, &[], 10);
    for (max_strokes, max_points) in [(1, 100), (3, 100), (100, 5), (100, 1)] {
        let mut range = InkRange { max_strokes, max_points, ..InkRange::default() };
        let mut seen = Vec::new();
        loop {
            let (strokes, more) = db.list_ink_strokes(&document, &range).unwrap();
            let last = strokes.last().unwrap();
            range.after = Some(InkPosition { page: last.page, drawn_at: last.drawn_at, stroke_id: last.stroke_id.clone() });
            seen.extend(strokes.into_iter().map(|stroke| stroke.stroke_id));
            if !more {
                break;
            }
        }
        assert_eq!(seen, ["s0", "s1", "s2", "s3", "s4", "s5", "s6"], "{max_strokes} {max_points}");
    }
    std::fs::remove_dir_all(root).unwrap();
}

#[test]
fn sending_a_batch_again_keeps_what_is_stored() {
    let (root, db) = fixture("again");
    let document = book(&db, "u1");
    let batch = [stroke("a", 1, 1), stroke("b", 1, 2)];
    change(&db, &document, &batch, &[], 10);
    let mut different = stroke("a", 3, 9);
    different.color = "ok".to_string();
    assert_eq!(change(&db, &document, &[different, stroke("c", 1, 3)], &["b", "never-there"], 10), InkChanged { saved: 1, existing: 1, deleted: 1 });
    let (strokes, _) = db.list_ink_strokes(&document, &whole()).unwrap();
    assert_eq!(strokes, [stroke("a", 1, 1), stroke("c", 1, 3)]);
    // 撤销删除：同一个编号可以再存回来
    assert_eq!(change(&db, &document, &[stroke("b", 1, 2)], &[], 10).saved, 1);
    std::fs::remove_dir_all(root).unwrap();
}

#[test]
fn a_batch_over_the_limit_or_on_an_unknown_book_changes_nothing() {
    let (root, db) = fixture("limit");
    let document = book(&db, "u1");
    change(&db, &document, &[stroke("a", 1, 1), stroke("b", 1, 2)], &[], 2);
    let over = db.change_ink_strokes(&document, &[stroke("c", 1, 3), stroke("d", 1, 4)], &["a".to_string()], 2).unwrap();
    assert!(matches!(over, InkChange::LimitReached));
    assert_eq!(ids(&db, &document, &whole()).0, ["a", "b"]);
    // 满了也能重发、能删、能删一笔换一笔
    assert_eq!(change(&db, &document, &[stroke("a", 1, 1)], &[], 2).existing, 1);
    assert_eq!(change(&db, &document, &[stroke("c", 1, 3)], &["a"], 2), InkChanged { saved: 1, existing: 0, deleted: 1 });
    let missing = db.change_ink_strokes("no-such-book", &[stroke("a", 1, 1)], &[], 2).unwrap();
    assert!(matches!(missing, InkChange::DocumentMissing));
    std::fs::remove_dir_all(root).unwrap();
}

#[test]
fn ink_goes_with_its_book_loses_a_deleted_version_and_is_not_synced() {
    let (root, db) = fixture("cascade");
    let document = book(&db, "u1");
    let version = db.create_translation_version(&document, None, "translate").unwrap();
    let conn = db.connect().unwrap();
    conn.execute("DELETE FROM sync_dirty", []).unwrap();
    let mut on_translation = stroke("t", 1, 1);
    on_translation.pane = "translated".to_string();
    on_translation.translation_version_id = Some(version.clone());
    change(&db, &document, &[on_translation, stroke("s", 1, 2)], &[], 10);
    change(&db, &document, &[], &["s"], 10);
    let count = |sql: &str| conn.query_row(sql, [], |row| row.get::<_, i64>(0)).unwrap();
    assert_eq!(count("SELECT COUNT(*) FROM sync_dirty"), 0);

    conn.execute("DELETE FROM translation_versions WHERE version_id = ?1", params![version]).unwrap();
    assert_eq!(db.list_ink_strokes(&document, &whole()).unwrap().0[0].translation_version_id, None);
    conn.execute("DELETE FROM library_items", []).unwrap();
    assert_eq!(count("SELECT COUNT(*) FROM reader_ink_strokes"), 0);
    std::fs::remove_dir_all(root).unwrap();
}
