use serde_json::Value;

use crate::views::ReaderStudyWordView;

pub(super) fn bbox_from_value(value: Option<&Value>) -> Option<Vec<f64>> {
    let values = value?.as_array()?;
    if values.len() < 4 {
        return None;
    }
    let mut bbox = Vec::with_capacity(4);
    for value in values.iter().take(4) {
        let number = value.as_f64()?;
        if !number.is_finite() {
            return None;
        }
        bbox.push(number);
    }
    if bbox[2] <= bbox[0] || bbox[3] <= bbox[1] {
        return None;
    }
    Some(bbox)
}

pub(super) fn canonical_item_id(value: &str) -> String {
    let Some((page, block)) = value.split_once("-b") else {
        return value.to_string();
    };
    let block_num = block.parse::<u32>().ok();
    match block_num {
        Some(num) => format!("{page}-b{num:04}"),
        None => value.to_string(),
    }
}

pub(super) fn value_string(value: Option<&Value>) -> String {
    value.and_then(Value::as_str).unwrap_or("").to_string()
}

fn value_string_first(item: &Value, keys: &[&str]) -> Option<String> {
    for key in keys {
        let value = item.get(*key).and_then(Value::as_str).unwrap_or("").trim();
        if !value.is_empty() {
            return Some(value.to_string());
        }
    }
    None
}

/// 学习版的英文词（Python `study/build.py` 写的 `study_words`，位置按 Unicode 字符数）。`text` 是给前端的这一块译文。
/// 位置上对不上那个词的不给：译文后来被手改过，或者前后空白被去掉过、挪了位置（按去掉的空白补回来再对一次）。
pub(super) fn study_words_from_item(item: &Value, text: &str) -> Vec<ReaderStudyWordView> {
    let Some(words) = item.get("study_words").and_then(Value::as_array) else {
        return Vec::new();
    };
    let chars: Vec<char> = text.chars().collect();
    let stored = item.get("translated_text").and_then(Value::as_str).unwrap_or("");
    let trimmed = stored.chars().take_while(|c| c.is_whitespace()).count();
    let utf16 = |range: &[char]| range.iter().map(|c| c.len_utf16()).sum::<usize>();
    words
        .iter()
        .filter_map(|entry| {
            let text_of = |key: &str| entry.get(key).and_then(Value::as_str).filter(|value| !value.is_empty());
            let word = text_of("word")?;
            let start = (entry.get("start")?.as_u64()? as usize).checked_sub(trimmed)?;
            let end = start.checked_add(word.chars().count())?;
            if !chars.get(start..end)?.iter().copied().eq(word.chars()) {
                return None;
            }
            let from = utf16(&chars[..start]);
            Some(ReaderStudyWordView {
                word: word.to_string(),
                lemma: text_of("lemma").unwrap_or(word).to_string(),
                zh: text_of("zh")?.to_string(),
                kind: text_of("kind")?.to_string(),
                range: [from, from + utf16(&chars[start..end])],
            })
        })
        .collect()
}

pub(super) fn source_text_from_item(item: &Value) -> Option<String> {
    value_string_first(
        item,
        &[
            "translation_unit_protected_source_text",
            "group_protected_source_text",
            "protected_source_text",
            "source_text",
            "text",
            "content",
        ],
    )
}

pub(super) fn translated_text_from_item(item: &Value) -> Option<String> {
    value_string_first(
        item,
        &[
            "translation_unit_protected_translated_text",
            "translation_unit_translated_text",
            "group_protected_translated_text",
            "group_translated_text",
            "protected_translated_text",
            "translated_text",
        ],
    )
}

pub(super) fn markdown_from_item(item: &Value) -> Option<String> {
    value_string_first(
        item,
        &[
            "render_markdown",
            "translated_markdown",
            "markdown",
            "translation_unit_translated_markdown",
        ],
    )
}

pub(super) fn region_type_from_item(item: &Value) -> String {
    value_string_first(
        item,
        &[
            "region_type",
            "block_kind",
            "effective_role",
            "layout_role",
            "semantic_role",
            "structure_role",
            "block_type",
            "type",
        ],
    )
    .unwrap_or_else(|| "paragraph".to_string())
}

pub(super) fn translation_status_from_item(item: &Value) -> String {
    if let Some(status) = value_string_first(
        item,
        &[
            "final_status",
            "translation_status",
            "status",
            "classification_label",
            "skip_reason",
        ],
    ) {
        if !status.is_empty() {
            return status;
        }
    }
    if translated_text_from_item(item).is_some() {
        "translated".to_string()
    } else if item
        .get("should_translate")
        .and_then(Value::as_bool)
        .is_some_and(|value| !value)
    {
        "skipped".to_string()
    } else {
        "pending".to_string()
    }
}

/// Page-local reading order. Falls back to the block number in the id so
/// artifacts without explicit order still sort in provider order.
pub(super) fn reading_order_from_item(item: &Value, item_id: &str) -> Option<i64> {
    ["order", "reading_order"]
        .iter()
        .find_map(|key| item.get(*key).and_then(Value::as_i64))
        .or_else(|| {
            let (_, block) = item_id.split_once("-b")?;
            block.parse::<i64>().ok()
        })
}

pub(super) fn sub_type_from_item(item: &Value) -> Option<String> {
    value_string_first(item, &["sub_type", "normalized_sub_type"])
}

pub(super) fn heading_level_from_block(block: &Value, sub_type: Option<&str>) -> Option<i64> {
    let provider_level = block
        .get("metadata")
        .and_then(|metadata| metadata.get("raw_title_level"))
        .and_then(Value::as_i64)
        .filter(|level| (1..=6).contains(level));
    match sub_type? {
        "title" => Some(provider_level.unwrap_or(1)),
        "heading" => Some(provider_level.unwrap_or(2)),
        _ => None,
    }
}

/// Only translation units that actually joined several blocks carry a group id;
/// rejected candidates leave continuation_group empty.
pub(super) fn continuation_group_from_item(item: &Value) -> Option<String> {
    let members = item
        .get("translation_unit_member_ids")
        .and_then(Value::as_array)
        .map_or(0, Vec::len);
    if members < 2 {
        return None;
    }
    value_string_first(item, &["continuation_group"])
}

pub(super) fn block_translated_text_from_item(item: &Value) -> Option<String> {
    value_string_first(item, &["protected_translated_text", "translated_text"])
}

#[cfg(test)]
mod study_word_tests {
    use serde_json::json;

    use super::study_words_from_item;

    #[test]
    fn ranges_are_utf16_and_words_that_moved_are_dropped() {
        // 「𝑅」在 UTF-16 里占两个单位
        let stored = " 误差𝑅由 inverse 问题决定。";
        let item = json!({
            "translated_text": stored,
            "study_words": [
                {"start": 6, "end": 13, "word": "inverse", "lemma": "inverse", "zh": "逆", "kind": "term"},
                {"start": 1, "end": 4, "word": "gap", "lemma": "gap", "zh": "差", "kind": "general"},
            ],
        });
        let words = study_words_from_item(&item, stored.trim());
        assert_eq!(words.len(), 1, "the second one is not at that position");
        assert_eq!((words[0].word.as_str(), words[0].zh.as_str(), words[0].kind.as_str()), ("inverse", "逆", "term"));
        let utf16: Vec<u16> = stored.trim().encode_utf16().collect();
        assert_eq!(String::from_utf16(&utf16[words[0].range[0]..words[0].range[1]]).unwrap(), "inverse");
        // 手改过的译文：对不上就不给
        assert!(study_words_from_item(&item, "改过的译文").is_empty());
        assert!(study_words_from_item(&json!({"translated_text": "x"}), "x").is_empty());
    }
}
