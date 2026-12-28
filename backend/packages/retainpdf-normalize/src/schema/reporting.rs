//! 归一化报告：摘要，以及文档定稿以后把报告重新算一遍。
use super::defaults::{count_pages_and_blocks, dict_field, int_field};
use super::validator::build_validation_report;
use crate::py::{int_or, len, list, or_empty, truthy, type_name, Error, Py, Result};
use retainpdf_json::{object, parse_bytes, Value};
use std::path::Path;

/// 没有这个文件就是空的。
pub fn load_normalization_report(path: &Path) -> Result<Value> {
    if !path.exists() {
        return Ok(object! {});
    }
    Ok(parse_bytes(&std::fs::read(path)?)?)
}

/// 补默认值的次数加起来。
fn sum_hits(hits: &Value) -> Result<i64> {
    let Some(hits) = hits.as_object() else {
        return Err(Error::attribute(format!("'{}' object has no attribute 'values'", type_name(hits))));
    };
    hits.iter().try_fold(0i64, |total, (_, count)| Ok(total.saturating_add(int_or(count, 0)?.as_i64().unwrap_or(i64::MAX))))
}

pub fn build_normalization_summary(report: &Value) -> Result<Value> {
    let data = or_empty(report);
    let defaults = data.child("defaults")?;
    let validation = data.child("validation")?;
    let detection = data.child("detection")?;
    let document_defaults = defaults.child("document_defaults")?;
    let page_defaults = defaults.child("page_defaults")?;
    let block_defaults = defaults.child("block_defaults")?;
    let flag = |source: &Value, key: &str| source.field(key).map(truthy);
    let count = |key: &str| int_field(validation, key);
    let attempts = detection.field("attempts")?;
    Ok(object! {
        "provider" => data.text("provider")?.into_owned(),
        "detected_provider" => data.text("detected_provider")?.into_owned(),
        "provider_was_explicit" => flag(data, "provider_was_explicit")?,
        "pages_observed" => int_field(defaults, "pages_seen")?,
        "blocks_observed" => int_field(defaults, "blocks_seen")?,
        "defaulted_document_fields" => sum_hits(document_defaults)?,
        "defaulted_page_fields" => sum_hits(page_defaults)?,
        "defaulted_block_fields" => sum_hits(block_defaults)?,
        "any_defaults_applied" => truthy(document_defaults) || truthy(page_defaults) || truthy(block_defaults),
        "valid" => flag(validation, "valid")?,
        "complete" => flag(validation, "complete")?,
        "warnings" => list(validation.field("warnings")?)?,
        "page_count" => count("page_count")?,
        "block_count" => count("block_count")?,
        "asset_count" => count("asset_count")?,
        "referenced_asset_count" => count("referenced_asset_count")?,
        "unreferenced_asset_count" => count("unreferenced_asset_count")?,
        "provider_markdown_image_count" => count("provider_markdown_image_count")?,
        "covered_provider_markdown_image_count" => count("covered_provider_markdown_image_count")?,
        "uncovered_provider_markdown_image_count" => count("uncovered_provider_markdown_image_count")?,
        "asset_block_count" => count("asset_block_count")?,
        "linked_asset_block_count" => count("linked_asset_block_count")?,
        "unlinked_asset_block_count" => count("unlinked_asset_block_count")?,
        "zero_segment_bbox_count" => count("zero_segment_bbox_count")?,
        "approximate_segment_bbox_count" => count("approximate_segment_bbox_count")?,
        "coordinate_space" => validation.text("coordinate_space")?.into_owned(),
        "geometry_bbox_consistent" => flag(validation, "geometry_bbox_consistent")?,
        "detection_matched" => flag(detection, "matched")?,
        "detection_attempts" => if truthy(attempts) { len(attempts)? } else { 0 },
    })
}

/// 文档缩放到 PDF 坐标、改完以后，按最后的样子重新校验，更新报告。
pub fn refresh_report_for_final_document(report: &Value, document: &Value) -> Result<Value> {
    let mut refreshed = Value::from(crate::py::dict(report)?);
    let (pages_seen, blocks_seen) = count_pages_and_blocks(document)?;
    let mut defaults = dict_field(report, "defaults")?;
    defaults.insert("pages_seen", pages_seen);
    defaults.insert("blocks_seen", blocks_seen);
    refreshed.set("defaults", defaults)?;
    let mut validation = build_validation_report(document)?;
    validation.set("coordinate_space", "pdf_point")?;
    refreshed.set("validation", validation)?;
    let derived = document.child("derived")?;
    let signals = dict_field(derived, "provider_signals")?;
    if !signals.is_empty() {
        refreshed.set("provider_signals", signals)?;
    }
    let formula_numbers = derived.field("formula_numbers")?;
    if formula_numbers.as_object().is_some() {
        refreshed.set("formula_numbers", formula_numbers.clone())?;
    }
    Ok(refreshed)
}
