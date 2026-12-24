//! v52 的迁移、触发器和主对话编号。几台设备之间的行为在 `retainpdf-data` 的 `sync/reading_tests.rs`。

use rusqlite::{params, Connection};

use crate::db::{
    schema, AskConversationChanges, AskConversationDeleted, AskMessagesAppended, AskSideCreated, Db,
    NewAskConversationMessage, NewAskSideConversation,
};

fn temp_db() -> (std::path::PathBuf, Db) {
    let root = std::env::temp_dir().join(format!("retain-sync-local-view-{:016x}", fastrand::u64(..)));
    std::fs::create_dir_all(&root).unwrap();
    let db = Db::new(root.join("jobs.db"), root.clone());
    (root, db)
}

fn message(role: &str, text: &str) -> NewAskConversationMessage {
    NewAskConversationMessage { role: role.into(), text: text.into(), ..Default::default() }
}

fn dirty(db: &Db) -> Vec<String> {
    let conn = db.connect().unwrap();
    let mut stmt = conn.prepare("SELECT kind || ' ' || entity_key FROM sync_dirty ORDER BY 1").unwrap();
    let rows = stmt.query_map([], |row| row.get(0)).unwrap();
    rows.collect::<Result<_, _>>().unwrap()
}

/// 停在 v50 的库:一个对话,前两轮是同一秒里写的,第三轮时间倒着走;`extra` 是之后各自追加的一轮。
fn old_database(extra: &str) -> (std::path::PathBuf, Db) {
    let (root, db) = temp_db();
    let conn = Connection::open(root.join("jobs.db")).unwrap();
    schema::create_at_version(&conn, 50).unwrap();
    conn.execute_batch(
        "INSERT INTO ask_conversations(conversation_id, kind, status, created_at, updated_at) VALUES('conv-1', 'main', 'open', 't', 't');",
    )
    .unwrap();
    let rows = [
        ("msg-z", "user", "2026-12-01T00:00:05Z"),
        ("msg-a", "assistant", "2026-12-01T00:00:05Z"),
        ("msg-c", "user", "2026-12-01T00:00:05Z"),
        ("msg-b", "assistant", "2026-12-01T00:00:09Z"),
        ("msg-card", "side_summary", "2026-12-01T00:00:01Z"),
        (extra, "user", "2026-12-02T00:00:00Z"),
    ];
    for (index, (id, role, at)) in rows.iter().enumerate() {
        conn.execute(
            "INSERT INTO ask_conversation_messages(message_id, conversation_id, seq, role, text, created_at) VALUES(?1, 'conv-1', ?2, ?3, 'x', ?4)",
            params![id, index as i64 + 1, role, at],
        )
        .unwrap();
    }
    (root, db)
}

/// 已有的消息按原来的顺序得到排序键;问答共用一轮;数据目录复制出来的两份各自迁移,共有的那段键一样。
#[test]
fn existing_messages_get_order_keys_that_two_copies_agree_on() {
    let keys = |extra: &str| -> Vec<(String, String)> {
        let (root, db) = old_database(extra);
        db.init().unwrap();
        let conn = db.connect().unwrap();
        let by_seq: Vec<(String, String)> = conn
            .prepare("SELECT message_id, order_key FROM ask_conversation_messages ORDER BY seq")
            .unwrap()
            .query_map([], |row| Ok((row.get(0)?, row.get(1)?)))
            .unwrap()
            .collect::<Result<_, _>>()
            .unwrap();
        std::fs::remove_dir_all(root).ok();
        by_seq
    };
    let (one, other) = (keys("msg-1"), keys("msg-2"));
    assert!(one.windows(2).all(|pair| pair[0].1 < pair[1].1), "{one:?}");
    let turn = |index: usize| one[index].1.rsplit_once('-').unwrap().0.to_string();
    assert_eq!((turn(0), turn(2)), (turn(1), turn(3)), "一问一答是一轮");
    assert_ne!(turn(0), turn(2));
    assert_eq!(one[..5], other[..5]);
}

/// 以前当成书发出去的笔记、高亮:记账清掉,别的设备留下的空条目删掉,真的笔记不动;等待区里有新种类的,从头再读。
#[test]
fn marks_recorded_as_books_are_cleaned_up_by_the_migration() {
    let (root, db) = old_database("msg-1");
    let conn = Connection::open(root.join("jobs.db")).unwrap();
    let base = |id: &str, kind: &str| format!(r#"{{"library_items":[{{"item_id":"{id}","item_type":"{kind}"}}]}}"#);
    conn.execute_batch(
        "INSERT INTO library_items(item_id, item_type, created_at, updated_at) VALUES('d', 'reference', 't', 't'), ('note-1', 'note', 't', 't'), ('hl-gone', 'annotation', 't', 't');
         INSERT INTO item_files(file_id, item_id, source_filename, added_at, updated_at) VALUES('d', 'd', 'f', 't', 't');
         INSERT INTO item_notes(item_id, file_id, pane, page, body) VALUES('note-1', 'd', 'source', 1, 'mine');
         INSERT INTO sync_cursors(device_id, segment) VALUES('x', 9);
         INSERT INTO sync_pending(kind, entity_key, clock, record_json, reason) VALUES('book_note', 'n', 'c', '{}', 'needs a newer version');
         DELETE FROM sync_dirty;",
    )
    .unwrap();
    for (id, kind) in [("d", "reference"), ("note-1", "note"), ("hl-gone", "annotation")] {
        conn.execute(
            "INSERT INTO sync_entities(kind, entity_key, clock, deleted, digest, base_json, clocks_json) VALUES('document', ?1, 'c', 0, 'x', ?2, '{}')",
            params![id, base(id, kind)],
        )
        .unwrap();
    }
    drop(conn);
    db.init().unwrap();
    let conn = db.connect().unwrap();
    let list = |sql: &str| -> Vec<String> {
        conn.prepare(sql).unwrap().query_map([], |row| row.get(0)).unwrap().collect::<Result<_, _>>().unwrap()
    };
    assert_eq!(list("SELECT item_id FROM library_items ORDER BY 1"), ["d", "note-1"]);
    assert_eq!(list("SELECT entity_key FROM sync_entities"), ["d"]);
    assert!(list("SELECT device_id FROM sync_cursors").is_empty());
    assert!(dirty(&db).iter().all(|line| !line.starts_with("document note") && !line.contains("hl-gone")), "{:?}", dirty(&db));
    std::fs::remove_dir_all(root).ok();
}

/// 删主对话:只有它自己算被删,跟着没的副对话、消息不算;只删副对话才算副对话被删。
#[test]
fn only_what_the_user_deleted_is_recorded_as_deleted() {
    let (root, db) = temp_db();
    db.init().unwrap();
    let main = db.ensure_main_ask_conversation().unwrap().conversation_id;
    let side = || {
        let new = NewAskSideConversation { parent_id: &main, forked_from_message_id: None, title: "", document_id: None };
        let AskSideCreated::Created(side) = db.create_side_ask_conversation(&new).unwrap() else { panic!("side") };
        db.append_ask_conversation_messages(&side.conversation_id, &[message("user", "x")], 10).unwrap();
        side.conversation_id
    };
    let clear = || db.connect().unwrap().execute("DELETE FROM sync_dirty WHERE kind = 'ask_conversation'", []).map(drop).unwrap();
    let (first, second) = (side(), side());
    clear();
    assert!(matches!(db.delete_ask_conversation(&first).unwrap(), AskConversationDeleted::Deleted { .. }));
    let conversations = || dirty(&db).into_iter().filter(|line| line.starts_with("ask_conversation ")).collect::<Vec<_>>();
    assert_eq!(conversations(), [format!("ask_conversation {first}")]);
    clear();
    db.append_ask_conversation_messages(&second, &[message("user", "没发出去的")], 10).unwrap();
    db.update_ask_conversation(&main, &AskConversationChanges { status: Some("archived"), ..Default::default() }).unwrap();
    db.delete_ask_conversation(&main).unwrap();
    assert_eq!(conversations(), [format!("ask_conversation {main}")]);
    // 删掉的编号不再用
    let next = db.ensure_main_ask_conversation().unwrap().conversation_id;
    assert_eq!((main.as_str(), next.as_str()), ("conv-main-global-0001", "conv-main-global-0002"));
    std::fs::remove_dir_all(root).ok();
}

/// 一次追加几轮:每轮自己一组;答单独追加时接着前面那条问。
#[test]
fn answers_join_the_turn_of_the_question_before_them() {
    let (root, db) = temp_db();
    db.init().unwrap();
    let main = db.ensure_main_ask_conversation().unwrap().conversation_id;
    let batch = [message("user", "1"), message("assistant", "1"), message("user", "2")];
    assert!(matches!(db.append_ask_conversation_messages(&main, &batch, 10).unwrap(), AskMessagesAppended::Appended(_)));
    db.append_ask_conversation_messages(&main, &[message("assistant", "2")], 10).unwrap();
    let conn = db.connect().unwrap();
    let keys: Vec<String> = conn
        .prepare("SELECT order_key FROM ask_conversation_messages ORDER BY seq")
        .unwrap()
        .query_map([], |row| row.get(0))
        .unwrap()
        .collect::<Result<_, _>>()
        .unwrap();
    let turns: Vec<&str> = keys.iter().map(|key| key.rsplit_once('-').unwrap().0).collect();
    assert_eq!((turns[0], turns[2]), (turns[1], turns[3]));
    assert!(keys.windows(2).all(|pair| pair[0] < pair[1]), "{keys:?}");
    std::fs::remove_dir_all(root).ok();
}
