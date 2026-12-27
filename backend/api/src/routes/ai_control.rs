//! AI 控制树（2026-11-29）：`/ai/control/{tools,list,read,write,invoke}`。逻辑在书库领域的 `ai_control`（节点、读书、记忆、审计），
//! 控制会话在服务商领域的 `acp::control`（桥按连接登记）；这里只认令牌、接两头，改译文时经桥问用户、再调任务领域改译文。
//! 方案 docs/ops/planning/reader-ask/20261129-AI控制树.md。
//!
//! 没带控制会话令牌的（终端里的 agent 拿 AI 专用密钥或本机密钥直接调，2026-12-03）：不绑书，书的节点按参数里的
//! `document_id` 找阅读任务（和 `GET /documents/:id/reading` 同一套）；要确认的动作不经桥问（agent 自己调工具前问用户）。
//! 方案 docs/ops/planning/ai-data-access/20261130-命令行和接口给AI用.md 第 4 步。

use axum::extract::State;
use axum::http::HeaderMap;
use axum::Json;

use crate::auth::Principal;
use crate::error::AppError;
use crate::models::api::{ApiResponse, PatchAskSettingsInput, ReviseTranslationItemRequest, TranslationRevisionSource};
use crate::routes::common::{
    build_jobs_route_deps, build_library_route_deps, jobs_facade, ok_json, request_base_url, run_library_blocking, run_state_blocking, ApiJson,
    ApiQuery,
};
use crate::services::library::{
    control_bind_book, control_cancel_result, control_invoke_view, control_job_view, control_resume_result, control_translate, control_list_view, control_read_view, control_revise_rejected, control_revise_result,
    control_tools_view, control_uses_book, control_write_view, document_reading, patch_ask_settings_view, ControlCaller, ControlInvoke, ControlJobCall,
    ControlInvokeInput, ControlPathInput, ControlResultView, ControlReviseRequest, ControlToolsQuery, ControlToolsView, ControlWriteInput,
};
use crate::services::providers::{ControlSession, PermissionAnswer, CONTROL_SESSION_HEADER};
use crate::AppState;

type Reply<T> = Result<Json<ApiResponse<T>>, AppError>;

/// 请求头里的控制会话令牌 → 这次会话（带了但作废了是 401）。没带：终端里的 agent，不绑书（`unbound`）。
fn caller(state: &AppState, headers: &HeaderMap, principal: &Principal) -> Result<(Option<String>, ControlCaller), AppError> {
    let token = headers.get(CONTROL_SESSION_HEADER).and_then(|value| value.to_str().ok()).unwrap_or("").trim().to_string();
    if token.is_empty() {
        let agent_id = if principal.is_agent() { "agent" } else { "terminal" };
        return Ok((None, ControlCaller { agent_id: agent_id.into(), unbound: true, ..ControlCaller::default() }));
    }
    let session: ControlSession = state.control_sessions.get(&token).ok_or_else(|| {
        AppError::unauthorized(
            "control session expired: the RETAINPDF_CONTROL_SESSION token the ACP bridge gave the agent ends with the connection; leave the X-RetainPDF-Control-Session header out to call without a session",
        )
    })?;
    Ok((
        Some(token),
        ControlCaller {
            agent_id: session.agent_id,
            job_id: session.job_id,
            document_id: session.document_id,
            conversation_id: session.conversation_id,
            unbound: false,
        },
    ))
}

/// 终端里的调用：用书的节点按参数里的 `document_id` 找阅读任务填进 `caller`；找不到这本书回给模型的话。
async fn bind_book(state: &AppState, caller: &mut ControlCaller, id_or_path: &str, document_id: Option<&str>) -> Option<ControlResultView> {
    let document_id = document_id.map(str::trim).filter(|id| !id.is_empty())?;
    if !caller.unbound || !control_uses_book(id_or_path) {
        return None;
    }
    let deps = build_library_route_deps(state);
    let reading = document_reading(&deps.library, document_id, None).await.map(|view| view.job_id);
    control_bind_book(caller, document_id, reading)
}

/// GET /api/v1/ai/control/tools —— 给 agent 注册的工具：四个控制工具 + 快捷方式（不要会话：定义和会话无关）。
/// `?session=none`：终端里的 agent 那套（书的快捷方式带 `document_id`，另有 `list_books`）。
pub async fn tools_route(ApiQuery(query): ApiQuery<ControlToolsQuery>) -> Reply<ControlToolsView> {
    Ok(ok_json(control_tools_view(query.unbound())))
}

pub async fn list_route(
    State(state): State<AppState>,
    principal: Principal,
    headers: HeaderMap,
    ApiJson(input): ApiJson<ControlPathInput>,
) -> Reply<ControlResultView> {
    let (_, caller) = caller(&state, &headers, &principal)?;
    Ok(ok_json(control_list_view(&caller, &input)))
}

pub async fn read_route(
    State(state): State<AppState>,
    principal: Principal,
    headers: HeaderMap,
    ApiJson(input): ApiJson<ControlPathInput>,
) -> Reply<ControlResultView> {
    let (_, mut caller) = caller(&state, &headers, &principal)?;
    let path = input.path.clone().unwrap_or_default();
    if let Some(view) = bind_book(&state, &mut caller, &path, input.document_id.as_deref()).await {
        return Ok(ok_json(view));
    }
    Ok(ok_json(run_library_blocking(&state, move |library| Ok(control_read_view(library, &caller, &input))).await?))
}

pub async fn write_route(
    State(state): State<AppState>,
    principal: Principal,
    headers: HeaderMap,
    ApiJson(input): ApiJson<ControlWriteInput>,
) -> Reply<ControlResultView> {
    let (_, caller) = caller(&state, &headers, &principal)?;
    Ok(ok_json(control_write_view(&caller, &input)))
}

pub async fn invoke_route(
    State(state): State<AppState>,
    principal: Principal,
    headers: HeaderMap,
    ApiJson(input): ApiJson<ControlInvokeInput>,
) -> Reply<ControlResultView> {
    let (token, mut caller) = caller(&state, &headers, &principal)?;
    let document_id = input.args.get("document_id").and_then(serde_json::Value::as_str).map(str::to_string);
    if let Some(view) = bind_book(&state, &mut caller, &input.id, document_id.as_deref()).await {
        return Ok(ok_json(view));
    }
    let call = caller.clone();
    let outcome = run_library_blocking(&state, move |library| Ok(control_invoke_view(library, &call, &input))).await?;
    let request = match outcome {
        ControlInvoke::Done(view) => return Ok(ok_json(view)),
        ControlInvoke::Job(call) => return Ok(ok_json(job_call(&state, &headers, caller, call).await?)),
        ControlInvoke::Confirm(request) => request,
    };
    let mut report = None;
    if let (true, Some(token)) = (request.ask_user, token.as_deref()) {
        let asked = state
            .control_sessions
            .ask(token, request.title.clone(), request.item_id.clone(), request.expected_old_text.clone(), request.new_text.clone())
            .await;
        report = Some(asked.report);
        match asked.answer {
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
    let written = result.is_ok();
    let view = run_library_blocking(&state, move |library| Ok(control_revise_result(library, &caller, &request, result))).await;
    if let Some(report) = report {
        // 提问窗里那张卡片这时才定状态；没写入的原因用给 agent 的那段话
        report.done(match &view {
            _ if written => Ok(()),
            Ok(view) => Err(view.text.trim_start_matches("没有写入：").to_string()),
            Err(error) => Err(error.to_string()),
        });
    }
    Ok(ok_json(view?))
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
                scope: Default::default(),
                rerender: false,
            },
        )
        .await?;
    serde_json::to_value(revision).map_err(|error| AppError::internal(format!("revision view: {error}")))
}

/// 等任务时隔多久看一次。
const WAIT_POLL: std::time::Duration = std::time::Duration::from_secs(2);

/// 任务节点要任务运行时、要等的那几个动作（2026-12-26）。交翻译、接着跑一律按 AI 的页数额度，超了挂着等用户同意。
async fn job_call(state: &AppState, headers: &HeaderMap, caller: ControlCaller, call: ControlJobCall) -> Result<ControlResultView, AppError> {
    let headers = headers.clone();
    match call {
        ControlJobCall::Translate(request) => {
            run_state_blocking(state, "agent translation", move |state| {
                let deps = build_library_route_deps(state);
                let base_url = request_base_url(&headers, deps.default_port, &deps.bind_host);
                let jobs = build_jobs_route_deps(state).jobs.submitted_by_agent(state.agent_limits.quota());
                let settings = state.agent_limits.settings();
                Ok(control_translate(&deps.library, &jobs, &caller, settings.as_ref(), &request, &base_url))
            })
            .await
        }
        ControlJobCall::Resume { job_id } => {
            run_state_blocking(state, "agent job resume", move |state| {
                let deps = build_library_route_deps(state);
                let base_url = request_base_url(&headers, deps.default_port, &deps.bind_host);
                let jobs = build_jobs_route_deps(state).jobs.submitted_by_agent(state.agent_limits.quota());
                let result = jobs.rerun_submission(&base_url, &job_id, &serde_json::Value::Null);
                Ok(control_resume_result(&deps.library, &caller, &job_id, result))
            })
            .await
        }
        ControlJobCall::Cancel { job_id } => {
            let deps = build_jobs_route_deps(state);
            let base_url = request_base_url(&headers, deps.default_port, &deps.bind_host);
            let result = jobs_facade(deps).cancel_submission(&base_url, &job_id).await;
            run_library_blocking(state, move |library| Ok(control_cancel_result(library, &caller, &job_id, result))).await
        }
        ControlJobCall::Wait { job_id, seconds } => {
            let deadline = tokio::time::Instant::now() + std::time::Duration::from_secs(seconds);
            let title = format!("等任务 {job_id}");
            loop {
                let (id, title) = (job_id.clone(), title.clone());
                let (view, settled) = run_library_blocking(state, move |library| Ok(control_job_view(library, &id, &title))).await?;
                let now = tokio::time::Instant::now();
                if settled || now >= deadline {
                    return Ok(view);
                }
                tokio::time::sleep(WAIT_POLL.min(deadline - now)).await;
            }
        }
    }
}
