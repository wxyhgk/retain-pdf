//! 阅读页提问：列 agent、ACP 桥（WebSocket）。逻辑在 providers 领域的 `acp`（列表、闸门、起进程、两头转）；
//! 这里只接 HTTP：取配置、查来源、升级 WebSocket、把 WebSocket 接到桥的两个通道上。
//! 方案：docs/ops/planning/reader-ask/20261125-后端ACP桥和自带agent.md。
use axum::extract::ws::{CloseFrame, Message, WebSocket, WebSocketUpgrade};
use axum::extract::ws::rejection::WebSocketUpgradeRejection;
use axum::extract::State;
use axum::http::{HeaderMap, StatusCode};
use axum::response::Response;
use axum::Json;
use futures_util::{SinkExt, StreamExt};
use tokio::sync::mpsc;

use crate::error::AppError;
use crate::models::api::ApiResponse;
use crate::routes::common::{build_acp_config, run_job_query, websocket_origin_allowed, ApiPath, ApiQuery};
use crate::services::providers::{
    agents_view, ask_job_id, attach_control_session, is_builtin_agent, prepare_agent, run_bridge_with_asks, AcpConnectQuery,
    AgentProcess, AgentsView, AskBook, BridgeOut, ControlKeep, ControlSession, PermissionAsk, SessionDefaults,
    install_agent as start_agent_install, AgentView, InstallState,
};
use crate::AppState;

/// 一条 ACP 消息最大多少字节（带几张截图的 prompt）。
const MAX_MESSAGE_BYTES: usize = 32 * 1024 * 1024;

/// GET /api/v1/ai/agents —— 能用哪些 agent（自带的、本机装的）。
pub async fn list_agents(State(state): State<AppState>) -> Result<Json<ApiResponse<AgentsView>>, AppError> {
    let config = build_acp_config(&state);
    let view = tokio::task::spawn_blocking(move || agents_view(&config))
        .await
        .map_err(|_| AppError::internal("listing agents failed"))?;
    Ok(Json(ApiResponse::ok(view)))
}

/// POST /api/v1/ai/agents/:agent_id/install —— 把本机 agent 装进后端自己的安装目录（2026-11-26）。后台装，马上返回这个
/// agent 现在的样子：开始装了或正在装回 202（`install_status.state` 是 `installing`），已经装好了回 200。
/// 方案：docs/ops/planning/reader-ask/20261126-本机agent默认安装.md。
pub async fn install_agent(
    State(state): State<AppState>,
    ApiPath(agent_id): ApiPath<String>,
    headers: HeaderMap,
) -> Result<(StatusCode, Json<ApiResponse<AgentView>>), AppError> {
    if !websocket_origin_allowed(&state, &headers) {
        return Err(AppError::forbidden("origin is not allowed"));
    }
    let config = build_acp_config(&state);
    let view = start_agent_install(&config, &agent_id, &headers)?;
    let installing = view.install_status.as_ref().is_some_and(|status| status.state == InstallState::Installing);
    let code = if installing { StatusCode::ACCEPTED } else { StatusCode::OK };
    Ok((code, Json(ApiResponse::ok(view))))
}

/// GET /api/v1/ai/agents/:agent_id/acp —— ACP 桥（WebSocket）：一条文字消息就是一条 JSON-RPC 2.0。
pub async fn acp_socket(
    State(state): State<AppState>,
    ApiPath(agent_id): ApiPath<String>,
    ApiQuery(query): ApiQuery<AcpConnectQuery>,
    headers: HeaderMap,
    upgrade: Result<WebSocketUpgrade, WebSocketUpgradeRejection>,
) -> Result<Response, AppError> {
    // 不是 WebSocket 握手（少了升级用的请求头）：axum 默认回纯文本，这里回统一信封。
    let upgrade = upgrade.map_err(|rejection| AppError::bad_request(rejection.body_text()))?;
    if !websocket_origin_allowed(&state, &headers) {
        return Err(AppError::forbidden("origin is not allowed"));
    }
    let config = build_acp_config(&state);
    // 读哪本书：`?job_id=`（阅读页的任务，合并阅读的虚拟任务也行）。没有这个任务 404；多用户下归属由 enforce_access 按查询串里的
    // job_id 核过了。自带 agent（retainpdf、retainpdf-pi）拿它读书；2026-11-29 起所有 agent 的控制会话都绑它（AI 控制树的 /book）。
    let book = match ask_job_id(&query)? {
        Some(job_id) => {
            let lookup = job_id.clone();
            let document_id = run_job_query(&state, format!("ask-book:{job_id}"), move |jobs| {
                jobs.ask_book_document_id(&lookup)
            })
            .await?;
            Some(AskBook { job_id, document_id })
        }
        None => None,
    };
    let builtin_book = book.as_ref().filter(|_| is_builtin_agent(&agent_id));
    let (mut process, mut defaults) = prepare_agent(&config, &agent_id, &headers, &query, builtin_book)?;
    // AI 控制树的控制会话：这条连接的 agent、书、对话；令牌交给 agent（环境变量、retainpdf mcp），连接断了作废
    let registration = state.control_sessions.register(ControlSession {
        agent_id: agent_id.clone(),
        job_id: book.as_ref().map(|book| book.job_id.clone()),
        document_id: book.as_ref().and_then(|book| book.document_id.clone()),
        conversation_id: Some(query.conversation_id.trim().to_string()).filter(|id| valid_conversation_id(id)),
    });
    let (token, asks, keep) = registration.split();
    attach_control_session(&mut process, &mut defaults, &token);
    tracing::info!(agent = %agent_id, program = %process.program.display(), book = book.is_some(), "acp bridge: connecting");
    Ok(upgrade
        .max_message_size(MAX_MESSAGE_BYTES)
        .max_frame_size(MAX_MESSAGE_BYTES)
        .on_upgrade(move |socket| relay(socket, process, defaults, asks, keep)))
}

/// 对话编号只认字母、数字和 `-_.:`（和别处的编号一样），别的当没给。
fn valid_conversation_id(id: &str) -> bool {
    (1..=200).contains(&id.len()) && id.chars().all(|ch| ch.is_ascii_alphanumeric() || matches!(ch, '-' | '_' | '.' | ':'))
}

async fn relay(
    socket: WebSocket,
    process: AgentProcess,
    defaults: SessionDefaults,
    asks: mpsc::Receiver<PermissionAsk>,
    keep: ControlKeep,
) {
    let _keep = keep;
    let (mut sink, mut stream) = socket.split();
    let (to_bridge, incoming) = mpsc::channel::<String>(64);
    let (outgoing, mut from_bridge) = mpsc::channel::<BridgeOut>(64);
    let bridge = tokio::spawn(run_bridge_with_asks(process, defaults, incoming, outgoing, Some(asks)));
    let reader = async move {
        while let Some(Ok(message)) = stream.next().await {
            match message {
                Message::Text(text) => {
                    if to_bridge.send(text).await.is_err() {
                        break;
                    }
                }
                Message::Close(_) => break,
                _ => {}
            }
        }
        // to_bridge 在这里丢掉：桥看到客户端断开，结束 agent
    };
    let writer = async move {
        while let Some(out) = from_bridge.recv().await {
            match out {
                BridgeOut::Text(text) => {
                    if sink.send(Message::Text(text)).await.is_err() {
                        break;
                    }
                }
                BridgeOut::Close { code, reason } => {
                    let _ = sink.send(Message::Close(Some(CloseFrame { code, reason: reason.into() }))).await;
                    break;
                }
            }
        }
    };
    // 哪头先结束都行：另一头的 future 被丢掉，通道跟着关，桥收尾
    tokio::select! {
        _ = reader => {}
        _ = writer => {}
    }
    let _ = bridge.await;
}
