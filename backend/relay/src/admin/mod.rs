//! 订阅管理页（2026-12-29）：开户、续期、加额度、解绑、停用、看用量。给管理员在网页、手机上用，做的事和 `retainpdf-relay admin …` 一样。
//!
//! 在公网上，所以：没配 `RELAY_ADMIN_PASSWORD_SHA256` 就整个没有（404）；同一个地址连错 5 次锁 15 分钟；会话只在内存里（重启要重新登录）、
//! cookie 是 `HttpOnly; Secure; SameSite=Strict`；每次操作记一条 `admin_log`。模型的 key 能换、看不到原文（`tiers`）。

pub mod tiers;

use std::collections::HashMap;
use std::sync::{Arc, Mutex, MutexGuard, PoisonError};

use axum::extract::{Path, Query, Request, State};
use axum::http::{header, HeaderMap, HeaderValue, StatusCode};
use axum::middleware::{from_fn_with_state, Next};
use axum::response::{IntoResponse, Response};
use axum::routing::{get, post};
use axum::{Json, Router};
use chrono::{DateTime, Duration, Utc};
use serde::Deserialize;
use serde_json::json;

use crate::billing::{plan_credits, PLANS};
use crate::cost::{Price, CREDIT_MICRO};
use crate::proxy::error;
use crate::secrets::{hash_token, new_token};
use crate::AppState;

const COOKIE: &str = "relay_admin";
const SESSION_DAYS: i64 = 7;
const MAX_FAILURES: u32 = 5;
const LOCK_MINUTES: i64 = 15;
/// 一次最多加这么多页额度（防手滑）。
const MAX_GRANT: i64 = 5000;

/// 登录状态。只存会话令牌的哈希。
#[derive(Clone)]
pub struct Admin {
    /// 密码的 SHA-256（密码是随机长串，见 README「管理页」）。
    password_hash: Arc<str>,
    state: Arc<Mutex<Sessions>>,
}

#[derive(Default)]
struct Sessions {
    open: HashMap<String, DateTime<Utc>>,
    /// 来源地址 → 连错几次、最后一次什么时候。
    failures: HashMap<String, (u32, DateTime<Utc>)>,
}

enum Login {
    Right,
    Wrong,
    Locked,
}

impl Admin {
    /// `password_hash` 不是 64 位十六进制的当没配。
    pub fn new(password_hash: &str) -> Option<Self> {
        let hash = password_hash.trim().to_lowercase();
        let is_hash = hash.len() == 64 && hash.bytes().all(|byte| byte.is_ascii_hexdigit());
        is_hash.then(|| Self { password_hash: hash.into(), state: Arc::default() })
    }

    fn sessions(&self) -> MutexGuard<'_, Sessions> {
        self.state.lock().unwrap_or_else(PoisonError::into_inner)
    }

    /// 对一次密码：登录、换 key 都用它，错几次合在一起数。
    fn check(&self, password: &str, from: &str, now: DateTime<Utc>) -> Login {
        let mut sessions = self.sessions();
        sessions.failures.retain(|_, (_, last)| *last + Duration::minutes(LOCK_MINUTES) > now);
        if sessions.failures.get(from).is_some_and(|(count, _)| *count >= MAX_FAILURES) {
            return Login::Locked;
        }
        // 比的是哈希，比较快慢透不出密码
        if hash_token(password) != *self.password_hash {
            let failure = sessions.failures.entry(from.to_owned()).or_insert((0, now));
            *failure = (failure.0 + 1, now);
            return Login::Wrong;
        }
        sessions.failures.remove(from);
        Login::Right
    }

    fn open_session(&self, now: DateTime<Utc>) -> String {
        let mut sessions = self.sessions();
        sessions.open.retain(|_, until| *until > now);
        let token = new_token("adm");
        sessions.open.insert(hash_token(&token), now + Duration::days(SESSION_DAYS));
        token
    }

    fn is_open(&self, token: &str, now: DateTime<Utc>) -> bool {
        self.sessions().open.get(&hash_token(token)).is_some_and(|until| *until > now)
    }
}

pub fn routes(state: AppState) -> Router<AppState> {
    let signed = Router::new()
        .route("/admin/api/accounts", get(accounts).post(create))
        .route("/admin/api/accounts/:account/renew", post(renew))
        .route("/admin/api/accounts/:account/grant", post(grant))
        .route("/admin/api/accounts/:account/unbind", post(unbind))
        .route("/admin/api/accounts/:account/status", post(set_status))
        .route("/admin/api/accounts/:account/note", post(set_note))
        .route("/admin/api/accounts/:account/usage", get(usage))
        .route("/admin/api/days", get(days))
        .route("/admin/api/orders", get(orders))
        .route("/admin/api/log", get(admin_log))
        .route("/admin/api/costs", get(costs))
        .route("/admin/api/prices", post(set_price))
        .route("/admin/api/tiers", get(tiers::list))
        .route("/admin/api/tiers/:tier", post(tiers::change))
        .route("/admin/api/tiers/:tier/first", post(tiers::first))
        .route("/admin/api/tiers/:tier/remove", post(tiers::remove))
        .route("/admin/api/keys/:provider", post(tiers::set_key))
        .route("/admin/api/keyless", post(tiers::set_keyless))
        .route("/admin/api/logout", post(logout))
        .layer(from_fn_with_state(state.clone(), signed_in));
    Router::new()
        .route("/admin", get(|| async { page("text/html; charset=utf-8", include_str!("index.html")) }))
        .route("/admin/app.js", get(|| async { page("text/javascript; charset=utf-8", include_str!("app.js")) }))
        .route("/admin/app.css", get(|| async { page("text/css; charset=utf-8", include_str!("app.css")) }))
        .route("/admin/api/login", post(login))
        .merge(signed)
        .layer(from_fn_with_state(state, guard))
}

fn page(kind: &'static str, body: &'static str) -> Response {
    ([(header::CONTENT_TYPE, kind)], body).into_response()
}

/// 没配密码的整个没有；都不许缓存、不许嵌进别的网页、不许跑页面以外的脚本。
async fn guard(State(state): State<AppState>, request: Request, next: Next) -> Response {
    let mut response = match state.admin {
        Some(_) => next.run(request).await,
        None => StatusCode::NOT_FOUND.into_response(),
    };
    for (name, value) in [
        ("cache-control", "no-store"),
        ("content-security-policy", "default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"),
        ("x-content-type-options", "nosniff"),
        ("referrer-policy", "no-referrer"),
        ("x-robots-tag", "noindex"),
    ] {
        response.headers_mut().insert(name, HeaderValue::from_static(value));
    }
    response
}

async fn signed_in(State(state): State<AppState>, request: Request, next: Next) -> Response {
    let token = session_token(request.headers());
    if state.admin.as_ref().zip(token).is_some_and(|(admin, token)| admin.is_open(token, Utc::now())) {
        return next.run(request).await;
    }
    error(StatusCode::UNAUTHORIZED, "authentication_error", "请先登录")
}

fn session_token(headers: &HeaderMap) -> Option<&str> {
    let cookies = headers.get(header::COOKIE)?.to_str().ok()?;
    cookies.split(';').find_map(|cookie| cookie.trim().strip_prefix(COOKIE)?.strip_prefix('='))
}

/// 从哪来的。`X-Real-IP` 由 nginx 盖成真实地址（deploy/nginx-site.conf）；服务只听本机，别人绕不过 nginx。
fn source(headers: &HeaderMap) -> String {
    headers.get("x-real-ip").and_then(|value| value.to_str().ok()).unwrap_or("local").chars().take(64).collect()
}

/// 里面有密码，不派生 `Debug`。
#[derive(Deserialize)]
struct LoginInput {
    password: String,
}

async fn login(State(state): State<AppState>, headers: HeaderMap, Json(input): Json<LoginInput>) -> Response {
    let Some(admin) = &state.admin else { return StatusCode::NOT_FOUND.into_response() };
    let from = source(&headers);
    match admin.check(&input.password, &from, Utc::now()) {
        Login::Right => {
            if let Err(response) = log(&state, "login", "", "", &headers) {
                return response;
            }
            let token = admin.open_session(Utc::now());
            let cookie = format!("{COOKIE}={token}; Path=/admin; Max-Age={}; HttpOnly; Secure; SameSite=Strict", SESSION_DAYS * 86400);
            ([(header::SET_COOKIE, cookie)], Json(json!({ "ok": true }))).into_response()
        }
        Login::Wrong => {
            tracing::warn!("admin login failed from {from}");
            error(StatusCode::UNAUTHORIZED, "authentication_error", "密码不对")
        }
        Login::Locked => error(StatusCode::TOO_MANY_REQUESTS, "locked", "输错太多次，15 分钟后再试"),
    }
}

async fn logout(State(state): State<AppState>, headers: HeaderMap) -> Response {
    if let Some((admin, token)) = state.admin.as_ref().zip(session_token(&headers)) {
        admin.sessions().open.remove(&hash_token(token));
    }
    Json(json!({ "ok": true })).into_response()
}

fn failed(failure: anyhow::Error) -> Response {
    tracing::error!("admin page: {failure:#}");
    error(StatusCode::INTERNAL_SERVER_ERROR, "relay_error", "服务器出错了，没有办成")
}

fn bad(message: &str) -> Response {
    error(StatusCode::BAD_REQUEST, "invalid_request_error", message)
}

fn log(state: &AppState, action: &str, account: &str, detail: &str, headers: &HeaderMap) -> Result<(), Response> {
    state.store.log_admin(action, account, detail, &source(headers), Utc::now()).map_err(failed)
}

/// 有没有这个账号；没有就回 404。
fn known(state: &AppState, account: &str) -> Result<(), Response> {
    match state.store.has_account(account) {
        Ok(true) => Ok(()),
        Ok(false) => Err(error(StatusCode::NOT_FOUND, "not_found", "没有这个账户")),
        Err(failure) => Err(failed(failure)),
    }
}

async fn accounts(State(state): State<AppState>) -> Response {
    let plans: Vec<_> = PLANS.iter().map(|(name, credits)| json!({ "name": name, "credits": credits })).collect();
    match state.store.account_rows(Utc::now()) {
        Ok(rows) => Json(json!({ "accounts": rows, "plans": plans, "credit_micro": CREDIT_MICRO })).into_response(),
        Err(failure) => failed(failure),
    }
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct CreateInput {
    plan: String,
    #[serde(default)]
    note: String,
}

fn clean_note(note: &str) -> String {
    note.trim().chars().filter(|char| !char.is_control()).take(60).collect()
}

async fn create(State(state): State<AppState>, headers: HeaderMap, Json(input): Json<CreateInput>) -> Response {
    let Some(credits) = plan_credits(&input.plan) else { return bad("没有这个套餐") };
    let note = clean_note(&input.note);
    let now = Utc::now();
    let (account, invite) = match state.store.create_account(&input.plan, 1, &note, now) {
        Ok(created) => created,
        Err(failure) => return failed(failure),
    };
    // 邀请码只有这一次：账已经开了，记录写不进去也要交出去
    _ = log(&state, "create", &account, &input.plan, &headers);
    Json(json!({ "account_id": account, "invite_code": invite, "credits": credits, "starts_at": now.to_rfc3339() })).into_response()
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct RenewInput {
    plan: String,
}

async fn renew(State(state): State<AppState>, Path(account): Path<String>, headers: HeaderMap, Json(input): Json<RenewInput>) -> Response {
    if plan_credits(&input.plan).is_none() {
        return bad("没有这个套餐");
    }
    act(&state, &account, "renew", &input.plan, &headers, || state.store.renew(&account, Some(&input.plan), 1, Utc::now()))
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct GrantInput {
    credits: i64,
}

async fn grant(State(state): State<AppState>, Path(account): Path<String>, headers: HeaderMap, Json(input): Json<GrantInput>) -> Response {
    if !(1..=MAX_GRANT).contains(&input.credits) {
        return bad("一次加 1 到 5000 个额度");
    }
    match state.store.me(&account, Utc::now()) {
        Ok(me) if me.period_ends_at.is_none() => return bad("这个账户已经到期，先续期再加额度"),
        // 没有这个账号的，下面回 404
        _ => {}
    }
    act(&state, &account, "grant", &input.credits.to_string(), &headers, || {
        state.store.grant(&account, input.credits, "admin page", Utc::now())
    })
}

async fn unbind(State(state): State<AppState>, Path(account): Path<String>, headers: HeaderMap, Json(_): Json<serde_json::Value>) -> Response {
    act(&state, &account, "unbind", "", &headers, || state.store.unbind_devices(&account, Utc::now()).map(drop))
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct StatusInput {
    active: bool,
}

async fn set_status(State(state): State<AppState>, Path(account): Path<String>, headers: HeaderMap, Json(input): Json<StatusInput>) -> Response {
    let status = if input.active { "active" } else { "disabled" };
    act(&state, &account, status, "", &headers, || state.store.set_account_status(&account, status).map(drop))
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct NoteInput {
    note: String,
}

async fn set_note(State(state): State<AppState>, Path(account): Path<String>, headers: HeaderMap, Json(input): Json<NoteInput>) -> Response {
    if let Err(response) = known(&state, &account) {
        return response;
    }
    let note = clean_note(&input.note);
    match state.store.set_note(&account, &note) {
        Ok(old) => {
            _ = log(&state, "note", &account, &format!("{old} → {note}"), &headers);
            Json(json!({ "ok": true })).into_response()
        }
        Err(failure) => failed(failure),
    }
}

/// 对一个账号做一件事，做成了记一条。
fn act(
    state: &AppState, account: &str, action: &str, detail: &str, headers: &HeaderMap, run: impl FnOnce() -> anyhow::Result<()>,
) -> Response {
    if let Err(response) = known(state, account) {
        return response;
    }
    if let Err(failure) = run() {
        return failed(failure);
    }
    // 事情已经办了，记录没写进去不能回「没办成」，不然会再点一次
    _ = log(state, action, account, detail, headers);
    Json(json!({ "ok": true })).into_response()
}

async fn usage(State(state): State<AppState>, Path(account): Path<String>) -> Response {
    if let Err(response) = known(&state, &account) {
        return response;
    }
    let read = || anyhow::Ok(json!({ "days": state.store.daily_credits(&account)?, "grants": state.store.grants(&account)? }));
    read().map_or_else(failed, |body| Json(body).into_response())
}

/// 一页多少条。
const ROWS: i64 = 50;

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct RowsQuery {
    #[serde(default)]
    account: String,
    before: Option<i64>,
}

async fn orders(State(state): State<AppState>, Query(query): Query<RowsQuery>) -> Response {
    let rows = state.store.order_rows(&query.account, query.before.unwrap_or(i64::MAX), ROWS);
    rows.map_or_else(failed, |rows| Json(json!({ "more": rows.len() as i64 == ROWS, "orders": rows })).into_response())
}

async fn admin_log(State(state): State<AppState>, Query(query): Query<RowsQuery>) -> Response {
    let rows = state.store.admin_rows(query.before.unwrap_or(i64::MAX), ROWS);
    rows.map_or_else(failed, |rows| Json(json!({ "more": rows.len() as i64 == ROWS, "log": rows })).into_response())
}

/// 最近 30 天每个模型花了多少，和现在的单价。
async fn costs(State(state): State<AppState>) -> Response {
    let read = || anyhow::Ok(json!({ "models": state.store.model_costs(Utc::now() - Duration::days(30))?, "prices": state.store.prices()? }));
    read().map_or_else(failed, |body| Json(body).into_response())
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct PriceInput {
    price: Price,
    /// 以前的也按新单价重算。
    #[serde(default)]
    all: bool,
}

async fn set_price(State(state): State<AppState>, headers: HeaderMap, Json(PriceInput { price, all }): Json<PriceInput>) -> Response {
    if !price.is_valid() {
        return bad("单价不对：每百万 token 0 到 10000，汇率 0.01 到 100");
    }
    if let Err(failure) = state.store.set_price(&price, all, Utc::now()) {
        return failed(failure);
    }
    let detail = format!("{} {}/{}/{}/{} ×{}{}", price.model, price.input, price.cache_read, price.cache_write, price.output, price.rate, if all { " all" } else { "" });
    _ = log(&state, "price", "", &detail, &headers);
    Json(json!({ "ok": true })).into_response()
}

/// 最近 30 天每天的合计。
async fn days(State(state): State<AppState>) -> Response {
    let days = state.store.day_totals(Utc::now() - Duration::days(30));
    days.map_or_else(failed, |days| Json(json!({ "days": days })).into_response())
}
