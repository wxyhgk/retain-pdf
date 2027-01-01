//! 请求交给后端的模型执行器发：服务商、Key、重试都由它管，这里只交活、等结果。
//!
//! 每次请求的编号由翻译单元定，断了重来还是同一个，执行器不会替我们付两次钱。所以一个单元只许问两次
//! （第一次、内容不合格再修一次），哪个单元失败了就整份停下，不能改由自己直接发。
use crate::client::{cancelled, Call, Client};
use crate::error::{Error, Result, REGION_FAILURE_SUGGESTION, REGION_FAILURE_SUMMARY};
use retainpdf_model_wire::rejection::{IncompleteKind, Rejection, RejectionKind};
use retainpdf_json::{array, object, to_string, Object, Style, Value};
use retainpdf_model_wire::{image_url, is_type, merge_system, without_length_caps, IMAGE_TYPES};
use retainpdf_net::{Failure, Request, Url};
use retainpdf_py::{float_or_zero, int_or, items_or_empty, str as py_str, str_or_empty, strip, truthy, Py};
use retainpdf_stage_base::upstream_wait::Wait;
use retainpdf_translation_core::engine;
use retainpdf_translation_core::hash::sha256;
use std::collections::BTreeSet;
use std::net::IpAddr;
use std::sync::atomic::{AtomicU32, Ordering};
use std::sync::{Mutex, MutexGuard, PoisonError};
use std::time::{Duration, SystemTime};

const POLL_EVERY: Duration = Duration::from_millis(150);

/// 执行器在哪、凭什么问它。
pub struct ExecutorRoute {
    requests_url: String,
    capability: String,
    /// 一次请求最多等多久。
    deadline: Duration,
    latch: Mutex<Latch>,
}

/// 第一次失败；记下以后不再发新的。
#[derive(Default)]
struct Latch {
    failure: Option<Error>,
    members: BTreeSet<String>,
    /// 失败的请求不属于哪个块，整份都算。
    is_unscoped: bool,
}

/// 一个翻译单元：编号由内容定，次数有限。
#[derive(Debug)]
pub struct Unit {
    identity: String,
    members: Vec<String>,
    requests: AtomicU32,
}

impl Unit {
    fn new(kind: &str, identities: Value, members: Vec<String>) -> Self {
        let style = Style { sort_keys: true, separators: Style::COMPACT, ..Style::utf8(None) };
        Self { identity: sha256(to_string(&array![kind, identities], &style)), members, requests: AtomicU32::new(0) }
    }

    fn requests(&self) -> u32 {
        self.requests.load(Ordering::Relaxed)
    }
}

/// 翻一批的结果：都好了，或者有几个块要重来。
#[derive(Clone, Debug)]
pub enum Translated {
    All(Object),
    /// 收下的，和要重来的块。
    Part(Object, Vec<Value>),
}

fn executor_error(message: impl Into<String>) -> Error {
    Error::new("ExecutorError", message)
}

fn unavailable(message: impl Into<String>) -> Error {
    Error::new("ExecutorUnavailable", message)
}

impl ExecutorRoute {
    /// 没开是 `None`；开了而别的没配全是错误，不会退回自己直接发。
    pub fn from_env() -> Result<Option<Self>> {
        Self::from_vars(|name| std::env::var(name).ok())
    }

    pub fn from_vars(var: impl Fn(&str) -> Option<String>) -> Result<Option<Self>> {
        if engine::Executor::from_vars(&var)?.is_none() {
            return Ok(None);
        }
        let route = || {
            let seconds = var("RETAIN_MODEL_WAIT_SECONDS").unwrap_or_else(|| "240".into());
            let seconds = retainpdf_py::float(&seconds.into()).ok()?;
            Self::new(&var("RETAIN_MODEL_EXECUTOR_URL")?, &var("RETAIN_MODEL_JOB_ID")?, &var("RETAIN_MODEL_CAPABILITY")?, seconds)
        };
        let incomplete = || executor_error("Rust model worker configuration is incomplete; direct fallback is disabled");
        route().ok_or_else(incomplete).map(Some)
    }

    /// 只认本机的地址：`capability` 能让执行器花用户的钱。
    fn new(api_url: &str, job_id: &str, capability: &str, seconds: f64) -> Option<Self> {
        let url = Url::parse(api_url).ok()?;
        let is_local = url.host().parse::<IpAddr>().is_ok_and(|ip| ip.is_loopback()) && url.port().is_ok();
        let is_origin = url.scheme == "http" && matches!(url.path, "" | "/") && !api_url.contains(['@', '?', '#']);
        let is_token = capability.len() == 64 && capability.bytes().all(|byte| matches!(byte, b'a'..=b'f' | b'0'..=b'9'));
        let is_id = !job_id.is_empty()
            && job_id.len() <= 160
            && job_id.bytes().all(|byte| byte.is_ascii_alphanumeric() || b"_.:-".contains(&byte));
        (is_local && is_origin && is_token && is_id && (1.0..=3600.0).contains(&seconds)).then(|| Self {
            requests_url: format!("{}/api/v1/internal/model/jobs/{job_id}/requests", api_url.trim_end_matches('/')),
            capability: capability.into(),
            deadline: Duration::from_secs_f64(seconds),
            latch: Mutex::default(),
        })
    }

    fn latch(&self) -> MutexGuard<'_, Latch> {
        self.latch.lock().unwrap_or_else(PoisonError::into_inner)
    }

    /// 记下第一次失败。
    fn fail(&self, error: Error, unit: Option<&Unit>) -> Error {
        let mut latch = self.latch();
        let is_first = latch.failure.is_none();
        latch.failure.get_or_insert_with(|| error.clone());
        match unit.filter(|unit| !unit.members.is_empty()) {
            Some(unit) => latch.members.extend(unit.members.iter().cloned()),
            None => latch.is_unscoped |= is_first,
        }
        error
    }

    fn check(&self) -> Result<()> {
        self.latch().failure.clone().map_or(Ok(()), Err)
    }
}

/// 块的编号，续段组带上各个成员。
fn member_ids(items: &[Value]) -> Result<Vec<String>> {
    let mut ids = BTreeSet::new();
    for item in items {
        let id = item.trimmed("item_id")?;
        if id.is_empty() {
            return Err(executor_error("translation unit is missing a stable item ID"));
        }
        ids.insert(id);
        if let Some(members) = item.find("translation_unit_member_ids")? {
            ids.extend(retainpdf_py::items(members)?.iter().filter(|id| truthy(id)).map(|id| py_str(id).into_owned()));
        }
    }
    Ok(ids.into_iter().collect())
}

impl Client {
    /// 有单元失败过就报那次的错。没走执行器时总是好的，下面几个也一样。
    pub fn check_executor(&self) -> Result<()> {
        self.executor.as_ref().map_or(Ok(()), ExecutorRoute::check)
    }

    /// 这批块里有没有失败的。
    pub fn check_batch(&self, items: &[Value]) -> Result<()> {
        let Some(executor) = &self.executor else { return Ok(()) };
        let members = member_ids(items)?;
        let latch = executor.latch();
        let is_failed = latch.is_unscoped || members.iter().any(|id| latch.members.contains(id));
        latch.failure.clone().filter(|_| is_failed).map_or(Ok(()), Err)
    }

    /// 不是翻某个块的请求（领域识别、续段判断……）：`kind`、`identities` 要每次运行都一样。
    pub fn scoped<T>(&self, kind: &str, identities: Value, run: impl FnOnce(Option<&Unit>) -> Result<T>) -> Result<T> {
        self.in_unit(None, kind, identities, Vec::new(), run)
    }

    /// 已经在一个单元里就接着用它的次数。
    fn in_unit<T>(
        &self, outer: Option<&Unit>, kind: &str, identities: Value, members: Vec<String>,
        run: impl FnOnce(Option<&Unit>) -> Result<T>,
    ) -> Result<T> {
        let Some(executor) = &self.executor else { return run(None) };
        executor.check()?;
        if outer.is_some() {
            return run(outer);
        }
        let unit = Unit::new(kind, identities, members);
        run(Some(&unit)).map_err(|error| if error.is_executor() { executor.fail(error, Some(&unit)) } else { error })
    }

    /// 翻几个块。走执行器时这是一个单元：回答不合格再问一次，只问没译成的，再不行就整份停下，
    /// 不能换个编号从头再花一遍钱。没走执行器时就是 `run(items, None)`。
    pub fn translate_unit(
        &self, outer: Option<&Unit>, items: &[Value], mut run: impl FnMut(&[Value], Option<&Unit>) -> Result<Translated>,
    ) -> Result<Translated> {
        let Some(executor) = &self.executor else { return run(items, None) };
        let members = member_ids(items)?;
        self.in_unit(outer, "translation", members.clone().into(), members, |unit| {
            let asked = || unit.map_or(0, Unit::requests);
            let (mut accepted, mut left) = (Object::new(), items.to_vec());
            for _ in 0..2 {
                let before = asked();
                match run(&left, unit) {
                    Ok(Translated::All(result)) => {
                        retainpdf_model_wire::extend(&mut accepted, &result);
                        return Ok(Translated::All(accepted));
                    }
                    Ok(Translated::Part(result, retry)) => {
                        retainpdf_model_wire::extend(&mut accepted, &result);
                        left = retry;
                    }
                    Err(error) if error.is_value() => {}
                    Err(error) => return Err(error),
                }
                if asked() == before || asked() >= 2 {
                    break;
                }
            }
            Err(executor.fail(executor_error("translation content validation failed within the bounded repair budget"), unit))
        })
    }

    pub(crate) fn request_by_executor(&self, call: &Call) -> Result<String> {
        let Some(executor) = &self.executor else { return Err(executor_error("model executor is not configured")) };
        if !accepts_images(call.messages)? {
            return Err(Error::value("model executor accepts at most 4 data-URL images (png/jpeg/webp/gif) in user messages"));
        }
        executor.check()?;
        let Some(unit) = call.unit else {
            return Err(executor.fail(executor_error("model call has no explicit stable unit scope"), None));
        };
        let purpose = match unit.requests() {
            0 => "primary",
            1 => "repair",
            _ => return Err(executor.fail(executor_error("translation unit exhausted its primary/repair budget"), Some(unit))),
        };
        unit.requests.fetch_add(1, Ordering::Relaxed);
        let operation = format!("{}.{purpose}", unit.identity);
        let payload = object! {
            "operation_id" => operation.as_str(),
            "unit_id" => unit.identity.as_str(),
            "messages" => merge_system(call.messages),
            "purpose" => purpose,
            "temperature" => call.temperature,
            "max_tokens" => Value::Null,
            // 执行器遇到 400 不会换个写法再发，长度上限先不带
            "response_format" => call.format.map(without_length_caps).unwrap_or_default(),
        };
        // 限流等待只报一次开始、一次结束
        let mut is_waiting = false;
        let done = self.run_operation(executor, &operation, &unit.identity, payload, &mut is_waiting);
        if is_waiting {
            self.events.end_upstream_wait("translation");
        }
        done.map_err(|error| if error.is_executor() { executor.fail(error, Some(unit)) } else { error })
    }

    /// 交一次活，然后问到有结果为止。
    fn run_operation(
        &self, executor: &ExecutorRoute, id: &str, unit_id: &str, payload: Value, is_waiting: &mut bool,
    ) -> Result<String> {
        let started = self.clock.now();
        let mut operation = self.ask_executor(executor, "POST", "", Some(payload))?;
        loop {
            self.report_wait(&operation, is_waiting);
            if operation["operation_id"].as_str() != Some(id) || operation["unit_id"].as_str() != Some(unit_id) {
                return Err(unavailable("executor receipt identity mismatch"));
            }
            match operation["status"].as_str().unwrap_or_default() {
                "succeeded" => {
                    let content = operation["result"]["content"].as_str().filter(|content| !strip(content).is_empty());
                    let empty = || Error::new("AmbiguousModelRequest", "executor returned an empty completed response");
                    return content.map(str::to_owned).ok_or_else(empty);
                }
                state @ ("ambiguous" | "failed" | "cancelled") => return Err(operation_error(state, &operation)),
                "queued" | "running" => {}
                _ => return Err(unavailable("unknown executor operation state")),
            }
            if self.clock.now().saturating_sub(started) >= executor.deadline {
                return Err(unavailable("local wait deadline reached; inspect the existing operation before retrying"));
            }
            self.clock.sleep(POLL_EVERY, &self.cancel);
            operation = self.ask_executor(executor, "GET", &format!("/{id}"), None)?;
        }
    }

    fn ask_executor(&self, executor: &ExecutorRoute, method: &'static str, suffix: &str, payload: Option<Value>) -> Result<Value> {
        let mut headers = vec![("Authorization", format!("Bearer {}", executor.capability))];
        headers.extend(payload.is_some().then(|| ("Content-Type", "application/json".to_owned())));
        let request = Request {
            method,
            url: format!("{}{suffix}", executor.requests_url),
            headers,
            body: payload.map(|payload| to_string(&payload, &Style::default()).into_bytes()),
            connect_timeout: Duration::from_secs(2),
            read_timeout: Duration::from_secs(5),
            direct: true,
        };
        let sent = self.http.send(&request, &self.cancel).and_then(|mut response| {
            let body = response.read_all()?;
            Ok((response.status, response.header("Content-Type").to_owned(), body))
        });
        let (status, content_type, body) = sent.map_err(|failure| match failure {
            Failure::Cancelled => cancelled(),
            _ => unavailable("local executor response unavailable; retain the same operation ID"),
        })?;
        match status {
            200..=299 => crate::reply::json(&content_type, &body)
                .ok()
                .filter(|receipt| receipt.as_object().is_some())
                .ok_or_else(|| unavailable("invalid local executor receipt")),
            401 | 403 => Err(executor_error("worker capability expired or rejected")),
            409 => Err(executor_error("executor conflict or paused job; manual recovery required")),
            status => Err(unavailable(format!("local executor HTTP {status}"))),
        }
    }

    /// 执行器在等服务商限流时，状态里带着 `upstream_wait`。
    fn report_wait(&self, operation: &Value, is_waiting: &mut bool) {
        let wait = &operation["upstream_wait"];
        let is_limited = wait.as_object().is_some();
        if is_limited && !*is_waiting {
            *is_waiting = self.begin_wait(wait).unwrap_or(false);
        } else if !is_limited && *is_waiting {
            *is_waiting = false;
            self.events.end_upstream_wait("translation");
        }
    }

    fn begin_wait(&self, wait: &Value) -> Result<bool> {
        let count = |key: &str| if wait[key].is_null() { Ok(None) } else { retainpdf_py::int(&wait[key]).map(|count| count.as_i64()) };
        let info = Wait {
            provider: &str_or_empty(&wait["provider"]),
            http_status: int_or(&wait["http_status"], 429)?.as_i64().unwrap_or_default(),
            seconds: float_or_zero(&wait["retry_after_s"])?,
            attempt: count("attempt")?,
            max_attempts: count("max_attempts")?,
            code: &str_or_empty(&wait["code"]),
            source: &str_or_empty(&wait["wait_source"]),
        };
        Ok(self.events.begin_upstream_wait("translation", &info.info(SystemTime::now())?))
    }
}

/// 没成的操作 → 错误。`error_code` 是执行器按状态码、业务码认出来的，不含响应体和 Key。
fn operation_error(state: &str, operation: &Value) -> Error {
    let receipt = &operation["result"];
    let (status, code) = (&receipt["upstream_status"], &receipt["upstream_code"]);
    let status_number = status.as_i64().filter(|_| status.as_bool().is_none());
    let error_code = str_or_empty(&operation["error_code"]);
    let known = |kind: &str, failure: &str, reason: &str| {
        let upstream = match truthy(status) && truthy(code) {
            true => format!("HTTP {}，业务码 {}，", py_str(status), py_str(code)),
            false => String::new(),
        };
        let mut error = Error::new(kind, format!("{reason}（{upstream}error_code={error_code}）；已停止，不再重试"));
        error.info.failure_code = failure.into();
        error.info.status_code = status_number;
        error.info.provider_code = str_or_empty(code).into();
        error
    };
    let mut error = match (state, &*error_code) {
        ("ambiguous", _) => Error::new("AmbiguousModelRequest", "upstream result unknown; manual retry may incur duplicate billing"),
        ("failed", "content_rejected") => {
            let message = format!(
                "内容审核未过（HTTP {}，业务码 {}，error_code={error_code}）；这一块保留原文，不再重试",
                py_str(status),
                py_str(code)
            );
            let code = str_or_empty(code);
            let rejection = Rejection {
                kind: RejectionKind::Content,
                provider: str_or_empty(&receipt["upstream_provider"]).into(),
                code: if code.is_empty() { "content_rejected".into() } else { code.into() },
                reason: "内容审核未过",
                http_status: status_number,
            };
            Error::rejected(message, rejection)
        }
        ("failed", "output_incomplete") => {
            let reason = str_or_empty(&receipt["finish_reason"]);
            let label = IncompleteKind::of_finish_reason(&reason).unwrap_or(IncompleteKind::Other).label();
            let shown = if reason.is_empty() { "?" } else { &reason };
            let message = format!("模型回答不完整（finish_reason={shown}：{label}），半截译文不收；已停止，不再重试");
            let mut error = Error::new("ExecutorOutputIncomplete", message);
            error.info.failure_summary = "模型回答不完整（输出到上限被截断或被内容过滤），Rust 执行器没有收下半截译文".into();
            error
        }
        ("failed", "request_too_long") => {
            let or = |value: &Value, other: &str| if truthy(value) { py_str(value).into_owned() } else { other.to_owned() };
            let message = format!(
                "单次请求太长（HTTP {}，{}），超过模型上下文或请求体上限；不是配置错误，已停止，不再重试",
                or(status, "?"),
                or(code, "request_too_long")
            );
            let mut error = Error::new("ExecutorRequestTooLong", message);
            error.info.failure_summary = "单次请求太长，超过了模型的上下文或请求体上限".into();
            error.info.failure_suggestion = "在设置里调小每批的块数，或换上下文更长的模型后重试。".into();
            error.info.status_code = status_number;
            error.info.provider_code = str_or_empty(code).into();
            error
        }
        ("failed", "quota_exhausted") => {
            known("ExecutorQuotaExhausted", "upstream_quota_exhausted", "上游账户余额或额度不足（Rust 执行器按状态码和业务码判断）")
        }
        ("failed", "payment_required") => known("ExecutorQuotaExhausted", "upstream_quota_exhausted", "上游账户余额不足（HTTP 402）"),
        ("failed", "authentication_failed") => {
            known("ExecutorAccessDenied", "auth_failed", "上游拒绝了这个 API Key（鉴权失败，或套餐不能用这个模型）")
        }
        ("failed", "model_unavailable") => known(
            "ExecutorModelUnavailable",
            "upstream_model_unavailable",
            "翻译模型不可用：模型名写错、这个 Key 没开通该模型，或接口地址写错",
        ),
        ("failed", "region_unsupported") => {
            let reason = "翻译服务商不支持当前所在地区（换 Key 没用，请换网络或换服务商）";
            let mut error = known("ExecutorRegionUnsupported", "upstream_region_unsupported", reason);
            error.info.failure_summary = REGION_FAILURE_SUMMARY.into();
            error.info.failure_suggestion = REGION_FAILURE_SUGGESTION.into();
            error
        }
        _ => {
            let mut error = executor_error(format!("model operation {state}; no automatic upstream retry"));
            // 上游拒了请求：带上状态码，任务失败归到「请求不对」
            error.info.status_code = status_number.filter(|status| state == "failed" && (400..500).contains(status));
            error
        }
    };
    let code = code.as_str().unwrap_or_default();
    if status_number.is_some() || !code.is_empty() {
        let provider = receipt["upstream_provider"].as_str().filter(|provider| !provider.is_empty());
        error.info.tag(provider.unwrap_or("custom"), status_number, code);
    }
    error
}

/// 执行器只收用户消息里的 data URL 图，一次最多 4 张；没有图当然收。
fn accepts_images(messages: &[Value]) -> Result<bool> {
    let mut count = 0;
    for message in messages.iter().filter(|message| message["content"].as_array().is_some()) {
        for part in items_or_empty(&message["content"])?.iter().filter(|part| is_type(part, "image_url")) {
            let url = image_url(part)?;
            let is_known = IMAGE_TYPES.iter().any(|kind| url.starts_with(&format!("data:{kind};base64,")));
            if message["role"].as_str() != Some("user") || !is_known {
                return Ok(false);
            }
            count += 1;
        }
    }
    Ok(count <= 4)
}
