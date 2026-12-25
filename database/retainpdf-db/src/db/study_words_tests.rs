//! 学习版的词（v54）：重发不重复记、一处一天算一次、按词汇总和排序、点击从新到旧一段一段列、
//! 删书和删版本只断开关联、不进同步。

use super::*;
use crate::db::documents::sha256_hex;
use crate::models::domain::{now_iso, UploadRecord};

fn fixture(name: &str) -> (std::path::PathBuf, Db) {
    let root = std::env::temp_dir().join(format!("retain-study-words-{name}-{:016x}", fastrand::u64(..)));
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

fn click(click_id: &str, lemma: &str, zh: &str, clicked_at: i64) -> StudyWordClick {
    StudyWordClick {
        click_id: click_id.into(),
        translation_version_id: None,
        lemma: lemma.into(),
        word: lemma.into(),
        zh: zh.into(),
        kind: "general".into(),
        page: 1,
        block_id: "p001-b0001".into(),
        sentence: format!("这个 {lemma} 成立。"),
        clicked_at,
    }
}

fn seen(lemma: &str, block_id: &str, seen_on: &str) -> StudyWordSighting {
    StudyWordSighting {
        lemma: lemma.into(),
        zh: "词".into(),
        kind: "general".into(),
        page: 1,
        block_id: block_id.into(),
        seen_on: seen_on.into(),
    }
}

fn lemmas(db: &Db, document: Option<&str>, sort: StudyWordSort) -> Vec<String> {
    db.list_study_words(document, sort, 100, 0).unwrap().0.into_iter().map(|word| word.lemma).collect()
}

#[test]
fn records_are_kept_once_and_summed_per_word() {
    let (root, db) = fixture("sum");
    let (a, b) = (book(&db, "a"), book(&db, "b"));
    let clicks = [click("1", "derive", "推导", 10), click("2", "derive", "得出", 30), click("3", "subset", "子集", 40)];
    let places = [seen("derive", "x", "2026-12-25"), seen("derive", "y", "2026-12-25"), seen("ionic", "x", "2026-12-25")];
    let first = db.record_study_words(&a, &clicks, &places).unwrap().unwrap();
    assert_eq!(first, StudyWordsRecorded { clicks_saved: 3, clicks_existing: 0, seen_saved: 3, seen_existing: 0 });
    // 整批重发
    let again = db.record_study_words(&a, &clicks, &places).unwrap().unwrap();
    assert_eq!(again, StudyWordsRecorded { clicks_saved: 0, clicks_existing: 3, seen_saved: 0, seen_existing: 3 });
    // 第二天、另一本书里的同一处都另算
    db.record_study_words(&a, &[], &[seen("ionic", "x", "2026-12-26")]).unwrap();
    db.record_study_words(&b, &[], &[seen("ionic", "x", "2026-12-26"), seen("ionic", "z", "2026-12-26")]).unwrap();
    assert!(db.record_study_words("nope", &clicks, &[]).unwrap().is_none());

    let (words, total) = db.list_study_words(None, StudyWordSort::Clicks, 100, 0).unwrap();
    assert_eq!(total, 3);
    assert_eq!(
        words[0],
        StudyWordSummary {
            lemma: "derive".into(),
            kind: "general".into(),
            zh: vec!["得出".into(), "推导".into(), "词".into()],
            clicks: 2,
            seen: 2,
            last_clicked_at: Some(30),
            last_seen_on: Some("2026-12-25".into()),
        }
    );
    assert_eq!((words[2].lemma.as_str(), words[2].clicks, words[2].seen, words[2].last_clicked_at), ("ionic", 0, 4, None));
    assert_eq!(lemmas(&db, None, StudyWordSort::Seen), ["ionic", "derive", "subset"]);
    assert_eq!(lemmas(&db, None, StudyWordSort::Recent), ["subset", "derive", "ionic"]);
    assert_eq!(lemmas(&db, Some(&b), StudyWordSort::Clicks), ["ionic"]);
    let (page, total) = db.list_study_words(None, StudyWordSort::Clicks, 1, 1).unwrap();
    assert_eq!((page[0].lemma.as_str(), total), ("subset", 3));
    std::fs::remove_dir_all(root).unwrap();
}

#[test]
fn clicks_are_listed_newest_first_in_pages() {
    let (root, db) = fixture("clicks");
    let a = book(&db, "a");
    let clicks = [click("p", "derive", "推导", 10), click("q", "subset", "子集", 20), click("r", "derive", "推导", 20)];
    db.record_study_words(&a, &clicks, &[]).unwrap();
    let ids = |filter: StudyClickFilter<'_>| -> Vec<String> {
        db.list_study_word_clicks(&filter).unwrap().into_iter().map(|click| click.click_id).collect()
    };
    assert_eq!(ids(StudyClickFilter { limit: 2, ..Default::default() }), ["r", "q"]);
    assert_eq!(ids(StudyClickFilter { limit: 2, before: Some((20, "q")), ..Default::default() }), ["p"]);
    assert_eq!(ids(StudyClickFilter { limit: 9, lemma: Some("derive"), ..Default::default() }), ["r", "p"]);
    assert!(ids(StudyClickFilter { limit: 9, document_id: Some("other"), ..Default::default() }).is_empty());
    std::fs::remove_dir_all(root).unwrap();
}

#[test]
fn records_outlive_the_book_and_the_version_and_are_not_synced() {
    let (root, db) = fixture("outlive");
    let (a, b) = (book(&db, "a"), book(&db, "b"));
    let version = db.create_translation_version(&a, None, "study").unwrap();
    let conn = db.connect().unwrap();
    conn.execute("DELETE FROM sync_dirty", []).unwrap();
    let mut on_version = click("1", "derive", "推导", 10);
    on_version.translation_version_id = Some(version.clone());
    db.record_study_words(&a, &[on_version], &[seen("derive", "x", "2026-12-25")]).unwrap();
    db.record_study_words(&b, &[], &[seen("derive", "x", "2026-12-25")]).unwrap();
    assert_eq!(conn.query_row("SELECT COUNT(*) FROM sync_dirty", [], |row| row.get::<_, i64>(0)).unwrap(), 0);

    conn.execute("DELETE FROM translation_versions WHERE version_id = ?1", params![version]).unwrap();
    let all = StudyClickFilter { limit: 9, ..Default::default() };
    let record = db.list_study_word_clicks(&all).unwrap().remove(0);
    assert_eq!((record.translation_version_id, record.document_id), (None, Some(a)));

    // 两本书都删了：同一处、同一天的两条都留着
    conn.execute("DELETE FROM library_items", []).unwrap();
    let record = db.list_study_word_clicks(&all).unwrap().remove(0);
    assert_eq!((record.document_id, record.sentence.as_str()), (None, "这个 derive 成立。"));
    let word = db.list_study_words(None, StudyWordSort::Clicks, 9, 0).unwrap().0.remove(0);
    assert_eq!((word.clicks, word.seen), (1, 2));
    std::fs::remove_dir_all(root).unwrap();
}
