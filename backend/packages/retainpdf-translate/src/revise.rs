//! 改一块译文：后端把要改成什么写成 JSON，结果也是一份 JSON。
//!
//! 可以预料的拒绝（找不到、有冲突、校验没过）也是结果，看 `outcome`；返回错误的只有真的出了毛病。
use retainpdf_json::{parse, Value};
use retainpdf_py::{str_or_empty, Result};
use retainpdf_translation_workflow::revision::{revise_translation_item, Failure, Refusal, Request};
use std::path::Path;

/// `is_stopped` 见 [`revise_translation_item`]。
pub fn revise(job_root: &Path, item_id: &str, request: &str, is_stopped: &dyn Fn() -> bool) -> Result<Value> {
    let request = if request.is_empty() { "{}" } else { request };
    let done = match parse(request) {
        Ok(request) => apply(job_root, item_id, &request, is_stopped),
        Err(error) => Err(invalid(format!("request body is not JSON: {error}"))),
    };
    match done {
        Ok(result) => Ok(result),
        Err(Failure::Refused(refusal)) => Ok(refusal.to_json().into()),
        Err(Failure::Failed(error)) => Err(error),
    }
}

fn apply(job_root: &Path, item_id: &str, body: &Value, is_stopped: &dyn Fn() -> bool) -> std::result::Result<Value, Failure> {
    let translated_text = body["translated_text"].as_str().ok_or_else(|| invalid("translated_text must be a string"))?;
    let generation = &body["expected_generation"];
    let expected_generation = generation.as_i64();
    if expected_generation.is_none() && !generation.is_null() {
        return Err(invalid("expected_generation must be an integer"));
    }
    let text = &body["expected_translated_text"];
    let expected_translated_text = text.as_str();
    if expected_translated_text.is_none() && !text.is_null() {
        return Err(invalid("expected_translated_text must be a string"));
    }
    let (source, reason, scope) = (str_or_empty(&body["source"]), str_or_empty(&body["reason"]), str_or_empty(&body["scope"]));
    let request = Request {
        item_id,
        translated_text,
        source: &source,
        reason: &reason,
        expected_generation,
        expected_translated_text,
        scope: if scope.is_empty() { "item" } else { &scope },
    };
    revise_translation_item(job_root, &request, is_stopped)
}

fn invalid(message: impl Into<String>) -> Failure {
    Failure::Refused(Box::new(Refusal {
        outcome: "invalid",
        reason: "invalid_request",
        message: message.into(),
        extra: Default::default(),
    }))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_malformed_request_is_refused_before_anything_is_read() {
        let said = |request: &str| {
            let refusal = revise(Path::new("/nowhere"), "b1", request, &|| false).unwrap();
            assert_eq!((refusal["outcome"].as_str(), refusal["reason"].as_str()), (Some("invalid"), Some("invalid_request")));
            refusal["message"].as_str().unwrap().to_owned()
        };
        assert!(said("{").starts_with("request body is not JSON: "));
        for request in ["", "[]", r#"{"translated_text": 1}"#] {
            assert_eq!(said(request), "translated_text must be a string");
        }
        for generation in ["true", "1.5", r#""3""#] {
            let request = format!(r#"{{"translated_text": "a", "expected_generation": {generation}}}"#);
            assert_eq!(said(&request), "expected_generation must be an integer");
        }
        let request = r#"{"translated_text": "a", "expected_translated_text": 1}"#;
        assert_eq!(said(request), "expected_translated_text must be a string");
    }
}
