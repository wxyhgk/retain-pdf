//! 译文审校的闸门：审出错误就不让往下走。
use super::untranslated::policy_keeps_origin;
use retainpdf_json::Value;
use retainpdf_py::{int, truthy, Error, Py, Result};

pub const TRANSLATION_REVIEW_FILE_NAME: &str = "translation_review.json";
pub const TRANSLATION_REVIEW_SCHEMA: &str = "translation_review_v1";
pub const TRANSLATION_REVIEW_SCHEMA_VERSION: i64 = 1;

/// 审校结果里有错误级的问题就报错；策略写明保留原文的块不算。
pub fn enforce_no_blocking_review_errors(review: &Value) -> Result<()> {
    if review.as_object().is_none() {
        return Ok(());
    }
    let mut count = 0;
    let mut preview = Vec::new();
    for issue in review.children("issues")?.iter().filter(|issue| issue.as_object().is_some()) {
        if issue.text("severity")? != "error" || is_allowed(issue)? {
            continue;
        }
        count += 1;
        if count <= 8 {
            let page = int(issue.field("page_idx")?).ok().and_then(|page| page.as_i64());
            let page = page.map_or("p?".into(), |page| format!("p{}", page.saturating_add(1)));
            let kind = issue.text("kind")?;
            preview.push(format!("{page}:{}:{}", issue.text("item_id")?, if kind.is_empty() { "review_error" } else { &kind }));
        }
    }
    if count == 0 {
        return Ok(());
    }
    Err(Error::runtime(format!("translation review gate blocked: review_error_count={count} preview={}", preview.join(", "))))
}

fn is_allowed(issue: &Value) -> Result<bool> {
    let state = issue.field("policy_state")?;
    if state.as_object().is_none() || !truthy(state) {
        return Ok(false);
    }
    let is_explicit = state.field("should_translate")?.as_bool() == Some(false)
        || !state.trimmed("classification_label")?.is_empty()
        || !state.trimmed("skip_reason")?.is_empty();
    Ok(is_explicit && policy_keeps_origin(state)?)
}
