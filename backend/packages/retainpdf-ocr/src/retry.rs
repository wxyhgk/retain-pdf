//! 发请求、退避重试。报错文字里只有方法、去掉查询串的地址、状态码：签名地址、响应体、Key 都不进日志。
use crate::http::{Reply, Request};
use crate::{Error, Job, Result};
use retainpdf_py::{is_digits, strip};
use retainpdf_stage_base::error::{ErrorInfo, Response};
use retainpdf_stage_base::upstream_wait::{error_code_from_body, Wait};
use std::collections::hash_map::RandomState;
use std::hash::{BuildHasher, Hasher};
use std::time::Duration;

/// 一次请求里，429 总共最多等这么多秒。
const RATE_LIMIT_BUDGET: f64 = 300.0;

/// 怎么重试。
#[derive(Clone, Copy)]
pub struct Retry<'a> {
    pub attempts: i64,
    /// 第一次退避几秒，之后翻倍，最多 30 秒。
    pub backoff: f64,
    /// 日志里的名字。
    pub label: &'a str,
    /// 服务商编号；限流等待报进阶段进度。下载图片、源文件的留空，不报。
    pub provider: &'a str,
    /// 状态码本来该重试，但响应体说明重试也没用。
    pub gives_up: fn(&Reply) -> bool,
}

impl Retry<'_> {
    /// 下载签名地址上的文件。
    pub fn download(label: &str) -> Retry<'_> {
        Retry { attempts: 3, backoff: 0.5, label, provider: "", gives_up: |_| false }
    }
}

/// 只留协议、主机、路径；有查询串、片段的后面写明去掉了。
pub fn loggable_url(url: &str) -> String {
    let cut = url.find(['?', '#']);
    let (base, rest) = url.split_at(cut.unwrap_or(url.len()));
    let base = match base.split_once("://") {
        Some((scheme, rest)) => {
            let (host, path) = rest.split_at(rest.find('/').unwrap_or(rest.len()));
            format!("{}://{}{path}", scheme.to_lowercase(), host.rsplit('@').next().unwrap_or_default())
        }
        None => base.into(),
    };
    if rest.trim_matches(['?', '#']).is_empty() { base } else { format!("{base}?…redacted…") }
}

fn response_of(reply: &Reply) -> Response {
    Response { status: Some(reply.status.into()), url: reply.url.clone(), headers: reply.headers.clone(), body: reply.text() }
}

/// 0 到 1 之间的随机数。
fn random() -> f64 {
    RandomState::new().build_hasher().finish() as f64 / u64::MAX as f64
}

/// 失败时：
/// - `HTTPError`（带 `response`）：不重试的状态码，或者 `gives_up`；
/// - `RetainNetworkError`、`RetainRateLimitError`（带 `status_code`、`last_response`）：重试用完了；
/// - 别的名字：不该重试的连接问题，见 [`crate::http::Broken`]。
pub fn send(job: &Job, request: &Request, retry: &Retry) -> Result<Reply> {
    let url = loggable_url(request.url);
    let (label, attempts) = (retry.label, retry.attempts);
    let mut limited = 0.0;
    let mut attempt = 1;
    loop {
        let sent = job.http.send(request);
        let (kind, reply) = match sent {
            Ok(reply) if !(400..600).contains(&reply.status) => return Ok(reply),
            Ok(reply) => ("HTTPError", Ok(reply)),
            Err(broken) => (broken.kind, Err(broken)),
        };
        let status = reply.as_ref().ok().map(|reply| i64::from(reply.status));
        let shown = status.map_or_else(String::new, |status| status.to_string());
        let summary = format!("{kind} status={shown} method={} url={url}", request.method);
        let is_retryable = match &reply {
            Ok(reply) => matches!(reply.status, 408 | 429 | 500 | 502 | 503 | 504) && !(retry.gives_up)(reply),
            Err(broken) => broken.is_retryable(),
        };
        let last = reply.as_ref().ok().map(response_of);
        if !is_retryable {
            return Err(ErrorInfo { response: last, ..ErrorInfo::new(kind, summary) }.into());
        }
        let exhausted = |kind: &str, message: String| -> Error {
            ErrorInfo { status_code: status, last_response: last.clone(), ..ErrorInfo::new(kind, message) }.into()
        };
        if attempt >= attempts {
            return Err(if status == Some(429) {
                let message = format!("{label} rate limited after {attempts} attempts (HTTP 429): {url}");
                exhausted("RetainRateLimitError", message)
            } else {
                let message = format!("{label} network request failed after {attempts} attempts: {summary}");
                exhausted("RetainNetworkError", message)
            });
        }
        let asked = reply.as_ref().map_or("", |reply| strip(reply.header("Retry-After")));
        let is_asked = is_digits(asked);
        let seconds = if is_asked {
            retainpdf_py::float(&asked.into())?.max(1.0)
        } else {
            let backoff = (retry.backoff * 2f64.powi(attempt as i32 - 1)).min(30.0);
            backoff + random() * (backoff * 0.25).max(0.1)
        };
        if status == Some(429) {
            limited += seconds;
            if limited > RATE_LIMIT_BUDGET {
                let message = format!("{label} rate limited (HTTP 429): retry-after budget exceeded for {url}");
                return Err(exhausted("RetainRateLimitError", message));
            }
        }
        job.log.say(&format!(
            "{label} request retry {attempt}/{attempts} method={} url={url} error={summary}; sleep={seconds:.2}s",
            request.method
        ));
        let code = last.as_ref().map(|last| error_code_from_body(&last.body)).unwrap_or_default();
        let wait = Wait {
            provider: retry.provider,
            http_status: status.unwrap_or(0),
            seconds,
            attempt: Some(attempt),
            max_attempts: Some(attempts),
            code: &code,
            source: if is_asked { "retry_after" } else { "backoff" },
        };
        let waiting = if retry.provider.is_empty() { None } else { Some(job.events.upstream_wait("ocr", &wait)?) };
        job.clock.sleep(Duration::try_from_secs_f64(seconds).unwrap_or(Duration::MAX));
        drop(waiting);
        attempt += 1;
    }
}
