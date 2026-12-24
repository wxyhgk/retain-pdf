//! 后端托管的问答会话（服务商包的 `acp/live`，2026-12-24）在书库这边的一半：它要存的东西（[`AskLiveStore`] 接上那边的
//! [`LiveStore`]）、它的请求体，和把一次提问校验成要落库的那条问。会话本身、agent、事件都在服务商那边。
//! 接口见 docs/api/16-AI/04-后端托管的问答会话.md。

use retainpdf_api_base::error::AppError;
use retainpdf_data::db::{
    AskAgentProcessRecord, AskAgentSessionRecord, AskAnswerSave, AskConversationMessageRecord, AskTurnBegun, Db, NewAskConversationMessage,
};
use retainpdf_providers::{BegunTurn, LiveStore, PromptBlock, PromptInput};
use serde::Deserialize;
use serde_json::{Map, Value};

use crate::ask_compactions::compaction_due;
use crate::ask_conversations::{ask_context, checked_message, conversation_or_404, MAX_MESSAGES_PER_CONVERSATION};
use crate::ask_views::{AskContextQuery, AskConversationMessageInput, AskSelectionInput};

const MAX_BLOCKS: usize = 20;
/// 发给 agent 的文字（前端附的上下文加问题）合起来最多多少字。
const MAX_PROMPT_CHARS: usize = 400_000;
const MAX_META_BYTES: usize = 256 * 1024;

/// POST /ai/ask-sessions。
#[derive(Debug, Clone, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct OpenAskSessionInput {
    pub conversation_id: String,
    pub agent_id: String,
    /// 阅读页正在读的任务（`merged-…` 也行）：agent 读的就是这本书。
    #[serde(default)]
    pub job_id: Option<String>,
    /// 自带 agent（`retainpdf`、`retainpdf-pi`）用哪条模型；本机 agent 不看。
    #[serde(default)]
    pub connection: Option<AskSessionConnectionInput>,
    /// 已经有活的会话时，换成这里写的 agent、书、模型；不给就原样返回那个活的。
    #[serde(default)]
    pub switch: bool,
}

/// 设置里那条模型连接，和 WebSocket 桥的握手同一套字段；密钥只给凭据库编号。
#[derive(Debug, Clone, Default, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct AskSessionConnectionInput {
    pub model: String,
    #[serde(default)]
    pub base_url: String,
    #[serde(default)]
    pub api_protocol: String,
    #[serde(default)]
    pub thinking: String,
    pub credential_ref: String,
}

/// POST /ai/ask-sessions/:session_id/prompts。
#[derive(Debug, Clone, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct AskPromptInput {
    /// 幂等号（1–128 字）：同一个对话里重发的不会再问。
    pub client_message_id: String,
    /// 用户问的话，存进消息的就是它。
    pub text: String,
    /// 发给 agent 的内容（附的上下文、问题、图片），按顺序；不给就只发 `text`。图片不入库。
    #[serde(default)]
    pub blocks: Vec<PromptBlock>,
    /// 给不认结构化出处的 agent 看的那段出处；认的（带了 `meta`）就不发。
    #[serde(default)]
    pub preamble: Option<String>,
    /// 原样当 ACP `_meta` 交给 agent（`{"retainpdf": {"selection": …}}`）。
    #[serde(default)]
    pub meta: Option<Value>,
    /// 下面四个和追加消息的同名字段一样，跟着问存。
    #[serde(default)]
    pub document_id: Option<String>,
    #[serde(default)]
    pub selection: Option<AskSelectionInput>,
    #[serde(default)]
    pub extra_selections: Vec<AskSelectionInput>,
    #[serde(default)]
    pub edited_from: Option<String>,
}

/// POST /ai/ask-sessions/:session_id/requests/:request_id：要许可的给 `option_id`（或 `action: "cancel"`），
/// 反问的给 `action`（`accept` 时带 `content`）。
#[derive(Debug, Clone, Default, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct AnswerAskRequestInput {
    #[serde(default)]
    pub option_id: Option<String>,
    #[serde(default)]
    pub action: Option<String>,
    #[serde(default)]
    pub content: Option<Value>,
    /// 哪个窗口答的（窗口自己起的名字，最长 128 字）：后答的窗口据此知道是谁答的。
    #[serde(default)]
    pub client_id: Option<String>,
}

/// POST /ai/ask-sessions/:session_id/config。
#[derive(Debug, Clone, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct SetAskConfigInput {
    pub config_id: String,
    /// 字符串，或布尔（那一项是 `boolean` 时）。
    pub value: Value,
}

/// POST /ai/ask-sessions/:session_id/resume（可以不带请求体）。
#[derive(Debug, Clone, Default, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct ResumeAskSessionInput {
    /// 下一问让 agent 新开会话、带上前文，不接它原来的那个。
    #[serde(default)]
    pub fresh: bool,
}

/// 校验一次提问：出处和追加消息一样整理。`agent_id` 是会话现在的 agent。
pub fn checked_ask_prompt(payload: AskPromptInput, agent_id: &str) -> Result<PromptInput, AppError> {
    let client_message_id = payload.client_message_id.trim().to_string();
    if client_message_id.is_empty() {
        return Err(AppError::bad_request("client_message_id is required"));
    }
    let has_image = payload.blocks.iter().any(|block| matches!(block, PromptBlock::Image { .. }));
    if payload.text.trim().is_empty() && !has_image {
        return Err(AppError::bad_request("text is required"));
    }
    if payload.blocks.len() > MAX_BLOCKS {
        return Err(AppError::bad_request(format!("blocks holds at most {MAX_BLOCKS} items")));
    }
    let mut chars = payload.preamble.as_deref().map_or(0, |text| text.chars().count());
    for (index, block) in payload.blocks.iter().enumerate() {
        match block {
            PromptBlock::Text { text } => chars += text.chars().count(),
            PromptBlock::Image { mime_type, data } => {
                if !matches!(mime_type.as_str(), "image/png" | "image/jpeg" | "image/webp" | "image/gif") {
                    return Err(AppError::bad_request(format!("blocks[{index}].mime_type must be image/png, image/jpeg, image/webp or image/gif")));
                }
                if data.is_empty() {
                    return Err(AppError::bad_request(format!("blocks[{index}].data is empty")));
                }
            }
        }
    }
    if chars > MAX_PROMPT_CHARS {
        return Err(AppError::bad_request(format!("blocks and preamble together hold at most {MAX_PROMPT_CHARS} characters")));
    }
    if payload.meta.as_ref().is_some_and(|meta| !meta.is_object() || meta.to_string().len() > MAX_META_BYTES) {
        return Err(AppError::bad_request(format!("meta must be an object of at most {MAX_META_BYTES} bytes as JSON")));
    }
    let message = checked_message(
        &AskConversationMessageInput {
            role: "user".into(),
            text: payload.text.clone(),
            thought: None,
            usage: None,
            agent_id: Some(agent_id.to_string()),
            document_id: payload.document_id,
            selection: payload.selection,
            extra_selections: payload.extra_selections,
            client_message_id: Some(client_message_id.clone()),
            memory_ids: Vec::new(),
            edited_from: payload.edited_from,
            session_id: None,
        },
        0,
    )?;
    let blocks = if payload.blocks.is_empty() { vec![PromptBlock::Text { text: payload.text }] } else { payload.blocks };
    Ok(PromptInput { client_message_id, message, blocks, preamble: payload.preamble, meta: payload.meta })
}

/// 会话那边要存的东西，接到数据库上。
pub struct AskLiveStore {
    db: Db,
}

impl AskLiveStore {
    pub fn new(db: Db) -> Self {
        Self { db }
    }
}

impl LiveStore for AskLiveStore {
    fn check_conversation(&self, conversation_id: &str) -> Result<(), AppError> {
        conversation_or_404(&self.db, conversation_id).map(|_| ())
    }

    fn begin_turn(&self, conversation_id: &str, agent_id: &str, question: &NewAskConversationMessage) -> Result<BegunTurn, AppError> {
        match self.db.begin_ask_turn(conversation_id, agent_id, question, MAX_MESSAGES_PER_CONVERSATION)? {
            AskTurnBegun::Begun { user, answer, heard } => Ok(BegunTurn::New { user, answer, heard }),
            AskTurnBegun::Duplicate { user, answer } => Ok(BegunTurn::Asked { user, answer }),
            AskTurnBegun::NotFound => Err(AppError::not_found(format!("ask conversation not found: {conversation_id}"))),
            AskTurnBegun::NotOpen => Err(AppError::conflict_because(
                "ask_conversation_not_open",
                format!("ask conversation {conversation_id} is closed or archived; reopen it first"),
            )),
            AskTurnBegun::TooMany => Err(AppError::conflict_because_with(
                "ask_conversation_limit",
                format!("ask conversation {conversation_id} already holds {MAX_MESSAGES_PER_CONVERSATION} messages"),
                serde_json::json!({ "limit": MAX_MESSAGES_PER_CONVERSATION }),
            )),
            AskTurnBegun::BadEditedFrom => Err(AppError::bad_request(
                "edited_from must be a superseded question in this conversation (POST …/messages/{message_id}/supersede first)",
            )),
        }
    }

    fn asked(
        &self,
        conversation_id: &str,
        client_message_id: &str,
    ) -> Result<Option<(AskConversationMessageRecord, Option<AskConversationMessageRecord>)>, AppError> {
        Ok(self.db.asked_message(conversation_id, client_message_id)?)
    }

    fn save_answer(&self, message_id: &str, save: &AskAnswerSave) -> Result<bool, AppError> {
        Ok(self.db.save_ask_answer(message_id, save)?)
    }

    fn streaming_answers(&self) -> Result<Vec<AskConversationMessageRecord>, AppError> {
        Ok(self.db.streaming_ask_answers()?)
    }

    fn context_text(&self, conversation_id: &str, document_id: Option<&str>) -> Result<String, AppError> {
        let query = AskContextQuery { document_id: document_id.map(str::to_string), recent_turns: None };
        Ok(ask_context(&self.db, conversation_id, &query)?.text)
    }

    fn compaction_due(&self, conversation_id: &str) -> Result<bool, AppError> {
        compaction_due(&self.db, conversation_id)
    }

    fn agent_session(&self, conversation_id: &str, agent_id: &str, options_key: &str) -> Result<AskAgentSessionRecord, AppError> {
        Ok(self.db.ask_agent_session(conversation_id, agent_id, options_key)?)
    }

    fn agent_session_is_current(&self, conversation_id: &str, agent_id: &str, before: &str) -> Result<bool, AppError> {
        Ok(self.db.ask_agent_session_is_current(conversation_id, agent_id, before)?)
    }

    fn remember_agent_session(&self, conversation_id: &str, agent_id: &str, session_id: Option<&str>, heard: &str) -> Result<(), AppError> {
        Ok(self.db.remember_ask_agent_session(conversation_id, agent_id, session_id, heard)?)
    }

    fn remember_config(
        &self,
        conversation_id: &str,
        agent_id: &str,
        config: &Map<String, Value>,
        options: Option<&Value>,
        options_key: &str,
    ) -> Result<(), AppError> {
        Ok(self.db.remember_ask_agent_config(conversation_id, agent_id, config, options, options_key)?)
    }

    fn record_process(&self, record: &AskAgentProcessRecord) -> Result<(), AppError> {
        Ok(self.db.record_ask_agent_process(record)?)
    }

    fn forget_process(&self, run_id: &str) -> Result<(), AppError> {
        Ok(self.db.forget_ask_agent_process(run_id)?)
    }

    fn recorded_processes(&self) -> Result<Vec<AskAgentProcessRecord>, AppError> {
        Ok(self.db.ask_agent_processes()?)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    fn payload(value: Value) -> AskPromptInput {
        serde_json::from_value(value).unwrap()
    }

    #[test]
    fn a_prompt_is_checked_like_an_appended_message() {
        let prompt = checked_ask_prompt(
            payload(json!({"client_message_id": " c1 ", "text": "问", "selection": {"document_id": "doc-1", "page": 3}, "extra_selections": [{"page": 4}]})),
            "opencode",
        )
        .unwrap();
        assert_eq!((prompt.client_message_id.as_str(), prompt.message.client_message_id.as_deref()), ("c1", Some("c1")));
        assert_eq!((prompt.message.document_id.as_deref(), prompt.message.page, prompt.message.extra_selections.len()), (Some("doc-1"), Some(3), 1));
        assert_eq!((prompt.message.agent_id.as_deref(), prompt.blocks), (Some("opencode"), vec![PromptBlock::Text { text: "问".into() }]));
        for bad in [
            json!({"client_message_id": "", "text": "问"}),
            json!({"client_message_id": "c", "text": " "}),
            json!({"client_message_id": "c", "text": "问", "meta": [1]}),
            json!({"client_message_id": "c", "text": "问", "selection": {"page": 0}}),
            json!({"client_message_id": "c", "text": "问", "blocks": [{"type": "image", "mime_type": "image/svg+xml", "data": "x"}]}),
        ] {
            assert!(checked_ask_prompt(payload(bad.clone()), "a").is_err(), "{bad}");
        }
        // 只贴了图没写字也行
        assert!(checked_ask_prompt(payload(json!({"client_message_id": "c", "text": "", "blocks": [{"type": "image", "mime_type": "image/png", "data": "aGk="}]})), "a").is_ok());
        assert!(serde_json::from_value::<AskPromptInput>(json!({"client_message_id": "c", "text": "问", "prompt": 1})).is_err());
    }

    /// 自带 agent 开会话时自己来取前文：正在答的这一轮不在里面，没答出字的也不带空的一条。
    #[test]
    fn the_context_leaves_out_the_turn_being_answered() {
        let root = std::env::temp_dir().join(format!("retainpdf-ask-live-context-{:016x}", fastrand::u64(..)));
        let db = Db::new(root.join("db.sqlite"), root.join("data"));
        db.init().unwrap();
        let id = db.ensure_main_ask_conversation().unwrap().conversation_id;
        let store = AskLiveStore::new(db.clone());
        let turn = |client: &str, text: &str, status: &str| {
            let question = checked_ask_prompt(payload(json!({"client_message_id": client, "text": client})), "a").unwrap().message;
            let BegunTurn::New { answer, .. } = store.begin_turn(&id, "a", &question).unwrap() else { panic!() };
            let save = AskAnswerSave { text: text.into(), status: status.into(), ..Default::default() };
            store.save_answer(&answer.message_id, &save).unwrap();
        };
        turn("第一问", "第一答", "complete");
        turn("第二问", "", "failed");
        turn("正在问", "答到", "streaming");
        let context = ask_context(&db, &id, &AskContextQuery::default()).unwrap();
        assert_eq!(context.messages.iter().map(|m| m.text.as_str()).collect::<Vec<_>>(), ["第一问", "第一答", "第二问"]);
        assert_eq!(context.omitted_messages, 0);
        let text = store.context_text(&id, None).unwrap();
        assert!(text.contains("第一答") && !text.contains("正在问") && !text.contains("答到"), "{text}");

        // 答的时候别的设备同步进来很多条，排在这一轮后面：前文照旧是这一轮之前的那些，不会被挤空；没带的条数也不算它们
        let later: Vec<_> = (0..40)
            .map(|index| NewAskConversationMessage { role: "user".into(), text: format!("后来的{index}"), ..Default::default() })
            .collect();
        for chunk in later.chunks(10) {
            db.append_ask_conversation_messages(&id, chunk, 1000).unwrap();
        }
        let context = ask_context(&db, &id, &AskContextQuery::default()).unwrap();
        assert_eq!(context.messages.iter().map(|m| m.text.as_str()).collect::<Vec<_>>(), ["第一问", "第一答", "第二问"]);
        assert_eq!(context.omitted_messages, 0);
    }
}
