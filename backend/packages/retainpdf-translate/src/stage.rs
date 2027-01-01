//! 翻译阶段从头到尾。标准输出每行 `label: value`，由 `retainpdf-runner` 的 `stdout_parser` 读，不能改写法。
use crate::spec::Spec;
use crate::toc::{self, Fixing};
use crate::toc_context::{self, Checking, Mode};
use crate::toc_upgrade::{self, REPORT};
use crate::{tables, tables::Tables};
use retainpdf_json::{object, Object, Value};
use retainpdf_model_client::{Client, Error, ExecutorRoute, Result, Settings, DEFAULT_BASE_URL};
use retainpdf_model_wire::openai_base;
use retainpdf_net::Http;
use retainpdf_normalize::passes::ocr_model::Loader;
use retainpdf_normalize::schema::reporting::{build_normalization_summary, load_normalization_report};
use retainpdf_py::{len_or_zero, path_text, read_json, str_repr, truthy, Py};
use retainpdf_stage_base::contracts::{self as label, PIPELINE_SUMMARY_FILE_NAME};
use retainpdf_stage_base::events::{Event, EventWriter, Events, StdoutSink};
use retainpdf_stage_base::io::{save_json, Layout};
use retainpdf_stage_base::log;
use retainpdf_stage_base::paths::JobDir;
use retainpdf_stage_base::secrets::resolve_credential_ref;
use retainpdf_stage_base::usage::Ledger;
use retainpdf_translation_agent_engine::AgentEngine;
use retainpdf_translation_classic::Classic;
use retainpdf_translation_core::artifacts::{write_translation_debug_index, write_translation_diagnostics, DispatchGate};
use retainpdf_translation_workflow::engine::{Engine, Shared, LEGACY};
use retainpdf_translation_workflow::execute::{execute_with_qa, wait_for_whole_document, Finished, FixTranslations};
use std::path::{Path, PathBuf};
use std::sync::Arc;
use std::time::Instant;

/// 翻完一本书。`ocr` 是认扫描件用的小模型；`gate` 关上以后不再发新请求，见 [`retainpdf_translation_workflow::shutdown`]。
pub fn run(spec: &Spec, http: Arc<dyn Http>, gate: &Arc<DispatchGate>, ocr: &Loader) -> Result<()> {
    run_stage(spec, http, gate, ocr, false)
}

/// 后面还有同进程的 PDF 阶段，仅在最终排版后发送完成事件和生成 QA。
pub fn run_stage(spec: &Spec, http: Arc<dyn Http>, gate: &Arc<DispatchGate>, ocr: &Loader, chained: bool) -> Result<()> {
    spec.check_dirs()?;
    let events = Events::from(EventWriter::new(&spec.job_id, &spec.dir(JobDir::Logs), "", StdoutSink)?);
    events.stage_transition(Event { stage: "startup", message: "translate-only worker 已启动", ..Event::default() })?;
    let events_path = events.writer().map(EventWriter::path).unwrap_or_default();
    say(label::STDOUT_LABEL_EVENTS_JSONL, &events_path);

    let mut request = spec.request.clone();
    let prepared =
        toc_upgrade::prepare(&request.document, &spec.source_pdf, &spec.job_root, &request.output_dir, request.ocr_dir.is_some());
    let document = prepared.document.clone();
    let report = document.with_file_name(REPORT);
    if prepared.is_replaced {
        say(label::STDOUT_LABEL_NORMALIZED_DOCUMENT_JSON, &document);
        say(label::STDOUT_LABEL_NORMALIZATION_REPORT_JSON, &report);
    }
    request.document = document.clone();

    let client = Client::new(http, Settings::from_env())
        .with_events(events.clone())
        .with_ledger(Ledger::from_env())
        .with_executor(ExecutorRoute::from_env()?);
    let [translator, reviewer] = spec.connections();
    client.connections.register_stage(translator, reviewer);
    // 自己架的服务可以不要 Key
    let is_required = openai_base(&request.translator.base_url) == openai_base(DEFAULT_BASE_URL);
    request.translator.api_key = client.api_key(&resolve_credential_ref(&spec.credential_ref)?, "", is_required)?;
    let client = Arc::new(client);
    events.stage_transition(Event {
        stage: "translating",
        substage: "translation_batches",
        message: "开始准备纯翻译阶段",
        ..Event::default()
    })?;

    let started = Instant::now();
    let endpoint = request.translator.clone();
    match Mode::from_env().filter(|_| spec.translates_toc) {
        // 边识别边翻，文档还没出全
        Some(_) if request.ocr_dir.is_some() => log!("toc context: skipped while following the OCR stream"),
        Some(mode) => {
            let (source_pdf, output_dir) = (&*spec.source_pdf, &*spec.request.output_dir);
            let checking = Checking { mode, client: &client, endpoint: &endpoint, document: &document, source_pdf, output_dir };
            toc_context::check(&checking, ocr);
        }
        None => {}
    }
    let fixing = Fixing {
        client: &client,
        endpoint: &endpoint,
        output_dir: &spec.request.output_dir,
        glossary: &spec.request.glossary.entries,
        skips_titles: request.skips_titles,
    };
    let fix = spec.translates_toc.then(|| -> FixTranslations { Box::new(move |document| toc::fix(document, &fixing)) });
    let engine = engine(&spec.engine)?;
    // 普通正文逐段请求。老客户端和已保存的任务仍可能传 8，不让它们把不同段落送进同一次翻译。
    // 跨栏、跨页接续的同一段仍是一个单元，段间并发照旧。
    if spec.engine == LEGACY {
        request.batch_size = 1;
    }
    let shared = Shared { client: &client, events: &events, sink: &StdoutSink, gate };
    let finished = execute_with_qa(request, engine, shared, fix, !chained)?;
    if spec.translates_tables {
        let whole = spec.request.ocr_dir.as_deref().map(wait_for_whole_document).transpose()?;
        tables::translate(&Tables {
            client: &client,
            endpoint: &endpoint,
            document: whole.as_deref().unwrap_or(&document),
            source_pdf: &spec.source_pdf,
            output_dir: &spec.request.output_dir,
            glossary: &spec.request.glossary.entries,
            start_page: spec.request.start_page,
            end_page: spec.request.end_page,
        })?;
    }
    let seconds = started.elapsed().as_secs_f64();
    report_results(spec, &events, &finished, Files { document, report, events: events_path }, prepared.summary, seconds)?;
    if !chained {
        events.stage_transition(Event { stage: "finished", message: "translate-only 阶段完成", ..Event::default() })?;
    }
    Ok(())
}

pub(crate) fn engine(name: &str) -> Result<&'static dyn Engine> {
    match name {
        LEGACY => Ok(&Classic),
        "agent" => Ok(&AgentEngine),
        other => Err(Error::value(format!("unknown translation engine {} (expected one of legacy, agent)", str_repr(other)))),
    }
}

fn say(label: &str, path: &Path) {
    log!("{}", label::format_stdout_kv(label, path_text(path)));
}

struct Files {
    /// 实际用的归一化文档和它的报告。
    document: PathBuf,
    report: PathBuf,
    events: PathBuf,
}

/// 写诊断、总结，把各产物的位置告诉后端。
fn report_results(spec: &Spec, events: &Events, done: &Finished, files: Files, toc_upgrade: Object, seconds: f64) -> Result<()> {
    let dir = spec.dir(JobDir::Artifacts);
    let publish = |key: &str, path: &Path, message| events.artifact_published(key, path, "saving", message, Object::new());
    let diagnostics_path = dir.join("translation_diagnostics.json");
    let glossary = Value::from(done.glossary.clone());
    let diagnostics = Value::from(write_translation_diagnostics(&diagnostics_path, &done.diagnostics, &glossary, &done.pages)?);
    let index_path = dir.join("translation_debug_index.json");
    write_translation_debug_index(&index_path, &done.pages)?;
    let review_path = dir.join("translation_review.json");
    save_json(&review_path, &done.review, Layout::Indent(2))?;
    publish("translation_diagnostics_json", &diagnostics_path, "translation diagnostics 已发布")?;
    publish("translation_debug_index_json", &index_path, "translation debug index 已发布")?;
    publish("translation_review_json", &review_path, "translation review 已发布")?;
    let has_errors = truthy(&done.review["has_errors"]);
    if has_errors {
        log!("translation review: errors recorded in translation_review.json; export continues because artifacts are diagnostic");
    }

    let Files { document, report, events: events_path } = &files;
    let summary_path = dir.join(PIPELINE_SUMMARY_FILE_NAME);
    let validation = validate(document)?;
    let normalization = load_normalization_report(report)?;
    let request = &spec.request;
    let layout = spec.layout_json.as_ref().unwrap_or(&request.document);
    let page_count = done.range.clone().count();
    let number = |value: &Value| if value.is_null() { 0.into() } else { value.clone() };
    let summary = object! {
        "job_root" => path_text(&spec.job_root),
        "source_pdf" => path_text(&spec.source_pdf),
        "layout_json" => path_text(layout),
        "normalized_document_json" => path_text(document),
        "normalization_report_json" => path_text(report),
        "normalization_report" => normalization.clone(),
        "normalization_summary" => build_normalization_summary(&normalization)?,
        "source_json_used" => path_text(document),
        "toc_upgrade" => toc_upgrade,
        "schema_validation" => validation,
        "translations_dir" => path_text(&request.output_dir),
        "pages_processed" => page_count,
        "translated_items_total" => done.translated_items,
        "rule_profile_name" => done.policy.rule_profile_name,
        "glossary" => glossary,
        "translate_elapsed" => seconds,
        "total_elapsed" => seconds,
        "translation_diagnostics_path" => path_text(&diagnostics_path),
        "translation_debug_index_path" => path_text(&index_path),
        "translation_review_path" => path_text(&review_path),
        "translation_review_issue_count" => number(&done.review["issue_count"]),
        "translation_review_has_errors" => has_errors,
        "translation_provider_family" => diagnostics.text("provider_family")?.into_owned(),
        "translation_peak_inflight_requests" => number(&diagnostics["concurrency_observed"]["peak_inflight_all_llm_requests"]),
        "translation_timeout_attempts" => number(&diagnostics["request_counts"]["timeout_attempts"]),
        "translation_retrying_items" => number(&diagnostics["retry_summary"]["retrying_request_labels"]),
        "render_prewarm" => object! { "ready" => false, "reason" => "decoupled: render prewarm runs in the render stage" },
        "mode" => &*request.mode,
        "math_mode" => &*request.math_mode,
        "model" => &*request.translator.model,
        "base_url" => &*request.translator.base_url,
        "events_jsonl" => path_text(events_path),
        "invocation" => request.invocation.clone(),
    };
    save_json(&summary_path, &summary, Layout::Indent(2))?;
    publish("pipeline_events_jsonl", events_path, "统一事件流已写出")?;
    say(label::STDOUT_LABEL_JOB_ROOT, &spec.job_root);
    say(label::STDOUT_LABEL_SOURCE_PDF, &spec.source_pdf);
    say(label::STDOUT_LABEL_LAYOUT_JSON, layout);
    say(label::STDOUT_LABEL_NORMALIZED_DOCUMENT_JSON, document);
    say(label::STDOUT_LABEL_NORMALIZATION_REPORT_JSON, report);
    say(label::STDOUT_LABEL_SOURCE_JSON_USED, document);
    say(label::STDOUT_LABEL_TRANSLATIONS_DIR, &request.output_dir);
    say(label::STDOUT_LABEL_SUMMARY, &summary_path);
    if !done.policy.rule_profile_name.is_empty() {
        log!("rule profile: {}", done.policy.rule_profile_name);
    }
    let glossary = &summary["glossary"];
    if truthy(&glossary["enabled"]) {
        let names = [glossary.text("glossary_name")?, glossary.text("glossary_id")?, "<inline>".into()];
        let name = names.iter().find(|name| !name.is_empty()).map_or("", |name| name);
        let count = |key: &str| glossary[key].as_i64().unwrap_or(0);
        log!(
            "glossary: name={name} entries={} source_hits={} target_hits={}",
            count("entry_count"), count("source_hit_entry_count"), count("target_hit_entry_count")
        );
    }
    log!("pages processed: {page_count}");
    log!("translated items: {}", done.translated_items);
    log!("translation time: {seconds:.2}s");
    log!("total time: {seconds:.2}s");
    log!("translation diagnostics: {}", path_text(&diagnostics_path));
    log!("translation provider family: {}", diagnostics.text("provider_family")?);
    Ok(())
}

/// 归一化文档大致对不对；细的归一化时查过了。
fn validate(path: &Path) -> Result<Value> {
    let document = read_json(path)?;
    let wrong = |what: &str| Error::new("RuntimeError", format!("translate expects normalized document.v1.json{what}: {}", path.display()));
    if !document["schema"].as_str().is_some_and(|schema| schema.starts_with("normalized_document_v")) {
        return Err(wrong(""));
    }
    let pages = match &document["pages"] {
        pages if !truthy(pages) => &[],
        pages => pages.as_array().ok_or_else(|| wrong(" pages list"))?,
    };
    let mut block_count = 0;
    for page in pages.iter().filter(|page| page.as_object().is_some()) {
        block_count += len_or_zero(&page["blocks"])?;
    }
    Ok(object! {
        "valid" => true,
        "complete" => true,
        "page_count" => pages.len(),
        "block_count" => block_count,
        "path" => path_text(path),
    })
}
