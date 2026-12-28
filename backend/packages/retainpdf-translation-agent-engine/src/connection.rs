//! agent 发请求走哪条路：登记成 OpenAI 两种协议的走共用请求层，别的直接发 Anthropic Messages。
use crate::openai;
use retainpdf_json::Value;
use retainpdf_model_client::{classify_for_agent, Client, Error, Result};
use retainpdf_model_wire::{setting_candidates, Protocol};
use retainpdf_net::Failure;
use retainpdf_py::strip;
use retainpdf_stage_base::upstream_wait::{vendor_for_base_url, Wait};
use retainpdf_translation_agent::http::{self, Messages, Refusal};
use retainpdf_translation_agent::{self as agent, Stop};
use retainpdf_translation_workflow::engine::Endpoint;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Mutex, PoisonError};

/// 没登记的当 Anthropic。
pub fn is_anthropic(client: &Client, endpoint: &Endpoint) -> bool {
    client.connections.registered(&endpoint.base_url, &endpoint.model).is_none_or(|profile| profile.protocol == Protocol::Anthropic)
}

/// 初译、重翻的思考档位，和普通翻译同一套换算；`None` 不发这个字段。
///
/// 自动和关掉在 claude-haiku-5-5 上都是 low：2026-10-31 论文 16 页各两遍，low 和 medium 公式外露、漏交都是 0，输出少 32%。
pub fn effort(client: &Client, endpoint: &Endpoint) -> Option<String> {
    let thinking = client.connections.registered(&endpoint.base_url, &endpoint.model).map_or("auto", |profile| profile.thinking);
    let fields = setting_candidates(Protocol::Anthropic, &endpoint.model, &endpoint.base_url, thinking);
    Some(fields.first()?.get("output_config")?["effort"].as_str()?.to_owned())
}

/// 任务的 `base_url` → Messages 接口的地址。
fn messages_url(base_url: &str) -> String {
    let base = strip(base_url).trim_end_matches('/');
    match base {
        "" => http::API_URL.into(),
        _ if base.ends_with("/messages") => base.into(),
        _ => format!("{base}/messages"),
    }
}

/// 翻译的连接，另配了审校就多一条。
pub struct Connection<'a> {
    translator: Route<'a>,
    /// 模型名和它的连接。
    reviewer: Option<(String, Route<'a>)>,
    /// agent 的错误只有类名和说明，原来的（带失败码、响应）存在这里，见 [`Connection::restore`]。
    original: Mutex<Option<Error>>,
}

enum Route<'a> {
    Anthropic(Messages<'a>),
    OpenAi(openai::Chat<'a>),
}

pub fn connect<'a>(client: &'a Client, translator: &'a Endpoint, reviewer: Option<&'a Endpoint>) -> Result<Connection<'a>> {
    let reviewer = match reviewer {
        Some(endpoint) => Some((endpoint.model.clone(), route(client, endpoint)?)),
        None => None,
    };
    Ok(Connection { translator: route(client, translator)?, reviewer, original: Mutex::default() })
}

fn route<'a>(client: &'a Client, endpoint: &'a Endpoint) -> Result<Route<'a>> {
    if endpoint.api_key.is_empty() {
        return Err(Error::new("AuthFailed", "model API key is empty"));
    }
    Ok(if is_anthropic(client, endpoint) {
        Route::Anthropic(messages(client, endpoint))
    } else {
        Route::OpenAi(openai::Chat { client, endpoint })
    })
}

impl Connection<'_> {
    pub fn send(&self, body: &Value) -> agent::Result<Value> {
        let reviewer = self.reviewer.as_ref().filter(|(model, _)| body["model"].as_str() == Some(model));
        match reviewer.map_or(&self.translator, |(_, route)| route) {
            Route::Anthropic(messages) => messages.send(body),
            Route::OpenAi(chat) => chat.send(body).map_err(|error| self.keep(error)),
        }
    }

    /// 换成 agent 认的错误，原来的留着。
    pub fn keep(&self, error: Error) -> agent::Error {
        if let Some((stop, message)) = openai::stop_of(&error) {
            return agent::Error::Stop(stop, message);
        }
        // agent 只看是不是 ValueError
        let kind = if error.is_value() { "ValueError" } else { "RuntimeError" };
        let kept = agent::Error::Other(retainpdf_py::Error::new(kind, error.to_string()));
        *self.original.lock().unwrap_or_else(PoisonError::into_inner) = Some(error);
        kept
    }

    /// agent 抛出来的错误换回原来的。
    pub fn restore(&self, error: agent::Error) -> Error {
        let original = self.original.lock().unwrap_or_else(PoisonError::into_inner).take();
        if let Some(original) = original.filter(|original| original.info.message == error.to_string()) {
            return original;
        }
        let mut out = Error::new(error.kind(), error.to_string());
        if let agent::Error::Rejected { status, .. } = &error {
            out.info.status_code = Some((*status).into());
        }
        if let Some((summary, suggestion)) = error.failure_advice() {
            out.info.failure_summary = summary;
            out.info.failure_suggestion = suggestion.into();
        }
        out
    }
}

fn messages<'a>(client: &'a Client, endpoint: &'a Endpoint) -> Messages<'a> {
    let provider = vendor_for_base_url(&endpoint.base_url);
    let is_waiting = AtomicBool::new(false);
    let on_wait = move |wait: Option<&http::Wait>| {
        let Some(wait) = wait else {
            if is_waiting.swap(false, Ordering::Relaxed) {
                client.events.end_upstream_wait("translation");
            }
            return;
        };
        let info = Wait {
            provider,
            http_status: wait.http_status.into(),
            seconds: wait.retry_after_s,
            attempt: Some(wait.attempt.into()),
            max_attempts: Some(wait.max_attempts.into()),
            code: &wait.code,
            source: wait.wait_source,
        };
        // 报不出去不影响请求
        let info = info.info(std::time::SystemTime::now());
        is_waiting.store(info.is_ok_and(|info| client.events.begin_upstream_wait("translation", &info)), Ordering::Relaxed);
    };
    Messages {
        key: endpoint.api_key.clone(),
        url: messages_url(&endpoint.base_url),
        http: Box::new(Direct(client)),
        // 429 不全是限流：额度用完、消费封顶的第一次就停
        classify: Some(Box::new(|status, body, headers, url| {
            let header = |name: &str| {
                headers.iter().find(|(key, _)| key.eq_ignore_ascii_case(name)).map(|(_, value)| value.clone()).unwrap_or_default()
            };
            let (kind, detail) = classify_for_agent(status.into(), body, url, header)?;
            let refusal = match kind {
                "quota" => Refusal::Quota,
                "model" => Refusal::Model,
                "region" => Refusal::Region,
                "content" => Refusal::Content,
                _ => Refusal::Auth,
            };
            Some((refusal, detail))
        })),
        on_wait: Some(Box::new(on_wait)),
        sleep: Box::new(|time| client.clock.sleep(time, &client.cancel)),
    }
}

struct Direct<'a>(&'a Client);

impl http::Http for Direct<'_> {
    fn post(&self, request: &http::Request) -> std::result::Result<Vec<u8>, http::Failure> {
        let network = |failure: Failure| {
            let is_certificate = matches!(&failure, Failure::Tls(text) if text.to_lowercase().contains("certificate"));
            let error = failure.of_backend();
            http::Failure::Network { kind: error.kind.into(), message: error.message, is_certificate }
        };
        let request = retainpdf_net::Request {
            method: "POST",
            url: request.url.into(),
            headers: request.headers.iter().map(|(name, value)| (*name, (*value).to_owned())).collect(),
            body: Some(request.body.to_vec()),
            connect_timeout: request.timeout,
            read_timeout: request.timeout,
            direct: false,
        };
        let mut response = self.0.http.send(&request, &self.0.cancel).map_err(network)?;
        let is_ok = (200..300).contains(&response.status);
        let body = response.read_all();
        if !is_ok {
            // 状态码已经到了，正文读不到也照状态码处理
            let body = body.unwrap_or_default();
            return Err(http::Failure::Status { status: response.status, headers: response.headers, body });
        }
        body.map_err(network)
    }
}

/// 说明里写着停下的原因。
pub fn stop_message(status: Option<i64>, error: &Error, stop: Stop) -> String {
    let what = match stop {
        Stop::NetworkFailed => "model API unreachable".to_owned(),
        Stop::RateLimited => "model API still failing".to_owned(),
        _ => format!("model API HTTP {}", retainpdf_py::str(&status.into())),
    };
    format!("{what}: {}", error.describe())
}
