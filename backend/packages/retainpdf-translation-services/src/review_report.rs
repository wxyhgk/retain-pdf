//! 全书逐块审查的结果，写成 `artifacts/translation_review.json`。
use crate::validation::Reviewer;
use retainpdf_json::{object, Object, Value};
use retainpdf_py::{int, or_empty, str, truthy, Error, Py, Result};
use retainpdf_translation_core::artifacts::{TRANSLATION_REVIEW_SCHEMA, TRANSLATION_REVIEW_SCHEMA_VERSION};
use retainpdf_translation_core::terms::GlossaryEntry;
use retainpdf_translation_core::value::{first_text, get_or};
use retainpdf_translation_core::Pages;
use std::collections::{HashMap, HashSet};

/// 术语表关掉的任务传空的。
pub fn build_translation_review(book: &Pages, glossary: &[GlossaryEntry]) -> Result<Value> {
    let reviewer = Reviewer::new(glossary);
    let whole_units = unit_translations(book)?;
    let mut reviewed_units = HashSet::new();
    let mut issues = Vec::new();
    let mut count = 0;
    for (page, items) in book {
        for item in items {
            if item.text("item_id")?.is_empty() {
                continue;
            }
            count += 1;
            // 接续组的原文是整组的，译文也要按整组比，一组只审一次，挂在头一块上。
            let unit_id = shared_unit_id(item)?;
            let translated = if unit_id.is_empty() {
                const KEYS: [&str; 4] = [
                    "translated_text",
                    "protected_translated_text",
                    "translation_unit_translated_text",
                    "translation_unit_protected_translated_text",
                ];
                first_text(item, &KEYS)?
            } else if reviewed_units.insert(unit_id.clone()) {
                whole_units.get(&unit_id).cloned().unwrap_or_default()
            } else {
                continue;
            };
            let decision = item.text("decision")?;
            let result = object! {
                "decision" => if decision.is_empty() { "translate" } else { &*decision },
                "translated_text" => translated,
                "final_status" => &*item.text("final_status")?,
                "translation_diagnostics" => item.child("translation_diagnostics")?.clone(),
            };
            for issue in reviewer.review(item, &result)? {
                let mut issue = issue.to_json();
                if !unit_id.is_empty() {
                    issue.insert("translation_unit_id", unit_id.as_str());
                    issue.insert("translation_unit_member_ids", retainpdf_py::list(item.child("translation_unit_member_ids")?)?);
                }
                let page = number(item.field("page_idx")?, *page)?;
                issue.insert("page_idx", page);
                issue.insert("page_number", page + 1);
                // 第 0 块会写成 -1，和 Python 版一样。
                issue.insert("block_idx", number(item.field("block_idx")?, -1)?);
                issue.insert("policy_state", policy_state(item)?);
                issues.push(issue);
            }
        }
    }
    let tally = |key: &str| {
        let mut counts = Object::new();
        for name in issues.iter().filter_map(|issue| issue.get(key)?.as_str()) {
            let count = counts.get(name).and_then(Value::as_i64).unwrap_or(0);
            counts.insert(name, count + 1);
        }
        counts
    };
    let (kinds, severities) = (tally("kind"), tally("severity"));
    Ok(object! {
        "schema" => TRANSLATION_REVIEW_SCHEMA,
        "schema_version" => TRANSLATION_REVIEW_SCHEMA_VERSION,
        "reviewed_item_count" => count,
        "issue_count" => issues.len() as i64,
        "has_errors" => severities.get("error").is_some(),
        "issue_summary" => kinds,
        "severity_summary" => severities,
        "issues" => issues.into_iter().map(Value::from).collect::<Vec<_>>(),
    })
}

/// `int(value or default)`
fn number(value: &Value, default: i64) -> Result<i64> {
    if !truthy(value) {
        return Ok(default);
    }
    int(value)?.as_i64().ok_or_else(|| Error::overflow("Python int too large to convert to C ssize_t"))
}

/// 几块一起翻的单元编号；单独翻的是空串。
fn shared_unit_id(item: &Value) -> Result<String> {
    match or_empty(item.field("translation_unit_member_ids")?).as_array() {
        Some(members) if members.len() >= 2 => Ok(item.text("translation_unit_id")?.into_owned()),
        _ => Ok(String::new()),
    }
}

/// 单元编号 → 整组的译文：块上记着就用，没有就按成员的顺序拼。
fn unit_translations(book: &Pages) -> Result<HashMap<String, String>> {
    #[derive(Default)]
    struct Parts {
        whole: String,
        order: Vec<String>,
        texts: HashMap<String, String>,
    }
    let mut units: HashMap<String, Parts> = HashMap::new();
    for item in book.values().flatten() {
        let unit_id = shared_unit_id(item)?;
        if unit_id.is_empty() {
            continue;
        }
        let unit = units.entry(unit_id).or_default();
        if unit.whole.is_empty() {
            unit.whole =
                first_text(item, &["translation_unit_protected_translated_text", "translation_unit_translated_text"])?;
        }
        if unit.order.is_empty() {
            let members = item.children("translation_unit_member_ids")?;
            unit.order = members.iter().map(|id| str(id).into_owned()).collect();
        }
        let text = first_text(item, &["protected_translated_text", "translated_text"])?;
        unit.texts.insert(item.text("item_id")?.into_owned(), text);
    }
    let whole = |unit: Parts| {
        if !unit.whole.is_empty() {
            return unit.whole;
        }
        let texts = unit.order.iter().filter_map(|id| unit.texts.get(id)).filter(|text| !text.is_empty());
        texts.map(String::as_str).collect::<Vec<_>>().join(" ")
    };
    Ok(units.into_iter().map(|(id, unit)| (id, whole(unit))).collect())
}

/// 审查时这一块是什么情况，前端照着解释。
fn policy_state(item: &Value) -> Result<Object> {
    let mut out = Object::new();
    let mut text = |key: &str| -> Result<()> {
        out.insert(key, &*item.text(key)?);
        Ok(())
    };
    for key in [
        "item_id",
        "block_type",
        "block_kind",
        "raw_block_type",
        "source_text",
        "protected_source_text",
        "translation_unit_protected_source_text",
        "classification_label",
    ] {
        text(key)?;
    }
    out.insert("should_translate", get_or(item, "should_translate", true)?);
    out.insert("policy_translate", item.field("policy_translate")?.clone());
    for key in ["skip_reason", "final_status"] {
        out.insert(key, &*item.text(key)?);
    }
    let diagnostics = item.field("translation_diagnostics")?;
    out.insert("translation_diagnostics", diagnostics.as_object().cloned().unwrap_or_default());
    Ok(out)
}
