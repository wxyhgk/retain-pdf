//! 渲染阶段：照后端写的 `render.spec.json`，从译文和原 PDF 做出译文 PDF、排版报告和渲染总结。

use std::cell::Cell;
use std::collections::{BTreeMap, BTreeSet};
use std::path::{Path, PathBuf};
use std::time::{Instant, SystemTime};

use retainpdf_json::{object, Object, Value};
use retainpdf_pdf::Document;
use retainpdf_py::{round, str_or_empty, strip, truthy, Error};
use retainpdf_stage_base::contracts::PIPELINE_SUMMARY_FILE_NAME;
use retainpdf_stage_base::events::{Event, Events};
use retainpdf_stage_base::io::{save_json_atomic, Layout};
use retainpdf_stage_base::paths::{is_study_translations_dir, JobDir};
use retainpdf_stage_base::spec::{existing_path, optional_path, required, StageSpec};
use retainpdf_stage_base::{time, toc_upgrade};

use crate::analysis::{analyze, PageKind};
use crate::base::{self, Base};
use crate::book::{Book, Made};
use crate::cleanup::Skip;
use crate::engine::{Engine, Failure};
use crate::fit_report::short_summary;
use crate::links::{self, Block};
use crate::measure;
use crate::page::Page;
use crate::{reader_layout, tables, toc_replace, translations};

const FIT_REPORT: &str = "fit_report.v1.json";
const FONT: &str = "Source Han Serif SC";
/// 和 `FONT` 是同一套字，写它不算换了字体。
const SAME_FONT: &str = "Noto Serif CJK SC";
const MODES: [&str; 3] = ["overlay", "typst", "typst_visual"];
/// `auto` 看几页。
const SAMPLES: usize = 3;
const STEPS: [(&str, &str); 4] = [
    ("document_analysis", "分析页面结构"),
    ("source_cleanup", "清理文字层"),
    ("payload_layout_color", "计算版式与配色"),
    ("background_specs", "生成背景规格"),
];

#[derive(Clone, Debug)]
pub struct Spec {
    pub job_id: String,
    pub job_root: PathBuf,
    source_pdf: PathBuf,
    translations_dir: PathBuf,
    manifest: Option<PathBuf>,
    document: PathBuf,
    first: usize,
    /// `None` 是到最后一页。
    last: Option<usize>,
    mode: String,
    output_name: String,
    cleanup: String,
    /// 旧请求里写了、不照做的设置：名字、写的值、改成了什么。
    ignored: Vec<(&'static str, String, &'static str)>,
}

#[derive(Debug)]
pub enum Stop {
    /// 任务失败。
    Failed(Error),
    /// 引擎没排成，译文 PDF 没有写。
    Engine(Failure),
}

impl<E: Into<Error>> From<E> for Stop {
    fn from(error: E) -> Self {
        Self::Failed(error.into())
    }
}

fn stop(error: impl std::fmt::Display) -> Stop {
    Stop::Failed(Error::runtime(error.to_string()))
}

impl Spec {
    pub fn load(path: &Path) -> retainpdf_py::Result<Self> {
        let StageSpec { job_id, job_root, inputs, params, .. } = StageSpec::load(path, "render")?;
        required(&inputs, "translations_dir")?;
        let translations_dir = existing_path(&inputs, "translations_dir", "translations dir")?;
        let source_pdf = existing_path(&inputs, "source_pdf", "source pdf")?;
        let text = |key: &str| strip(&str_or_empty(&params[key])).to_owned();
        let owner = translations_dir.parent().unwrap_or(&job_root);
        // 重翻时补拆过目录的，译文按补拆后的块号来，用本任务的那份
        let document = match optional_path(&inputs, "source_json") {
            Some(given) => toc_upgrade::upgraded_document_for(owner, &given).unwrap_or(given),
            None => toc_upgrade::own_document_path(owner),
        };
        let given = text("translated_pdf_name");
        let stem = source_pdf.file_stem().unwrap_or_default().to_string_lossy();
        let cleanup = text("source_cleanup_strategy");
        Ok(Self {
            job_id,
            job_root,
            first: params["start_page"].as_i64().and_then(|page| usize::try_from(page).ok()).unwrap_or(0),
            last: params["end_page"].as_i64().and_then(|page| usize::try_from(page).ok()),
            mode: text("render_mode"),
            output_name: if given.is_empty() { format!("{stem}-translated.pdf") } else { given },
            // 几种写法都是“只删译文要盖住的字”
            cleanup: if cleanup.is_empty() { "pikepdf_text_strip".into() } else { cleanup },
            ignored: ignored(&text, params["pdf_compress_dpi"].as_i64().unwrap_or(0)),
            manifest: optional_path(&inputs, "translation_manifest"),
            source_pdf,
            translations_dir,
            document,
        })
    }

    /// 译文是换过英文词的学习版。
    pub fn is_study(&self) -> bool {
        is_study_translations_dir(&self.translations_dir)
    }

    pub fn translations_dir(&self) -> &Path {
        &self.translations_dir
    }

    pub fn dir(&self, dir: JobDir) -> PathBuf {
        self.job_root.join(dir.name())
    }
}

/// 只有 Typst 路线（2026-12-28 去掉）才照做的设置。旧任务、旧请求里还有，不为它们失败。
fn ignored(text: &dyn Fn(&str) -> String, compress_dpi: i64) -> Vec<(&'static str, String, &'static str)> {
    let (engine, mode, font) = (text("engine"), text("render_mode"), text("typst_font_family"));
    let is = |value: &str, known: &[&str]| value.is_empty() || known.iter().any(|name| name.eq_ignore_ascii_case(value));
    let mut ignored = Vec::new();
    if !is(&engine, &["rpr_fit"]) {
        ignored.push(("engine", engine, "rpr_fit"));
    }
    if !is(&mode, &["auto"]) && !MODES.contains(&&*mode) {
        ignored.push(("render_mode", mode, "auto"));
    }
    if !is(&font, &[FONT, SAME_FONT]) {
        ignored.push(("typst_font_family", font, FONT));
    }
    if compress_dpi > 0 {
        ignored.push(("pdf_compress_dpi", compress_dpi.to_string(), "0"));
    }
    ignored
}

/// 可编辑的叠在原页上；扫描件、满页是图的只输出译文页，底下垫图。
fn effective_mode(spec: &Spec, source: &Document, log: &dyn Fn(&str), cache: &crate::incremental::Cache) -> Result<&'static str, Stop> {
    if let Some(mode) = MODES.into_iter().find(|mode| *mode == spec.mode) {
        return Ok(mode);
    }
    let ids = source.page_ids().map_err(stop)?;
    let end = spec.last.map_or(ids.len(), |last| ids.len().min(last + 1));
    let pages: Vec<_> = ids[spec.first.min(end)..end]
        .iter()
        .take(SAMPLES)
        .enumerate()
        .map(|(i, id)| {
            cache.get(&(spec.first + i)).map_or_else(
                || {
                    let p = analyze(source, *id);
                    (p.kind, p.visible_text)
                },
                |p| (p.kind, p.visible),
            )
        })
        .collect();
    let half = pages.len().div_ceil(2).max(1);
    let count = |is: &dyn Fn(&(PageKind, bool)) -> bool| pages.iter().filter(|page| is(page)).count();
    let (mode, why) = if count(&|page| page.0 == PageKind::PseudoEditableScan) >= half {
        ("typst_visual", "pseudo-editable scan or tiled image background PDF")
    } else if count(&|page| page.0 == PageKind::EditableText && page.1) < half {
        ("typst_visual", "non-editable PDF")
    } else {
        ("overlay", "editable PDF default route")
    };
    log(&format!("auto render mode selected: {mode} ({why})"));
    Ok(mode)
}

/// 排第一页之前的四步。
struct Preparing<'a> {
    events: &'a Events,
    done: Cell<usize>,
}

impl Preparing<'_> {
    fn next(&self) -> Result<(), Stop> {
        let (done, total) = (self.done.get(), STEPS.len());
        self.done.set(done + 1);
        let payload = |key: &str| -> Object { [("render_prepare_step", key)].into_iter().collect() };
        let Some((key, label)) = STEPS.get(done) else {
            return Ok(self.events.render_prepare_progress(total as i64, total as i64, "渲染准备完成", payload("done"))?);
        };
        let mut payload = payload(key);
        payload.insert("render_prepare_step_label", *label);
        let message = format!("渲染准备：正在{label}（{}/{total}）", done + 1);
        Ok(self.events.render_prepare_progress(done as i64, total as i64, &message, payload)?)
    }
}

/// 出错只记一笔、照常交出 PDF 的步骤。
fn optional(name: &str, result: Result<Object, String>, log: &dyn Fn(&str)) -> Object {
    result.unwrap_or_else(|error| {
        log(&format!("{name} skipped: {error}"));
        [("error", error)].into_iter().collect()
    })
}

fn summary_of(count: usize, of: impl Fn(usize) -> Value) -> Value {
    let head = (0..count.min(20)).map(&of).collect::<Value>();
    let tail = if count > 20 { (count - 20..count).map(&of).collect() } else { Value::Array(Vec::new()) };
    object! { "count" => count as i64, "head" => head, "tail" => tail }
}

fn base_diagnostics(base: &Base, cleanup: &str) -> Object {
    // 字擦不掉、擦不干净的页，得靠底色盖
    let covered: BTreeSet<usize> = base.kinds.iter().filter(|(_, kind)| !kind.strips_text()).map(|(page, _)| *page)
        .chain(base.skipped.iter().filter(|(_, why)| **why != Some(Skip::NoTextOverlap)).map(|(page, _)| *page))
        .collect();
    let (covered, uncovered): (Vec<_>, Vec<_>) = (covered.into_iter().collect(), base.uncovered.iter().collect());
    let mut kinds: BTreeMap<&str, i64> = BTreeMap::new();
    base.kinds.values().for_each(|kind| *kinds.entry(kind.name()).or_default() += 1);
    let stripped = base.stripped.len() as i64;
    let rows: [(&str, Value); 7] = [
        ("source_cleanup_strategy", cleanup.into()),
        ("source_text_precleaned_pages", stripped.into()),
        ("bbox_text_stripped_pages", stripped.into()),
        ("bbox_text_strip_skipped_pages", (base.skipped.len() as i64).into()),
        ("typst_cover_fallback_pages", summary_of(covered.len(), |at| (covered[at] as i64).into())),
        ("typst_cover_fallback_items", summary_of(uncovered.len(), |at| uncovered[at].as_str().into())),
        ("render_page_route_counts", kinds.into_iter().collect::<Object>().into()),
    ];
    rows.into_iter().collect()
}

fn link_blocks(pages: &[Page]) -> retainpdf_py::Result<Vec<Block>> {
    let mut blocks = Vec::new();
    for page in pages {
        for item in &page.items {
            let Some(bbox) = measure::Item::of(item)?.bbox else { continue };
            blocks.push(Block {
                page: page.index,
                id: measure::id(item)?,
                bbox,
                group: str_or_empty(&item["continuation_group"]).into(),
                translated: item.get("should_translate").is_none_or(truthy) && truthy(&item["translated_text"]),
            });
        }
    }
    Ok(blocks)
}

fn relocate(made: &mut Made, source: &Document, pages: &[Page]) -> Result<Object, String> {
    let blocks = link_blocks(pages).map_err(|error| error.to_string())?;
    let found = links::relocate(&mut made.document, source, &blocks, &made.positions).map_err(|error| error.to_string())?;
    let unresolved = found.unresolved.iter().map(|link| object! {
        "page" => link.page as i64 + 1, "item_id" => &*link.id, "anchor" => &*link.anchor, "destination" => &*link.destination,
    });
    let rows: [(&str, Value); 3] =
        [("moved", (found.moved as i64).into()), ("unchanged", (found.unchanged as i64).into()), ("unresolved", unresolved.collect())];
    Ok(rows.into_iter().collect())
}

fn place_tables(made: &mut Made, spec: &Spec, engine: &Engine, work_dir: &Path) -> Result<Option<tables::Outcome>, String> {
    let Ok(text) = std::fs::read_to_string(spec.translations_dir.join("tables.v1.json")) else { return Ok(None) };
    let known = retainpdf_json::parse(&text).map_err(|error| error.to_string())?;
    let translated = tables::translated(&known);
    if translated.is_empty() {
        return Ok(None);
    }
    let size = made.diagnostics.get("rpr_fit_body_font").and_then(|font| font["shared"].as_f64());
    tables::apply(&mut made.document, &translated, &made.positions, size, engine, work_dir).map(Some).map_err(|failure| failure.message)
}

/// 做出来的东西，写总结用。
struct Rendered {
    output: PathBuf,
    mode: &'static str,
    pages: usize,
    diagnostics: Object,
    fit_report: Value,
}

fn render(spec: &Spec, events: &Events, log: &dyn Fn(&str), after_fit: impl FnOnce()) -> Result<Rendered, Stop> {
    let started = Instant::now();
    let mut pages = translations::load(&spec.translations_dir, spec.manifest.as_deref())?;
    pages.retain(|page, _| *page >= spec.first && spec.last.is_none_or(|last| *page <= last));
    let text = std::fs::read_to_string(&spec.document)
        .map_err(|error| Stop::Engine(Failure::new("document_missing", format!("需要 document.v1.json：{}（{error}）", spec.document.display()))))?;
    let ocr = retainpdf_json::parse(&text)?;

    let (source, cache) = crate::incremental::open(&spec.job_root, &spec.source_pdf, &ocr, pages.keys().copied()).map_err(stop)?;
    let mode = effective_mode(spec, &source, log, &cache)?;
    let total = pages.len();
    events.reset_render_page_progress();
    let payload = [("effective_render_mode", Value::from(mode)), ("render_total", (total as i64).into())].into_iter().collect();
    events.stage_transition(Event { stage: "rendering", message: "开始渲染翻译 PDF", payload, ..Event::default() })?;

    let engine = Engine::find().map_err(Stop::Engine)?;
    let preparing = Preparing { events, done: Cell::new(0) };
    preparing.next()?;
    // 目录页只换标题；定不了就整条照正文重排
    let mut held = pages.clone();
    let toc = match toc_replace::plan(&mut held, &source, &ocr, engine.body_font().as_deref()) {
        Ok(plan) => {
            pages = held;
            Ok(plan)
        }
        Err(error) => Err(format!("plan: {error}")),
    };
    pages.values_mut().for_each(|items| toc_replace::hold_page_labels(items));
    let pages = pages.into_iter().map(|(index, items)| Page::new(index, items)).collect::<Result<Vec<_>, _>>()?;
    preparing.next()?;
    let base = base::build_warm(&source, &pages, &ocr, mode != "overlay", &cache)?;
    let output = spec.dir(JobDir::Rendered).join(&spec.output_name);
    let work_dir = spec.dir(JobDir::Rendered).join(JobDir::Typst.name()).join("rpr-fit-engine");
    preparing.next()?;
    preparing.next()?;
    preparing.next()?;

    let now = || time::to_micros(time::micros(SystemTime::now()));
    let book = Book { source: &source, base: &base.document, pages: &pages, ocr: &ocr, font: FONT, mode, work_dir: &work_dir, events };
    let mut made = book.render_warm(&engine, &now(), &cache).map_err(Stop::Engine)?;

    let (toc, entries) = match toc.and_then(|plan| plan.apply(&mut made.document, &made.positions)) {
        Ok(done) => done,
        Err(error) => (optional("toc replace", Err(error), log), Vec::new()),
    };
    let (table_summary, tables) = match place_tables(&mut made, spec, &engine, &work_dir) {
        Ok(Some(done)) => (done.summary.clone(), Some(done)),
        Ok(None) => ([("skipped", "no_translated_tables")].into_iter().collect(), None),
        Err(error) => (optional("table overlay", Err(error), log), None),
    };
    let moved = relocate(&mut made, &source, &pages);
    let moved = optional("link relocation", moved, log);

    // 先写临时文件再换名：重新排版时阅读页还开着上一份
    let bytes = made.document.to_bytes();
    // 输出换代后，读者不能把上一版清单配到新 PDF 上。
    reader_layout::publish_pdf(&output, &bytes)?;
    drop(bytes);
    let mut extra = Object::new();
    extra.insert("reader_pending", true);
    events.artifact_published("output_pdf", &output, "saving", "render-only 输出 PDF 已发布", extra)?;
    log(&format!("output pdf: {}", output.display()));
    if !cache.is_empty() {
        log(&format!("incremental: pdf_written_ms={}", started.elapsed().as_millis()));
    }
    let input = reader_layout::Input {
        layout: &made.run.layout,
        engine_version: made.diagnostics.get("rpr_engine_version").and_then(Value::as_str).unwrap_or_default(),
        engine_commit: made.diagnostics.get("rpr_engine_commit").and_then(Value::as_str).unwrap_or_default(),
        original: &source,
        base: base.is_changed.then_some(&base.document),
        restored: &made.restored,
        tables: tables.as_ref(),
        toc: &entries,
    };
    // PDF 已独立可用。阅读器在后台打包，主线程写 fit 报告并刷新质检。
    // 进程退出前收回线程，避免任务取消或下次重排后仍有旧写入。
    let (kept, fit_report) = std::thread::scope(|scope| -> Result<_, Stop> {
        let save = || reader_layout::save(&output, &input, &engine);
        let reader = std::thread::Builder::new().name("reader-layout".into()).stack_size(32 << 20).spawn_scoped(scope, save);
        let payload = [("render_stage", "rpr_fit_engine_saved"), ("render_engine", "rpr_fit")].into_iter().collect();
        let report = events
            .render_compile_progress(3, 3, "rpr 引擎测量排版渲染完成", payload)
            .map_err(Stop::from)
            .and_then(|_| save_fit_report(spec, &made, events, log));
        if report.is_ok() {
            after_fit();
        }
        let kept = match reader {
            Ok(task) => task.join().unwrap_or_else(|_| Err("reader thread failed".into())),
            Err(_) => save(),
        };
        if kept.is_err() {
            reader_layout::clear(&output);
        } else {
            log(&format!("incremental: reader_ready_ms={}", started.elapsed().as_millis()));
        }
        Ok((optional("reader layout", kept, log), report?))
    })?;

    let mut diagnostics = made.diagnostics;
    let rows: [(&str, Value); 8] = [
        ("final_image_compressed", false.into()),
        ("render_engine_requested", "rpr_fit".into()),
        ("render_engine_elapsed_seconds", round(started.elapsed().as_secs_f64(), 3).into()),
        ("toc_replace", toc.into()),
        ("table_overlay", table_summary.into()),
        ("link_relocation", moved.into()),
        ("rpr_fit_reader_layout", kept.into()),
        ("render_worker", "rust".into()),
    ];
    for (key, value) in rows.into_iter().collect::<Object>().into_iter().chain(base_diagnostics(&base, &spec.cleanup)) {
        diagnostics.insert(key, value);
    }
    let payload = [("effective_render_mode", mode)].into_iter().collect();
    let (current, all) = (Some(total as i64), Some(total as i64));
    events.stage_progress(Event { stage: "rendering", message: "渲染页面完成", progress_current: current, progress_total: all, payload, ..Event::default() })?;
    Ok(Rendered { output, mode, pages: total, diagnostics, fit_report })
}

/// 报告写不出来不连累译文。
fn save_fit_report(spec: &Spec, made: &Made, events: &Events, log: &dyn Fn(&str)) -> Result<Value, Stop> {
    let path = spec.dir(JobDir::Artifacts).join(FIT_REPORT);
    if let Err(error) = save_json_atomic(&path, &made.report, Layout::Indent(2), false) {
        log(&format!("fit report: write failed {error}"));
        return Ok(object! {});
    }
    let payload = [("status", "ok")].into_iter().collect();
    events.artifact_published("fit_report_json", &path, "saving", "排版 fit 报告已发布", payload)?;
    Ok(object! {
        "path" => path.display().to_string(),
        "status" => "ok",
        "elapsed_seconds" => round(made.run.seconds, 3),
        "summary" => short_summary(&made.report),
    })
}

fn engine_summary(diagnostics: &Object) -> Value {
    let mut summary: Object = [("requested", "rpr_fit"), ("effective", "rpr_fit")].into_iter().collect();
    let names = [
        ("version", "rpr_engine_version"),
        ("commit", "rpr_engine_commit"),
        ("node_version", "rpr_node_version"),
        ("elapsed_seconds", "render_engine_elapsed_seconds"),
        ("engine_elapsed_seconds", "rpr_engine_elapsed_seconds"),
        ("timings", "rpr_engine_timings"),
        ("invariants", "rpr_fit_invariants"),
        ("body_font", "rpr_fit_body_font"),
    ];
    for (name, key) in names {
        summary.insert(name, diagnostics.get(key).cloned().unwrap_or_default());
    }
    summary.into()
}

/// 跑完整个阶段。`log` 收到的 `label: value` 后端都要读，不能改写法。
pub fn run(spec: &Spec, events: &Events, log: &dyn Fn(&str)) -> Result<(), Stop> {
    run_with_report(spec, events, log, || {})
}

/// 在版面报告写好后运行附加质检，阅读器资源与它同时生成。
pub fn run_with_report(spec: &Spec, events: &Events, log: &dyn Fn(&str), after_fit: impl FnOnce()) -> Result<(), Stop> {
    let started = Instant::now();
    let events_path = events.writer().map(|writer| writer.path()).unwrap_or_default();
    events.stage_transition(Event { stage: "startup", message: "render-only worker 已启动", ..Event::default() })?;
    log(&format!("events jsonl: {}", events_path.display()));
    for (name, given, used) in &spec.ignored {
        log(&format!("render option ignored: {name}={given}, using {used}"));
    }
    let message = "开始准备纯渲染阶段";
    events.stage_transition(Event { stage: "render_prepare", substage: "render_prepare", message, ..Event::default() })?;

    let done = render(spec, events, log, after_fit)?;
    let seconds = started.elapsed().as_secs_f64();
    let path = |path: &Path| path.display().to_string();
    let summary_path = spec.dir(JobDir::Artifacts).join(PIPELINE_SUMMARY_FILE_NAME);
    let summary = object! {
        "job_root" => path(&spec.job_root),
        "source_pdf" => path(&spec.source_pdf),
        "translations_dir" => path(&spec.translations_dir),
        "translation_manifest" => spec.manifest.as_deref().map(path).unwrap_or_default(),
        "output_pdf" => path(&done.output),
        "pages_processed" => done.pages as i64,
        "render_elapsed" => seconds,
        "total_elapsed" => seconds,
        "render_mode" => &*spec.mode,
        "effective_render_mode" => done.mode,
        "pdf_compress_dpi" => 0_i64,
        "ignored_options" => spec.ignored.iter().map(|(name, given, used)| object! { "name" => *name, "given" => &**given, "used" => *used }).collect::<Value>(),
        "render_engine" => engine_summary(&done.diagnostics),
        "render_diagnostics" => done.diagnostics,
        "fit_report" => done.fit_report,
        "events_jsonl" => path(&events_path),
        "invocation" => object! { "stage" => "render", "input_protocol" => "stage_spec", "stage_spec_schema_version" => "render.stage.v1" },
    };
    save_json_atomic(&summary_path, &summary, Layout::Indent(2), false)?;
    events.artifact_published("pipeline_events_jsonl", &events_path, "saving", "统一事件流已写出", Object::new())?;
    events.stage_transition(Event { stage: "finished", message: "render-only 阶段完成", ..Event::default() })?;
    for (label, value) in [
        ("job root", path(&spec.job_root)),
        ("source pdf", path(&spec.source_pdf)),
        ("translations dir", path(&spec.translations_dir)),
        ("summary", path(&summary_path)),
        ("pages processed", done.pages.to_string()),
        ("total time", format!("{seconds:.2}s")),
        ("effective render mode", done.mode.into()),
    ] {
        log(&format!("{label}: {value}"));
    }
    Ok(())
}
