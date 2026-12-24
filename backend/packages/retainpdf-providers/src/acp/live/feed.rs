//! 会话的状态和事件日志：一个递增序号，一份有界的内存日志，任意多个看的人。
//!
//! 看的人自己拿着读到第几个（[`Subscription`]），来日志里取，后端不给每个人单独攒一份：看得慢的只是自己落后，
//! 不拖住 agent，也不占内存；落后到日志里已经没有的，得到 [`FeedItem::Reset`]，重取快照再接。

use std::collections::VecDeque;
use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::{Arc, Mutex, MutexGuard};

use serde::Serialize;
use tokio::sync::watch;

use super::view::{now, EventEnvelope, SessionEvent, SessionSnapshot, SessionState};

/// 一次最多取几个事件。
const READ_BATCH: usize = 256;

/// 日志里的一个事件：JSON 只写一遍，几个看的人共用。
#[derive(Clone, Debug)]
pub struct LoggedEvent {
    pub seq: u64,
    pub name: &'static str,
    pub json: Arc<str>,
}

struct Inner {
    state: SessionSnapshot,
    log: VecDeque<LoggedEvent>,
    bytes: usize,
}

pub struct Feed {
    inner: Mutex<Inner>,
    latest: watch::Sender<u64>,
    watchers: AtomicUsize,
    max_events: usize,
    max_bytes: usize,
}

enum Read {
    Events(Vec<LoggedEvent>),
    Gap,
    UpToDate { closed: bool },
}

impl Feed {
    pub fn new(state: SessionSnapshot, max_events: usize, max_bytes: usize) -> Arc<Self> {
        let (latest, _) = watch::channel(state.seq);
        Arc::new(Self {
            inner: Mutex::new(Inner { state, log: VecDeque::new(), bytes: 0 }),
            latest,
            watchers: AtomicUsize::new(0),
            max_events: max_events.max(1),
            max_bytes,
        })
    }

    fn lock(&self) -> MutexGuard<'_, Inner> {
        self.inner.lock().unwrap_or_else(|poisoned| poisoned.into_inner())
    }

    pub fn snapshot(&self) -> SessionSnapshot {
        self.lock().state.clone()
    }

    /// 看一眼现在的状态，不整份复制。
    pub fn with<T>(&self, look: impl FnOnce(&SessionSnapshot) -> T) -> T {
        look(&self.lock().state)
    }

    pub fn is_closed(&self) -> bool {
        self.with(|state| state.state == SessionState::Closed)
    }

    /// 现在有几个人在看。
    pub fn watchers(&self) -> usize {
        self.watchers.load(Ordering::SeqCst)
    }

    /// 改状态的唯一入口：事件合进状态、记进日志、叫醒看的人。
    pub fn emit(&self, event: SessionEvent) {
        let mut inner = self.lock();
        let envelope = EventEnvelope { seq: inner.state.seq + 1, at: now(), event };
        inner.state.apply(&envelope);
        let json: Arc<str> = serde_json::to_string(&envelope).expect("session event is serializable").into();
        inner.bytes += json.len();
        inner.log.push_back(LoggedEvent { seq: envelope.seq, name: envelope.event.name(), json });
        // 最新的那个总留着，哪怕它自己就超了
        while inner.log.len() > 1 && (inner.log.len() > self.max_events || inner.bytes > self.max_bytes) {
            if let Some(dropped) = inner.log.pop_front() {
                inner.bytes -= dropped.json.len();
            }
        }
        // 拿着锁发：看的人醒来时一定读得到
        self.latest.send_replace(envelope.seq);
    }

    fn read_after(&self, cursor: u64) -> Read {
        let inner = self.lock();
        if cursor > inner.state.seq {
            return Read::Gap;
        }
        if cursor == inner.state.seq {
            return Read::UpToDate { closed: inner.state.state == SessionState::Closed };
        }
        // 序号连续，下标直接算
        match inner.log.front() {
            Some(first) if first.seq <= cursor + 1 => {
                let skip = (cursor + 1 - first.seq) as usize;
                Read::Events(inner.log.iter().skip(skip).take(READ_BATCH).cloned().collect())
            }
            _ => Read::Gap,
        }
    }

    pub fn subscribe(self: &Arc<Self>, after: u64) -> Subscription {
        self.watchers.fetch_add(1, Ordering::SeqCst);
        Subscription { feed: self.clone(), latest: self.latest.subscribe(), cursor: after, pending: VecDeque::new(), ended: false }
    }
}

#[derive(Clone, Debug)]
pub enum FeedItem {
    Event(LoggedEvent),
    /// 补不全：重取快照，从它的 `seq` 再订阅。流到此为止。
    Reset(ResetNotice),
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize)]
pub struct ResetNotice {
    /// 总是 `reset`。
    #[serde(rename = "type")]
    pub kind: &'static str,
    /// 现在到第几个了。
    pub seq: u64,
}

pub struct Subscription {
    feed: Arc<Feed>,
    latest: watch::Receiver<u64>,
    cursor: u64,
    pending: VecDeque<LoggedEvent>,
    ended: bool,
}

impl Subscription {
    /// 下一个；会话关了、或者补不全之后是 None。
    pub async fn next(&mut self) -> Option<FeedItem> {
        loop {
            if let Some(event) = self.pending.pop_front() {
                self.cursor = event.seq;
                return Some(FeedItem::Event(event));
            }
            if self.ended {
                return None;
            }
            self.latest.borrow_and_update();
            match self.feed.read_after(self.cursor) {
                Read::Events(events) => self.pending = events.into(),
                Read::Gap => {
                    self.ended = true;
                    return Some(FeedItem::Reset(ResetNotice { kind: "reset", seq: self.feed.with(|state| state.seq) }));
                }
                Read::UpToDate { closed: true } => return None,
                Read::UpToDate { closed: false } => {
                    if self.latest.changed().await.is_err() {
                        return None;
                    }
                }
            }
        }
    }
}

impl Drop for Subscription {
    fn drop(&mut self) {
        self.feed.watchers.fetch_sub(1, Ordering::SeqCst);
    }
}
