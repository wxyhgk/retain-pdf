//! 会话要存的东西。对话、消息、上下文归书库领域，服务商在它下面、不能反过来依赖，所以这里只写要什么，
//! 由上层接上（书库包的 `ask_live.rs`）。都是同步的，会话在阻塞线程里调。

use retainpdf_api_base::error::AppError;
use retainpdf_data::db::{
    AskAgentProcessRecord, AskAgentSessionRecord, AskAnswerSave, AskConversationMessageRecord, AskHeard, NewAskConversationMessage,
};
use serde_json::{Map, Value};

/// 开始一轮的结果（对话不在、不是开着的这些都是错误）。
#[derive(Debug)]
pub enum BegunTurn {
    /// 问和一条 `streaming` 的空回答都在库里了；`heard` 是那一刻对话里有哪些话。
    New { user: AskConversationMessageRecord, answer: AskConversationMessageRecord, heard: AskHeard },
    /// 这个 `client_message_id` 问过了。
    Asked { user: AskConversationMessageRecord, answer: Option<AskConversationMessageRecord> },
}

pub trait LiveStore: Send + Sync + 'static {
    /// 没有这个对话是 404。
    fn check_conversation(&self, conversation_id: &str) -> Result<(), AppError>;

    fn begin_turn(&self, conversation_id: &str, agent_id: &str, question: &NewAskConversationMessage) -> Result<BegunTurn, AppError>;

    /// 问过没有：问，和它的回答。
    #[allow(clippy::type_complexity)]
    fn asked(
        &self,
        conversation_id: &str,
        client_message_id: &str,
    ) -> Result<Option<(AskConversationMessageRecord, Option<AskConversationMessageRecord>)>, AppError>;

    /// 返回存进去没有（对话删了、那条已经定过状态是 false）。
    fn save_answer(&self, message_id: &str, save: &AskAnswerSave) -> Result<bool, AppError>;

    /// 还标着 `streaming` 的回答。
    fn streaming_answers(&self) -> Result<Vec<AskConversationMessageRecord>, AppError>;

    /// 新开 agent 会话时要交给它的前文（记忆、摘要、最近几轮），不含正在答的这一轮；没有是空串。
    fn context_text(&self, conversation_id: &str, document_id: Option<&str>) -> Result<String, AppError>;

    /// 前文太长、该压缩了（压缩要用户设置里的模型，由前端去调）。
    fn compaction_due(&self, conversation_id: &str) -> Result<bool, AppError>;

    fn agent_session(&self, conversation_id: &str, agent_id: &str, options_key: &str) -> Result<AskAgentSessionRecord, AppError>;

    /// agent 那边的会话能不能接着用：它听到的正好是 `before`（[`AskHeard::before`]）。
    fn agent_session_is_current(&self, conversation_id: &str, agent_id: &str, before: &str) -> Result<bool, AppError>;

    fn remember_agent_session(&self, conversation_id: &str, agent_id: &str, session_id: Option<&str>, heard: &str) -> Result<(), AppError>;

    fn remember_config(
        &self,
        conversation_id: &str,
        agent_id: &str,
        config: &Map<String, Value>,
        options: Option<&Value>,
        options_key: &str,
    ) -> Result<(), AppError>;

    fn record_process(&self, record: &AskAgentProcessRecord) -> Result<(), AppError>;
    fn forget_process(&self, run_id: &str) -> Result<(), AppError>;
    fn recorded_processes(&self) -> Result<Vec<AskAgentProcessRecord>, AppError>;
}
