//! 管理页的「模型和 key」：普通翻译、精翻、OCR 各用哪家、哪个模型、哪把 key。换之前先拿新的试一次，不行就不换。
//! key 只进不出：页面上只给最后 4 位。

use std::time::Duration;

use axum::extract::{Path, State};
use axum::http::{HeaderMap, StatusCode};
use axum::response::{IntoResponse, Response};
use axum::Json;
use chrono::Utc;
use serde::Deserialize;
use serde_json::{json, Value};

use super::{bad, failed, log, source, Login};
use crate::keys::{quiet_thinking, Provider};
use crate::proxy::error;
use crate::secrets::redact;
use crate::store::Route;
use crate::AppState;

/// 档、第一次配时每页的 token 上限（之后沿用原来的，命令行能改）。
const TIERS: [(&str, i64); 3] = [("classic", 65_000), ("agent", 80_000), ("ocr", 0)];
const PROBE_TIMEOUT: Duration = Duration::from_secs(40);

fn provider_of<'a>(state: &'a AppState, route: &Route) -> Option<&'a Provider> {
    state.providers.iter().find(|provider| provider.base_url == route.base_url && provider.protocol == route.protocol)
}

pub async fn list(State(state): State<AppState>) -> Response {
    let run = || -> anyhow::Result<Value> {
        let mut tiers = Vec::new();
        for (tier, _) in TIERS {
            let route = state.store.route(tier)?;
            tiers.push(json!({
                "tier": tier,
                "provider": route.as_ref().and_then(|route| provider_of(&state, route)).map(|provider| provider.id),
                "model": route.as_ref().map(|route| &route.model),
                "key_tail": route.as_ref().and_then(|route| state.keys.tail(&route.key_env)),
                "running": state.store.open_orders_of(tier)?,
            }));
        }
        let providers: Vec<_> = state.providers.iter().map(|provider| json!({
            "id": provider.id, "label": provider.label, "ocr": provider.is_ocr(), "model": provider.model,
            "protocol": provider.protocol, "key_tail": state.keys.tail(provider.key_env),
        })).collect();
        Ok(json!({ "tiers": tiers, "providers": providers }))
    };
    match run() {
        Ok(body) => Json(body).into_response(),
        Err(failure) => failed(failure),
    }
}

/// 里面有密码和 key，不派生 `Debug`。
#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub struct TierInput {
    provider: String,
    model: String,
    /// 空的表示接着用这家现在的 key。
    #[serde(default)]
    key: String,
    password: String,
}

pub async fn change(State(state): State<AppState>, Path(tier): Path<String>, headers: HeaderMap, Json(input): Json<TierInput>) -> Response {
    let Some(&(tier, first_limit)) = TIERS.iter().find(|(name, _)| *name == tier) else {
        return error(StatusCode::NOT_FOUND, "not_found", "没有这一档");
    };
    let Some(admin) = &state.admin else { return StatusCode::NOT_FOUND.into_response() };
    match admin.check(&input.password, &source(&headers), Utc::now()) {
        Login::Right => {}
        // 不回 401：页面见了 401 会当成要重新登录
        Login::Wrong => return bad("管理密码不对"),
        Login::Locked => return error(StatusCode::TOO_MANY_REQUESTS, "locked", "输错太多次，15 分钟后再试"),
    }
    let Some(provider) = state.providers.iter().find(|provider| provider.id == input.provider && provider.is_ocr() == (tier == "ocr")) else {
        return bad("没有这家服务商");
    };
    let model = input.model.trim();
    if model.is_empty() || model.len() > 100 || !model.bytes().all(|byte| byte.is_ascii_graphic()) {
        return bad("模型名不对");
    }
    let new_key = input.key.trim();
    if !new_key.is_empty() && !((16..=400).contains(&new_key.len()) && new_key.bytes().all(|byte| byte.is_ascii_graphic())) {
        return bad("这不像一把 key，看看是不是没复制全");
    }
    let key = match state.keys.get(provider.key_env) {
        _ if !new_key.is_empty() => new_key.to_owned(),
        Some(key) => key,
        None => return bad("这家还没有 key，要填一把"),
    };
    let routes = match state.store.routes() {
        Ok(routes) => routes,
        Err(failure) => return failed(failure),
    };
    let mut probes = vec![(provider, model.to_owned())];
    if !new_key.is_empty() {
        // 同一把 key 别的档也在用：那边的模型也得能用
        for route in routes.iter().filter(|route| route.tier != tier && route.key_env == provider.key_env) {
            probes.extend(provider_of(&state, route).map(|other| (other, route.model.clone())));
        }
    }
    for (provider, model) in &probes {
        if let Err(reason) = probe(&state, provider, model, &key).await {
            return bad(&format!("没有换。拿 {} 的 {model} 试了一次，不行：{reason}", provider.label));
        }
    }
    let old = routes.into_iter().find(|route| route.tier == tier);
    let route = Route {
        tier: tier.to_owned(),
        protocol: provider.protocol.to_owned(),
        base_url: provider.base_url.clone(),
        model: model.to_owned(),
        key_env: provider.key_env.to_owned(),
        per_page_tokens: old.map_or(first_limit, |old| old.per_page_tokens),
    };
    if !new_key.is_empty() {
        if let Err(failure) = state.keys.set(provider.key_env, new_key) {
            return failed(failure);
        }
    }
    if let Err(failure) = state.store.set_route(&route) {
        return failed(failure);
    }
    let detail = format!("{tier} {} {model}{}", provider.id, if new_key.is_empty() { "" } else { " new-key" });
    _ = log(&state, "tier", "", &detail, &headers);
    Json(json!({ "ok": true })).into_response()
}

/// 真发一个最小的请求。翻译的让它回一个字；OCR 交空文件：key 不对回 401，key 对了回「格式不支持」，不花钱。
async fn probe(state: &AppState, provider: &Provider, model: &str, key: &str) -> Result<(), String> {
    let base = &provider.base_url;
    let mut chat = serde_json::Map::new();
    chat.insert("model".into(), model.into());
    chat.insert("messages".into(), json!([{ "role": "user", "content": "只回复 1" }]));
    match provider.protocol {
        "anthropic" => _ = chat.insert("max_tokens".into(), 1.into()),
        // 和转发时一样，模型不认这些字段也在这里就试出来
        _ => quiet_thinking(base, &mut chat),
    }
    let request = match provider.protocol {
        "anthropic" => state.client.post(format!("{base}/messages")).header("x-api-key", key).header("anthropic-version", "2023-06-01")
            .json(&chat),
        "openai" => state.client.post(format!("{base}/chat/completions")).bearer_auth(key).json(&chat),
        _ => state.client.post(base).bearer_auth(key).json(&json!({ "model": model, "file": "" })),
    };
    let response = request.timeout(PROBE_TIMEOUT).send().await.map_err(|_| "连不上这家服务商".to_owned())?;
    let status = response.status();
    let body = response.text().await.unwrap_or_default();
    let reply: Value = serde_json::from_str(&body).unwrap_or(Value::Null);
    // 智谱 1214：参数不对。能走到这一步说明 key 认了
    if status.is_success() || (provider.is_ocr() && status == 400 && reply["error"]["code"] == "1214") {
        return Ok(());
    }
    let known = [key.to_owned()];
    let message: String = redact(reply["error"]["message"].as_str().unwrap_or(""), &known).chars().take(200).collect();
    Err(match status.as_u16() {
        401 | 403 => format!("对方不认这把 key（{status}）{message}"),
        code => format!("对方回了 {code} {message}"),
    })
}
