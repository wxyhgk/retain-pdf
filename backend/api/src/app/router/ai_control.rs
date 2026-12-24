//! AI 控制树（2026-11-29）：三类 agent（自带的两个、本机 agent 经 `retainpdf mcp`）用同一套工具。阅读页提问时带桥给的控制会话令牌
//! （请求头 `X-RetainPDF-Control-Session`，书由会话定）；不带（终端里的 agent 拿 AI 专用密钥直接调，2026-12-03）就不绑书，
//! 书的节点按参数里的 `document_id` 找。逻辑在书库领域的 `ai_control`；方案 docs/ops/planning/reader-ask/20261129-AI控制树.md。

use crate::app::AppState;
use crate::routes::ai_control;

crate::endpoints! {
    state: AppState;
    owner: library;
    /// 给 agent 注册的工具：四个控制工具（list / read / write / invoke）和快捷方式（read_pages、search_book……）；`?session=none` 是终端那套
    GET "/api/v1/ai/control/tools" => ai_control::tools_route, closed by(agent);
    /// 列控制树里一个目录下的节点（这次会话看得到的；书库节点 /library 两种都有）
    POST "/api/v1/ai/control/list" => ai_control::list_route, closed by(agent);
    /// 读一个状态节点
    POST "/api/v1/ai/control/read" => ai_control::read_route, closed by(agent);
    /// 改一个状态节点（现在没有 AI 能改的，回 not_writable）
    POST "/api/v1/ai/control/write" => ai_control::write_route, closed by(agent);
    /// 调一个动作（读书、书库、记忆、改译文；改译文在阅读页提问时默认经桥问用户）
    POST "/api/v1/ai/control/invoke" => ai_control::invoke_route, closed by(agent);
}
