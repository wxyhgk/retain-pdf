//! 管理页的「模型和 key」：各家的 key，和普通翻译、精翻、OCR 各用哪几家（首选、备用）。
//! 换之前先拿新的试一次，不行就不换。key 只进不出：页面上只给最后 4 位。

use std::time::Duration;

use axum::extract::{Path, State};
use axum::http::{HeaderMap, StatusCode};
use axum::response::{IntoResponse, Response};
use axum::Json;
use chrono::Utc;
use serde::Deserialize;
use serde_json::{json, Value};

use super::{bad, failed, log, source, Login};
use crate::identity::{Credential, Federation, AUDIENCE, SUBJECT};
use crate::keys::{key_problem, quiet_thinking, Provider, KEYLESS};
use crate::proxy::{error, sign_anthropic, NO_TOKEN};
use crate::secrets::redact;
use crate::store::Route;
use crate::AppState;

/// 档、第一次配时每页的 token 上限（之后沿用原来的，命令行能改）。
const TIERS: [(&str, i64); 3] = [("classic", 65_000), ("agent", 80_000), ("ocr", 0)];
/// 一档最多排几家（首选算一家）。
const MAX_ROUTES: usize = 5;
const PROBE_TIMEOUT: Duration = Duration::from_secs(40);

fn provider_of<'a>(state: &'a AppState, route: &Route) -> Option<&'a Provider> {
    state.providers.iter().find(|provider| provider.base_url == route.base_url && provider.protocol == route.protocol)
}

pub async fn list(State(state): State<AppState>) -> Response {
    let run = || -> anyhow::Result<Value> {
        let mut tiers = Vec::new();
        let mut used = Vec::new();
        for (tier, _) in TIERS {
            let routes = state.store.tier_routes(tier)?;
            let rows: Vec<_> = routes.iter().map(|route| json!({
                "provider": provider_of(&state, route).map(|provider| provider.id), "model": route.model,
                "usable": state.keys.is_usable(&route.key_env), "resting": state.rests.is_resting(route),
            })).collect();
            tiers.push(json!({ "tier": tier, "routes": rows }));
            used.extend(routes.into_iter().map(|route| route.key_env));
        }
        let providers: Vec<_> = state.providers.iter().map(|provider| json!({
            "id": provider.id, "label": provider.label, "ocr": provider.is_ocr(), "model": provider.model,
            "key": provider.key_env, "key_tail": state.keys.tail(provider.key_env), "keyless": state.keys.federation(provider.key_env).is_some(), "broken": state.keys.broken(provider.key_env),
            "used": used.iter().any(|key| key == provider.key_env),
        })).collect();
        // 登记免 key 连接要照抄的内容：公钥、编号都不是密钥
        let keyless = state.identity.as_ref().map(|identity| json!({
            "key": KEYLESS, "issuer": identity.issuer(), "subject": SUBJECT, "audience": AUDIENCE, "public_keys": identity.public_keys(),
            "federation": state.keys.federation(KEYLESS),
        }));
        Ok(json!({ "tiers": tiers, "providers": providers, "keyless": keyless }))
    };
    match run() {
        Ok(body) => Json(body).into_response(),
        Err(failure) => failed(failure),
    }
}

fn check_password(state: &AppState, password: &str, headers: &HeaderMap) -> Result<(), Response> {
    let Some(admin) = &state.admin else { return Err(StatusCode::NOT_FOUND.into_response()) };
    match admin.check(password, &source(headers), Utc::now()) {
        Login::Right => Ok(()),
        // 不回 401：页面见了 401 会当成要重新登录
        Login::Wrong => Err(bad("管理密码不对")),
        Login::Locked => Err(error(StatusCode::TOO_MANY_REQUESTS, "locked", "输错太多次，15 分钟后再试")),
    }
}

/// 这家现在用的凭证；没有、换不来都回给人看的话。
async fn current(state: &AppState, provider: &Provider) -> Result<Credential, Response> {
    match state.credential(provider.key_env).await {
        Ok(Some(key)) => Ok(key),
        Ok(None) => Err(bad("这家还没有 key，要先填一把")),
        Err(failure) => {
            state.keys.mark(provider.key_env, Some(NO_TOKEN));
            Err(bad(&format!("{failure:#}")))
        }
    }
}

/// 里面有密码，不派生 `Debug`。
#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub struct KeylessInput {
    /// 空的表示停用，改回用 key。
    federation: Option<Federation>,
    password: String,
}

/// 开或停 Anthropic 的免 key 连接。开之前先真换一次凭证、真试一次模型。
pub async fn set_keyless(State(state): State<AppState>, headers: HeaderMap, Json(input): Json<KeylessInput>) -> Response {
    if let Err(response) = check_password(&state, &input.password, &headers) {
        return response;
    }
    let Some(identity) = &state.identity else { return bad("这台服务器没有身份，用不了免 key 连接") };
    let action = if let Some(federation) = &input.federation {
        if let Some(problem) = federation.problem() {
            return bad(problem);
        }
        let uses = match uses_of(&state, KEYLESS) {
            Ok(uses) => uses,
            Err(failure) => return failed(failure),
        };
        let key = match identity.token(federation).await {
            Ok(value) => Credential { value, is_short_lived: true },
            Err(failure) => return bad(&format!("没有开。{failure:#}")),
        };
        if let Err((_, reason)) = probe_all(&state, &uses, &key).await {
            return bad(&format!("没有开。凭证换到了，但{reason}"));
        }
        "on"
    } else {
        "off"
    };
    if let Err(failure) = state.keys.set_federation(input.federation) {
        return failed(failure);
    }
    _ = log(&state, "keyless", "", action, &headers);
    Json(json!({ "ok": true })).into_response()
}

fn check_key(key: &str) -> Result<(), Response> {
    let looks_right = (16..=400).contains(&key.len()) && key.bytes().all(|byte| byte.is_ascii_graphic());
    looks_right.then_some(()).ok_or_else(|| bad("这不像一把 key，看看是不是没复制全"))
}

/// 用着这把 key 的各档的（服务商, 模型）；还没用上就拿这家默认的模型试。
fn uses_of<'a>(state: &'a AppState, key_env: &str) -> anyhow::Result<Vec<(&'a Provider, String)>> {
    let mut uses = Vec::new();
    for (tier, _) in TIERS {
        for route in state.store.tier_routes(tier)?.iter().filter(|route| route.key_env == key_env) {
            if let Some(one) = provider_of(state, route).map(|provider| (provider, route.model.clone())).filter(|one| !uses.contains(one)) {
                uses.push(one);
            }
        }
    }
    if uses.is_empty() {
        uses.extend(state.providers.iter().find(|provider| provider.key_env == key_env).map(|provider| (provider, provider.model.to_owned())));
    }
    Ok(uses)
}

async fn probe_all(state: &AppState, uses: &[(&Provider, String)], key: &Credential) -> Result<(), (Option<&'static str>, String)> {
    for (provider, model) in uses {
        if let Err((problem, reason)) = probe(state, provider, model, key).await {
            return Err((problem, format!("拿 {} 的 {model} 试了一次，不行：{reason}", provider.label)));
        }
    }
    Ok(())
}

/// 里面有密码和 key，不派生 `Debug`。
#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub struct KeyInput {
    /// 空的表示只试一下现在这把。
    #[serde(default)]
    key: String,
    password: String,
}

/// 换一家的 key，或者试一下现在这把。
pub async fn set_key(State(state): State<AppState>, Path(id): Path<String>, headers: HeaderMap, Json(input): Json<KeyInput>) -> Response {
    let Some(provider) = state.providers.iter().find(|provider| provider.id == id) else {
        return error(StatusCode::NOT_FOUND, "not_found", "没有这家服务商");
    };
    if let Err(response) = check_password(&state, &input.password, &headers) {
        return response;
    }
    let uses = match uses_of(&state, provider.key_env) {
        Ok(uses) => uses,
        Err(failure) => return failed(failure),
    };
    let new_key = input.key.trim();
    if new_key.is_empty() {
        let key = match current(&state, provider).await {
            Ok(key) => key,
            Err(response) => return response,
        };
        return match probe_all(&state, &uses, &key).await {
            Ok(()) => {
                state.keys.mark(provider.key_env, None);
                Json(json!({ "ok": true })).into_response()
            }
            Err((problem, reason)) => {
                if problem.is_some() {
                    state.keys.mark(provider.key_env, problem);
                }
                bad(&reason)
            }
        };
    }
    if state.keys.federation(provider.key_env).is_some() {
        return bad("现在是免 key 连接，要改回用 key 先停用它");
    }
    if let Err(response) = check_key(new_key) {
        return response;
    }
    if let Err((_, reason)) = probe_all(&state, &uses, &Credential { value: new_key.to_owned(), is_short_lived: false }).await {
        return bad(&format!("没有换。{reason}"));
    }
    if let Err(failure) = state.keys.set(provider.key_env, new_key) {
        return failed(failure);
    }
    _ = log(&state, "key", "", provider.id, &headers);
    Json(json!({ "ok": true })).into_response()
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub struct TierInput {
    provider: String,
    model: String,
    /// 改第几个：0 是首选；等于现在有几个时，加在最后当备用。
    position: usize,
}

fn known_tier(tier: &str) -> Result<(&'static str, i64), Response> {
    TIERS.into_iter().find(|(name, _)| *name == tier).ok_or_else(|| error(StatusCode::NOT_FOUND, "not_found", "没有这一档"))
}

/// 换这一档的首选或备用，或者加一个备用。用的是这家已经填好的 key。
pub async fn change(State(state): State<AppState>, Path(tier): Path<String>, headers: HeaderMap, Json(input): Json<TierInput>) -> Response {
    let (tier, first_limit) = match known_tier(&tier) {
        Ok(found) => found,
        Err(response) => return response,
    };
    let Some(provider) = state.providers.iter().find(|provider| provider.id == input.provider && provider.is_ocr() == (tier == "ocr")) else {
        return bad("没有这家服务商");
    };
    let model = input.model.trim();
    if model.is_empty() || model.len() > 100 || !model.bytes().all(|byte| byte.is_ascii_graphic()) {
        return bad("模型名不对");
    }
    let key = match current(&state, provider).await {
        Ok(key) => key,
        Err(response) => return response,
    };
    let mut routes = match state.store.tier_routes(tier) {
        Ok(routes) => routes,
        Err(failure) => return failed(failure),
    };
    if input.position > routes.len() || input.position >= MAX_ROUTES {
        return bad("一档最多排 5 家，或者列表刚刚变了，重新打开看看");
    }
    if routes.iter().enumerate().any(|(at, route)| at != input.position && route.base_url == provider.base_url && route.model == model) {
        return bad("这家的这个模型已经在里面了");
    }
    if let Err((_, reason)) = probe(&state, provider, model, &key).await {
        return bad(&format!("没有换。拿 {} 的 {model} 试了一次，不行：{reason}", provider.label));
    }
    state.keys.mark(provider.key_env, None);
    let limit = routes.get(input.position).or(routes.first()).map_or(first_limit, |route| route.per_page_tokens);
    let route = Route {
        tier: tier.to_owned(),
        protocol: provider.protocol.to_owned(),
        base_url: provider.base_url.clone(),
        model: model.to_owned(),
        key_env: provider.key_env.to_owned(),
        per_page_tokens: limit,
    };
    match routes.get_mut(input.position) {
        Some(old) => *old = route,
        None => routes.push(route),
    }
    save(&state, tier, &routes, &format!("{tier} #{} {} {model}", input.position, provider.id), &headers)
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub struct PositionInput {
    position: usize,
}

/// 把一个备用提成首选，其余顺着往后。
pub async fn first(State(state): State<AppState>, Path(tier): Path<String>, headers: HeaderMap, Json(input): Json<PositionInput>) -> Response {
    reorder(&state, &tier, &headers, "first", input.position, |routes, at| {
        let route = routes.remove(at);
        routes.insert(0, route);
    })
}

/// 去掉一个备用（首选只能换，不能去掉）。
pub async fn remove(State(state): State<AppState>, Path(tier): Path<String>, headers: HeaderMap, Json(input): Json<PositionInput>) -> Response {
    reorder(&state, &tier, &headers, "remove", input.position, |routes, at| _ = routes.remove(at))
}

fn reorder(state: &AppState, tier: &str, headers: &HeaderMap, what: &str, at: usize, run: impl FnOnce(&mut Vec<Route>, usize)) -> Response {
    let (tier, _) = match known_tier(tier) {
        Ok(found) => found,
        Err(response) => return response,
    };
    let mut routes = match state.store.tier_routes(tier) {
        Ok(routes) => routes,
        Err(failure) => return failed(failure),
    };
    if at == 0 || at >= routes.len() {
        return bad("没有这个备用，重新打开看看");
    }
    let detail = format!("{tier} {what} {}", routes[at].model);
    run(&mut routes, at);
    save(state, tier, &routes, &detail, headers)
}

fn save(state: &AppState, tier: &str, routes: &[Route], detail: &str, headers: &HeaderMap) -> Response {
    if let Err(failure) = state.store.set_tier_routes(tier, routes) {
        return failed(failure);
    }
    _ = log(state, "tier", "", detail, headers);
    Json(json!({ "ok": true })).into_response()
}

/// 坏了的 key 过一阵再试，好了（充了钱）就自动接着用。服务每 10 分钟跑一次。
pub async fn recheck(state: &AppState) {
    let mut names: Vec<_> = state.providers.iter().map(|provider| provider.key_env).filter(|name| state.keys.broken(name).is_some()).collect();
    names.sort_unstable();
    names.dedup();
    for name in names {
        let (Ok(Some(key)), Ok(uses)) = (state.credential(name).await, uses_of(state, name)) else { continue };
        if probe_all(state, &uses, &key).await.is_ok() {
            tracing::info!("relay key {name} works again");
            state.keys.mark(name, None);
        }
    }
}

/// 真发一个最小的请求。翻译的让它回一个字；OCR 交空文件：key 不对回 401，key 对了回「格式不支持」，不花钱。
/// 不行时回（key 坏了的话是怎么坏的, 给人看的原因）。
async fn probe(state: &AppState, provider: &Provider, model: &str, key: &Credential) -> Result<(), (Option<&'static str>, String)> {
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
        "anthropic" => sign_anthropic(state.client.post(format!("{base}/messages")), key).header("anthropic-version", "2023-06-01").json(&chat),
        "openai" => state.client.post(format!("{base}/chat/completions")).bearer_auth(&key.value).json(&chat),
        _ => state.client.post(base).bearer_auth(&key.value).json(&json!({ "model": model, "file": "" })),
    };
    let response = request.timeout(PROBE_TIMEOUT).send().await.map_err(|_| (None, "连不上这家服务商".to_owned()))?;
    let status = response.status();
    let body = response.text().await.unwrap_or_default();
    let reply: Value = serde_json::from_str(&body).unwrap_or(Value::Null);
    // 智谱 1214：参数不对。能走到这一步说明 key 认了
    if status.is_success() || (provider.is_ocr() && status == 400 && reply["error"]["code"] == "1214") {
        return Ok(());
    }
    let message: String = redact(reply["error"]["message"].as_str().unwrap_or(""), std::slice::from_ref(&key.value)).chars().take(200).collect();
    let problem = key_problem(status.as_u16(), &body);
    Err((problem, format!("{}（{}）{message}", problem.unwrap_or("对方报错"), status.as_u16())))
}
