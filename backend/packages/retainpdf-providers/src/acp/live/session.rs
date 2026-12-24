//! 会话的把手：接口拿着它发命令、看状态、订阅。做事的是 [`super::actor`]。

use std::sync::Arc;

use retainpdf_api_base::error::AppError;
use retainpdf_data::db::NewAskConversationMessage;
use serde::{Deserialize, Serialize};
use serde_json::Value;
use tokio::sync::{mpsc, oneshot};

use super::feed::{Feed, Subscription};
use super::hub::SessionSpec;
use super::view::{ConfigOption, RequestResolution, SessionSnapshot};

/// 提问带的一块内容。
#[derive(Clone, Debug, PartialEq, Eq, Deserialize)]
#[serde(tag = "type", rename_all = "snake_case", deny_unknown_fields)]
pub enum PromptBlock {
    Text { text: String },
    /// 图片：`data` 是 base64。
    Image { mime_type: String, data: String },
}

/// 一次提问（上层校验过）。
#[derive(Clone, Debug)]
pub struct PromptInput {
    pub client_message_id: String,
    /// 要落库的那条问（正文、出处）。
    pub message: NewAskConversationMessage,
    /// 发给 agent 的内容。
    pub blocks: Vec<PromptBlock>,
    /// 给不认结构化出处的 agent 看的那段出处；认的就不发。
    pub preamble: Option<String>,
    /// 原样交给 agent 的 `_meta`（结构化出处）。
    pub meta: Option<Value>,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum PromptState {
    Running,
    Queued,
    /// 早就问过、答完了（重发的）。
    Finished,
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize)]
pub struct PromptAccepted {
    /// 排队、撤回用的编号；早就答完的没有。
    pub prompt_id: Option<String>,
    pub state: PromptState,
    /// 这个 `client_message_id` 以前就交过，这次没有再问。
    pub duplicate: bool,
    /// 库里的问、答；还在排队的没有。
    pub user_message_id: Option<String>,
    pub answer_message_id: Option<String>,
}

/// 回答一个请求。
#[derive(Clone, Debug, Default)]
pub struct AnswerInput {
    pub option_id: Option<String>,
    pub action: Option<String>,
    pub content: Option<Value>,
    /// 哪个窗口答的（窗口自己起的名字）。
    pub client_id: Option<String>,
}

pub type Reply<T> = oneshot::Sender<Result<T, AppError>>;

pub enum Command {
    Prompt { prompt: Box<PromptInput>, reply: Reply<PromptAccepted> },
    Withdraw { prompt_id: String, reply: Reply<()> },
    Cancel { reply: Reply<bool> },
    Answer { request_id: String, answer: AnswerInput, reply: Reply<RequestResolution> },
    SetConfig { id: String, value: Value, reply: Reply<Vec<ConfigOption>> },
    Resume { fresh: bool, reply: Reply<()> },
    Switch { spec: Box<SessionSpec>, reply: Reply<()> },
    Close { reason: &'static str, reply: oneshot::Sender<()> },
}

/// 会话的把手：发命令、看状态、订阅。
#[derive(Clone)]
pub struct SessionHandle {
    pub session_id: String,
    pub conversation_id: String,
    pub(super) feed: Arc<Feed>,
    pub(super) commands: mpsc::Sender<Command>,
}

pub fn session_gone() -> AppError {
    AppError::not_found("ask session is closed; open it again with POST /ai/ask-sessions")
}

impl SessionHandle {
    pub fn snapshot(&self) -> SessionSnapshot {
        self.feed.snapshot()
    }

    pub fn subscribe(&self, after: u64) -> Subscription {
        self.feed.subscribe(after)
    }

    async fn ask<T>(&self, command: impl FnOnce(Reply<T>) -> Command) -> Result<T, AppError> {
        let (reply, answer) = oneshot::channel();
        self.commands.send(command(reply)).await.map_err(|_| session_gone())?;
        answer.await.map_err(|_| session_gone())?
    }

    pub async fn prompt(&self, prompt: PromptInput) -> Result<PromptAccepted, AppError> {
        self.ask(|reply| Command::Prompt { prompt: Box::new(prompt), reply }).await
    }

    pub async fn withdraw(&self, prompt_id: &str) -> Result<(), AppError> {
        self.ask(|reply| Command::Withdraw { prompt_id: prompt_id.to_string(), reply }).await
    }

    /// 停掉当前这轮；没在答是 false。
    pub async fn cancel(&self) -> Result<bool, AppError> {
        self.ask(|reply| Command::Cancel { reply }).await
    }

    pub async fn answer(&self, request_id: &str, answer: AnswerInput) -> Result<RequestResolution, AppError> {
        self.ask(|reply| Command::Answer { request_id: request_id.to_string(), answer, reply }).await
    }

    pub async fn set_config(&self, id: &str, value: Value) -> Result<Vec<ConfigOption>, AppError> {
        self.ask(|reply| Command::SetConfig { id: id.to_string(), value, reply }).await
    }

    /// 停住的队列接着发、连着退出以后再试；`fresh`：下一问让 agent 新开会话、带上前文。
    pub async fn resume(&self, fresh: bool) -> Result<(), AppError> {
        self.ask(|reply| Command::Resume { fresh, reply }).await
    }

    pub(super) async fn switch(&self, spec: SessionSpec) -> Result<(), AppError> {
        self.ask(|reply| Command::Switch { spec: Box::new(spec), reply }).await
    }

    /// 关掉：在答的收尾、存好才返回；agent 进程在后头收（[`Lingering`]）。
    pub(super) async fn close(&self, reason: &'static str) {
        let (reply, answer) = oneshot::channel();
        if self.commands.send(Command::Close { reason, reply }).await.is_ok() {
            let _ = answer.await;
        }
    }
}
