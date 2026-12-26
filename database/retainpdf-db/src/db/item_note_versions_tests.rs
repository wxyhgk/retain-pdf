//! 笔记正文的版本和旧正文（v56）：对不上就不改、重发不算冲突；什么时候留一份、留多少；跟着笔记删。

use super::*;
use crate::db::documents::sha256_hex;
use crate::db::{NewNote, NoteChanges, NoteCreated, NoteRecord, NoteUpdated};
use crate::models::domain::UploadRecord;

struct Fixture {
    root: std::path::PathBuf,
    db: Db,
    document: String,
}

impl Drop for Fixture {
    fn drop(&mut self) {
        let _ = std::fs::remove_dir_all(&self.root);
    }
}

fn fixture(name: &str) -> Fixture {
    let root = std::env::temp_dir().join(format!("retain-note-versions-{name}-{:016x}", fastrand::u64(..)));
    let db = Db::new(root.join("db.sqlite"), root.join("data"));
    db.init().unwrap();
    let upload = UploadRecord {
        upload_id: "u1".to_string(),
        filename: "u1.pdf".to_string(),
        stored_path: "uploads/u1/u1.pdf".to_string(),
        bytes: 10,
        page_count: 3,
        uploaded_at: now_iso(),
        developer_mode: false,
        content_hash: sha256_hex(b"u1"),
    };
    db.save_upload_with_document(&upload).unwrap();
    Fixture { root, db, document: upload.content_hash }
}

impl Fixture {
    fn note(&self, body: &str) -> NoteRecord {
        let new = NewNote {
            document_id: &self.document,
            pane: "source",
            page: 1,
            translation_version_id: None,
            item_id: None,
            point: None,
            selected_text: "",
            body,
            important: false,
            conversation_id: None,
            message_id: None,
        };
        match self.db.create_note(&new, 10).unwrap() {
            NoteCreated::Created(note) => note,
            _ => panic!("expected a note"),
        }
    }

    fn write(&self, note: &str, body: &str, expected: Option<&str>) -> NoteUpdated {
        let changes = NoteChanges { body: Some(body), expected_revision: expected, ..Default::default() };
        self.db.update_note(&self.document, note, &changes).unwrap()
    }

    fn save(&self, note: &str, body: &str) -> NoteRecord {
        match self.write(note, body, None) {
            NoteUpdated::Updated(note) => note,
            _ => panic!("expected the note to change"),
        }
    }

    /// 留着的旧正文，新的在前。
    fn kept(&self, note: &str) -> Vec<String> {
        let versions = self.db.list_note_versions(&self.document, note).unwrap().unwrap();
        versions.iter().map(|v| self.db.get_note_version(&self.document, note, &v.version_id).unwrap().unwrap().body).collect()
    }

    /// 当成过了这么久。
    fn age(&self, seconds: i64) {
        let conn = self.db.connect().unwrap();
        conn.execute(
            "UPDATE item_note_versions SET replaced_at = strftime('%Y-%m-%dT%H:%M:%SZ', replaced_at, ?1)",
            params![format!("{:+} seconds", -seconds)],
        )
        .unwrap();
    }
}

#[test]
fn a_stale_revision_changes_nothing_and_shows_what_is_there() {
    let f = fixture("stale");
    let first = f.note("第一稿");
    let second = f.save(&first.note_id, "别处改的");
    assert_ne!(first.revision, second.revision);
    let NoteUpdated::BodyChanged(now) = f.write(&first.note_id, "我改的", Some(&first.revision)) else { panic!("expected a conflict") };
    assert_eq!(now, second);
    assert_eq!(f.db.get_note(&f.document, &first.note_id).unwrap().unwrap(), second, "nothing was written");
    // 对得上就改；上一次存上了、只是没收到回答，拿旧版本重发同样的字照样成功
    for _ in 0..2 {
        let NoteUpdated::Updated(saved) = f.write(&first.note_id, "我改的", Some(&second.revision)) else { panic!("expected it to be saved") };
        assert_eq!(saved.body, "我改的");
    }
    // 位置、重点不动版本；改回原来的字，版本也回去
    let marked = NoteChanges { important: Some(true), page: Some(2), ..Default::default() };
    let before = f.db.get_note(&f.document, &first.note_id).unwrap().unwrap().revision;
    let NoteUpdated::Updated(after) = f.db.update_note(&f.document, &first.note_id, &marked).unwrap() else { panic!("expected it to be saved") };
    assert_eq!(after.revision, before);
    assert_eq!(f.save(&first.note_id, "第一稿").revision, first.revision);
}

#[test]
fn typing_on_keeps_one_body_per_ten_minutes() {
    let f = fixture("typing");
    let note = f.note("开头").note_id;
    for body in ["开头，一", "开头，一二", "开头，一二三"] {
        f.save(&note, body);
    }
    assert_eq!(f.kept(&note), ["开头"]);
    f.age(KEEP_EVERY_SECONDS);
    f.save(&note, "开头，一二三四");
    f.save(&note, "开头，一二三四五");
    assert_eq!(f.kept(&note), ["开头，一二三", "开头"]);
    // 正文没变、只改别的，不留
    f.age(KEEP_EVERY_SECONDS);
    f.save(&note, "开头，一二三四五");
    assert_eq!(f.kept(&note).len(), 2);
    // 时钟往回调过：最近一份在将来，照样留
    f.age(-86_400);
    f.save(&note, "开头，一二三四五六");
    assert_eq!(f.kept(&note)[0], "开头，一二三四五");
}

#[test]
fn a_large_replacement_is_kept_even_within_ten_minutes() {
    let f = fixture("loss");
    let note = f.note("起").note_id;
    let mine = format!("起{}", "我刚写的一长段".repeat(40));
    f.save(&note, &mine);
    f.save(&note, "AI 整段重写了");
    assert_eq!(f.kept(&note), [mine.as_str(), "起"]);
    // 退回去再换一次：最新一份已经是它，不再留一样的
    f.save(&note, &mine);
    assert_eq!(f.kept(&note).len(), 2);
    f.save(&note, "AI 又重写了");
    assert_eq!(f.kept(&note).len(), 2);
}

#[test]
fn what_counts_as_a_large_loss() {
    assert_eq!(lost_chars("", "新"), 0);
    assert_eq!(lost_chars("一二三", "一二三四"), 0);
    assert_eq!(lost_chars("一二三", "一X三"), 1);
    assert_eq!(lost_chars("一一一", "一一"), 1, "the shared start and end do not overlap");
    assert_eq!(lost_chars("一二三", ""), 3);
    let short = "字".repeat(30);
    assert!(is_large_loss(&short, "别的"));
    assert!(!is_large_loss(&"字".repeat(10), "别的"));
    let long = format!("{}{}", "甲".repeat(1000), "乙".repeat(150));
    assert!(!is_large_loss(&long, &"甲".repeat(1000)));
    assert!(is_large_loss(&long, &"甲".repeat(900)));
}

#[test]
fn only_the_latest_fifty_stay() {
    let f = fixture("cap");
    let note = f.note("第 0 稿").note_id;
    for n in 1..=MAX_NOTE_VERSIONS + 5 {
        f.age(KEEP_EVERY_SECONDS);
        f.save(&note, &format!("第 {n} 稿"));
    }
    let kept = f.kept(&note);
    assert_eq!(kept.len() as i64, MAX_NOTE_VERSIONS);
    assert_eq!((kept[0].as_str(), kept.last().unwrap().as_str()), ("第 54 稿", "第 5 稿"));
}

#[test]
fn old_bodies_belong_to_their_note() {
    let f = fixture("owner");
    let (one, two) = (f.note(&"长".repeat(200)).note_id, f.note("另一条").note_id);
    f.save(&one, "换掉");
    let versions = f.db.list_note_versions(&f.document, &one).unwrap().unwrap();
    assert_eq!((versions[0].chars, versions[0].preview.chars().count()), (200, 120));
    assert_eq!(versions[0].revision, revision_of(&"长".repeat(200)));
    let id = &versions[0].version_id;
    assert!(f.db.get_note_version(&f.document, &two, id).unwrap().is_none());
    assert!(f.db.get_note_version("no-such-book", &one, id).unwrap().is_none());
    for bad in ["1", "nv-", "nv-x", "nv-999"] {
        assert!(f.db.get_note_version(&f.document, &one, bad).unwrap().is_none(), "{bad}");
    }
    // 回收站里的看不到，但还留着；真删（删书）跟着没
    assert!(f.db.trash_note(&f.document, &one).unwrap());
    assert!(f.db.list_note_versions(&f.document, &one).unwrap().is_none());
    let count = || -> i64 { f.db.connect().unwrap().query_row("SELECT COUNT(*) FROM item_note_versions", [], |row| row.get(0)).unwrap() };
    assert_eq!(count(), 1);
    assert!(f.db.delete_document(&f.document).unwrap());
    assert_eq!(count(), 0);
}
