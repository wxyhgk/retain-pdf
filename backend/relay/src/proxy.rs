//! 转发：认这单的凭证、换上这一档配的模型和我们的 key、查 token 上限、读回答里的用量记账，
//! 回给客户端的只有状态码、内容类型、`Retry-After` 和回答本身（上游别的响应头不带；报错里像 key 的东西去掉）。
//!
//! 一家不行就在这一次请求里换下一家：key 坏了、限速、出错、连不上、太慢都换；接口不同的换写法（`convert.rs`）。请求本身不对的不换。

use axum::body::Bytes;
use axum::extract::State;
use axum::http::{header, HeaderMap, HeaderValue, StatusCode};
use axum::response::{IntoResponse, Response};
use chrono::Utc;
use serde_json::{json, Map, Value};

use crate::convert;
use crate::identity::Credential;
use crate::keys::{key_problem, quiet_thinking};
use crate::secrets::redact;
use crate::store::{Order, Route};
use crate::AppState;

/// 转发到哪一类上游。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Upstream {
    AnthropicMessages,
    OpenAiChat,
    OpenAiResponses,
    GlmOcr,
}

impl Upstream {
    fn tier(self, order: &Order) -> &'static str {
        match self {
            Self::GlmOcr => "ocr",
            _ => order.mode.as_str(),
        }
    }

    fn protocol(self) -> &'static str {
        match self {
            Self::AnthropicMessages => "anthropic",
            Self::OpenAiChat | Self::OpenAiResponses => "openai",
            Self::GlmOcr => "glm_ocr",
        }
    }

    /// 换了写法之后发到哪。
    fn of_backup(protocol: &str) -> Self {
        if protocol == "anthropic" { Self::AnthropicMessages } else { Self::OpenAiChat }
    }

    fn label(self) -> &'static str {
        match self {
            Self::AnthropicMessages => "anthropic.messages",
            Self::OpenAiChat => "openai.chat",
            Self::OpenAiResponses => "openai.responses",
            Self::GlmOcr => "glm.layout_parsing",
        }
    }

    fn url(self, route: &Route) -> String {
        let base = route.base_url.trim_end_matches('/');
        match self {
            Self::AnthropicMessages => format!("{base}/messages"),
            Self::OpenAiChat => format!("{base}/chat/completions"),
            Self::OpenAiResponses => format!("{base}/responses"),
            Self::GlmOcr => base.to_string(),
        }
    }
}

/// 一次请求的用量。
#[derive(Debug, Clone, Default, PartialEq, Eq)]
pub struct Usage {
    pub input: i64,
    pub output: i64,
    pub cache_read: i64,
    pub cache_write: i64,
    pub ocr_pages: i64,
}

impl Usage {
    /// 算进这单 token 上限的：输入、输出、写缓存（读缓存很便宜，不算）。
    pub fn billable_tokens(&self) -> i64 {
        self.input + self.output + self.cache_write
    }
}

fn int(value: Option<&Value>) -> i64 {
    value.and_then(Value::as_i64).unwrap_or(0)
}

/// 从回答里读用量：JSON 整体，或者流式（SSE）的每个 `data:` 行，各字段取最大值。
pub fn usage_from_body(upstream: Upstream, body: &[u8]) -> Usage {
    let mut usage = Usage::default();
    let mut absorb = |value: &Value| {
        if upstream == Upstream::GlmOcr {
            if let Some(pages) = value.get("layout_details").and_then(Value::as_array) {
                usage.ocr_pages = usage.ocr_pages.max(pages.len() as i64);
            }
        }
        // Anthropic 流式的 usage 在 message_start 的 message 里
        let holder = value.get("message").filter(|message| message.get("usage").is_some()).unwrap_or(value);
        let holder = holder.get("response").filter(|response| response.get("usage").is_some()).unwrap_or(holder);
        let Some(found) = holder.get("usage") else { return };
        let cached = int(found.get("cache_read_input_tokens"))
            + int(found.get("prompt_tokens_details").and_then(|details| details.get("cached_tokens")))
            + int(found.get("input_tokens_details").and_then(|details| details.get("cached_tokens")));
        let prompt = int(found.get("prompt_tokens"));
        let input = int(found.get("input_tokens"));
        // OpenAI 的 prompt_tokens 含缓存命中，这里只算没命中的
        let fresh_input = if prompt > 0 { (prompt - cached).max(0) } else { input };
        usage.input = usage.input.max(fresh_input);
        usage.output = usage.output.max(int(found.get("output_tokens")).max(int(found.get("completion_tokens"))));
        usage.cache_read = usage.cache_read.max(cached);
        usage.cache_write = usage.cache_write.max(int(found.get("cache_creation_input_tokens")));
    };
    if let Ok(value) = serde_json::from_slice::<Value>(body) {
        absorb(&value);
        return usage;
    }
    for line in String::from_utf8_lossy(body).lines() {
        if let Some(data) = line.strip_prefix("data:") {
            if let Ok(value) = serde_json::from_str::<Value>(data.trim()) {
                absorb(&value);
            }
        }
    }
    usage
}

pub fn error(status: StatusCode, code: &str, message: &str) -> Response {
    (status, axum::Json(json!({ "error": { "type": code, "code": code, "message": message } }))).into_response()
}

fn order_token(headers: &HeaderMap) -> Option<String> {
    let from = |name: header::HeaderName| headers.get(name).and_then(|value| value.to_str().ok()).map(str::trim).map(str::to_string);
    from(header::HeaderName::from_static("x-api-key"))
        .filter(|value| !value.is_empty())
        .or_else(|| from(header::AUTHORIZATION).and_then(|value| value.strip_prefix("Bearer ").map(|token| token.trim().to_string())))
        .filter(|value| !value.is_empty())
}

pub async fn relay(State(state): State<AppState>, upstream: Upstream, headers: HeaderMap, body: Bytes) -> Response {
    match relay_inner(&state, upstream, &headers, body).await {
        Ok(response) => response,
        Err(error_response) => error_response,
    }
}

async fn relay_inner(state: &AppState, upstream: Upstream, headers: &HeaderMap, body: Bytes) -> Result<Response, Response> {
    let internal = |failure: anyhow::Error| {
        tracing::error!("relay store error: {failure:#}");
        error(StatusCode::INTERNAL_SERVER_ERROR, "relay_error", "relay internal error")
    };
    let token = order_token(headers).ok_or_else(|| error(StatusCode::UNAUTHORIZED, "authentication_error", "missing order token"))?;
    let order = state
        .store
        .order_by_token(&token)
        .map_err(internal)?
        .ok_or_else(|| error(StatusCode::UNAUTHORIZED, "authentication_error", "invalid order token"))?;
    if order.status != "open" || order.expires_at <= Utc::now() {
        return Err(error(StatusCode::UNAUTHORIZED, "order_closed", "this order is closed or expired"));
    }
    let tier = upstream.tier(&order);
    // 这单开的时候定下的在前，然后是这一档现在的首选和备用
    let mut routes: Vec<Route> = if tier == order.mode.as_str() { order.route.iter().cloned().collect() } else { Vec::new() };
    for route in state.store.tier_routes(tier).map_err(internal)? {
        if !routes.contains(&route) {
            routes.push(route);
        }
    }
    let Some(first) = routes.first() else {
        return Err(error(StatusCode::SERVICE_UNAVAILABLE, "relay_not_configured", "this tier is not configured"));
    };
    if first.protocol != upstream.protocol() {
        return Err(error(
            StatusCode::BAD_REQUEST,
            "wrong_protocol",
            &format!("this order's {tier} tier uses the {} protocol", first.protocol),
        ));
    }
    // 好的在前，歇着的其次，key 坏了的最后；一样的照旧按先后
    routes.sort_by_key(|route| if !state.keys.is_usable(&route.key_env) { 2 } else { u8::from(state.rests.is_resting(route)) });
    if upstream == Upstream::GlmOcr {
        if order.ocr_pages >= order.pages {
            return Err(error(StatusCode::TOO_MANY_REQUESTS, "order_page_limit_exceeded", "OCR pages reached this order's page count"));
        }
    } else if order.tokens_used >= order.token_budget {
        return Err(error(StatusCode::TOO_MANY_REQUESTS, "order_token_budget_exceeded", "this order used up its token budget"));
    }
    let payload: Value = serde_json::from_slice(&body)
        .map_err(|_| error(StatusCode::BAD_REQUEST, "invalid_request_error", "request body must be JSON"))?;
    let Some(object) = payload.as_object() else {
        return Err(error(StatusCode::BAD_REQUEST, "invalid_request_error", "request body must be a JSON object"));
    };
    // 每家要发的：同一种接口的原样，另一种的换写法，换不过来的不用
    let mut plans = Vec::new();
    for route in routes {
        if route.protocol != upstream.protocol() {
            plans.extend(convert::request(upstream, &route, object).map(|converted| (route, Plan::Converted(converted))));
            continue;
        }
        let mut object = object.clone();
        // 模型由这一档定，客户端选不了
        object.insert("model".to_string(), Value::String(route.model.clone()));
        if upstream == Upstream::OpenAiChat {
            quiet_thinking(&route.base_url, &mut object);
        }
        plans.push((route, Plan::Same(object)));
    }
    let count = plans.len();
    let mut kept: Option<Kept> = None;
    for (at, (route, plan)) in plans.iter().enumerate() {
        let key = match state.credential(&route.key_env).await {
            Ok(Some(key)) => key,
            Ok(None) => {
                tracing::error!("relay key {} is not set for tier {tier}", route.key_env);
                continue;
            }
            Err(failure) => {
                tracing::error!("relay keyless sign-in failed: {failure:#}");
                state.keys.mark(&route.key_env, Some(NO_TOKEN));
                continue;
            }
        };
        let (target, payload) = match plan {
            Plan::Same(payload) => (upstream, payload),
            Plan::Converted(converted) => (Upstream::of_backup(&route.protocol), &converted.body),
        };
        // 后面还有备用就不等到客户端自己放弃
        let patience = (at + 1 < count && upstream != Upstream::GlmOcr).then(|| patience(tier));
        let answer = match send(state, target, headers, route, &key, payload, patience).await {
            Ok(answer) => answer,
            Err(response) => {
                state.rests.failed(route, false, None);
                Kept::offer(&mut kept, Failure::Temporary, response);
                continue;
            }
        };
        let status = answer.status;
        let usage = if status.is_success() { usage_from_body(target, &answer.bytes) } else { Usage::default() };
        state.store.record_usage(&order, target.label(), &route.model, status.as_u16(), &usage, Utc::now()).map_err(internal)?;
        if status.is_success() {
            state.keys.mark(&route.key_env, None);
            state.rests.worked(route);
            let body = match plan {
                Plan::Same(_) => Some((answer.content_type, answer.bytes.to_vec())),
                Plan::Converted(converted) => convert::answer(converted, &route.model, &answer.bytes)
                    .map(|(kind, body)| (Some(HeaderValue::from_static(kind)), body)),
            };
            if let Some((content_type, body)) = body {
                return Ok(reply(status, content_type, None, body));
            }
            tracing::error!("relay cannot read the answer of {}", route.model);
            Kept::offer(&mut kept, Failure::Temporary, error(StatusCode::BAD_GATEWAY, "upstream_unreadable", "the model service sent an unreadable answer"));
            continue;
        }
        let failure = if let Some(problem) = key_problem(status.as_u16(), &String::from_utf8_lossy(&answer.bytes)) {
            tracing::error!("relay key {} does not work: {problem}", route.key_env);
            state.keys.mark(&route.key_env, Some(problem));
            if let (true, Some(identity)) = (key.is_short_lived, &state.identity) {
                identity.forget(&key.value).await;
            }
            Failure::Key
        } else if is_temporary(status.as_u16()) {
            tracing::warn!("relay upstream {} answered {}", route.model, status.as_u16());
            let asked = answer.retry_after.as_ref().and_then(|value| value.to_str().ok()?.trim().parse::<f64>().ok());
            let asked = asked.and_then(|seconds| std::time::Duration::try_from_secs_f64(seconds).ok());
            state.rests.failed(route, matches!(status.as_u16(), 429 | 529), asked);
            Failure::Temporary
        } else {
            Failure::Request
        };
        let body = redact(&String::from_utf8_lossy(&answer.bytes), std::slice::from_ref(&key.value)).into_bytes();
        Kept::offer(&mut kept, failure, reply(status, answer.content_type, answer.retry_after, body));
        // 请求本身不对，换一家也一样；换过写法的不算，可能只是备用不收
        if failure == Failure::Request && matches!(plan, Plan::Same(_)) {
            break;
        }
    }
    Err(kept.map_or_else(|| error(StatusCode::SERVICE_UNAVAILABLE, "relay_not_configured", "this tier is not configured"), |kept| kept.response))
}

enum Plan {
    Same(Map<String, Value>),
    Converted(convert::Converted),
}

/// 按该回给客户端的先后排：等一等就好的最先（客户端会自己重试），key 坏了的最后（客户端见了会整本停下）。
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
enum Failure {
    Temporary,
    Request,
    Key,
}

/// 几家都不行时，回哪一家的错。
struct Kept {
    failure: Failure,
    response: Response,
}

impl Kept {
    fn offer(kept: &mut Option<Self>, failure: Failure, response: Response) {
        if kept.as_ref().is_none_or(|kept| failure < kept.failure) {
            *kept = Some(Self { failure, response });
        }
    }
}

/// 对方太忙、出错，不是请求的问题。
fn is_temporary(status: u16) -> bool {
    matches!(status, 408 | 429 | 500..=599)
}

/// 有备用时一家最多等多久：客户端普通翻译等 120 秒、精翻等 300 秒，要赶在它前面。
fn patience(tier: &str) -> std::time::Duration {
    std::time::Duration::from_secs(if tier == "agent" { 240 } else { 100 })
}

fn reply(status: reqwest::StatusCode, content_type: Option<HeaderValue>, retry_after: Option<HeaderValue>, body: Vec<u8>) -> Response {
    let mut reply = (StatusCode::from_u16(status.as_u16()).unwrap_or(StatusCode::BAD_GATEWAY), body).into_response();
    for (name, value) in [(header::CONTENT_TYPE, content_type), (header::RETRY_AFTER, retry_after)] {
        if let Some(value) = value {
            reply.headers_mut().insert(name, value);
        }
    }
    reply
}

/// 免 key 连接换不来凭证。
pub const NO_TOKEN: &str = "免 key 连接换不来凭证";

/// 长期 key 走 `x-api-key`，换来的短期凭证走 `Authorization`。
pub fn sign_anthropic(request: reqwest::RequestBuilder, key: &Credential) -> reqwest::RequestBuilder {
    if key.is_short_lived { request.bearer_auth(&key.value) } else { request.header("x-api-key", &key.value) }
}

struct Answer {
    status: reqwest::StatusCode,
    content_type: Option<HeaderValue>,
    retry_after: Option<HeaderValue>,
    bytes: Bytes,
}

async fn send(
    state: &AppState, upstream: Upstream, headers: &HeaderMap, route: &Route, key: &Credential, payload: &Map<String, Value>,
    patience: Option<std::time::Duration>,
) -> Result<Answer, Response> {
    let known = [key.value.clone()];
    let mut request = state.client.post(upstream.url(route)).json(payload);
    if let Some(patience) = patience {
        request = request.timeout(patience);
    }
    request = match upstream {
        Upstream::AnthropicMessages => {
            let version = headers.get("anthropic-version").cloned().unwrap_or_else(|| HeaderValue::from_static("2023-06-01"));
            let mut request = sign_anthropic(request, key).header("anthropic-version", version);
            if let Some(beta) = headers.get("anthropic-beta") {
                request = request.header("anthropic-beta", beta.clone());
            }
            request
        }
        _ => request.bearer_auth(&key.value),
    };
    let unreachable = |failure: reqwest::Error| {
        let message = redact(&failure.to_string(), &known);
        tracing::warn!("relay upstream request failed: {message}");
        error(StatusCode::BAD_GATEWAY, "upstream_unreachable", &message)
    };
    let response = request.send().await.map_err(unreachable)?;
    let status = response.status();
    let [content_type, retry_after] = [header::CONTENT_TYPE, header::RETRY_AFTER].map(|name| response.headers().get(name).cloned());
    let bytes = response.bytes().await.map_err(unreachable)?;
    Ok(Answer { status, content_type, retry_after, bytes })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn usage_is_read_from_each_protocol() {
        let anthropic = br#"{"usage":{"input_tokens":1200,"output_tokens":300,"cache_read_input_tokens":4000,"cache_creation_input_tokens":50}}"#;
        assert_eq!(
            usage_from_body(Upstream::AnthropicMessages, anthropic),
            Usage { input: 1200, output: 300, cache_read: 4000, cache_write: 50, ocr_pages: 0 }
        );
        let chat = br#"{"usage":{"prompt_tokens":5000,"completion_tokens":700,"prompt_tokens_details":{"cached_tokens":3000}}}"#;
        assert_eq!(usage_from_body(Upstream::OpenAiChat, chat), Usage { input: 2000, output: 700, cache_read: 3000, cache_write: 0, ocr_pages: 0 });
        let responses = br#"{"usage":{"input_tokens":900,"output_tokens":100}}"#;
        assert_eq!(usage_from_body(Upstream::OpenAiResponses, responses).billable_tokens(), 1000);
        let ocr = br#"{"layout_details":[[],[],[]],"usage":{"prompt_tokens":10,"completion_tokens":20}}"#;
        assert_eq!(usage_from_body(Upstream::GlmOcr, ocr).ocr_pages, 3);
    }

    #[test]
    fn streamed_anthropic_usage_is_read_from_the_events() {
        let sse = b"event: message_start\ndata: {\"type\":\"message_start\",\"message\":{\"usage\":{\"input_tokens\":800,\"output_tokens\":1}}}\n\n\
event: message_delta\ndata: {\"type\":\"message_delta\",\"usage\":{\"output_tokens\":250}}\n\n";
        let usage = usage_from_body(Upstream::AnthropicMessages, sse);
        assert_eq!((usage.input, usage.output), (800, 250));
    }
}
