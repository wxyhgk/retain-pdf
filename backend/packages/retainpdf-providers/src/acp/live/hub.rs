//! 现在有哪些会话：一个对话最多一个活的。开、列、关，停机时全部收尾，后端刚起来时收拾上次留下的。

use std::collections::HashMap;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Mutex, MutexGuard};
use std::time::Duration;

use axum::http::HeaderMap;
use retainpdf_api_base::error::AppError;
use retainpdf_data::db::AskAnswerSave;
use serde::{Deserialize, Serialize};
use serde_json::json;
use sha2::{Digest, Sha256};
use tokio::sync::mpsc;

use super::errors::Reason;
use super::feed::Feed;
use super::process::reclaim;
use super::actor::{Actor, Lingering};
use super::session::{session_gone, SessionHandle};
use super::store::LiveStore;
use super::turn::settle_events;
use super::view::{now, Block, SessionEvent, SessionSnapshot, SessionState, TurnStatus, TurnView};
use super::LiveLimits;
use crate::acp::{self, AcpConfig, AcpConnectQuery, AgentProcess, AskBook, ControlSessions, SessionDefaults};

/// 停机时最多等 agent 进程收干净这么久（`docker stop` 一共只给 10 秒）；没等到的，下次启动照库里的记录清。
const SHUTDOWN_LIMIT: Duration = Duration::from_secs(4);

/// 一个会话是谁、读哪本书、用哪条模型。
#[derive(Clone, Debug)]
pub struct SessionSpec {
    pub conversation_id: String,
    pub agent_id: String,
    pub book: Option<AskBook>,
    /// 自带 agent 的模型连接（字段和 WebSocket 桥的握手一样；`job_id`、`conversation_id` 由上面两个填）。
    pub connection: AcpConnectQuery,
}

impl SessionSpec {
    /// 模型连接的指纹：自带 agent 的思考档位跟着模型走，换了连接以前报的设置项就不算数。
    pub fn options_key(&self) -> String {
        if !acp::is_builtin_agent(&self.agent_id) {
            return String::new();
        }
        let connection = &self.connection;
        let digest = Sha256::digest(format!("{}\n{}\n{}", connection.api_protocol, connection.base_url, connection.model));
        digest.iter().take(8).map(|byte| format!("{byte:02x}")).collect()
    }

    fn same_as(&self, other: &Self) -> bool {
        let key = |spec: &Self| {
            let connection = &spec.connection;
            (
                spec.agent_id.clone(),
                spec.book.clone(),
                connection.model.clone(),
                connection.base_url.clone(),
                connection.api_protocol.clone(),
                connection.thinking.clone(),
                connection.credential_ref.clone(),
            )
        };
        key(self) == key(other)
    }
}

/// 起哪个进程、会话开在哪儿。每次起都问一遍（凭据、AI 专用密钥可能换了）。
pub trait Launcher: Send + Sync + 'static {
    fn launch(&self, spec: &SessionSpec) -> Result<(AgentProcess, SessionDefaults), AppError>;
}

/// 平时用的：和 WebSocket 桥起同样的进程。闸门在接口那层每次请求都查过（[`check_agent_access`]）。
pub struct AcpLauncher<F>(pub F);

impl<F: Fn() -> AcpConfig + Send + Sync + 'static> Launcher for AcpLauncher<F> {
    fn launch(&self, spec: &SessionSpec) -> Result<(AgentProcess, SessionDefaults), AppError> {
        let mut query = spec.connection.clone();
        query.conversation_id = spec.conversation_id.clone();
        query.job_id = spec.book.as_ref().map(|book| book.job_id.clone()).unwrap_or_default();
        let book = spec.book.as_ref().filter(|_| acp::is_builtin_agent(&spec.agent_id));
        acp::agent_process(&(self.0)(), &spec.agent_id, &query, book)
    }
}

/// 这个请求能不能用这个 agent：不认识 404；本机 agent 过不了闸门 403。每次可能起进程的请求都要查。
pub fn check_agent_access(config: &AcpConfig, agent_id: &str, headers: &HeaderMap) -> Result<(), AppError> {
    acp::check_agent_access(config, agent_id, headers)
}

/// 列表里的一行。
#[derive(Clone, Debug, Serialize)]
pub struct SessionSummary {
    pub session_id: String,
    pub conversation_id: String,
    pub agent_id: String,
    pub job_id: Option<String>,
    pub state: SessionState,
    pub seq: u64,
    /// 等用户答的有几个、排队的有几个、现在几个窗口在看。
    pub pending_requests: usize,
    pub queued: usize,
    pub watchers: usize,
    pub created_at: String,
}

#[derive(Debug, Serialize)]
pub struct AskSessionListView {
    pub sessions: Vec<SessionSummary>,
}

#[derive(Debug, Serialize)]
pub struct AskSessionCancelView {
    /// 在停了；`false` 是本来就没在答。
    pub cancelling: bool,
}

#[derive(Debug, Serialize)]
pub struct AskSessionConfigView {
    /// 整份设置项。
    pub config_options: Vec<super::ConfigOption>,
}

#[derive(Debug, Serialize)]
pub struct AskSessionClosedView {
    pub session_id: String,
    pub closed: bool,
}

/// GET /ai/ask-sessions/:session_id/events 的查询参数。
#[derive(Debug, Default, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct AskEventsQuery {
    /// 从第几个事件之后开始（一般是快照的 `seq`）；不给从头。请求头 `Last-Event-ID` 更大时用它。
    #[serde(default)]
    pub after: Option<u64>,
}

struct Live {
    handle: SessionHandle,
    spec: SessionSpec,
}

pub struct LiveSessions {
    /// 对话 → 会话。
    live: Arc<Mutex<HashMap<String, Live>>>,
    store: Arc<dyn LiveStore>,
    launcher: Arc<dyn Launcher>,
    control: Arc<ControlSessions>,
    limits: LiveLimits,
    lingering: Lingering,
    stopping: AtomicBool,
}

fn lock(live: &Mutex<HashMap<String, Live>>) -> MutexGuard<'_, HashMap<String, Live>> {
    live.lock().unwrap_or_else(|poisoned| poisoned.into_inner())
}

impl LiveSessions {
    pub fn new(store: Arc<dyn LiveStore>, launcher: Arc<dyn Launcher>, control: Arc<ControlSessions>, limits: LiveLimits) -> Arc<Self> {
        Arc::new(Self { live: Arc::default(), store, launcher, control, limits, lingering: Arc::default(), stopping: AtomicBool::new(false) })
    }

    /// 后端刚起来时调一次（阻塞）：上次留下的 agent 进程结束掉，没答完的回答标成 `interrupted`，已有的文字留着。
    /// 要在没有别的后端用这个库的时候调（运行时锁拿到以后）。
    pub fn recover(&self) {
        reclaim(self.store.as_ref(), self.limits.term_grace);
        self.interrupt_unfinished();
    }

    /// 库里还标着 `streaming`、又不是现在正在答的，都是没人接着写的：标成 `interrupted`。返回标了几条。
    pub fn interrupt_unfinished(&self) -> usize {
        let answering: Vec<String> = lock(&self.live)
            .values()
            .filter_map(|live| live.handle.feed.with(|state| state.turn.as_ref().filter(|turn| turn.status == TurnStatus::Streaming).map(|turn| turn.answer_message_id.clone())))
            .collect();
        let unfinished = match self.store.streaming_answers() {
            Ok(unfinished) => unfinished,
            Err(error) => {
                tracing::warn!("could not look for unfinished ask answers: {error}");
                return 0;
            }
        };
        let mut count = 0;
        for message in unfinished.into_iter().filter(|message| !answering.contains(&message.message_id)) {
            let save = AskAnswerSave {
                blocks: message.blocks.map(settled_blocks),
                text: message.text,
                thought: message.thought,
                usage: message.usage,
                status: TurnStatus::Interrupted.as_str().into(),
                error: Some(json!(Reason::Interrupted.error("后端中途停了，没答完"))),
                session_id: None,
                memory_ids: Vec::new(),
            };
            match self.store.save_answer(&message.message_id, &save) {
                Ok(true) => count += 1,
                Ok(false) => {}
                Err(error) => tracing::warn!("could not mark an unfinished ask answer: {error}"),
            }
        }
        if count > 0 {
            tracing::warn!("marked {count} unfinished ask answer(s) as interrupted");
        }
        count
    }

    fn by_conversation(&self, conversation_id: &str) -> Option<(SessionHandle, SessionSpec)> {
        lock(&self.live).get(conversation_id).filter(|live| !live.handle.feed.is_closed()).map(|live| (live.handle.clone(), live.spec.clone()))
    }

    /// 打开一个对话的会话；已经有活的就是它（`switch` 时把它换成现在要的 agent、书、模型）。不起 agent。
    pub async fn open(&self, spec: SessionSpec, switch: bool) -> Result<SessionHandle, AppError> {
        if let Some((handle, current)) = self.by_conversation(&spec.conversation_id) {
            if switch && !current.same_as(&spec) {
                handle.switch(spec.clone()).await?;
                if let Some(live) = lock(&self.live).get_mut(&spec.conversation_id) {
                    live.spec = spec;
                }
            }
            return Ok(handle);
        }
        let (store, wanted) = (self.store.clone(), spec.clone());
        let remembered = tokio::task::spawn_blocking(move || {
            store.check_conversation(&wanted.conversation_id)?;
            store.agent_session(&wanted.conversation_id, &wanted.agent_id, &wanted.options_key())
        })
        .await
        .map_err(|_| AppError::internal("opening the ask session failed"))??;
        let options: Option<Vec<super::ConfigOption>> = remembered.options.and_then(|options| serde_json::from_value(options).ok());

        let mut live = lock(&self.live);
        if self.stopping.load(Ordering::SeqCst) {
            return Err(AppError::service_unavailable("the backend is shutting down"));
        }
        // 刚才查库的时候别的窗口可能已经开好了
        if let Some(existing) = live.get(&spec.conversation_id).filter(|live| !live.handle.feed.is_closed()) {
            return Ok(existing.handle.clone());
        }
        let session_id = format!("live-{:016x}{:016x}", fastrand::u64(..), fastrand::u64(..));
        let feed = Feed::new(
            SessionSnapshot {
                session_id: session_id.clone(),
                conversation_id: spec.conversation_id.clone(),
                agent_id: spec.agent_id.clone(),
                job_id: spec.book.as_ref().map(|book| book.job_id.clone()),
                seq: 0,
                state: SessionState::Idle,
                turn: None,
                requests: Vec::new(),
                queue: Vec::new(),
                queue_paused: false,
                agent_blocked: false,
                config_options: options.clone().unwrap_or_default(),
                context: Default::default(),
                notices: Vec::new(),
                created_at: now(),
            },
            self.limits.max_log_events,
            self.limits.max_log_bytes,
        );
        let (commands, receiver) = mpsc::channel(32);
        let actor = Actor::new(
            spec.clone(),
            feed.clone(),
            receiver,
            self.store.clone(),
            self.launcher.clone(),
            self.control.clone(),
            self.limits.clone(),
            remembered.config,
            options,
            self.lingering.clone(),
        );
        let handle = SessionHandle { session_id: session_id.clone(), conversation_id: spec.conversation_id.clone(), feed, commands };
        live.insert(spec.conversation_id.clone(), Live { handle: handle.clone(), spec: spec.clone() });
        let (registry, conversation_id) = (self.live.clone(), spec.conversation_id);
        tokio::spawn(async move {
            // 单独一个任务跑：它要是崩了，下面照样把会话摘掉，不留一个谁也用不了的
            if tokio::spawn(actor.run()).await.is_err() {
                tracing::error!("an ask session task panicked");
            }
            let mut live = lock(&registry);
            if live.get(&conversation_id).is_some_and(|live| live.handle.session_id == session_id) {
                if let Some(gone) = live.remove(&conversation_id) {
                    if !gone.handle.feed.is_closed() {
                        gone.handle.feed.emit(SessionEvent::Closed { reason: "failed".into() });
                    }
                }
            }
        });
        Ok(handle)
    }

    /// 会话和它现在的 agent（接口每次要起进程之前查闸门用）。
    pub fn get(&self, session_id: &str) -> Result<SessionHandle, AppError> {
        lock(&self.live)
            .values()
            .find(|live| live.handle.session_id == session_id && !live.handle.feed.is_closed())
            .map(|live| live.handle.clone())
            .ok_or_else(session_gone)
    }

    pub fn list(&self) -> Vec<SessionSummary> {
        let mut rows: Vec<SessionSummary> = lock(&self.live)
            .values()
            .filter(|live| !live.handle.feed.is_closed())
            .map(|live| {
                live.handle.feed.with(|state| SessionSummary {
                    session_id: state.session_id.clone(),
                    conversation_id: state.conversation_id.clone(),
                    agent_id: state.agent_id.clone(),
                    job_id: state.job_id.clone(),
                    state: state.state,
                    seq: state.seq,
                    pending_requests: state.requests.len(),
                    queued: state.queue.len(),
                    watchers: live.handle.feed.watchers(),
                    created_at: state.created_at.clone(),
                })
            })
            .collect();
        rows.sort_by(|a, b| b.created_at.cmp(&a.created_at).then_with(|| a.session_id.cmp(&b.session_id)));
        rows
    }

    pub async fn close(&self, session_id: &str) -> Result<(), AppError> {
        self.get(session_id)?.close("closed").await;
        Ok(())
    }

    /// 对话删了：它的会话（还有跟着删掉的副对话的）关掉。
    pub async fn close_deleted(&self) {
        let handles: Vec<SessionHandle> = lock(&self.live).values().map(|live| live.handle.clone()).collect();
        for handle in handles {
            let (store, id) = (self.store.clone(), handle.conversation_id.clone());
            let gone = tokio::task::spawn_blocking(move || matches!(store.check_conversation(&id), Err(AppError::NotFound(_)))).await;
            if gone.unwrap_or(false) {
                handle.close("deleted").await;
            }
        }
    }

    /// 停机：不再开新的；在答的标 `interrupted` 存好；看的人的流结束；等 agent 进程连子孙收干净。
    pub async fn shutdown(&self) {
        self.stopping.store(true, Ordering::SeqCst);
        let handles: Vec<SessionHandle> = lock(&self.live).values().map(|live| live.handle.clone()).collect();
        let all = async {
            futures_util::future::join_all(handles.iter().map(|handle| handle.close("shutdown"))).await;
            let lingering = std::mem::take(&mut *self.lingering.lock().unwrap_or_else(|poisoned| poisoned.into_inner()));
            futures_util::future::join_all(lingering.into_iter().map(|cleanup| cleanup.finished())).await;
        };
        if tokio::time::timeout(SHUTDOWN_LIMIT, all).await.is_err() {
            tracing::warn!("ask sessions did not finish within {}s of shutdown", SHUTDOWN_LIMIT.as_secs());
        }
    }
}

/// 库里存的内容块：没完成的工具这些收尾。认不出的原样留着。
fn settled_blocks(blocks: serde_json::Value) -> serde_json::Value {
    let Ok(parsed) = serde_json::from_value::<Vec<Block>>(blocks.clone()) else { return blocks };
    let mut turn = TurnView {
        prompt_id: String::new(),
        client_message_id: String::new(),
        user_message_id: String::new(),
        answer_message_id: String::new(),
        text: String::new(),
        phase: None,
        status: TurnStatus::Streaming,
        stop_reason: None,
        error: None,
        blocks: parsed,
        usage: Default::default(),
        started_at: String::new(),
        finished_at: None,
        last_activity_at: String::new(),
    };
    for event in settle_events(&turn, TurnStatus::Interrupted, &now()) {
        if let SessionEvent::BlockUpdated { index, block } = event {
            turn.blocks[index] = block;
        }
    }
    json!(turn.blocks)
}
