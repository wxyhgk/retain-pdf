//! 经后端的几个命令（`translate`、`jobs`、`books`、`notes`）共用的小工具。

use anyhow::{bail, Result};
use serde_json::Value;

use crate::context::{Backend, Ctx};

/// 要后端开着的命令：开着返回它，没开说清楚。
pub fn backend(ctx: &Ctx) -> Result<&Backend> {
    match ctx.writer()? {
        Some(backend) => Ok(backend),
        None => bail!("后端没开：先打开 RetainPDF 再试"),
    }
}

/// 放进地址里的编号（任务、书、笔记）：只许字母、数字、`-`、`_`。
pub fn checked_id(value: &str, what: &str) -> Result<String> {
    let value = value.trim();
    if value.is_empty() || value.len() > 200 || !value.chars().all(|ch| ch.is_ascii_alphanumeric() || matches!(ch, '-' | '_')) {
        bail!("{what}只有字母、数字、- 和 _：{value}");
    }
    Ok(value.to_string())
}

/// `?a=1&b=…`，空的值不带。
pub fn query_string(pairs: &[(&str, String)]) -> String {
    let encoded: Vec<String> = pairs
        .iter()
        .filter(|(_, value)| !value.is_empty())
        .map(|(key, value)| format!("{key}={}", percent_encode(value)))
        .collect();
    if encoded.is_empty() {
        String::new()
    } else {
        format!("?{}", encoded.join("&"))
    }
}

fn percent_encode(value: &str) -> String {
    value
        .bytes()
        .map(|byte| match byte {
            b'A'..=b'Z' | b'a'..=b'z' | b'0'..=b'9' | b'-' | b'_' | b'.' | b'~' => (byte as char).to_string(),
            _ => format!("%{byte:02X}"),
        })
        .collect()
}

pub fn text<'a>(value: &'a Value, pointer: &str) -> &'a str {
    value.pointer(pointer).and_then(Value::as_str).unwrap_or("")
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn ids_and_queries_are_checked_and_encoded() {
        assert_eq!(checked_id(" 20261130-ab12 ", "任务编号").unwrap(), "20261130-ab12");
        assert!(checked_id("../etc", "任务编号").is_err());
        assert_eq!(query_string(&[("limit", "20".into()), ("status", String::new()), ("q", "量子 力学".into())]), "?limit=20&q=%E9%87%8F%E5%AD%90%20%E5%8A%9B%E5%AD%A6");
    }
}
