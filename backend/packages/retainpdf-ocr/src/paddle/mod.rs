//! PaddleOCR 官方服务：按片并行（[`chunked`]），或者用官方命令行（[`cli`]）。
mod api;
mod chunked;
mod cli;
mod markdown;

use crate::config::Providers;
use crate::{normalize, runtime, Done, Job, Result};
use retainpdf_json::Value;
use retainpdf_normalize::source_pdf::SourcePdf;
use retainpdf_py::{str_or_empty, strip};
use retainpdf_stage_base::io::{save_json, Layout};
use std::path::Path;

/// 配置里、旧任务里写法不一，换成 `official_http` 或 `official_cli`。
fn transport(job: &Job) -> Result<&'static str> {
    let named = job.spec.options.get("transport").map(|name| strip(&str_or_empty(name)).to_owned());
    let named = named.filter(|name| !name.is_empty()).unwrap_or_else(|| crate::env("RETAIN_PADDLE_TRANSPORT"));
    match &*named.to_lowercase() {
        "" | "official_http" | "http" | "official" | "official-http" | "legacy" => Ok("official_http"),
        "official_cli" | "cli" | "official-cli" => Ok("official_cli"),
        other => Err(runtime(format!("unsupported Paddle transport: {other}; expected official_http or official_cli"))),
    }
}

pub(crate) fn run(job: &Job, providers: &Providers) -> Result<Done> {
    if job.credential.is_empty() {
        let message = "Missing Paddle token. Set RETAIN_PADDLE_API_TOKEN or backend/pipeline/.env/paddle.env.";
        return Err(runtime(message));
    }
    let model = providers.paddle_model(&job.spec.paddle_model)?;
    match transport(job)? {
        "official_cli" => cli::run(job, &model),
        _ if job.spec.stream_pages && job.spec.file_url.is_empty() => chunked::run(job, &model),
        _ => Err(runtime("Paddle 整份一个任务由后端自己发请求，不走 provider-ocr")),
    }
}

/// 存原始结果、写 Markdown 和图片、整理成文档。
fn finish(job: &Job, payload: &Value, result: &Path, model: &str, pdf: &SourcePdf, is_atomic: bool) -> Result<Value> {
    save_json(result, payload, Layout::Compact)?;
    if let Some(path) = markdown::materialize(job, payload)? {
        job.log.say(&format!("published markdown: {}", path.display()));
    }
    Ok(normalize::save_paddle(job, payload, result, model, pdf, is_atomic)?.0)
}
