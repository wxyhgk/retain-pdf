//! 控制树的任务节点（2026-12-26，「指哪翻哪」第一步）：交翻译（只翻指到的那些页）、看、等、取消、接着跑。
//! 决定 docs/ops/planning/ai-data-access/20261226-用户定：指哪翻哪.md。
//!
//! - 用谁的模型和密钥：先看 `~/.retainpdf` 配置，没配就照最近一次翻译任务用的那套（凭据编号，不碰密钥本身）；
//!   给 AI 的话里不写凭据编号、接口地址。模型名可以换，接口地址不能由 AI 定（不然能把密钥发到别处）。
//! - 页要明说：不给 `pages` 不当整本，要整本写 `all`。识别过的页自动复用，不重新识别。
//! - 都按 AI 的页数额度记账（路由层给的 `JobsFacade` 带着额度）：超了任务挂着，用户同意才跑，AI 同意不了。
//! - 同几页已经有任务在排队或在跑时不再交：模型以为没交上、又调一次，不会花两遍钱。
//! - 要任务运行时、要等的几个动作回 [`ControlJobCall`]，路由层做完再调这里的 `control_job_*` 说给模型。

use retainpdf_api_base::error::AppError;
use retainpdf_config::job_request::{
    format_pages, ocr_section, parse_pages, translation_options, translation_section, TranslateOptions,
};
use retainpdf_config::Settings;
use retainpdf_core::models::domain::{JobSnapshot, JobStatusKind, TranslationConnection, WorkflowKind};
use retainpdf_data::credentials::resolve_credential;
use retainpdf_jobs::{
    reusable_ocr_coverage, JobDetailView, JobHoldView, JobQueries, JobSubmissionView, JobsFacade, ListDocumentJobsQuery,
    ListJobsQuery, HOLD_JOB_MAX_PAGES,
};
use serde_json::{json, Map, Value};

use super::book::take_chars;
use super::library::{check_keys, document_id_schema, failed, invalid, optional_integer, optional_string, required_string};
use super::{audit, ControlCaller, ControlInvoke, ControlResultView};
use crate::views::DocumentJobRequest;
use crate::LibraryDeps;

const MAX_INSTRUCTIONS_CHARS: usize = 2000;
const MAX_GLOSSARY_TERMS: usize = 100;
const DEFAULT_LIST_LIMIT: u64 = 10;
const MAX_LIST_LIMIT: u64 = 50;
/// 一次最多等几秒：几类 agent 自己的工具都有超时，等久了反而断。
const DEFAULT_WAIT_SECS: u64 = 30;
const MAX_WAIT_SECS: u64 = 60;
/// 找「上次用的那套设置」、能复用的识别结果时最多往回看几个任务。
const LOOK_BACK_JOBS: u32 = 200;

/// 要路由层接着做的（要任务运行时、要等）。
#[derive(Debug, Clone)]
pub enum ControlJobCall {
    Translate(Box<ControlTranslateRequest>),
    Wait { job_id: String, seconds: u64 },
    Cancel { job_id: String },
    Resume { job_id: String },
}

/// 交一次翻译：参数已经核对过。
#[derive(Debug, Clone)]
pub struct ControlTranslateRequest {
    document_id: String,
    /// None 是整本。
    pages: Option<Vec<u32>>,
    instructions: Option<String>,
    glossary: Vec<Value>,
    engine: String,
    tables: bool,
    model: Option<String>,
    title: String,
}

// 参数 -------------------------------------------------------------------------------

pub(super) fn translate_schema() -> Value {
    json!({
        "type": "object",
        "properties": {
            "document_id": {"type": "string", "description": "哪本书：书编号。用户正在读的那本不用给"},
            "pages": {"type": "string", "description": "翻哪几页：原文 PDF 的页码，写成 12-15 或 3,8,10-12；整本写 all（用户明说要整本才写）"},
            "instructions": {"type": "string", "maxLength": MAX_INSTRUCTIONS_CHARS,
                             "description": "用户对译文的要求（语气、详略、要不要括注原文这类），用自己的话写清楚。某个词怎么译、哪些词保留英文不写在这里，写进 glossary"},
            "glossary": {"type": "array", "maxItems": MAX_GLOSSARY_TERMS, "description": "哪个词要怎么译、哪些词保留英文：一个词一条，比写在 instructions 里准",
                         "items": {"type": "object", "properties": {
                             "source": {"type": "string", "description": "原文"},
                             "target": {"type": "string", "description": "译法；要保留英文就照抄 source"},
                             "note": {"type": "string", "description": "说明，可选"},
                         }, "required": ["source", "target"], "additionalProperties": false}},
            "engine": {"type": "string", "enum": ["legacy", "agent"], "description": "legacy 普通翻译（默认）；agent 精翻：先通读再逐页翻、逐页审校，慢、费用高，用户要才用"},
            "tables": {"type": "boolean", "description": "表格里的字也翻，默认不翻"},
            "model": {"type": "string", "description": "换一个模型（同一家服务商的），用户指定才给"},
        },
        "required": ["pages"],
        "additionalProperties": false,
    })
}

fn job_id_schema() -> Value {
    json!({"type": "string", "description": "任务编号（jobs.translate、jobs.list 给的 job_id）"})
}

pub(super) fn job_schema() -> Value {
    json!({"type": "object", "properties": {"job_id": job_id_schema()}, "required": ["job_id"], "additionalProperties": false})
}

pub(super) fn wait_schema() -> Value {
    json!({
        "type": "object",
        "properties": {
            "job_id": job_id_schema(),
            "seconds": {"type": "integer", "minimum": 1, "maximum": MAX_WAIT_SECS, "description": format!("最多等几秒，默认 {DEFAULT_WAIT_SECS}")},
        },
        "required": ["job_id"],
        "additionalProperties": false,
    })
}

pub(super) fn list_schema() -> Value {
    let mut document_id = document_id_schema();
    document_id["description"] = json!("只列这本书的（书编号）；不给就是所有书的");
    json!({
        "type": "object",
        "properties": {
            "document_id": document_id,
            "limit": {"type": "integer", "minimum": 1, "maximum": MAX_LIST_LIMIT, "description": format!("最多几个，默认 {DEFAULT_LIST_LIMIT}")},
        },
        "additionalProperties": false,
    })
}

fn glossary_entries(args: &Value) -> Result<Vec<Value>, String> {
    let items = match args.get("glossary") {
        None | Some(Value::Null) => return Ok(Vec::new()),
        Some(Value::Array(items)) => items,
        Some(_) => return Err("glossary 要是数组".into()),
    };
    if items.len() > MAX_GLOSSARY_TERMS {
        return Err(format!("glossary 太多：最多 {MAX_GLOSSARY_TERMS} 条"));
    }
    let mut entries = Vec::new();
    for item in items {
        if !item.is_object() {
            return Err("glossary 里每一条要是 {\"source\": 原文, \"target\": 译法}".to_string());
        }
        check_keys(item, &["source", "target", "note"])?;
        let source = required_string(item, "source", "术语的原文")?;
        let target = required_string(item, "target", "术语的译法")?;
        let note = optional_string(item, "note")?.unwrap_or_default();
        let plural = plural_form(&source).filter(|plural| !names_source(items, plural));
        entries.push(glossary_entry(&source, &target, &note));
        if let Some(plural) = plural {
            let target = if target == source { plural.clone() } else { target };
            entries.push(glossary_entry(&plural, &target, &note));
        }
    }
    Ok(entries)
}

/// 术语按整词匹配。译法就是原文的标成「保留」：翻译时换成占位，译完原样放回，不靠模型记得；
/// 全小写的词句首大写也算。有大写的（IT、WHO）照原样比，不然会碰上 it、who。
fn glossary_entry(source: &str, target: &str, note: &str) -> Value {
    let mut entry = json!({"source": source, "target": target, "note": note});
    if source == target {
        entry["level"] = json!("preserve");
    }
    if source.chars().any(|c| c.is_ascii_lowercase()) && !source.chars().any(char::is_uppercase) {
        entry["match_mode"] = json!("case_insensitive");
    }
    entry
}

/// 英文小写词的复数（只加 s）：用户说 annotator，正文里多半是 annotators，整词匹配碰不上。
fn plural_form(source: &str) -> Option<String> {
    let last = source.chars().last()?;
    let lowercase_word = source.chars().all(|c| c.is_ascii_lowercase() || c == ' ' || c == '-');
    (lowercase_word && last.is_ascii_lowercase() && last != 's' && source.len() > 2).then(|| format!("{source}s"))
}

fn names_source(items: &[Value], source: &str) -> bool {
    items.iter().any(|item| item["source"].as_str().is_some_and(|given| given.trim() == source))
}

/// 会话的书：桥登记了书编号用它，只登记了任务的按任务找。
fn session_document(deps: &LibraryDeps<'_>, caller: &ControlCaller) -> Option<String> {
    caller.document_id.clone().filter(|id| !id.trim().is_empty()).or_else(|| {
        let job_id = caller.job_id.as_deref()?;
        deps.db.document_id_for_job(job_id).ok().flatten()
    })
}

pub(super) fn translate(deps: &LibraryDeps<'_>, caller: &ControlCaller, args: &Value, title: &str) -> ControlInvoke {
    let parsed = (|| -> Result<ControlTranslateRequest, String> {
        check_keys(args, &["document_id", "pages", "instructions", "glossary", "engine", "tables", "model"])?;
        let document_id = match optional_string(args, "document_id")? {
            Some(id) => id,
            None => session_document(deps, caller).ok_or("要给 document_id（哪本书）：先用 library.list_books 查书编号。")?,
        };
        let document = deps
            .db
            .get_document(&document_id)
            .map_err(|_| format!("书库里没有 document_id 为 {document_id} 的书：用 library.list_books 查书编号。"))?;
        let raw_pages = required_string(args, "pages", "翻哪几页，例如 12-15；整本写 all")?;
        let pages = if raw_pages.eq_ignore_ascii_case("all") {
            None
        } else {
            let pages = parse_pages(&raw_pages).map_err(|error| error.to_string())?;
            match pages.last() {
                None => return Err("pages 是空的：写成 12-15 或 3,8,10-12".into()),
                Some(last) if *last > document.page_count => {
                    return Err(format!("这本书只有 {} 页，没有第 {last} 页", document.page_count));
                }
                Some(_) => Some(pages),
            }
        };
        let engine = optional_string(args, "engine")?.unwrap_or_else(|| "legacy".into());
        if !matches!(engine.as_str(), "legacy" | "agent") {
            return Err("engine 只能是 legacy（普通）或 agent（精翻）".into());
        }
        let instructions = optional_string(args, "instructions")?;
        if instructions.as_deref().is_some_and(|text| text.chars().count() > MAX_INSTRUCTIONS_CHARS) {
            return Err(format!("instructions 太长：最多 {MAX_INSTRUCTIONS_CHARS} 字"));
        }
        let tables = match args.get("tables") {
            None | Some(Value::Null) => false,
            Some(Value::Bool(tables)) => *tables,
            Some(_) => return Err("tables 要是 true 或 false".into()),
        };
        Ok(ControlTranslateRequest {
            title: format!("翻译《{}》{}", take_chars(&document.title, 30), pages_word(pages.as_deref())),
            document_id,
            pages,
            instructions,
            glossary: glossary_entries(args)?,
            engine,
            tables,
            model: optional_string(args, "model")?,
        })
    })();
    match parsed {
        Ok(request) => ControlInvoke::Job(ControlJobCall::Translate(Box::new(request))),
        Err(text) => refuse(deps, caller, "jobs.translate", text, title),
    }
}

pub(super) fn wait(args: &Value, title: &str) -> ControlInvoke {
    let parsed = check_keys(args, &["job_id", "seconds"]).and_then(|()| {
        Ok((required_string(args, "job_id", "任务编号")?, optional_integer(args, "seconds", 1, MAX_WAIT_SECS)?.unwrap_or(DEFAULT_WAIT_SECS)))
    });
    match parsed {
        Ok((job_id, seconds)) => ControlInvoke::Job(ControlJobCall::Wait { job_id, seconds }),
        Err(text) => ControlInvoke::Done(invalid(text, title)),
    }
}

pub(super) fn cancel(deps: &LibraryDeps<'_>, caller: &ControlCaller, args: &Value, title: &str) -> ControlInvoke {
    match one_job(args) {
        Ok(job_id) => ControlInvoke::Job(ControlJobCall::Cancel { job_id }),
        Err(text) => refuse(deps, caller, "jobs.cancel", text, title),
    }
}

pub(super) fn resume(deps: &LibraryDeps<'_>, caller: &ControlCaller, args: &Value, title: &str) -> ControlInvoke {
    match one_job(args) {
        Ok(job_id) => ControlInvoke::Job(ControlJobCall::Resume { job_id }),
        Err(text) => refuse(deps, caller, "jobs.resume", text, title),
    }
}

fn one_job(args: &Value) -> Result<String, String> {
    check_keys(args, &["job_id"])?;
    required_string(args, "job_id", "任务编号")
}

fn refuse(deps: &LibraryDeps<'_>, caller: &ControlCaller, op: &str, text: String, title: &str) -> ControlInvoke {
    audit(deps.data_root, caller, op, "invalid_input");
    ControlInvoke::Done(invalid(text, title))
}

// 用哪套设置 ---------------------------------------------------------------------------

/// 翻译用的连接（请求的 `translation` 一段），和给用户看的一句说明。
#[derive(Debug)]
struct Connection {
    translation: Map<String, Value>,
    /// 走订阅的不用给识别设置，建任务时换成中转的。
    subscription: bool,
    note: String,
}

fn has_translation_key(settings: Option<&Settings>) -> Option<&Settings> {
    settings.filter(|settings| settings.translation.api_key.as_deref().is_some_and(|key| !key.trim().is_empty()))
}

fn connection(
    deps: &LibraryDeps<'_>,
    settings: Option<&Settings>,
    recent: &[JobSnapshot],
    options: &TranslateOptions,
) -> Result<Connection, String> {
    if let Some(settings) = has_translation_key(settings) {
        let translation = translation_section(settings, options).map_err(|error| error.to_string())?;
        let note = format!("用配置文件里的翻译设置（模型 {}）", translation["model"].as_str().unwrap_or("?"));
        return Ok(Connection { translation, subscription: false, note });
    }
    // 先找成功过的（密钥肯定能用），再找别的
    let succeeded = recent.iter().filter(|job| job.status == JobStatusKind::Succeeded);
    let others = recent.iter().filter(|job| job.status != JobStatusKind::Succeeded);
    let mut translation = Map::new();
    for job in succeeded.chain(others) {
        match job.translation_connection() {
            None => continue,
            Some(TranslationConnection::Subscription) => {
                if options.model.is_some() {
                    return Err("用的是 RetainPDF 订阅，模型由订阅定，不能给 model。".into());
                }
                translation.insert("subscription".into(), json!(true));
                translation_options(&mut translation, options).map_err(|error| error.to_string())?;
                return Ok(Connection { translation, subscription: true, note: "用 RetainPDF 订阅".into() });
            }
            Some(TranslationConnection::OwnKey { credential_ref, model, base_url, api_protocol, thinking, workers, batch_size }) => {
                if resolve_credential(deps.data_root, credential_ref, "translation_api_key").is_err() {
                    continue;
                }
                let model = options.model.as_deref().unwrap_or(model);
                translation.insert("credential_ref".into(), json!(credential_ref));
                translation.insert("model".into(), json!(model));
                translation.insert("base_url".into(), json!(base_url));
                translation.insert("api_protocol".into(), json!(api_protocol));
                translation.insert("thinking".into(), json!(thinking));
                translation.insert("workers".into(), json!(workers));
                translation.insert("batch_size".into(), json!(batch_size));
                translation_options(&mut translation, options).map_err(|error| error.to_string())?;
                let note = format!("用上次翻译的设置（模型 {model}）");
                return Ok(Connection { translation, subscription: false, note });
            }
        }
    }
    Err("还没有能用的翻译设置。请用户在 RetainPDF 里选好翻译服务商、自己翻译过一次，或在终端运行 retainpdf setup。\
密钥由用户自己填，不要让用户把密钥发给你。"
        .into())
}

/// 要重新识别时用的 OCR 设置：配置文件里的，没有就照最近一次用过的。
fn ocr_connection(
    deps: &LibraryDeps<'_>,
    settings: Option<&Settings>,
    recent: &[JobSnapshot],
    options: &TranslateOptions,
) -> Option<Map<String, Value>> {
    if let Some(ocr) = has_translation_key(settings).and_then(|settings| ocr_section(settings, options).ok()) {
        return Some(ocr);
    }
    recent.iter().filter(|job| !job.uses_subscription()).find_map(|job| {
        let ocr = job.ocr_options();
        let credential_ref = ocr.credential_ref.trim();
        if credential_ref.is_empty() || resolve_credential(deps.data_root, credential_ref, "ocr_provider_token").is_err() {
            return None;
        }
        let mut section = Map::new();
        section.insert("provider".into(), json!(ocr.provider));
        section.insert("credential_ref".into(), json!(credential_ref));
        section.insert("model_version".into(), json!(ocr.model_version));
        section.insert("paddle_api_url".into(), json!(ocr.paddle_api_url));
        section.insert("paddle_model".into(), json!(ocr.paddle_model));
        section.insert("language".into(), json!(ocr.language));
        if !options.pages.is_empty() {
            section.insert("page_ranges".into(), json!(format_pages(&options.pages)));
        }
        Some(section)
    })
}

/// 能复用的识别结果：`(任务编号, 是不是盖住了要翻的每一页)`。整本要整本都识别过才复用；
/// 只翻几页时挑盖得最多的，没盖住的页交给 `translate_document` 按段补识别。
fn reusable_ocr(deps: &LibraryDeps<'_>, document_id: &str, page_count: u32, pages: Option<&[u32]>) -> Option<(String, bool)> {
    let mut jobs = deps.db.list_jobs_for_document(document_id, LOOK_BACK_JOBS, 0).ok()?;
    jobs.sort_by(|a, b| (&b.created_at, &b.job_id).cmp(&(&a.created_at, &a.job_id)));
    let wanted: Vec<u32> = pages.map(<[u32]>::to_vec).unwrap_or_else(|| (1..=page_count).collect());
    let mut best: Option<(String, usize)> = None;
    for job in &jobs {
        let Some(coverage) = reusable_ocr_coverage(deps.db, deps.data_root, &job.job_id, document_id, page_count) else { continue };
        let covered = wanted.iter().filter(|page| coverage.binary_search(page).is_ok()).count();
        if covered == wanted.len() {
            return Some((job.job_id.clone(), true));
        }
        if pages.is_some() && covered > best.as_ref().map_or(0, |(_, count)| *count) {
            best = Some((job.job_id.clone(), covered));
        }
    }
    best.map(|(job_id, _)| (job_id, false))
}

/// 这本书有没有排队或在跑、又翻到同几页的任务。
fn overlapping_job(deps: &LibraryDeps<'_>, document_id: &str, pages: Option<&[u32]>) -> Result<Option<String>, AppError> {
    let jobs = deps.db.list_jobs_for_document(document_id, LOOK_BACK_JOBS, 0)?;
    Ok(jobs
        .iter()
        .filter(|job| matches!(job.status, JobStatusKind::Queued | JobStatusKind::Running))
        .filter(|job| matches!(job.workflow, WorkflowKind::Book | WorkflowKind::Translate))
        .find(|job| match (pages, chosen_pages(job)) {
            (Some(wanted), Some(running)) => wanted.iter().any(|page| running.contains(page)),
            // 有一边是整本
            _ => true,
        })
        .map(|job| job.job_id.clone()))
}

/// 一个任务只翻哪几页；None 是整本（或说不准，当整本）。
fn chosen_pages(job: &JobSnapshot) -> Option<Vec<u32>> {
    if !job.translation_page_list().is_empty() {
        return Some(job.translation_page_list().to_vec());
    }
    if job.ocr_selects_pages() {
        return parse_pages(job.ocr_page_ranges()).ok().filter(|pages| !pages.is_empty());
    }
    None
}

// 做 ---------------------------------------------------------------------------------

/// 交翻译。`jobs` 由路由层带上 AI 的页数额度；`settings` 是 `~/.retainpdf` 的配置（读不到给 None）。
pub fn control_translate(
    deps: &LibraryDeps<'_>,
    jobs: &JobsFacade<'_>,
    caller: &ControlCaller,
    settings: Option<&Settings>,
    request: &ControlTranslateRequest,
    base_url: &str,
) -> ControlResultView {
    let view = submit(deps, jobs, settings, request, base_url).unwrap_or_else(|view| *view);
    audit(deps.data_root, caller, "jobs.translate", view.code.unwrap_or("done"));
    view
}

fn submit(
    deps: &LibraryDeps<'_>,
    jobs: &JobsFacade<'_>,
    settings: Option<&Settings>,
    request: &ControlTranslateRequest,
    base_url: &str,
) -> Result<ControlResultView, Box<ControlResultView>> {
    let title = request.title.as_str();
    let document_id = request.document_id.as_str();
    let pages = request.pages.as_deref();
    let fail = |error: AppError| Box::new(failed(&error, Some(document_id), title));
    let unavailable = |text: String| Box::new(ControlResultView::fail("unavailable", text, title));

    if let Some(job_id) = overlapping_job(deps, document_id, pages).map_err(fail)? {
        return Err(Box::new(ControlResultView {
            value: Some(json!({"job_id": job_id})),
            ..ControlResultView::fail(
                "invalid_input",
                format!("没有再交：这几页已经有任务 {job_id} 在排队或在翻。用 jobs.show 看它，要重来先用 jobs.cancel 取消。"),
                title,
            )
        }));
    }
    let document = deps.db.get_document(document_id).map_err(|error| fail(AppError::from_lookup(error, "document not found")))?;
    let options = TranslateOptions {
        pages: request.pages.clone().unwrap_or_default(),
        engine: Some(request.engine.clone()),
        translate_tables: request.tables,
        model: request.model.clone(),
        ..TranslateOptions::default()
    };
    let recent = deps.db.list_jobs(LOOK_BACK_JOBS, 0, None, None).map_err(|error| fail(error.into()))?;
    let mut connection = connection(deps, settings, &recent, &options).map_err(unavailable)?;
    if let Some(instructions) = &request.instructions {
        connection.translation.insert("custom_rules_text".into(), json!(instructions));
    }
    if !request.glossary.is_empty() {
        connection.translation.insert("glossary_entries".into(), json!(request.glossary));
    }

    let mut payload = json!({"workflow": "book", "translation": connection.translation});
    let reused = reusable_ocr(deps, document_id, document.page_count, pages);
    if let Some((job_id, _)) = &reused {
        payload["source"] = json!({"artifact_job_id": job_id});
    }
    let ocr_note = match &reused {
        Some((_, true)) => "识别过，直接用",
        Some((_, false)) => "识别过的直接用，没识别过的先识别",
        None => "先识别再翻译",
    };
    if !connection.subscription && !matches!(reused, Some((_, true))) {
        let ocr = ocr_connection(deps, settings, &recent, &options).ok_or_else(|| {
            unavailable("要翻的页还没识别过，又没有能用的 OCR 设置。请用户在 RetainPDF 里选好识别服务商、自己识别过一次，或在终端运行 retainpdf setup。".into())
        })?;
        payload["ocr"] = Value::Object(ocr);
    }

    let submission = DocumentJobRequest::from_api_value(payload)
        .and_then(|input| crate::translate::translate_document(deps, jobs, document_id, input, base_url))
        .map_err(fail)?;
    Ok(submitted(deps, request, &document.title, &submission, &connection.note, ocr_note))
}

fn submitted(
    deps: &LibraryDeps<'_>,
    request: &ControlTranslateRequest,
    book: &str,
    submission: &JobSubmissionView,
    connection_note: &str,
    ocr_note: &str,
) -> ControlResultView {
    let mut job_ids = vec![submission.job_id.clone()];
    job_ids.extend(submission.sibling_job_ids.iter().cloned());
    let pages = pages_word(request.pages.as_deref());
    let engine = if request.engine == "agent" { "精翻" } else { "普通翻译" };
    let mut lines = vec![format!("交好了：《{book}》{pages}，{engine}，{ocr_note}；{connection_note}。")];
    lines.push(if job_ids.len() == 1 {
        format!("任务 {}。", job_ids[0])
    } else {
        format!("页不连着，分成 {} 个任务：{}。", job_ids.len(), job_ids.join("、"))
    });
    // 分成几个任务时各自记额度：前面的没超、后面的可能超
    let queries = JobQueries::new(deps.db, deps.data_root);
    let held: Vec<(String, JobHoldView)> = job_ids
        .iter()
        .filter_map(|job_id| {
            let hold = if *job_id == submission.job_id { submission.hold.clone() } else { queries.job_detail_view("", job_id).ok()?.hold };
            hold.map(|hold| (job_id.clone(), hold))
        })
        .collect();
    for (job_id, hold) in &held {
        lines.push(hold_line(job_id, hold));
    }
    if held.len() < job_ids.len() {
        lines.push(format!(
            "现在就可以告诉用户：在翻了，翻好会出现在书里（一个新译文版本，没翻的页沿用原来的译文）。用户要你等，再 control_invoke jobs.wait，args={{\"job_id\": \"{}\"}}；等一两次还没完就先回答，不要一直等。",
            job_ids[0]
        ));
    }
    let summary = if held.is_empty() { format!("交了{pages}") } else { format!("交了{pages}，等用户同意") };
    ControlResultView {
        value: Some(json!({"job_ids": job_ids, "held_job_ids": held.iter().map(|(job_id, _)| job_id).collect::<Vec<_>>()})),
        ..ControlResultView::new(lines.join("\n"), summary, request.title.clone())
    }
}

fn hold_line(job_id: &str, hold: &JobHoldView) -> String {
    let why = if hold.reason == HOLD_JOB_MAX_PAGES {
        format!("这个任务 {} 页，超过了 AI 一次最多交 {} 页", hold.pages, hold.limit)
    } else {
        format!("这个任务 {} 页，今天 AI 已经交了 {} 页，加起来超过每天 {} 页", hold.pages, hold.used_today, hold.limit)
    };
    format!("任务 {job_id} 还没开跑，等用户同意：{why}。请用户在终端运行 retainpdf jobs approve {job_id}；你不能替用户同意，不要拆小了再交。")
}

fn pages_word(pages: Option<&[u32]>) -> String {
    pages.map_or_else(|| "整本".to_string(), |pages| format!("第 {} 页", format_pages(pages)))
}

/// 一个任务现在怎样，和它还会不会自己往前走（翻完了、失败了、取消了、挂着等同意的都不会，`jobs.wait` 就不等了）。
pub fn control_job_view(deps: &LibraryDeps<'_>, job_id: &str, title: &str) -> (ControlResultView, bool) {
    let detail = match JobQueries::new(deps.db, deps.data_root).job_detail_view("", job_id) {
        Ok(detail) => detail,
        Err(error) => return (job_failed(&error, job_id, title), true),
    };
    let settled = detail.hold.is_some() || !matches!(detail.status, JobStatusKind::Queued | JobStatusKind::Running);
    let document_id = deps.db.document_id_for_job(job_id).ok().flatten();
    let book = document_id.as_deref().and_then(|id| deps.db.get_document(id).ok()).map(|document| document.title);
    let status = if detail.hold.is_some() { "等用户同意" } else { status_word(&detail.status) };
    let mut lines = vec![match &book {
        Some(book) => format!("任务 {job_id}（《{book}》）：{status}。"),
        None => format!("任务 {job_id}：{status}。"),
    }];
    if let Some(submitted) = deps.db.get_job(job_id).ok().and_then(|job| submitted_line(&job)) {
        lines.push(submitted);
    }
    lines.extend(detail_lines(&detail));
    let progress = detail.stage_snapshot.as_ref().map(|stage| {
        json!({"stage": stage.stage, "current": stage.progress.current, "total": stage.progress.total, "percent": stage.progress.percent})
    });
    let view = ControlResultView {
        value: Some(json!({
            "job_id": job_id,
            "document_id": document_id,
            "status": detail.status,
            "held": detail.hold.is_some(),
            "progress": progress,
            "pdf_ready": detail.artifacts.pdf_ready,
        })),
        ..ControlResultView::new(lines.join("\n"), status, title)
    };
    (view, settled)
}

/// 交的时候说的页、要求：重交时照着给，不用再问用户。
fn submitted_line(job: &JobSnapshot) -> Option<String> {
    if job.workflow == WorkflowKind::Ocr || job.workflow == WorkflowKind::Render {
        return None;
    }
    let pages = chosen_pages(job);
    let mut line = format!("交的是：翻{}", pages_word(pages.as_deref()));
    if job.translation_engine() == "agent" {
        line.push_str("，精翻（engine=agent）");
    }
    if let Some(instructions) = job.translation_instructions() {
        line.push_str(&format!("，要求：{}", take_chars(instructions, 300)));
    }
    let terms = job.glossary_inline_entries_for_rerun();
    if !terms.is_empty() {
        let shown: Vec<String> = terms.iter().take(20).map(|term| format!("{}→{}", term.source, term.target)).collect();
        line.push_str(&format!("，指定的词：{}", take_chars(&shown.join("、"), 400)));
    }
    line.push('。');
    Some(line)
}

/// 停下来的任务怎么再来：有做完的部分就接着跑；识别都没过的没东西可接，照原来的重交。
fn retry_line(detail: &JobDetailView) -> &'static str {
    if detail.actions.resume.enabled {
        "要接着跑用 jobs.resume：做完的部分不重做。先跟用户说原因。"
    } else {
        "没有做完的部分可以接着跑（jobs.resume 用不上）：要再来就照原来的页和要求重新 jobs.translate。先跟用户说原因；用户已经叫你再试的，直接交。"
    }
}

fn detail_lines(detail: &JobDetailView) -> Vec<String> {
    let mut lines = Vec::new();
    if let Some(hold) = &detail.hold {
        lines.push(hold_line(&detail.job_id, hold));
    }
    if let Some(stage) = &detail.stage_snapshot {
        let what = stage.stage_detail.as_deref().or(stage.stage.as_deref()).unwrap_or("在做");
        let progress = match (stage.progress.current, stage.progress.total) {
            (Some(current), Some(total)) if total > 0 => format!("（{current}/{total}）"),
            _ => String::new(),
        };
        lines.push(format!("现在：{what}{progress}"));
        if stage.upstream_wait.is_some() {
            lines.push("服务商限流，等一会儿会自己接着跑，不用重交。".into());
        }
    }
    if let Some(failure) = &detail.failure {
        lines.push(format!("原因：{}", take_chars(&failure.summary, 300)));
        if let Some(suggestion) = failure.suggestion.as_deref().filter(|text| !text.trim().is_empty()) {
            lines.push(format!("建议：{}", take_chars(suggestion, 300)));
        }
    }
    if let Some(note) = detail.completion_note.as_deref().filter(|note| !note.trim().is_empty()) {
        lines.push(note.to_string());
    }
    match detail.status {
        JobStatusKind::Succeeded if detail.artifacts.pdf_ready => {
            lines.push(format!("译文 PDF 排好了，用户在 RetainPDF 里能看；要文件在终端运行 retainpdf jobs download {}。", detail.job_id));
        }
        JobStatusKind::Failed | JobStatusKind::Canceled => lines.push(retry_line(detail).into()),
        _ => {}
    }
    lines
}

pub(super) fn show(deps: &LibraryDeps<'_>, args: &Value, title: &str) -> ControlResultView {
    match one_job(args) {
        Ok(job_id) => control_job_view(deps, &job_id, title).0,
        Err(text) => invalid(text, title),
    }
}

pub(super) fn list(deps: &LibraryDeps<'_>, args: &Value, title: &str) -> ControlResultView {
    let parsed = check_keys(args, &["document_id", "limit"])
        .and_then(|()| Ok((optional_string(args, "document_id")?, optional_integer(args, "limit", 1, MAX_LIST_LIMIT)?.unwrap_or(DEFAULT_LIST_LIMIT) as u32)));
    let (document_id, limit) = match parsed {
        Ok(parsed) => parsed,
        Err(text) => return invalid(text, title),
    };
    let queries = JobQueries::new(deps.db, deps.data_root);
    let items = match document_id.as_deref() {
        Some(id) => queries.document_jobs_view("", id, &ListDocumentJobsQuery { limit, offset: 0 }).map(|view| (view.items, view.has_more)),
        None => {
            let query = ListJobsQuery {
                include_live_stage: None,
                limit,
                offset: 0,
                status: None,
                workflow: None,
                provider: None,
                q: None,
                job_ids: None,
                owner: None,
            };
            queries.list_jobs_view("", &query).map(|view| (view.items, view.has_more))
        }
    };
    let (items, has_more) = match items {
        Ok(items) => items,
        Err(error) => return failed(&error, document_id.as_deref(), title),
    };
    if items.is_empty() {
        return ControlResultView { value: Some(json!({"jobs": []})), ..ControlResultView::new("还没有任务。", "没有任务", title) };
    }
    let mut lines = vec!["任务（新的在前）：".to_string()];
    let mut jobs = Vec::new();
    for item in &items {
        let status = if item.hold.is_some() { "等用户同意" } else { status_word(&item.status) };
        let mut line = format!("- {} 《{}》{}：{status}", item.job_id, item.display_name, workflow_word(&item.workflow));
        if let Some(stage) = item.stage_snapshot.as_ref().and_then(|stage| stage.stage_detail.as_deref()) {
            line.push_str(&format!("，{stage}"));
        }
        if let Some(failure) = &item.failure {
            line.push_str(&format!("，{}", take_chars(&failure.summary, 120)));
        }
        lines.push(line);
        jobs.push(json!({
            "job_id": item.job_id,
            "title": item.display_name,
            "workflow": item.workflow,
            "status": item.status,
            "held": item.hold.is_some(),
            "created_at": item.created_at,
        }));
    }
    if has_more {
        lines.push("后面还有，加大 limit 再列。".into());
    }
    ControlResultView { value: Some(json!({"jobs": jobs})), ..ControlResultView::new(lines.join("\n"), format!("{} 个任务", items.len()), title) }
}

/// 取消的结果说给模型。
pub fn control_cancel_result(
    deps: &LibraryDeps<'_>,
    caller: &ControlCaller,
    job_id: &str,
    result: Result<JobSubmissionView, AppError>,
) -> ControlResultView {
    let title = format!("取消任务 {job_id}");
    let view = match result {
        Ok(submission) => {
            let text = match submission.status {
                JobStatusKind::Succeeded => format!("任务 {job_id} 在取消之前已经做完了。"),
                _ => format!("任务 {job_id} 取消了。做完的部分留着，要接着跑用 jobs.resume。"),
            };
            ControlResultView::new(text.clone(), text, title)
        }
        Err(error) => job_failed(&error, job_id, &title),
    };
    audit(deps.data_root, caller, "jobs.cancel", view.code.unwrap_or("done"));
    view
}

/// 接着跑的结果说给模型。
pub fn control_resume_result(
    deps: &LibraryDeps<'_>,
    caller: &ControlCaller,
    job_id: &str,
    result: Result<JobSubmissionView, AppError>,
) -> ControlResultView {
    let title = format!("接着跑任务 {job_id}");
    let view = match result {
        Ok(submission) => {
            let new_id = &submission.job_id;
            let mut text = if new_id == job_id { format!("任务 {job_id} 接着跑了。") } else { format!("接着跑了，新任务是 {new_id}。") };
            match &submission.hold {
                Some(hold) => text.push_str(&format!("\n{}", hold_line(new_id, hold))),
                None => text.push_str(&format!("要等就 jobs.wait，args={{\"job_id\": \"{new_id}\"}}。")),
            }
            ControlResultView {
                value: Some(json!({"job_id": new_id, "held": submission.hold.is_some()})),
                ..ControlResultView::new(text, "接着跑了", title)
            }
        }
        Err(error) => match nothing_to_resume(deps, job_id) {
            Some(text) => ControlResultView::fail("failed", text, &title),
            None => job_failed(&error, job_id, &title),
        },
    };
    audit(deps.data_root, caller, "jobs.resume", view.code.unwrap_or("done"));
    view
}

/// 没有做完的部分可接时说全：原来交的是什么、为什么失败、该重新交；不把内部那句英文原因丢给模型。
fn nothing_to_resume(deps: &LibraryDeps<'_>, job_id: &str) -> Option<String> {
    let detail = JobQueries::new(deps.db, deps.data_root).job_detail_view("", job_id).ok()?;
    let stopped = matches!(detail.status, JobStatusKind::Failed | JobStatusKind::Canceled);
    if !stopped || detail.actions.resume.enabled {
        return None;
    }
    let submitted = deps.db.get_job(job_id).ok().and_then(|job| submitted_line(&job));
    Some(submitted.into_iter().chain(detail_lines(&detail)).collect::<Vec<_>>().join("\n"))
}

fn job_failed(error: &AppError, job_id: &str, title: &str) -> ControlResultView {
    match error {
        AppError::NotFound(_) => invalid(format!("没有任务 {job_id}：用 jobs.list 看有哪些。"), title),
        _ => failed(error, None, title),
    }
}

fn status_word(status: &JobStatusKind) -> &'static str {
    match status {
        JobStatusKind::Queued => "在排队",
        JobStatusKind::Running => "在跑",
        JobStatusKind::Succeeded => "做完了",
        JobStatusKind::Failed => "失败了",
        JobStatusKind::Canceled => "取消了",
    }
}

fn workflow_word(workflow: &WorkflowKind) -> &'static str {
    match workflow {
        WorkflowKind::Ocr => "识别",
        WorkflowKind::Render => "排版",
        _ => "翻译",
    }
}

#[cfg(test)]
#[path = "jobs_tests.rs"]
mod tests;
