//! 渲染任务带 `params.phone` 时的整个阶段：重排 agent 前后的事都在这里。
//!
//! 会调模型、要花钱，所以一个任务只做一次：`phone/` 已经在，说明上次开始过，不接着做也不重来。
use std::cell::{Cell, RefCell};
use std::path::{Path, PathBuf};
use std::sync::Arc;
use std::time::Instant;

use retainpdf_model_stream::stream::{Connection, Event as Reply};
use retainpdf_json::{object, to_string, Object, Style, Value};
use retainpdf_net::{Cancel, Http};
use retainpdf_pdf::Document;
use retainpdf_py::{path_text, round, str_or_empty, strip, Error, Result};
use retainpdf_stage_base::contracts::{
    format_stdout_kv, PIPELINE_SUMMARY_FILE_NAME, STDOUT_LABEL_EVENTS_JSONL, STDOUT_LABEL_JOB_ROOT, STDOUT_LABEL_OUTPUT_PDF, STDOUT_LABEL_SUMMARY,
};
use retainpdf_stage_base::error::ErrorInfo;
use retainpdf_stage_base::events::{Event, EventWriter, Events};
use retainpdf_stage_base::failure::{report_failure, Worker};
use retainpdf_stage_base::io::{atomic_write_bytes, save_json, Layout};
use retainpdf_stage_base::log::Log;
use retainpdf_stage_base::paths::{resolve, JobDir};
use retainpdf_stage_base::secrets::resolve_credential_ref;
use retainpdf_stage_base::spec::{optional_path, required, StageSpec};
use retainpdf_stage_base::upstream::{llm_vendor_for_url, provider_error_code};
use retainpdf_stage_base::usage::{Call, Ledger};

use crate::agent::{LayoutAgent, Limits, RunResult, Status};
use crate::book::{job_error, prepare, Sources};
use crate::check::Block;
use crate::model::{Ask, Client, ModelError};
use crate::record::{redact, RunLog};
use crate::tools::ToolBox;
use crate::typst::{find, find_mitex, Typst};
use crate::viewer::broken;
use crate::vision::can_see;
use crate::workspace::Workspace;
use crate::{os, Problem, Timer};

// ── 上限都在这里 ──
pub const MAX_PAGES: usize = 6;
/// token 是输入加输出，缓存命中也算；试看图也算在里面。
const LIMITS: Limits = Limits { requests: 40, tokens: 3_000_000, seconds: 1200.0 };

const TASK: &str = "排成手机上看的单栏：页面窄、字号在手机上不用放大就能读，内容不丢。";
const LIMIT_NOTICE: &str = "到了上限，这是最后一个能打开的版本，可能没排完";
const WORK_DIR: &str = "phone";
const REPORT: &str = "phone-layout.v1.json";
/// 手机版本来就不放这些：没找到也不用告诉用户，不然每篇论文都提示「可能有内容没排进去」。
const NOT_CONTENT: [&str; 4] = ["header", "footer", "page_number", "aside_text"];
const STAGE: &str = "rendering";
const SUBSTAGE: &str = "phone_layout";

const NO_VISION: &str = "phone_layout_model_no_vision";
const NO_RESULT: &str = "phone_layout_no_result";
const INTERRUPTED: &str = "phone_layout_interrupted";

type Failed = Box<ErrorInfo>;

/// 手机版没做成。`code` 是失败分类，空的按状态码和文字认。
fn failure(message: impl Into<String>, code: &str) -> Failed {
    Box::new(ErrorInfo { failure_stage: "render".into(), failure_code: code.into(), ..ErrorInfo::new("PhoneLayoutError", message) })
}

pub struct Spec {
    job_id: String,
    job_root: PathBuf,
    sources: Sources,
    /// 书的第几页（给人和模型看），从 1 数。
    document_pages: Vec<i64>,
    /// 来源任务里的第几页（取数据用），和上面一一对应。
    job_pages: Vec<i64>,
    output_name: String,
    credential_ref: String,
    connection: Connection,
}

impl Spec {
    /// 不带 `params.phone` 的是 `None`：普通渲染。
    pub fn load(path: &Path) -> Result<Option<Self>> {
        let StageSpec { job_id, job_root, inputs, params, .. } = StageSpec::load(path, "render")?;
        if params["phone"].is_null() {
            return Ok(None);
        }
        let existing = |key: &str, what: &str| -> Result<PathBuf> {
            let path = resolve(Path::new(&required(&inputs, key)?));
            if path.exists() { Ok(path) } else { Err(Error::runtime(format!("{what} not found: {}", path_text(&path)))) }
        };
        let sources = Sources {
            pdf: existing("source_pdf", "source pdf")?,
            translated: existing("translations_dir", "translations dir")?,
            document: optional_path(&inputs, "source_json"),
        };
        let (document_pages, job_pages) = phone_pages(&params["phone"])?;
        let text = |key: &str| str_or_empty(&params[key]).into_owned();
        let choice = |key: &str, default: &str| {
            let given = text(key);
            strip(if given.is_empty() { default } else { &given }).to_lowercase()
        };
        let name = Path::new(&text("translated_pdf_name")).file_name().map(|name| name.to_string_lossy().into_owned());
        Ok(Some(Self {
            job_id,
            job_root,
            sources,
            document_pages,
            job_pages,
            output_name: name.unwrap_or_else(|| "phone-layout.pdf".into()),
            credential_ref: text("credential_ref"),
            connection: Connection {
                model: text("model"),
                base_url: text("base_url"),
                protocol: choice("api_protocol", "openai"),
                thinking: choice("thinking", "auto"),
                api_key: String::new(),
            },
        }))
    }

    fn dir(&self, dir: JobDir) -> PathBuf {
        self.job_root.join(dir.name())
    }

    fn connection(&self) -> std::result::Result<Connection, Failed> {
        let api_key = resolve_credential_ref(&self.credential_ref)?;
        if api_key.is_empty() {
            return Err(failure("没有拿到模型的 API Key", "auth_failed"));
        }
        if self.connection.model.is_empty() {
            return Err(failure("没有说用哪个模型", ""));
        }
        Ok(Connection { api_key, ..self.connection.clone() })
    }
}

/// 写了但不对就报错，不能当没写：那样会排出一整本普通译文。
fn phone_pages(phone: &Value) -> Result<(Vec<i64>, Vec<i64>)> {
    let wrong = |what: &str| Err(Error::runtime(format!("render stage spec: params.phone{what}")));
    if phone.as_object().is_none() {
        return wrong(" must be an object");
    }
    let mut both = [Vec::new(), Vec::new()];
    for (name, out) in ["document_pages", "job_pages"].into_iter().zip(&mut both) {
        let page = |page: &Value| page.as_i64().filter(|number| *number >= 1 && matches!(page, Value::Int(_)));
        let pages: Option<Vec<i64>> = phone[name].as_array().and_then(|pages| pages.iter().map(page).collect());
        let is_distinct = |pages: &Vec<i64>| pages.iter().enumerate().all(|(at, page)| !pages[..at].contains(page));
        match pages.filter(|pages| !pages.is_empty() && is_distinct(pages)) {
            Some(pages) => *out = pages,
            None => return wrong(&format!(".{name} must be a list of distinct page numbers")),
        }
    }
    let [document_pages, job_pages] = both;
    if document_pages.len() != job_pages.len() {
        return wrong(" page lists must have the same length");
    }
    Ok((document_pages, job_pages))
}

/// 包住模型请求：数次数、报进度、每次请求记一笔用量。
struct Meter<'a> {
    model: Client,
    connection: &'a Connection,
    events: &'a Events,
    ledger: Ledger,
    requests: Cell<i64>,
    tokens: Cell<i64>,
    /// 编译通过了几版。
    drafts: Cell<i64>,
    /// 记账、报进度时出的错，等这次请求完了再报。
    broken: RefCell<Option<Error>>,
}

impl Meter<'_> {
    fn note(&self, done: Result<()>) {
        if let Err(error) = done {
            self.broken.borrow_mut().get_or_insert(error);
        }
    }

    fn report(&self) {
        let drafts = if self.drafts.get() > 0 { format!("，已经排出 {} 版", self.drafts.get()) } else { String::new() };
        let message = format!("手机版：第 {} 次请求{drafts}", self.requests.get());
        self.note(self.events.stage_progress(Event { stage: STAGE, substage: SUBSTAGE, message: &message, ..Event::default() }));
    }

    fn compiled(&self, is_ok: bool) {
        self.drafts.set(self.drafts.get() + i64::from(is_ok));
        self.report();
    }

    fn record(&self, usage: &Object) {
        let count = |key: &str| usage.get(key).cloned();
        let or_zero = |key: &str| count(key).unwrap_or(0.into());
        self.tokens.set(self.tokens.get() + ["input_tokens", "output_tokens"].iter().filter_map(|key| or_zero(key).as_i64()).sum::<i64>());
        let as_chat = object! {
            "prompt_tokens" => or_zero("input_tokens"),
            "completion_tokens" => or_zero("output_tokens"),
            "prompt_cache_hit_tokens" => count("cache_read_tokens"),
            "prompt_cache_write_tokens" => count("cache_write_tokens"),
            "completion_tokens_details" => object! { "reasoning_tokens" => count("reasoning_tokens") },
        };
        let Connection { model, base_url, protocol, .. } = self.connection;
        let call = Call { model, base_url, protocol, request_label: "phone-layout" };
        self.note(self.ledger.record(if usage.is_empty() { &Value::Null } else { &as_chat }, &call));
    }
}

impl Ask for Meter<'_> {
    fn ask(&self, messages: &[Value], cancel: &Cancel, tools: &[Value], emit: &mut dyn FnMut(Reply)) -> std::result::Result<(), ModelError> {
        self.requests.set(self.requests.get() + 1);
        self.report();
        let (mut usage, mut has_answered) = (Object::new(), false);
        let done = self.model.ask(messages, cancel, tools, &mut |reply| {
            has_answered = true;
            if let Reply::Usage(more) = &reply {
                more.iter().for_each(|(key, count)| _ = usage.insert(key.to_owned(), count.clone()));
            }
            emit(reply);
        });
        if has_answered {
            self.record(&usage);
        }
        match self.broken.take() {
            Some(error) => Err(ModelError { kind: error.kind, message: error.message, ..ModelError::default() }),
            None => done,
        }
    }
}

/// 模型请求的错误换成能归类的一个：带着状态码和业务码，文字里的密钥抹掉（服务商的报错里可能带着）。
fn model_failure(error: &ModelError, connection: &Connection) -> Failed {
    let mut failed = failure(redact(&error.message, &connection.api_key), error.failure_code);
    if let Some(rejected) = &error.response {
        failed.status_code = error.status();
        let code = retainpdf_json::parse(&rejected.body).map(|body| provider_error_code(&body)).unwrap_or_default();
        failed.tag(llm_vendor_for_url(&connection.base_url).unwrap_or_default(), error.status(), &code);
    }
    failed.failure_suggestion = match error.failure_code {
        "upstream_model_unavailable" => "模型名写错、这个 API Key 没开通该模型，或接口地址写错：改好或换一个能看图的模型，再从书里做一次。",
        "upstream_region_unsupported" => "服务商不向当前网络出口所在的国家或地区提供服务：换网络或换一个服务商，再从书里做一次。",
        _ => "",
    }
    .into();
    failed
}

fn check_vision(meter: &Meter, connection: &Connection) -> std::result::Result<(), Failed> {
    let cancel = Cancel::new();
    let _timer = Timer::start(LIMITS.seconds, &cancel);
    match can_see(meter, &cancel) {
        Ok(true) => Ok(()),
        Ok(false) => Err(failure(format!("模型 {} 看不了图：发了两张写着数字的图，都没念对", connection.model), NO_VISION)),
        Err(error) => Err(model_failure(&error, connection)),
    }
}

/// 写 `phone/result.pdf`、`phone/result.json`：没做成时工作目录留着，查问题用。
fn save_result(agent: &LayoutAgent, result: &RunResult, pages: &[i64], work_dir: &Path) -> Result<()> {
    if let Some((_, pdf)) = &result.version {
        os(std::fs::copy(pdf, work_dir.join("result.pdf")), pdf)?;
    }
    let missing = result.missing.iter().map(|item| {
        object! { "id" => item.block.id.as_str(), "page" => item.block.page, "found" => round(item.found, 2) }
    });
    let summary = object! {
        "status" => result.status.name(),
        "note" => result.note.as_str(),
        "message" => result.message.as_str(),
        "pages" => pages.to_vec(),
        "version" => result.version.as_ref().map(|(number, _)| *number),
        "requests" => result.requests,
        "tool_calls" => result.tool_calls,
        "usage" => result.usage.clone(),
        "seconds" => result.seconds,
        "missing" => missing.collect::<Value>(),
    };
    let path = work_dir.join("result.json");
    os(std::fs::write(&path, agent.redact(&to_string(&summary, &Style::utf8(Some(2)))) + "\n"), &path)
}

/// 做出来的一版。
struct Made {
    pdf: PathBuf,
    result: RunResult,
    requests: i64,
}

fn lay_out(spec: &Spec, connection: &Connection, http: Arc<dyn Http>, events: &Events, work_dir: &Path) -> std::result::Result<Made, Failed> {
    // 开头这几个字是失败归类认 typst_runtime_failed 用的
    let binary = find().map_err(|error| failure(format!("typst runtime failed to start: {error}"), ""))?;
    let typst = Typst { binary, font_dirs: retainpdf_render::engine::font_dirs(), limits: Default::default() };
    let started = Instant::now();
    let meter = Meter {
        model: Client::new(http, connection.clone()),
        connection,
        events,
        ledger: Ledger::from_env(),
        requests: Cell::new(0),
        tokens: Cell::new(0),
        drafts: Cell::new(0),
        broken: RefCell::new(None),
    };
    // 在第一次请求之前建：留下「开始过」的记号
    os(std::fs::create_dir(work_dir), work_dir)?;
    check_vision(&meter, connection)?;
    let limits = Limits {
        requests: LIMITS.requests - meter.requests.get(),
        tokens: LIMITS.tokens - meter.tokens.get(),
        seconds: LIMITS.seconds - started.elapsed().as_secs_f64(),
    };
    // 来源任务的目录只读，成品不许写进去
    if work_dir.starts_with(spec.sources.translated.parent().unwrap_or(&spec.sources.translated)) {
        return Err(job_error("out 不能在任务目录里，换个地方"));
    }
    let root = work_dir.join("workspace");
    os(std::fs::create_dir(&root), &root)?;
    let pages: Vec<(i64, i64)> = spec.job_pages.iter().copied().zip(spec.document_pages.iter().copied()).collect();
    let blocks: Vec<Block> = prepare(&spec.sources, &pages, &root, &typst, find_mitex().as_deref())?;
    let log = RunLog::new(&work_dir.join("run"), &connection.api_key)?;
    let workspace = Workspace::new(&root).map_err(|problem| match problem {
        Problem::Told(message) => Error::runtime(message),
        Problem::Broken(error) => error,
    })?;
    let on_compile = |is_ok| meter.compiled(is_ok);
    let mut agent = LayoutAgent::new(&meter, ToolBox::new(workspace, typst, log, &on_compile), blocks, limits);
    let result = agent.run(TASK)?;
    save_result(&agent, &result, &spec.document_pages, work_dir)?;
    if let Some(error) = &result.error {
        return Err(model_failure(error, connection));
    }
    if result.status == Status::Refused {
        return Err(failure("模型拒绝了这次排版", NO_RESULT));
    }
    match &result.version {
        Some((_, pdf)) => Ok(Made { pdf: pdf.clone(), requests: meter.requests.get(), result }),
        None => Err(failure(result.note.clone(), NO_RESULT)),
    }
}

/// 删掉这个任务自己的 `phone/`。它是符号链接、解析以后不在任务目录里，就不删。
fn remove_work_dir(job_root: &Path, log: &Log) {
    let work_dir = resolve(job_root).join(WORK_DIR);
    if work_dir.is_symlink() || !work_dir.is_dir() || resolve(&work_dir) != work_dir {
        log.say(&format!("phone layout: work dir is not a plain directory inside the job, left alone: {}", work_dir.display()));
    } else if let Err(error) = std::fs::remove_dir_all(&work_dir) {
        let error = Error::os(&error, &work_dir);
        log.say(&format!("phone layout: cannot remove work dir: {}: {error}", error.kind));
    }
}

fn make(spec: &Spec, http: Arc<dyn Http>, log: &Log) -> std::result::Result<(), Failed> {
    let events = Events::from(EventWriter::new(&spec.job_id, &spec.dir(JobDir::Logs), "", log.clone())?);
    let events_path = events.writer().map(|writer| path_text(&writer.path())).unwrap_or_default();
    log.say(&format_stdout_kv(STDOUT_LABEL_EVENTS_JSONL, &events_path));
    let count = spec.document_pages.len();
    if count > MAX_PAGES {
        return Err(failure(format!("选了 {count} 页，一次最多 {MAX_PAGES} 页"), ""));
    }
    let work_dir = spec.job_root.join(WORK_DIR);
    if work_dir.symlink_metadata().is_ok() {
        return Err(failure("任务目录里已经有 phone/：上次开始过，没有做完", INTERRUPTED));
    }
    let connection = spec.connection()?;
    events.stage_transition(Event { stage: STAGE, substage: SUBSTAGE, message: "手机版：开始，先看模型能不能看图", ..Event::default() })?;
    let started = Instant::now();
    let Made { pdf, result, requests } = lay_out(spec, &connection, http, &events, &work_dir)?;
    let elapsed = round(started.elapsed().as_secs_f64(), 1);

    let output = spec.dir(JobDir::Rendered).join(&spec.output_name);
    // 模型照书的内容写出来的，书里可能藏着让它加链接的话
    let mut document = Document::open(&pdf).map_err(broken)?;
    let links_removed = document.remove_outward_actions().map_err(broken)?;
    let page_count = document.page_ids().map_err(broken)?.len();
    atomic_write_bytes(&output, &document.to_bytes(), false)?;

    let is_limited = result.status == Status::Limit;
    let missing = result.missing.iter().filter(|item| !NOT_CONTENT.contains(&&*item.block.kind)).map(|item| {
        object! { "page" => item.block.page, "block_id" => item.block.id.as_str(), "found" => round(item.found, 2) }
    });
    let report = spec.dir(JobDir::Artifacts).join(REPORT);
    save_json(
        &report,
        &object! {
            "schema" => "phone_layout.v1",
            "document_pages" => spec.document_pages.clone(),
            "job_pages" => spec.job_pages.clone(),
            "model" => connection.model.as_str(),
            "limit_reached" => is_limited,
            "notice" => is_limited.then_some(LIMIT_NOTICE),
            "limit_detail" => if is_limited { &*result.note } else { "" },
            "missing" => missing.collect::<Value>(),
            "page_count" => page_count,
            "requests" => requests,
            "tool_calls" => result.tool_calls,
            "seconds" => elapsed,
            "external_links_removed" => links_removed,
        },
        Layout::Indent(2),
    )?;
    let summary = spec.dir(JobDir::Artifacts).join(PIPELINE_SUMMARY_FILE_NAME);
    save_json(
        &summary,
        &object! {
            "job_root" => path_text(&spec.job_root),
            "source_pdf" => path_text(&spec.sources.pdf),
            "output_pdf" => path_text(&output),
            "pages_processed" => count,
            "render_elapsed" => elapsed,
            "total_elapsed" => elapsed,
            "phone_layout" => path_text(&report),
            "events_jsonl" => events_path,
            "invocation" => object! {
                "stage" => "render", "input_protocol" => "stage_spec", "stage_spec_schema_version" => "render.stage.v1",
            },
        },
        Layout::Indent(2),
    )?;
    // 成品登记过，后端重启时就算做成了；工作目录在这之后才删
    events.artifact_published("output_pdf", &output, "saving", "手机版 PDF 已发布", Object::new())?;
    remove_work_dir(&spec.job_root, log);
    let message = if is_limited { LIMIT_NOTICE } else { "手机版做好了" };
    events.stage_transition(Event { stage: "finished", message, ..Event::default() })?;
    // 不打 translations dir、source pdf：都是来源任务的，登记到这个任务名下会被当成一份新译文、一份对照原文
    log.say(&format_stdout_kv(STDOUT_LABEL_JOB_ROOT, path_text(&spec.job_root)));
    log.say(&format_stdout_kv(STDOUT_LABEL_OUTPUT_PDF, path_text(&output)));
    log.say(&format_stdout_kv(STDOUT_LABEL_SUMMARY, path_text(&summary)));
    Ok(())
}

/// 跑整个阶段，做成了返回真；没成时原因和归类已经打到标准错误，也抄进 `logs/phone-layout.stderr.log`。
pub fn run(spec: &Spec, http: Arc<dyn Http>, worker: &Worker) -> bool {
    let (log, done) = match Log::open(&spec.dir(JobDir::Logs), "phone-layout") {
        Ok(log) => (log.clone(), make(spec, http, &log)),
        Err(error) => (Log::new(), Err(error.into())),
    };
    if let Err(error) = &done {
        log.complain(&format!("{}: {}\n{}", error.kind, error.message, report_failure(error, worker)));
    }
    done.is_ok()
}

#[cfg(all(test, unix))]
mod tests {
    use super::*;
    use std::os::unix::fs::symlink;

    #[test]
    fn only_the_jobs_own_work_dir_is_removed() {
        let root = crate::tests::temp_dir("remove");
        let (job, elsewhere) = (root.join("job"), root.join("elsewhere"));
        let work_dir = job.join(WORK_DIR);
        std::fs::create_dir_all(work_dir.join("run")).unwrap();
        std::fs::create_dir(&elsewhere).unwrap();
        std::fs::write(elsewhere.join("keep.txt"), "别删").unwrap();
        symlink(&elsewhere, work_dir.join("run/out")).unwrap();
        remove_work_dir(&job, &Log::new());
        assert!(!work_dir.exists() && elsewhere.join("keep.txt").is_file());

        symlink(&elsewhere, &work_dir).unwrap();
        remove_work_dir(&job, &Log::new());
        assert!(work_dir.is_symlink() && elsewhere.join("keep.txt").is_file());
        std::fs::remove_dir_all(root).unwrap();
    }

    #[test]
    fn the_limits_users_were_told_about() {
        assert_eq!((MAX_PAGES, LIMITS.requests, LIMITS.tokens, LIMITS.seconds), (6, 40, 3_000_000, 20.0 * 60.0));
    }
}
