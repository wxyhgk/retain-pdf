//! 目录页认上下文，实验开关 `RETAINPDF_TOC_CONTEXT`，默认关：翻译开始前，让目录 agent 对着截图核对条目归属和每段字的角色。
//!
//! 挂在 `translation.toc = agent` 下面。`rules` 只把拿不准的信号记进译文目录的 `toc-context.v1.json`；`model` 每页目录都问，
//! 改过的写回归一化文档，文档里记一笔，续跑不再改第二遍。只改本任务自己的文档；出任何错只打日志，照常翻译。
use crate::chat::Chat;
use crate::screenshot;
use retainpdf_json::{object, to_string, Object, Style, Value};
use retainpdf_model_client::Client;
use retainpdf_normalize::passes::ocr_model::Loader;
use retainpdf_normalize::passes::pdf::Pdf;
use retainpdf_normalize::passes::toc_pages::{apply_toc_context, context_drafts};
use retainpdf_normalize::passes::toc_scan_lines::detect_scan_lines;
use retainpdf_normalize::source_pdf::{Sheet, SourcePdf, Text};
use retainpdf_py::hash::sha256_hex;
use retainpdf_py::{self as py, prefix, read_json, squeeze, truthy, Py};
use retainpdf_stage_base::io::{save_json_atomic, Layout};
use retainpdf_stage_base::log;
use retainpdf_toc_agent::context::{
    heading_keys, page_signals, resolve_page, PageDraft, PageOutcome, Status, PROMPT_VERSION, TRANSLATION_REJECT_REASONS,
};
use retainpdf_toc_agent::{title_key, Reply};
use retainpdf_translation_workflow::engine::Endpoint;
use std::collections::{BTreeMap, BTreeSet};
use std::path::Path;

#[cfg(test)]
mod tests;

const RESULT_FILE: &str = "toc-context.v1.json";
const LONG_SIDE: f64 = 1400.0;
/// 目录左边留多宽写行号。
const GUTTER: f64 = 16.0;
/// 淡红的行号、淡蓝的框。
const LINE_COLOR: [f64; 3] = [0.9175, 0.5875, 0.56];
const BOX_COLOR: [f64; 3] = [0.28, 0.56, 0.88];
const BOX_WIDTH: f64 = 0.6;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Mode {
    Rules,
    Model,
}

impl Mode {
    /// 没开、写了不认识的值都是 `None`。
    pub fn from_env() -> Option<Self> {
        match &*std::env::var("RETAINPDF_TOC_CONTEXT").unwrap_or_default().trim().to_lowercase() {
            "rules" => Some(Self::Rules),
            "model" => Some(Self::Model),
            _ => None,
        }
    }

    fn name(self) -> &'static str {
        match self {
            Self::Rules => "rules",
            Self::Model => "model",
        }
    }
}

pub struct Checking<'a> {
    pub mode: Mode,
    pub client: &'a Client,
    pub endpoint: &'a Endpoint,
    pub document: &'a Path,
    pub source_pdf: &'a Path,
    pub output_dir: &'a Path,
}

/// `ocr` 是扫描件在图上找文字行用的小模型。
pub fn check(how: &Checking, ocr: &Loader) {
    if !how.source_pdf.is_file() || !how.document.is_file() {
        return;
    }
    if let Err(error) = run(how, ocr) {
        log!("{}", prefix(&format!("toc context: failed, translating as before ({}: {error})", error.kind), 500));
    }
}

fn run(how: &Checking, ocr: &Loader) -> py::Result<()> {
    let mut document = read_json(how.document)?;
    if truthy(&document["derived"]["toc_context"]) {
        return Ok(());
    }
    let pdf = SourcePdf::open(how.source_pdf)?;
    let scan = |page: usize, region: &[f64; 4]| detect_scan_lines(&pdf, page, region, ocr);
    let (drafts, _) = context_drafts(&document, &pdf, Some(&scan))?;
    if drafts.is_empty() {
        return Ok(());
    }
    let drafts = drafts.iter().map(PageDraft::from_json).collect::<py::Result<Vec<_>>>()?;
    let records = resolve(how, &drafts, &pdf, &body_titles(&document, &drafts)?)?;
    if how.mode == Mode::Rules {
        return Ok(());
    }
    let job_root = how.output_dir.canonicalize()?.parent().map(Path::to_path_buf).unwrap_or_default();
    if !how.document.canonicalize()?.starts_with(job_root) {
        log!("toc context: document belongs to another job, not writing back");
        return Ok(());
    }
    let changed = apply_toc_context(&mut document, &records)?;
    if changed > 0 {
        let name = |path: &Path| path.file_name().unwrap_or_default().to_string_lossy().into_owned();
        let mut derived = py::dict(document.child("derived")?)?;
        derived.insert("toc_context", object! { "pages_changed" => changed, "result_file" => format!("{}/{RESULT_FILE}", name(how.output_dir)) });
        document.set("derived", derived)?;
        save_json_atomic(how.document, &document, Layout::Compact, true)?;
        log!("toc context: rewrote {changed} contents blocks in {}", name(how.document));
    }
    Ok(())
}

/// 目录页以外的标题。
fn body_titles(document: &Value, drafts: &[PageDraft]) -> py::Result<Vec<String>> {
    let toc_pages: BTreeSet<i64> = drafts.iter().map(|draft| draft.page_index).collect();
    let mut titles = Vec::new();
    for (_, page) in (0..).zip(document.children("pages")?.iter()).filter(|(index, _)| !toc_pages.contains(index)) {
        for block in page.children("blocks")?.iter() {
            if matches!(&*block.text("structure_role")?, "heading" | "document_title") {
                let content = &block["content"]["text"];
                let title = squeeze(&py::str_or_empty(if truthy(content) { content } else { &block["text"] }));
                titles.extend((!title.is_empty()).then_some(title));
            }
        }
    }
    Ok(titles)
}

/// 上一次目录翻译因为数字对不上退回的标题：多半是章号、页码混进了标题，或者条目拆错了。
fn rejected_titles(output_dir: &Path) -> BTreeSet<String> {
    let Ok(saved) = read_json(&output_dir.join("toc-agent.v1.json")) else { return BTreeSet::new() };
    let rejected = saved["rejected"].as_object().into_iter().flat_map(Object::iter);
    let is_about_numbers = |reason: &Value| reason.as_str().is_some_and(|reason| TRANSLATION_REJECT_REASONS.contains(&reason));
    rejected.filter(|(_, reason)| is_about_numbers(reason)).map(|(title, _)| title_key(title)).collect()
}

/// 每页的结果。输入一样就用上次的；有请求失败的不算，下次再试。
fn resolve(how: &Checking, drafts: &[PageDraft], pdf: &SourcePdf, titles: &[String]) -> py::Result<Vec<Value>> {
    let (headings, rejected) = (heading_keys(titles), rejected_titles(how.output_dir));
    let Endpoint { model, base_url, .. } = how.endpoint;
    let sorted = |keys: &BTreeSet<String>| keys.iter().map(|key| &**key).collect::<Value>();
    let input = object! {
        "prompt_version" => PROMPT_VERSION,
        "mode" => how.mode.name(),
        "with_image" => true,
        "model" => if how.mode == Mode::Model { object! { "model" => &**model, "base_url" => &**base_url } } else { object! {} },
        "drafts" => drafts.iter().map(PageDraft::to_json).collect::<Value>(),
        "headings" => sorted(&headings),
        "rejected" => sorted(&rejected),
    };
    let digest = sha256_hex(to_string(&input, &Style { sort_keys: true, ..Style::utf8(None) }).as_bytes());
    let path = how.output_dir.join(RESULT_FILE);
    if let Some(saved) = read_json(&path).ok().filter(|saved| saved["input_sha256"].as_str() == Some(&digest)) {
        let pages = saved.children("pages")?;
        if !pages.iter().any(|page| page["status"].as_str() == Some(Status::RequestFailed.name())) {
            log!("toc context: reuse {} pages", pages.len());
            return Ok(pages.into_owned());
        }
    }

    let chat = Chat::new(how.client, how.endpoint, "toc", |_| "toc-translate-context");
    let ask = |messages: &Value, purpose: &str| chat.ask(messages, purpose).map(|(content, usage)| Reply { content, usage });
    let mut outcomes = Vec::new();
    for draft in drafts {
        let signals = page_signals(draft, &headings, &rejected);
        if how.mode == Mode::Rules {
            outcomes.push(resolve_page(draft, signals, None, None));
            continue;
        }
        let image = take_screenshot(pdf, draft).map_err(|error| {
            log!("toc context: page {} screenshot failed ({}: {error})", draft.page_index + 1, error.kind);
        });
        let mut outcome = resolve_page(draft, signals, Some(&ask), image.ok());
        // 结果里写的失败原因用请求本来的类名
        if let Some(failure) = chat.last_failure().filter(|_| outcome.status == Status::RequestFailed) {
            outcome.error = prefix(&failure, 500).into();
        }
        outcomes.push(outcome);
    }
    let summary = summarize(&outcomes);
    let line = format!(
        "toc context: mode={} pages={} flagged={} statuses={} requests={}",
        how.mode.name(), outcomes.len(), py::repr(&summary["flagged"]), py::repr(&summary["statuses"]), py::repr(&summary["requests"]),
    );
    let pages: Vec<Value> = outcomes.iter().map(|outcome| outcome.to_json().into()).collect();
    let record = object! {
        "schema" => "toc_context_result_v1",
        "input_sha256" => digest,
        "mode" => how.mode.name(),
        "prompt_version" => PROMPT_VERSION,
        "summary" => summary,
        "pages" => pages.clone(),
    };
    save_json_atomic(&path, &record, Layout::Indent(2), true)?;
    log!("{line}");
    Ok(pages)
}

fn summarize(outcomes: &[PageOutcome]) -> Value {
    fn add(counts: &mut Object, key: &str, more: i64) {
        let count = counts.get(key).and_then(Value::as_i64).unwrap_or(0);
        counts.insert(key, count.saturating_add(more));
    }
    let (mut statuses, mut signals, mut usage) = (Object::new(), Object::new(), Object::new());
    for outcome in outcomes {
        add(&mut statuses, outcome.status.name(), 1);
        outcome.signals.iter().for_each(|signal| add(&mut signals, signal, 1));
        outcome.usage.iter().for_each(|(key, value)| add(&mut usage, key, value.as_i64().unwrap_or(0)));
    }
    object! {
        "pages" => outcomes.len(),
        "flagged" => outcomes.iter().filter(|outcome| !outcome.signals.is_empty()).count(),
        "asked" => outcomes.iter().filter(|outcome| outcome.requests > 0).count(),
        "statuses" => statuses,
        "signals" => signals,
        "requests" => outcomes.iter().map(|outcome| outcome.requests).sum::<usize>(),
        "usage" => usage,
    }
}

/// 目录区域的截图：每行左边写着草稿里的行号，扫描件再画出图上找到的框和片段号。画在副本上，原文不动。
fn take_screenshot(pdf: &SourcePdf, draft: &PageDraft) -> py::Result<Value> {
    let page = usize::try_from(draft.page_index).map_err(|_| py::Error::value("page not in document"))?;
    let [width, height] = pdf.page_size(page)?;
    let [x0, y0, x1, y1] = draft.region;
    let clip = [(x0 - GUTTER).max(0.0), (y0 - 3.0).max(0.0), (x1 + 3.0).min(width), (y1 + 3.0).min(height)];
    let marked = pdf.with_notes(&notes(draft, clip[0]).map(|sheet| (page, sheet)))?;
    screenshot::take(&marked, page, clip, LONG_SIDE)
}

/// 行号一层，框和片段号一层。`left` 是截图的左边。
fn notes(draft: &PageDraft, left: f64) -> [Sheet; 2] {
    let mut lines: BTreeMap<i64, [f64; 3]> = BTreeMap::new();
    for part in &draft.fragments {
        let [x0, y0, _, y1] = part.bbox;
        let line = lines.entry(part.line).or_insert([y0, y1, x0]);
        *line = [line[0].min(y0), line[1].max(y1), line[2].min(x0)];
    }
    let number = |(line, [top, bottom, start]): (i64, [f64; 3])| {
        let size = ((bottom - top) * 0.7).clamp(4.0, 7.0);
        // 双栏时右栏的行号写在右栏左边
        let x = if start - left < GUTTER * 2.0 { left + 1.0 } else { start - size * 1.8 };
        Text { x, baseline: bottom - (bottom - top - size) / 2.0 - 1.0, size, text: line.to_string() }
    };
    let numbers = Sheet { texts: lines.into_iter().map(number).collect(), ink: LINE_COLOR, ..Sheet::default() };
    let mut boxes = Sheet { ink: BOX_COLOR, ..Sheet::default() };
    for part in draft.fragments.iter().filter(|_| draft.box_source == "ocr_lines") {
        let ([x0, y0, x1, y1], half) = (part.bbox, BOX_WIDTH / 2.0);
        let (outer, inner) = ([x0 - half, y0 - half, x1 + half, y1 + half], [x0 + half, y0 + half, x1 - half, y1 - half]);
        let sides = [
            [outer[0], outer[1], outer[2], inner[1]],
            [outer[0], inner[3], outer[2], outer[3]],
            [outer[0], inner[1], inner[0], inner[3]],
            [inner[2], inner[1], outer[2], inner[3]],
        ];
        boxes.fills.extend(sides.map(|side| (side, BOX_COLOR)));
        boxes.texts.push(Text { x: x0, baseline: y0 - 0.8, size: ((y1 - y0) * 0.5).clamp(3.5, 6.0), text: part.id.clone() });
    }
    [numbers, boxes]
}
