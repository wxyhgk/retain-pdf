//! 入口：原始结果 → `document.v1` 和归一化报告。
use super::contract_v1::enrich_document;
use super::defaults::{apply_document_defaults, dict_field};
use super::validator::build_validation_report;
use crate::passes::formula_numbers::attach_formula_numbers;
use crate::passes::page_bounds::clamp_page_overflow;
use crate::passes::repeated_text::record_repeated_text;
use crate::providers::{Source, PROVIDERS};
use crate::py::{truthy, Error, Py, Result};
use retainpdf_json::{object, parse_bytes, Value};
use std::path::Path;

#[derive(Clone, Copy, Debug)]
pub struct AdaptOptions<'a> {
    pub document_id: &'a str,
    /// 只记进文档和报告；[`adapt_path`] 还从这里读。
    pub source_json_path: &'a Path,
    /// 空的就自己认。
    pub provider: &'a str,
    pub provider_version: &'a str,
    /// 指定的服务商和认出来的对不上也照做。
    pub allow_provider_mismatch: bool,
}

/// 逐家试过去，返回认出了谁、每家的结果。
pub fn detect_ocr_provider_with_report(payload: &Value) -> Value {
    let mut attempts = Vec::new();
    for provider in &PROVIDERS {
        let result = (provider.detect)(payload);
        let matched = result.as_ref().is_ok_and(|matched| *matched);
        let mut attempt = object! { "provider" => provider.name, "matched" => matched };
        if let (Err(error), Some(attempt)) = (result, attempt.as_object_mut()) {
            attempt.insert("error", format!("{}: {error}", error.kind));
        }
        attempts.push(attempt);
        if matched {
            return object! { "matched" => true, "provider" => provider.name, "attempts" => attempts };
        }
    }
    object! { "matched" => false, "provider" => "", "attempts" => attempts }
}

pub fn detect_ocr_provider(payload: &Value) -> Result<&'static str> {
    let found = PROVIDERS.iter().find(|provider| (provider.detect)(payload).unwrap_or(false));
    found.map(|provider| provider.name).ok_or_else(undetected)
}

fn undetected() -> Error {
    Error::runtime("Unable to detect OCR provider for non-normalized payload.")
}

/// 读文件再转。返回（文档，报告）。
pub fn adapt_path(options: &AdaptOptions) -> Result<(Value, Value)> {
    adapt_payload(&parse_bytes(&std::fs::read(options.source_json_path)?)?, options)
}

/// 返回（文档，报告）。
pub fn adapt_payload(payload: &Value, options: &AdaptOptions) -> Result<(Value, Value)> {
    let detection = detect_ocr_provider_with_report(payload);
    let detected = detection["provider"].as_str().unwrap_or_default().to_owned();
    let provider = if options.provider.is_empty() { detected.as_str() } else { options.provider };
    if provider.is_empty() {
        return Err(undetected());
    }
    if !detected.is_empty() && detected != provider && !options.allow_provider_mismatch {
        return Err(Error::runtime(format!(
            "Explicit OCR provider does not match detected provider: provider={provider} detected={detected}. \
             Pass allow_provider_mismatch=True only for a configured raw-provider override."
        )));
    }
    let (document, mut report) = build(payload, provider, options)?;
    report.set("detected_provider", if detected.is_empty() { provider } else { &detected })?;
    report.set("detection", detection)?;
    report.set("provider_was_explicit", !options.provider.is_empty())?;
    report.set("provider_mismatch_allowed", options.allow_provider_mismatch)?;
    Ok((document, report))
}

fn build(payload: &Value, provider: &str, options: &AdaptOptions) -> Result<(Value, Value)> {
    let Some(adapter) = PROVIDERS.iter().find(|adapter| adapter.name == provider) else {
        return Err(Error::runtime(format!("Unsupported OCR provider adapter: {provider}")));
    };
    let source_json_path = path_text(options.source_json_path);
    let mut document = (adapter.build)(Source {
        payload,
        document_id: options.document_id,
        source_json_path: &source_json_path,
        provider_version: options.provider_version,
    })?;
    let defaults = apply_document_defaults(&mut document)?;
    enrich_document(&mut document)?;
    // 取整误差让块超出页边一两个单位：夹回页内，不让整份文档校验失败。
    let clamped = clamp_page_overflow(&mut document)?;
    let repeated_text = record_repeated_text(&mut document)?;
    let formula_numbers = attach_formula_numbers(&mut document)?;
    let mut report = object! {
        "source_json_path" => source_json_path,
        "document_id" => options.document_id,
        "provider" => provider,
        "provider_version" => options.provider_version,
        "defaults" => defaults,
        "validation" => build_validation_report(&document)?,
    };
    if clamped > 0 {
        report.set("page_overflow_clamped_block_count", clamped)?;
    }
    if truthy(&repeated_text) {
        report.set("repeated_text", repeated_text)?;
    }
    if truthy(&formula_numbers["formula_count"]) || truthy(&formula_numbers["number_block_count"]) {
        report.set("formula_numbers", formula_numbers)?;
    }
    let signals = dict_field(document.child("derived")?, "provider_signals")?;
    if !signals.is_empty() {
        report.set("provider_signals", signals)?;
    }
    Ok((document, report))
}

/// `str(Path(…))`：去掉多余的斜杠和 `.`。
fn path_text(path: &Path) -> String {
    let text = path.to_string_lossy();
    let root = match text.len() - text.trim_start_matches('/').len() {
        0 => "",
        2 => "//",
        _ => "/",
    };
    let parts: Vec<&str> = text.split('/').filter(|part| !matches!(*part, "" | ".")).collect();
    match (root, parts.is_empty()) {
        ("", true) => ".".into(),
        _ => format!("{root}{}", parts.join("/")),
    }
}
