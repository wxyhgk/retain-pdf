//! 三种协议的地址、请求头、消息写法，和思考深度换成哪些请求字段。只管拼请求，不发。
//! [`rejection`] 读回来的错误：哪些重试没用。
//! 提问 agent（`retainpdf-ask-agent`）和翻译的请求层（`retainpdf-model-client`）共用；
//! 规则来自翻译底座的 `model_wire.py`，两边的对照测试钉着发出去的字节。
#![forbid(unsafe_code)]

mod body;
mod id;
pub mod rejection;
mod reply;
mod schema;
mod thinking;

pub use body::{
    anthropic_body, anthropic_content, content_text, extend, image_part, image_url, is_type, mark_cache, merge_system, responses_body, responses_content,
    text_part, Shape, IMAGE_TYPES,
};
pub use id::{base64, dashed, random_hex};
pub use reply::{
    anthropic_reply, anthropic_text, anthropic_usage, looks_like_temperature_rejection, looks_like_thinking_rejection, responses_reply,
    responses_text, responses_usage,
};
pub use schema::{has_length_caps, strict_json_schema, without_length_caps};
pub use thinking::{budget, is_grade, menu_from_spec, setting, setting_candidates, thinking_menu, Candidates, ThinkingLevel, ThinkingMenu};

use retainpdf_net::hostname;
use retainpdf_py::{strip, Result};

pub const DEFAULT_OPENAI_BASE_URL: &str = "https://api.deepseek.com/v1";
pub const DEFAULT_ANTHROPIC_BASE_URL: &str = "https://api.anthropic.com/v1";

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Protocol {
    OpenAi,
    Responses,
    Anthropic,
}

impl Protocol {
    /// 认不出的按 OpenAI Chat。
    pub fn parse(text: &str) -> Self {
        match &*strip(text).to_lowercase() {
            "openai_responses" => Self::Responses,
            "anthropic" => Self::Anthropic,
            _ => Self::OpenAi,
        }
    }

    pub fn name(self) -> &'static str {
        match self {
            Self::OpenAi => "openai",
            Self::Responses => "openai_responses",
            Self::Anthropic => "anthropic",
        }
    }

    /// 没填地址时用的；认服务商和真发请求用同一个。
    pub fn base_url(self, base_url: &str) -> &str {
        match (self, base_url) {
            (Self::OpenAi | Self::Responses, "") => DEFAULT_OPENAI_BASE_URL,
            _ => base_url,
        }
    }
}

// ── 地址和请求头 ────────────────────────────────────────────────────────────

/// 到 `/v1` 为止，没给就是默认的；误填了完整地址的去掉尾巴。
pub fn openai_base(base_url: &str) -> &str {
    let base = if base_url.is_empty() { DEFAULT_OPENAI_BASE_URL } else { base_url };
    let base = strip(base).trim_end_matches('/');
    base.strip_suffix("/chat/completions").unwrap_or(base)
}

pub fn chat_url(base_url: &str) -> String {
    format!("{}/chat/completions", openai_base(base_url))
}

pub fn responses_url(base_url: &str) -> String {
    let base = strip(base_url).trim_end_matches('/');
    let base = base.strip_suffix("/responses").or_else(|| base.strip_suffix("/chat/completions")).unwrap_or(base);
    format!("{base}/responses")
}

/// 到 `/v1` 为止；不带 `/v1` 的、误填了完整 `/v1/messages` 的都认。
pub fn anthropic_base(base_url: &str) -> String {
    let base = Some(strip(base_url)).filter(|base| !base.is_empty()).unwrap_or(DEFAULT_ANTHROPIC_BASE_URL);
    let base = base.trim_end_matches('/');
    let base = base.strip_suffix("/messages").unwrap_or(base);
    if base.ends_with("/v1") { base.into() } else { format!("{base}/v1") }
}

pub type Headers = Vec<(&'static str, String)>;

/// `session`：OpenCode 靠它把一次运行的请求归到一起，别家不发。
pub fn openai_headers(api_key: &str, base_url: &str, session: &str) -> Headers {
    let mut headers = vec![("Content-Type", "application/json".to_owned())];
    if hostname(openai_base(base_url)) == "opencode.ai" {
        headers.push(("User-Agent", "RetainPDF/1.0".into()));
        headers.push(("x-opencode-session", session.into()));
    }
    if !strip(api_key).is_empty() {
        headers.push(("Authorization", format!("Bearer {}", strip(api_key))));
    }
    headers
}

pub fn anthropic_headers(api_key: &str) -> Headers {
    let mut headers = vec![("Content-Type", "application/json".to_owned()), ("anthropic-version", "2023-06-01".into())];
    if !strip(api_key).is_empty() {
        headers.push(("x-api-key", strip(api_key).into()));
    }
    headers
}
