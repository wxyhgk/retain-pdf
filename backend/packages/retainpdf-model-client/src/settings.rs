//! 经环境变量给的几个开关。
use retainpdf_py::{int, strip};
use std::time::Duration;

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Settings {
    /// OpenAI Chat 用流式收。
    pub stream: bool,
    /// 走环境变量、系统里设的代理；桌面版开着。
    pub use_proxy: bool,
    /// 断线、5xx 在 `recovery_time` 以内可以多试到这么多次。
    pub recovery_attempts: u32,
    pub recovery_time: Duration,
    /// Anthropic 的提示词缓存。
    pub prompt_cache: bool,
    /// 只写进诊断里：一个线程几条连接、最多几条。
    pub pool_per_thread: usize,
    pub pool_max: usize,
    /// 领域识别总共最多等多久。
    pub domain_timeout: Duration,
}

impl Default for Settings {
    fn default() -> Self {
        Self::from_vars(|_| None)
    }
}

impl Settings {
    pub fn from_env() -> Self {
        Self::from_vars(|name| std::env::var(name).ok())
    }

    pub fn from_vars(var: impl Fn(&str) -> Option<String>) -> Self {
        let text = |name: &str| strip(&var(name).unwrap_or_default()).to_lowercase();
        let is_on = |name: &str| matches!(&*text(name), "1" | "true" | "yes" | "on");
        // 没写、写坏了用默认
        let number = |name: &str, default: i64, least: i64| {
            int(&text(name).into()).ok().and_then(|number| number.as_i64()).unwrap_or(default).max(least)
        };
        let seconds = |name, default, least| Duration::from_secs(number(name, default, least) as u64);
        Self {
            stream: is_on("PDF_TRANSLATOR_DEEPSEEK_STREAM"),
            use_proxy: is_on("PDF_TRANSLATOR_TRUST_ENV_PROXY"),
            recovery_attempts: number("RETAIN_TRANSLATION_TRANSPORT_RECOVERY_ATTEMPTS", 4, 1).try_into().unwrap_or(u32::MAX),
            recovery_time: seconds("RETAIN_TRANSLATION_TRANSPORT_RECOVERY_SECONDS", 60, 0),
            prompt_cache: !matches!(&*text("RETAIN_TRANSLATION_PROMPT_CACHE"), "0" | "off" | "false" | "no"),
            pool_per_thread: number("RETAIN_TRANSLATION_HTTP_POOL_PER_THREAD", 2, 1) as usize,
            pool_max: number("RETAIN_TRANSLATION_HTTP_POOL_MAX", 1000, 32) as usize,
            domain_timeout: seconds("RETAIN_TRANSLATION_DOMAIN_CONTEXT_TOTAL_TIMEOUT", 90, 1),
        }
    }
}
