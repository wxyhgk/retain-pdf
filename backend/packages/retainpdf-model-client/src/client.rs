//! 发一次对话请求：重试、限流退避、换掉服务商不认的字段、记账、写请求日志。
use crate::clock::{Clock, SystemClock};
use crate::connections::Connections;
use crate::error::{review_retry_delay, Error, Result, REVIEW_MAX_RETRIES, TRANSPORT_PHRASES};
use crate::executor::{ExecutorRoute, Unit};
use crate::plan::{check_request, Plan};
use crate::rejection::Incomplete;
use crate::settings::Settings;
use crate::{reply, say};
use retainpdf_json::{to_string, Style, Value};
use retainpdf_model_wire::{self as wire, Protocol};
use retainpdf_net::{decode, Cancel, Failure, Http, Request};
use retainpdf_py::{self as py, float_repr, strip};
use retainpdf_stage_base::events::Events;
use retainpdf_stage_base::upstream::llm_vendor_for_url;
use retainpdf_stage_base::upstream_wait::{error_code_from_body, vendor_for_base_url, Wait};
use retainpdf_stage_base::usage::{self, Ledger};
use retainpdf_translation_core::artifacts::{infer_stage_from_request_label, Outcome, RequestResult, RunDiagnostics};
use std::sync::Arc;
use std::time::Duration;

pub const DEFAULT_BASE_URL: &str = wire::DEFAULT_OPENAI_BASE_URL;
pub const DEFAULT_MODEL: &str = "deepseek-flash";
/// 限流一共最多等这么多秒。
const RATE_LIMIT_WAIT_MAX: f64 = 300.0;
const BACKOFF_MAX: f64 = 20.0;

/// 一次请求。
#[derive(Clone, Copy)]
pub struct Call<'a> {
    /// OpenAI Chat 的写法；图片用 [`wire::image_part`]。
    pub messages: &'a [Value],
    pub api_key: &'a str,
    pub model: &'a str,
    pub base_url: &'a str,
    pub temperature: f64,
    /// `response_format`，现成的在 [`crate::schemas`]。
    pub format: Option<&'a Value>,
    pub timeout_s: u64,
    /// 日志里的名字；用量记在哪个阶段也看它。
    pub label: &'a str,
    /// 不给是 2 次；断线、限流会在这之外再多试几次。
    pub max_attempts: Option<u32>,
    /// 空的照登记的连接。
    pub protocol: &'a str,
    pub thinking: &'a str,
    pub diagnostics: Option<&'a RunDiagnostics>,
    /// 走后端执行器时必须有，见 [`Client::scoped`]。
    pub unit: Option<&'a Unit>,
}

impl Default for Call<'_> {
    fn default() -> Self {
        Self {
            messages: &[],
            api_key: "",
            model: DEFAULT_MODEL,
            base_url: DEFAULT_BASE_URL,
            temperature: 0.2,
            format: None,
            timeout_s: 120,
            label: "",
            max_attempts: None,
            protocol: "",
            thinking: "",
            diagnostics: None,
            unit: None,
        }
    }
}

/// 一个进程一份，各线程共用。
pub struct Client {
    pub connections: Connections,
    pub settings: Settings,
    /// 不走 [`Client::request`]、自己发请求的（翻译 agent 直连 Anthropic）也用这几样。
    pub http: Arc<dyn Http>,
    pub clock: Arc<dyn Clock>,
    pub events: Events,
    pub cancel: Cancel,
    pub ledger: Ledger,
    pub(crate) executor: Option<ExecutorRoute>,
    /// OpenCode 靠它把一次运行的请求归到一起。
    pub(crate) session: String,
}

/// 一次没成。
struct Failed {
    error: Error,
    /// 连接都没建成，一个字节都没发出去，不会计费。
    never_left: bool,
    received: bool,
}

impl From<Error> for Failed {
    fn from(error: Error) -> Self {
        Self { error, never_left: false, received: true }
    }
}

impl From<py::Error> for Failed {
    fn from(error: py::Error) -> Self {
        Error::from(error).into()
    }
}

/// 这次没成以后。
enum Next {
    /// 换了字段，马上再发，不算一次重试。
    Reshaped,
    Wait(f64, &'static str),
}

pub(crate) fn cancelled() -> Error {
    Error::new("Cancelled", "cancelled")
}

impl Client {
    pub fn new(http: Arc<dyn Http>, settings: Settings) -> Self {
        Self {
            connections: Connections::default(),
            settings,
            http,
            clock: Arc::new(SystemClock::default()),
            events: Events::none(),
            cancel: Cancel::new(),
            executor: None,
            ledger: Ledger::default(),
            session: format!("retainpdf-{}", wire::dashed(&wire::random_hex())),
        }
    }

    pub fn with_clock(self, clock: Arc<dyn Clock>) -> Self {
        Self { clock, ..self }
    }

    /// 等限流时往阶段进度里报。
    pub fn with_events(self, events: Events) -> Self {
        Self { events, ..self }
    }

    pub fn with_ledger(self, ledger: Ledger) -> Self {
        Self { ledger, ..self }
    }

    /// 立起来以后，在等的、在收的请求都尽快停下，报 `Cancelled`。
    pub fn with_cancel(self, cancel: Cancel) -> Self {
        Self { cancel, ..self }
    }

    /// 请求交给后端的模型执行器发，见 [`ExecutorRoute::from_env`]。
    pub fn with_executor(self, executor: Option<ExecutorRoute>) -> Self {
        Self { executor, ..self }
    }

    pub fn uses_executor(&self) -> bool {
        self.executor.is_some()
    }

    /// 模型的 Key：直接给的，再看密钥文件和环境变量。走执行器时用不着，是空串。
    pub fn api_key(&self, explicit: &str, env_var: &str, is_required: bool) -> Result<String> {
        const FILE: &str = "deepseek.env";
        let env_var = if env_var.is_empty() { "DEEPSEEK_API_KEY" } else { env_var };
        if self.uses_executor() {
            return Ok(String::new());
        }
        let key = retainpdf_stage_base::secrets::get_secret(explicit, env_var, FILE)?;
        if is_required && key.is_empty() {
            let message = format!("Missing API key. Set {env_var}, scripts/.env/{FILE}, or pass --api-key.");
            return Err(Error::new("RuntimeError", message));
        }
        Ok(key)
    }

    /// 返回模型写的文字。
    ///
    /// 回答没写完（截断、被内容过滤）是带着半截文字的错误，见 [`Error::incomplete`]；请求太长见 [`Error::is_request_too_long`]。
    pub fn request(&self, call: &Call) -> Result<String> {
        if self.uses_executor() {
            return self.request_by_executor(call);
        }
        let mut plan = Plan::new(self, call)?;
        let rejected = call.diagnostics.and_then(|it| it.credential_rejection(call.base_url, call.api_key, call.model));
        if let Some(rejected) = rejected.map(Error::from) {
            let status = py::str(&rejected.http_status().into()).into_owned();
            self.log(call, || format!("skipped, API key already rejected by upstream in this run (HTTP {status})"));
            return Err(rejected.skipped_after_rejection());
        }
        let limit = call.max_attempts.filter(|count| *count > 0).unwrap_or(2);
        let mut retries = Retries { limit, waited: 0.0, first_failure: None };
        let mut attempt = 1;
        loop {
            let error = match self.attempt(&plan, attempt, retries.limit)? {
                Ok(content) => return Ok(content),
                Err(error) => error,
            };
            if let (Next::Wait(seconds, source), error) = self.next(&mut plan, &mut retries, attempt, error)? {
                self.log(call, || format!("retrying in {seconds:.2}s ({source})"));
                let _waiting = self.wait_scope(call, &error, seconds, source, attempt, retries.limit)?;
                self.clock.sleep(Duration::from_secs_f64(seconds), &self.cancel);
                if self.cancel.is_set() {
                    return Err(cancelled());
                }
                attempt += 1;
            }
        }
    }

    /// 审校、判断类的请求在 [`Client::request`] 之外再多试两次：断线、限流、5xx 才重试，Key、余额这类马上报错。
    /// 走执行器时只发一次，重试归它管。`what` 写进日志。
    pub fn retry_review<T>(&self, label: &str, what: &str, mut run: impl FnMut() -> Result<T>) -> Result<T> {
        let max_retries = if self.uses_executor() { 0 } else { REVIEW_MAX_RETRIES };
        for retry in 0.. {
            let error = match run() {
                Err(error) if error.is_non_retryable() => return Err(error.described()),
                Err(error) if retry < max_retries && error.is_transient() => error,
                result => return result,
            };
            let delay = error.retry_after().unwrap_or_else(|| review_retry_delay(retry, self.clock.random()));
            if !label.is_empty() {
                let (attempt, limit) = (retry + 1, max_retries + 1);
                say(&format!(
                    "{label}: {what} transient failure attempt {attempt}/{limit}, retrying in {delay:.2}s: {}: {error}",
                    error.kind()
                ));
            }
            self.clock.sleep(Duration::from_secs_f64(delay), &self.cancel);
            if self.cancel.is_set() {
                break;
            }
        }
        Err(cancelled())
    }

    fn log(&self, call: &Call, text: impl FnOnce() -> String) {
        if !call.label.is_empty() {
            say(&format!("{}: {}", call.label, text()));
        }
    }

    /// 发一次。外层的错误不归重试管（日志写不进去、叫停、回答的形状完全不对），里层的是服务商或网络的错。
    fn attempt(&self, plan: &Plan, attempt: u32, limit: u32) -> Result<std::result::Result<String, Error>> {
        let call = plan.call;
        let started = self.clock.now();
        let elapsed = || self.clock.now().saturating_sub(started).as_secs_f64();
        let elapsed_ms = || (elapsed() * 1000.0).round_ties_even() as u64;
        let mut entry = None;
        if let Some(diagnostics) = call.diagnostics {
            diagnostics.set_http_pool_settings(self.pool_size(diagnostics), self.settings.pool_max);
            let slot = diagnostics.limiter.acquire();
            let stage = infer_stage_from_request_label(call.label);
            let id = diagnostics.record_request_start(stage, call.label, call.timeout_s, attempt);
            // 没记下来就不能发
            if let Err(error) = diagnostics.record_request_dispatch(id, &plan.journal_key()) {
                let result = RequestResult { elapsed_ms: elapsed_ms(), error_class: "RequestJournalError", ..Default::default() };
                diagnostics.limiter.release(slot, result);
                diagnostics.record_request_end(id, result, None)?;
                return Err(error.into());
            }
            entry = Some((diagnostics, slot, id));
        }
        let finish = |result: RequestResult, outcome| -> Result<()> {
            let Some((diagnostics, slot, id)) = entry else { return Ok(()) };
            diagnostics.limiter.release(slot, result);
            Ok(diagnostics.record_request_end(id, result, Some(outcome))?)
        };
        self.log(call, || {
            let stream = if plan.stream { "True" } else { "False" };
            format!("http attempt {attempt}/{limit} -> {} {} timeout={}s stream={stream}", call.model, plan.endpoint, call.timeout_s)
        });
        let Failed { mut error, never_left, received } = match self.exchange(plan) {
            Ok(content) => {
                if !plan.with_temperature {
                    // 不带它真的成了，才说明是它的问题
                    self.connections.reject_temperature(call.base_url, call.model);
                }
                self.log(call, || format!("http ok in {:.2}s", elapsed()));
                finish(RequestResult { is_success: true, elapsed_ms: elapsed_ms(), ..Default::default() }, Outcome::Succeeded)?;
                return text_of(content).map(Ok);
            }
            Err(failed) => failed,
        };
        let is_expected = error.is_request() || error.is_value();
        let status = error.http_status().and_then(|status| u16::try_from(status).ok());
        let outcome = match () {
            () if !is_expected && received => Outcome::InvalidResponse,
            () if !is_expected => Outcome::Ambiguous,
            () if status.is_some() => Outcome::Rejected,
            () if error.is_value() => Outcome::InvalidResponse,
            () if never_left => Outcome::FailedNotSent,
            () => Outcome::Ambiguous,
        };
        if is_expected {
            error.info.tag(llm_vendor_for_url(wire::openai_base(call.base_url)).unwrap_or_default(), None, "");
        }
        let kind = error.kind().to_owned();
        finish(RequestResult { is_success: false, elapsed_ms: elapsed_ms(), status_code: status, error_class: &kind }, outcome)?;
        if !is_expected {
            return Err(error);
        }
        self.log(call, || format!("http failed attempt {attempt}/{limit} after {:.2}s: {kind}: {error}", elapsed()));
        if let Some(diagnostics) = call.diagnostics.filter(|_| error.is_credential_rejection()) {
            // 模型不可用只是这个模型的事，同一个 Key 的别的模型照常用
            let model = if error.is_model_unavailable() { call.model } else { "" };
            diagnostics.record_credential_rejection(call.base_url, call.api_key, model, (*error.info).clone());
        }
        Ok(Err(error))
    }

    fn pool_size(&self, diagnostics: &RunDiagnostics) -> usize {
        self.settings.pool_max.min(diagnostics.limiter.initial_limit().min(self.settings.pool_per_thread).max(1))
    }

    fn exchange(&self, plan: &Plan) -> std::result::Result<Value, Failed> {
        let call = plan.call;
        check_request(&plan.endpoint, &plan.headers).map_err(|error| Failed { received: false, ..error.into() })?;
        let timeout = Duration::from_secs(call.timeout_s);
        let request = Request {
            method: "POST",
            url: plan.endpoint.clone(),
            headers: plan.headers.clone(),
            body: Some(to_string(&plan.body, &Style::default()).into_bytes()),
            connect_timeout: timeout,
            read_timeout: timeout,
            direct: !self.settings.use_proxy,
        };
        let failed = |failure: Failure, streaming| {
            let never_left = matches!(failure, Failure::Dns(_) | Failure::Connect(_) | Failure::ConnectTimeout);
            let error = if failure == Failure::Cancelled { cancelled() } else { failure.of_model(&request, streaming).into() };
            Failed { error, never_left, received: streaming && plan.stream }
        };
        let mut response = self.http.send(&request, &self.cancel).map_err(|failure| failed(failure, false))?;
        if plan.stream && response.status < 400 {
            let streamed = reply::read_stream(&mut response).map_err(|failure| failed(failure, true))??;
            self.record_usage(plan, streamed.usage.as_ref())?;
            if let Some(incomplete) = Incomplete::chat(&streamed.finish_reason, streamed.content.clone()) {
                return Err(Error::incomplete_output(incomplete).into());
            }
            if strip(&streamed.content).is_empty() {
                return Err(Error::value("Stream response did not contain any content.").into());
            }
            return Ok(streamed.content.into());
        }
        let body = match response.read_all() {
            // 流式时状态码已经到了，读不到正文也照状态码处理
            Err(failure) if plan.stream && failure != Failure::Cancelled => {
                let error = failure.of_model(&request, true);
                let excerpt = format!("<failed to read response body: {}: {error}>", error.kind);
                return Err(plan.status_error(response, String::new(), Some(excerpt)).into());
            }
            read => read.map_err(|failure| failed(failure, true))?,
        };
        let content_type = response.header("Content-Type").to_owned();
        if response.status >= 400 {
            return Err(plan.status_error(response, decode(&content_type, &body), None).into());
        }
        let data = reply::json(&content_type, &body)?;
        Ok(reply::read_whole(plan.protocol, &data, |usage| self.record_usage(plan, usage))?)
    }

    fn record_usage(&self, plan: &Plan, usage: Option<&Value>) -> Result<()> {
        let call = plan.call;
        if let (Some(diagnostics), Some(usage)) = (call.diagnostics, usage) {
            diagnostics.record_token_usage(usage)?;
        }
        let place = usage::Call { model: call.model, base_url: call.base_url, protocol: plan.protocol.name(), request_label: call.label };
        Ok(self.ledger.record(usage.unwrap_or(&Value::Null), &place)?)
    }

    /// 没成以后怎么办：换字段、等一等再来，或者就此放弃。
    fn next(&self, plan: &mut Plan, retries: &mut Retries, attempt: u32, mut error: Error) -> Result<(Next, Error)> {
        if error.rejection().is_some() || error.is_request_too_long() {
            return Err(error);
        }
        if error.http_status() == Some(400) && self.reshape(plan, &error) {
            return Ok((Next::Reshaped, error));
        }
        let is_dns = is_dns_failure(&error);
        if is_dns {
            retries.limit = retries.limit.max(3);
        }
        let is_transport = is_transport(&error);
        if is_transport && !self.settings.recovery_time.is_zero() {
            let now = self.clock.now();
            let since = now.saturating_sub(*retries.first_failure.get_or_insert(now));
            if attempt < self.settings.recovery_attempts && since < self.settings.recovery_time {
                retries.limit = retries.limit.max(attempt + 1);
            }
        }
        if attempt >= retries.limit || !is_transport {
            return Err(error);
        }
        let status = error.http_status();
        let asked = error.retry_after().filter(|_| status == Some(429));
        let (seconds, source) = asked.map_or_else(|| (self.backoff(attempt), "backoff"), |seconds| (seconds, "retry_after"));
        if status == Some(429) {
            retries.waited += seconds;
            if retries.waited > RATE_LIMIT_WAIT_MAX {
                let waited = float_repr(retries.waited);
                let mut last = Error::new("HTTPError", format!("rate-limit wait budget exceeded ({waited}s > {RATE_LIMIT_WAIT_MAX}s)"));
                last.info.response = error.info.response.take();
                last.info.cause = Some(error.info);
                return Err(last);
            }
        }
        Ok((Next::Wait(seconds, source), error))
    }

    /// 400 多半是哪个字段不认：依次去掉 temperature、换思考字段、把 `json_schema` 退成 `json_object`。换了返回真。
    fn reshape(&self, plan: &mut Plan, error: &Error) -> bool {
        let call = plan.call;
        let text = error.info.response.as_ref().map_or("", |response| &response.body);
        let can_drop_temperature = plan.protocol != Protocol::OpenAi && plan.with_temperature && !plan.body["temperature"].is_null();
        if can_drop_temperature && wire::looks_like_temperature_rejection(text) {
            plan.with_temperature = false;
            self.log(call, || "temperature rejected after 400, retrying without it".into());
        } else if plan.thinking_at + 1 < plan.thinking.len()
            && (wire::looks_like_thinking_rejection(&error.info.message) || !plan.can_try_plain_json())
        {
            if wire::looks_like_thinking_rejection(&error.info.message) {
                // 确实在说思考字段才记住；无关的 400 也换一组试试，但不能从此不再关思考
                self.connections.reject_thinking(call.base_url, call.model, &plan.thinking[plan.thinking_at]);
            }
            plan.thinking_at += 1;
            let fields = to_string(&plan.thinking[plan.thinking_at].clone().into(), &Style::utf8(None));
            self.log(call, || format!("thinking fields rejected after 400, retrying with {fields}"));
        } else if plan.can_try_plain_json() {
            plan.has_tried_plain_json = true;
            plan.plain_json = true;
            self.log(call, || "response_format fallback json_schema -> json_object after 400".into());
        } else {
            return false;
        }
        // 消息第一次能拼出来，换了字段照样能
        plan.build().is_ok()
    }

    fn backoff(&self, attempt: u32) -> f64 {
        let base = 2f64.powi(attempt.saturating_sub(1).min(10) as i32).min(BACKOFF_MAX);
        (base + self.clock.random() * (base * 0.5).max(0.25)).min(BACKOFF_MAX)
    }

    /// 因为服务商忙在等时，往阶段进度里报一声；返回值丢掉时报等完了。
    fn wait_scope(&self, call: &Call, error: &Error, seconds: f64, source: &str, attempt: u32, limit: u32) -> Result<impl Drop> {
        let code = error.info.response.as_ref().map(|response| error_code_from_body(&response.body)).unwrap_or_default();
        let wait = Wait {
            provider: vendor_for_base_url(call.base_url),
            http_status: error.http_status().unwrap_or_default(),
            seconds,
            attempt: Some(attempt.into()),
            max_attempts: Some(limit.into()),
            code: &code,
            source,
        };
        Ok(self.events.upstream_wait("translation", &wait)?)
    }
}

struct Retries {
    limit: u32,
    /// 因为限流一共等了几秒。
    waited: f64,
    first_failure: Option<Duration>,
}

/// 模型回了 `null` 当空的；别的形状（有的中转回一串片段）用不了。
fn text_of(content: Value) -> Result<String> {
    match content {
        Value::String(text) => Ok(text.into()),
        Value::Null => Ok(String::new()),
        other => Err(Error::new("AttributeError", format!("'{}' object has no attribute 'strip'", py::type_name(&other)))),
    }
}

fn is_dns_failure(error: &Error) -> bool {
    let text = error.info.message.to_lowercase();
    let phrases = [
        "name resolution", "failed to resolve", "nodename nor servname provided", "no address associated with hostname",
        "getaddrinfo failed",
    ];
    phrases.iter().any(|phrase| text.contains(phrase))
}

/// 网络的错、限流、5xx，值得再发一次。和 [`Error::is_transient`] 不全一样：证书的错这里也重试。
fn is_transport(error: &Error) -> bool {
    if error.is_value() || error.is_non_retryable() {
        return false;
    }
    let text = error.info.message.to_lowercase();
    error.is_connection()
        || text.contains("overloaded")
        || TRANSPORT_PHRASES.iter().any(|phrase| text.contains(phrase))
        || if error.is_http() { matches!(error.http_status(), Some(408 | 429 | 500 | 502..=504 | 529)) } else { error.is_request() }
}
