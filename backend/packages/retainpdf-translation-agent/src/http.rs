//! 直连 Anthropic Messages 接口：拼请求头、认错误、退避重试。真正收发由调用方实现 [`Http`]。
use crate::{Error, Result, Stop};
use retainpdf_json::{parse, to_string, Style, Value};
use retainpdf_py as py;
use std::hash::{BuildHasher, Hasher};
use std::time::Duration;

pub const API_URL: &str = "https://api.anthropic.com/v1/messages";
const MAX_ATTEMPTS: u32 = 6;
const MAX_WAIT_SECONDS: f64 = 120.0;
const TIMEOUT: Duration = Duration::from_secs(300);
/// 读多少响应体来认业务码；报错里只留前 300 字。
const ERROR_BODY_LIMIT: usize = 64 * 1024;

/// 一次 POST。
pub struct Request<'a> {
    pub url: &'a str,
    pub headers: [(&'static str, &'a str); 3],
    pub body: &'a [u8],
    /// 连接、等下一段内容各自最多多久。
    pub timeout: Duration,
}

/// 没拿到 2xx 的完整回答。
pub enum Failure {
    /// 服务端回了别的状态码。
    Status { status: u16, headers: Vec<(String, String)>, body: Vec<u8> },
    /// 没连上、断开、超时。`kind` 是异常类名，`message` 是原始报错，失败分类按它们细分；`is_certificate` 是证书验证不过。
    Network { kind: String, message: String, is_certificate: bool },
}

/// 收发请求；只管连接、TLS、代理、超时。
pub trait Http: Send + Sync {
    fn post(&self, request: &Request) -> std::result::Result<Vec<u8>, Failure>;
}

/// 被拒的原因。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Refusal {
    Quota,
    Auth,
    Model,
    Region,
    /// 内容审核没过。
    Content,
}

/// 被限流、过载，等一会再试。
#[derive(Clone, Debug, PartialEq)]
pub struct Wait {
    pub http_status: u16,
    /// 错误体里的错误类型，认不出是空的。
    pub code: String,
    pub retry_after_s: f64,
    /// `retry_after`（服务端说的）或 `backoff`（自己退避）。
    pub wait_source: &'static str,
    pub attempt: u32,
    pub max_attempts: u32,
}

/// 按业务码认被拒的原因：（状态码，响应体，响应头，地址）→（原因，给人看的说明）；认不出按状态码来。
/// 429 不全是限流：额度、消费上限用完也是 429，等多久都没用。
pub type Classify<'a> = Box<dyn Fn(u16, &str, &[(String, String)], &str) -> Option<(Refusal, String)> + Send + Sync + 'a>;

pub type OnWait<'a> = Box<dyn Fn(Option<&Wait>) + Send + Sync + 'a>;

/// 一个接口地址和它的密钥。
pub struct Messages<'a> {
    pub key: String,
    /// 空的用 [`API_URL`]。
    pub url: String,
    pub http: Box<dyn Http + 'a>,
    pub classify: Option<Classify<'a>>,
    /// 被服务商限流、过载退避时，开始等调一次，等完用 `None` 再调一次。
    pub on_wait: Option<OnWait<'a>>,
    pub sleep: Box<dyn Fn(Duration) + Send + Sync + 'a>,
}

/// 按状态码认：等一会再试是 `Ok(true)`，请求本身有错是 `Ok(false)`。
fn classify_status(status: u16, body: &str) -> std::result::Result<bool, Refusal> {
    let body = body.to_lowercase();
    match status {
        429 | 500 | 502 | 503 | 504 | 529 => Ok(true),
        401 | 403 => Err(Refusal::Auth),
        404 => Err(Refusal::Model),
        400 | 402 if ["credit balance", "billing", "quota"].iter().any(|word| body.contains(word)) => Err(Refusal::Quota),
        _ => Ok(false),
    }
}

/// 第 `attempt` 次失败后等多少秒：有 Retry-After 照它，没有就 1、2、4……加最多 1 秒的抖动。
fn retry_wait(attempt: u32, retry_after: Option<&str>) -> f64 {
    let asked = retry_after.filter(|text| !text.is_empty()).and_then(|text| py::float(&text.into()).ok());
    match asked {
        Some(seconds) => py::min(MAX_WAIT_SECONDS, py::max(0.0, seconds)),
        None => {
            let random = std::hash::RandomState::new().build_hasher().finish();
            py::min(MAX_WAIT_SECONDS, f64::from(1u32 << attempt)) + (random >> 11) as f64 / (1u64 << 53) as f64
        }
    }
}

/// 错误体 `{"error": {"type": "rate_limit_error"}}` 里的错误类型。
fn error_code(text: &str) -> String {
    let Ok(data) = parse(text) else { return String::new() };
    let error = &data["error"];
    let code = if py::truthy(&error["type"]) { &error["type"] } else { &error["code"] };
    match code {
        Value::String(_) | Value::Int(_) | Value::BigInt(_) => py::prefix(&py::str(code), 64).to_owned(),
        _ => String::new(),
    }
}

impl Messages<'_> {
    /// 发一次请求。429、5xx 和网络错误退避重试；额度、密钥问题第一次就停。
    pub fn send(&self, body: &Value) -> Result<Value> {
        if self.key.is_empty() {
            return Err(Error::Stop(Stop::AuthFailed, "model API key is empty".into()));
        }
        let data = to_string(body, &Style::utf8(None));
        let request = Request {
            url: if self.url.is_empty() { API_URL } else { &self.url },
            headers: [("x-api-key", &self.key), ("anthropic-version", "2023-06-01"), ("content-type", "application/json")],
            body: data.as_bytes(),
            timeout: TIMEOUT,
        };
        let mut last = (Stop::RateLimited, String::new());
        for attempt in 0..MAX_ATTEMPTS {
            let mut delay = None;
            let mut busy = None;
            match self.http.post(&request) {
                Ok(answer) => {
                    let text = String::from_utf8(answer).map_err(|error| py::Error::new("UnicodeDecodeError", error.to_string()))?;
                    return Ok(parse(&text)?);
                }
                Err(Failure::Status { status, headers, body }) => {
                    let body = String::from_utf8_lossy(&body[..body.len().min(ERROR_BODY_LIMIT)]);
                    let text = self.refuse(status, &headers, &body, request.url)?;
                    let retry_after = headers.iter().find(|(name, _)| name.eq_ignore_ascii_case("retry-after"));
                    let retry_after = retry_after.map(|(_, value)| &**value);
                    delay = Some(retry_wait(attempt, retry_after));
                    last = (Stop::RateLimited, format!("HTTP {status}"));
                    if matches!(status, 429 | 503 | 529) {
                        let is_asked = retry_after.is_some_and(|value| !value.is_empty());
                        busy = Some((status, error_code(text), if is_asked { "retry_after" } else { "backoff" }));
                    }
                }
                Err(Failure::Network { kind, message, is_certificate }) => {
                    let text = format!("{kind}: {message}");
                    if is_certificate {
                        // 证书验证不过，重试多少次都一样
                        let message = format!("model API TLS certificate verification failed: {text}");
                        return Err(Error::Stop(Stop::NetworkFailed, message));
                    }
                    last = (Stop::NetworkFailed, text);
                }
            }
            let delay = delay.unwrap_or_else(|| retry_wait(attempt, None));
            let wait = busy.map(|(http_status, code, wait_source)| Wait {
                http_status,
                code,
                retry_after_s: delay,
                wait_source,
                attempt: attempt + 1,
                max_attempts: MAX_ATTEMPTS,
            });
            match (&self.on_wait, wait) {
                (Some(on_wait), Some(wait)) => {
                    on_wait(Some(&wait));
                    (self.sleep)(Duration::from_secs_f64(delay));
                    on_wait(None);
                }
                _ => (self.sleep)(Duration::from_secs_f64(delay)),
            }
        }
        let (stop, text) = last;
        let what = if stop == Stop::NetworkFailed { "unreachable" } else { "still failing" };
        Err(Error::Stop(stop, format!("model API {what} after {MAX_ATTEMPTS} attempts: {text}")))
    }

    /// 重试没用的变成错误；等一会能好的返回响应体的前 300 字。
    fn refuse<'t>(&self, status: u16, headers: &[(String, String)], body: &'t str, url: &str) -> Result<&'t str> {
        let text = py::prefix(body, 300);
        let known = self.classify.as_ref().and_then(|classify| classify(status, body, headers, url));
        let (refusal, detail) = match known {
            Some(known) => known,
            None => match classify_status(status, text) {
                Ok(true) => return Ok(text),
                Ok(false) => {
                    let message = format!("model API HTTP {status}: {text}");
                    return Err(Error::Rejected { message, status, is_content: false });
                }
                Err(refusal) => (refusal, String::new()),
            },
        };
        let reason = if detail.is_empty() { text.to_owned() } else { format!("{detail} | {text}") };
        let stop = match refusal {
            Refusal::Quota => Stop::QuotaExhausted,
            Refusal::Auth => Stop::AuthFailed,
            Refusal::Model => Stop::ModelUnavailable,
            Refusal::Region => Stop::RegionUnsupported,
            Refusal::Content => {
                let message = format!("model API HTTP {status}: 内容审核未过 | {reason}");
                return Err(Error::Rejected { message, status, is_content: true });
            }
        };
        Err(Error::Stop(stop, format!("model API HTTP {status}: {reason}")))
    }
}
