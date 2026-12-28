//! 请求走哪条路，和「什么变了，存下的译文就不能再用」。
use crate::{hash::sha256, prompts};
use retainpdf_json::Object;
use retainpdf_py::{strip, Error, Result};

pub const FORMULA_SEGMENT_STRATEGY_VERSION: &str = "formula_segments_v2";
pub const PLAIN_TEXT_STRATEGY_VERSION: &str = "plain_text_v2";
pub const TRANSLATION_PROTOCOL_VERSION: &str = "translation_control_v8_compact_prompt";
pub const TRANSLATION_POLICY_VERSION: &str = "policy_hints_v2_memory_context_v1";

/// 请求交给后端的模型执行器发；没有它就是自己直接发。
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Executor {
    /// `page_local_v1`：同一页的请求挨着发。
    pub is_page_local: bool,
    pub connection_fingerprint: String,
}

impl Executor {
    pub fn from_env() -> Result<Option<Self>> {
        Self::from_vars(|name| std::env::var(name).ok())
    }

    pub fn from_vars(var: impl Fn(&str) -> Option<String>) -> Result<Option<Self>> {
        match var("RETAIN_TRANSLATION_TRANSPORT").as_deref().map(strip) {
            None | Some("legacy") => return Ok(None),
            Some("rust") => {}
            _ => return Err(Error::new("ExecutorError", "unsupported translation transport; direct fallback is disabled")),
        }
        let is_page_local = match var("RETAIN_TRANSLATION_OPTIMIZATION").as_deref() {
            None | Some("baseline") => false,
            Some("page_local_v1") => true,
            _ => return Err(Error::value("unsupported translation optimization strategy")),
        };
        let connection_fingerprint = var("RETAIN_MODEL_CONNECTION_FINGERPRINT").unwrap_or_default();
        Ok(Some(Self { is_page_local, connection_fingerprint }))
    }
}

/// 提示词、协议、走哪条路，有一样变了，存下的译文就不能再用。`mode` 是翻译模式，空的当 `fast`。
pub fn translation_engine_identity(mode: &str, executor: Option<&Executor>) -> Object {
    let mut prompt: String =
        prompts::ALL[..prompts::FINGERPRINTED].iter().map(|(file, text)| format!("\n--- {file} ---\n{text}")).collect();
    if strip(mode) == "sci" {
        prompt += "\n---\nSCI_LOCAL_DECISION_PLAIN_TEXT_V1";
    }
    let mut identity: Object = [
        ("prompt_hash", sha256(prompt).as_str()),
        ("translation_protocol_version", TRANSLATION_PROTOCOL_VERSION),
        ("translation_policy_version", TRANSLATION_POLICY_VERSION),
        ("formula_segment_strategy_version", FORMULA_SEGMENT_STRATEGY_VERSION),
        ("plain_text_strategy_version", PLAIN_TEXT_STRATEGY_VERSION),
    ]
    .into_iter()
    .collect();
    if let Some(executor) = executor {
        identity.insert("model_transport", "rust_executor_v1");
        identity.insert("scheduler", "shared_page_order_v1");
        identity.insert("optimization", if executor.is_page_local { "page_local_v1" } else { "baseline" });
        identity.insert("connection_fingerprint", executor.connection_fingerprint.as_str());
    }
    identity
}
