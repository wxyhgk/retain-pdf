//! 每块的诊断汇总成一份 `translation_diagnostics.json`。
use super::run::RunDiagnostics;
use super::untranslated::{has_repaired_translation_artifact, has_translation_artifact, is_blocking_untranslated};
use crate::status::{FAILED, KEPT_ORIGIN, PARTIALLY_TRANSLATED, TRANSLATED};
use crate::value::{first, first_text};
use crate::Pages;
use retainpdf_json::{object, Object, Value};
use retainpdf_py::{dict, int_or, or_empty, prefix, squeeze, str_or_empty, strip, truthy, Py, Result};
use retainpdf_stage_base::io::{save_json, Layout};
use std::path::Path;

pub fn write_translation_diagnostics(path: &Path, run: &RunDiagnostics, glossary: &Value, pages: &Pages) -> Result<Object> {
    let mut summary = run.build_summary();
    let (items, fields) = aggregate_payload_diagnostics(pages)?;
    for (key, value) in fields.iter() {
        summary.insert(key, value.clone());
    }
    if !items.is_empty() {
        summary.insert("item_diagnostics", items);
    }
    if truthy(glossary) {
        summary.insert("glossary", glossary.clone());
    }
    let summary = Value::from(summary);
    save_json(path, &summary, Layout::Indent(2))?;
    dict(&summary)
}

/// 每块的诊断（补齐了字段），和整份的统计。
pub fn aggregate_payload_diagnostics(pages: &Pages) -> Result<(Vec<Value>, Object)> {
    let mut diagnostics = Vec::new();
    let mut statuses: Object = [TRANSLATED, PARTIALLY_TRANSLATED, KEPT_ORIGIN, FAILED].map(|status| (status, 0)).into_iter().collect();
    let (mut errors, mut formula_routes, mut heavy_splits) = (Object::new(), Object::new(), Object::new());
    // 走的路、几块、几块成了。
    let mut routes: Vec<(String, i64, i64)> = Vec::new();
    let (mut dead_letters, mut unresolved) = (Vec::new(), Vec::new());
    for (page_idx, items) in pages {
        for item in items {
            let recorded = Value::from(dict(item.field("translation_diagnostics")?)?);
            let own_status = item.trimmed("final_status")?;
            let has_text = has_translation_artifact(item)?;
            let recorded_status = match truthy(recorded.field("final_status")?) {
                true => recorded.trimmed("final_status")?,
                false => own_status.clone(),
            };
            if !truthy(&recorded) && recorded_status.is_empty() && !has_text {
                continue;
            }
            // 诊断可能是后来补救之前写的：有译文就以块的状态为准，没有译文时块自己写的失败、保留原文也算数。
            let status = if (own_status == TRANSLATED && has_text) || has_repaired_translation_artifact(item, &recorded)? {
                TRANSLATED.to_owned()
            } else if !own_status.is_empty() && own_status != TRANSLATED && !has_text {
                own_status
            } else if recorded_status.is_empty() {
                TRANSLATED.to_owned()
            } else {
                recorded_status
            };
            let mut entry = complete(item, recorded, *page_idx)?;
            entry.set("final_status", status.as_str())?;
            bump(&mut statuses, &status);

            let route_path = entry.children("route_path")?.into_owned();
            let reason = entry.field("degradation_reason")?;
            let place = |rest: Vec<(&str, Value)>| -> Result<Value> {
                let ids = [("item_id", entry.field("item_id")?.clone()), ("page_idx", entry.field("page_idx")?.clone())];
                Ok(ids.into_iter().chain(rest).collect::<Object>().into())
            };
            if truthy(entry.field("dead_letter")?) || route_path.iter().any(|route| route.as_str() == Some("dlq")) {
                dead_letters.push(place(vec![("reason", or(reason, "dead_letter_queue"))])?);
            }
            if is_blocking_untranslated(item, &entry)? {
                let reason = or(first(&entry, &["degradation_reason", "fallback_to"])?, "untranslated");
                unresolved.push(place(vec![("final_status", status.as_str().into()), ("reason", reason)])?);
            }
            let is_success = i64::from(status == TRANSLATED || status == PARTIALLY_TRANSLATED);
            for route in &route_path {
                let route = str_or_empty(route);
                match routes.iter_mut().find(|(name, ..)| *name == route) {
                    Some((_, count, success)) => (*count, *success) = (*count + 1, *success + is_success),
                    None => routes.push((route.into(), 1, is_success)),
                }
            }
            for error in entry.children("error_trace")?.iter() {
                bump(&mut errors, &or_empty(error).text("type")?);
            }
            bump(&mut formula_routes, &entry.text("formula_route_decision")?);
            let reason = str_or_empty(reason);
            if reason.contains("heavy_formula") {
                bump(&mut heavy_splits, &reason);
            }
            diagnostics.push(entry);
        }
    }
    let routes: Object = routes
        .iter()
        .filter(|(name, ..)| !name.is_empty())
        .map(|(name, count, success)| {
            let rate = retainpdf_py::round(*success as f64 / *count as f64, 4);
            (name.as_str(), object! { "count" => *count, "success_rate" => rate })
        })
        .collect();
    let mut slow = slow_items(&diagnostics)?;
    slow.truncate(20);
    let (dead_letter_count, unresolved_count) = (dead_letters.len(), unresolved.len());
    dead_letters.truncate(100);
    unresolved.truncate(100);
    let fields = [
        ("translation_protocol_version", Value::from("v2")),
        ("status_summary", statuses.into()),
        ("route_summary", routes.into()),
        ("error_summary", errors.into()),
        ("formula_route_summary", formula_routes.into()),
        ("heavy_block_split_summary", heavy_splits.into()),
        ("slow_items", slow.into()),
        ("dead_letter_items", dead_letters.into()),
        ("dead_letter_count", dead_letter_count.into()),
        ("unresolved_items", unresolved.into()),
        ("unresolved_translation_count", unresolved_count.into()),
    ];
    Ok((diagnostics, fields.into_iter().collect()))
}

/// 比平均慢两个标准差、而且超过 30 秒的。
fn slow_items(diagnostics: &[Value]) -> Result<Vec<Value>> {
    let mut latencies = Vec::new();
    for entry in diagnostics {
        latencies.push(int_or(entry.field("latency_ms")?, 0)?.as_i64().unwrap_or(0));
    }
    let known: Vec<f64> = latencies.iter().filter(|latency| **latency > 0).map(|latency| *latency as f64).collect();
    if known.is_empty() {
        return Ok(Vec::new());
    }
    let mean = known.iter().sum::<f64>() / known.len() as f64;
    let variance = known.iter().map(|latency| (latency - mean).powi(2)).sum::<f64>() / known.len() as f64;
    let threshold = ((mean + 2.0 * variance.sqrt()) as i64).max(30_000);
    let mut slow = Vec::new();
    for (entry, latency) in diagnostics.iter().zip(latencies).filter(|(_, latency)| *latency > threshold) {
        slow.push(object! {
            "item_id" => entry.field("item_id")?.clone(),
            "latency_ms" => latency,
            "reason" => or(first(entry, &["degradation_reason", "fallback_to"])?, "slow"),
        });
    }
    Ok(slow)
}

/// 空名字不计。
fn bump(counts: &mut Object, key: &str) {
    if !key.is_empty() {
        let count = counts.get(key).and_then(Value::as_i64).unwrap_or(0);
        counts.insert(key, count + 1);
    }
}

/// `value or fallback`
fn or(value: &Value, fallback: &str) -> Value {
    if truthy(value) { value.clone() } else { fallback.into() }
}

/// 缺的字段补上。
fn complete(item: &Value, mut entry: Value, page_idx: i64) -> Result<Value> {
    let item_id = item.find("item_id")?.cloned().unwrap_or_else(|| "".into());
    let provider = first_text(&entry, &["provider", "provider_family"])?;
    let prompt_mode = first_text(&entry, &["prompt_mode"])?;
    let prompt_mode = if prompt_mode.is_empty() { item.text("math_mode")?.into_owned() } else { prompt_mode };
    let defaults: [(&str, Value); 6] = [
        ("item_id", item_id),
        ("page_idx", page_idx.into()),
        ("provider", if provider.is_empty() { "translation".into() } else { provider.into() }),
        ("prompt_mode", prompt_mode.into()),
        ("request_label", "".into()),
        ("raw_excerpt", raw_excerpt(&entry)?.into()),
    ];
    for (key, value) in defaults {
        if entry.find(key)?.is_none() {
            entry.set(key, value)?;
        }
    }
    Ok(entry)
}

/// 空白并成一个，太长的截断加省略号。
pub(super) fn preview(text: &str, limit: usize) -> String {
    let text = squeeze(text);
    if text.chars().count() <= limit {
        return text;
    }
    prefix(&text, limit - 1).trim_end().to_owned() + "…"
}

/// 模型当时回的原文，截一段。
pub(super) fn raw_excerpt(diagnostics: &Value) -> Result<String> {
    let direct = first(diagnostics, &["raw_excerpt", "raw_output", "raw_response"])?;
    if truthy(direct) {
        return Ok(preview(&str_or_empty(direct), 260));
    }
    for entry in diagnostics.children("error_trace")?.iter().filter(|entry| entry.as_object().is_some()) {
        let candidate = first(entry, &["raw_excerpt", "raw_output", "message"])?;
        if truthy(candidate) {
            return Ok(preview(&str_or_empty(candidate), 260));
        }
    }
    Ok(String::new())
}

/// 非空的文字，掐掉两头空白。
pub(super) fn labels(values: impl IntoIterator<Item = Value>) -> Value {
    values.into_iter().map(|value| strip(&str_or_empty(&value)).to_owned()).filter(|label| !label.is_empty()).collect()
}
