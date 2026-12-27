use serde_json::Value;

use crate::views::NormalizationSummaryView;

pub(super) fn load_normalization_summary_from_json(
    payload: &Value,
) -> Option<NormalizationSummaryView> {
    let normalization = payload.get("normalization").unwrap_or(payload);
    let defaults = normalization.get("defaults");
    let validation = normalization.get("validation");
    Some(NormalizationSummaryView {
        provider: normalization
            .get("provider")
            .and_then(Value::as_str)
            .unwrap_or("")
            .to_string(),
        detected_provider: normalization
            .get("detected_provider")
            .and_then(Value::as_str)
            .unwrap_or("")
            .to_string(),
        provider_was_explicit: normalization
            .get("provider_was_explicit")
            .and_then(Value::as_bool)
            .unwrap_or(false),
        pages_seen: defaults
            .and_then(|v| v.get("pages_seen"))
            .and_then(Value::as_i64),
        blocks_seen: defaults
            .and_then(|v| v.get("blocks_seen"))
            .and_then(Value::as_i64),
        document_defaults: defaults
            .and_then(|v| v.get("document_defaults"))
            .and_then(Value::as_object)
            .map(|m| m.len())
            .unwrap_or(0),
        page_defaults: defaults
            .and_then(|v| v.get("page_defaults"))
            .and_then(Value::as_object)
            .map(|m| m.len())
            .unwrap_or(0),
        block_defaults: defaults
            .and_then(|v| v.get("block_defaults"))
            .and_then(Value::as_object)
            .map(|m| m.len())
            .unwrap_or(0),
        schema: validation
            .and_then(|v| v.get("schema"))
            .and_then(Value::as_str)
            .unwrap_or("")
            .to_string(),
        schema_version: validation
            .and_then(|v| v.get("schema_version"))
            .and_then(Value::as_str)
            .unwrap_or("")
            .to_string(),
        page_count: validation
            .and_then(|v| v.get("page_count"))
            .and_then(Value::as_i64),
        block_count: validation
            .and_then(|v| v.get("block_count"))
            .and_then(Value::as_i64),
        repeated_text_pages: normalization
            .pointer("/repeated_text/pages")
            .and_then(Value::as_array)
            .map(|pages| pages.iter().filter_map(Value::as_i64).collect())
            .unwrap_or_default(),
    })
}

#[cfg(test)]
mod tests {
    use serde_json::json;

    use super::load_normalization_summary_from_json;

    #[test]
    fn pages_with_collapsed_repeats_come_through() {
        let summary = load_normalization_summary_from_json(&json!({
            "provider": "paddle",
            "repeated_text": {"pages": [3, 22], "block_count": 2, "removed_count": 640}
        }))
        .expect("summary");
        assert_eq!(summary.repeated_text_pages, vec![3, 22]);
        assert_eq!(
            serde_json::to_value(&summary).expect("json")["repeated_text_pages"],
            json!([3, 22])
        );
    }

    #[test]
    fn a_clean_book_does_not_carry_the_key() {
        let summary =
            load_normalization_summary_from_json(&json!({"provider": "paddle"})).expect("summary");
        let value = serde_json::to_value(&summary).expect("json");
        assert!(value.get("repeated_text_pages").is_none());
    }
}
