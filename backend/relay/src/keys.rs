//! 各家服务商和我们自己的 key（2026-12-29：管理页上能换）。
//!
//! 管理页上换的 key 存在库旁边的 `keys.json`（600），不进库，也就不进每天的备份；没换过的照旧读环境变量。
//! 服务商只能从 [`PROVIDERS`] 里选，地址不能填：不然拿到管理密码的人把地址改成自己的，就能收走 key。

use std::collections::BTreeMap;
use std::path::{Path, PathBuf};
use std::sync::{Arc, PoisonError, RwLock};

use anyhow::{Context, Result};
use chrono::{DateTime, Utc};
use serde::Serialize;

use crate::identity::{write_private, Federation};

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Provider {
    pub id: &'static str,
    pub label: &'static str,
    pub protocol: &'static str,
    pub base_url: String,
    /// key 的名字：环境变量叫它，`keys.json` 里也叫它。同名的共用一把。
    pub key_env: &'static str,
    /// 选它时先填上的模型。
    pub model: &'static str,
}

impl Provider {
    pub fn is_ocr(&self) -> bool {
        self.protocol == "glm_ocr"
    }
}

/// `(编号, 名字, 协议, 地址, key 的名字, 先填上的模型)`。
const PROVIDERS: &[(&str, &str, &str, &str, &str, &str)] = &[
    ("anthropic", "Anthropic（Claude）", "anthropic", "https://api.anthropic.com/v1", "RELAY_KEY_ANTHROPIC", "claude-haiku-5-5"),
    ("deepseek", "DeepSeek", "openai", "https://api.deepseek.com/v1", "RELAY_KEY_DEEPSEEK", "deepseek-flash"),
    ("qwen", "通义千问（阿里云百炼）", "openai", "https://dashscope.aliyuncs.com/compatible-mode/v1", "RELAY_KEY_QWEN", "qwen3.8-flash"),
    ("zhipu", "智谱", "openai", "https://open.bigmodel.cn/api/paas/v4", "RELAY_KEY_ZHIPU", "glm-5.3-flash"),
    ("openai", "OpenAI", "openai", "https://api.openai.com/v1", "RELAY_KEY_OPENAI", "gpt-5.5"),
    ("zhipu-ocr", "智谱 GLM-OCR", "glm_ocr", "https://open.bigmodel.cn/api/paas/v4/layout_parsing", "RELAY_KEY_ZHIPU", "glm-ocr"),
];

pub fn providers() -> Vec<Provider> {
    let make = |&(id, label, protocol, base_url, key_env, model): &(_, _, _, &str, _, _)| Provider {
        id, label, protocol, base_url: base_url.to_owned(), key_env, model,
    };
    PROVIDERS.iter().map(make).collect()
}

/// 请求里管「思考」的字段。
const THINKING_FIELDS: [&str; 5] = ["enable_thinking", "reasoning_effort", "thinking", "reasoning", "chat_template_kwargs"];

/// 默认就思考的模型，客户端没说要不要思考时替它关掉（关不掉的调到最低）：翻译不值得思考，又慢又费。
/// 客户端平时自己会关，但它是看地址认服务商的，走订阅时只看得见我们的地址。规则同客户端的 `retainpdf-model-wire` 的 `auto_effort`。
pub fn quiet_thinking(base_url: &str, body: &mut serde_json::Map<String, serde_json::Value>) {
    if THINKING_FIELDS.iter().any(|field| body.contains_key(*field)) {
        return;
    }
    let model = body.get("model").and_then(|model| model.as_str()).unwrap_or("").to_lowercase();
    if base_url.contains("//dashscope.aliyuncs.com/") && model.starts_with("qwen3") {
        body.insert("enable_thinking".into(), false.into());
    } else if base_url.contains("//open.bigmodel.cn/") && model == "glm-5.3-flash" {
        body.insert("reasoning_effort".into(), "low".into());
    }
}

/// 能走免 key 连接的那一家。
pub const KEYLESS: &str = "RELAY_KEY_ANTHROPIC";

/// 里面是 key 原文，不派生 `Debug`。
#[derive(Clone, Default)]
pub struct Keys {
    /// 不给就只读环境变量，换不了。
    file: Option<PathBuf>,
    saved: Arc<RwLock<BTreeMap<String, String>>>,
    /// 坏了的 key：名字 → 怎么坏的。只在内存里；换了、试通了就去掉。
    broken: Arc<RwLock<BTreeMap<String, Broken>>>,
    /// 开着免 key 连接时的编号（`federation.json`，和 `keys.json` 放一起）；开着就不用长期 key。
    federation: Arc<RwLock<Option<Federation>>>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct Broken {
    pub since: DateTime<Utc>,
    pub reason: &'static str,
}

/// 这个回答是不是说 key 本身用不了（不认、欠费）。别的错（太快、参数不对、服务器出错）换一家也没道理，不算。
pub fn key_problem(status: u16, body: &str) -> Option<&'static str> {
    // Anthropic、OpenAI、百炼、智谱各自说没钱了的写法
    const NO_MONEY: [&str; 4] = ["credit balance is too low", "insufficient_quota", "Arrearage", "\"1113\""];
    match status {
        200..=299 => None,
        402 => Some("余额不足"),
        _ if NO_MONEY.iter().any(|words| body.contains(words)) => Some("余额不足"),
        401 | 403 => Some("对方不认这把 key"),
        _ => None,
    }
}

impl Keys {
    pub fn open(file: &Path) -> Result<Self> {
        let federation = match std::fs::read(file.with_file_name("federation.json")) {
            Ok(bytes) => Some(serde_json::from_slice(&bytes).context("federation.json")?),
            Err(error) if error.kind() == std::io::ErrorKind::NotFound => None,
            Err(error) => return Err(error).context("read federation.json"),
        };
        let saved = match std::fs::read(file) {
            // 报错里不带内容
            Ok(bytes) => serde_json::from_slice(&bytes).map_err(|_| anyhow::anyhow!("{} is not a JSON object of keys", file.display()))?,
            Err(error) if error.kind() == std::io::ErrorKind::NotFound => BTreeMap::new(),
            Err(error) => return Err(error).with_context(|| format!("read {}", file.display())),
        };
        Ok(Self { file: Some(file.to_owned()), saved: Arc::new(RwLock::new(saved)), broken: Arc::default(), federation: Arc::new(RwLock::new(federation)) })
    }

    /// 管理页上换过的优先，没有就看环境变量。
    pub fn get(&self, name: &str) -> Option<String> {
        let saved = self.saved.read().unwrap_or_else(PoisonError::into_inner).get(name).cloned();
        saved.or_else(|| std::env::var(name).ok()).map(|key| key.trim().to_owned()).filter(|key| !key.is_empty())
    }

    /// 最后 4 位，给人认是哪一把。
    pub fn tail(&self, name: &str) -> Option<String> {
        self.get(name).map(|key| if key.is_ascii() && key.len() >= 16 { key[key.len() - 4..].to_owned() } else { String::new() })
    }

    pub fn set(&self, name: &str, key: &str) -> Result<()> {
        let file = self.file.as_ref().context("no key file configured")?;
        let mut saved = self.saved.write().unwrap_or_else(PoisonError::into_inner);
        let mut next = saved.clone();
        next.insert(name.to_owned(), key.to_owned());
        write_private(file, &serde_json::to_vec_pretty(&next)?)?;
        *saved = next;
        self.mark(name, None);
        Ok(())
    }

    pub fn broken(&self, name: &str) -> Option<Broken> {
        self.broken.read().unwrap_or_else(PoisonError::into_inner).get(name).cloned()
    }

    /// 记下这把 key 坏了（已经记着的保留最早的时间），或者好了。
    pub fn mark(&self, name: &str, problem: Option<&'static str>) {
        if problem.is_none() && self.broken(name).is_none() {
            return;
        }
        let mut broken = self.broken.write().unwrap_or_else(PoisonError::into_inner);
        match problem {
            Some(reason) => broken.entry(name.to_owned()).or_insert_with(|| Broken { since: Utc::now(), reason }).reason = reason,
            None => _ = broken.remove(name),
        }
    }

    /// 免 key 连接的编号；没开，或者不是这一家的，是 `None`。
    pub fn federation(&self, name: &str) -> Option<Federation> {
        (name == KEYLESS).then(|| self.federation.read().unwrap_or_else(PoisonError::into_inner).clone()).flatten()
    }

    /// 开（给编号）或者停免 key 连接。
    pub fn set_federation(&self, federation: Option<Federation>) -> Result<()> {
        let file = self.file.as_ref().context("no key file configured")?.with_file_name("federation.json");
        let mut held = self.federation.write().unwrap_or_else(PoisonError::into_inner);
        match &federation {
            Some(federation) => write_private(&file, &serde_json::to_vec_pretty(federation)?)?,
            None if held.is_some() => std::fs::remove_file(&file).with_context(|| format!("remove {}", file.display()))?,
            None => {}
        }
        *held = federation;
        drop(held);
        self.mark(KEYLESS, None);
        Ok(())
    }

    pub fn has(&self, name: &str) -> bool {
        self.federation(name).is_some() || self.get(name).is_some()
    }

    /// 能用（有 key 或开着免 key 连接）、没记着坏了。
    pub fn is_usable(&self, name: &str) -> bool {
        self.has(name) && self.broken(name).is_none()
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::{json, Value};

    #[test]
    fn thinking_is_turned_off_unless_the_client_asked_for_it() {
        let quiet = |base: &str, body: Value| {
            let Value::Object(mut body) = body else { unreachable!() };
            quiet_thinking(base, &mut body);
            Value::Object(body)
        };
        let (qwen, zhipu) = ("https://dashscope.aliyuncs.com/compatible-mode/v1", "https://open.bigmodel.cn/api/paas/v4");
        assert_eq!(quiet(qwen, json!({ "model": "qwen3.8-flash" })), json!({ "model": "qwen3.8-flash", "enable_thinking": false }));
        assert_eq!(quiet(zhipu, json!({ "model": "glm-5.3-flash" })), json!({ "model": "glm-5.3-flash", "reasoning_effort": "low" }));
        for (base, body) in [
            (qwen, json!({ "model": "qwen3.8-flash", "reasoning_effort": "high" })),
            ("https://api.deepseek.com/v1", json!({ "model": "deepseek-flash" })),
        ] {
            assert_eq!(quiet(base, body.clone()), body);
        }
    }
}
