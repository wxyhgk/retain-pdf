//! 「RetainPDF 订阅」的账号：激活这台设备、查档位和剩余页额度、在本机解绑。中转地址来自环境变量
//! `RUST_API_SUBSCRIPTION_RELAY_URL`（桌面版发版时设，没设就是 `available: false`）。

use axum::extract::State;
use axum::Json;

use crate::error::AppError;
use crate::models::api::ApiResponse;
use crate::routes::common::{subscription_data_root, ApiJson};
use crate::services::providers::{
    activate_subscription, deactivate_subscription, subscription_relay_url_from_env, subscription_status,
    ActivateSubscriptionInput, SubscriptionView,
};
use crate::AppState;

/// GET /api/v1/subscription —— 激活过就去中转查一次额度；查不到也回 200，原因在 `error`。
pub async fn get_subscription_route(State(state): State<AppState>) -> Result<Json<ApiResponse<SubscriptionView>>, AppError> {
    let relay_url = subscription_relay_url_from_env();
    let view = subscription_status(&subscription_data_root(&state), relay_url.as_deref()).await?;
    Ok(Json(ApiResponse::ok(view)))
}

/// POST /api/v1/subscription/activate —— `{invite_code, device_name?}`。
pub async fn activate_subscription_route(
    State(state): State<AppState>,
    ApiJson(input): ApiJson<ActivateSubscriptionInput>,
) -> Result<Json<ApiResponse<SubscriptionView>>, AppError> {
    let relay_url = subscription_relay_url_from_env();
    let view = activate_subscription(&subscription_data_root(&state), relay_url.as_deref(), input).await?;
    Ok(Json(ApiResponse::ok(view)))
}

/// DELETE /api/v1/subscription —— 删掉本机存的设备令牌；中转那边的绑定不动。
pub async fn delete_subscription_route(State(state): State<AppState>) -> Result<Json<ApiResponse<SubscriptionView>>, AppError> {
    let relay_url = subscription_relay_url_from_env();
    let data_root = subscription_data_root(&state);
    let view = tokio::task::spawn_blocking(move || deactivate_subscription(&data_root, relay_url.as_deref()))
        .await
        .map_err(|_| AppError::internal("subscription task failed"))??;
    Ok(Json(ApiResponse::ok(view)))
}
