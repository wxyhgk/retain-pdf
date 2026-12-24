use serde_json::{Map, Value};

use super::input::ResolvedJobSpec;

const REDACTED_SECRET: &str = "[REDACTED]";
const SENSITIVE_JSON_KEYS: &[&str] = &["api_key", "reviewer_api_key", "mineru_token", "paddle_token"];

// Keys under `ocr.options` that worker_process.rs treats as credentials for
// configured (option-sourced) OCR providers, exported as RETAIN_OCR_CREDENTIAL.
// See job_runner::worker_process::configured_provider_token.
const OCR_OPTION_SECRET_KEYS: &[&str] = &["credential", "token", "api_key"];

pub fn sensitive_values(spec: &ResolvedJobSpec) -> Vec<String> {
    let mut values: Vec<String> = [
        spec.translation.api_key.trim(),
        spec.translation.reviewer_api_key.trim(),
        spec.ocr.mineru_token.trim(),
        spec.ocr.paddle_token.trim(),
    ]
    .into_iter()
    .filter(|value| !value.is_empty())
    .map(str::to_string)
    .collect();

    for key in OCR_OPTION_SECRET_KEYS {
        if let Some(text) = spec
            .ocr
            .options
            .get(*key)
            .and_then(Value::as_str)
            .map(str::trim)
            .filter(|value| !value.is_empty())
        {
            values.push(text.to_string());
        }
    }

    values
}

pub fn redact_text(text: &str, secrets: &[String]) -> String {
    let mut redacted = text.to_string();
    for secret in secrets {
        if !secret.is_empty() {
            redacted = redacted.replace(secret, REDACTED_SECRET);
        }
    }
    redacted
}

/// 按样子遮密钥，给不知道密钥原文的地方用（agent 的 stderr、别的程序的报错）：`sk-…`、我们自己发的 `rpa_…`、
/// `Bearer …`，以及 `api_key=…` / `token: …` 这类「名字 + 等号或冒号」后面的值。只求别漏出去，不求准：
/// 名字后面的普通词也会被遮掉。知道原文的先用 [`redact_text`]。
pub fn redact_key_patterns(text: &str) -> String {
    // 只转 ASCII 大小写，字节位置和原文一一对应。
    let lower = text.to_ascii_lowercase();
    let bytes = lower.as_bytes();
    let mut out = String::with_capacity(text.len());
    let mut copied = 0;
    let mut index = 0;
    while index < bytes.len() {
        let word_start = index == 0 || !bytes[index - 1].is_ascii_alphanumeric();
        let secret = (word_start && lower.is_char_boundary(index))
            .then(|| secret_offset(&lower[index..]))
            .flatten()
            .map(|offset| index + offset)
            .map(|start| (start, start + bytes[start..].iter().take_while(|byte| is_key_byte(**byte)).count()))
            .filter(|(start, end)| end - start >= MIN_KEY_LEN);
        match secret {
            Some((start, end)) => {
                out.push_str(&text[copied..start]);
                out.push_str(REDACTED_SECRET);
                copied = end;
                index = end;
            }
            None => index += 1,
        }
    }
    out.push_str(&text[copied..]);
    out
}

/// 短于这么多字符的不当密钥。
const MIN_KEY_LEN: usize = 6;

fn is_key_byte(byte: u8) -> bool {
    byte.is_ascii_alphanumeric() || matches!(byte, b'-' | b'_' | b'.' | b'+' | b'/' | b'~')
}

/// `rest`（小写）开头是不是密钥的记号；是就返回密钥从第几个字节开始。
fn secret_offset(rest: &str) -> Option<usize> {
    let after = |tail: &str| rest.len() - tail.len();
    for prefix in ["sk-", "rpa_"] {
        if rest.starts_with(prefix) {
            return Some(prefix.len());
        }
    }
    if let Some(tail) = rest.strip_prefix("bearer ") {
        return Some(after(tail.trim_start_matches(' ')));
    }
    let tail = ["api_key", "api-key", "apikey", "token", "secret", "password"]
        .iter()
        .find_map(|name| rest.strip_prefix(name))?;
    let tail = tail.trim_start_matches(['"', '\'', ' ']);
    let tail = tail.strip_prefix(['=', ':'])?;
    let tail = tail.trim_start_matches(['"', '\'', ' ']);
    Some(after(tail.strip_prefix("bearer ").unwrap_or(tail)))
}

pub fn redact_optional_text(value: Option<&str>, secrets: &[String]) -> Option<String> {
    value.map(|text| redact_text(text, secrets))
}

pub fn redact_json_value(value: &Value, secrets: &[String]) -> Value {
    match value {
        Value::Object(map) => Value::Object(redact_json_object(map, secrets)),
        Value::Array(items) => Value::Array(
            items
                .iter()
                .map(|item| redact_json_value(item, secrets))
                .collect(),
        ),
        Value::String(text) => Value::String(redact_text(text, secrets)),
        _ => value.clone(),
    }
}

fn redact_json_object(map: &Map<String, Value>, secrets: &[String]) -> Map<String, Value> {
    let mut redacted = Map::with_capacity(map.len());
    for (key, value) in map {
        let next = if SENSITIVE_JSON_KEYS.contains(&key.as_str()) {
            Value::String(String::new())
        } else {
            redact_json_value(value, secrets)
        };
        redacted.insert(key.clone(), next);
    }
    redacted
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::models::CreateJobInput;

    #[test]
    fn sensitive_values_collects_ocr_option_sourced_credentials() {
        let mut input = CreateJobInput::default();
        input.ocr.options.insert(
            "credential".to_string(),
            Value::String("opt-cred-1".to_string()),
        );
        input.ocr.options.insert(
            "token".to_string(),
            Value::String("opt-token-2".to_string()),
        );
        input.ocr.options.insert(
            "api_key".to_string(),
            Value::String("  opt-api-key-3  ".to_string()),
        );
        // Non-string / empty values must not produce bogus secrets.
        input
            .ocr
            .options
            .insert("credential_extra".to_string(), Value::Bool(true));
        input
            .ocr
            .options
            .insert("token_empty".to_string(), Value::String(String::new()));

        let spec = ResolvedJobSpec::from_input(input);
        let secrets = sensitive_values(&spec);

        assert!(secrets.contains(&"opt-cred-1".to_string()));
        assert!(secrets.contains(&"opt-token-2".to_string()));
        // Values are trimmed before being treated as secrets.
        assert!(secrets.contains(&"opt-api-key-3".to_string()));

        let text = redact_text(
            "cred=opt-cred-1 token=opt-token-2 key=opt-api-key-3",
            &secrets,
        );
        assert!(!text.contains("opt-cred-1"));
        assert!(!text.contains("opt-token-2"));
        assert!(!text.contains("opt-api-key-3"));
        assert!(text.contains(REDACTED_SECRET));
    }

    #[test]
    fn key_patterns_are_redacted_without_knowing_the_key() {
        for (text, expected) in [
            ("invalid key sk-fake-0123456789 (401)", "invalid key sk-[REDACTED] (401)"),
            ("Authorization: Bearer fake.fake-0123", "Authorization: Bearer [REDACTED]"),
            ("GET /v1?api_key=fakevalue&x=1", "GET /v1?api_key=[REDACTED]&x=1"),
            (r#"{"apiKey": "fakevalue", "a": 1}"#, r#"{"apiKey": "[REDACTED]", "a": 1}"#),
            ("OPENAI_API_KEY=sk-fake-0123456789", "OPENAI_API_KEY=[REDACTED]"),
            ("token: Bearer fake.fake-0123", "token: Bearer [REDACTED]"),
            ("x-api-key: rpa_fake0123456789", "x-api-key: [REDACTED]"),
            ("密钥 rpa_fake0123456789 不对", "密钥 rpa_[REDACTED] 不对"),
            // 不是密钥的照旧
            ("task-0123456789 failed", "task-0123456789 failed"),
            ("max_tokens=4096, short sk-ab", "max_tokens=4096, short sk-ab"),
            ("No module named retainpdf_ask_agent", "No module named retainpdf_ask_agent"),
            ("中文报错：找不到文件", "中文报错：找不到文件"),
            ("", ""),
        ] {
            assert_eq!(redact_key_patterns(text), expected);
        }
    }

    #[test]
    fn sensitive_values_ignores_keys_outside_the_known_credential_set() {
        let mut input = CreateJobInput::default();
        input.ocr.options.insert(
            "unrelated".to_string(),
            Value::String("not-a-secret".to_string()),
        );

        let spec = ResolvedJobSpec::from_input(input);
        let secrets = sensitive_values(&spec);

        assert!(!secrets.contains(&"not-a-secret".to_string()));
    }
}
