//! 后端托管的问答会话（2026-12-24）：后端自己当 ACP 客户端、持有会话的正本，网页随时能断能接。
//! 方案和逐条对照的行为：docs/ops/planning/reader-ask/20261224-后端托管的问答会话.md；接口：docs/api/16-AI/04-后端托管的问答会话.md。
//!
//! 从下往上：
//! - [`wire`]：一行一条的 JSON-RPC 读写；[`process`]：agent 子进程，连子孙一起收；
//! - [`protocol`]：ACP（握手、会话、更新的翻译），ACP 的写法不出这一层；[`errors`]：报错分类、脱敏；
//! - [`turn`]：一轮回答怎么长出来（纯函数）；[`view`]：快照和事件；[`feed`]：序号、日志、看的人；
//! - [`start`]：起 agent、开或接上会话；[`actor`]：一个会话一个任务，一轮提问的状态机；[`session`]：接口拿着的把手；
//! - [`hub`]：有哪些会话，开、关、停机、重启后收拾；[`store`]：要存什么，由书库包接上。
//!
//! 旧的 WebSocket 桥（`bridge.rs`）照旧，两边互不相干。
mod actor;
mod errors;
mod feed;
mod hub;
mod process;
mod protocol;
mod session;
mod start;
mod store;
mod turn;
mod view;
mod wire;

#[cfg(all(test, unix))]
mod tests;

use std::time::Duration;

pub use errors::Reason as AskFailureReason;
pub use feed::{FeedItem, LoggedEvent, ResetNotice, Subscription};
pub use hub::{
    check_agent_access, AcpLauncher, AskEventsQuery, AskSessionCancelView, AskSessionClosedView, AskSessionConfigView, AskSessionListView, Launcher,
    LiveSessions, SessionSpec, SessionSummary,
};
pub use session::{AnswerInput, PromptAccepted, PromptBlock, PromptInput, PromptState, SessionHandle};
pub use store::{BegunTurn, LiveStore};
pub use view::{
    Block, EventEnvelope, RequestResolution, SessionEvent, SessionSnapshot, SessionState, ToolStatus, TurnStatus, TurnView, ConfigOption,
};

/// 时限和上限。平时用默认值，测试里调小。
#[derive(Clone, Debug)]
pub struct LiveLimits {
    /// `initialize`。
    pub initialize: Duration,
    /// `session/new`、`session/load`、`session/resume`。
    pub open_session: Duration,
    /// 改一个设置项。
    pub set_config: Duration,
    /// 取消以后最多等 agent 这么久。
    pub cancel_grace: Duration,
    /// 按停止时 agent 正在跑命令的：给它这么久自己收，还在的由后端结束。
    pub command_grace: Duration,
    /// 上一轮结束后，agent 安静这么久才发下一问（它迟到的内容不算进新的一轮）；一直不安静最多等 `settle_max`。
    pub settle_quiet: Duration,
    pub settle_max: Duration,
    /// 回答多久存一次。
    pub save_every: Duration,
    /// 结束 agent：关了 stdin 等它自己走、SIGTERM 以后等它走。
    pub stdin_grace: Duration,
    pub term_grace: Duration,
    /// 空闲多久放掉 agent 进程；再没人看，空闲多久放掉会话。
    pub idle_agent: Duration,
    pub idle_session: Duration,
    /// 这段时间里退出这么多次就不再自动起。
    pub crash_window: Duration,
    pub crash_limit: usize,
    /// agent 发来的一条消息最大多少字节（和 WebSocket 桥一样，工具结果里可能带图）。
    pub max_message_bytes: usize,
    /// 会话登记前到的更新最多留几条。
    pub max_early_updates: usize,
    /// 事件日志留多少。
    pub max_log_events: usize,
    pub max_log_bytes: usize,
    /// 一轮回答的正文加思考最多多少字节。
    pub max_answer_bytes: usize,
    /// 最多排几条队。
    pub max_queue: usize,
}

impl Default for LiveLimits {
    fn default() -> Self {
        Self {
            initialize: Duration::from_secs(60),
            open_session: Duration::from_secs(60),
            set_config: Duration::from_secs(15),
            cancel_grace: Duration::from_secs(10),
            command_grace: Duration::from_secs(1),
            settle_quiet: Duration::from_millis(150),
            settle_max: Duration::from_secs(1),
            save_every: Duration::from_secs(2),
            stdin_grace: Duration::from_secs(1),
            term_grace: Duration::from_secs(2),
            idle_agent: Duration::from_secs(10 * 60),
            idle_session: Duration::from_secs(30 * 60),
            crash_window: Duration::from_secs(60),
            crash_limit: 3,
            max_message_bytes: 32 * 1024 * 1024,
            max_early_updates: 256,
            max_log_events: 4096,
            max_log_bytes: 8 * 1024 * 1024,
            max_answer_bytes: 4 * 1024 * 1024,
            max_queue: 20,
        }
    }
}
