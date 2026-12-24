//! 后端托管的问答会话（2026-12-24）：HTTP 加事件流。会话在 providers 领域的 `acp/live`，提问的校验、存取在书库的 `ask_live.rs`；
//! 这里查来源和本机 agent 的闸门、查书、接两头。接口说明 docs/api/16-AI/04-后端托管的问答会话.md。

use std::convert::Infallible;
use std::time::Duration;

use axum::body::Bytes;
use axum::extract::State;
use axum::http::{HeaderMap, HeaderName, HeaderValue, StatusCode};
use axum::response::sse::{Event, KeepAlive, Sse};
use axum::response::IntoResponse;
use axum::Json;
use futures_util::stream;

use crate::error::AppError;
use crate::models::api::{
    AnswerAskRequestInput, ApiResponse, AskEventsQuery, AskPromptInput, AskSessionCancelView, AskSessionClosedView, AskSessionConfigView,
    AskSessionListView, AskSessionSnapshot, OpenAskSessionInput, PromptAccepted, RequestResolution, ResumeAskSessionInput, SetAskConfigInput,
};
use crate::routes::common::{
    build_acp_config, ok_json, parse_json_body, run_job_query, websocket_origin_allowed, ApiJson, ApiPath, ApiQuery,
};
use crate::services::library::checked_ask_prompt;
use crate::services::providers::{
    ask_job_id, check_agent_access, AcpConnectQuery, AskAnswerInput, AskBook, AskFeedItem, AskSessionHandle, AskSessionSpec,
};
use crate::AppState;

type Reply<T> = Result<Json<ApiResponse<T>>, AppError>;

fn check_origin(state: &AppState, headers: &HeaderMap) -> Result<(), AppError> {
    if websocket_origin_allowed(state, headers) {
        Ok(())
    } else {
        Err(AppError::forbidden("origin is not allowed"))
    }
}

/// 这个请求能不能用这个 agent（找命令、读登记表，放阻塞线程）。
async fn check_agent(state: &AppState, headers: &HeaderMap, agent_id: &str) -> Result<(), AppError> {
    let (config, headers, agent_id) = (build_acp_config(state), headers.clone(), agent_id.to_string());
    tokio::task::spawn_blocking(move || check_agent_access(&config, &agent_id, &headers))
        .await
        .map_err(|_| AppError::internal("checking the agent failed"))?
}

/// 会让 agent 做事的请求：来源要对，会话用的是本机 agent 时还要过它的闸门（局域网页面答一个权限请求，等于让本机 agent 动手）。
async fn session_for(state: &AppState, headers: &HeaderMap, session_id: &str) -> Result<AskSessionHandle, AppError> {
    check_origin(state, headers)?;
    let handle = state.ask_sessions.get(session_id)?;
    check_agent(state, headers, &handle.snapshot().agent_id).await?;
    Ok(handle)
}

/// POST /api/v1/ai/ask-sessions
pub async fn open_session(
    State(state): State<AppState>,
    headers: HeaderMap,
    ApiJson(payload): ApiJson<OpenAskSessionInput>,
) -> Reply<AskSessionSnapshot> {
    check_origin(&state, &headers)?;
    let agent_id = payload.agent_id.trim().to_string();
    check_agent(&state, &headers, &agent_id).await?;
    let connection = payload.connection.unwrap_or_default();
    let connection = AcpConnectQuery {
        model: connection.model,
        base_url: connection.base_url,
        api_protocol: connection.api_protocol,
        thinking: connection.thinking,
        credential_ref: connection.credential_ref,
        job_id: payload.job_id.unwrap_or_default(),
        conversation_id: String::new(),
    };
    // 读哪本书：和 WebSocket 桥的握手一样，没有这个任务 404
    let book = match ask_job_id(&connection)? {
        Some(job_id) => {
            let lookup = job_id.clone();
            let document_id =
                run_job_query(&state, format!("ask-book:{job_id}"), move |jobs| jobs.ask_book_document_id(&lookup)).await?;
            Some(AskBook { job_id, document_id })
        }
        None => None,
    };
    let spec = AskSessionSpec { conversation_id: payload.conversation_id.trim().to_string(), agent_id, book, connection };
    Ok(ok_json(state.ask_sessions.open(spec, payload.switch).await?.snapshot()))
}

pub async fn list_sessions(State(state): State<AppState>, headers: HeaderMap) -> Reply<AskSessionListView> {
    check_origin(&state, &headers)?;
    Ok(ok_json(AskSessionListView { sessions: state.ask_sessions.list() }))
}

pub async fn get_session(
    State(state): State<AppState>,
    ApiPath(session_id): ApiPath<String>,
    headers: HeaderMap,
) -> Reply<AskSessionSnapshot> {
    check_origin(&state, &headers)?;
    Ok(ok_json(state.ask_sessions.get(&session_id)?.snapshot()))
}

/// GET /api/v1/ai/ask-sessions/:session_id/events：`event:` 是事件的 `type`，`id:` 是序号。
pub async fn session_events(
    State(state): State<AppState>,
    ApiPath(session_id): ApiPath<String>,
    ApiQuery(query): ApiQuery<AskEventsQuery>,
    headers: HeaderMap,
) -> Result<impl IntoResponse, AppError> {
    check_origin(&state, &headers)?;
    let handle = state.ask_sessions.get(&session_id)?;
    // 浏览器自己重连时带的是最后收到的那个，比地址里写死的新
    let last_event_id = headers.get("last-event-id").and_then(|value| value.to_str().ok()).and_then(|value| value.trim().parse::<u64>().ok());
    let after = query.after.unwrap_or(0).max(last_event_id.unwrap_or(0));
    let events = stream::unfold(handle.subscribe(after), |mut watching| async move {
        let event = match watching.next().await? {
            AskFeedItem::Event(event) => Event::default().id(event.seq.to_string()).event(event.name).data(&*event.json),
            // 没有 id：客户端重取快照以后从快照的 seq 接，不从这里
            AskFeedItem::Reset(reset) => Event::default().event("reset").json_data(&reset).expect("reset is serializable"),
        };
        Some((Ok::<_, Infallible>(event), watching))
    });
    Ok((
        [(HeaderName::from_static("x-accel-buffering"), HeaderValue::from_static("no"))],
        Sse::new(events).keep_alive(KeepAlive::new().interval(Duration::from_secs(15)).text("keep-alive")),
    ))
}

/// 收下了回 202（开始答或排上队）；早就问过的回 200。
pub async fn send_prompt(
    State(state): State<AppState>,
    ApiPath(session_id): ApiPath<String>,
    headers: HeaderMap,
    ApiJson(payload): ApiJson<AskPromptInput>,
) -> Result<(StatusCode, Json<ApiResponse<PromptAccepted>>), AppError> {
    let handle = session_for(&state, &headers, &session_id).await?;
    let prompt = checked_ask_prompt(payload, &handle.snapshot().agent_id)?;
    let accepted = handle.prompt(prompt).await?;
    let status = if accepted.duplicate { StatusCode::OK } else { StatusCode::ACCEPTED };
    Ok((status, ok_json(accepted)))
}

pub async fn withdraw_prompt(
    State(state): State<AppState>,
    ApiPath((session_id, prompt_id)): ApiPath<(String, String)>,
    headers: HeaderMap,
) -> Reply<AskSessionSnapshot> {
    let handle = session_for(&state, &headers, &session_id).await?;
    handle.withdraw(&prompt_id).await?;
    Ok(ok_json(handle.snapshot()))
}

pub async fn cancel_turn(
    State(state): State<AppState>,
    ApiPath(session_id): ApiPath<String>,
    headers: HeaderMap,
) -> Reply<AskSessionCancelView> {
    let handle = session_for(&state, &headers, &session_id).await?;
    Ok(ok_json(AskSessionCancelView { cancelling: handle.cancel().await? }))
}

/// 请求体可以不带。
pub async fn resume_session(
    State(state): State<AppState>,
    ApiPath(session_id): ApiPath<String>,
    headers: HeaderMap,
    body: Bytes,
) -> Reply<AskSessionSnapshot> {
    let payload: ResumeAskSessionInput =
        if body.iter().all(u8::is_ascii_whitespace) { ResumeAskSessionInput::default() } else { parse_json_body(&headers, &body)? };
    let handle = session_for(&state, &headers, &session_id).await?;
    handle.resume(payload.fresh).await?;
    Ok(ok_json(handle.snapshot()))
}

pub async fn answer_request(
    State(state): State<AppState>,
    ApiPath((session_id, request_id)): ApiPath<(String, String)>,
    headers: HeaderMap,
    ApiJson(payload): ApiJson<AnswerAskRequestInput>,
) -> Reply<RequestResolution> {
    let handle = session_for(&state, &headers, &session_id).await?;
    if payload.client_id.as_deref().is_some_and(|id| id.chars().count() > 128) {
        return Err(AppError::bad_request("client_id must be at most 128 characters"));
    }
    let answer = AskAnswerInput { option_id: payload.option_id, action: payload.action, content: payload.content, client_id: payload.client_id };
    Ok(ok_json(handle.answer(&request_id, answer).await?))
}

pub async fn set_config(
    State(state): State<AppState>,
    ApiPath(session_id): ApiPath<String>,
    headers: HeaderMap,
    ApiJson(payload): ApiJson<SetAskConfigInput>,
) -> Reply<AskSessionConfigView> {
    let handle = session_for(&state, &headers, &session_id).await?;
    Ok(ok_json(AskSessionConfigView { config_options: handle.set_config(&payload.config_id, payload.value).await? }))
}

pub async fn close_session(
    State(state): State<AppState>,
    ApiPath(session_id): ApiPath<String>,
    headers: HeaderMap,
) -> Reply<AskSessionClosedView> {
    check_origin(&state, &headers)?;
    state.ask_sessions.close(&session_id).await?;
    Ok(ok_json(AskSessionClosedView { session_id, closed: true }))
}
