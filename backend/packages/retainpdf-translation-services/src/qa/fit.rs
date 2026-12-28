//! 渲染写的 `fit_report.v1.json`：哪些块溢出了，哪些缩到了应急的字号。翻译刚完时还没有它，渲染完再算一次才有。
use super::text::excerpt;
use super::{Item, Severity, Violation};
use retainpdf_json::{object, Object, Value};
use retainpdf_py::{float, int, path_text, read_json, round, sort, str_or_empty, strip, truthy, Error, Py, Result};
use std::collections::HashMap;
use std::path::{Path, PathBuf};

pub(super) const CHECK: &str = "layout_fit";
const FILE_NAME: &str = "fit_report.v1.json";

/// 先看几个固定的地方，再看任务目录下一层、两层。
pub(super) fn locate(job_root: &Path) -> Option<PathBuf> {
    let known = ["artifacts", "rendered", "artifacts/render"].map(|dir| job_root.join(dir).join(FILE_NAME));
    let children = |dirs: &[PathBuf]| {
        let mut out: Vec<PathBuf> =
            dirs.iter().filter_map(|dir| dir.read_dir().ok()).flatten().flatten().map(|entry| entry.path()).collect();
        out.sort();
        out
    };
    let near = children(&[job_root.to_owned()]);
    let far = children(&near);
    known.into_iter().chain(near.into_iter().chain(far).map(|dir| dir.join(FILE_NAME))).find(|path| path.is_file())
}

/// 返回写进报告的总结。
pub(super) fn check(path: Option<&Path>, items: &[Item], out: &mut Vec<Violation>) -> Result<Value> {
    let skipped = |reason: String| {
        let path = path.map(path_text).unwrap_or_default();
        Ok(object! { "status" => "skipped", "reason" => format!("{FILE_NAME} {reason}"), "path" => path })
    };
    let Some(path) = path.filter(|path| path.is_file()) else {
        return skipped("不存在（渲染尚未生成 fit 报告）".into());
    };
    let report = match read_json(path) {
        Ok(report) => report,
        Err(error) => return skipped(format!("无法解析：{}", error.kind)),
    };
    let status = report.as_object().and_then(|report| report.get("status")).map(str_or_empty).unwrap_or_default();
    if !matches!(&*status, "" | "ok") {
        return skipped(format!("状态为 {status}"));
    }
    let by_id: HashMap<&str, &Item> = items.iter().map(|item| (&*item.id, item)).collect();
    let entries = entries(&report);
    let (mut overflows, mut emergencies, mut scales) = (0, 0, Vec::new());
    for entry in &entries {
        let id = entry.text("item_id")?;
        let item = by_id.get(&*id).copied();
        scales.extend(number(entry.field("scale")?)?);
        // 没量过的块不判溢出。
        let is_overflow = truthy(entry.field("overflow")?) && entry.field("measured")?.as_bool() != Some(false);
        let is_emergency = is_tier(entry.field("emergency_tier")?) || entry.text("tier")? == "emergency";
        emergencies += i64::from(is_emergency);
        if !is_overflow && !is_emergency {
            continue;
        }
        const KEYS: [&str; 9] = [
            "final_font_size",
            "base_font_size",
            "scale",
            "emergency_tier",
            "overflow",
            "overflow_chars_estimate",
            "overflow_pt",
            "tier",
            "measured",
        ];
        let known = KEYS.iter().filter_map(|key| Some((*key, entry.as_object()?.get(key)?.clone())));
        let mut evidence: Object = known.collect();
        evidence.insert("translation_excerpt", item.map(|item| excerpt(&item.translated, "")).unwrap_or_default());
        overflows += i64::from(is_overflow);
        let (kind, severity, message) = match is_overflow {
            true => ("layout_overflow", Severity::Major, "译文在版面中放不下，文字溢出文本框"),
            false => ("layout_emergency_tier", Severity::Minor, "译文进入应急缩字档，字号明显小于基准"),
        };
        let page = number(entry.field("page")?)?.filter(|page| *page != 0.0);
        let page_number = match page {
            Some(page) => int(&page.into())?.as_i64().ok_or_else(|| Error::overflow("page number too large"))?,
            None => item.map_or(0, |item| item.page_number),
        };
        out.push(Violation {
            check: CHECK,
            kind,
            severity,
            message: message.into(),
            item_ids: vec![id.into_owned()],
            page_number,
            block_idx: item.map_or(-1, |item| item.block_idx),
            unit_id: item.map(|item| item.unit_id.clone()).unwrap_or_default(),
            scope: "item",
            evidence: evidence.into(),
        });
    }
    let mut summary = object! {
        "status" => "ok",
        "path" => path_text(path),
        "entry_count" => entries.len() as i64,
        "overflow_count" => overflows,
        "emergency_tier_count" => emergencies,
    };
    if !scales.is_empty() {
        sort(&mut scales, |a, b| Ok(a < b))?;
        summary.set("scale_min", round(scales[0], 4))?;
        summary.set("scale_median", round(scales[scales.len() / 2], 4))?;
    }
    Ok(summary)
}

/// 每块一条；直接是列表、包一层、按页分都认。
fn entries(report: &Value) -> Vec<&Value> {
    fn objects(list: &[Value]) -> impl Iterator<Item = &Value> {
        list.iter().filter(|entry| entry.as_object().is_some())
    }
    let Some(fields) = report.as_object() else { return objects(report.as_array().unwrap_or_default()).collect() };
    match ["items", "blocks", "entries"].iter().find_map(|key| fields.get(key)?.as_array()) {
        Some(list) => objects(list).collect(),
        None => objects(fields.get("pages").and_then(Value::as_array).unwrap_or_default()).flat_map(entries).collect(),
    }
}

fn is_tier(value: &Value) -> bool {
    match value {
        Value::Bool(is_on) => *is_on,
        Value::Int(tier) => *tier > 0,
        Value::Float(tier) => *tier > 0.0,
        _ => !matches!(strip(&str_or_empty(value)).to_lowercase().as_str(), "" | "0" | "false" | "none" | "no" | "off" | "normal"),
    }
}

/// 不是数的当作没写。
fn number(value: &Value) -> Result<Option<f64>> {
    match float(value) {
        Ok(number) => Ok(Some(number)),
        Err(error) if error.is_type_or_value() => Ok(None),
        Err(error) => Err(error),
    }
}
