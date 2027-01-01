//! 翻一本书从头到尾：建计划，对上断点，叫引擎翻，查有没有漏的，写清单。
use crate::checkpoint::{Inputs, Opened, Session, Store, NOTHING_TRANSLATED};
use crate::concurrency::{floor_limit, initial_limit, warms_prefix_cache, CACHE_WARMUP_MAX_WAIT};
use crate::engine::{wait_for_ocr, Engine, Plan, Preparation, Request, Run, Shared, Translated, LEGACY};
use crate::fixed_translations as fixed;
use crate::pages::{page_path, resolve_page_range};
use retainpdf_json::{object, Object, Value};
use retainpdf_model_client::{
    infer_domain_context, normalize_preparation_mode, Connection, ControlContext, Error, GlossaryMode, Infer, Result, Timeouts,
};
use retainpdf_model_wire::Protocol;
use retainpdf_pdf::Document;
use retainpdf_py::{strip, Py};
use retainpdf_regex::regex;
use retainpdf_stage_base::events::Event;
use retainpdf_stage_base::log;
use retainpdf_stage_base::ocr_stream::OcrStreamState;
use retainpdf_translation_core::artifacts::{
    aggregate_payload_diagnostics, blocking_untranslated_items, classify_provider_family, EffectiveSettings, RequestJournal,
    RunDiagnostics, RunSettings, TRANSLATION_REQUEST_JOURNAL_FILE_NAME,
};
use retainpdf_translation_core::engine::{translation_engine_identity, Executor};
use retainpdf_translation_core::ocr::{load_ocr_json, page_count};
use retainpdf_translation_core::payload::write_translation_manifest;
use retainpdf_translation_core::Pages;
use retainpdf_translation_services::glossary_usage::{summarize_glossary_usage, GlossarySource};
use retainpdf_translation_services::policy::{build_book_policy, ocr_preview_text, PolicyConfig};
use retainpdf_translation_services::qa;
use retainpdf_translation_services::review_report::build_translation_review;
use std::ops::RangeInclusive;
use std::path::{Path, PathBuf};
use std::sync::Arc;

/// 算定译（目录 agent）：收整份文档，返回块号 → 译文。和领域识别、译前准备同时跑，失败了照常翻。
pub type FixTranslations<'a> = Box<dyn FnOnce(&Value) -> Result<Object> + Send + 'a>;

/// 翻完了，写总结要用的。
pub struct Finished {
    pub pages: Pages,
    pub range: RangeInclusive<usize>,
    pub total_items: i64,
    pub translated_items: i64,
    pub policy: PolicyConfig,
    /// 术语表用上了多少。
    pub glossary: Object,
    pub review: Value,
    pub diagnostics: Arc<RunDiagnostics>,
}

/// 翻一本书。被要求停下时的处理归调用方，见 [`crate::shutdown`]。
pub fn execute(request: Request, engine: &dyn Engine, shared: Shared, fix: Option<FixTranslations>) -> Result<Finished> {
    execute_with_qa(request, engine, shared, fix, true)
}

/// 同进程紧接排版时只写一份含最终版面信息的 QA 报告。翻译校验和提交门槛不变。
pub fn execute_with_qa(mut request: Request, engine: &dyn Engine, shared: Shared, fix: Option<FixTranslations>, inline_qa: bool) -> Result<Finished> {
    shared.client.check_executor()?;
    engine.adapt(&mut request);
    let needs_whole = !engine.follows_ocr() || normalize_preparation_mode(&request.preparation) != "off";
    if let Some(dir) = request.ocr_dir.take_if(|_| needs_whole) {
        log!("book: engine={} preparation={} needs the whole document; waiting for OCR", engine.name(), request.preparation);
        request.document = wait_for_whole_document(&dir)?;
    }
    // 先占住译文目录，再写请求日志、花钱认领域
    let store = Store::acquire(&request.output_dir)?;
    let (mut plan, stream) = build_plan(&request, shared)?;
    let preparation = prepare(&mut plan, engine, fix)?;
    let context = control_context(&plan, preparation.as_ref())?;
    configure_concurrency(&plan, engine, &context);
    shared.client.check_executor()?;

    let checkpoint = open_checkpoint(&plan, engine, &store, preparation, stream.is_some())?;
    let mut run = Run { plan: &plan, context: &context, stream: stream.as_ref(), checkpoint };
    let Translated { pages, summaries } = engine.translate(&mut run)?;
    shared.client.check_executor()?;
    finish(run, engine, pages, &summaries, inline_qa)
}

/// 等 OCR 全部做完，返回整份文档。
pub fn wait_for_whole_document(ocr_dir: &Path) -> Result<PathBuf> {
    let mut state = wait_for_ocr(ocr_dir, 0)?;
    while !state.done {
        state = wait_for_ocr(ocr_dir, state.seq)?;
    }
    Ok(state.document_path)
}

// ── 建计划 ──────────────────────────────────────────────────────────────────

/// 读文档、定页范围、开请求日志。策略里的领域还没认，定译还没写进去。
fn build_plan<'a>(request: &'a Request, shared: Shared<'a>) -> Result<(Plan<'a>, Option<OcrStreamState>)> {
    let (stream, document, page_count) = match &request.ocr_dir {
        Some(dir) => {
            let stream = wait_for_ocr(dir, 0)?;
            let document = load_ocr_json(&stream.document_path)?;
            let total = usize::try_from(stream.total_pages).unwrap_or_default();
            log!("book: following OCR stream ready={}/{total}", stream.ready_pages.len());
            (Some(stream), document, total)
        }
        None => {
            let document = load_ocr_json(&request.document)?;
            let total = page_count(&document)?;
            (None, document, total)
        }
    };
    if page_count == 0 {
        return Err(Error::new("RuntimeError", "No pages found in OCR JSON."));
    }
    let pages = resolve_page_range(page_count, request.start_page, request.end_page)?;
    let dir = &request.output_dir;
    let attempt_id = dir.parent().and_then(|dir| dir.file_name()).map(|name| name.to_string_lossy()).unwrap_or_default();
    let journal = RequestJournal::open(&dir.join(TRANSLATION_REQUEST_JOURNAL_FILE_NAME), &attempt_id, shared.gate.clone())?;
    let translator = &request.translator;
    let settings = RunSettings {
        provider_family: classify_provider_family(&translator.base_url, &translator.model).into(),
        model: translator.model.clone(),
        base_url: translator.base_url.clone(),
        workers: request.workers.max(1),
        batch_size: request.batch_size.max(1),
        classify_batch_size: request.classify_batch_size.max(1),
    };
    let policy = PolicyConfig::new(
        &request.mode, &request.math_mode, request.skips_titles, &request.rule_profile_name, &request.custom_rules_text,
    );
    let plan = Plan {
        request,
        shared,
        diagnostics: Arc::new(RunDiagnostics::new(settings, Some(journal))),
        document,
        pages,
        policy,
        fixed_translations: Object::new(),
        book_terms: Vec::new(),
    };
    Ok((plan, stream))
}

/// 开翻前要问模型的几件事：认领域、译前准备，和定译同时跑。
fn prepare(plan: &mut Plan, engine: &dyn Engine, fix: Option<FixTranslations>) -> Result<Option<Preparation>> {
    let fix = fix.map(|fix| (fix, plan.document.clone()));
    let (preparation, fixed) = std::thread::scope(|scope| -> Result<_> {
        let fixing = fix.map(|(fix, document)| scope.spawn(move || fix(&document)));
        plan.policy = infer_policy(plan)?;
        let context = &plan.policy.domain_context;
        let domain = context.get("domain").and_then(Value::as_str).unwrap_or_default();
        let guidance = context.get("translation_guidance").and_then(Value::as_str).unwrap_or_default();
        if !domain.is_empty() || !guidance.is_empty() {
            log!("sci domain: {}", if strip(domain).is_empty() { "unknown" } else { strip(domain) });
        }
        log!("rule profile: {}", plan.policy.rule_profile_name);
        let preparation = match normalize_preparation_mode(&plan.request.preparation) {
            "off" => None,
            mode => Some(engine.prepare(plan, mode)?),
        };
        let fixed = fixing.map(|fixing| {
            let computed = fixing.join().unwrap_or_else(|_| Err(Error::new("RuntimeError", "fixed translations thread panicked")));
            fixed::or_none(computed.map_err(Into::into))
        });
        Ok((preparation, fixed.unwrap_or_default()))
    })?;
    if !fixed.is_empty() {
        let applied = fixed::apply(&mut plan.document, &fixed)?;
        log!("fixed translations: {applied} blocks");
        plan.book_terms = fixed::book_terms(&plan.document, &plan.request.glossary.entries)?;
        if !plan.book_terms.is_empty() {
            log!("book terms: {} from fixed translations", plan.book_terms.len());
        }
        plan.fixed_translations = fixed;
    }
    Ok(preparation)
}

fn infer_policy(plan: &Plan) -> Result<PolicyConfig> {
    let (request, client) = (plan.request, plan.shared.client);
    let how = Infer {
        api_key: request.translator.api_key.clone(),
        model: request.translator.model.clone(),
        base_url: request.translator.base_url.clone(),
        output_dir: Some(request.output_dir.clone()),
        diagnostics: Some(plan.diagnostics.clone()),
    };
    // 原文 PDF 的文字层优先：OCR 期间预热的那次（domain-prewarm）问的也是它，缓存才对得上
    let infer = |preview: &str| {
        let own = request.source_pdf.as_deref().map(pdf_preview_text).transpose()?.unwrap_or_default();
        Ok(infer_domain_context(client, if own.is_empty() { strip(preview) } else { &own }, &how)?)
    };
    Ok(build_book_policy(plan.policy.clone(), &plan.document, request.source_pdf.is_some(), infer)?)
}

/// 原文 PDF 开头两页的文字层；扫描件是空的。
pub fn pdf_preview_text(pdf: &Path) -> Result<String> {
    let broken = |error: retainpdf_pdf::Error| Error::new("RuntimeError", error.to_string());
    let document = Document::open(pdf).map_err(broken)?;
    let mut parts = Vec::new();
    for (number, page) in (1..=2).zip(document.page_ids().map_err(broken)?) {
        let text = document.text_page(page).map_err(broken)?.text();
        if !strip(&text).is_empty() {
            parts.push(format!("[Page {number}]\n{}", strip(&text)));
        }
    }
    Ok(parts.join("\n\n"))
}

fn control_context(plan: &Plan, preparation: Option<&Preparation>) -> Result<ControlContext> {
    let (request, policy) = (plan.request, &plan.policy);
    let none = Preparation::default();
    let Preparation { style_guidance, term_base, .. } = preparation.unwrap_or(&none);
    Ok(ControlContext {
        mode: policy.mode.clone(),
        domain_guidance: policy.document_domain_guidance()?,
        rule_guidance: policy.rule_guidance(),
        style_guidance: style_guidance.clone(),
        extra_guidance: policy.math_guidance().into(),
        glossary_mode: GlossaryMode::parse(&request.glossary_mode),
        glossary: request.glossary.entries.clone(),
        term_base: fixed::with_book_terms(&plan.book_terms, term_base),
        timeouts: Timeouts::for_provider(&request.translator.base_url),
        ..Default::default()
    })
}

fn configure_concurrency(plan: &Plan, engine: &dyn Engine, context: &ControlContext) {
    let (request, client) = (plan.request, plan.shared.client);
    let translator = &request.translator;
    let workers = request.workers.max(1);
    let family = classify_provider_family(&translator.base_url, &translator.model);
    let warms_prefix = warms_prefix_cache(family);
    // 缓存条目要等第一个响应开始后才能用，开局几十路同时发会全部没命中
    let connection = Connection { base_url: &translator.base_url, model: &translator.model, ..Default::default() };
    let warms_anthropic =
        client.settings.prompt_cache && client.connections.resolve(connection).protocol == Protocol::Anthropic;
    plan.diagnostics.limiter.configure(
        initial_limit(workers, family),
        Some(floor_limit(workers)),
        warms_prefix || warms_anthropic,
        (!warms_prefix).then_some(CACHE_WARMUP_MAX_WAIT),
    );
    plan.diagnostics.set_effective_settings(EffectiveSettings {
        translation_workers: workers,
        policy_workers: workers,
        continuation_workers: workers.min(8),
        mixed_split_workers: workers.min(4),
        translation_batch_size: engine.batch_size(plan, context),
    });
}

// ── 断点 ────────────────────────────────────────────────────────────────────

fn open_checkpoint<'a>(
    plan: &Plan<'a>, engine: &dyn Engine, store: &'a Store, preparation: Option<Preparation>, follows_ocr: bool,
) -> Result<Session<'a>> {
    let request = plan.request;
    let mut engine_identity = translation_engine_identity(&request.mode, Executor::from_env()?.as_ref());
    if engine.name() != LEGACY {
        engine_identity.insert("engine", engine.name());
        retainpdf_model_wire::extend(&mut engine_identity, &engine.identity());
    }
    let preview = ocr_preview_text(&plan.document)?;
    let inputs = Inputs {
        document: &request.document,
        source_pdf: request.source_pdf.as_deref(),
        follows_ocr,
        start_page: *plan.pages.start() as i64,
        end_page: *plan.pages.end() as i64,
        math_mode: &request.math_mode,
        batch_size: request.batch_size,
        classify_batch_size: request.classify_batch_size,
        skip_title_translation: request.skips_titles,
        model: &request.translator.model,
        base_url: &request.translator.base_url,
        context_mode: &request.context_mode,
        glossary_mode: &request.glossary_mode,
        memory_mode: &request.memory_mode,
        engine: engine_identity,
        policy: &plan.policy,
        glossary: &request.glossary.entries,
        preparation: preparation.map(|preparation| preparation.identity),
        fixed_translations: plan.fixed_translations.clone(),
        ocr_preview_text: &preview,
    };
    let identity = inputs.identity()?;
    let open = || Session::open(store, plan.shared.sink, &identity, inputs.source_pdf, || inputs.legacy_identities());
    let mut session = match open()? {
        Opened::Session(session) => session,
        Opened::Mismatch { source_attempt_id, reason } => {
            store.discard_copied(&source_attempt_id)?;
            log!(
                "book: copied translation checkpoint fingerprint mismatch (reason={reason}, source_attempt={source_attempt_id}); \
                 starting a fresh attempt"
            );
            warn_discarded(plan, &source_attempt_id, reason)?;
            match open()? {
                Opened::Session(session) => session,
                Opened::Mismatch { .. } => return Err(Error::new("RuntimeError", "translation checkpoint still mismatches after discard")),
            }
        }
    };
    let timings = session.timings();
    plan.diagnostics.set_checkpoint_metrics(move || timings.to_json());
    let diagnostics = plan.diagnostics.clone();
    session.on_pages_committed(move |pages| {
        let indices = pages.iter().filter_map(|page| page["page_index"].as_i64());
        diagnostics.record_committed_pages(indices.filter_map(|index| usize::try_from(index).ok()));
    });
    Ok(session)
}

/// 已译的页要作废，用户得知道进度为什么从头开始。
fn warn_discarded(plan: &Plan, source_attempt_id: &str, reason: &str) -> Result<()> {
    let reason_text = match reason {
        "document_changed" => "原文（规范化文档）变了",
        "source_pdf_changed" => "原文 PDF 变了",
        "parameters_changed" => "翻译参数变了：模式、规则、术语表、模型、引擎或页范围",
        _ => "断点指纹对不上",
    };
    let mut payload = Object::new();
    payload.insert("user_stage", "translation");
    payload.insert("resume_checkpoint_discarded", object! { "source_attempt_id" => source_attempt_id, "reason" => reason });
    Ok(plan.shared.events.emit(Event {
        level: "warning",
        stage: "translating",
        substage: "checkpoint_resume",
        event_type: "stage_progress",
        message: &format!("上一个任务的翻译断点不能接着用（{reason_text}），已译的页作废，这次从头翻"),
        payload,
        ..Default::default()
    })?)
}

// ── 收尾 ────────────────────────────────────────────────────────────────────

fn finish(run: Run, engine: &dyn Engine, pages: Pages, summaries: &[Value], inline_qa: bool) -> Result<Finished> {
    let Run { plan, context, mut checkpoint, .. } = run;
    let request = plan.request;
    let sum = |key: &str| summaries.iter().filter_map(|page| page[key].as_i64()).sum::<i64>();
    let table = &request.glossary;
    let source = GlossarySource {
        id: &table.id,
        name: &table.name,
        resource_entries: table.resource_entries,
        inline_entries: table.inline_entries,
        overridden_entries: table.overridden_entries,
    };
    let glossary = retainpdf_py::dict(&summarize_glossary_usage(&table.entries, &pages, source)?)?;
    let (_, diagnostics_summary) = aggregate_payload_diagnostics(&pages)?;
    let review = build_translation_review(&pages, &context.glossary)?;
    check_nothing_blocked(&pages)?;
    // 先确认断点收得了尾再写清单：渲染只认清单，写早了会把没译完的当成译完的
    checkpoint.assert_committable().map_err(|error| with_cause(error, &pages))?;

    let mut summary = Object::new();
    summary.insert("math_mode", request.math_mode.as_str());
    if engine.name() != LEGACY {
        summary.insert("engine", engine.name());
    }
    retainpdf_model_wire::extend(&mut summary, &diagnostics_summary);
    summary.insert("review_issue_count", review.get("issue_count").cloned().unwrap_or_else(|| 0.into()));
    summary.insert("review_has_errors", review.get("has_errors").cloned().unwrap_or_else(|| false.into()));
    if !request.invocation.is_empty() {
        summary.insert("invocation", request.invocation.clone());
    }
    let dir = &request.output_dir;
    let paths = pages.keys().map(|page| (*page, page_path(dir, *page))).collect();
    let manifest = write_translation_manifest(dir, &paths, &glossary, &summary)?;
    checkpoint.complete(&manifest)?;
    if inline_qa {
        qa::write_for_run(&pages, dir, &table.entries, &review);
    }
    Ok(Finished {
        range: plan.pages.clone(),
        total_items: sum("total_items"),
        translated_items: sum("translated_items"),
        policy: plan.policy.clone(),
        glossary,
        review,
        diagnostics: plan.diagnostics.clone(),
        pages,
    })
}

/// 还有该译没译的块就不许导出。
pub fn check_nothing_blocked(pages: &Pages) -> Result<()> {
    let blocked = blocking_untranslated_items(pages)?;
    if blocked.is_empty() {
        return Ok(());
    }
    let shown = |item: &Value| -> Result<String> {
        let page = item["page_idx"].as_i64().unwrap_or_default() + 1;
        Ok(format!("p{page}:{}:{}", item.text("item_id")?, item.text("reason")?))
    };
    let preview = blocked.iter().take(8).map(shown).collect::<Result<Vec<_>>>()?.join(", ");
    let count = blocked.len();
    Err(Error::new("RuntimeError", format!("translation export gate blocked: unresolved_translation_count={count} preview={preview}")))
}

/// 一块都没译成时断点只知道「零产出」。真正的原因（Key 失效、欠费、地址写错）散在各块里，不带上的话，
/// 用户只看到「可重试」，照着重试还是失败。
fn with_cause(error: retainpdf_py::Error, pages: &Pages) -> Error {
    if error.kind != NOTHING_TRANSLATED {
        return error.into();
    }
    match dominant_failure(pages) {
        Ok(Some(cause)) => Error::new(NOTHING_TRANSLATED, format!("{error}; most common upstream error: {cause}")),
        _ => error.into(),
    }
}

/// 失败的块里最常见的那种错，附上占比。按第一段（` | ` 之前）归类。
fn dominant_failure(pages: &Pages) -> Result<Option<String>> {
    // 归类、几块、头一块的原话
    let mut causes: Vec<(String, usize, String)> = Vec::new();
    let mut failed = 0;
    for item in pages.values().flatten() {
        if item.text("final_status")? != "failed" {
            continue;
        }
        failed += 1;
        let text = failure_text(item)?;
        if text.is_empty() {
            continue;
        }
        let parts: Vec<_> = text.split(" | ").map(strip).collect();
        match causes.iter_mut().find(|(cause, ..)| cause == parts[0]) {
            Some((_, count, _)) => *count += 1,
            None => causes.push((parts[0].into(), 1, clean_sample(&parts)?)),
        }
    }
    // 一样多的取先出现的
    let most = causes.iter().rev().max_by_key(|(_, count, _)| *count);
    Ok(most.map(|(_, count, sample)| format!("{sample} ({count}/{failed} failed items)")))
}

fn failure_text(item: &Value) -> Result<String> {
    let diagnostics = item.child("translation_diagnostics")?;
    for key in ["final_recovery_error", "agent_repair_error"] {
        let text = diagnostics.trimmed(key)?;
        if !text.is_empty() {
            return Ok(text);
        }
    }
    let trace = diagnostics.children("error_trace")?;
    let Some(last) = trace.last().filter(|last| last.as_object().is_some()) else { return Ok(String::new()) };
    let shown = |key: &str| last.get(key).map(|value| retainpdf_py::str(value).into_owned()).unwrap_or_default();
    Ok(format!("{}: {}", shown("code"), shown("message")).trim_matches([':', ' ']).to_owned())
}

/// 去掉每次都不同的请求编号，重复的提示只留一份。
fn clean_sample(parts: &[&str]) -> retainpdf_py::Result<String> {
    let mut kept: Vec<&str> = Vec::new();
    for part in parts {
        if !part.is_empty() && !part.starts_with("request_meta=") && !kept.contains(part) {
            kept.push(part);
        }
    }
    let request_id = regex!(r#",?\s*"request_id"\s*:\s*"[^"]*""#);
    let kept = kept.iter().map(|part| Ok(request_id.sub("", part)?.to_string())).collect::<retainpdf_py::Result<Vec<_>>>()?;
    Ok(kept.join(" | "))
}
