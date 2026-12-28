//! 整个阶段：读说明，起对应的一家，登记产物。标准输出每行 `label: value`，由 `retainpdf-runner` 的 `stdout_parser` 读。
use crate::config::Providers;
use crate::http::Http;
use crate::log::Log;
use crate::spec::{Dirs, Spec, SCHEMA};
use crate::{glm, local_command, normalize, paddle, runtime, Clock, Done, Job, LoadModel, Result};
use retainpdf_json::{object, Object, Value};
use retainpdf_normalize::schema::markdown_fallback::materialize_document_markdown_fallback;
use retainpdf_normalize::schema::validator::validate_saved_document_path;
use retainpdf_py::{read_json, str_or_empty, strip, Error};
use retainpdf_stage_base::contracts::{
    format_stdout_kv, PIPELINE_SUMMARY_FILE_NAME, STDOUT_LABEL_EVENTS_JSONL, STDOUT_LABEL_JOB_ROOT, STDOUT_LABEL_LAYOUT_JSON,
    STDOUT_LABEL_NORMALIZATION_REPORT_JSON, STDOUT_LABEL_NORMALIZED_DOCUMENT_JSON, STDOUT_LABEL_SOURCE_PDF,
    STDOUT_LABEL_SUMMARY,
};
use retainpdf_stage_base::events::{Event, EventWriter, Events};
use retainpdf_stage_base::failure::{report_failure, Worker};
use retainpdf_stage_base::io::{save_json, Layout};
use retainpdf_stage_base::secrets::{get_secret, resolve_credential_ref};
use std::path::Path;

/// 跑完返回真。失败时标准错误最后一行是 `structured failure json: {…}`，后端照它归类。
pub fn run(spec: &Path, http: &dyn Http, clock: &dyn Clock, load_model: &LoadModel) -> bool {
    let mut log = Log::new();
    let mut vendor = String::new();
    let Err(error) = work(spec, http, clock, load_model, &mut log, &mut vendor) else { return true };
    log.complain(&format!("{}: {}", error.kind, error.message));
    log.complain(&report_failure(&error, &Worker { default_stage: "provider", provider: "ocr", ocr_vendor: &vendor }));
    false
}

fn work(
    spec: &Path, http: &dyn Http, clock: &dyn Clock, load_model: &LoadModel, log: &mut Log, vendor: &mut String,
) -> Result<()> {
    let providers = Providers::load();
    let mut spec = Spec::load(spec, &providers)?;
    vendor.clone_from(&spec.provider);
    if spec.workflow.to_lowercase() != "ocr" {
        return Err(runtime(format!("provider-ocr only runs the ocr workflow, got {}", spec.workflow)));
    }
    let credential = match resolve_credential_ref(&spec.credential_ref)? {
        secret if spec.provider == "paddle" => get_secret(&secret, "RETAIN_PADDLE_API_TOKEN", "paddle.env")?,
        secret => strip(&secret).to_owned(),
    };
    spec.options = providers.client_options(&spec.provider, &spec.options)?;
    let dirs = Dirs::new(&spec.job_root);
    copy_source(&mut spec, &dirs)?;
    dirs.check()?;
    *log = Log::open(&dirs.logs)?;
    let writer = EventWriter::new(&spec.job_id, &dirs.logs, &spec.provider, log.clone())?;
    let events_path = writer.path();
    let events = Events::from(writer);
    let job = Job { spec, dirs, events, log: log.clone(), http, clock, load_model, credential };
    let provider = &*job.spec.provider;
    let event = Event { stage: "startup", message: "provider worker 已启动", provider, ..Event::default() };
    job.events.stage_transition(event)?;
    job.log.say(&format_stdout_kv(STDOUT_LABEL_EVENTS_JSONL, events_path.display()));
    let done = recognize(&job, &providers)?;
    publish(&job, &done, &events_path)
}

/// 上传的原文复制一份到任务的 `source/`。
fn copy_source(spec: &mut Spec, dirs: &Dirs) -> Result<()> {
    let Some(source) = &spec.file_path else { return Ok(()) };
    if !source.exists() {
        return Err(runtime(format!("file not found: {}", source.display())));
    }
    std::fs::create_dir_all(&dirs.source).map_err(|error| Error::os(&error, &dirs.source))?;
    let target = dirs.source.join(source.file_name().unwrap_or_default());
    if *source != target {
        std::fs::copy(source, &target).map_err(|error| Error::os(&error, source))?;
        // 修改时间也照搬，权限 `copy` 已经带上
        let time = source.metadata().and_then(|metadata| metadata.modified());
        if let (Ok(time), Ok(file)) = (time, std::fs::File::options().append(true).open(&target)) {
            _ = file.set_modified(time);
        }
        spec.file_path = Some(target);
    }
    Ok(())
}

fn recognize(job: &Job, providers: &Providers) -> Result<Done> {
    let provider = &*job.spec.provider;
    let kind = strip(&str_or_empty(&providers.definition(provider)?["kind"])).to_lowercase();
    let is_builtin = matches!(provider, "glm_ocr" | "paddle" | "local");
    if !is_builtin && !matches!(&*kind, "local_command" | "remote_command") {
        return Err(runtime(format!("unsupported provider-backed workflow provider: {provider}")));
    }
    let message = &format!("开始执行 {provider} OCR provider 流程");
    let (stage, substage) = ("ocr_processing", "ocr_processing");
    job.events.stage_transition(Event { stage, substage, message, provider, ..Event::default() })?;
    match provider {
        "glm_ocr" => glm::run(job),
        // 失败都记在「整理」上：Python 版按调用栈里的字猜阶段，Paddle 的一直猜成这个
        "paddle" => paddle::run(job, providers).map_err(normalize::at_normalization),
        "local" => local_command::run(job, providers, ""),
        _ => local_command::run(job, providers, &kind),
    }
}

/// 写 `artifacts/pipeline_summary.json`，登记各个产物。
fn publish(job: &Job, done: &Done, events_path: &Path) -> Result<()> {
    let (document, report) = (job.dirs.document(), job.dirs.report());
    let mut validation = validate_saved_document_path(&document).map_err(normalize::at_normalization)?;
    // 报告里的那份知道位置有多细、是不是完整
    let reported = read_json(&report).unwrap_or_default();
    if let (Some(all), Some(reported)) = (validation.as_object_mut(), reported["validation"].as_object()) {
        for (key, value) in reported.iter() {
            all.insert(key, value.clone());
        }
    }
    let markdown = materialize_document_markdown_fallback(&document, &job.dirs.root).map_err(normalize::at_normalization)?;
    let summary = job.dirs.artifacts.join(PIPELINE_SUMMARY_FILE_NAME);
    let text = |path: &Path| path.display().to_string();
    let invocation =
        object! { "stage" => "provider", "input_protocol" => "stage_spec", "stage_spec_schema_version" => SCHEMA };
    let content: Value = object! {
        "job_root" => text(&job.dirs.root),
        "source_pdf" => text(&done.source_pdf),
        "layout_json" => text(&done.result),
        "normalized_document_json" => text(&document),
        "normalization_report_json" => text(&report),
        "markdown" => markdown.as_deref().map(text).unwrap_or_default(),
        "schema_validation" => validation,
        "events_jsonl" => text(events_path),
        "invocation" => invocation,
    };
    save_json(&summary, &content, Layout::Indent(2))?;
    let artifacts = [
        ("source_pdf", Some(&*done.source_pdf), "源 PDF 已登记"),
        ("layout_json", Some(&done.result), "layout json 已发布"),
        ("normalized_document_json", Some(&document), "标准化文档已发布"),
        ("normalization_report_json", Some(&report), "标准化报告已发布"),
        ("markdown_raw", markdown.as_deref(), "Markdown 已发布"),
        ("pipeline_summary_json", Some(&summary), "已写出 OCR provider summary"),
        ("pipeline_events_jsonl", Some(events_path), "统一事件流已写出"),
    ];
    for (key, path, message) in artifacts {
        if let Some(path) = path {
            job.events.artifact_published(key, path, "saving", message, Object::new())?;
        }
    }
    let provider = &*job.spec.provider;
    let event = Event { stage: "finished", message: "OCR provider 流程完成", provider, ..Event::default() };
    job.events.stage_transition(event)?;
    let lines = [
        (STDOUT_LABEL_JOB_ROOT, &*job.dirs.root),
        (STDOUT_LABEL_SOURCE_PDF, &done.source_pdf),
        (STDOUT_LABEL_LAYOUT_JSON, &done.result),
        (STDOUT_LABEL_NORMALIZED_DOCUMENT_JSON, &document),
        (STDOUT_LABEL_NORMALIZATION_REPORT_JSON, &report),
        (STDOUT_LABEL_SUMMARY, &summary),
        (STDOUT_LABEL_EVENTS_JSONL, events_path),
    ];
    for (label, path) in lines {
        job.log.say(&format_stdout_kv(label, path.display()));
    }
    Ok(())
}
