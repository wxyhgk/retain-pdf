//! 几个窗口在看：没人看照样答完、断开再接、事件连续、和快照一致、看得慢的不拖累谁。
use super::*;

/// 从 `start` 这份快照起，按收到的事件（只看 JSON，和前端一样）拼到会话关掉。返回拼出来的和收到的序号。
async fn replay(start: SessionSnapshot, mut watching: Subscription) -> (SessionSnapshot, Vec<u64>) {
    // 过一遍 JSON：和前端拿到的是同一份东西
    let mut state: SessionSnapshot = serde_json::from_str(&serde_json::to_string(&start).unwrap()).unwrap();
    let mut seen = Vec::new();
    while let Some(item) = watching.next().await {
        let FeedItem::Event(event) = item else { panic!("reset") };
        let envelope: EventEnvelope = serde_json::from_str(&event.json).unwrap();
        assert_eq!((envelope.seq, envelope.event.name()), (event.seq, event.name));
        seen.push(envelope.seq);
        state.apply(&envelope);
    }
    (state, seen)
}

/// 22：序号从 1 起连续，按事件拼出来的和快照完全一样——正常答、工具、请求、设置、取消、失败、倒下都走一遍；半路接上的也一样。
#[tokio::test]
async fn replaying_the_events_gives_exactly_the_snapshot() {
    let world = world("");
    let handle = world.open().await;
    let whole = tokio::spawn(replay(handle.snapshot(), handle.subscribe(0)));
    for script in ["say", "tools", "usage 5 50", "nothing", r#"error {"code":-32000,"message":"Authentication required"}"#, "noise"] {
        ask(&handle, script).await;
    }
    let middle = handle.snapshot();
    let late = tokio::spawn(replay(middle.clone(), handle.subscribe(middle.seq)));
    handle.set_config("thought_level", serde_json::json!("high")).await.unwrap();
    handle.prompt(prompt("permission")).await.unwrap();
    let asked = until(&handle, "asked", |state| state.requests.len() == 1).await;
    handle.prompt(prompt("say")).await.unwrap();
    let answer = AnswerInput { option_id: Some("no".into()), ..Default::default() };
    handle.answer(&asked.requests[0].request_id, answer).await.unwrap();
    until(&handle, "the queued one", |state| finished(state) && state.queue.is_empty()).await;
    handle.prompt(prompt("slow 200 0.05")).await.unwrap();
    handle.prompt(prompt("say")).await.unwrap();
    until(&handle, "answering", |state| state.turn.as_ref().is_some_and(|turn| !turn.blocks.is_empty())).await;
    handle.cancel().await.unwrap();
    until(&handle, "cancelled", |state| state.queue_paused).await;
    ask(&handle, "crash").await;
    world.sessions.close(&handle.session_id).await.unwrap();

    let snapshot = handle.snapshot();
    let (replayed, seen) = whole.await.unwrap();
    assert_eq!(seen, (1..=snapshot.seq).collect::<Vec<_>>());
    assert_eq!(serde_json::to_value(&replayed).unwrap(), serde_json::to_value(&snapshot).unwrap());
    let (replayed, seen) = late.await.unwrap();
    assert_eq!(seen, (middle.seq + 1..=snapshot.seq).collect::<Vec<_>>());
    assert_eq!(serde_json::to_value(&replayed).unwrap(), serde_json::to_value(&snapshot).unwrap());
}

/// 8：没人看时照样答完；断开再接，不缺不重。11：边答边存，断开的时候库里也在长。
#[tokio::test]
async fn an_answer_finishes_with_nobody_watching() {
    let world = world("");
    let handle = world.open().await;
    let mut watching = handle.subscribe(0);
    handle.prompt(prompt("slow 12 0.05")).await.unwrap();
    let mut state = SessionSnapshot { seq: 0, ..handle.snapshot() };
    state.turn = None;
    let mut deltas = 0;
    while deltas < 3 {
        let Some(FeedItem::Event(event)) = watching.next().await else { panic!() };
        let envelope: EventEnvelope = serde_json::from_str(&event.json).unwrap();
        deltas += usize::from(matches!(envelope.event, SessionEvent::BlockDelta { .. }));
        state.apply(&envelope);
    }
    let seen = state.seq;
    drop(watching);
    let deadline = tokio::time::Instant::now() + Duration::from_secs(20);
    while world.messages()[1].text.is_empty() || world.messages()[1].status != "streaming" {
        assert!(tokio::time::Instant::now() < deadline && !finished(&handle.snapshot()), "stored while it is still being answered");
        tokio::time::sleep(Duration::from_millis(10)).await;
    }
    until(&handle, "finished alone", finished).await;
    let mut watching = handle.subscribe(seen);
    while state.seq < handle.snapshot().seq {
        let Some(FeedItem::Event(event)) = watching.next().await else { panic!() };
        state.apply(&serde_json::from_str(&event.json).unwrap());
    }
    let expected: String = (0..12).map(|index| format!("{index}。")).collect();
    assert_eq!(state.turn.unwrap().text(), expected);
    assert_eq!(world.messages()[1].text, expected);
}

/// 21：断开以后待答的请求还在，接上还能答。
#[tokio::test]
async fn a_request_waits_for_whoever_comes_back() {
    let world = world("");
    let handle = world.open().await;
    let watching = handle.subscribe(0);
    handle.prompt(prompt("permission")).await.unwrap();
    until(&handle, "asked", |state| state.requests.len() == 1).await;
    drop(watching);
    drop(handle);
    tokio::time::sleep(Duration::from_millis(200)).await;
    let back = world.open().await;
    let request = back.snapshot().requests[0].clone();
    back.answer(&request.request_id, AnswerInput { option_id: Some("yes".into()), ..Default::default() }).await.unwrap();
    assert!(until(&back, "answered", finished).await.turn.unwrap().text().contains("yes"));
}

/// 23：看得慢的不拖住 agent，日志有上限；落后太多的重取快照再接，接得上。
#[tokio::test]
async fn a_slow_watcher_is_told_to_start_over() {
    let world = world_with("", LiveLimits { max_log_events: 20, ..quick() });
    let handle = world.open().await;
    let mut slow = handle.subscribe(0);
    let turn = ask(&handle, "slow 100 0.001").await;
    assert_eq!(turn.status, TurnStatus::Complete);
    let Some(FeedItem::Reset(reset)) = slow.next().await else { panic!("too far behind") };
    assert_eq!(reset.seq, handle.snapshot().seq);
    assert!(slow.next().await.is_none(), "the stream ends after a reset");
    let snapshot = handle.snapshot();
    let mut fresh = handle.subscribe(snapshot.seq);
    handle.prompt(prompt("nothing")).await.unwrap();
    let Some(FeedItem::Event(next)) = fresh.next().await else { panic!() };
    assert_eq!(next.seq, snapshot.seq + 1);
    // 序号超前（别的会话的）：同样重来
    assert!(matches!(handle.subscribe(1_000_000).next().await, Some(FeedItem::Reset(_))));
}

#[tokio::test]
async fn the_log_is_bounded_by_bytes_too() {
    let state = super::super::turn::tests::snapshot();
    let feed = super::super::feed::Feed::new(state, 1000, 10_000);
    for _ in 0..200 {
        feed.emit(SessionEvent::BlockAdded { index: 0, block: Block::Text { text: "x".repeat(500) } });
    }
    assert!(matches!(feed.subscribe(150).next().await, Some(FeedItem::Reset(_))));
    assert!(matches!(feed.subscribe(195).next().await, Some(FeedItem::Event(_))));
}
