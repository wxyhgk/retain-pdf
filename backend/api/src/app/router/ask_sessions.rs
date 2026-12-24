//! AI：后端托管的问答会话（2026-12-24）。逻辑在 providers 领域的 `acp/live`，存取和校验在书库的 `ask_live.rs`。
//! 方案 docs/ops/planning/reader-ask/20261224-后端托管的问答会话.md。

use crate::app::AppState;
use crate::routes::ask_sessions;

crate::endpoints! {
    state: AppState;
    owner: providers;
    /// 打开一个对话的问答会话；已经有活的就返回它（幂等），不起 agent
    POST "/api/v1/ai/ask-sessions" => ask_sessions::open_session, closed by(none);
    /// 现在有哪些活的问答会话
    GET "/api/v1/ai/ask-sessions" => ask_sessions::list_sessions, closed by(none);
    /// 会话快照：状态、这一轮已经产出的内容、待答的请求、排队、设置项、事件序号
    GET "/api/v1/ai/ask-sessions/:session_id" => ask_sessions::get_session, closed by(none);
    /// 会话的事件流（SSE）：从 `after` 往后补，再接着推；补不全发 `reset`
    GET "/api/v1/ai/ask-sessions/:session_id/events" => ask_sessions::session_events, closed by(none);
    /// 提问；正在答就排队，同一个 `client_message_id` 不会问两次
    POST "/api/v1/ai/ask-sessions/:session_id/prompts" => ask_sessions::send_prompt, closed by(none) [large_body];
    /// 撤回还在排队的一问
    DELETE "/api/v1/ai/ask-sessions/:session_id/prompts/:prompt_id" => ask_sessions::withdraw_prompt, closed by(none);
    /// 停掉当前这轮
    POST "/api/v1/ai/ask-sessions/:session_id/cancel" => ask_sessions::cancel_turn, closed by(none);
    /// 停住的队列接着发；agent 连着退出以后再试
    POST "/api/v1/ai/ask-sessions/:session_id/resume" => ask_sessions::resume_session, closed by(none);
    /// 回答 agent 的权限请求、反问；先答的算数，后答的 409
    POST "/api/v1/ai/ask-sessions/:session_id/requests/:request_id" => ask_sessions::answer_request, closed by(none);
    /// 改 agent 的设置项（模型、思考档位）
    POST "/api/v1/ai/ask-sessions/:session_id/config" => ask_sessions::set_config, closed by(none);
    /// 关掉会话（对话记录留着）
    DELETE "/api/v1/ai/ask-sessions/:session_id" => ask_sessions::close_session, closed by(none);
}
