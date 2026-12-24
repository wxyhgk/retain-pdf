//! 后端托管的问答会话的存取（v51）：一轮的问和回答一起落库、只问一次、定过状态的改不动、会话还能不能接着用、老消息是 `complete`。
use serde_json::json;

use super::*;
use crate::db::{AskMessagesAppended, NewAskCompaction};

fn db() -> Db {
    let root = std::env::temp_dir().join(format!("retainpdf-ask-live-{:016x}", fastrand::u64(..)));
    let db = Db::new(root.join("db.sqlite"), root.join("data"));
    db.init().unwrap();
    db
}

fn question(text: &str, client_id: &str) -> NewAskConversationMessage {
    NewAskConversationMessage { role: "user".into(), text: text.into(), client_message_id: Some(client_id.into()), ..Default::default() }
}

fn begin(db: &Db, id: &str, client_id: &str) -> (AskConversationMessageRecord, AskConversationMessageRecord) {
    match db.begin_ask_turn(id, "a", &question("问", client_id), 100).unwrap() {
        AskTurnBegun::Begun { user, answer, .. } => (user, answer),
        other => panic!("{other:?}"),
    }
}

fn finish(db: &Db, message_id: &str, text: &str, status: &str) -> bool {
    db.save_ask_answer(message_id, &AskAnswerSave { text: text.into(), status: status.into(), session_id: Some("s1".into()), ..Default::default() })
        .unwrap()
}

#[test]
fn a_turn_is_stored_before_it_is_answered_and_settles_once() {
    let db = db();
    let id = db.ensure_main_ask_conversation().unwrap().conversation_id;
    let (user, answer) = begin(&db, &id, "c1");
    assert_eq!((user.seq, user.status.as_str(), answer.seq, answer.status.as_str()), (1, "complete", 2, "streaming"));
    // 同一个 client_message_id 不会再问
    let AskTurnBegun::Duplicate { user: again, answer: Some(theirs) } = db.begin_ask_turn(&id, "a", &question("别的", "c1"), 100).unwrap() else { panic!() };
    assert_eq!((again.message_id, theirs.message_id.clone()), (user.message_id.clone(), answer.message_id.clone()));

    let partial = AskAnswerSave { text: "答到".into(), status: "streaming".into(), blocks: Some(json!([{"type": "text", "text": "答到"}])), ..Default::default() };
    assert!(db.save_ask_answer(&answer.message_id, &partial).unwrap());
    assert_eq!(db.streaming_ask_answers().unwrap()[0].text, "答到");
    assert!(finish(&db, &answer.message_id, "答完", "complete"));
    // 定过状态的改不动：迟到的保存、第二次收尾都不算
    assert!(!db.save_ask_answer(&answer.message_id, &partial).unwrap());
    assert!(!finish(&db, &answer.message_id, "", "failed"));
    let messages = db.list_ask_conversation_messages(&id, None, 10).unwrap();
    assert_eq!((messages[1].text.as_str(), messages[1].status.as_str()), ("答完", "complete"));
    assert_eq!(messages[0].session_id.as_deref(), Some("s1"));
    assert!(db.streaming_ask_answers().unwrap().is_empty());
}

#[test]
fn a_turn_needs_an_open_conversation() {
    let db = db();
    let id = db.ensure_main_ask_conversation().unwrap().conversation_id;
    assert!(matches!(db.begin_ask_turn("conv-nope", "a", &question("问", "c"), 100).unwrap(), AskTurnBegun::NotFound));
    assert!(matches!(db.begin_ask_turn(&id, "a", &question("问", "c"), 1).unwrap(), AskTurnBegun::TooMany));
    let edited = NewAskConversationMessage { edited_from: Some("msg-nope".into()), ..question("问", "c") };
    assert!(matches!(db.begin_ask_turn(&id, "a", &edited, 100).unwrap(), AskTurnBegun::BadEditedFrom));
    db.update_ask_conversation(&id, &crate::db::AskConversationChanges { status: Some("archived"), ..Default::default() }).unwrap();
    assert!(matches!(db.begin_ask_turn(&id, "a", &question("问", "c"), 100).unwrap(), AskTurnBegun::NotOpen));
    assert_eq!(db.get_ask_conversation(&id).unwrap().unwrap().message_count, 0);
}

/// 问一轮、答完，返回这一轮开始时对话里有哪些话。
fn turn(db: &Db, id: &str, text: &str) -> AskHeard {
    let AskTurnBegun::Begun { answer, heard, .. } = db.begin_ask_turn(id, "a", &question(text, text), 100).unwrap() else { panic!() };
    finish(db, &answer.message_id, "答", "complete");
    heard
}

/// agent 的会话只有听全了、而且前面没变过才接着用：别人插进来答过、改过问、压缩过都不行。
#[test]
fn an_agent_session_is_current_only_when_it_heard_everything() {
    let db = db();
    let id = db.ensure_main_ask_conversation().unwrap().conversation_id;
    // 现在开始一轮的话，接不接得上
    let current = |agent: &str| {
        let conn = db.connect().unwrap();
        db.ask_agent_session_is_current(&id, agent, &heard_fingerprint(&conn, &id).unwrap()).unwrap()
    };
    assert!(!current("a"), "no session yet");
    let heard = turn(&db, &id, "1");
    db.remember_ask_agent_session(&id, "a", Some("s1"), &heard.after).unwrap();
    assert!(current("a"));
    assert!(!current("b"), "another agent has no session here");
    // 接着问：上一轮听完的就是这一轮之前的
    let next = turn(&db, &id, "2");
    assert_eq!(next.before, heard.after);
    assert!(!current("a"), "a turn it was not told about");
    db.remember_ask_agent_session(&id, "a", Some("s1"), &next.after).unwrap();
    assert!(current("a"));

    let append = [NewAskConversationMessage { role: "user".into(), text: "插一句".into(), ..Default::default() }];
    let AskMessagesAppended::Appended(added) = db.append_ask_conversation_messages(&id, &append, 100).unwrap() else { panic!() };
    assert!(!current("a"), "someone else added a message");
    let next = turn(&db, &id, "3");
    db.remember_ask_agent_session(&id, "a", Some("s1"), &next.after).unwrap();
    assert!(current("a"));
    db.supersede_ask_messages_from(&id, &added[0].message_id).unwrap();
    assert!(!current("a"), "a question it heard was taken back");
    let next = turn(&db, &id, "4");
    db.remember_ask_agent_session(&id, "a", Some("s1"), &next.after).unwrap();
    let compaction = NewAskCompaction { covers_to_seq: 2, summary: "s".into(), ..Default::default() };
    assert!(current("a"));
    db.insert_ask_compaction(&id, &compaction).unwrap();
    assert!(!current("a"), "compacted since");
}

#[test]
fn chosen_settings_and_processes_are_kept() {
    let db = db();
    let id = db.ensure_main_ask_conversation().unwrap().conversation_id;
    let config = json!({"thought_level": "high"}).as_object().unwrap().clone();
    db.remember_ask_agent_config(&id, "a", &config, Some(&json!([{"id": "thought_level"}])), "k1").unwrap();
    db.remember_ask_agent_session(&id, "a", Some("s1"), "x").unwrap();
    let stored = db.ask_agent_session(&id, "a", "k1").unwrap();
    assert_eq!((stored.session_id.as_deref(), stored.config, stored.options), (Some("s1"), config, Some(json!([{"id": "thought_level"}]))));
    // 换了模型：以前报的设置项不算数；没开过的对话借同一个 agent、同一个连接最近报的
    assert_eq!(db.ask_agent_session(&id, "a", "k2").unwrap().options, None);
    assert_eq!(db.ask_agent_session("conv-other", "a", "k1").unwrap().options, Some(json!([{"id": "thought_level"}])));
    // 对话没了：什么都不写
    db.remember_ask_agent_session("conv-gone", "a", Some("s"), "x").unwrap();
    assert_eq!(db.ask_agent_session("conv-gone", "a", "").unwrap().session_id, None);

    let process = AskAgentProcessRecord { run_id: "r1".into(), pid: 42, identity: Some("42@x".into()), agent_id: "a".into(), conversation_id: id };
    db.record_ask_agent_process(&process).unwrap();
    assert_eq!(db.ask_agent_processes().unwrap(), vec![process]);
    db.forget_ask_agent_process("r1").unwrap();
    assert!(db.ask_agent_processes().unwrap().is_empty());
}

/// 升上来的老库：以前的消息都是 `complete`，没有内容块。
#[test]
fn messages_from_before_the_migration_read_as_complete() {
    let root = std::env::temp_dir().join(format!("retainpdf-ask-live-old-{:016x}", fastrand::u64(..)));
    std::fs::create_dir_all(&root).unwrap();
    let path = root.join("db.sqlite");
    let conn = Connection::open(&path).unwrap();
    crate::db::schema::create_at_version(&conn, 50).unwrap();
    conn.execute_batch(
        "INSERT INTO ask_conversations (conversation_id, kind, status, created_at, updated_at) VALUES ('conv-old', 'main', 'open', 't', 't');
         INSERT INTO ask_conversation_messages (message_id, conversation_id, seq, role, text, created_at) VALUES ('m1', 'conv-old', 1, 'user', '问', 't');",
    )
    .unwrap();
    drop(conn);
    let db = Db::new(path, root.join("data"));
    db.init().unwrap();
    let message = db.get_ask_conversation_message("m1").unwrap().unwrap();
    assert_eq!((message.status.as_str(), message.blocks, message.error), ("complete", None, None));
}

/// 已经升到 v51（只有问答会话那一次）的库接着升：在用的会话设置留着，「听到哪儿」换了记法、以前的作废；消息补上排序键。
#[test]
fn a_database_with_only_the_live_turns_migration_upgrades_too() {
    let root = std::env::temp_dir().join(format!("retainpdf-ask-live-v51-{:016x}", fastrand::u64(..)));
    std::fs::create_dir_all(&root).unwrap();
    let path = root.join("db.sqlite");
    let conn = Connection::open(&path).unwrap();
    crate::db::schema::create_at_version(&conn, 51).unwrap();
    conn.execute_batch(
        "INSERT INTO ask_conversations (conversation_id, kind, status, created_at, updated_at) VALUES ('conv-old', 'main', 'open', 't', 't');
         INSERT INTO ask_conversation_messages (message_id, conversation_id, seq, role, text, created_at, status, blocks_json) VALUES
             ('m1', 'conv-old', 1, 'user', '问', '2026-12-24T00:00:00Z', 'complete', NULL),
             ('m2', 'conv-old', 2, 'assistant', '答到', '2026-12-24T00:00:03Z', 'interrupted', '[]');
         INSERT INTO ask_agent_sessions (conversation_id, agent_id, session_id, heard_seq, config_json, updated_at)
             VALUES ('conv-old', 'a', 's1', 2, '{\"thought_level\":\"high\"}', 't');",
    )
    .unwrap();
    drop(conn);
    let db = Db::new(path, root.join("data"));
    db.init().unwrap();
    let messages = db.list_ask_conversation_messages("conv-old", None, 10).unwrap();
    assert_eq!((messages[1].status.as_str(), messages[1].blocks.clone()), ("interrupted", Some(json!([]))));
    let session = db.ask_agent_session("conv-old", "a", "").unwrap();
    assert_eq!((session.session_id.as_deref(), session.config["thought_level"].as_str()), (Some("s1"), Some("high")));
    let heard = turn(&db, "conv-old", "接着问");
    assert!(!db.ask_agent_session_is_current("conv-old", "a", &heard.before).unwrap());
    let keys: Vec<String> = db
        .connect()
        .unwrap()
        .prepare("SELECT order_key FROM ask_conversation_messages ORDER BY seq")
        .unwrap()
        .query_map([], |row| row.get(0))
        .unwrap()
        .collect::<Result<_, _>>()
        .unwrap();
    assert!(keys.windows(2).all(|pair| pair[0] < pair[1]) && keys.len() == 4, "{keys:?}");
    // 和新建的库一模一样
    let fresh = self::db();
    let describe = |db: &Db| crate::db::schema::describe_schema(&db.connect().unwrap(), true).unwrap();
    assert_eq!(describe(&db), describe(&fresh));
    std::fs::remove_dir_all(root).ok();
}
