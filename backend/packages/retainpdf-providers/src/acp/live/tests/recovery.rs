//! 接着聊、重启后收拾、停机。
use super::*;
use serde_json::json;

async fn close(world: &World, handle: &SessionHandle) {
    world.sessions.close(&handle.session_id).await.unwrap();
}

/// 12：打开旧对话不起 agent，提问时才起；以前报的设置项不起也有。
#[tokio::test]
async fn opening_does_not_start_the_agent() {
    let world = world("resume");
    let handle = world.open().await;
    tokio::time::sleep(Duration::from_millis(100)).await;
    assert_eq!(handle.snapshot().state, SessionState::Idle);
    assert!(world.heard().is_empty() && world.db.ask_agent_processes().unwrap().is_empty());
    let again = world.open().await;
    assert_eq!(again.session_id, handle.session_id, "one live session per conversation");
    ask(&handle, "say").await;
    close(&world, &handle).await;
    let handle = world.open().await;
    assert_ne!(again.session_id, handle.session_id);
    let state = handle.snapshot();
    assert_eq!((state.state, state.config_options.len(), state.turn), (SessionState::Idle, 2, None));
    assert!(matches!(world.sessions.open(world.spec("conv-nope"), false).await, Err(AppError::NotFound(_))));
}

/// 15：能 resume 用 resume，只会 load 的用 load；回放（响应以后还在放的也算）不进这一轮、不重复入库。
#[tokio::test]
async fn an_old_session_is_picked_up_without_replaying_it() {
    for (fake, method) in [("resume,load", "session/resume"), ("load", "session/load")] {
        // 只给「登记前的更新」留一个位子：旧内容不占它
        let world = world_with(fake, LiveLimits { max_early_updates: 1, ..quick() });
        let handle = world.open().await;
        ask(&handle, "say").await;
        let before = world.messages();
        close(&world, &handle).await;
        let handle = world.open().await;
        let turn = ask(&handle, "heard").await;
        assert_eq!(turn.text(), r#"["heard"]"#, "{fake}: the agent already knows the rest, and the replay is not part of the answer");
        let used = handle.snapshot().context.used;
        assert_eq!(used, (method == "session/load").then_some(77), "{fake}: what is not content still counts");
        let heard = world.heard_methods();
        assert_eq!(heard.iter().filter(|m| m.starts_with("session/") && *m != "session/prompt").collect::<Vec<_>>(), ["session/new", method], "{fake}");
        assert_eq!(world.messages()[..2], before[..], "{fake}: nothing stored before was touched");
        assert_eq!(world.messages().len(), 4);
    }
}

/// 空对话的指纹（`AskHeard`）：什么都没喂进去的 sha256。
const NOTHING_SAID: &str = "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855";

/// 别的设备的消息同步进来过（插在前面、插在后面、答到一半时插进来）：agent 那边的会话没听全，下一问新开一个、带上前文。
#[tokio::test]
async fn an_agent_that_missed_messages_from_another_device_starts_over() {
    // 按排序键摆一条消息，和同步写进来的一样
    let arrive = |world: &World, key: &str, text: &str| {
        let conn = rusqlite::Connection::open(world.db.path()).unwrap();
        let place: i64 = conn
            .query_row("SELECT COUNT(*) + 1 FROM ask_conversation_messages WHERE order_key < ?1", [key], |row| row.get(0))
            .unwrap();
        conn.execute("UPDATE ask_conversation_messages SET seq = seq + 1000 WHERE seq >= ?1", [place]).unwrap();
        conn.execute(
            "INSERT INTO ask_conversation_messages (message_id, conversation_id, seq, role, text, created_at, order_key)
             VALUES (?1, ?2, ?3, 'user', ?4, 't', ?5)",
            (format!("msg-{text}"), &world.conversation, place, text, key),
        )
        .unwrap();
        conn.execute("UPDATE ask_conversation_messages SET seq = seq - 999 WHERE seq > 1000", []).unwrap();
    };
    for early in [true, false] {
        let world = world("resume");
        let handle = world.open().await;
        ask(&handle, "say").await;
        assert_eq!(ask(&handle, "heard").await.text(), r#"["heard"]"#, "nothing changed: the same session goes on");
        arrive(&world, if early { "0000000000001-x-0000" } else { "9000000000000-x-0000" }, "从别的设备来的");
        let text = ask(&handle, "heard").await.text();
        assert!(text.contains("从别的设备来的") && text.contains("你好，世界"), "early: {early}: {text}");
        assert_eq!(ask(&handle, "heard").await.text(), r#"["heard"]"#, "and it knows everything again");
    }
    // 正在答的时候来的：这一轮照样答完、存好，下一轮再带上
    let world = world("resume");
    let handle = world.open().await;
    ask(&handle, "say").await;
    handle.prompt(prompt("slow 12 0.05")).await.unwrap();
    until(&handle, "answering", |state| state.turn.as_ref().is_some_and(|turn| !turn.blocks.is_empty())).await;
    arrive(&world, "0000000000001-x-0000", "答的时候来的");
    let answer = until(&handle, "answered", finished).await.turn.unwrap();
    assert_eq!(answer.status, TurnStatus::Complete);
    let stored = world.messages().into_iter().find(|message| message.message_id == answer.answer_message_id).unwrap();
    assert_eq!((stored.status.as_str(), stored.text, stored.seq), ("complete", answer.text(), 5));
    let text = ask(&handle, "heard").await.text();
    assert!(text.contains("答的时候来的"), "{text}");
}

/// 13：agent 说没有这个会话，新开并带上前文，告诉用户；从没答过的静默新开。
#[tokio::test]
async fn a_missing_session_is_replaced_and_told_the_history() {
    let world = world("load");
    let handle = world.open().await;
    ask(&handle, "say").await;
    close(&world, &handle).await;
    std::fs::remove_dir_all(world.dir.join("sessions")).unwrap();
    std::fs::create_dir_all(world.dir.join("sessions")).unwrap();
    let handle = world.open().await;
    let turn = ask(&handle, "heard").await;
    assert_eq!(serde_json::from_str::<Value>(&turn.text()).unwrap(), json!(["之前的对话：say｜你好，世界🙂", "heard"]));
    assert_eq!(handle.snapshot().notices[0].code, "session_recreated");
    // 同一个会话的下一问不再带
    assert_eq!(ask(&handle, "heard").await.text(), r#"["heard"]"#);

    let fresh = world_with("load", quick());
    fresh.db.remember_ask_agent_session(&fresh.conversation, "fake", Some("s-gone"), NOTHING_SAID).unwrap();
    let handle = fresh.open().await;
    assert_eq!(ask(&handle, "heard").await.text(), r#"["heard"]"#);
    assert!(handle.snapshot().notices.is_empty(), "nothing was lost, nothing to say");
}

/// 13：别的错误（被占用、不回应）如实报，不擅自新开；15：已存的记录不动；再问还是接原来的；用户说了才新开。
#[tokio::test]
async fn other_resume_failures_are_reported_not_papered_over() {
    let world = world("load");
    let handle = world.open().await;
    ask(&handle, "say").await;
    let before = world.messages();
    close(&world, &handle).await;
    let limits = LiveLimits { open_session: Duration::from_millis(500), ..quick() };
    let launcher = Arc::new(FakeLauncher { fake: world.fake.clone(), dir: world.dir.clone() });
    let sessions = LiveSessions::new(Arc::new(DbStore(world.db.clone())), launcher, world.control.clone(), limits);
    let handle = sessions.open(world.spec(&world.conversation), false).await.unwrap();
    for (fake, expected) in [("load,busy", "resume_failed"), ("load,mute-load", "agent_timeout")] {
        *world.fake.lock().unwrap() = fake.into();
        assert_eq!(reason(&ask(&handle, "say").await), expected, "{fake}");
    }
    assert_eq!(world.heard_methods().iter().filter(|method| *method == "session/new").count(), 1);
    assert_eq!(world.messages()[..2], before[..]);
    // 好了：还是原来那个会话
    *world.fake.lock().unwrap() = "load".into();
    assert_eq!(ask(&handle, "heard").await.text(), r#"["heard"]"#);
    assert_eq!(world.heard_methods().iter().filter(|method| *method == "session/new").count(), 1);
    handle.resume(true).await.unwrap();
    assert!(ask(&handle, "heard").await.text().contains("之前的对话"));
    assert_eq!(world.heard_methods().iter().filter(|method| *method == "session/new").count(), 2);
}

/// 改过问、别人插进来答过：agent 那边的会话对不上了，换一个，带上（不含作废的）前文。
#[tokio::test]
async fn an_agent_that_missed_something_starts_over_with_the_history() {
    let world = world("load");
    let handle = world.open().await;
    ask(&handle, "say").await;
    ask(&handle, "nothing").await;
    let second = world.messages()[2].message_id.clone();
    world.db.supersede_ask_messages_from(&world.conversation, &second).unwrap();
    let mut edited = prompt("heard");
    edited.message.edited_from = Some(second);
    handle.prompt(edited).await.unwrap();
    let turn = until(&handle, "answered", |state| finished(state) && state.turn.as_ref().unwrap().text == "heard").await.turn.unwrap();
    assert_eq!(serde_json::from_str::<Value>(&turn.text()).unwrap(), json!(["之前的对话：say｜你好，世界🙂", "heard"]));
    assert!(!world.heard_methods().contains(&"session/load".to_string()));
}

/// 14：恢复以后设置项和之前一致；恢复不了告诉用户。没起 agent 时改的也算。
#[tokio::test]
async fn settings_survive_a_restart_or_the_user_is_told() {
    let level = |state: &SessionSnapshot| state.config_options.iter().find(|o| o.id == "thought_level").map(|o| o.current_value.clone());
    let world = world("resume");
    let handle = world.open().await;
    ask(&handle, "say").await;
    assert_eq!(level(&handle.snapshot()), Some(json!("low")));
    assert!(matches!(handle.set_config("thought_level", json!("max")).await, Err(AppError::BadRequest(_))));
    assert!(matches!(handle.set_config("nope", json!("x")).await, Err(AppError::BadRequest(_))));
    let options = handle.set_config("thought_level", json!("high")).await.unwrap();
    assert_eq!(options.iter().find(|o| o.id == "thought_level").unwrap().current_value, "high");
    close(&world, &handle).await;

    let handle = world.open().await;
    assert_eq!(level(&handle.snapshot()), Some(json!("high")));
    ask(&handle, "say").await;
    let state = handle.snapshot();
    assert_eq!((level(&state), state.notices.len()), (Some(json!("high")), 0));
    close(&world, &handle).await;

    let world = world.restarted("resume,stuck-config");
    let handle = world.open().await;
    assert_eq!(ask(&handle, "say").await.status, TurnStatus::Complete);
    let state = handle.snapshot();
    assert_eq!((level(&state), state.notices[0].code.as_str()), (Some(json!("low")), "config_not_restored"));
    close(&world, &handle).await;

    // 没起 agent 时改：记着，起的时候设上
    let world = world.restarted("resume");
    let handle = world.open().await;
    handle.set_config("thought_level", json!("high")).await.unwrap();
    assert!(world.db.ask_agent_processes().unwrap().is_empty() || handle.snapshot().state == SessionState::Idle);
    ask(&handle, "say").await;
    assert_eq!(level(&handle.snapshot()), Some(json!("high")));
}

/// 换 agent、换模型：同一个会话里换，别的窗口看得见；正在答不能换。
#[tokio::test]
async fn switching_the_agent_keeps_the_session() {
    let world = world("");
    let handle = world.open().await;
    handle.prompt(prompt("slow 5 0.05")).await.unwrap();
    let mut other = world.spec(&world.conversation);
    other.agent_id = "fake-two".into();
    assert_eq!(world.sessions.open(other.clone(), false).await.unwrap().snapshot().agent_id, "fake", "just opening changes nothing");
    let busy = world.sessions.open(other.clone(), true).await.err().unwrap();
    assert!(conflict_reason(&busy).contains("ask_session_busy"));
    until(&handle, "answered", finished).await;
    let switched = world.sessions.open(other, true).await.unwrap();
    assert_eq!((switched.session_id.as_str(), handle.snapshot().agent_id.as_str()), (handle.session_id.as_str(), "fake-two"));
    assert!(ask(&handle, "heard").await.text().contains("之前的对话"), "the new agent is told the history");
    assert_eq!(world.messages()[3].agent_id.as_deref(), Some("fake-two"));
}

/// 平时什么都不做；下面那条起这个测试程序，当上次后端留下的 agent：带一个另立会话的孙进程，号打在第一行。
#[test]
fn leftover_program() {
    use std::io::Write;
    if is_test_program("leftover_program") {
        writeln!(program_stdout(), "{}", own_group("exec sleep 600").spawn().unwrap().id()).unwrap();
        std::thread::sleep(Duration::from_secs(600));
        std::process::exit(0);
    }
}

/// 7：后端被强杀再起来：上次的 agent（连它另立会话的孙进程）清掉，复用了 pid 的不误杀；没答完的标 `interrupted`，已有的字还在。
#[tokio::test]
async fn leftovers_of_a_killed_backend_are_cleaned_up() {
    use std::io::BufRead;
    let world = world("");
    // 上次的后端留下的样子：agent 还在跑（另有一个另立会话的孙进程），库里记着它，一条答到一半
    let mut leftover = {
        use std::os::unix::process::CommandExt;
        let (program, args) = test_program(module_path!(), "leftover_program");
        std::process::Command::new(program)
            .args(args)
            .env(super::super::process::RUN_ENV, "run-leftover-1")
            .stdout(std::process::Stdio::piped())
            .process_group(0)
            .spawn()
            .unwrap()
    };
    let mut line = String::new();
    std::io::BufReader::new(leftover.stdout.take().unwrap()).read_line(&mut line).unwrap();
    let grandchild: u32 = line.trim().parse().unwrap();
    let mut bystander = std::process::Command::new("sleep").arg("600").spawn().unwrap();
    let record = |run: &str, pid: u32, identity: Option<String>| AskAgentProcessRecord {
        run_id: run.into(),
        pid,
        identity,
        agent_id: "fake".into(),
        conversation_id: world.conversation.clone(),
    };
    let identity = retainpdf_proc::process_identity(leftover.id());
    world.db.record_ask_agent_process(&record("run-leftover-1", leftover.id(), identity)).unwrap();
    // 号被别的程序用了：启动时间对不上
    let reused = Some(format!("{}@darwin:1.000000", bystander.id()));
    world.db.record_ask_agent_process(&record("run-leftover-2", bystander.id(), reused)).unwrap();
    let question = prompt("答到一半").message;
    let AskTurnBegun::Begun { answer, .. } = world.db.begin_ask_turn(&world.conversation, "fake", &question, 100).unwrap() else { panic!() };
    let blocks = json!([{"type": "text", "text": "已经有的字"}, {"type": "tool_call", "tool_call_id": "t", "name": "n", "title": "读", "kind": "read",
        "status": "in_progress", "locations": [], "input": null, "output": null, "content": [], "started_at": "2026-12-24T00:00:00.000Z", "ended_at": null}]);
    let partial = AskAnswerSave { text: "已经有的字".into(), blocks: Some(blocks), status: "streaming".into(), ..Default::default() };
    world.db.save_ask_answer(&answer.message_id, &partial).unwrap();

    let sessions = world.sessions.clone();
    tokio::task::spawn_blocking(move || sessions.recover()).await.unwrap();
    leftover.wait().unwrap();
    processes_gone(&[grandchild]).await;
    assert!(bystander.try_wait().unwrap().is_none(), "the program that took over the pid is left alone");
    bystander.kill().unwrap();
    bystander.wait().unwrap();
    assert!(world.db.ask_agent_processes().unwrap().is_empty());
    let answer = &world.messages()[1];
    assert_eq!((answer.text.as_str(), answer.status.as_str()), ("已经有的字", "interrupted"));
    assert_eq!(answer.error.as_ref().unwrap()["reason"], "interrupted");
    assert_eq!(answer.blocks.as_ref().unwrap()[1]["status"], "failed", "no tool is left running");
}

/// 停机：在答的标 `interrupted`、已有的字在库里，看的人的流结束，进程连子孙都没了，不再开新的。
#[tokio::test]
async fn shutdown_interrupts_stores_and_cleans_up() {
    let world = world("deaf");
    let handle = world.open().await;
    let grandchild: u32 = ask(&handle, "family").await.text().parse().unwrap();
    let agent = world.db.ask_agent_processes().unwrap()[0].pid;
    handle.prompt(prompt("stubborn")).await.unwrap();
    until(&handle, "answering", |state| state.turn.as_ref().is_some_and(|turn| turn.text() == "停不下来")).await;
    let mut watching = handle.subscribe(0);
    let ended = tokio::spawn(async move {
        let mut last = None;
        while let Some(FeedItem::Event(event)) = watching.next().await {
            last = Some(event.name);
        }
        last
    });
    world.sessions.shutdown().await;
    assert_eq!(ended.await.unwrap(), Some("closed"));
    assert!(retainpdf_proc::process_start(agent).is_none(), "gone by the time shutdown returns");
    processes_gone(&[grandchild]).await;
    let answer = &world.messages()[3];
    assert_eq!((answer.text.as_str(), answer.status.as_str()), ("停不下来", "interrupted"));
    assert!(world.db.ask_agent_processes().unwrap().is_empty());
    assert!(world.sessions.open(world.spec(&world.conversation), false).await.is_err());
}
