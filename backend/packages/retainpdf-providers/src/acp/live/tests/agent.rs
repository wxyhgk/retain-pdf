//! 进程和协议：不守规矩的 agent、倒下的 agent、时限、密钥、子孙进程。
use super::*;
use serde_json::json;

/// 9、29：stdout 混进日志、坏 JSON、非 UTF-8，照常。
#[tokio::test]
async fn noise_on_stdout_is_skipped() {
    let world = world("");
    let handle = world.open().await;
    let turn = ask(&handle, "noise").await;
    assert_eq!((turn.status, turn.text().as_str()), (TurnStatus::Complete, "一二"));
}

/// 29：一条消息太大，报清楚，不一直读下去。
#[tokio::test]
async fn an_oversized_message_ends_the_turn_with_a_clear_reason() {
    let world = world_with("", LiveLimits { max_message_bytes: 100_000, ..quick() });
    let handle = world.open().await;
    let turn = ask(&handle, "huge 200000").await;
    assert_eq!((turn.status, reason(&turn)), (TurnStatus::Failed, "message_too_large"));
    assert_eq!(ask(&handle, "say").await.status, TurnStatus::Complete);
}

/// 3：agent 中途倒下，这轮马上结束、说得出原因（stderr 里的密钥遮掉），别的会话不受影响。
#[tokio::test]
async fn a_crash_ends_only_its_own_turn_and_says_why() {
    let world = world("");
    let handle = world.open().await;
    let book = world.db.create_side_ask_conversation(&retainpdf_data::db::NewAskSideConversation {
        parent_id: &world.conversation,
        forked_from_message_id: None,
        title: "",
        document_id: None,
    });
    let retainpdf_data::db::AskSideCreated::Created(side) = book.unwrap() else { panic!() };
    let other = world.sessions.open(world.spec(&side.conversation_id), false).await.unwrap();
    other.prompt(prompt("slow 20 0.03")).await.unwrap();
    until(&other, "the other is answering", |state| state.turn.as_ref().is_some_and(|turn| !turn.blocks.is_empty())).await;

    let turn = ask(&handle, "crash").await;
    assert_eq!((turn.status, reason(&turn), turn.text().as_str()), (TurnStatus::Failed, "agent_exited", "说到一半"));
    let message = turn.error.unwrap().message;
    assert!(message.contains("退出码 3") && message.contains("内存不够") && !message.contains("sk-abc"), "{message}");
    assert_eq!((world.messages()[1].text.as_str(), world.messages()[1].status.as_str()), ("说到一半", "failed"));
    assert_eq!(until(&other, "the other finishes", finished).await.turn.unwrap().status, TurnStatus::Complete);
    assert_eq!(ask(&handle, "say").await.status, TurnStatus::Complete);
}

/// 4：agent 没了，等着它的都有结果：没答的请求清掉，改到一半的设置报错。
#[tokio::test]
async fn nothing_is_left_waiting_when_the_agent_goes() {
    let world = world("mute-config");
    let handle = world.open().await;
    handle.prompt(prompt("ask-crash 0.4")).await.unwrap();
    until(&handle, "asked", |state| state.requests.len() == 1).await;
    let setting = handle.set_config("thought_level", json!("high"));
    let error = tokio::time::timeout(Duration::from_secs(20), setting).await.expect("not left hanging").unwrap_err();
    assert!(conflict_reason(&error).contains("ask_agent_gone"), "{error:?}");
    let state = until(&handle, "failed", finished).await;
    assert!(state.requests.is_empty());
    assert_eq!(reason(&state.turn.unwrap()), "agent_exited");
}

/// 5：不认识的会话来的权限请求拒绝、内容不收；28：不认识的请求回 -32601。
#[tokio::test]
async fn requests_from_unknown_sessions_are_refused() {
    let world = world("");
    let handle = world.open().await;
    let turn = ask(&handle, "stranger").await;
    let heard: Value = serde_json::from_str(&turn.text()).unwrap();
    assert_eq!(heard["permission"], json!({"outcome": {"outcome": "cancelled"}}));
    assert_eq!(heard["fs"]["code"], -32601);
    assert_eq!(turn.blocks.len(), 1);
}

/// 6：关掉会话、agent 自己倒下，它另立会话的孙进程都没了。
#[tokio::test]
async fn grandchildren_in_their_own_group_go_with_the_agent() {
    let world = world("");
    let handle = world.open().await;
    let turn = ask(&handle, "family").await;
    let grandchild: u32 = turn.text().parse().unwrap();
    let agent = world.db.ask_agent_processes().unwrap()[0].pid;
    assert!(retainpdf_proc::process_start(grandchild).is_some());
    world.sessions.close(&handle.session_id).await.unwrap();
    processes_gone(&[agent, grandchild]).await;

    let handle = world.open().await;
    let turn = ask(&handle, "family crash").await;
    assert_eq!(reason(&turn), "agent_exited");
    processes_gone(&[turn.text().parse().unwrap()]).await;
}

/// 10：后端交给 agent 的密钥，agent 念出来也不进事件、库。
#[tokio::test]
async fn handed_keys_show_up_nowhere() {
    let world = world("");
    let handle = world.open().await;
    let mut watching = handle.subscribe(0);
    let turn = ask(&handle, "env RETAIN_ASK_API_KEY FAKE_STATE").await;
    assert!(turn.text().contains("[REDACTED]") && turn.text().contains("sessions"), "{}", turn.text());
    ask(&handle, &format!(r#"error {{"code":-32603,"message":"Internal error","data":"bad key {HANDED_KEY}"}}"#).replace(HANDED_KEY, "Bearer abcdefghijk")).await;
    world.sessions.close(&handle.session_id).await.unwrap();
    while let Some(FeedItem::Event(event)) = watching.next().await {
        assert!(!event.json.contains(HANDED_KEY), "{}", event.json);
        assert!(event.name == "turn_started" || !event.json.contains("\"error\":{") || !event.json.contains("abcdefghijk"), "{}", event.json);
    }
    let messages = format!("{:?}", world.messages().iter().filter(|m| m.role == "assistant").collect::<Vec<_>>());
    assert!(!messages.contains(HANDED_KEY) && !messages.contains("abcdefghijk"), "{messages}");
}

/// 24：握手、开会话有时限，失败带 stderr 摘要；倒在握手里的说清怎么倒的。
#[tokio::test]
async fn a_silent_agent_is_given_up_on_in_time() {
    let limits = LiveLimits { initialize: Duration::from_millis(1500), open_session: Duration::from_millis(500), ..quick() };
    for (fake, expected, detail) in [
        ("mute-initialize", "agent_timeout", "还在加载插件"),
        ("mute-new", "agent_timeout", "session/new"),
        ("exit", "agent_exited", "cannot find module"),
    ] {
        let world = world_with(fake, limits.clone());
        let handle = world.open().await;
        let turn = ask(&handle, "say").await;
        assert_eq!((turn.status, reason(&turn)), (TurnStatus::Failed, expected), "{fake}");
        let message = turn.error.unwrap().message;
        assert!(message.contains(detail), "{fake}: {message}");
        assert_eq!(handle.snapshot().state, SessionState::Idle);
        assert_eq!(world.messages()[1].status, "failed");
    }
}

/// 30：没登录说得出来，不算连着崩溃。
#[tokio::test]
async fn an_agent_that_is_not_logged_in_says_so() {
    let world = world("login");
    let handle = world.open().await;
    for _ in 0..4 {
        assert_eq!(reason(&ask(&handle, "say").await), "auth_required");
    }
    *world.fake.lock().unwrap() = String::new();
    assert_eq!(ask(&handle, "say").await.status, TurnStatus::Complete);
}

/// 25：短时间连着倒下就不再自动起，等用户说重试。
#[tokio::test]
async fn repeated_crashes_stop_until_the_user_retries() {
    let world = world("exit");
    let handle = world.open().await;
    for _ in 0..3 {
        assert_eq!(ask(&handle, "say").await.status, TurnStatus::Failed);
    }
    assert!(handle.snapshot().agent_blocked);
    let refused = handle.prompt(prompt("say")).await.unwrap_err();
    assert!(conflict_reason(&refused).contains("ask_agent_crash_loop"));
    assert_eq!(world.messages().len(), 6, "a refused question is not stored");
    *world.fake.lock().unwrap() = String::new();
    handle.resume(false).await.unwrap();
    assert!(!handle.snapshot().agent_blocked);
    assert_eq!(ask(&handle, "say").await.status, TurnStatus::Complete);
}

/// 26：空闲的先放掉进程、再放掉会话；有待答请求时不放。
#[tokio::test]
async fn idle_sessions_are_released_but_waiting_ones_are_not() {
    let world = world_with("", LiveLimits { idle_agent: Duration::from_millis(300), idle_session: Duration::from_millis(300), ..quick() });
    let handle = world.open().await;
    handle.prompt(prompt("permission")).await.unwrap();
    until(&handle, "asked", |state| state.requests.len() == 1).await;
    tokio::time::sleep(Duration::from_millis(900)).await;
    let state = handle.snapshot();
    assert_eq!((state.state, state.requests.len()), (SessionState::Running, 1));
    let watching = handle.subscribe(0);
    handle.answer(&state.requests[0].request_id, AnswerInput { action: Some("cancel".into()), ..Default::default() }).await.unwrap();
    until(&handle, "the agent is released", |state| state.state == SessionState::Idle).await;
    tokio::time::sleep(Duration::from_millis(700)).await;
    assert_eq!(handle.snapshot().state, SessionState::Idle, "someone is watching");
    drop(watching);
    until(&handle, "the session is released", |state| state.state == SessionState::Closed).await;
    assert!(world.sessions.list().is_empty() && world.sessions.get(&handle.session_id).is_err());
    // 再打开还能接着聊
    let handle = world.open().await;
    assert_eq!(ask(&handle, "say").await.status, TurnStatus::Complete);
}

/// 27：会话登记之前到的更新不丢；没声明的能力不调。
#[tokio::test]
async fn early_updates_count_and_undeclared_abilities_are_not_used() {
    let world = world_with("early=50", LiveLimits { max_early_updates: 10, idle_agent: Duration::from_millis(200), ..quick() });
    let handle = world.open().await;
    ask(&handle, "nothing").await;
    let context = handle.snapshot().context;
    assert_eq!((context.used, context.size), (Some(7), Some(70)));
    until(&handle, "released", |state| state.state == SessionState::Idle).await;
    // 不会 resume、不会 load：重新开一个，前文拼在前面
    let turn = ask(&handle, "heard").await;
    let heard = world.heard_methods();
    assert!(!heard.iter().any(|method| method == "session/load" || method == "session/resume"), "{heard:?}");
    assert!(turn.text().contains("之前的对话：nothing"), "{}", turn.text());
}
