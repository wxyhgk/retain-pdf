//! 一轮提问：正常答、工具、排队、去重、取消、请求。
use super::*;
use serde_json::json;

#[tokio::test]
async fn an_answer_streams_and_is_stored() {
    let world = world("");
    let handle = world.open().await;
    let turn = ask(&handle, "say").await;
    assert_eq!((turn.status, turn.text().as_str(), turn.stop_reason.as_deref()), (TurnStatus::Complete, "你好，世界🙂", Some("end_turn")));
    let messages = world.messages();
    assert_eq!(messages.len(), 2);
    assert_eq!((messages[0].message_id.as_str(), messages[1].message_id.as_str()), (turn.user_message_id.as_str(), turn.answer_message_id.as_str()));
    assert_eq!((messages[1].text.as_str(), messages[1].status.as_str()), ("你好，世界🙂", "complete"));
    let usage = messages[1].usage.as_ref().unwrap();
    assert_eq!((usage["inputTokens"].as_u64(), usage["contextUsed"].as_u64()), (Some(10), Some(100)));
    assert!(usage["elapsedMs"].is_u64() && usage["firstTokenMs"].is_u64());
    assert!(messages[1].session_id.as_deref().is_some_and(|id| id.starts_with("s-")) && messages[0].session_id == messages[1].session_id);
    assert_eq!(serde_json::from_value::<Vec<Block>>(messages[1].blocks.clone().unwrap()).unwrap(), turn.blocks);
}

/// 19：一轮结束后没有「进行中」的工具；先更新后宣布、重复宣布只有一条。28：不认识的更新忽略。
#[tokio::test]
async fn tools_become_one_card_each_and_none_is_left_running() {
    let world = world("");
    let handle = world.open().await;
    let turn = ask(&handle, "tools").await;
    let (_, read) = turn.tool("t1").unwrap();
    assert_eq!((read.title.as_str(), read.name.as_str(), read.status, read.input["pages"].as_str()), ("读第 3 页", "read_pages", ToolStatus::Completed, Some("3")));
    assert_eq!(turn.tool("t2").unwrap().1.status, ToolStatus::Completed, "the agent never said it finished");
    let kinds: Vec<&str> = turn
        .blocks
        .iter()
        .map(|block| match block {
            Block::Text { .. } => "text",
            Block::Thought { .. } => "thought",
            Block::ToolCall(_) => "tool",
            Block::Plan { .. } => "plan",
            Block::Subagent { .. } => "subagent",
        })
        .collect();
    assert_eq!(kinds, ["thought", "tool", "tool", "plan", "text"]);
    assert_eq!(world.messages()[1].thought.as_deref(), Some("先想想"));
}

/// 前文太长时告诉前端该压缩了（压缩要用它那边的模型配置）。
#[tokio::test]
async fn a_long_conversation_asks_to_be_compacted() {
    let world = world("");
    let handle = world.open().await;
    ask(&handle, "say").await;
    assert!(handle.snapshot().notices.is_empty());
    ask(&handle, &"长".repeat(1200)).await;
    assert_eq!(handle.snapshot().notices[0].code, "compaction_due");
}

/// 32：不产生内容的提问也能正常结束。
#[tokio::test]
async fn an_answer_without_content_still_completes() {
    let world = world("");
    let handle = world.open().await;
    let turn = ask(&handle, "nothing").await;
    assert_eq!((turn.status, turn.blocks.len()), (TurnStatus::Complete, 0));
    assert_eq!(world.messages()[1].status, "complete");
    // 什么都没说，提醒一声；斜杠命令本来就可以没有回答
    let codes = |handle: &SessionHandle| handle.snapshot().notices.iter().map(|notice| notice.code.clone()).collect::<Vec<_>>();
    assert_eq!(codes(&handle), ["empty_answer"]);
    assert_eq!(ask(&handle, "/nothing").await.status, TurnStatus::Complete);
    assert!(codes(&handle).is_empty());
    assert_eq!(ask(&handle, "say").await.status, TurnStatus::Complete);
    assert!(codes(&handle).is_empty());
}

/// 31：agent 把模型的报错吞掉、照样报正常结束（pi-acp），报错另写在文件里：算没答完，原因照样分得开、遮掉密钥；下一问不受影响。
#[tokio::test]
async fn a_model_error_the_agent_swallowed_still_fails_the_turn() {
    let world = world("");
    let handle = world.open().await;
    let turn = ask(&handle, "swallow 401: Incorrect API key provided: sk-abcdefghijklmnop").await;
    let error = turn.error.expect("the turn failed");
    assert_eq!((turn.status, error.reason.as_str()), (TurnStatus::Failed, "auth_expired"));
    assert!(error.message.contains("Incorrect API key") && !error.message.contains("abcdefghijklmnop"), "{}", error.message);
    assert_eq!(ask(&handle, "swallow 402 Insufficient Balance").await.error.unwrap().reason, "billing");
    assert_eq!(ask(&handle, "say").await.status, TurnStatus::Complete);
}

/// 17：同时只有一轮在跑，后面的排队、按顺序；同一个 `client_message_id` 只问一次——在答的、在排队的、早答完的都认得。
#[tokio::test]
async fn one_turn_at_a_time_and_each_question_once() {
    let world = world("");
    let handle = world.open().await;
    let first = handle.prompt(prompt_as("a", "slow 5 0.05")).await.unwrap();
    let again = handle.prompt(prompt_as("a", "slow 5 0.05")).await.unwrap();
    assert_eq!((again.duplicate, again.state, &again.prompt_id), (true, PromptState::Running, &first.prompt_id));
    let queued = handle.prompt(prompt_as("b", "say")).await.unwrap();
    let requeued = handle.prompt(prompt_as("b", "say")).await.unwrap();
    assert_eq!((queued.state, requeued.state, requeued.duplicate), (PromptState::Queued, PromptState::Queued, true));
    assert_eq!(queued.prompt_id, requeued.prompt_id);
    until(&handle, "both answered", |state| finished(state) && state.turn.as_ref().unwrap().client_message_id == "b").await;
    let done = handle.prompt(prompt_as("a", "slow 5 0.05")).await.unwrap();
    assert_eq!((done.state, done.duplicate, done.user_message_id), (PromptState::Finished, true, first.user_message_id));
    assert_eq!(world.messages().iter().map(|m| m.role.as_str()).collect::<Vec<_>>(), ["user", "assistant", "user", "assistant"]);
    let prompts: Vec<Value> = world.heard().into_iter().filter(|message| message["method"] == "session/prompt").collect();
    assert_eq!(prompts.len(), 2);
}

/// 18：取消以后队列停住，`resume` 才接着发；停住时新问的马上问，不等前面的；能撤回。
#[tokio::test]
async fn the_queue_stops_after_a_cancellation_until_the_user_says_so() {
    let world = world("");
    let handle = world.open().await;
    handle.prompt(prompt_as("a", "slow 200 0.05")).await.unwrap();
    until(&handle, "answering", |state| state.turn.as_ref().is_some_and(|turn| !turn.blocks.is_empty())).await;
    handle.prompt(prompt_as("b", "say b")).await.unwrap();
    let c = handle.prompt(prompt_as("c", "say c")).await.unwrap();
    assert!(handle.cancel().await.unwrap());
    let stopped = until(&handle, "cancelled", |state| finished(state) && state.queue_paused).await;
    assert_eq!((stopped.turn.as_ref().unwrap().status, stopped.queue.len()), (TurnStatus::Cancelled, 2));
    assert!(!handle.cancel().await.unwrap(), "nothing left to cancel");
    // 用户另问一句：马上问，排着的不动
    let turn = ask(&handle, "say").await;
    assert_eq!(turn.status, TurnStatus::Complete);
    let state = handle.snapshot();
    assert!(state.queue_paused && state.queue.len() == 2);
    handle.withdraw(c.prompt_id.as_deref().unwrap()).await.unwrap();
    assert!(handle.withdraw("prm-nope").await.is_err());
    handle.resume(false).await.unwrap();
    let state = until(&handle, "the held one", |state| finished(state) && state.turn.as_ref().unwrap().client_message_id == "b").await;
    assert!(state.queue.is_empty() && !state.queue_paused);
    assert_eq!(world.messages().iter().filter(|m| m.role == "user").count(), 3, "the withdrawn one was never stored");
}

/// 18：失败以后队列也停住。
#[tokio::test]
async fn the_queue_stops_after_a_failure() {
    let world = world("");
    let handle = world.open().await;
    handle.prompt(prompt("slow 3 0.1")).await.unwrap();
    handle.prompt(prompt(r#"error {"code":-32603,"message":"HTTP 429 Too Many Requests"}"#)).await.unwrap();
    handle.prompt(prompt("say")).await.unwrap();
    let state = until(&handle, "failed", |state| state.queue_paused).await;
    let turn = state.turn.unwrap();
    assert_eq!((turn.status, reason(&turn), state.queue.len()), (TurnStatus::Failed, "rate_limited", 1));
    let stored = world.messages()[3].clone();
    assert_eq!((stored.status.as_str(), stored.error.unwrap()["reason"].as_str()), ("failed", Some("rate_limited")));
}

/// 18：还没发出去就按停止，agent 收不到这一问；11：那时问已经在库里了。
#[tokio::test]
async fn stopping_before_it_is_sent_means_the_agent_never_hears_it() {
    let world = world("mute-initialize");
    let handle = world.open().await;
    handle.prompt(prompt("秘密的问题")).await.unwrap();
    let messages = world.messages();
    assert_eq!((messages[0].text.as_str(), messages[1].status.as_str()), ("秘密的问题", "streaming"));
    assert!(handle.cancel().await.unwrap());
    let state = until(&handle, "cancelled", finished).await;
    assert_eq!((state.turn.unwrap().status, state.state), (TurnStatus::Cancelled, SessionState::Idle));
    assert!(!world.heard_methods().contains(&"session/prompt".to_string()));
    *world.fake.lock().unwrap() = String::new();
    assert_eq!(ask(&handle, "say").await.status, TurnStatus::Complete);
}

/// 1：取消后 agent 不回应，到点自己结束，换掉进程，马上能再问。
#[tokio::test]
async fn a_stubborn_agent_is_replaced_when_the_cancellation_runs_out() {
    let world = world("");
    let handle = world.open().await;
    handle.prompt(prompt("stubborn")).await.unwrap();
    until(&handle, "answering", |state| state.turn.as_ref().is_some_and(|turn| turn.text() == "停不下来")).await;
    let pid = world.db.ask_agent_processes().unwrap()[0].pid;
    let started = tokio::time::Instant::now();
    handle.cancel().await.unwrap();
    assert_eq!(handle.snapshot().turn.unwrap().phase.unwrap(), super::super::view::TurnPhase::Cancelling);
    let state = until(&handle, "cancelled", finished).await;
    assert!(started.elapsed() >= Duration::from_millis(350), "the agent gets its grace first");
    assert_eq!((state.turn.as_ref().unwrap().status, state.turn.unwrap().text().as_str()), (TurnStatus::Cancelled, "停不下来"));
    assert_eq!(ask(&handle, "say").await.status, TurnStatus::Complete);
    processes_gone(&[pid]).await;
}

/// 2：取消时没答的请求马上按「已取消」答掉，不等 agent。
#[tokio::test]
async fn cancelling_answers_open_requests_as_cancelled() {
    for (script, expected) in [("permission", json!({"outcome": {"outcome": "cancelled"}})), ("question", json!({"action": "cancel"}))] {
        let world = world("");
        let handle = world.open().await;
        handle.prompt(prompt(script)).await.unwrap();
        until(&handle, "asked", |state| state.requests.len() == 1).await;
        handle.cancel().await.unwrap();
        let state = until(&handle, "cancelled", finished).await;
        assert!(state.requests.is_empty());
        assert_eq!(state.turn.unwrap().status, TurnStatus::Cancelled);
        let heard = world.heard();
        let answer = heard.iter().position(|message| message.get("method").is_none()).unwrap();
        let cancel = heard.iter().position(|message| message["method"] == "session/cancel").unwrap();
        assert_eq!(heard[answer]["result"], expected);
        assert!(answer < cancel, "answered before the agent is told to stop");
    }
}

/// 2：取消以后才到的权限请求也按「已取消」答；16：上一轮迟到的内容、工具更新、用量不算进新一轮。
#[tokio::test]
async fn whatever_arrives_after_a_cancellation_stays_out_of_the_next_turn() {
    let world = world("");
    let handle = world.open().await;
    handle.prompt(prompt("late")).await.unwrap();
    until(&handle, "answering", |state| state.turn.as_ref().is_some_and(|turn| turn.text() == "本轮的字")).await;
    handle.cancel().await.unwrap();
    let state = until(&handle, "cancelled", finished).await;
    assert!(state.requests.is_empty());
    // 答得慢一点：迟到的要是混得进来，一定混进来了
    let turn = ask(&handle, "slow 8 0.05").await;
    assert_eq!((turn.text().as_str(), turn.blocks.len(), turn.usage.get("inputTokens")), ("0。1。2。3。4。5。6。7。", 1, None));
    let late = world.heard().into_iter().find(|entry| entry.get("late_permission").is_some()).unwrap();
    assert_eq!(late["late_permission"], json!({"outcome": {"outcome": "cancelled"}}));
    let cancelled = &world.messages()[1];
    assert_eq!((cancelled.text.as_str(), cancelled.status.as_str()), ("本轮的字", "cancelled"));
    assert_eq!(world.db.ask_agent_processes().unwrap().len(), 1, "the same agent went on");
}

/// 16：下一轮已经开始了，上一轮的工具才说完成：不算进来。
#[tokio::test]
async fn a_tool_of_the_last_turn_does_not_show_up_in_this_one() {
    let world = world("");
    let handle = world.open().await;
    ask(&handle, "tools").await;
    let turn = ask(&handle, "zombie t2").await;
    assert_eq!((turn.text().as_str(), turn.blocks.len()), ("这一轮", 1));
}

/// 20：两边同时答只有一个算数，另一个知道是谁答的。
#[tokio::test]
async fn the_first_answer_to_a_request_wins() {
    let world = world("");
    let handle = world.open().await;
    handle.prompt(prompt("permission")).await.unwrap();
    let state = until(&handle, "asked", |state| state.requests.len() == 1).await;
    let request = &state.requests[0];
    assert_eq!((request.tool_call_id.as_deref(), request.options.len()), (Some("t9"), 2));
    assert_eq!(state.turn.unwrap().tool("t9").unwrap().1.title, "删掉文件", "the buttons have a card to sit on");
    let bad = AnswerInput { option_id: Some("whatever".into()), ..Default::default() };
    assert!(matches!(handle.answer(&request.request_id, bad).await, Err(AppError::BadRequest(_))));
    let answer = |option: &str, client: &str| AnswerInput { option_id: Some(option.into()), client_id: Some(client.into()), ..Default::default() };
    let (left, right) = tokio::join!(
        handle.answer(&request.request_id, answer("yes", "left")),
        handle.answer(&request.request_id, answer("no", "right")),
    );
    let (won, lost) = if left.is_ok() { (left.unwrap(), right.unwrap_err()) } else { (right.unwrap(), left.unwrap_err()) };
    let told = conflict_reason(&lost);
    assert!(told.contains("ask_request_already_answered") && told.contains(won.client_id.as_deref().unwrap()), "{told}");
    let turn = until(&handle, "answered", finished).await.turn.unwrap();
    assert!(turn.text().contains(won.option_id.as_deref().unwrap()), "{}", turn.text());
    assert!(matches!(handle.answer("req-999", answer("yes", "x")).await, Err(AppError::NotFound(_))));
}

#[tokio::test]
async fn a_question_is_answered_with_its_form() {
    let world = world("");
    let handle = world.open().await;
    handle.prompt(prompt("question")).await.unwrap();
    let state = until(&handle, "asked", |state| state.requests.len() == 1).await;
    assert_eq!((state.requests[0].message.as_str(), state.requests[0].schema.as_ref().unwrap()["type"].as_str()), ("哪一章？", Some("object")));
    let answer = AnswerInput { action: Some("accept".into()), content: Some(json!({"chapter": "3"})), ..Default::default() };
    handle.answer(&state.requests[0].request_id, answer).await.unwrap();
    let turn = until(&handle, "answered", finished).await.turn.unwrap();
    assert_eq!(turn.text(), r#"得到：{"action": "accept", "content": {"chapter": "3"}}"#);
}

/// 控制树改译文要用户确认：一张「旧 → 新」的卡片加一个请求；答了卡片定状态。没在答时不问、当没同意。
#[tokio::test]
async fn control_tree_edits_are_confirmed_through_the_session() {
    use crate::acp::PermissionAnswer;
    let world = world("");
    let handle = world.open().await;
    let turn = ask(&handle, "env RETAINPDF_CONTROL_SESSION").await;
    // 令牌是后端给的密钥：agent 念出来也看不见；从登记表里拿
    assert!(!turn.text().contains("ctl-"), "{}", turn.text());
    let token = world.control.only_token();
    let edit = |token: String| {
        let control = world.control.clone();
        tokio::spawn(async move { control.ask(&token, "改第 1 页的译文".into(), "p001-b0001".into(), "旧".into(), "新".into()).await })
    };
    assert_eq!(edit(token.clone()).await.unwrap().answer, PermissionAnswer::Reject, "nobody is being answered");

    handle.prompt(prompt("slow 200 0.05")).await.unwrap();
    until(&handle, "answering", |state| state.turn.as_ref().is_some_and(|turn| !turn.text().is_empty())).await;
    let asking = edit(token.clone());
    let state = until(&handle, "asked", |state| state.requests.len() == 1).await;
    let card = state.requests[0].tool_call_id.clone().unwrap();
    assert!(matches!(&state.turn.unwrap().tool(&card).unwrap().1.content[0],
        super::super::view::ToolContent::Diff { path, old_text, new_text } if path == "p001-b0001" && old_text == "旧" && new_text == "新"));
    handle.answer(&state.requests[0].request_id, AnswerInput { option_id: Some("allow_once".into()), ..Default::default() }).await.unwrap();
    let asked = asking.await.unwrap();
    assert_eq!(asked.answer, PermissionAnswer::AllowOnce);
    // 同意了只是在改；真改成了才完成，没过检查的是失败、写明原因
    let status = |state: &SessionSnapshot| state.turn.as_ref().unwrap().tool(&card).unwrap().1.status;
    assert_eq!(status(&handle.snapshot()), ToolStatus::InProgress);
    asked.report.done(Err("公式丢了".into()));
    let state = until(&handle, "settled", |state| status(state).finished()).await;
    assert_eq!(status(&state), ToolStatus::Failed);
    assert!(matches!(&state.turn.unwrap().tool(&card).unwrap().1.content[..],
        [super::super::view::ToolContent::Diff { .. }, super::super::view::ToolContent::Text { text }] if text.contains("公式丢了")));
    let asking = edit(token.clone());
    let state = until(&handle, "asked for another edit", |state| state.requests.len() == 1).await;
    let second = state.requests[0].tool_call_id.clone().unwrap();
    handle.answer(&state.requests[0].request_id, AnswerInput { option_id: Some("allow_once".into()), ..Default::default() }).await.unwrap();
    asking.await.unwrap().report.done(Ok(()));
    until(&handle, "done", |state| state.turn.as_ref().unwrap().tool(&second).unwrap().1.status == ToolStatus::Completed).await;

    // 停下：没答的当没同意，卡片是 failed
    let asking = edit(token.clone());
    let state = until(&handle, "asked again", |state| state.requests.len() == 1).await;
    handle.cancel().await.unwrap();
    assert_eq!(asking.await.unwrap().answer, PermissionAnswer::Reject);
    let card = state.requests[0].tool_call_id.clone().unwrap();
    assert_eq!(handle.snapshot().turn.unwrap().tool(&card).unwrap().1.status, ToolStatus::Failed);
    until(&handle, "cancelled", finished).await;
    world.sessions.close(&handle.session_id).await.unwrap();
    assert!(world.control.is_empty(), "the token dies with the agent");
}

/// 只报「还在跑」、没说是什么的工具不画；我们的读书工具写人话，后来的更新也不改回去。
#[tokio::test]
async fn tool_cards_say_something() {
    let world = world("");
    let handle = world.open().await;
    let turn = ask(&handle, "tick").await;
    assert_eq!((turn.blocks.len(), turn.text().as_str()), (1, "好了"));
    let turn = ask(&handle, "book").await;
    let tool = turn.tool("b1").unwrap().1;
    assert_eq!((tool.title.as_str(), tool.kind.as_str(), tool.status), ("读第 12 页", "read", ToolStatus::Completed));
}

/// 按停止时 agent 正在跑的命令一起结束，agent 自己和它早就起着的东西留着，接着能问。
#[cfg(unix)]
#[tokio::test]
async fn stop_ends_the_command_the_agent_was_running() {
    let world = world("");
    let handle = world.open().await;
    // 先答一问再等一会儿：agent 自己起的帮手（像 MCP 服务）比命令早
    ask(&handle, "say").await;
    tokio::time::sleep(Duration::from_millis(1500)).await;
    handle.prompt(prompt("command")).await.unwrap();
    let state = until(&handle, "running", |state| state.turn.as_ref().is_some_and(|turn| turn.text().contains(' '))).await;
    let pids: Vec<u32> = state.turn.unwrap().text().split(' ').map(|pid| pid.parse().unwrap()).collect();
    let alive = |pid: u32| retainpdf_proc::process_start(pid).is_some() && !zombie(pid);
    assert!(alive(pids[0]) && alive(pids[1]));
    handle.cancel().await.unwrap();
    assert_eq!(until(&handle, "cancelled", finished).await.turn.unwrap().status, TurnStatus::Cancelled);
    let deadline = std::time::Instant::now() + Duration::from_secs(20);
    while alive(pids[1]) {
        assert!(std::time::Instant::now() < deadline, "the command is still running");
        tokio::time::sleep(Duration::from_millis(20)).await;
    }
    assert!(alive(pids[0]), "the agent's own helper stays");
    assert_eq!(ask(&handle, "say").await.status, TurnStatus::Complete);
}

/// 没人收尸的也算死了（假 agent 不收自己起的命令）。
#[cfg(unix)]
fn zombie(pid: u32) -> bool {
    let state = std::process::Command::new("ps").args(["-o", "state=", "-p", &pid.to_string()]).output().unwrap().stdout;
    state.is_empty() || state.starts_with(b"Z")
}

/// 上下文占用缺字段时留旧值；每轮的用量是这一轮的，不往上加。
#[tokio::test]
async fn usage_is_per_turn_and_context_keeps_what_was_not_repeated() {
    let world = world("");
    let handle = world.open().await;
    let first = ask(&handle, "usage 100 1000").await;
    let second = ask(&handle, "usage 150").await;
    assert_eq!((first.usage["inputTokens"].as_u64(), second.usage["inputTokens"].as_u64()), (Some(100), Some(150)));
    let context = handle.snapshot().context;
    assert_eq!((context.used, context.size), (Some(150), Some(1000)));
    assert_eq!(second.usage["contextSize"].as_u64(), Some(1000));
}

/// 图片只发给说了收图的 agent；不收的说清楚，不悄悄丢。
#[tokio::test]
async fn images_need_an_agent_that_takes_them() {
    let world = world("");
    let handle = world.open().await;
    let with_image = |id: &str| PromptInput {
        blocks: vec![PromptBlock::Image { mime_type: "image/png".into(), data: "aGk=".into() }, PromptBlock::Text { text: "say".into() }],
        ..prompt_as(id, "say")
    };
    handle.prompt(with_image("a")).await.unwrap();
    let turn = until(&handle, "refused", finished).await.turn.unwrap();
    assert_eq!((turn.status, reason(&turn)), (TurnStatus::Failed, "image_unsupported"));
    *world.fake.lock().unwrap() = "image".into();
    world.sessions.close(&handle.session_id).await.unwrap();
    let handle = world.open().await;
    handle.prompt(with_image("b")).await.unwrap();
    assert_eq!(until(&handle, "answered", finished).await.turn.unwrap().status, TurnStatus::Complete);
}

/// 出处那段字只写给不认结构化出处的 agent；`_meta` 原样带过去。
#[tokio::test]
async fn the_source_text_goes_only_to_agents_that_need_it() {
    for (fake, expected) in [("", json!(["第 3 页", "heard"])), ("smart", json!(["heard"]))] {
        let world = world(fake);
        let handle = world.open().await;
        let input = PromptInput { preamble: Some("第 3 页".into()), meta: Some(json!({"retainpdf": {"selection": {"page": 3}}})), ..prompt("heard") };
        handle.prompt(input).await.unwrap();
        let turn = until(&handle, "answered", finished).await.turn.unwrap();
        assert_eq!(serde_json::from_str::<Value>(&turn.text()).unwrap(), expected);
        let sent = world.heard().into_iter().find(|message| message["method"] == "session/prompt").unwrap();
        assert_eq!(sent["params"]["_meta"]["retainpdf"]["selection"]["page"], 3);
    }
}
