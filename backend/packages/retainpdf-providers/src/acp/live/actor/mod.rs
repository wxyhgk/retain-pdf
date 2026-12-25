//! 一个会话一个任务：命令（提问、停止、回答请求……）、agent 说的话、到点的事都在这一个循环里按顺序处理，所以没有锁，
//! 也没有「两件事同时改状态」。一轮提问的结束只有三个出口——`session/prompt` 的响应、进程没了、取消到点——都走
//! `finish_turn`，它把这一轮拿走再收尾，第二次来什么都不做。

mod config;
mod inbound;
mod requests;
mod turns;

use std::collections::{HashMap, VecDeque};
use std::sync::{Arc, Mutex};

use retainpdf_api_base::error::AppError;
use retainpdf_data::db::AskAnswerSave;
use serde_json::{json, Map, Value};
use tokio::sync::{mpsc, oneshot};
use tokio::task::{AbortHandle, JoinHandle};
use tokio::time::Instant;

use super::errors::{Reason, RpcError};
use super::feed::Feed;
use super::hub::{Launcher, SessionSpec};
use super::process::Cleanup;
use super::protocol::{self, AgentRequest, AgentUpdate, ToolPatch, UsagePatch};
use super::session::{AnswerInput, Command, PromptAccepted, PromptBlock, PromptInput, PromptState, Reply};
use super::start::{apply_config, start_agent, LiveAgent, StartFailure, StartPlan, Started};
use super::store::{BegunTurn, LiveStore};
use super::turn::{content_events, memory_ids, settle_events, thinking_ms, tool_events, RetiredTools};
use super::view::{
    now, Block, ConfigOption, Notice, QueuedPrompt, RequestKind, RequestOption, RequestResolution, RequestView, ResolvedBy, SessionEvent, SessionState,
    ToolContent, ToolStatus, TurnError, TurnPhase, TurnStatus, TurnView,
};
use super::wire::Inbound;
use super::LiveLimits;
use crate::acp::control::{EditOutcome, PendingEdits};
use crate::acp::tool_titles::ToolTitles;
use crate::acp::{ControlSessions, PermissionAnswer, PermissionAsk};

/// 记住最近多少个答过的请求（后答的要告诉它是谁答的）。
const REMEMBERED_RESOLUTIONS: usize = 100;
/// 控制树那边不等了要多久看一眼。
const CONTROL_POLL: std::time::Duration = std::time::Duration::from_secs(2);
/// 定稿存不进去时再试几次。
const FINAL_SAVE_TRIES: usize = 3;

/// 不要了、还在收的 agent 进程，所有会话的都在这里：停机时要等它们收干净。
pub(super) type Lingering = Arc<Mutex<Vec<Cleanup>>>;

/// 排着的一问。
struct Waiting {
    prompt_id: String,
    created_at: String,
    prompt: PromptInput,
}

struct ActiveTurn {
    prompt: PromptInput,
    answer_id: String,
    /// agent 听完这一轮就听到了哪儿（开始时的指纹，`AskHeard::after`）。
    heard: String,
    /// 开始时 agent 那边的会话能不能接着用。
    session_current: bool,
    /// 发出去的 `session/prompt` 的编号；还没发是 None。
    sent: Option<u64>,
    /// 答这一轮的 agent 会话（记在消息上）。
    agent_session: Option<String>,
    /// 等 agent 安静了再发，最多等到这时候；不在等是 None。
    send_by: Option<Instant>,
    /// 按了停止：到这时候 agent 还没收尾就自己结束。
    cancel_by: Option<Instant>,
    started: Instant,
    first_output: Option<Instant>,
    /// 有没存的内容。
    dirty: bool,
    saved_at: Instant,
    answer_bytes: usize,
    truncated: bool,
}

struct Starting {
    done: oneshot::Receiver<Result<Started, StartFailure>>,
    task: AbortHandle,
    cleanup: Arc<Mutex<Option<Cleanup>>>,
}

enum Pending {
    /// agent 问的：回给它（它的请求编号）。
    Agent(Value),
    /// 控制树问的（改译文）：回给控制树，再把卡片定状态。
    Control { reply: oneshot::Sender<PermissionAnswer>, outcome: EditOutcome, edit: EditCard },
}

/// 改译文的卡片：编号和画的「旧 → 新」。
struct EditCard {
    id: String,
    diff: ToolContent,
}

struct ConfigCall {
    id: String,
    value: Value,
    reply: Reply<Vec<ConfigOption>>,
    deadline: Instant,
}

/// 三个出口带来的结论。
struct Outcome {
    status: TurnStatus,
    stop_reason: Option<String>,
    error: Option<TurnError>,
}

impl Outcome {
    fn failed(error: TurnError) -> Self {
        Self { status: TurnStatus::Failed, stop_reason: None, error: Some(error) }
    }

    fn cancelled() -> Self {
        Self { status: TurnStatus::Cancelled, stop_reason: Some("cancelled".into()), error: None }
    }
}

pub(super) struct Actor {
    pub spec: SessionSpec,
    pub feed: Arc<Feed>,
    pub commands: mpsc::Receiver<Command>,
    pub store: Arc<dyn LiveStore>,
    pub launcher: Arc<dyn Launcher>,
    pub control: Arc<ControlSessions>,
    pub limits: LiveLimits,
    /// 用户选过的设置项。
    pub config: Map<String, Value>,
    /// agent 报的设置项；从没报过是 None。
    pub options: Option<Vec<ConfigOption>>,
    agent: Option<LiveAgent>,
    asks: Option<mpsc::Receiver<PermissionAsk>>,
    starting: Option<Starting>,
    turn: Option<ActiveTurn>,
    queue: VecDeque<Waiting>,
    pending: HashMap<String, Pending>,
    resolved: VecDeque<RequestResolution>,
    config_calls: HashMap<u64, ConfigCall>,
    /// 起 agent 的时候用户又改了设置：起好以后再设一次。
    config_changed_while_starting: bool,
    retired: RetiredTools,
    /// 用户同意了、还在改的译文。
    edits: PendingEdits<EditCard>,
    titles: ToolTitles,
    saving: Option<JoinHandle<()>>,
    lingering: Lingering,
    crashes: VecDeque<Instant>,
    /// 下一问让 agent 新开会话。
    force_fresh: bool,
    last_inbound: Instant,
    last_used: Instant,
    counter: u64,
}

/// 在阻塞线程里碰一下库。
async fn stored<T: Send + 'static>(
    store: &Arc<dyn LiveStore>,
    work: impl FnOnce(&dyn LiveStore) -> Result<T, AppError> + Send + 'static,
) -> Result<T, AppError> {
    let store = store.clone();
    tokio::task::spawn_blocking(move || work(store.as_ref())).await.map_err(|_| AppError::internal("ask session storage failed"))?
}

async fn next_inbound(agent: &mut Option<LiveAgent>) -> Inbound {
    match agent {
        Some(agent) => agent.connection.recv().await,
        None => std::future::pending().await,
    }
}

async fn next_ask(asks: &mut Option<mpsc::Receiver<PermissionAsk>>) -> Option<PermissionAsk> {
    match asks {
        Some(asks) => asks.recv().await,
        None => std::future::pending().await,
    }
}

async fn start_finished(starting: &mut Option<Starting>) -> Result<Started, StartFailure> {
    match starting {
        Some(task) => (&mut task.done).await.unwrap_or_else(|_| {
            Err(StartFailure { error: Reason::AgentStartFailed.error("起 agent 的任务中途没了"), crashed: true })
        }),
        None => std::future::pending().await,
    }
}

impl Actor {
    #[allow(clippy::too_many_arguments)]
    pub fn new(
        spec: SessionSpec,
        feed: Arc<Feed>,
        commands: mpsc::Receiver<Command>,
        store: Arc<dyn LiveStore>,
        launcher: Arc<dyn Launcher>,
        control: Arc<ControlSessions>,
        limits: LiveLimits,
        config: Map<String, Value>,
        options: Option<Vec<ConfigOption>>,
        lingering: Lingering,
    ) -> Self {
        Self {
            spec,
            feed,
            commands,
            store,
            launcher,
            control,
            limits,
            config,
            options,
            agent: None,
            asks: None,
            starting: None,
            turn: None,
            queue: VecDeque::new(),
            pending: HashMap::new(),
            resolved: VecDeque::new(),
            config_calls: HashMap::new(),
            config_changed_while_starting: false,
            retired: RetiredTools::default(),
            edits: PendingEdits::default(),
            titles: ToolTitles::default(),
            saving: None,
            lingering,
            crashes: VecDeque::new(),
            force_fresh: false,
            last_inbound: Instant::now(),
            last_used: Instant::now(),
            counter: 0,
        }
    }

    /// 一直跑到会话关掉。
    pub async fn run(mut self) {
        loop {
            let wake = self.next_deadline();
            tokio::select! {
                command = self.commands.recv() => match command {
                    Some(Command::Close { reason, reply }) => {
                        self.close(reason).await;
                        let _ = reply.send(());
                        return;
                    }
                    Some(command) => self.on_command(command).await,
                    // 没人拿着把手了（只在测试里会这样）
                    None => {
                        self.close("closed").await;
                        return;
                    }
                },
                message = next_inbound(&mut self.agent) => self.on_inbound(message).await,
                started = start_finished(&mut self.starting) => self.on_started(started).await,
                ask = next_ask(&mut self.asks) => match ask {
                    Some(ask) => self.on_control_ask(ask),
                    None => self.asks = None,
                },
                (edit, result) = self.edits.next() => self.on_edit_finished(edit, result),
                _ = tokio::time::sleep_until(wake) => {
                    if self.on_tick().await {
                        self.close("idle").await;
                        return;
                    }
                }
            }
        }
    }

    fn emit(&self, event: SessionEvent) {
        self.feed.emit(event);
    }

    fn notice(&self, code: &str, message: impl Into<String>) {
        self.emit(SessionEvent::Notice { notice: Notice { code: code.into(), message: message.into() } });
    }

    fn set_state(&self, state: SessionState) {
        if self.feed.with(|snapshot| snapshot.state != state) {
            self.emit(SessionEvent::StateChanged { state });
        }
    }

    /// 没在答时该是什么状态。
    fn rest(&self) {
        self.set_state(if self.agent.is_some() { SessionState::Ready } else { SessionState::Idle });
    }

    fn next_id(&mut self, prefix: &str) -> String {
        self.counter += 1;
        format!("{prefix}-{}", self.counter)
    }

    fn busy(&self) -> bool {
        self.turn.is_some()
    }

    // --- 到点的事 ---

    fn next_deadline(&self) -> Instant {
        let mut deadlines: Vec<Instant> = self.config_calls.values().map(|call| call.deadline).collect();
        if let Some(turn) = &self.turn {
            deadlines.extend(turn.cancel_by);
            deadlines.extend(turn.send_by.map(|by| by.min(self.last_inbound + self.limits.settle_quiet)));
            if turn.dirty {
                deadlines.push(turn.saved_at + self.limits.save_every);
            }
            if self.pending.values().any(|pending| matches!(pending, Pending::Control { .. })) {
                deadlines.push(Instant::now() + CONTROL_POLL);
            }
        } else {
            if self.agent.is_some() {
                deadlines.push(self.last_used + self.limits.idle_agent);
            } else {
                deadlines.push(self.last_used + self.limits.idle_session);
            }
        }
        // 有人看着的会话过了空闲时间不关，过一会儿再看
        let soonest = deadlines.into_iter().min().unwrap_or_else(|| Instant::now() + self.limits.idle_session);
        soonest.max(Instant::now() + std::time::Duration::from_millis(1))
    }

    /// 返回要不要把整个会话放掉。
    async fn on_tick(&mut self) -> bool {
        let now = Instant::now();
        let late: Vec<u64> = self.config_calls.iter().filter(|(_, call)| call.deadline <= now).map(|(id, _)| *id).collect();
        for id in late {
            if let Some(call) = self.config_calls.remove(&id) {
                let _ = call.reply.send(Err(AppError::bad_gateway_because("ask_config_timeout", "agent 没有回应这次设置")));
            }
        }
        let gone: Vec<String> = self
            .pending
            .iter()
            .filter(|(_, pending)| matches!(pending, Pending::Control { reply, .. } if reply.is_closed()))
            .map(|(id, _)| id.clone())
            .collect();
        for id in gone {
            self.resolve(&id, ResolvedBy::Expired, &AnswerInput::default());
        }
        if let Some(turn) = &self.turn {
            if turn.cancel_by.is_some_and(|by| by <= now) {
                // agent 不理会取消：这轮到此为止，换掉这个进程，它迟到的内容没有地方来
                tracing::warn!(agent = %self.spec.agent_id, "ask agent ignored the cancellation; replacing it");
                self.drop_agent();
                self.finish_turn(Outcome::cancelled()).await;
                return false;
            }
            if turn.send_by.is_some_and(|by| by <= now || self.last_inbound + self.limits.settle_quiet <= now) {
                self.send_prompt().await;
                return false;
            }
            self.save_progress();
            return false;
        }
        if self.agent.is_some() && self.last_used + self.limits.idle_agent <= now {
            self.drop_agent();
            self.rest();
            self.last_used = now;
            return false;
        }
        if self.agent.is_none() && self.last_used + self.limits.idle_session <= now {
            // 有人看着、还有没发的问：留着，过一轮再看
            if self.feed.watchers() == 0 && self.queue.is_empty() {
                return true;
            }
            self.last_used = now;
        }
        false
    }

    // --- 命令 ---

    async fn on_command(&mut self, command: Command) {
        self.last_used = Instant::now();
        match command {
            Command::Prompt { prompt, reply } => {
                let accepted = self.on_prompt(*prompt).await;
                let _ = reply.send(accepted);
            }
            Command::Withdraw { prompt_id, reply } => {
                let before = self.queue.len();
                self.queue.retain(|waiting| waiting.prompt_id != prompt_id);
                let _ = reply.send(if self.queue.len() < before {
                    let paused = self.feed.with(|state| state.queue_paused) && !self.queue.is_empty();
                    self.emit_queue(paused);
                    Ok(())
                } else if self.feed.with(|state| state.turn.as_ref().is_some_and(|turn| turn.prompt_id == prompt_id)) {
                    Err(AppError::conflict_because("ask_prompt_already_sent", "这一问已经发出去了，要停用 POST …/cancel"))
                } else {
                    Err(AppError::not_found(format!("prompt not found in the queue: {prompt_id}")))
                });
            }
            Command::Cancel { reply } => {
                let running = self.busy();
                self.cancel().await;
                let _ = reply.send(Ok(running));
            }
            Command::Answer { request_id, answer, reply } => {
                let _ = reply.send(self.on_answer(&request_id, &answer));
            }
            Command::SetConfig { id, value, reply } => self.on_set_config(id, value, reply).await,
            Command::Resume { fresh, reply } => {
                self.force_fresh |= fresh;
                self.crashes.clear();
                if self.feed.with(|state| state.agent_blocked) {
                    self.emit(SessionEvent::AgentBlocked { blocked: false });
                }
                if self.feed.with(|state| state.queue_paused) {
                    self.emit_queue(false);
                }
                if !self.busy() {
                    self.next_in_queue().await;
                }
                let _ = reply.send(Ok(()));
            }
            Command::Switch { spec, reply } => {
                let _ = reply.send(self.on_switch(*spec).await);
            }
            Command::Close { .. } => unreachable!("handled by the loop"),
        }
    }

    fn emit_queue(&self, paused: bool) {
        let queue = self
            .queue
            .iter()
            .map(|waiting| QueuedPrompt {
                prompt_id: waiting.prompt_id.clone(),
                client_message_id: waiting.prompt.client_message_id.clone(),
                text: waiting.prompt.message.text.clone(),
                created_at: waiting.created_at.clone(),
            })
            .collect();
        self.emit(SessionEvent::QueueChanged { queue, paused });
    }

    async fn on_prompt(&mut self, prompt: PromptInput) -> Result<PromptAccepted, AppError> {
        // 重发的：在答、在排队的看手里的，答过的看库里的
        let running = self.feed.with(|state| {
            state.turn.as_ref().filter(|turn| turn.client_message_id == prompt.client_message_id).map(|turn| PromptAccepted {
                prompt_id: Some(turn.prompt_id.clone()),
                state: if turn.status == TurnStatus::Streaming { PromptState::Running } else { PromptState::Finished },
                duplicate: true,
                user_message_id: Some(turn.user_message_id.clone()),
                answer_message_id: Some(turn.answer_message_id.clone()),
            })
        });
        if let Some(running) = running {
            return Ok(running);
        }
        if let Some(waiting) = self.queue.iter().find(|waiting| waiting.prompt.client_message_id == prompt.client_message_id) {
            return Ok(PromptAccepted {
                prompt_id: Some(waiting.prompt_id.clone()),
                state: PromptState::Queued,
                duplicate: true,
                user_message_id: None,
                answer_message_id: None,
            });
        }
        let (conversation, client_id) = (self.spec.conversation_id.clone(), prompt.client_message_id.clone());
        if let Some((user, answer)) = stored(&self.store, move |store| store.asked(&conversation, &client_id)).await? {
            return Ok(finished_before(user.message_id, answer.map(|answer| answer.message_id)));
        }
        if self.feed.with(|state| state.agent_blocked) {
            return Err(AppError::conflict_because(
                "ask_agent_crash_loop",
                "agent 短时间里连着退出，先不自动起了；看看原因，再用 POST …/resume 重试",
            ));
        }
        let prompt_id = format!("prm-{:016x}", fastrand::u64(..));
        if self.busy() {
            if self.queue.len() >= self.limits.max_queue {
                return Err(AppError::conflict_because_with(
                    "ask_queue_full",
                    format!("最多排 {} 问", self.limits.max_queue),
                    json!({"limit": self.limits.max_queue}),
                ));
            }
            self.queue.push_back(Waiting { prompt_id: prompt_id.clone(), created_at: now(), prompt });
            self.emit_queue(self.feed.with(|state| state.queue_paused));
            return Ok(PromptAccepted {
                prompt_id: Some(prompt_id),
                state: PromptState::Queued,
                duplicate: false,
                user_message_id: None,
                answer_message_id: None,
            });
        }
        // 没在答：马上问。停住的队列照旧停着（用户没说接着发）
        self.start_turn(prompt_id, prompt).await
    }

    async fn on_switch(&mut self, spec: SessionSpec) -> Result<(), AppError> {
        if self.busy() {
            return Err(AppError::conflict_because("ask_session_busy", "正在答，答完或停掉以后再换 agent"));
        }
        let (conversation, agent, key) = (spec.conversation_id.clone(), spec.agent_id.clone(), spec.options_key());
        let remembered = stored(&self.store, move |store| store.agent_session(&conversation, &agent, &key)).await?;
        self.drop_agent();
        self.crashes.clear();
        self.config = remembered.config;
        self.options = remembered.options.and_then(|options| serde_json::from_value(options).ok());
        self.emit(SessionEvent::AgentChanged {
            agent_id: spec.agent_id.clone(),
            job_id: spec.book.as_ref().map(|book| book.job_id.clone()),
        });
        self.spec = spec;
        self.emit(SessionEvent::ConfigChanged { config_options: self.options.clone().unwrap_or_default() });
        self.rest();
        Ok(())
    }

    // --- 关 ---

    async fn close(&mut self, reason: &'static str) {
        self.abort_start();
        if self.turn.is_some() {
            let outcome = if reason == "shutdown" {
                let error = Reason::Interrupted.error("后端停了，没答完");
                Outcome { status: TurnStatus::Interrupted, stop_reason: None, error: Some(error) }
            } else {
                if let Some(agent) = &self.agent {
                    let _ = agent.connection.notify("session/cancel", json!({"sessionId": agent.session_id}));
                }
                Outcome::cancelled()
            };
            self.finish_turn(outcome).await;
        }
        self.drop_agent();
        self.emit(SessionEvent::Closed { reason: reason.into() });
    }
}

fn finished_before(user: String, answer: Option<String>) -> PromptAccepted {
    PromptAccepted { prompt_id: None, state: PromptState::Finished, duplicate: true, user_message_id: Some(user), answer_message_id: answer }
}
