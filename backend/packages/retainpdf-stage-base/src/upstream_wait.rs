//! 服务商限流等待：请求因为 429、529、503 在退避时，在阶段进度里报一声「在等」，等完再报一声。
//!
//! 同一大阶段的并发等待合成一对事件：第一个开始等的发开始，全部等完才发结束，见 [`crate::events`]。
//! 重试与否、等多久由调用方决定。
use crate::events::Events;
use crate::time::{micros, to_millis};
use crate::upstream::{vendor_for_host, CUSTOM_VENDOR};
use crate::url::hostname;
use crate::{say, Error, Result};
use retainpdf_json::{Object, Value};
use retainpdf_py::{is_int, round};
use std::time::SystemTime;

/// 这个状态码算哪种「服务商忙」；别的 5xx、超时照旧重试但不报等待，是 `None`。
pub fn wait_reason(http_status: i64) -> Option<&'static str> {
    match http_status {
        429 => Some("rate_limited"),
        529 => Some("overloaded"),
        503 => Some("unavailable"),
        _ => None,
    }
}

/// 等待信息里写的翻译服务商，认不出是 `custom`。和 [`crate::upstream::llm_vendor_for_url`] 不一样：
/// 地址要带 `https://`，`api.z.ai` 不算智谱。
pub fn vendor_for_base_url(base_url: &str) -> &'static str {
    let host = hostname(retainpdf_py::strip(base_url)).unwrap_or_default();
    vendor_for_host(&host).filter(|_| !host.ends_with("z.ai")).unwrap_or(CUSTOM_VENDOR)
}

/// 一次退避等待。
#[derive(Clone, Copy, Debug, Default)]
pub struct Wait<'a> {
    /// 服务商编号，空的当 `custom`。
    pub provider: &'a str,
    pub http_status: i64,
    pub seconds: f64,
    pub attempt: Option<i64>,
    pub max_attempts: Option<i64>,
    /// 服务商自己的错误码。
    pub code: &'a str,
    /// 等多久是谁说的，如 `retry_after`。
    pub source: &'a str,
}

impl Wait<'_> {
    /// 写进事件的等待信息。等的时间长到日期放不下时报 `OverflowError`。
    pub fn info(&self, now: SystemTime) -> Result<Object> {
        let optional = |text: &str| (!text.is_empty()).then(|| text.to_owned());
        let seconds = retainpdf_py::max(0.0, self.seconds);
        let started = micros(now);
        if seconds.is_infinite() {
            return Err(Error::overflow("cannot convert float infinity to integer"));
        }
        // 9999 年底
        let until = (seconds < 253_402_300_800.0)
            .then(|| started + seconds.trunc() as i64 * 1_000_000 + (seconds.fract() * 1e6).round_ties_even() as i64)
            .filter(|until| *until < 253_402_300_800_000_000)
            .ok_or_else(|| Error::overflow("date value out of range"))?;
        Ok([
            ("provider", Value::from(if self.provider.is_empty() { "custom" } else { self.provider })),
            ("http_status", self.http_status.into()),
            ("reason", wait_reason(self.http_status).into()),
            ("code", optional(self.code).into()),
            ("retry_after_s", round(seconds, 3).into()),
            ("wait_source", optional(self.source).into()),
            ("attempt", self.attempt.into()),
            ("max_attempts", self.max_attempts.into()),
            ("started_at", to_millis(started).into()),
            ("until", to_millis(until).into()),
        ]
        .into_iter()
        .collect())
    }
}

/// 还在等；丢掉就报「等完了」，中途出错、被取消也一样。
#[must_use]
pub struct WaitScope {
    events: Events,
    /// 报过开始的才有。
    user_stage: Option<String>,
}

impl Drop for WaitScope {
    fn drop(&mut self) {
        if let Some(user_stage) = self.user_stage.take() {
            self.events.end_upstream_wait(&user_stage);
        }
    }
}

impl Events {
    /// 报「开始等」。返回真表示记上了，之后要调 [`Events::end_upstream_wait`]。报不出去只写一行日志，不影响请求。
    pub fn begin_upstream_wait(&self, user_stage: &str, info: &Object) -> bool {
        let (Some(writer), Some(status)) = (self.writer(), info.get("http_status").and_then(Value::as_i64)) else {
            return false;
        };
        if wait_reason(status).is_none() {
            return false;
        }
        let message = format!(
            "服务商限流，等待中（{} HTTP {status}，约 {:.0} 秒后重试）",
            info.get("provider").map(retainpdf_py::str).unwrap_or_default(),
            info.get("retry_after_s").and_then(Value::as_f64).unwrap_or_default(),
        );
        writer.begin_wait(user_stage, info, &message).map_err(report).is_ok()
    }

    pub fn end_upstream_wait(&self, user_stage: &str) {
        if let Some(writer) = self.writer() {
            _ = writer.end_wait(user_stage, "服务商限流等待结束，继续请求").map_err(report);
        }
    }

    /// 把一次退避等待包起来：限流类状态码现在报开始，返回值丢掉时报结束；别的状态码什么都不做。
    pub fn upstream_wait(&self, user_stage: &str, wait: &Wait) -> Result<WaitScope> {
        let reported = wait_reason(wait.http_status).is_some()
            && self.begin_upstream_wait(user_stage, &wait.info(SystemTime::now())?);
        Ok(WaitScope { events: self.clone(), user_stage: reported.then(|| user_stage.to_owned()) })
    }
}

fn report(error: Error) {
    say(&format!("upstream wait report failed: {}: {error}", error.kind));
}

/// 上游错误体里的短错误码（`error.code` → `error.type` → 顶层 `code`、`type`），没有是空串。
/// 和 [`crate::upstream::provider_error_code`] 不一样：不认 `errorCode`，`0` 也算，超过 64 字的不要。
pub fn error_code_from_body(text: &str) -> String {
    let Ok(body) = retainpdf_json::parse(text) else { return String::new() };
    let error = &body["error"];
    // 顶层 `type` 写着 error 的不是错误码。
    let top_type = if body["type"].as_str() == Some("error") { &Value::Null } else { &body["type"] };
    let is_code = |value: &&Value| value.as_str().is_some() || (is_int(value) && value.as_bool().is_none());
    let codes = [&error["code"], &error["type"], &body["code"], top_type].into_iter().filter(is_code);
    let code = codes
        .map(|value| retainpdf_py::strip(&retainpdf_py::str(value)).to_owned())
        .find(|code| !code.is_empty() && code.chars().count() <= 64);
    code.unwrap_or_default()
}
