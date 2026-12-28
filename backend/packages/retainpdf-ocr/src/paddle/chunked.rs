//! 原文切成小份，各自交成一个任务：Paddle 整份做完才给结果，同一个 Token 的几个任务却是真并行的（2026-11-01 实测）。
//! 做完一片公布一片，没做完的片先放同样大小的空页。
//!
//! 每片的结果存在 `ocr/paddle_raw_chunks/`，按原文的 sha256 和每片几页认，重跑不再花钱。
use super::{api, finish};
use crate::digital::Digital;
use crate::encode::file_sha256;
use crate::glm::fail_stream;
use crate::pages::{open, source_pdf, subset, Pace};
use crate::{env_float, env_int, normalize, runtime, Done, Job, Result};
use retainpdf_json::{array, object, Object, Value};
use retainpdf_normalize::passes::pdf::Pdf;
use retainpdf_normalize::source_pdf::SourcePdf;
use retainpdf_py::{dict, float_repr, int_or, is_int, read_json, str, str_or_empty, truthy, Py};
use retainpdf_stage_base::events::Event;
use retainpdf_stage_base::io::{atomic_write_bytes, save_json, Layout};
use retainpdf_stage_base::ocr_stream::OcrStreamWriter;
use std::collections::VecDeque;
use std::ops::Range;
use std::path::{Path, PathBuf};
use std::time::Duration;

const MAX_SUBMITS: usize = 3;
/// 各片的块号都从 0 编，加上「起始页 × 这个数」才不会撞；一页远到不了 1000 块。
const IDS_PER_PAGE: i64 = 1000;

struct Chunk {
    pages: Range<usize>,
    pdf: PathBuf,
    result: PathBuf,
    /// 交上去的（任务号，什么时候交的）。
    jobs: Vec<(String, f64)>,
    submits: usize,
    hedged: bool,
    progressed: bool,
    payload: Option<Value>,
}

impl Chunk {
    /// 日志里的页码范围，从 1 数。
    fn name(&self) -> String {
        format!("{}-{}", self.pages.start + 1, self.pages.end)
    }

    fn submit(&mut self, job: &Job, model: &str) -> Result<()> {
        let pdf = std::fs::read(&self.pdf).map_err(|error| retainpdf_py::Error::os(&error, &self.pdf))?;
        let name = self.pdf.file_name().unwrap_or_default().to_string_lossy();
        let id = api::submit(job, model, &name, &pdf)?;
        self.submits += 1;
        job.log.say(&format!("paddle-chunks: chunk {} submitted job={id} (submit #{})", self.name(), self.submits));
        self.jobs.push((id, job.clock.now()));
        Ok(())
    }
}

fn is_complete(payload: &Value, pages: usize) -> bool {
    payload["layoutParsingResults"].as_array().map_or(0, <[_]>::len) == pages && payload.as_object().is_some()
}

/// 各片拼成和整份一个任务一样的形状。
pub fn merge(payloads: &[Value]) -> Result<Value> {
    let (mut layout, mut pages, mut metas) = (Vec::new(), Vec::new(), Vec::new());
    let mut is_complete = true;
    for payload in payloads {
        let offset = layout.len() as i64 * IDS_PER_PAGE;
        for page in payload.child("layoutParsingResults")?.as_array().unwrap_or_default() {
            let mut page = page.clone();
            let blocks = page.as_object_mut().and_then(|page| page.get_mut("prunedResult")?.as_object_mut());
            let blocks = blocks.and_then(|pruned| pruned.get_mut("parsing_res_list")?.as_array_mut());
            for block in blocks.into_iter().flatten().filter_map(Value::as_object_mut) {
                for key in ["global_block_id", "global_group_id"] {
                    let id = block.get(key).filter(|id| is_int(id)).map(|id| id.as_i64().unwrap_or(0));
                    if let Some(id) = id {
                        block.insert(key, id + offset);
                    }
                }
            }
            layout.push(page);
        }
        pages.extend_from_slice(payload["dataInfo"]["pages"].as_array().unwrap_or_default());
        let meta = dict(&payload["_meta"])?;
        is_complete &= meta.get("dataInfoComplete").is_none_or(truthy);
        metas.push(Value::from(meta));
    }
    let mut info = payloads.first().map_or_else(|| Ok(Object::new()), |first| dict(&first["dataInfo"]))?;
    info.remove("pages");
    info.insert("numPages", pages.len());
    let is_complete = is_complete && pages.len() == layout.len();
    info.insert("pages", pages);
    Ok(object! {
        "layoutParsingResults" => layout,
        "dataInfo" => info,
        "_meta" => object! { "source" => "paddle_jsonl", "dataInfoComplete" => is_complete, "chunks" => metas },
    })
}

/// 没做完的片：同样页数的空页，尺寸就是原文 PDF 的点。
pub fn placeholder(sizes: &[[f64; 2]]) -> Value {
    let size = |[width, height]: &[f64; 2]| object! { "width" => *width, "height" => *height };
    let page = |[width, height]: &[f64; 2]| {
        object! {
            "prunedResult" => object! { "width" => *width, "height" => *height, "parsing_res_list" => array![] },
            "markdown" => object! { "text" => "", "images" => object! {} },
        }
    };
    let pages: Vec<_> = sizes.iter().map(size).collect();
    object! {
        "layoutParsingResults" => sizes.iter().map(page).collect::<Vec<_>>(),
        "dataInfo" => object! { "type" => "pdf", "numPages" => sizes.len(), "pages" => pages },
        "_meta" => object! { "source" => "placeholder", "dataInfoComplete" => true },
    }
}

fn progress(job: &Job, done: usize, total: usize) -> Result<()> {
    let message = &format!("Paddle 识别中：{done}/{total} 页");
    Ok(job.events.stage_progress(Event {
        stage: "ocr_processing",
        substage: "paddle_chunks",
        message,
        stage_detail: message,
        provider: "paddle",
        progress_current: Some(done as i64),
        progress_total: Some(total as i64),
        payload: [("progress_unit", "page")].into_iter().collect(),
        ..Event::default()
    })?)
}

/// 识别回来的页和本机读的页，按页的先后拼成一片。
fn with_digital(digital: &Digital, pages: Range<usize>, recognized: Option<&Value>) -> Value {
    let list = |value: &Value| value.as_array().unwrap_or_default().to_vec().into_iter();
    let part = |keys: &[&str]| recognized.map_or(Value::Null, |payload| keys.iter().fold(payload, |value, key| &value[*key]).clone());
    let (mut layouts, mut infos) = (list(&part(&["layoutParsingResults"])), list(&part(&["dataInfo", "pages"])));
    let (mut layout, mut metas) = (Vec::new(), Vec::new());
    for page in pages {
        match digital.paddle_page(page) {
            Some((page, meta)) => {
                layout.push(page);
                metas.push(meta);
            }
            None => {
                layout.extend(layouts.next());
                metas.extend(infos.next());
            }
        }
    }
    let is_complete = metas.len() == layout.len() && recognized.is_none_or(|payload| payload["_meta"].get("dataInfoComplete").is_none_or(truthy));
    let mut info = part(&["dataInfo"]).as_object().cloned().unwrap_or_default();
    info.insert("type", "pdf");
    info.insert("numPages", layout.len());
    info.insert("pages", metas);
    object! {
        "layoutParsingResults" => layout,
        "dataInfo" => info,
        "_meta" => object! { "source" => "paddle_jsonl", "dataInfoComplete" => is_complete },
    }
}

/// 切片，认出已经有结果的；一页都不用识别的片直接做完。
fn prepare(source: &Path, pdf: &SourcePdf, digital: &Digital, raw_dir: &Path, size: usize) -> Result<Vec<Chunk>> {
    let manifest_path = raw_dir.join("chunks.json");
    let manifest = object! { "source_sha256" => file_sha256(source)?, "chunk_pages" => size };
    let old = read_json(&manifest_path).unwrap_or_default();
    let is_same = ["source_sha256", "chunk_pages"].iter().all(|key| old[*key] == manifest[*key]);
    save_json(&manifest_path, &manifest, Layout::Indent(2))?;
    let mut chunks = Vec::new();
    for (index, pages) in digital.pack(pdf.page_count(), size).into_iter().enumerate() {
        let path = raw_dir.join(format!("chunk-{index:03}.pdf"));
        let hard: Vec<usize> = pages.clone().filter(|page| !digital.has(*page)).collect();
        let result = raw_dir.join(format!("chunk-{index:03}-{}-{}.json", pages.start + 1, pages.end));
        let payload = Some(&result).filter(|_| is_same).and_then(|path| read_json(path).ok());
        let mut payload = payload.filter(|payload| is_complete(payload, pages.len()));
        if hard.is_empty() {
            payload = Some(with_digital(digital, pages.clone(), None));
        } else {
            atomic_write_bytes(&path, &subset(pdf.document(), &hard)?, false)?;
        }
        chunks.push(Chunk { pages, pdf: path, result, jobs: vec![], submits: 0, hedged: false, progressed: false, payload });
    }
    Ok(chunks)
}

/// 交、查、下载，直到每片都有结果。每多做完一片就调一次 `publish`。
fn fetch(
    job: &Job, model: &str, digital: &Digital, chunks: &mut [Chunk], mut publish: impl FnMut(&[Chunk]) -> Result<()>,
) -> Result<()> {
    let workers = env_float("RETAIN_PADDLE_CHUNK_WORKERS", 4.0).max(1.0) as usize;
    let hedge = env_float("RETAIN_PADDLE_HEDGE_SECONDS", 15.0);
    let hedge_text = float_repr(hedge);
    let total = chunks.last().map_or(0, |chunk| chunk.pages.end);
    let cached = chunks.iter().filter(|chunk| chunk.payload.is_some());
    let mut done = cached.clone().map(|chunk| chunk.pages.len()).sum();
    let (count, cached) = (chunks.len(), cached.count());
    job.log.say(&format!(
        "paddle-chunks: pages={total} chunks={count} cached={cached} workers={workers} hedge_after={hedge_text}s"
    ));
    progress(job, done, total)?;
    let mut pace = Pace::default();
    if cached > 0 && pace.is_due(done, total) {
        publish(chunks)?;
    }
    let is_open = |chunk: &Chunk| chunk.payload.is_none();
    let mut waiting: VecDeque<usize> = (0..count).filter(|at| is_open(&chunks[*at])).collect();
    while chunks.iter().any(is_open) {
        let mut active: Vec<_> = (0..count).filter(|at| is_open(&chunks[*at]) && !chunks[*at].jobs.is_empty()).collect();
        while active.len() < workers {
            let Some(at) = waiting.pop_front() else { break };
            chunks[at].submit(job, model)?;
            active.push(at);
        }
        for at in active {
            for (id, _) in chunks[at].jobs.clone() {
                if !is_open(&chunks[at]) {
                    break;
                }
                let chunk = &mut chunks[at];
                let data = api::query(job, &id)?;
                let extracted = int_or(dict(&data["extractProgress"])?.get("extractedPages").unwrap_or(&Value::Null), 0)?;
                chunk.progressed |= extracted.as_i64().unwrap_or(1) > 0;
                match &*data.trimmed("state")? {
                    "done" => {
                        let url = data.child("resultUrl")?.trimmed("jsonUrl")?;
                        let payload = if url.is_empty() { Value::Null } else { api::download(job, &url)? };
                        let (name, pages) = (chunk.name(), chunk.pages.len());
                        let sent = chunk.pages.clone().filter(|page| !digital.has(*page)).count();
                        if !is_complete(&payload, sent) {
                            return Err(runtime(format!("Paddle 第 {name} 页的结果页数不对（应为 {sent} 页）")));
                        }
                        let payload = if sent < pages { with_digital(digital, chunk.pages.clone(), Some(&payload)) } else { payload };
                        save_json(&chunk.result, &payload, Layout::Compact)?;
                        chunk.payload = Some(payload);
                        chunk.jobs.clear();
                        done += pages;
                        job.log.say(&format!("paddle-chunks: chunk {name} done job={id}"));
                        progress(job, done, total)?;
                        if pace.is_due(done, total) {
                            publish(chunks)?;
                        }
                    }
                    "failed" => {
                        chunk.jobs.retain(|(other, _)| *other != id);
                        let name = chunk.name();
                        let message = data.field("errorMsg")?;
                        let shown = if data.find("errorMsg")?.is_some() { str(message) } else { "".into() };
                        job.log.say(&format!("paddle-chunks: chunk {name} job={id} failed: {shown}"));
                        if chunk.jobs.is_empty() {
                            if chunk.submits >= MAX_SUBMITS {
                                let text = format!("Paddle 第 {name} 页交了 {} 次都失败：{shown}", chunk.submits);
                                return Err(api::task_failed(text, &str_or_empty(message), &data["errorCode"]));
                            }
                            waiting.push_front(at);
                        }
                    }
                    _ => {}
                }
            }
        }
        // 防排队卡住：都交完了，某片交上去很久还一页没识别，就把同一份再交一次，谁先做完用谁
        if waiting.is_empty() {
            for chunk in chunks.iter_mut().filter(|chunk| is_open(chunk) && !chunk.hedged && !chunk.progressed) {
                let Some((_, since)) = chunk.jobs.first() else { continue };
                if job.clock.now() - since >= hedge && chunk.submits < MAX_SUBMITS {
                    chunk.hedged = true;
                    let name = chunk.name();
                    job.log.say(&format!("paddle-chunks: chunk {name} still queued after {hedge_text}s; submitting again"));
                    chunk.submit(job, model)?;
                }
            }
        }
        if chunks.iter().any(is_open) {
            job.clock.sleep(Duration::from_secs(1));
        }
    }
    Ok(())
}

pub fn run(job: &Job, model: &str) -> Result<Done> {
    let source_pdf = source_pdf(job)?;
    let pdf = open(&source_pdf)?;
    let result = job.dirs.ocr.join("result.json");
    let sizes = (0..pdf.page_count()).map(|page| pdf.page_size(page)).collect::<retainpdf_py::Result<Vec<_>>>()?;
    let digital = Digital::of(job, pdf.document());
    let mut stream = OcrStreamWriter::new(&job.dirs.ocr, "paddle", sizes.len())?;
    // 0 是不切，整份一个任务
    let size = match usize::try_from(env_int("RETAIN_PADDLE_CHUNK_PAGES", 10)).unwrap_or(0) {
        0 => sizes.len(),
        size => size,
    };
    let mut work = || -> Result<()> {
        let mut chunks = prepare(&source_pdf, &pdf, &digital, &job.dirs.ocr.join("paddle_raw_chunks"), size)?;
        fetch(job, model, &digital, &mut chunks, |chunks| {
            let filled = chunks.iter().map(|chunk| {
                chunk.payload.clone().unwrap_or_else(|| placeholder(&sizes[chunk.pages.clone()]))
            });
            let payload = merge(&filled.collect::<Vec<_>>())?;
            let ready = chunks.iter().filter(|chunk| chunk.payload.is_some()).flat_map(|chunk| chunk.pages.clone());
            let (document, _) = normalize::paddle(job, &payload, &result, model, &pdf)?;
            Ok(stream.publish(&document, false, Some(&ready.collect::<Vec<_>>()))?)
        })?;
        let payloads: Vec<_> = chunks.into_iter().filter_map(|chunk| chunk.payload).collect();
        let mut payload = merge(&payloads)?;
        let mut meta = dict(&payload["_meta"])?;
        meta.insert("provider", "paddle");
        meta.insert("transport", "official_http_chunked");
        payload.set("_meta", meta)?;
        let document = finish(job, &payload, &result, model, &pdf, true)?;
        Ok(stream.publish(&document, true, None)?)
    };
    if let Err(error) = work() {
        fail_stream(&mut stream, &error, "paddle")?;
        return Err(error);
    }
    job.log.say(&format!("job dir: {}", job.dirs.root.display()));
    Ok(Done { source_pdf, result })
}
