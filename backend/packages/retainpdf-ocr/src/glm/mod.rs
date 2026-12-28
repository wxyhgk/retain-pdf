//! 智谱 GLM-OCR：原文按页分片交，拼成一份原始结果，按块的框从原文裁图，整理成 `document.v1`。
//!
//! 片小一点进度、断点更细，不多花钱；几片同时交也不更快（服务端按 Key 排队），一般就一片一片来。
mod api;
mod chunks;
mod repair;
mod result;

use crate::digital::Digital;
use crate::{env_int, normalize, pages, Done, Job, Result};
use chunks::Chunks;
use result::Merged;
use retainpdf_json::{object, Value};
use retainpdf_normalize::passes::pdf::Pdf;
use retainpdf_py::{float, float_or_zero, lines, str, str_or_empty, truthy};
use retainpdf_stage_base::events::Event;
use retainpdf_stage_base::io::{save_json, save_json_atomic, Layout};
use retainpdf_stage_base::ocr_stream::OcrStreamWriter;
use retainpdf_stage_base::upstream::upstream_info;
use retainpdf_stage_base::{cache_ttl, paths};
use std::borrow::Cow;
use std::path::PathBuf;

const PROVIDER: &str = "glm_ocr";
/// 服务端一次最多收这么多页。
const MAX_PAGES: i64 = 100;

fn label(block: &Value) -> Cow<'_, str> {
    let native = &block["native_label"];
    str_or_empty(if truthy(native) { native } else { &block["label"] })
}

/// 没有框、不是四个数的当全 0。
fn bbox(block: &Value) -> Result<[f64; 4]> {
    let Some([x1, y1, x2, y2]) = block["bbox_2d"].as_array() else { return Ok([0.0; 4]) };
    Ok([float(x1)?, float(y1)?, float(x2)?, float(y2)?])
}

fn side(meta: &Value, name: &str) -> Result<f64> {
    Ok(float_or_zero(&meta[name])?)
}

fn progress(job: &Job, message: &str, count: Option<(usize, usize)>, payload: Value) -> Result<()> {
    Ok(job.events.stage_progress(Event {
        stage: "ocr_processing",
        substage: PROVIDER,
        message,
        stage_detail: message,
        provider: PROVIDER,
        progress_current: count.map(|(current, _)| current as i64),
        progress_total: count.map(|(_, total)| total as i64),
        payload: payload.as_object().cloned().unwrap_or_default(),
        ..Event::default()
    })?)
}

/// 有几页留空就在进度里说清是哪几页；切成两半才认出来的只写日志。
fn report_empty_pages(job: &Job, fallbacks: &[Value]) -> Result<()> {
    let failed: Vec<_> = fallbacks.iter().filter(|item| item["mode"] == "failed".into()).map(|item| item["page"].clone()).collect();
    if failed.is_empty() {
        return Ok(());
    }
    let shown: Vec<_> = failed.iter().take(20).map(str).collect();
    let more = if failed.len() > 20 { "……" } else { "" };
    let message = format!("GLM-OCR 有 {} 页认不出来，这几页留空：第 {}{more} 页", failed.len(), shown.join("、"));
    job.log.say(&format!("glm-ocr: {message}"));
    progress(job, &message, None, object! { "failed_pages" => failed })
}

/// 一年以前写的先清掉：省的是 OCR 的钱，期限给长。
fn shared_cache() -> PathBuf {
    let root = paths::glm_ocr_chunk_cache_dir();
    let ttl = cache_ttl::ttl_seconds("RETAIN_GLM_OCR_CHUNK_CACHE_TTL_DAYS", 365.0);
    cache_ttl::prune_expired_once(&root, ttl, "glm-ocr chunk cache");
    root
}

pub(crate) fn run(job: &Job) -> Result<Done> {
    let source_pdf = pages::source_pdf(job)?;
    let pdf = pages::open(&source_pdf)?;
    let chunk_pages = env_int("RETAIN_GLM_OCR_CHUNK_PAGES", 10).clamp(1, MAX_PAGES) as usize;
    let workers = env_int("RETAIN_GLM_OCR_WORKERS", 1).clamp(1, 4) as usize;
    let result = job.dirs.ocr.join("glm_ocr_result.json");
    let digital = Digital::of(job, pdf.document());
    let mut stream = OcrStreamWriter::new(&job.dirs.ocr, PROVIDER, pdf.page_count())?;
    let mut merged = Merged::new(chunk_pages);
    let mut work = || -> Result<()> {
        let chunks = Chunks::new(job, &source_pdf, &pdf, &digital, chunk_pages, workers, &shared_cache())?;
        chunks.request(|fresh| {
            merged.extend(fresh)?;
            merged.repair(job, &pdf)?;
            let (document, _) = normalize::glm_ocr(job, &merged.payload(), &result, &pdf)?;
            // 整份文档、`full.md` 都写好以后才标做完
            Ok(stream.publish(&document, false, None)?)
        })?;
        report_empty_pages(job, &merged.fallbacks)?;
        merged.repair(job, &pdf)?;
        merged.write_markdown(job)?;
        let payload = merged.payload();
        save_json(&result, &payload, Layout::Indent(2))?;
        let (document, report) = normalize::glm_ocr(job, &payload, &result, &pdf)?;
        save_json_atomic(&job.dirs.document(), &document, Layout::Compact, true)?;
        save_json_atomic(&job.dirs.report(), &report, Layout::Indent(2), true)?;
        Ok(stream.publish(&document, true, None)?)
    };
    if let Err(error) = work() {
        fail_stream(&mut stream, &error, PROVIDER)?;
        return Err(error);
    }
    let tokens = merged.usage.get("total_tokens").unwrap_or(&Value::Null);
    let (pages, images) = (merged.layouts.len(), merged.images.len());
    job.log.say(&format!("glm-ocr: done pages={pages} images={images} total_tokens={}", str(tokens)));
    Ok(Done { source_pdf, result })
}

/// 翻译在等 `ocr/stream/`，告诉它不用等了；只写类型和第一行。
pub(crate) fn fail_stream(stream: &mut OcrStreamWriter, error: &crate::Error, provider: &str) -> Result<()> {
    let line = lines(&error.message).next().unwrap_or_default();
    Ok(stream.fail(&format!("{}: {line}", error.kind), upstream_info(error, provider).as_ref())?)
}
