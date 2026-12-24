//! agent 报错 → 稳定的 `reason` 加一句给人看的话：没登录、登录过期、余额、限流、上下文超限分得开；
//! 顶层只写 `Internal error` 的，真正的原因在 `data` 里；去掉堆栈、遮掉密钥、截断。

use retainpdf_core::models::redact_text;
use serde_json::Value;

use super::view::TurnError;
use crate::upstream_limits::{classify_upstream_limit, UpstreamLimitKind};

const MAX_MESSAGE_CHARS: usize = 600;

/// 没答完的原因。写进接口，只增不改。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Reason {
    /// agent 还没登录。
    AuthRequired,
    /// 登录过期、密钥失效。
    AuthExpired,
    /// 余额不足、欠费、额度用完、套餐不含。
    Billing,
    RateLimited,
    ContextOverflow,
    /// agent 报的别的错。
    AgentError,
    /// agent 进程没了。
    AgentExited,
    /// 起不来（没装、没权限、配置不对）。
    AgentStartFailed,
    /// 起来了但不回应。
    AgentTimeout,
    /// agent 说的话不合规矩（一条消息太大）。
    MessageTooLarge,
    /// 接不上 agent 那边原来的会话（不是「没有这个会话」）。
    ResumeFailed,
    /// 带了图，agent 说不收图。
    ImageUnsupported,
    /// 后端停了。
    Interrupted,
}

impl Reason {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::AuthRequired => "auth_required",
            Self::AuthExpired => "auth_expired",
            Self::Billing => "billing",
            Self::RateLimited => "rate_limited",
            Self::ContextOverflow => "context_overflow",
            Self::AgentError => "agent_error",
            Self::AgentExited => "agent_exited",
            Self::AgentStartFailed => "agent_start_failed",
            Self::AgentTimeout => "agent_timeout",
            Self::MessageTooLarge => "message_too_large",
            Self::ResumeFailed => "resume_failed",
            Self::ImageUnsupported => "image_unsupported",
            Self::Interrupted => "interrupted",
        }
    }

    /// 要登录才好使：登录以后得重起进程才认，出错的那个不留。
    pub fn needs_login(reason: &str) -> bool {
        [Self::AuthRequired, Self::AuthExpired].iter().any(|known| known.as_str() == reason)
    }

    pub fn error(self, message: impl Into<String>) -> TurnError {
        TurnError { reason: self.as_str().into(), message: message.into() }
    }
}

/// JSON-RPC 错误。
#[derive(Clone, Debug, PartialEq)]
pub struct RpcError {
    pub code: i64,
    pub message: String,
    pub data: Value,
}

/// ACP：要先登录。
const AUTH_REQUIRED: i64 = -32000;
/// ACP：没有这个会话（资源）。
const RESOURCE_NOT_FOUND: i64 = -32002;

impl RpcError {
    pub fn parse(error: &Value) -> Self {
        Self {
            code: error.get("code").and_then(Value::as_i64).unwrap_or(0),
            message: error.get("message").and_then(Value::as_str).unwrap_or("").trim().to_string(),
            data: error.get("data").cloned().unwrap_or(Value::Null),
        }
    }

    /// agent 说没有这个会话（才能新建一个代替）。
    pub fn session_missing(&self) -> bool {
        if self.code == RESOURCE_NOT_FOUND {
            return true;
        }
        let text = format!("{} {}", self.message, detail(&self.data)).to_lowercase();
        let missing = ["not found", "no such", "unknown session", "does not exist", "doesn't exist", "no conversation found"];
        // 「模型没找到」「文件没找到」不算
        (text.contains("session") || text.contains("conversation")) && missing.iter().any(|phrase| text.contains(phrase))
    }

    pub fn classify(&self) -> TurnError {
        let detail = detail(&self.data);
        let message = if detail.is_empty() || self.message.contains(&detail) {
            self.message.clone()
        } else if is_vague(&self.message) {
            detail.clone()
        } else {
            format!("{}：{detail}", self.message)
        };
        let message = tidy(&message, &[]);
        let message = if message.is_empty() { format!("agent 报错，没说原因（{}）", self.code) } else { message };
        let data = if self.data.is_object() { self.data.to_string() } else { String::new() };
        reason_of(self.code, &[&self.message, &detail, &data]).error(message)
    }
}

fn is_vague(message: &str) -> bool {
    let message = message.trim().trim_end_matches('.').to_lowercase();
    matches!(message.as_str(), "" | "internal error" | "internal server error" | "unknown error" | "error" | "server error")
}

/// `data` 里的真正原因：字符串，或者 `details` / `detail` / `message` / `error` 这几个键（可以套着）。
fn detail(data: &Value) -> String {
    match data {
        Value::String(text) => {
            // 有的把整个 JSON 报错塞成一个字符串
            match serde_json::from_str::<Value>(text) {
                Ok(inner @ Value::Object(_)) => Some(detail(&inner)).filter(|found| !found.is_empty()).unwrap_or_else(|| text.trim().to_string()),
                _ => text.trim().to_string(),
            }
        }
        Value::Object(object) => ["details", "detail", "message", "error", "errorMessage"]
            .iter()
            .filter_map(|key| object.get(*key))
            .map(detail)
            .find(|found| !found.is_empty())
            .unwrap_or_default(),
        _ => String::new(),
    }
}

/// 从字里找 HTTP 状态码（「HTTP 429」「status 401」「429 Too Many Requests」）：前后都不是数字、字母的三位数。
fn http_status(text: &str) -> Option<u16> {
    text.split(|ch: char| !ch.is_ascii_alphanumeric())
        .filter(|word| word.len() == 3)
        .filter_map(|word| word.parse::<u16>().ok())
        .find(|status| matches!(status, 400..=429 | 500..=529))
}

fn reason_of(code: i64, parts: &[&str]) -> Reason {
    let text = &parts.join(" ");
    let lowered = text.to_lowercase();
    let has = |phrases: &[&str]| phrases.iter().any(|phrase| lowered.contains(phrase));
    if has(&[
        "context length", "context window", "context_length_exceeded", "maximum context", "prompt is too long", "too many tokens",
        "input is too long", "exceeds the context", "context limit",
    ]) {
        return Reason::ContextOverflow;
    }
    let status = http_status(text);
    // 报错里常嵌着服务商的 JSON：每一段里从第一个 { 到最后一个 }，里面的业务码比状态码准
    let limit = parts
        .iter()
        .filter_map(|part| part.find('{').zip(part.rfind('}')).filter(|(start, end)| start < end).map(|(start, end)| &part[start..=end]))
        .filter(|body| serde_json::from_str::<Value>(body).is_ok())
        .find_map(|body| classify_upstream_limit(0, body, true, ""))
        .or_else(|| classify_upstream_limit(status.unwrap_or(0), text, true, ""));
    if let Some(limit) = limit {
        return if limit.kind.blocks_use() {
            Reason::Billing
        } else {
            debug_assert!(matches!(limit.kind, UpstreamLimitKind::RateLimited | UpstreamLimitKind::Overloaded));
            Reason::RateLimited
        };
    }
    if has(&["insufficient_quota", "insufficient balance", "insufficient credit", "credit balance", "payment required", "billing", "out of credits", "余额不足", "欠费"]) {
        return Reason::Billing;
    }
    if has(&["rate limit", "rate_limit", "too many requests", "usage limit", "overloaded", "限流"]) {
        return Reason::RateLimited;
    }
    if has(&["token expired", "token has expired", "session expired", "login expired", "expired token", "oauth token has", "token_expired", "登录过期"]) {
        return Reason::AuthExpired;
    }
    if code == AUTH_REQUIRED
        || has(&["not logged in", "please log in", "please login", "/login", "login required", "authentication required", "auth_required", "not authenticated", "没登录", "未登录"])
    {
        return Reason::AuthRequired;
    }
    if status == Some(401) || has(&["unauthorized", "invalid api key", "invalid_api_key", "invalid x-api-key", "authentication_error", "authentication failed"]) {
        return Reason::AuthExpired;
    }
    Reason::AgentError
}

/// 遮掉密钥的样子：已知的几把原文，加上常见前缀和 `Bearer …`。
pub fn mask_secrets(text: &str, secrets: &[String]) -> String {
    let text = redact_text(text, secrets);
    let mut out = String::with_capacity(text.len());
    let mut after_bearer = false;
    // 按「可能是密钥的一串字」和「中间的别的字」切开，逐段看
    let is_word = |ch: char| ch.is_ascii_alphanumeric() || matches!(ch, '-' | '_' | '.' | '+' | '/');
    let mut rest = text.as_str();
    while !rest.is_empty() {
        let word_end = rest.find(|ch| !is_word(ch)).unwrap_or(rest.len());
        if word_end == 0 {
            let gap_end = rest.find(is_word).unwrap_or(rest.len());
            out.push_str(&rest[..gap_end]);
            rest = &rest[gap_end..];
            continue;
        }
        let word = &rest[..word_end];
        let prefixed = ["sk-", "sk_", "pk-", "rk-", "ghp_", "gho_", "ghs_", "github_pat_", "xai-", "gsk_", "AIza", "eyJ", "ctl-"]
            .iter()
            .any(|prefix| word.starts_with(prefix) && word.len() >= prefix.len() + 8);
        if prefixed || (after_bearer && word.len() >= 8) {
            out.push_str("[REDACTED]");
        } else {
            out.push_str(word);
        }
        after_bearer = word.eq_ignore_ascii_case("bearer");
        rest = &rest[word_end..];
    }
    out
}

/// 给人看之前收拾一遍：去掉堆栈、遮密钥、压空白、截断。
pub fn tidy(text: &str, secrets: &[String]) -> String {
    let mut lines: Vec<&str> = Vec::new();
    let mut traceback = false;
    for line in text.lines() {
        let trimmed = line.trim();
        if trimmed.is_empty() || trimmed.starts_with("at ") {
            continue;
        }
        if trimmed.starts_with("Traceback (most recent call last)") {
            traceback = true;
            continue;
        }
        // Python 堆栈：缩进的都是经过，顶格的最后一行才是原因
        if traceback && line.starts_with(char::is_whitespace) {
            continue;
        }
        traceback = false;
        lines.push(trimmed);
    }
    let text = mask_secrets(&lines.join(" "), secrets);
    match text.char_indices().nth(MAX_MESSAGE_CHARS) {
        Some((end, _)) => format!("{}…", &text[..end]),
        None => text,
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    fn reason(error: Value) -> (String, String) {
        let error = RpcError::parse(&error).classify();
        (error.reason, error.message)
    }

    #[test]
    fn causes_are_told_apart() {
        for (error, expected) in [
            (json!({"code": -32000, "message": "Authentication required"}), "auth_required"),
            (json!({"code": -32603, "message": "Internal error", "data": {"details": "Not logged in · Please run /login"}}), "auth_required"),
            (json!({"code": -32603, "message": "OAuth token has expired. Please obtain a new token"}), "auth_expired"),
            (json!({"code": -32603, "message": "HTTP 401: invalid api key"}), "auth_expired"),
            (json!({"code": -32603, "message": "HTTP 402", "data": "Payment Required"}), "billing"),
            (json!({"code": -32603, "message": "Internal error", "data": {"message": "API Error: 429 {\"error\":{\"code\":\"insufficient_quota\",\"message\":\"x\"}}"}}), "billing"),
            (json!({"code": -32603, "message": "HTTP 429 Too Many Requests"}), "rate_limited"),
            (json!({"code": -32603, "message": "prompt is too long: 210000 tokens > 200000 maximum"}), "context_overflow"),
            (json!({"code": -32603, "message": "model exploded"}), "agent_error"),
        ] {
            assert_eq!(reason(error.clone()).0, expected, "{error}");
        }
    }

    #[test]
    fn the_real_cause_comes_out_of_data_without_stack_or_secrets() {
        let (_, message) = reason(json!({"code": -32603, "message": "Internal error", "data": {
            "error": {"message": "upstream said no (key sk-abcdefghijklmnop)\n    at run (/x/y.js:1:2)\n    at main (/x/z.js:3:4)"}}}));
        assert_eq!(message, "upstream said no (key [REDACTED])");
        let (_, message) = reason(json!({"code": -32603, "message": "Internal error",
            "data": "Traceback (most recent call last):\n  File \"a.py\", line 1\n    boom()\nValueError: bad page"}));
        assert_eq!(message, "ValueError: bad page");
        let (_, message) = reason(json!({"code": -32603, "message": "Internal error", "data": "长".repeat(5000)}));
        assert!(message.chars().count() <= MAX_MESSAGE_CHARS + 1);
        assert_eq!(reason(json!({"code": -32603, "message": ""})).1, "agent 报错，没说原因（-32603）");
        // 顶层有话说就两段都留
        assert_eq!(reason(json!({"code": 1, "message": "Request failed", "data": "socket hang up"})).1, "Request failed：socket hang up");
    }

    #[test]
    fn only_a_missing_session_counts_as_missing() {
        let missing = |error: Value| RpcError::parse(&error).session_missing();
        assert!(missing(json!({"code": -32002, "message": "Resource not found"})));
        assert!(missing(json!({"code": -32603, "message": "Internal error", "data": {"details": "Session abc not found"}})));
        assert!(!missing(json!({"code": -32603, "message": "Session is locked by another process"})));
        assert!(!missing(json!({"code": -32603, "message": "model not found"})));
        assert!(!missing(json!({"code": -32603, "message": "getaddrinfo ENOTFOUND api.example.com"})));
    }

    #[test]
    fn secrets_are_masked_wherever_they_sit() {
        assert_eq!(mask_secrets("Authorization: Bearer abcdefgh1234, x", &[]), "Authorization: Bearer [REDACTED], x");
        assert_eq!(mask_secrets("key=\"plain-known\" 中文 sk-short", &["plain-known".into()]), "key=\"[REDACTED]\" 中文 sk-short");
    }
}
