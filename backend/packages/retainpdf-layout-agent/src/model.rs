//! 问模型：请求走 `retainpdf-model-stream`（三种协议、工具调用、工具结果带图），这里分出哪些错能重试、哪些重试没用。
use std::sync::Arc;

use retainpdf_model_stream::stream::{Connection, Event, Model as _, ModelClient, Options};
use retainpdf_model_stream::{Error, Rejected};
use retainpdf_json::Value;
use retainpdf_model_wire::rejection::classify_for_agent;
use retainpdf_net::{Cancel, Http};

/// 一次写一整个 .typ 可能很长，思考也算在里面；Anthropic 不给就是 16384。别的协议不给，按服务商自己的默认。
const ANTHROPIC_MAX_OUTPUT_TOKENS: i64 = 32_000;

/// 模型请求没成。
#[derive(Clone, Debug, Default)]
pub struct ModelError {
    pub kind: &'static str,
    pub message: String,
    /// 过一会儿再发可能就好（限流、服务商 5xx、断网）。
    pub is_retryable: bool,
    /// 服务商按业务码说明「重试没用」的，流水线的失败分类；没有是空串。
    pub failure_code: &'static str,
    pub response: Option<Box<Rejected>>,
}

impl ModelError {
    pub fn retryable(message: impl Into<String>) -> Self {
        Self { kind: "RetryableModelError", message: message.into(), is_retryable: true, ..Self::default() }
    }

    pub fn status(&self) -> Option<i64> {
        self.response.as_ref().map(|response| response.status.into())
    }
}

impl From<Error> for ModelError {
    fn from(Error { kind, message, response }: Error) -> Self {
        if matches!(kind, "ConnectionError" | "SSLError" | "ConnectTimeout" | "ReadTimeout" | "ChunkedEncodingError") {
            return Self::retryable(format!("{kind}: {message}"));
        }
        let Some(rejected) = &response else { return Self { kind, message, ..Self::default() } };
        let header = |name: &str| rejected.header(name).to_owned();
        let found = classify_for_agent(rejected.status.into(), &rejected.body, &rejected.url, header);
        let failure_code = match found.map_or("", |(what, _)| what) {
            "quota" => "upstream_quota_exhausted",
            "auth" => "auth_failed",
            "model" => "upstream_model_unavailable",
            "region" => "upstream_region_unsupported",
            _ => "",
        };
        let is_retryable = failure_code.is_empty() && matches!(rejected.status, 408 | 409 | 425 | 429 | 500..);
        Self { kind, message, is_retryable, failure_code, response }
    }
}

/// 问一次模型，边收边交给 `emit`。真的是 [`Client`]，外面再包一层记账。
pub trait Ask {
    fn ask(&self, messages: &[Value], cancel: &Cancel, tools: &[Value], emit: &mut dyn FnMut(Event)) -> Result<(), ModelError>;
}

pub struct Client(ModelClient);

impl Client {
    pub fn new(http: Arc<dyn Http>, connection: Connection) -> Self {
        let menu = connection.known_menu();
        let is_anthropic = connection.protocol == "anthropic";
        let mut client = ModelClient::new(http, connection, menu, "");
        client.max_output_tokens = is_anthropic.then_some(ANTHROPIC_MAX_OUTPUT_TOKENS);
        Self(client)
    }
}

impl Ask for Client {
    fn ask(&self, messages: &[Value], cancel: &Cancel, tools: &[Value], emit: &mut dyn FnMut(Event)) -> Result<(), ModelError> {
        let options = Options { tools, tool_choice: "auto", ..Options::default() };
        Ok(self.0.stream(messages, cancel, &options, emit)?)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn rejected(status: u16, url: &str, body: &str) -> ModelError {
        let mut error = Error::runtime("模型服务返回");
        error.response = Some(Box::new(Rejected { status, url: url.into(), headers: Vec::new(), body: body.into() }));
        error.into()
    }

    #[test]
    fn only_errors_worth_retrying_are_retried() {
        let zhipu = "https://open.bigmodel.cn/api/paas/v4/chat/completions";
        for (status, body, retryable, code) in [
            (429, r#"{"error":{"code":"1302"}}"#, true, ""),
            (429, r#"{"error":{"code":"1113"}}"#, false, "upstream_quota_exhausted"),
            (429, r#"{"error":{"code":"1311"}}"#, false, "auth_failed"),
            (404, "", false, "upstream_model_unavailable"),
            (401, "", false, ""),
            (400, r#"{"error":{"code":"1301"}}"#, false, ""),
            (502, "bad gateway", true, ""),
        ] {
            let error = rejected(status, zhipu, body);
            assert_eq!((error.is_retryable, error.failure_code, error.status()), (retryable, code, Some(status.into())), "{status} {body}");
        }
        let network = ModelError::from(Error::new("ReadTimeout", "Read timed out."));
        assert_eq!((network.is_retryable, &*network.message, network.status()), (true, "ReadTimeout: Read timed out.", None));
        assert!(!ModelError::from(Error::runtime("模型服务报错：x")).is_retryable);
    }
}
