//! 配置里的本机命令：起它，路径经环境变量给它，它写好 `document.v1.json`，或者只写原始输出由这里整理。
//!
//! 命令和转换器只认服务器的配置（`ocr_providers.json` 的默认值、环境变量），不认任务请求里的。
use crate::config::Providers;
use crate::encode::{bytes_repr, split_command};
use crate::{env, normalize, process, runtime, Done, Job, Result};
use retainpdf_json::{object, Object, Value};
use retainpdf_normalize::schema::validator::validate_saved_document_path;
use retainpdf_stage_base::events::Event;
use retainpdf_stage_base::io::{save_json, save_json_atomic, Layout};
use retainpdf_stage_base::paths::resolve;
use std::collections::HashMap;
use std::path::{Path, PathBuf};
use std::time::SystemTime;

/// 配置里没写就看环境变量。
fn setting(providers: &Providers, job: &Job, option: &str, variable: &str) -> Result<String> {
    let configured = providers.option_default(&job.spec.provider, option)?;
    Ok(if configured.is_empty() { env(variable) } else { configured })
}

fn progress(job: &Job, message: &str, pages: Option<i64>) -> Result<()> {
    let payload: Object = pages.iter().map(|_| ("progress_unit", "page")).collect();
    Ok(job.events.stage_progress(Event {
        stage: "ocr_processing",
        substage: "local_provider",
        message,
        stage_detail: message,
        provider: &job.spec.provider,
        progress_current: pages,
        progress_total: pages,
        payload,
        ..Event::default()
    })?)
}

/// 给的是网址时，命令要把原文下载到 `source/`；取最新的一份。
fn downloaded_pdf(dir: &Path) -> Result<PathBuf> {
    let mut newest: Option<(SystemTime, PathBuf)> = None;
    for path in std::fs::read_dir(dir).into_iter().flatten().flatten().map(|entry| entry.path()) {
        let time = path.metadata().and_then(|metadata| metadata.modified()).unwrap_or(SystemTime::UNIX_EPOCH);
        let is_newer = newest.as_ref().is_none_or(|(newest, _)| time > *newest);
        if path.is_file() && path.to_string_lossy().ends_with(".pdf") && is_newer {
            newest = Some((time, path));
        }
    }
    newest.map(|(_, path)| resolve(&path)).ok_or_else(|| {
        let dir = dir.display();
        runtime(format!(
            "remote command OCR provider must materialize a source PDF under {dir} when source.file_url is used"
        ))
    })
}

/// `kind` 是配置里写的种类；内置的 `local` 传空的。
pub(crate) fn run(job: &Job, providers: &Providers, kind: &str) -> Result<Done> {
    let command = setting(providers, job, "command", "RETAIN_LOCAL_OCR_COMMAND")?;
    if command.is_empty() {
        return Err(runtime("local OCR provider requires RETAIN_LOCAL_OCR_COMMAND"));
    }
    let raw_provider = setting(providers, job, "raw_provider", "RETAIN_OCR_RAW_PROVIDER")?;
    let source = job.spec.file_path.as_deref();
    if let Some(missing) = source.filter(|path| !path.exists()) {
        let missing = missing.display();
        return Err(runtime(format!("local OCR provider requires an existing local file_path: {missing}")));
    }
    let (document_path, report_path) = (job.dirs.document(), job.dirs.report());
    let result = job.dirs.ocr.join("result.json");
    let raw_dir = job.dirs.ocr.join("local_raw");
    let raw = raw_dir.join("payload.json");
    for dir in [&job.dirs.ocr.join("normalized"), &raw_dir] {
        std::fs::create_dir_all(dir).map_err(|error| retainpdf_py::Error::os(&error, dir))?;
    }
    let path = |path: &Path| path.display().to_string();
    let variables = HashMap::from([
        ("RETAIN_OCR_PROVIDER", job.spec.provider.clone()),
        ("RETAIN_OCR_PROVIDER_KIND", kind.into()),
        ("RETAIN_OCR_CREDENTIAL", job.credential.clone()),
        ("RETAIN_OCR_SOURCE_PDF", source.map(path).unwrap_or_default()),
        ("RETAIN_OCR_SOURCE_URL", job.spec.file_url.clone()),
        ("RETAIN_OCR_JOB_ROOT", path(&job.dirs.root)),
        ("RETAIN_OCR_SOURCE_DIR", path(&job.dirs.source)),
        ("RETAIN_OCR_DIR", path(&job.dirs.ocr)),
        ("RETAIN_OCR_PROVIDER_RESULT_JSON", path(&result)),
        ("RETAIN_OCR_NORMALIZED_DOCUMENT_JSON", path(&document_path)),
        ("RETAIN_OCR_NORMALIZATION_REPORT_JSON", path(&report_path)),
        ("RETAIN_OCR_PROVIDER_RAW_DIR", path(&raw_dir)),
        ("RETAIN_OCR_RAW_PAYLOAD_JSON", path(&raw)),
        ("RETAIN_OCR_RAW_PROVIDER", raw_provider.clone()),
    ]);
    let timeout = crate::env_float("RETAIN_LOCAL_OCR_COMMAND_TIMEOUT_SECONDS", 0.0);
    let timeout = if timeout > 0.0 { timeout } else { 1800.0 };
    let words = split_command(&command)
        .map_err(|error| runtime(format!("local OCR provider command could not be parsed: {}", error.message)))?;
    if words.is_empty() {
        return Err(runtime("local OCR provider command must not be empty"));
    }
    progress(job, "正在执行本地 OCR provider", None)?;
    let finished = process::run(&words, &job.dirs.root, &variables, timeout)?;
    let is_timeout = finished.code.is_none();
    for output in [&finished.stdout, &finished.stderr].into_iter().filter(|output| !output.is_empty()) {
        job.log.say(&if is_timeout { bytes_repr(output) } else { process::text(output) });
    }
    match finished.code {
        Some(0) => {}
        Some(code) => return Err(runtime(format!("local OCR provider command failed with exit code {code}"))),
        None => return Err(runtime(format!("local OCR provider command timed out after {timeout:.0}s"))),
    }
    let source_pdf = source.map_or_else(|| downloaded_pdf(&job.dirs.source), |path| Ok(path.into()))?;
    if !document_path.exists() {
        let from = if raw.exists() { &raw } else { &result };
        if !from.exists() {
            return Err(runtime(format!(
                "local OCR provider must write either normalized document or raw payload: {} / {}",
                document_path.display(),
                raw.display()
            )));
        }
        let provider = if raw_provider.is_empty() { "generic_flat_ocr" } else { &raw_provider };
        let (document, report) = normalize::local(job, from, provider, &source_pdf)?;
        save_json_atomic(&document_path, &document, Layout::Indent(2), true)?;
        save_json_atomic(&report_path, &report, Layout::Indent(2), true)?;
        if !result.exists() {
            let summary = object! {
                "provider" => "local",
                "raw_provider" => provider,
                "raw_payload_json" => path(from),
                "normalized_document_json" => path(&document_path),
            };
            save_json(&result, &summary, Layout::Indent(2))?;
        }
    }
    let validation = validate_saved_document_path(&document_path).map_err(normalize::at_normalization)?;
    let pages = validation["page_count"].as_i64();
    if !report_path.exists() {
        let report = object! {
            "provider" => "local",
            "detected_provider" => "local",
            "provider_was_explicit" => true,
            "validation" => validation,
        };
        save_json_atomic(&report_path, &report, Layout::Indent(2), true)?;
    }
    if !result.exists() {
        let summary: Value = object! {
            "provider" => "local",
            "provider_key" => job.spec.provider.as_str(),
            "source_pdf" => path(&source_pdf),
            "normalized_document_json" => path(&document_path),
        };
        save_json(&result, &summary, Layout::Indent(2))?;
    }
    progress(job, "本地 OCR provider 已完成", pages)?;
    Ok(Done { source_pdf, result })
}
