//! 引擎的排版报告转成对外的 `fit_report.v1.json`：每块最后多大字号、缩没缩、溢没溢出。

use std::collections::BTreeMap;

use retainpdf_json::{object, Object, Value};
use retainpdf_py::round;

/// 超出框不到半点，看不出来。
const OVERFLOW_TOLERANCE: f64 = 0.5;
/// 缩得比这少是浮点误差。
const SHRUNK: f64 = 0.995;

fn number(value: &Value) -> f64 {
    let number = match value {
        Value::String(text) => text.trim().parse().ok(),
        value => value.as_f64(),
    };
    number.filter(|number: &f64| !number.is_nan()).unwrap_or(0.0)
}

fn list(value: &Value) -> Value {
    value.as_array().map_or_else(|| Value::Array(Vec::new()), |items| Value::Array(items.to_vec()))
}

fn object_of(value: &Value) -> Value {
    value.as_object().map_or_else(|| Object::new().into(), |object| object.clone().into())
}

struct Entry {
    page: i64,
    item: String,
    scale: f64,
    size: f64,
    is_over: bool,
    value: Value,
}

fn entry(block: &Value) -> Entry {
    let size = number(&block["final_font_size"]);
    let seed = Some(number(&block["seed_font_size"])).filter(|seed| *seed != 0.0).unwrap_or(size);
    let scale = if seed > 0.0 { round(size / seed, 4) } else { 1.0 };
    let over = number(&block["overflow_pt"]);
    let text = |keys: &[&str]| keys.iter().find_map(|key| block[*key].as_str().filter(|text| !text.is_empty())).unwrap_or_default().to_owned();
    let (page, item) = (number(&block["page"]) as i64 + 1, text(&["item_id", "id"]));
    let value = object! {
        "item_id" => &*item,
        "page" => page,
        "block_id" => text(&["id"]),
        "kind" => text(&["kind"]),
        "measured" => true,
        "base_font_size" => round(seed, 2),
        "final_font_size" => round(size, 2),
        "min_font_size" => Value::Null,
        "scale" => scale,
        "tier" => if scale < SHRUNK { "shrink" } else { "base" },
        "emergency_tier" => false,
        "fit_mode" => "measured",
        "overflow" => over > OVERFLOW_TOLERANCE,
        "overflow_pt" => round(over, 3),
        "overflow_right_pt" => round(number(&block["overflow_right_pt"]), 3),
        "overflow_chars_estimate" => 0_i64,
        "needed_height_pt" => Value::Null,
        "available_height_pt" => Value::Null,
        "final_leading_em" => Value::Null,
        "text_chars" => 0_i64,
        "lines" => number(&block["lines"]) as i64,
        "stop_reason" => block["stop_reason"].clone(),
    };
    Entry { page, item, scale, size: round(size, 2), is_over: over > OVERFLOW_TOLERANCE, value }
}

fn count<'a>(entries: impl Iterator<Item = &'a Entry>, is: impl Fn(&Entry) -> bool) -> i64 {
    entries.filter(|entry| is(entry)).count() as i64
}

fn summary(entries: &[&Entry]) -> Object {
    let all = || entries.iter().copied();
    let least = |value: fn(&Entry) -> f64| all().map(value).min_by(f64::total_cmp).map(Value::from).unwrap_or_default();
    let mean = (!entries.is_empty()).then(|| round(all().map(|entry| entry.scale).sum::<f64>() / entries.len() as f64, 4));
    let summary = object! {
        "blocks" => entries.len() as i64,
        "measured_blocks" => entries.len() as i64,
        "shrunk_blocks" => count(all(), |entry| entry.scale < SHRUNK),
        "emergency_blocks" => 0_i64,
        "overflow_blocks" => count(all(), |entry| entry.is_over),
        "overflow_chars_estimate" => 0_i64,
        "mean_scale" => mean.map(Value::from).unwrap_or_default(),
        "min_scale" => least(|entry| entry.scale),
        "min_final_font_size" => least(|entry| entry.size),
    };
    summary.as_object().cloned().unwrap_or_default()
}

/// 公式查出来的结果，写进报告。
#[derive(Debug, Clone, Default)]
pub struct Formulas {
    /// 引擎第一遍报的排不出来的公式。
    pub failed: Vec<Value>,
    /// 因此改回原文的块。
    pub kept: Vec<Value>,
    /// 还看得见 LaTeX 的块。
    pub visible: Vec<Value>,
}

/// `now` 是写进报告的时间。
pub fn fit_report(report: &Value, mode: &str, seconds: f64, formulas: &Formulas, now: &str) -> Value {
    let entries: Vec<Entry> = report["blocks"].as_array().unwrap_or_default().iter().map(entry).collect();
    let mut pages: BTreeMap<i64, Vec<&Entry>> = BTreeMap::new();
    for entry in &entries {
        pages.entry(entry.page).or_default().push(entry);
    }
    let mut total = summary(&entries.iter().collect::<Vec<_>>());
    let invariant = |key: &str| number(&report["invariants"][key]) as i64;
    let formula_count = number(&report["math"]["formulas"]) as i64;
    let over: Value = entries.iter().filter(|entry| entry.is_over).map(|entry| Value::from(&*entry.item)).collect();
    let more = [
        ("pages", Value::from(pages.len() as i64)),
        ("pages_with_overflow", Value::from(pages.values().filter(|entries| entries.iter().any(|entry| entry.is_over)).count() as i64)),
        ("overflow_item_ids", over),
        ("emergency_item_ids", Value::Array(Vec::new())),
        ("text_collisions", invariant("line_overlaps").into()),
        ("obstacle_collisions", (invariant("obstacle_hits") + invariant("vector_hits")).into()),
        ("math_formulas", formula_count.into()),
        ("math_failed", (formulas.failed.len() as i64).into()),
        ("math_kept_origin", (formulas.kept.len() as i64).into()),
        ("math_visible_latex", (formulas.visible.len() as i64).into()),
    ];
    for (key, value) in more {
        total.insert(key, value);
    }
    let by_page = pages.iter().map(|(page, entries)| {
        let mut row = object! { "page" => *page }.as_object().cloned().unwrap_or_default();
        summary(entries).iter().for_each(|(key, value)| _ = row.insert(key, value.clone()));
        Value::from(row)
    });
    object! {
        "schema" => "fit_report_v1",
        "schema_version" => 1_i64,
        "status" => "ok",
        "reason" => "",
        "generated_at" => now,
        "source" => object! {
            "render_path" => format!("rpr_fit_{mode}"),
            "measurement" => "rpr_fit_engine",
            "probe_elapsed_seconds" => round(seconds, 3),
            "engine" => object_of(&report["engine"]),
            "engine_report_schema" => report["schema"].as_str().unwrap_or_default(),
            "timings" => object_of(&report["timings"]),
        },
        "params" => object! { "overflow_tolerance_pt" => OVERFLOW_TOLERANCE, "shrunk_scale_threshold" => SHRUNK },
        "summary" => total,
        "pages" => by_page.collect::<Value>(),
        "blocks" => entries.iter().map(|entry| entry.value.clone()).collect::<Value>(),
        "collisions" => list(&report["collisions"]),
        "math" => object! {
            "formulas" => formula_count,
            "failed" => Value::Array(formulas.failed.clone()),
            "kept_origin" => Value::Array(formulas.kept.clone()),
            "visible_latex" => Value::Array(formulas.visible.clone()),
        },
        "invariants" => object_of(&report["invariants"]),
        "body_font" => object_of(&report["body_font"]),
    }
}

/// 摘要里去掉一串串编号，放进任务记录。
pub fn short_summary(report: &Value) -> Object {
    let mut short = report["summary"].as_object().cloned().unwrap_or_default();
    ["overflow_item_ids", "emergency_item_ids"].iter().for_each(|key| _ = short.remove(*key));
    short
}
