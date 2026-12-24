//! 会话给客户端看的样子：快照、事件，和「快照怎么跟着事件变」的那一个函数。
//!
//! 后端自己的状态也只经 [`SessionSnapshot::apply`] 改（见 `feed.rs`），所以快照和「从头按事件拼出来的」天然一样；
//! 前端照着同样的规则拼就行。这里的类型是接口的一部分（契约 `ask-sessions.v1`），和 ACP 的写法无关。

use serde::{Deserialize, Serialize};
use serde_json::{Map, Value};

/// 快照里最多留几条提示。
const MAX_NOTICES: usize = 10;

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum SessionState {
    /// agent 没起（刚打开、空闲太久放掉了、上次退出了）；提问时才起。
    Idle,
    /// 正在起 agent、开会话。
    Starting,
    /// agent 开着，没在答。
    Ready,
    /// 正在答一轮。
    Running,
    /// 会话没了：要接着聊就再打开一次。
    Closed,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum TurnPhase {
    /// 在连 agent，问还没发出去。
    Starting,
    /// 问发出去了。
    Asking,
    /// 用户按了停止，等 agent 收尾。
    Cancelling,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum TurnStatus {
    Streaming,
    Complete,
    Cancelled,
    Failed,
    Interrupted,
}

impl TurnStatus {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Streaming => "streaming",
            Self::Complete => "complete",
            Self::Cancelled => "cancelled",
            Self::Failed => "failed",
            Self::Interrupted => "interrupted",
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ToolStatus {
    Pending,
    InProgress,
    Completed,
    Failed,
}

impl ToolStatus {
    pub fn finished(self) -> bool {
        matches!(self, Self::Completed | Self::Failed)
    }
}

/// 没答完的原因：`reason` 是稳定的代码（见 `errors.rs`），`message` 给人看。
#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub struct TurnError {
    pub reason: String,
    pub message: String,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct ToolLocation {
    pub path: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub line: Option<u64>,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
#[serde(tag = "type", rename_all = "snake_case")]
pub enum ToolContent {
    Text { text: String },
    /// 改了什么；改译文的确认卡片里 `path` 是块编号，两段是旧、新译文。
    Diff { path: String, old_text: String, new_text: String },
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct ToolCallBlock {
    pub tool_call_id: String,
    pub name: String,
    pub title: String,
    pub kind: String,
    pub status: ToolStatus,
    pub locations: Vec<ToolLocation>,
    /// 参数（agent 原样给的 JSON）；没有是 null。
    pub input: Value,
    /// 原始结果；没有是 null。
    pub output: Value,
    pub content: Vec<ToolContent>,
    /// 「已记住」的那条记忆（自带 agent 的 `remember`）。
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub memory: Option<Value>,
    pub started_at: String,
    pub ended_at: Option<String>,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct PlanEntry {
    pub content: String,
    pub priority: String,
    pub status: String,
}

/// 回答的一块。库里 `blocks_json` 存的也是它。
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
#[serde(tag = "type", rename_all = "snake_case")]
pub enum Block {
    Text { text: String },
    Thought { text: String, started_at: String, ended_at: Option<String> },
    ToolCall(ToolCallBlock),
    Plan { entries: Vec<PlanEntry> },
    Subagent { id: String, title: String, description: String, state: String },
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct TurnView {
    pub prompt_id: String,
    pub client_message_id: String,
    /// 库里的问、答两条消息。
    pub user_message_id: String,
    pub answer_message_id: String,
    pub text: String,
    /// 答完以后是 null。
    pub phase: Option<TurnPhase>,
    pub status: TurnStatus,
    /// agent 说的结束原因（`end_turn`、`max_tokens`、`refusal`……）；没答完是 null。
    pub stop_reason: Option<String>,
    pub error: Option<TurnError>,
    pub blocks: Vec<Block>,
    /// 这一轮的用量，键和消息里存的 `usage` 一样（`inputTokens`、`outputTokens`、`contextUsed`……）。
    pub usage: Map<String, Value>,
    pub started_at: String,
    pub finished_at: Option<String>,
    /// agent 最近一次有动静的时间：很久没动静时界面自己提示，后端不杀。
    pub last_activity_at: String,
}

impl TurnView {
    /// 拼起来的正文（存进消息的 `text`）。
    pub fn text(&self) -> String {
        self.blocks.iter().filter_map(|block| if let Block::Text { text } = block { Some(text.as_str()) } else { None }).collect()
    }

    pub fn thought(&self) -> Option<String> {
        let thought: String =
            self.blocks.iter().filter_map(|block| if let Block::Thought { text, .. } = block { Some(text.as_str()) } else { None }).collect();
        (!thought.trim().is_empty()).then_some(thought)
    }

    pub fn tool(&self, tool_call_id: &str) -> Option<(usize, &ToolCallBlock)> {
        self.blocks.iter().enumerate().find_map(|(index, block)| match block {
            Block::ToolCall(tool) if tool.tool_call_id == tool_call_id => Some((index, tool)),
            _ => None,
        })
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum RequestKind {
    /// 要许可：在 `options` 里选一个。
    Permission,
    /// agent 反问用户：按 `schema` 填表。
    Question,
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub struct RequestOption {
    pub option_id: String,
    pub name: String,
    /// `allow_once` / `allow_always` / `reject_once` / `reject_always`。
    pub kind: String,
}

/// 等用户答的一件事。
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct RequestView {
    pub request_id: String,
    pub kind: RequestKind,
    /// 问的是哪张工具卡片（要许可的都有）。
    pub tool_call_id: Option<String>,
    pub message: String,
    pub options: Vec<RequestOption>,
    /// 反问的表单（JSON Schema）；要许可的是 null。
    pub schema: Option<Value>,
    pub created_at: String,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ResolvedBy {
    /// 用户答的（`client_id` 是哪个窗口）。
    User,
    /// 这一轮停掉了、结束了，按「已取消」答掉。
    Cancelled,
    /// 没人答，问的那边不等了。
    Expired,
}

/// 一个请求最后怎么答的。
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct RequestResolution {
    pub request_id: String,
    pub by: ResolvedBy,
    pub option_id: Option<String>,
    /// 反问：`accept` / `decline` / `cancel`。
    pub action: Option<String>,
    pub client_id: Option<String>,
    pub resolved_at: String,
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub struct QueuedPrompt {
    pub prompt_id: String,
    pub client_message_id: String,
    pub text: String,
    pub created_at: String,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct ConfigChoice {
    pub value: String,
    pub name: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub description: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub group: Option<String>,
}

/// agent 的一个设置项（模型、思考档位……）。
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct ConfigOption {
    pub id: String,
    pub name: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub description: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub category: Option<String>,
    /// `select` / `boolean`。
    #[serde(rename = "type")]
    pub kind: String,
    /// 字符串，或布尔。
    pub current_value: Value,
    pub options: Vec<ConfigChoice>,
}

impl ConfigOption {
    /// 这一项能不能取这个值。
    pub fn accepts(&self, value: &Value) -> bool {
        match (self.kind.as_str(), value) {
            ("boolean", Value::Bool(_)) => true,
            ("select", Value::String(value)) => self.options.iter().any(|choice| choice.value == *value),
            _ => false,
        }
    }
}

/// 上下文占用（整个会话的，不是一轮的）。
#[derive(Clone, Debug, Default, PartialEq, Serialize, Deserialize)]
pub struct ContextUsage {
    pub used: Option<u64>,
    pub size: Option<u64>,
    /// agent 报的花费 `{amount, currency}`。
    pub cost: Option<Value>,
}

/// 告诉用户一声的事：没拦着答，但和他以为的不一样。
#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub struct Notice {
    pub code: String,
    pub message: String,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct SessionSnapshot {
    pub session_id: String,
    pub conversation_id: String,
    pub agent_id: String,
    pub job_id: Option<String>,
    /// 这份快照包含到第几个事件：拿它当 `after` 去订阅，不缺不重。
    pub seq: u64,
    pub state: SessionState,
    /// 正在答的这轮；没在答时是最近答完的那轮（这个会话还没问过是 null）。
    pub turn: Option<TurnView>,
    pub requests: Vec<RequestView>,
    pub queue: Vec<QueuedPrompt>,
    /// 上一轮停掉、失败了，排队的先不发：`POST …/resume` 接着发，或者一条条撤回。
    pub queue_paused: bool,
    /// agent 短时间连着退出，不再自动起：`POST …/resume` 再试。
    pub agent_blocked: bool,
    /// agent 的设置项；从没起过这个 agent 时是空的。
    pub config_options: Vec<ConfigOption>,
    pub context: ContextUsage,
    pub notices: Vec<Notice>,
    pub created_at: String,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
#[serde(tag = "type", rename_all = "snake_case")]
pub enum SessionEvent {
    StateChanged { state: SessionState },
    /// 换了 agent 或书（`POST /ai/ask-sessions` 带 `switch`）。
    AgentChanged { agent_id: String, job_id: Option<String> },
    TurnStarted { turn: TurnView },
    TurnPhase { phase: TurnPhase },
    /// 回答多了一块，下标是 `index`（总是接在最后）。
    BlockAdded { index: usize, block: Block },
    /// 第 `index` 块（正文、思考）后面接一段字。
    BlockDelta { index: usize, text: String },
    /// 第 `index` 块整块换成新的。
    BlockUpdated { index: usize, block: Block },
    /// 这一轮的用量，整份换。
    UsageUpdated { usage: Map<String, Value> },
    ContextUpdated { context: ContextUsage },
    RequestOpened { request: RequestView },
    RequestResolved { resolution: RequestResolution },
    /// 排队的整份换。
    QueueChanged { queue: Vec<QueuedPrompt>, paused: bool },
    ConfigChanged { config_options: Vec<ConfigOption> },
    /// 这一轮结束了，库里已经存好。
    TurnFinished { status: TurnStatus, stop_reason: Option<String>, error: Option<TurnError> },
    AgentBlocked { blocked: bool },
    Notice { notice: Notice },
    /// 会话没了（`closed` 用户关的 / `idle` 空闲太久 / `shutdown` 后端停机 / `deleted` 对话删了）；流到此为止。
    Closed { reason: String },
}

impl SessionEvent {
    /// 事件名（SSE 的 `event:`，和 JSON 里的 `type` 一样）。
    pub fn name(&self) -> &'static str {
        match self {
            Self::StateChanged { .. } => "state_changed",
            Self::AgentChanged { .. } => "agent_changed",
            Self::TurnStarted { .. } => "turn_started",
            Self::TurnPhase { .. } => "turn_phase",
            Self::BlockAdded { .. } => "block_added",
            Self::BlockDelta { .. } => "block_delta",
            Self::BlockUpdated { .. } => "block_updated",
            Self::UsageUpdated { .. } => "usage_updated",
            Self::ContextUpdated { .. } => "context_updated",
            Self::RequestOpened { .. } => "request_opened",
            Self::RequestResolved { .. } => "request_resolved",
            Self::QueueChanged { .. } => "queue_changed",
            Self::ConfigChanged { .. } => "config_changed",
            Self::TurnFinished { .. } => "turn_finished",
            Self::AgentBlocked { .. } => "agent_blocked",
            Self::Notice { .. } => "notice",
            Self::Closed { .. } => "closed",
        }
    }
}

/// 一个事件：序号从 1 起、每次加一。
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct EventEnvelope {
    pub seq: u64,
    pub at: String,
    #[serde(flatten)]
    pub event: SessionEvent,
}

impl SessionSnapshot {
    /// 把一个事件合进来。前端照着同样的规则做。
    pub fn apply(&mut self, envelope: &EventEnvelope) {
        self.seq = envelope.seq;
        match &envelope.event {
            SessionEvent::StateChanged { state } => self.state = *state,
            SessionEvent::AgentChanged { agent_id, job_id } => {
                self.agent_id = agent_id.clone();
                self.job_id = job_id.clone();
                self.context = ContextUsage::default();
                self.agent_blocked = false;
            }
            SessionEvent::TurnStarted { turn } => {
                self.turn = Some(turn.clone());
                self.notices.clear();
            }
            SessionEvent::RequestOpened { request } => {
                self.requests.push(request.clone());
                self.touch_turn(&envelope.at);
            }
            SessionEvent::RequestResolved { resolution } => self.requests.retain(|request| request.request_id != resolution.request_id),
            SessionEvent::QueueChanged { queue, paused } => {
                self.queue = queue.clone();
                self.queue_paused = *paused;
            }
            SessionEvent::ConfigChanged { config_options } => self.config_options = config_options.clone(),
            SessionEvent::ContextUpdated { context } => self.context = context.clone(),
            SessionEvent::AgentBlocked { blocked } => self.agent_blocked = *blocked,
            SessionEvent::Notice { notice } => {
                self.notices.push(notice.clone());
                if self.notices.len() > MAX_NOTICES {
                    self.notices.remove(0);
                }
            }
            SessionEvent::Closed { .. } => self.state = SessionState::Closed,
            event => self.apply_to_turn(event, &envelope.at),
        }
    }

    fn touch_turn(&mut self, at: &str) {
        if let Some(turn) = self.turn.as_mut().filter(|turn| turn.status == TurnStatus::Streaming) {
            turn.last_activity_at = at.to_string();
        }
    }

    fn apply_to_turn(&mut self, event: &SessionEvent, at: &str) {
        let Some(turn) = self.turn.as_mut() else { return };
        match event {
            SessionEvent::TurnPhase { phase } => {
                turn.phase = Some(*phase);
                return;
            }
            SessionEvent::BlockAdded { block, .. } => turn.blocks.push(block.clone()),
            SessionEvent::BlockDelta { index, text: delta } => {
                if let Some(Block::Text { text } | Block::Thought { text, .. }) = turn.blocks.get_mut(*index) {
                    text.push_str(delta);
                }
            }
            SessionEvent::BlockUpdated { index, block } => {
                if let Some(slot) = turn.blocks.get_mut(*index) {
                    *slot = block.clone();
                }
            }
            SessionEvent::UsageUpdated { usage } => turn.usage = usage.clone(),
            SessionEvent::TurnFinished { status, stop_reason, error } => {
                turn.phase = None;
                turn.status = *status;
                turn.stop_reason = stop_reason.clone();
                turn.error = error.clone();
                turn.finished_at = Some(at.to_string());
                return;
            }
            _ => return,
        }
        turn.last_activity_at = at.to_string();
    }
}

/// 毫秒精度的现在（思考、工具用时从它算）。
pub fn now() -> String {
    chrono::Utc::now().to_rfc3339_opts(chrono::SecondsFormat::Millis, true)
}
