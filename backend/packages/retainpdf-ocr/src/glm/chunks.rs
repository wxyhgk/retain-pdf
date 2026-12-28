//! 一片一片地请求。每片的结果存两份：任务目录 `ocr/glm_ocr_raw/` 当断点；输出根的 `_glm_ocr_chunk_cache/` 各任务共用，
//! 新建的任务也不再为做过的片付钱。两处都按原文的 sha256 和每片几页认。
use super::api::{self, is_server_error, MODEL};
use super::result::{shift_placeholders, sum_usage};
use super::{progress, side};
use crate::digital::Digital;
use crate::encode::file_sha256;
use crate::pages::{chunk_ranges, subset, Pace};
use crate::{runtime, Error, Job, Result};
use retainpdf_image::jpeg;
use retainpdf_json::{array, object, Object, Value};
use retainpdf_normalize::passes::pdf::Pdf;
use retainpdf_normalize::source_pdf::SourcePdf;
use retainpdf_pdf::Document;
use retainpdf_py::{float, int, prefix, read_json, str, str_or_empty, strip, Py};
use retainpdf_stage_base::io::{save_json, save_json_atomic, Layout};
use retainpdf_stage_base::usage::{Call, Ledger};
use std::collections::BTreeMap;
use std::ops::Range;
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::{mpsc, Mutex, PoisonError};

/// 整页认不出来、切成两半再认时，每半长边最多这么多像素。
const HALF_PAGE_PIXELS: f64 = 3000.0;

/// 一页都没认出来过、连着这么多片整片留空，就当服务坏了，不再逐页试下去（一片全坏要试半个多小时）。
const EMPTY_CHUNKS_TO_STOP: usize = 2;

pub struct Chunks<'a> {
    job: &'a Job<'a>,
    pdf: &'a SourcePdf,
    digital: &'a Digital,
    raw_dir: PathBuf,
    shared_dir: PathBuf,
    ranges: Vec<Range<usize>>,
    /// 已经有结果的片。
    cached: BTreeMap<usize, Value>,
    /// 同时交几片。
    workers: usize,
    /// 最近一页认不出来的原因。
    last_failure: Mutex<Option<Error>>,
}

/// 一片里认出来几页、留空几页。
fn tally(payload: &Value) -> (usize, usize) {
    let fallbacks = payload["_page_fallbacks"].as_array().unwrap_or_default();
    let failed = fallbacks.iter().filter(|item| item["mode"] == "failed".into()).count();
    (payload["layout_details"].as_array().map_or(0, <[_]>::len) - failed, failed)
}

fn file(dir: &Path, index: usize, pages: &Range<usize>) -> PathBuf {
    dir.join(format!("chunk-{index:03}-{}-{}.json", pages.start + 1, pages.end))
}

fn is_complete(payload: &Value, pages: usize) -> bool {
    let has = |value: &Value| value.as_array().map_or(0, <[_]>::len) == pages;
    payload["layout_details"].as_array().is_some() && has(&payload["layout_details"]) && has(&payload["data_info"]["pages"])
}

fn read(path: &Path, pages: usize) -> Option<Value> {
    read_json(path).ok().filter(|payload| is_complete(payload, pages))
}

/// 取整，正好一半取偶。
pub fn rounded(value: f64) -> Result<Value> {
    Ok(int(&Value::Float(value.round_ties_even()))?)
}

impl<'a> Chunks<'a> {
    pub fn new(
        job: &'a Job, source: &Path, pdf: &'a SourcePdf, digital: &'a Digital, chunk_pages: usize, workers: usize, cache: &Path,
    ) -> Result<Self> {
        let raw_dir = job.dirs.ocr.join("glm_ocr_raw");
        let hash = file_sha256(source)?;
        let sent_whole = cache.join(&hash).join(format!("{MODEL}-p{chunk_pages}"));
        // 有几页是本机读的，另存一处；以前整片识别过的照样能用
        let shared_dir = if digital.count() > 0 { cache.join(&hash).join(format!("{MODEL}-p{chunk_pages}-text1")) } else { sent_whole.clone() };
        let manifest_path = raw_dir.join("chunks.json");
        let manifest = object! { "source_sha256" => hash, "chunk_pages" => chunk_pages };
        let old = read_json(&manifest_path).unwrap_or_default();
        let is_same = ["source_sha256", "chunk_pages"].iter().all(|key| old[*key] == manifest[*key]);
        save_json(&manifest_path, &manifest, Layout::Indent(2))?;
        let ranges = chunk_ranges(pdf.page_count(), chunk_pages);
        let (mut cached, mut shared) = (BTreeMap::new(), 0);
        for (index, pages) in ranges.iter().enumerate() {
            let own = file(&raw_dir, index, pages);
            if let Some(payload) = Some(&own).filter(|_| is_same).and_then(|own| read(own, pages.len())) {
                cached.insert(index, payload);
            } else if let Some(payload) = [&sent_whole, &shared_dir].into_iter().find_map(|dir| read(&file(dir, index, pages), pages.len())) {
                shared += 1;
                save_json(&own, &payload, Layout::Indent(2))?;
                cached.insert(index, payload);
            }
        }
        let todo = ranges.len() - cached.len();
        let (pages, count, had) = (pdf.page_count(), ranges.len(), cached.len());
        job.log.say(&format!(
            "glm-ocr: pages={pages} chunks={count} cached={had} shared={shared} todo={todo} workers={workers}"
        ));
        Ok(Self { job, pdf, digital, raw_dir, shared_dir, ranges, cached, workers, last_failure: Mutex::default() })
    }

    /// 前面连着做完的片变多了，就把新的几片交给 `publish`。
    pub fn request(mut self, mut publish: impl FnMut(Vec<Value>) -> Result<()>) -> Result<()> {
        let total = self.pdf.page_count();
        let mut results = std::mem::take(&mut self.cached);
        let mut done: usize = results.keys().map(|index| self.ranges[*index].len()).sum();
        let report = |done: usize| {
            let message = format!("GLM-OCR 识别中：{done}/{total} 页");
            progress(self.job, &message, Some((done, total)), object! { "progress_unit" => "page" })
        };
        let todo: Vec<_> = (0..self.ranges.len()).filter(|index| !results.contains_key(index)).collect();
        let (mut published, mut fresh, mut pace) = (0, Vec::new(), Pace::default());
        let mut publish_ready = |results: &mut BTreeMap<usize, Value>| {
            while let Some(payload) = results.remove(&published) {
                fresh.push(payload);
                published += 1;
            }
            let ready = self.ranges.get(..published).map_or(0, |ranges| ranges.iter().map(Range::len).sum());
            if fresh.is_empty() || !pace.is_due(ready, total) { Ok(()) } else { publish(std::mem::take(&mut fresh)) }
        };
        report(done)?;
        publish_ready(&mut results)?;
        let next = AtomicUsize::new(0);
        let (sender, receiver) = mpsc::channel();
        let (this, todo, next) = (&self, &todo, &next);
        std::thread::scope(|scope| {
            for _ in 0..self.workers.min(todo.len()) {
                let sender = sender.clone();
                // 嵌套很深的坏结果要的栈比默认的多
                let work = move || {
                    while let Some(index) = todo.get(next.fetch_add(1, Ordering::Relaxed)) {
                        if sender.send((*index, this.one(*index))).is_err() {
                            break;
                        }
                    }
                };
                std::thread::Builder::new().stack_size(16 << 20).spawn_scoped(scope, work).map_err(retainpdf_py::Error::from)?;
            }
            drop(sender);
            let mut arrived = BTreeMap::new();
            // 一页都没认出来过，连着几片全留空
            let (mut has_text, mut empty_chunks) = (done > 0, 0);
            let mut take = || -> Result<()> {
                for index in todo {
                    // 按页的先后收：后面的片先到也先放着
                    let payload = loop {
                        if let Some(result) = arrived.remove(index) {
                            break result;
                        }
                        let (index, result) = receiver.recv().map_err(|_| runtime("GLM-OCR worker thread died"))?;
                        arrived.insert(index, result);
                    }?;
                    let pages = &this.ranges[*index];
                    let (recognized, failed) = tally(&payload);
                    has_text |= recognized > 0;
                    empty_chunks += usize::from(failed > 0 && recognized == 0);
                    let is_last = Some(index) == todo.last();
                    if !has_text && (is_last || empty_chunks >= EMPTY_CHUNKS_TO_STOP) {
                        return Err(this.nothing_recognized(done + failed));
                    }
                    done += pages.len();
                    let tokens = str(&payload["usage"]["total_tokens"]).into_owned();
                    this.job.log.say(&format!("glm-ocr: chunk {}-{} done tokens={tokens}", pages.start + 1, pages.end));
                    results.insert(*index, payload);
                    report(done)?;
                    publish_ready(&mut results)?;
                }
                Ok(())
            };
            let taken = take();
            // 出错了，还没发出去的片不再发，不花冤枉钱
            next.store(todo.len(), Ordering::Relaxed);
            taken
        })
    }

    /// 服务一直出错：不能当成「做完了，每页都是空的」。沿用服务商那个错，归类、状态码都在里面。
    fn nothing_recognized(&self, pages: usize) -> Error {
        let last = self.last_failure.lock().unwrap_or_else(PoisonError::into_inner).take();
        let mut error = last.unwrap_or_else(|| runtime("GLM-OCR 没有认出任何一页"));
        error.message = format!("GLM-OCR 服务一直出错，已试的 {pages} 页一页都没认出来：{}", error.message);
        error
    }

    fn one(&self, index: usize) -> Result<Value> {
        let (job, pages) = (self.job, &self.ranges[index]);
        let (start, end) = (pages.start + 1, pages.end);
        let payload = match self.parse(pages.clone()) {
            Err(error) if is_server_error(&error) => {
                job.log.say(&format!("glm-ocr: chunk {start}-{end} failed ({}); retrying page by page", error.message));
                self.page_by_page(pages.clone())?
            }
            payload => payload?,
        };
        let usage = if payload["usage"].as_object().is_some() { &payload["usage"] } else { &Value::Null };
        let request_label = &format!("ocr glm-ocr pages {start}-{end}");
        let call = Call { model: MODEL, base_url: &api::url(), protocol: "glm_ocr", request_label };
        if !pages.clone().all(|page| self.digital.has(page)) {
            Ledger::from_env().record(usage, &call)?;
        }
        if !is_complete(&payload, pages.len()) {
            return Err(runtime(format!("GLM-OCR 第 {start}-{end} 页的结果页数不对（应为 {} 页）", pages.len())));
        }
        let fallbacks = payload["_page_fallbacks"].as_array().unwrap_or_default();
        if fallbacks.iter().any(|item| item["mode"] == "failed".into()) {
            // 有页最后也没认出来：不存，下次重试还会再试这几页
            return Ok(payload);
        }
        save_json(&file(&self.raw_dir, index, pages), &payload, Layout::Indent(2))?;
        save_json_atomic(&file(&self.shared_dir, index, pages), &payload, Layout::Indent(2), true)?;
        Ok(payload)
    }

    /// 认这几页：本机读得了的直接填，其余连着的一段发一次。
    fn parse(&self, pages: Range<usize>) -> Result<Value> {
        let send = |pages: Range<usize>| {
            let count = pages.len();
            api::parse(self.job, &subset(self.pdf.document(), &pages.collect::<Vec<_>>())?, count)
        };
        if !pages.clone().any(|page| self.digital.has(page)) {
            return send(pages);
        }
        let (mut layouts, mut metas, mut markdown) = (Vec::new(), Vec::new(), Vec::new());
        let mut usage = Object::new();
        let mut at = pages.start;
        while at < pages.end {
            if let Some((layout, meta, text)) = self.digital.page(at) {
                layouts.push(layout);
                metas.push(meta);
                markdown.push(text);
                at += 1;
                continue;
            }
            let end = (at..pages.end).find(|page| self.digital.has(*page)).unwrap_or(pages.end);
            let part = send(at..end)?;
            if !is_complete(&part, end - at) {
                return Err(runtime(format!("GLM-OCR 第 {}-{end} 页的结果页数不对（应为 {} 页）", at + 1, end - at)));
            }
            sum_usage(&mut usage, &part["usage"]);
            layouts.extend_from_slice(part["layout_details"].as_array().unwrap_or_default());
            metas.extend_from_slice(part["data_info"]["pages"].as_array().unwrap_or_default());
            markdown.push(shift_placeholders(&str_or_empty(&part["md_results"]), at - pages.start, Ok)?);
            at = end;
        }
        markdown.retain(|text| !strip(text).is_empty());
        Ok(object! {
            "model" => MODEL,
            "data_info" => object! { "num_pages" => metas.len(), "pages" => metas },
            "layout_details" => layouts,
            "md_results" => markdown.join("\n\n"),
            "usage" => usage,
        })
    }

    /// 整片一直 5xx：多半是其中一页。逐页再试；单页还不行就左右两半各认一次再拼回去；两半也不行这页留空，别的页照常。
    fn page_by_page(&self, pages: Range<usize>) -> Result<Value> {
        let (mut layouts, mut metas, mut fallbacks) = (Vec::new(), Vec::new(), Vec::new());
        let mut markdown = Vec::new();
        let mut usage = Object::new();
        let mut failure = None;
        for page in pages.clone() {
            let offset = page - pages.start;
            let whole = match self.parse(page..page + 1) {
                Err(error) if is_server_error(&error) => error.message,
                single => {
                    let single = one_page(single?)?;
                    sum_usage(&mut usage, &single["usage"]);
                    layouts.push(single["layout_details"][0].clone());
                    metas.push(single["data_info"]["pages"][0].clone());
                    markdown.push(shift_placeholders(&str_or_empty(&single["md_results"]), offset, Ok)?);
                    continue;
                }
            };
            let say = |text: String| self.job.log.say(&format!("glm-ocr: page {} {text}", page + 1));
            let halves = self.half(page, 0).and_then(|left| Ok([left, self.half(page, 1)?]));
            match halves {
                Err(error_of_page) if is_server_error(&error_of_page) => {
                    let [width, height] = self.pdf.page_size(page)?;
                    layouts.push(array![]);
                    metas.push(object! { "width" => rounded(width)?, "height" => rounded(height)? });
                    let error = &error_of_page.message;
                    fallbacks.push(object! {
                        "page" => page + 1,
                        "mode" => "failed",
                        "error" => format!("{}; halves: {}", prefix(&whole, 200), prefix(error, 200)),
                    });
                    say(format!("could not be recognized, left empty ({error})"));
                    failure = Some(error_of_page);
                }
                halves => {
                    let [left, right] = halves?;
                    let halves = [one_page(left)?, one_page(right)?];
                    halves.iter().for_each(|half| sum_usage(&mut usage, &half["usage"]));
                    let (layout, meta, text) = join_halves(&halves, offset)?;
                    layouts.push(layout.into());
                    metas.push(meta);
                    markdown.push(text);
                    fallbacks.push(object! { "page" => page + 1, "mode" => "halves", "error" => prefix(&whole, 300) });
                    say(format!("only recognized as two halves ({whole})"));
                }
            }
        }
        if let Some(error) = failure {
            *self.last_failure.lock().unwrap_or_else(PoisonError::into_inner) = Some(error);
        }
        markdown.retain(|text| !strip(text).is_empty());
        Ok(object! {
            "model" => MODEL,
            "data_info" => object! { "num_pages" => metas.len(), "pages" => metas },
            "layout_details" => layouts,
            "md_results" => markdown.join("\n\n"),
            "usage" => usage,
            "_page_fallbacks" => fallbacks,
        })
    }

    /// 这一页的左半（0）或右半（1）画成图，做成一页 PDF 去认。
    fn half(&self, page: usize, side: usize) -> Result<Value> {
        let [width, height] = self.pdf.page_size(page)?;
        let half = width / 2.0;
        let left = half * side as f64;
        let scale = (super::result::CROP_SCALE).min(HALF_PAGE_PIXELS / half.max(height));
        let image = self.pdf.render(page, scale, Some([left, 0.0, left + half, height]))?;
        let failed = |error: &dyn std::fmt::Display| -> Error { runtime(error.to_string()) };
        let picture = jpeg::encode(&image, 85, true).map_err(|error| failed(&error))?;
        let pdf = Document::from_jpeg(picture, (image.width, image.height), half, height).map_err(|error| failed(&error))?;
        api::parse(self.job, &pdf.to_bytes(), 1)
    }
}

fn one_page(payload: Value) -> Result<Value> {
    if is_complete(&payload, 1) { Ok(payload) } else { Err(runtime("结果页数不对")) }
}

/// 坐标都换到左半的像素尺度，右半再往右挪左半那么宽。
fn join_halves(halves: &[Value; 2], page: usize) -> Result<(Vec<Value>, Value, String)> {
    let [left, right] = halves.each_ref().map(|half| &half["data_info"]["pages"][0]);
    let (width, height) = (float(&left["width"])?, float(&left["height"])?);
    let scale = |own: f64, name: &str| -> Result<f64> {
        let other = side(right, name)?;
        Ok(if other == 0.0 { 1.0 } else { own / other })
    };
    let (scale_x, scale_y) = (scale(width, "width")?, scale(height, "height")?);
    let moved = |[x0, y0, x1, y1]: [f64; 4]| {
        [width + x0 * scale_x, y0 * scale_y, width + x1 * scale_x, y1 * scale_y].map(f64::round_ties_even)
    };
    let (mut layout, mut markdown) = (Vec::new(), Vec::new());
    for (side, half) in halves.iter().enumerate() {
        for block in half["layout_details"][0].as_array().unwrap_or_default() {
            let mut block = block.clone();
            let bbox = &block["bbox_2d"];
            let bbox = if side == 1 && bbox.as_array().is_some_and(|bbox| bbox.len() == 4) {
                moved(super::bbox(&block)?).into_iter().map(rounded).collect::<Result<Vec<_>>>()?.into()
            } else {
                bbox.clone()
            };
            block.set("bbox_2d", bbox)?;
            block.set("index", layout.len())?;
            layout.push(block);
        }
        let place = |bbox| Ok(if side == 1 { moved(bbox) } else { bbox });
        let text = shift_placeholders(&str_or_empty(&half["md_results"]), page, place)?;
        if !strip(&text).is_empty() {
            markdown.push(text);
        }
    }
    let meta = object! { "width" => rounded(width * 2.0)?, "height" => rounded(height)? };
    Ok((layout, meta, markdown.join("\n\n")))
}
