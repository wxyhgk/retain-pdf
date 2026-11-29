//! AI 控制树（2026-11-29）：`/ai/control/{tools,list,read,write,invoke}`。逻辑在书库领域的 `ai_control`（节点、读书、记忆、审计），
//! 控制会话在服务商领域的 `acp::control`（桥按连接登记）；这里只认令牌、接两头，改译文时经桥问用户、再调任务领域改译文。
//! 方案 docs/ops/planning/reader-ask/20261129-AI控制树.md。

use axum::extract::State;
use axum::http::HeaderMap;
use axum::Json;

use crate::error::AppError;
use crate::models::api::{ApiResponse, PatchAskSettingsInput, ReviseTranslationItemRequest, TranslationRevisionSource};
use crate::routes::common::{build_jobs_route_deps, jobs_facade, ok_json, request_base_url, run_library_blocking, ApiJson};
use crate::services::library::{
    control_invoke_view, control_list_view, control_read_view, control_revise_rejected, control_revise_result, control_tools_view,
    control_write_view, patch_ask_settings_view, ControlCaller, ControlInvoke, ControlInvokeInput, ControlPathInput,
    ControlResultView, ControlReviseRequest, ControlToolsView, ControlWriteInput,
};
use crate::services::providers::{ControlSession, PermissionAnswer, CONTROL_SESSION_HEADER};
use crate::AppState;

type Reply<T> = Result<Json<ApiResponse<T>>, AppError>;

/// 请求头里的控制会话令牌 → 这次会话（作废了、没带是 401）。
fn caller(state: &AppState, headers: &HeaderMap) -> Result<(String, ControlCaller), AppError> {
    let token = headers.get(CONTROL_SESSION_HEADER).and_then(|value| value.to_str().ok()).unwrap_or("").trim().to_string();
    let session: ControlSession = state.control_sessions.get(&token).ok_or_else(|| {
        AppError::unauthorized(
            "control session required: send the RETAINPDF_CONTROL_SESSION token the ACP bridge gave the agent in the X-RetainPDF-Control-Session header (it ends with the connection)",
        )
    })?;
    Ok((
        token,
        ControlCaller {
            agent_id: session.agent_id,
            job_id: session.job_id,
            document_id: session.document_id,
            conversation_id: session.conversation_id,
        },
    ))
}

/// GET /api/v1/ai/control/tools —— 给 agent 注册的工具：四个控制工具 + 快捷方式（不要会话：定义和会话无关）。
pub async fn tools_route() -> Reply<ControlToolsView> {
    Ok(ok_json(control_tools_view()))
}

pub async fn list_route(State(state): State<AppState>, headers: HeaderMap, ApiJson(input): ApiJson<ControlPathInput>) -> Reply<ControlResultView> {
    let (_, caller) = caller(&state, &headers)?;
    Ok(ok_json(control_list_view(&caller, &input)))
}

pub async fn read_route(State(state): State<AppState>, headers: HeaderMap, ApiJson(input): ApiJson<ControlPathInput>) -> Reply<ControlResultView> {
    let (_, caller) = caller(&state, &headers)?;
    Ok(ok_json(run_library_blocking(&state, move |library| Ok(control_read_view(library, &caller, &input))).await?))
}

pub async fn write_route(State(state): State<AppState>, headers: HeaderMap, ApiJson(input): ApiJson<ControlWriteInput>) -> Reply<ControlResultView> {
    let (_, caller) = caller(&state, &headers)?;
    Ok(ok_json(control_write_view(&caller, &input)))
}

pub async fn invoke_route(State(state): State<AppState>, headers: HeaderMap, ApiJson(input): ApiJson<ControlInvokeInput>) -> Reply<ControlResultView> {
    let (token, caller) = caller(&state, &headers)?;
    let call = caller.clone();
    let outcome = run_library_blocking(&state, move |library| Ok(control_invoke_view(library, &call, &input))).await?;
    let request = match outcome {
        ControlInvoke::Done(view) => return Ok(ok_json(view)),
        ControlInvoke::Confirm(request) => request,
    };
    if request.ask_user {
        let answer = state
            .control_sessions
            .ask(&token, request.title.clone(), request.item_id.clone(), request.expected_old_text.clone(), request.new_text.clone())
            .await;
        match answer {
            PermissionAnswer::Reject => {
                let call = caller.clone();
                let view = run_library_blocking(&state, move |library| Ok(control_revise_rejected(library, &call, &request))).await?;
                return Ok(ok_json(view));
            }
            PermissionAnswer::AllowAlways => {
                // 「以后都不用问」：提问设置里「改译文前问我」关掉
                run_library_blocking(&state, |library| {
                    patch_ask_settings_view(library, &PatchAskSettingsInput { memory_enabled: None, confirm_agent_edits: Some(false) })
                })
                .await?;
            }
            PermissionAnswer::AllowOnce => {}
        }
    }
    let result = revise(&state, &headers, &request).await;
    Ok(ok_json(run_library_blocking(&state, move |library| Ok(control_revise_result(library, &caller, &request, result))).await?))
}

async fn revise(state: &AppState, headers: &HeaderMap, request: &ControlReviseRequest) -> Result<serde_json::Value, AppError> {
    let deps = build_jobs_route_deps(state);
    let base_url = request_base_url(headers, deps.default_port, &deps.bind_host);
    let revision = jobs_facade(deps)
        .revise_translation_item(
            &base_url,
            &request.job_id,
            &request.item_id,
            ReviseTranslationItemRequest {
                translated_text: request.new_text.clone(),
                source: TranslationRevisionSource::Agent,
                reason: request.reason.clone(),
                expected_generation: None,
                expected_translated_text: Some(request.expected_old_text.clone()),
                rerender: false,
            },
        )
        .await?;
    serde_json::to_value(revision).map_err(|error| AppError::internal(format!("revision view: {error}")))
}
