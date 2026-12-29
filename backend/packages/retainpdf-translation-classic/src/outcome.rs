//! 一块翻完、没翻成以后的结果，和写在上面的诊断。
use retainpdf_json::{array, object, Object, Value};
use retainpdf_model_client::payload::{is_internal_placeholder_degraded, result_entry};
use retainpdf_model_client::{ControlContext, Error, Incomplete, IncompleteKind, Result, CONTENT_REJECTED_REASON};
use retainpdf_model_wire::extend;
use retainpdf_py::{dict, round, str_or_empty, strip, truthy, Py};

use crate::placeholders::formula_count;
use crate::segments::{translates_by_segment, window_count, Split};

/// 换成占位符的原文；没有就是空的。
pub fn protected_source(item: &Value) -> retainpdf_py::Result<&str> {
    for key in ["translation_unit_protected_source_text", "protected_source_text"] {
        let value = item.field(key)?;
        if truthy(value) {
            return Ok(value.as_str().unwrap_or(""));
        }
    }
    Ok("")
}

/// 公式多少、走哪条路。
pub fn formula_diagnostics(item: &Value) -> Result<Object> {
    let mut out = Object::new();
    let reason = item.text("group_split_reason")?;
    if !strip(&reason).is_empty() {
        out.insert("group_split_reason", strip(&reason));
    }
    let source = protected_source(item)?;
    let count = formula_count(source)?;
    if count == 0 {
        return Ok(out);
    }
    let split = Split::new(source)?;
    out.insert("formula_placeholder_count", count as i64);
    out.insert("formula_segment_count", split.segments.len() as i64);
    out.insert("effective_formula_segment_count", split.meaningful()? as i64);
    out.insert("formula_window_count", window_count(item)? as i64);
    out.insert("formula_density", round(count as f64 / source.chars().count().max(1) as f64, 4));
    out.insert("formula_route_decision", if translates_by_segment(item)? { "single" } else { "none" });
    out.insert("formula_risk_score", split.risk(source)?);
    if truthy(item.field("_heavy_formula_split_applied")?) {
        out.insert("heavy_block_split_applied", true);
    }
    Ok(out)
}

/// 命中了几条术语；全书一条都没有就不写。
fn term_diagnostics(item: &Value, cx: &ControlContext) -> Result<Object> {
    let summary = cx.term_scope_summary(item)?;
    let mut out = Object::new();
    if truthy(&summary["glossary_total_count"]) || truthy(&summary["abbreviation_total_count"]) {
        out.insert("term_scope", summary);
    }
    Ok(out)
}

/// 译文写进缓存的条件：完整翻好的，或者模型说了不用翻的。
pub fn is_cacheable(payload: &Value) -> bool {
    let status = str_or_empty(&payload["final_status"]).to_lowercase();
    let fallback = str_or_empty(&payload["translation_diagnostics"]["fallback_to"]).to_lowercase();
    truthy(payload)
        && !is_internal_placeholder_degraded(payload)
        && (matches!(strip(&status), "" | "translated") || truthy(&payload["keep_reason"]))
        && strip(&fallback) != "sentence_level"
}

/// 走了哪条路。
#[derive(Default)]
pub struct Route<'a> {
    pub path: &'a [&'a str],
    pub mode: &'a [&'a str],
    pub taxonomy: &'a str,
    pub fallback: &'a str,
    pub reason: &'a str,
}

fn names(names: &[&str]) -> Value {
    names.iter().copied().collect()
}

/// 在译好的结果上写诊断；已经有的 `item_id`、`page_idx` 不改，别的盖掉。
pub fn attach(mut payload: Value, item: &Value, cx: &ControlContext, route: Route) -> Result<Value> {
    let mut out = dict(retainpdf_py::or_empty(&payload["translation_diagnostics"]))?;
    for key in ["item_id", "page_idx"] {
        if !out.contains_key(key) {
            out.insert(key, item.field(key)?.clone());
        }
    }
    out.insert("route_path", names(route.path));
    out.insert("output_mode_path", names(route.mode));
    out.insert("fallback_to", route.fallback);
    out.insert("degradation_reason", route.reason);
    if truthy(&payload["keep_reason"]) {
        out.insert("keep_reason", payload["keep_reason"].clone());
    }
    out.insert("final_status", payload.find("final_status")?.cloned().unwrap_or("translated".into()));
    extend(&mut out, &formula_diagnostics(item)?);
    extend(&mut out, &term_diagnostics(item, cx)?);
    if !route.taxonomy.is_empty() {
        out.insert("error_trace", array![object! { "type" => route.taxonomy }]);
    }
    payload.set("translation_diagnostics", out)?;
    Ok(payload)
}

/// 没翻成，或者故意保留原文。
#[derive(Clone)]
pub struct Ending<'a> {
    pub path: &'a [&'a str],
    pub reason: &'a str,
    pub taxonomy: &'a str,
    pub trace: Value,
    pub fallback: &'a str,
    pub is_dead: bool,
}

impl<'a> Ending<'a> {
    /// 译文不合格；`code` 空着就不写。
    pub fn validation(path: &'a [&'a str], reason: &'a str, code: &str) -> Self {
        let mut trace = object! { "type" => "validation" };
        if let (false, Some(trace)) = (code.is_empty(), trace.as_object_mut()) {
            trace.insert("code", code);
        }
        Self { path, reason, taxonomy: "validation", trace, fallback: "retry_required", is_dead: false }
    }

    /// 没问成。
    pub fn transport(path: &'a [&'a str], reason: &'a str, code: &str) -> Self {
        let trace = object! { "type" => "transport", "code" => code };
        Self { path, reason, taxonomy: "transport", trace, fallback: "retry_required", is_dead: false }
    }

    /// 不再试了，保留原文，不挡导出。
    pub fn dead(self) -> Self {
        Self { fallback: "dead_letter_queue", is_dead: true, ..self }
    }

    /// 记失败。
    pub fn failed(self, item: &Value) -> Result<Value> {
        let path: Vec<_> = self.path.iter().map(|part| if *part == "keep_origin" { "failed" } else { part }).collect();
        self.finish(item, &path, "translate", "failed", self.fallback)
    }

    /// 本来就不用翻。
    pub fn kept(self, item: &Value) -> Result<Value> {
        self.finish(item, self.path, "keep_origin", "kept_origin", "keep_origin")
    }

    fn finish(&self, item: &Value, path: &[&str], decision: &str, status: &str, fallback: &str) -> Result<Value> {
        let mut out = object! {
            "item_id" => item.find("item_id")?.cloned().unwrap_or("".into()), "page_idx" => item.field("page_idx")?.clone(),
            "route_path" => names(path), "error_trace" => array![self.trace.clone()], "fallback_to" => fallback,
            "degradation_reason" => self.reason, "final_status" => status,
        };
        if let Some(out) = out.as_object_mut() {
            extend(out, &formula_diagnostics(item)?);
            if self.is_dead {
                out.insert("dead_letter", true);
            }
        }
        let mut payload = result_entry(decision, "");
        payload.set("final_status", status)?;
        payload.set("error_taxonomy", self.taxonomy)?;
        payload.set("translation_diagnostics", out)?;
        Ok(payload)
    }
}

/// 服务商内容审核没过：不重试，保留原文。不记原文和响应体。
pub fn content_rejected(item: &Value, error: &Error) -> Result<Value> {
    let trace = match error.rejection() {
        Some(rejection) => object! {
            "type" => "content_policy", "code" => rejection.code.as_str(), "provider" => rejection.provider.clone(),
            "http_status" => rejection.http_status, "message" => format!("内容审核未过：{}", rejection.describe()),
        },
        None => object! { "type" => "content_policy", "code" => "content_rejected", "message" => "内容审核未过" },
    };
    let path = &["block_level", "content_rejected", "dlq"];
    let ending = Ending { path, reason: CONTENT_REJECTED_REASON, taxonomy: "content_policy", trace, fallback: "", is_dead: true };
    ending.dead().failed(item)
}

/// 回答被截断、被内容过滤：记失败，等收尾时再补一次。
pub fn output_incomplete(item: &Value, error: &str, incomplete: &Incomplete) -> Result<Value> {
    let kind = incomplete.kind.name();
    let taxonomy = if incomplete.kind == IncompleteKind::ContentFilter { "refusal" } else { "protocol" };
    let trace = object! {
        "type" => taxonomy, "code" => "MODEL_OUTPUT_INCOMPLETE", "kind" => kind,
        "reason" => format!("{}={}", incomplete.field, incomplete.reason), "message" => error,
    };
    let path = &["block_level", "model_output_incomplete", "failed"];
    Ending { path, reason: &format!("model_output_{kind}"), taxonomy, trace, fallback: "retry_required", is_dead: false }.failed(item)
}

/// 单块已经最小，再发也一样长，保留原文。
pub fn request_too_long(item: &Value, error: &Error) -> Result<Value> {
    let trace = object! {
        "type" => "protocol", "code" => "REQUEST_TOO_LONG", "http_status" => error.info.status_code,
        "provider_code" => error.info.provider_code.as_str(),
        "message" => "单次请求太长（超过模型上下文或请求体上限），单块已是最小，保留原文",
    };
    let path = &["block_level", "request_too_long", "failed"];
    Ending { path, reason: "request_too_long", taxonomy: "protocol", trace, fallback: "", is_dead: true }.dead().failed(item)
}
