//! 客户端（桌面版的后端）调的接口：邀请码激活设备、查额度、开单、结算、取消。都要设备令牌（激活除外）。

use axum::extract::{Path, State};
use axum::http::{header, HeaderMap, StatusCode};
use axum::response::{IntoResponse, Response};
use axum::Json;
use chrono::Utc;
use serde::Deserialize;
use serde_json::json;

use crate::billing::Mode;
use crate::proxy::error;
use crate::store::{Activation, CloseOrder, Device, OpenOrder, MAX_ORDER_PAGES};
use crate::AppState;

fn internal(failure: anyhow::Error) -> Response {
    tracing::error!("relay store error: {failure:#}");
    error(StatusCode::INTERNAL_SERVER_ERROR, "relay_error", "relay internal error")
}

fn device(state: &AppState, headers: &HeaderMap) -> Result<Device, Response> {
    let token = headers
        .get(header::AUTHORIZATION)
        .and_then(|value| value.to_str().ok())
        .and_then(|value| value.strip_prefix("Bearer "))
        .map(str::trim)
        .filter(|value| !value.is_empty())
        .ok_or_else(|| error(StatusCode::UNAUTHORIZED, "authentication_error", "missing device token"))?;
    state
        .store
        .authenticate_device(token, Utc::now())
        .map_err(internal)?
        .ok_or_else(|| error(StatusCode::UNAUTHORIZED, "authentication_error", "invalid or revoked device token"))
}

/// 里面有邀请码和设备密钥，不派生 `Debug`，免得顺手打进日志。
#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub struct ActivateInput {
    pub invite_code: String,
    #[serde(default)]
    pub device_name: String,
    /// 客户端本机生成、本机保存的随机设备密钥（2026-12-24）：同一把再激活换发令牌。旧客户端不带。
    #[serde(default)]
    pub device_key: Option<String>,
}

/// 43 个字符是 256 位随机数最短的写法（base64url）。
fn valid_device_key(key: &str) -> bool {
    (43..=200).contains(&key.len()) && key.bytes().all(|byte| byte.is_ascii_alphanumeric() || byte == b'_' || byte == b'-')
}

pub async fn activate(State(state): State<AppState>, Json(input): Json<ActivateInput>) -> Response {
    let device_key = input.device_key.as_deref();
    if device_key.is_some_and(|key| !valid_device_key(key)) {
        return error(StatusCode::BAD_REQUEST, "invalid_request_error", "device_key must be 43-200 letters, digits, '_' or '-'");
    }
    match state.store.activate(input.invite_code.trim(), &input.device_name, device_key, Utc::now()) {
        Ok(Activation::Activated { device_token }) => Json(json!({ "device_token": device_token })).into_response(),
        Ok(Activation::InvalidInvite) => error(StatusCode::UNAUTHORIZED, "invalid_invite", "invite code is invalid or disabled"),
        Ok(Activation::AlreadyBound) => {
            error(StatusCode::CONFLICT, "invite_already_bound", "this invite code is already bound to another device")
        }
        Err(failure) => internal(failure),
    }
}

pub async fn me(State(state): State<AppState>, headers: HeaderMap) -> Response {
    let device = match device(&state, &headers) {
        Ok(device) => device,
        Err(response) => return response,
    };
    match state.store.me(&device.account_id, Utc::now()) {
        Ok(me) => Json(me).into_response(),
        Err(failure) => internal(failure),
    }
}

#[derive(Debug, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct OpenOrderInput {
    pub mode: String,
    pub pages: i64,
    #[serde(default)]
    pub job_ref: String,
}

pub async fn open_order(State(state): State<AppState>, headers: HeaderMap, Json(input): Json<OpenOrderInput>) -> Response {
    let device = match device(&state, &headers) {
        Ok(device) => device,
        Err(response) => return response,
    };
    let Some(mode) = Mode::parse(input.mode.trim()) else {
        return error(StatusCode::BAD_REQUEST, "invalid_request_error", "mode must be classic, agent or ocr");
    };
    if !(1..=MAX_ORDER_PAGES).contains(&input.pages) {
        return error(StatusCode::BAD_REQUEST, "invalid_request_error", &format!("pages must be 1-{MAX_ORDER_PAGES}"));
    }
    let job_ref: String = input.job_ref.chars().filter(|c| !c.is_control()).take(120).collect();
    // 先用首选；它的 key 坏了就用备用里第一个好的；都坏了还是首选
    let routes = match state.store.tier_routes(mode.as_str()) {
        Ok(routes) => routes,
        Err(failure) => return internal(failure),
    };
    let Some(route) = routes.iter().find(|route| state.keys.is_usable(&route.key_env)).or(routes.first()) else {
        return error(StatusCode::SERVICE_UNAVAILABLE, "relay_not_configured", "this tier is not configured");
    };
    match state.store.open_order(&device, mode, input.pages, &job_ref, route, Utc::now()) {
        Ok(OpenOrder::Opened(opened)) => {
            let base = state.public_url.trim_end_matches('/');
            let translation = match opened.protocol.as_str() {
                "anthropic" => format!("{base}/relay/anthropic/v1"),
                _ => format!("{base}/relay/openai/v1"),
            };
            let mut body = serde_json::to_value(&opened).unwrap_or_default();
            body["endpoints"] = json!({
                "translation": { "protocol": opened.protocol, "base_url": translation, "model": opened.model },
                "ocr": { "url": format!("{base}/relay/glm/api/paas/v4/layout_parsing") },
            });
            Json(body).into_response()
        }
        Ok(OpenOrder::Insufficient { needed, left }) => error(
            StatusCode::PAYMENT_REQUIRED,
            "insufficient_credits",
            &format!("this order needs {needed} page credits, {left} left in this period"),
        ),
        Ok(OpenOrder::NoPeriod) => error(StatusCode::PAYMENT_REQUIRED, "no_subscription", "no active subscription period"),
        Ok(OpenOrder::TooManyOpen) => error(StatusCode::TOO_MANY_REQUESTS, "too_many_open_orders", "too many unfinished orders"),
        Err(failure) => internal(failure),
    }
}

#[derive(Debug, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct SettleInput {
    pub translated_pages: i64,
}

fn closed(result: anyhow::Result<CloseOrder>) -> Response {
    match result {
        Ok(CloseOrder::Closed(settled)) => Json(json!({
            "credits_charged": settled.charged,
            "credits_refunded": settled.refunded,
            "billed_pages": settled.billed_pages,
        }))
        .into_response(),
        Ok(CloseOrder::NotFound) => error(StatusCode::NOT_FOUND, "not_found", "order not found"),
        // 带上那时扣了多少：客户端续跑时要减掉
        Ok(CloseOrder::NotOpen { charged }) => {
            let body = json!({ "type": "order_closed", "code": "order_closed", "message": "order is already closed", "credits_charged": charged });
            (StatusCode::CONFLICT, Json(json!({ "error": body }))).into_response()
        }
        Err(failure) => internal(failure),
    }
}

pub async fn settle_order(
    State(state): State<AppState>,
    headers: HeaderMap,
    Path(order_id): Path<String>,
    Json(input): Json<SettleInput>,
) -> Response {
    let device = match device(&state, &headers) {
        Ok(device) => device,
        Err(response) => return response,
    };
    closed(state.store.settle_order(&device.account_id, &order_id, input.translated_pages, Utc::now()))
}

pub async fn cancel_order(State(state): State<AppState>, headers: HeaderMap, Path(order_id): Path<String>) -> Response {
    let device = match device(&state, &headers) {
        Ok(device) => device,
        Err(response) => return response,
    };
    closed(state.store.cancel_order(&device.account_id, &order_id, Utc::now()))
}
