//! 调中转服务的客户端接口（`backend/relay` 的 `/v1/...`）。只带设备令牌；中转的报错只留错误码和一句话。

use std::time::Duration;

use serde::{Deserialize, Serialize};
use serde_json::{json, Value};

const TIMEOUT: Duration = Duration::from_secs(20);

/// 中转 `/v1/me` 回的档位和额度。
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct RelayAccount {
    /// `basic` / `standard` / `pro`；本期没开是空的。
    pub plan: String,
    pub period_ends_at: Option<String>,
    pub credits_total: i64,
    pub credits_left: i64,
}

/// 中转开单回的（只取用得到的）。
#[derive(Debug, Clone, Deserialize)]
pub(super) struct RelayOrder {
    pub(super) order_id: String,
    pub(super) order_token: String,
    pub(super) credits_reserved: i64,
    #[serde(default)]
    pub(super) token_budget: i64,
    pub(super) endpoints: RelayEndpoints,
}

#[derive(Debug, Clone, Deserialize)]
pub(super) struct RelayEndpoints {
    pub(super) translation: RelayTranslationEndpoint,
    pub(super) ocr: RelayOcrEndpoint,
}

#[derive(Debug, Clone, Deserialize)]
pub(super) struct RelayTranslationEndpoint {
    pub(super) protocol: String,
    pub(super) base_url: String,
    #[serde(default)]
    pub(super) model: String,
}

#[derive(Debug, Clone, Deserialize)]
pub(super) struct RelayOcrEndpoint {
    pub(super) url: String,
}

#[derive(Debug)]
pub(super) enum RelayError {
    /// 连不上、超时、回的不是 JSON。
    Unreachable(String),
    /// 中转回了错误（`{"error": {"code", "message"}}`）。
    /// `credits_charged` 只有「单已经结掉了」带（老中转不带）：那时扣了多少。
    Api { status: u16, code: String, message: String, credits_charged: Option<i64> },
}

pub(super) struct RelayClient {
    base: String,
    http: reqwest::Client,
}

impl RelayClient {
    pub(super) fn new(base: &str) -> Self {
        let http = reqwest::Client::builder().timeout(TIMEOUT).build().unwrap_or_default();
        Self { base: base.trim_end_matches('/').to_string(), http }
    }

    /// `device_key` 是本机的设备密钥：中转已经绑着这台设备时按它换发令牌。
    pub(super) async fn activate(&self, invite_code: &str, device_name: &str, device_key: &str) -> Result<String, RelayError> {
        let body = self
            .send(self.http.post(self.url("/v1/devices/activate")).json(&json!({
                "invite_code": invite_code,
                "device_name": device_name,
                "device_key": device_key,
            })))
            .await?;
        body.get("device_token")
            .and_then(Value::as_str)
            .filter(|token| !token.is_empty())
            .map(str::to_string)
            .ok_or_else(|| RelayError::Unreachable("activation reply has no device_token".into()))
    }

    pub(super) async fn me(&self, device_token: &str) -> Result<RelayAccount, RelayError> {
        let body = self.send(self.http.get(self.url("/v1/me")).bearer_auth(device_token)).await?;
        serde_json::from_value(body).map_err(|error| RelayError::Unreachable(format!("unexpected /v1/me reply: {error}")))
    }

    /// 开单：`mode` 是 `classic` / `agent` / `ocr`。
    pub(super) async fn open_order(&self, device_token: &str, mode: &str, pages: i64, job_ref: &str) -> Result<RelayOrder, RelayError> {
        let body = self
            .send(self.http.post(self.url("/v1/orders")).bearer_auth(device_token).json(&json!({
                "mode": mode,
                "pages": pages,
                "job_ref": job_ref,
            })))
            .await?;
        serde_json::from_value(body).map_err(|error| RelayError::Unreachable(format!("unexpected /v1/orders reply: {error}")))
    }

    /// 结算（`translated_pages` 是这单按页算的页数）或取消（`None`，中转按用量折算）。回 (扣了, 退了)。
    pub(super) async fn close_order(&self, device_token: &str, order_id: &str, translated_pages: Option<i64>) -> Result<(i64, i64), RelayError> {
        let request = match translated_pages {
            Some(pages) => self
                .http
                .post(self.url(&format!("/v1/orders/{order_id}/settle")))
                .json(&json!({ "translated_pages": pages })),
            None => self.http.post(self.url(&format!("/v1/orders/{order_id}/cancel"))),
        };
        let body = self.send(request.bearer_auth(device_token)).await?;
        let int = |key: &str| body.get(key).and_then(Value::as_i64).unwrap_or(0);
        Ok((int("credits_charged"), int("credits_refunded")))
    }

    fn url(&self, path: &str) -> String {
        format!("{}{path}", self.base)
    }

    async fn send(&self, request: reqwest::RequestBuilder) -> Result<Value, RelayError> {
        let response = request.send().await.map_err(|error| RelayError::Unreachable(error.without_url().to_string()))?;
        let status = response.status().as_u16();
        let body: Value = response.json().await.unwrap_or(Value::Null);
        if (200..300).contains(&status) {
            return Ok(body);
        }
        let text = |key: &str| body.pointer(&format!("/error/{key}")).and_then(Value::as_str).unwrap_or("").chars().take(300).collect::<String>();
        let code = text("code");
        Err(RelayError::Api {
            status,
            code: if code.is_empty() { format!("http_{status}") } else { code },
            message: text("message"),
            credits_charged: body.pointer("/error/credits_charged").and_then(Value::as_i64),
        })
    }
}
