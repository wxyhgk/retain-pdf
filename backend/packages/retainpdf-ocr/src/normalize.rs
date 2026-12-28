//! 原始结果 → `document.v1` 和报告，坐标对齐到原文 PDF。
use crate::{Job, Result};
use retainpdf_json::Value;
use retainpdf_normalize::passes::geometry::align_document_to_pdf;
use retainpdf_normalize::passes::ocr_model::no_model;
use retainpdf_normalize::schema::reporting::{build_normalization_summary, refresh_report_for_final_document};
use retainpdf_normalize::schema::validator::build_validation_report;
use retainpdf_normalize::schema::{adapt_path, adapt_payload, build, AdaptOptions};
use retainpdf_normalize::source_pdf::SourcePdf;
use retainpdf_py::{str, Py};
use retainpdf_stage_base::error::ErrorInfo;
use retainpdf_stage_base::io::{save_json, save_json_atomic, Layout};
use std::path::Path;

fn align(job: &Job, document: &mut Value, pdf: &SourcePdf) -> Result<()> {
    Ok(align_document_to_pdf(document, pdf, &no_model, &|line| job.log.say(line))?)
}

/// 出错记在「归一化」头上，不算服务商的。
pub fn at_normalization(error: impl Into<crate::Error>) -> crate::Error {
    let mut error = error.into();
    error.failure_stage = "normalization".into();
    error
}

pub fn glm_ocr(job: &Job, payload: &Value, source_json_path: &Path, pdf: &SourcePdf) -> Result<(Value, Value)> {
    let model = retainpdf_py::str_or_empty(&payload["model"]);
    let options = AdaptOptions {
        document_id: &job.dirs.id(),
        source_json_path,
        provider: "glm_ocr",
        provider_version: &model,
        allow_provider_mismatch: false,
    };
    let done = || -> Result<_> {
        let (mut document, report) = build(payload, "glm_ocr", &options)?;
        align(job, &mut document, pdf)?;
        let report = refresh_report_for_final_document(&report, &document)?;
        Ok((document, report))
    };
    done().map_err(at_normalization)
}

/// 命令交回来的原始输出；`provider` 是配置里指定的转换器，和认出来的对不上也照做。
pub fn local(job: &Job, source_json: &Path, provider: &str, source_pdf: &Path) -> Result<(Value, Value)> {
    let done = || -> Result<_> {
        let (mut document, report) = adapt_path(&AdaptOptions {
            document_id: &job.dirs.id(),
            source_json_path: source_json,
            provider,
            provider_version: "local",
            allow_provider_mismatch: true,
        })?;
        align(job, &mut document, &SourcePdf::open(source_pdf)?)?;
        let report = refresh_report_for_final_document(&report, &document)?;
        Ok((document, report))
    };
    done().map_err(at_normalization)
}

/// 报告里只换校验那一段，补默认值的次数还是适配时的。
pub fn paddle(job: &Job, payload: &Value, source_json: &Path, model: &str, pdf: &SourcePdf) -> Result<(Value, Value)> {
    let done = || -> Result<_> {
        let (mut document, mut report) = adapt_payload(
            payload,
            &AdaptOptions {
                document_id: &job.dirs.id(),
                source_json_path: source_json,
                provider: "paddle",
                provider_version: model,
                allow_provider_mismatch: false,
            },
        )?;
        align(job, &mut document, pdf)?;
        let mut validation = build_validation_report(&document)?;
        validation.set("coordinate_space", "pdf_point")?;
        report.set("validation", validation)?;
        Ok((document, report))
    };
    done().map_err(at_normalization)
}

/// 整份做完，写 `ocr/normalized/` 的两个文件，返回文档。
pub fn save_paddle(
    job: &Job, payload: &Value, source_json: &Path, model: &str, pdf: &SourcePdf, is_atomic: bool,
) -> Result<(Value, Value)> {
    let (path, report_path) = (job.dirs.document(), job.dirs.report());
    let (document, report) = paddle(job, payload, source_json, model, pdf).map_err(|error| {
        if error.kind != "DocumentSchemaValidationError" {
            return error;
        }
        let message = format!("normalized document schema validation failed: path={} error={}", path.display(), error.message);
        ErrorInfo { cause: Some(error), ..ErrorInfo::new("RuntimeError", message) }.into()
    })?;
    let save = |path: &Path, value: &Value, layout: Layout| match is_atomic {
        true => save_json_atomic(path, value, layout, true),
        false => save_json(path, value, layout),
    };
    save(&path, &document, Layout::Compact)?;
    save(&report_path, &report, Layout::Indent(2))?;
    let (checked, summary) = (&report["validation"], build_normalization_summary(&report)?);
    let fields = |from: &Value, names: &[(&str, &str)]| {
        names.iter().map(|(label, key)| format!("{label}={} ", str(&from[*key]))).collect::<String>()
    };
    let names = [("schema", "schema"), ("version", "schema_version"), ("pages", "page_count"), ("blocks", "block_count")];
    job.log.say(&format!("normalized document validated: {}path={}", fields(checked, &names), path.display()));
    let names = [
        ("provider", "provider"),
        ("detected", "detected_provider"),
        ("pages_observed", "pages_observed"),
        ("blocks_observed", "blocks_observed"),
        ("defaulted_document_fields", "defaulted_document_fields"),
        ("defaulted_page_fields", "defaulted_page_fields"),
        ("defaulted_block_fields", "defaulted_block_fields"),
    ];
    job.log.say(&format!("normalized document report: {}path={}", fields(&summary, &names), report_path.display()));
    Ok((document, report))
}
