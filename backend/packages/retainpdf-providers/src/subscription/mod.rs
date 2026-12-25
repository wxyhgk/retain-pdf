//! 「RetainPDF 订阅」：按页卖翻译的中转服务（`backend/relay`）在桌面版后端这一头。
//!
//! 方案见 docs/ops/planning/translation-subscription/（2026-12-04 用户定：订阅在设置里当一个服务商选）。这里只管账号：
//! 填邀请码激活这台设备、查档位和剩余页额度、在本机解绑。开单、结算在任务那边（第 2 步后半）。
//!
//! - 中转地址来自环境变量 [`RELAY_URL_ENV`]（桌面版发版时设）；没设就是「订阅还没开放」，接口照回、`available: false`。
//! - 设备令牌只存本机 `<数据目录>/secrets/subscription.json`（权限 600，和凭据库同一个目录），不回给前端、不进日志。
//! - 激活带一把本机生成的设备密钥（`secrets/subscription-device-key.json`，见 `device_key.rs`）：回复丢了、本机解绑后再激活，
//!   中转认得出是同一台，换发令牌（2026-12-24）。
//! - 中转报的错只转述错误码和一句话；令牌、中转的响应头不往外带。

mod charges;
mod device_key;
mod orders;
mod relay;
mod store;

#[cfg(test)]
mod tests;

use std::path::Path;

use retainpdf_api_base::error::AppError;
use serde::{Deserialize, Serialize};

pub use orders::{
    abandon_subscription_order, continuation_price, open_subscription_order, record_subscription_order, settle_subscription_orders,
    spawn_subscription_settler, ContinuationPrice, SubscriptionOrder, SubscriptionOrderMode, SubscriptionSettleRule,
};
pub use relay::RelayAccount;
use device_key::load_or_create_device_key;
use relay::{RelayClient, RelayError};
use store::{load_device, remove_device, save_device, StoredDevice};

/// 激活一次只跑一个：两个同时激活时，中转后发的令牌会让先发的作废，本机可能正好存下作废的那个。
static ACTIVATION_LOCK: tokio::sync::Mutex<()> = tokio::sync::Mutex::const_new(());

/// 中转服务的地址（例如 `https://relay.example.com:8443`）。没设就是订阅还没开放。
pub const RELAY_URL_ENV: &str = "RUST_API_SUBSCRIPTION_RELAY_URL";

/// 环境变量里的中转地址；空的、不是 http(s) 的当没设。
pub fn subscription_relay_url_from_env() -> Option<String> {
    normalize_relay_url(&std::env::var(RELAY_URL_ENV).unwrap_or_default())
}

fn normalize_relay_url(value: &str) -> Option<String> {
    let value = value.trim().trim_end_matches('/');
    (value.starts_with("https://") || value.starts_with("http://")).then(|| value.to_string())
}

/// `GET /api/v1/subscription` 等的返回。
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct SubscriptionView {
    /// 这个版本能不能用订阅（设了中转地址）。
    pub available: bool,
    /// 这台设备激活过（本机存着设备令牌）。
    pub activated: bool,
    /// 激活时报给中转的设备名；没激活是空的。
    pub device_name: String,
    pub activated_at: Option<String>,
    /// 中转报的档位和额度；没激活、或这次没查到（看 `error`）是 null。
    pub account: Option<RelayAccount>,
    /// 这次查额度没成：`relay_unreachable`（连不上中转）、`device_revoked`（设备被后台解绑或账号停用，要重新激活）、
    /// `relay_error`（中转回了别的错）。
    pub error: Option<SubscriptionProblem>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct SubscriptionProblem {
    pub code: String,
    pub message: String,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct ActivateSubscriptionInput {
    pub invite_code: String,
    /// 给后台看的设备名（比如「张三的 MacBook」）；不给用本机的主机名。
    #[serde(default)]
    pub device_name: String,
}

/// 现在的订阅状态：激活过就去中转查一次额度（查不到也照回本机的状态，错误放在 `error`）。
pub async fn subscription_status(data_root: &Path, relay_url: Option<&str>) -> Result<SubscriptionView, AppError> {
    let device = load_device(data_root)?;
    let Some(relay_url) = relay_url.and_then(normalize_relay_url) else {
        return Ok(view(None, device.as_ref(), None, None));
    };
    let Some(device) = device else {
        return Ok(view(Some(&relay_url), None, None, None));
    };
    let client = RelayClient::new(&device.relay_url);
    match client.me(&device.device_token).await {
        Ok(account) => Ok(view(Some(&relay_url), Some(&device), Some(account), None)),
        Err(error) => Ok(view(Some(&relay_url), Some(&device), None, Some(problem(&error)))),
    }
}

/// 用邀请码激活这台设备：中转回的设备令牌存本机，再查一次额度。已经激活过的先在本机解绑再激活（换邀请码）。
/// 失败了可以直接再试：每次带的是同一把设备密钥，中转已经绑上这台设备时换发令牌。
pub async fn activate_subscription(
    data_root: &Path,
    relay_url: Option<&str>,
    input: ActivateSubscriptionInput,
) -> Result<SubscriptionView, AppError> {
    let Some(relay_url) = relay_url.and_then(normalize_relay_url) else {
        return Err(AppError::service_unavailable_because(
            "subscription_unavailable",
            "this version of RetainPDF has no subscription service configured",
        ));
    };
    let invite_code = input.invite_code.trim();
    if invite_code.is_empty() || invite_code.len() > 200 || invite_code.chars().any(char::is_control) {
        return Err(AppError::bad_request("invite_code is required"));
    }
    let activating = ACTIVATION_LOCK.lock().await;
    if load_device(data_root)?.is_some() {
        return Err(AppError::conflict_because(
            "subscription_already_activated",
            "this device is already activated; deactivate it first to use another invite code",
        ));
    }
    let device_name = match input.device_name.trim() {
        "" => default_device_name(),
        name => name.chars().filter(|c| !c.is_control()).take(120).collect(),
    };
    // 先存好密钥再发请求：回复丢了，下次才对得上
    let device_key = load_or_create_device_key(data_root)?;
    let client = RelayClient::new(&relay_url);
    let device_token = client.activate(invite_code, &device_name, device_key.expose()).await.map_err(|error| match error {
        RelayError::Api { status: 401, .. } => {
            AppError::bad_request_because("invalid_invite", "the invite code is invalid or has been disabled")
        }
        RelayError::Api { status: 409, .. } => AppError::conflict_because(
            "invite_already_bound",
            "this invite code is already bound to another device; ask for it to be unbound first",
        ),
        other => relay_failure(&other),
    })?;
    let device = StoredDevice::new(&relay_url, &device_token, &device_name);
    save_device(data_root, &device)?;
    drop(activating);
    match client.me(&device.device_token).await {
        Ok(account) => Ok(view(Some(&relay_url), Some(&device), Some(account), None)),
        Err(error) => Ok(view(Some(&relay_url), Some(&device), None, Some(problem(&error)))),
    }
}

/// 在本机解绑：删掉本机存的设备令牌，设备密钥留着（这台电脑还能再激活）。中转那边的绑定不动（要换设备得后台解绑）。
pub fn deactivate_subscription(data_root: &Path, relay_url: Option<&str>) -> Result<SubscriptionView, AppError> {
    remove_device(data_root)?;
    let relay_url = relay_url.and_then(normalize_relay_url);
    Ok(view(relay_url.as_deref(), None, None, None))
}

fn view(
    relay_url: Option<&str>,
    device: Option<&StoredDevice>,
    account: Option<RelayAccount>,
    error: Option<SubscriptionProblem>,
) -> SubscriptionView {
    SubscriptionView {
        available: relay_url.is_some(),
        activated: device.is_some(),
        device_name: device.map(|device| device.device_name.clone()).unwrap_or_default(),
        activated_at: device.map(|device| device.activated_at.clone()),
        account,
        error,
    }
}

fn problem(error: &RelayError) -> SubscriptionProblem {
    let (code, message) = match error {
        RelayError::Unreachable(detail) => {
            tracing::warn!("subscription relay unreachable: {detail}");
            ("relay_unreachable", "cannot reach the RetainPDF subscription service".to_string())
        }
        RelayError::Api { status: 401, .. } => (
            "device_revoked",
            "this device is no longer bound to the subscription; activate it again".to_string(),
        ),
        RelayError::Api { code, message, .. } => ("relay_error", format!("{code}: {message}")),
    };
    SubscriptionProblem { code: code.to_string(), message }
}

fn relay_failure(error: &RelayError) -> AppError {
    match error {
        RelayError::Unreachable(detail) => {
            tracing::warn!("subscription relay unreachable: {detail}");
            AppError::bad_gateway_because("relay_unreachable", "cannot reach the RetainPDF subscription service")
        }
        RelayError::Api { code, message, .. } => {
            AppError::bad_gateway_because("relay_error", format!("subscription service: {code}: {message}"))
        }
    }
}

fn default_device_name() -> String {
    let host = std::env::var("HOSTNAME")
        .ok()
        .or_else(|| {
            std::process::Command::new("hostname")
                .output()
                .ok()
                .map(|out| String::from_utf8_lossy(&out.stdout).trim().to_string())
        })
        .unwrap_or_default();
    let host: String = host.chars().filter(|c| !c.is_control()).take(80).collect();
    if host.is_empty() { "RetainPDF".to_string() } else { host }
}
