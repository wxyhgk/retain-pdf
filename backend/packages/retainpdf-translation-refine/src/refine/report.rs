//! 精修报告 `artifacts/refine_report.v1.json`，格式见 `contracts/refine-report.v1.schema.json`；后端原样转给前端。
use super::review::{CATEGORIES, SEVERITIES};
use retainpdf_json::{array, object, Object, Value};
use retainpdf_py::{int_or, round, str_or_empty, truthy, Result};
use retainpdf_stage_base::io::{replace_file, save_json_atomic, Layout};
use retainpdf_stage_base::time::{micros, to_seconds};
use retainpdf_translation_services::qa::Item;
use std::collections::{BTreeMap, HashSet};
use std::path::{Path, PathBuf};
use std::time::SystemTime;

/// 为什么没做完。
pub mod stop {
    pub const MAX_ITEMS: &str = "max_items";
    pub const MAX_TOKENS: &str = "max_tokens";
    pub const NO_MODEL: &str = "llm_unavailable";
    pub const MODEL_ERROR: &str = "llm_error";
    pub const ERROR: &str = "error";
}

pub fn path(job_root: &Path) -> PathBuf {
    job_root.join("artifacts/refine_report.v1.json")
}

/// 这份报告的时间写成 `+00:00`，不是 `Z`。
pub fn now() -> String {
    to_seconds(micros(SystemTime::now())).replace('Z', "+00:00")
}

fn count<'a>(rows: impl Iterator<Item = &'a Value>, key: &str) -> BTreeMap<&'a str, i64> {
    let mut counts = BTreeMap::new();
    for row in rows {
        *counts.entry(row.get(key).and_then(Value::as_str).unwrap_or_default()).or_default() += 1;
    }
    counts
}

pub fn sorted_counts(counts: BTreeMap<&str, i64>) -> Object {
    counts.into_iter().collect()
}

pub fn findings_summary(findings: &[Value]) -> Value {
    let pick = |key: &str, all: &[&str]| {
        let counts = count(findings.iter(), key);
        all.iter().map(|name| (*name, counts.get(name).copied().unwrap_or(0))).collect::<Object>()
    };
    let mut matrix = Object::new();
    for finding in findings {
        let category = finding["category"].as_str().unwrap_or_default();
        if !matrix.contains_key(category) {
            let same = findings.iter().filter(|other| other["category"].as_str() == Some(category));
            let counts = count(same, "severity");
            matrix.insert(category, SEVERITIES.iter().map(|name| (*name, counts.get(name).copied().unwrap_or(0))).collect::<Object>());
        }
    }
    object! {
        "finding_count" => findings.len(),
        "item_count" => findings.iter().map(|finding| finding["item_id"].as_str()).collect::<HashSet<_>>().len(),
        "by_category" => pick("category", &CATEGORIES),
        "by_severity" => pick("severity", &SEVERITIES),
        "by_origin" => pick("origin", &["review", "qa", "rule"]),
        "by_category_and_severity" => matrix,
    }
}

pub fn fixes_summary(fixes: &[Value]) -> Value {
    let with = |status: &'static str| fixes.iter().filter(move |fix| fix["status"].as_str() == Some(status));
    // 拒绝率只看模型给的修改，按规则改的不算。高说明挑错或修改在瞎报。
    let of_model = |status| with(status).filter(|fix| fix["origin"].as_str() != Some("rule")).count();
    let (applied, rejected) = (of_model("applied"), of_model("rejected"));
    let rate = (applied + rejected > 0).then(|| round(rejected as f64 / (applied + rejected) as f64, 4));
    object! {
        "item_count" => fixes.len(),
        "applied" => with("applied").count(),
        "rejected" => with("rejected").count(),
        "skipped" => with("skipped").count(),
        "rejection_rate" => rate,
        "reject_reasons" => sorted_counts(count(with("rejected"), "reject_reason")),
        "skip_reasons" => sorted_counts(count(with("skipped"), "reject_reason")),
    }
}

pub fn qa_summary(report: &Value) -> Result<Value> {
    let summary = &report["summary"];
    let object = |key: &str| if truthy(&summary[key]) { summary[key].clone() } else { Object::new().into() };
    Ok(object! {
        "violation_count" => int_or(&summary["violation_count"], 0)?,
        "by_severity" => object("by_severity"),
        "by_check" => object("by_check"),
        "items_with_violations" => int_or(&summary["items_with_violations"], 0)?,
        "clean_unit_rate" => summary["clean_unit_rate"].clone(),
    })
}

/// 改过的块里，哪些违规没了，哪些是新冒出来的。
pub fn qa_delta(before: &Value, after: &Value, items: &HashSet<String>) -> Value {
    let keys = |report: &Value| {
        let mut counts: BTreeMap<[String; 4], i64> = BTreeMap::new();
        for violation in report["violations"].as_array().unwrap_or_default() {
            let id = str_or_empty(&violation["location"]["item_id"]).into_owned();
            if items.contains(&id) {
                let [check, kind, severity] = ["check", "type", "severity"].map(|key| str_or_empty(&violation[key]).into_owned());
                *counts.entry([id, check, kind, severity]).or_default() += 1;
            }
        }
        counts
    };
    let (before, after) = (keys(before), keys(after));
    let missing = |left: &BTreeMap<[String; 4], i64>, right: &BTreeMap<[String; 4], i64>| -> Vec<Value> {
        let rows = left.iter().map(|(key, count)| (key, count - right.get(key).copied().unwrap_or(0)));
        rows.filter(|(_, count)| *count > 0)
            .map(|([id, check, kind, severity], count)| {
                object! {
                    "item_id" => id.as_str(),
                    "check" => check.as_str(),
                    "type" => kind.as_str(),
                    "severity" => severity.as_str(),
                    "count" => count,
                }
            })
            .collect()
    };
    object! { "resolved" => missing(&before, &after), "introduced" => missing(&after, &before) }
}

/// 还有几块没审到，从哪页接着审。上限以外的、那一批请求失败的都算没审到。
pub fn coverage(scoped: &[Item], reviewed: &HashSet<String>) -> [(&'static str, Value); 2] {
    let mut left = scoped.iter().filter(|item| !reviewed.contains(&item.id));
    let next_page = left.clone().next().map(|item| item.page_number);
    [("unreviewed_item_count", left.by_ref().count().into()), ("next_page", next_page.into())]
}

/// 进度里给人看的一句结果；没审完的说清停在哪、为什么。
pub fn done_message(report: &Value) -> String {
    let (review, fixes) = (&report["review"], &report["fix_summary"]);
    let number = |value: &Value| value.as_i64().unwrap_or(0);
    let tail = format!(
        "发现 {} 处，采纳 {}，拒绝 {}，跳过 {}",
        number(&review["summary"]["finding_count"]), number(&fixes["applied"]), number(&fixes["rejected"]), number(&fixes["skipped"]),
    );
    if report["status"].as_str() == Some("failed") {
        return format!("精修出错，没有做完：{tail}");
    }
    let Some(page) = review["next_page"].as_i64() else { return format!("精修完成：{tail}") };
    let reason = match report["stopped_reason"].as_str() {
        Some(stop::MAX_ITEMS) => "达到块数上限",
        Some(stop::MAX_TOKENS) => "达到用量上限",
        Some(stop::NO_MODEL) => "没有可用的模型",
        Some(stop::MODEL_ERROR) => "模型调用都失败了",
        Some(stop::ERROR) => "出错",
        _ => "没有审完",
    };
    let total = number(&review["candidate_item_count"]);
    let done = total - number(&review["unreviewed_item_count"]);
    format!("精修只审到第 {page} 页之前（{reason}，审了 {done}/{total} 块），可以从第 {page} 页接着精修：{tail}")
}

/// 上一次的报告挪进 `refine_history/`，接着精修、重复精修都不丢。
pub fn write(job_root: &Path, report: &Value) -> Result<PathBuf> {
    let path = path(job_root);
    if path.is_file() {
        let history = path.with_file_name("refine_history");
        std::fs::create_dir_all(&history)?;
        let now = micros(SystemTime::now());
        let stamp = to_seconds(now).replace(['-', ':', 'Z'], "");
        replace_file(&path, &history.join(format!("refine_report-{stamp}{:06}Z.v1.json", now.rem_euclid(1_000_000))))?;
    }
    save_json_atomic(&path, report, Layout::Indent(2), true)?;
    Ok(path)
}

/// 什么都还没做时的样子，各项边做边填。
pub fn blank(config: &super::Config, identity: Value) -> Value {
    object! {
        "schema" => "refine_report_v1",
        "schema_version" => 1,
        "generated_at" => now(),
        "status" => "completed",
        "mode" => config.mode.as_str(),
        "trigger" => if config.is_manual { "manual" } else { "auto" },
        "scope" => object! { "start_page" => config.start_page, "end_page" => config.end_page, "page_base" => 1 },
        "models" => Object::new(),
        "limits" => object! {
            "max_items" => config.max_items,
            "max_tokens" => config.max_tokens,
            "review_batch_size" => super::review::BATCH_SIZE,
            "fix_batch_size" => super::fix::BATCH_SIZE,
            "max_fix_rounds" => 1,
            "length_budget_ratio" => 1.1,
            "fix_severities" => array!["critical", "major"],
        },
        "stopped_reason" => Value::Null,
        "prompt_versions" => object! { "review" => "refine_review.v1", "fix" => "refine_fix.v1" },
        "translation" => object! { "before" => identity, "after" => Value::Null },
        "review" => object! {
            "candidate_item_count" => 0,
            "reviewed_item_count" => 0,
            "batch_count" => 0,
            "failed_batch_count" => 0,
            "raw_finding_count" => 0,
            "discarded" => Object::new(),
            "summary" => findings_summary(&[]),
            "findings" => array![],
        },
        "fixes" => array![],
        "fix_summary" => fixes_summary(&[]),
        "token_usage" => super::chat::Tokens::default().to_json(),
        "qa_before" => Value::Null,
        "qa_after" => Value::Null,
        "qa_delta" => object! { "resolved" => array![], "introduced" => array![] },
        "errors" => array![],
        "elapsed_ms" => 0,
    }
}

