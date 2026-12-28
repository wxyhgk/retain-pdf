//! 表格翻译：正文翻完再一张张翻，结果写 `translated/tables.v1.json`，翻完一张存一次。
//!
//! 结构不可信但修得了的表先让模型看着原表截图把结构修好，修不好照旧跳过。后翻的表用得上术语表、正文、前面的表定下的译法。
//! 续跑时同一张表直接用上次的结果。Key 被拒就停下整个任务；别的错只让这张表保留原文。
use crate::chat::Chat;
use retainpdf_json::{object, to_string, Object, Style, Value};
use retainpdf_model_client::{Client, Result};
use retainpdf_model_wire::image_part;
use retainpdf_normalize::passes::pdf::Pdf;
use retainpdf_normalize::source_pdf::SourcePdf;
use retainpdf_normalize::tables::{build_table_model, table_structure};
use retainpdf_py::{self as py, float, items, read_json, squeeze, Py};
use retainpdf_stage_base::io::atomic_write_bytes;
use retainpdf_table_agent::{
    cache_key, fix_structure, needs_structure_fix, structure_fingerprint, translate_table, translated_table_html, Origin, Status,
    StructureSource, TableContext, TableResult, TermMemory, PROMPT_VERSION, STRUCTURE_PROMPT_VERSION,
};
use retainpdf_translation_core::terms::GlossaryEntry;
use retainpdf_translation_workflow::engine::Endpoint;
use std::collections::HashMap;
use std::path::Path;

/// 截图长边多少像素；小表最多放大几倍，字太大反而看不全。
const LONG_SIDE: f64 = 1000.0;
const MAX_ZOOM: f64 = 4.0;
const MARGIN: f64 = 3.0;
/// 模型执行器一张图最多收 4 MB。
const MAX_IMAGE_BYTES: usize = 3_500_000;

pub struct Tables<'a> {
    pub client: &'a Client,
    pub endpoint: &'a Endpoint,
    pub document: &'a Path,
    pub source_pdf: &'a Path,
    pub output_dir: &'a Path,
    pub glossary: &'a [GlossaryEntry],
    /// 从 0 数；`end_page` 是负数就到最后一页。
    pub start_page: i64,
    pub end_page: i64,
}

pub fn translate(how: &Tables) -> Result<()> {
    if !how.document.exists() {
        return Ok(());
    }
    let document = read_json(how.document)?;
    let path = how.output_dir.join("tables.v1.json");
    let previous = previous_results(&path)?;
    let mut memory = TermMemory::default();
    for entry in how.glossary {
        memory.add(&entry.source, &entry.target, Origin::Glossary);
    }
    for (source, target) in body_terms(how.output_dir)? {
        memory.add(&source, &target, Origin::Body);
    }
    let chat = Chat::new(how.client, how.endpoint, "table", |purpose| match purpose {
        "table_structure" => "table-translate-structure",
        _ => "table-translate",
    });
    let pdf = SourcePdf::open(how.source_pdf)?;
    let engine = format!("{}@{}", how.endpoint.model, how.endpoint.base_url);
    let mut book = Book { chat, previous, memory, engine, tables: Vec::new(), summary: Object::new() };
    for (index, page) in (0..).zip(document.children("pages")?.iter()) {
        if page.as_object().is_none() {
            continue;
        }
        let number = page.get("page_index").map_or(Ok(index), |value| py::int(value).map(|value| value.as_i64().unwrap_or(-1)))?;
        let is_wanted = number >= how.start_page && (how.end_page < 0 || number <= how.end_page);
        let Some(page_index) = usize::try_from(number).ok().filter(|page| is_wanted && *page < pdf.page_count()) else { continue };
        let blocks = page.children("blocks")?;
        for (at, block) in blocks.iter().enumerate() {
            if block.text("type")? == "table" || block.text("block_class")? == "table" {
                book.translate(&pdf, block, page_index, context(&blocks, at)?)?;
                book.save(&path)?;
            }
        }
    }
    book.save(&path)
}

/// 翻到现在的整本书。
struct Book<'a> {
    chat: Chat<'a>,
    previous: HashMap<String, Value>,
    memory: TermMemory,
    engine: String,
    tables: Vec<Value>,
    /// 各种结果几张。
    summary: Object,
}

impl Book<'_> {
    fn count(&mut self, key: &str) {
        let count = self.summary.get(key).and_then(Value::as_i64).unwrap_or(0);
        self.summary.insert(key, count + 1);
    }

    fn translate(&mut self, pdf: &SourcePdf, block: &Value, page: usize, context: TableContext) -> Result<()> {
        let mut model = build_table_model(block, pdf, page)?;
        let structure = if needs_structure_fix(&model) { table_structure(block, pdf, page)? } else { None };
        let (rebuild, screenshot);
        let source = match &structure {
            Some(structure) => {
                rebuild = |draft: &Value| structure.rebuild(draft);
                screenshot = || take_screenshot(pdf, page, structure.bbox()).ok();
                Some(StructureSource { lines: structure.line_texts(), draft: structure.draft(), rebuild: &rebuild, screenshot: &screenshot })
            }
            None => None,
        };
        let key = cache_key(&model, &context, &self.engine, source.as_ref().map(structure_fingerprint).as_deref())?;
        let mut result = match self.previous.get(&key) {
            Some(saved) => {
                let result = TableResult::from_json(saved.child("result")?)?;
                let is_fixed = result.structure.as_ref().is_some_and(|it| it.get("status").and_then(Value::as_str) == Some("fixed"));
                if is_fixed && saved["model"].as_object().is_some() {
                    // 存下的译文是按修好的结构编的格子号
                    model = saved["model"].clone();
                }
                self.count("cache_hits");
                result
            }
            None => self.ask(block, &mut model, &context, source.as_ref())?,
        };
        result.cache_key = key.clone();
        let is_translated = result.status == Status::Translated;
        if is_translated {
            for (_, source, translation) in result.translations() {
                self.memory.add(source, translation, Origin::Table);
            }
        }
        self.count("tables");
        self.count(&format!("status:{}", result.status.name()));
        let html = if is_translated { translated_table_html(&model, &result)?.into() } else { Value::Null };
        self.tables.push(object! {
            "block_id" => block["block_id"].clone(),
            "page_index" => page,
            "bbox" => model["bbox"].clone(),
            "cache_key" => key,
            "caption" => context.caption,
            "model" => model,
            "result" => result.to_json(),
            "translated_html" => html,
        });
        Ok(())
    }

    /// 要的话先修好结构（改 `model`），再翻。
    fn ask(
        &mut self, block: &Value, model: &mut Value, context: &TableContext, source: Option<&StructureSource>,
    ) -> Result<TableResult> {
        let ask = |messages: &Value, purpose: &str| self.chat.ask(messages, purpose).map(|(content, _)| content);
        let mut fixing = None;
        let mut run = || -> py::Result<TableResult> {
            if let Some(source) = source {
                let fixed = fix_structure(model, source, &context.caption, &context.footnotes, &ask)?;
                if let Some(better) = &fixed.model {
                    *model = better.clone();
                }
                fixing = Some(fixed);
            }
            translate_table(model, context, &mut self.memory, &ask)
        };
        let done = run();
        if let Some(fixing) = &fixing {
            self.count(if fixing.is_fixed() { "structure:fixed" } else { "structure:kept" });
        }
        let mut result = match done.map_err(|error| self.chat.restore(error)) {
            Ok(result) => result,
            Err(error) if error.is_credential_rejection() => return Err(error.credential_rejected()),
            Err(error) => {
                TableResult::new(block.text("block_id")?, Status::Kept, format!("request_failed:{}", error.kind()))
            }
        };
        if let Some(fixing) = fixing {
            result.structure = Some(fixing.to_json());
        }
        Ok(result)
    }

    fn save(&self, path: &Path) -> Result<()> {
        let record = object! {
            "schema" => "tables.v1",
            "prompt_version" => PROMPT_VERSION,
            "structure_prompt_version" => STRUCTURE_PROMPT_VERSION,
            "engine" => &*self.engine,
            "summary" => self.summary.clone(),
            "tables" => Value::Array(self.tables.clone()),
        };
        let text = to_string(&record, &Style::utf8(Some(1))) + "\n";
        Ok(atomic_write_bytes(path, text.as_bytes(), true)?)
    }
}

/// 上次的结果；请求失败的不算，这次再试。
fn previous_results(path: &Path) -> py::Result<HashMap<String, Value>> {
    let Ok(saved) = read_json(path) else { return Ok(HashMap::new()) };
    let mut out = HashMap::new();
    for entry in saved.children("tables")?.iter() {
        let key = entry.text("cache_key")?;
        if !key.is_empty() && !entry.child("result")?.text("reason")?.starts_with("request_failed") {
            out.insert(key.into_owned(), entry.clone());
        }
    }
    Ok(out)
}

/// 正文翻译定下的、够格写进提示词的译法。
fn body_terms(output_dir: &Path) -> py::Result<Vec<(String, String)>> {
    let Ok(saved) = read_json(&output_dir.join("job-memory.json")) else { return Ok(Vec::new()) };
    let terms = py::dict(saved.child("terms")?)?;
    let is_eligible = |record: &&Value| py::truthy(&record["prompt_eligible"]);
    terms
        .iter()
        .map(|(_, record)| record)
        .filter(is_eligible)
        .map(|record| Ok((record.text("key")?.into_owned(), record.text("value")?.into_owned())))
        .collect()
}

/// 表题在前面三块里找最近的，没有再看后面；表注是紧跟在后面的几块。
fn context(blocks: &[Value], at: usize) -> py::Result<TableContext> {
    let mut caption = String::new();
    for block in blocks[at.saturating_sub(3)..at].iter().rev() {
        if block.text("sub_type")? == "table_caption" {
            caption = block.text("text")?.into_owned();
            break;
        }
    }
    let mut footnotes = Vec::new();
    for block in blocks[at + 1..].iter().take(5) {
        match &*block.text("sub_type")? {
            "table_footnote" => footnotes.push(block.text("text")?.into_owned()),
            "table_caption" if caption.is_empty() => caption = block.text("text")?.into_owned(),
            _ => break,
        }
    }
    Ok(TableContext { caption: squeeze(&caption), footnotes: squeeze(&footnotes.join(" ")) })
}

/// 裁到表格框的截图，图片消息块。
fn take_screenshot(pdf: &SourcePdf, page: usize, bbox: &Value) -> py::Result<Value> {
    let sides: Vec<f64> = items(bbox)?.iter().map(float).collect::<py::Result<_>>()?;
    let [x0, y0, x1, y1] = <[f64; 4]>::try_from(sides).map_err(|_| py::Error::value("bbox needs 4 numbers"))?;
    let [width, height] = pdf.page_size(page)?;
    let clip = [(x0 - MARGIN).max(0.0), (y0 - MARGIN).max(0.0), (x1 + MARGIN).min(width), (y1 + MARGIN).min(height)];
    let longest = (clip[2] - clip[0]).max(clip[3] - clip[1]).max(1.0);
    let mut dpi = (72.0 * (LONG_SIDE / longest).min(MAX_ZOOM)).round_ties_even().max(36.0);
    loop {
        let image = retainpdf_image::png::encode(&pdf.render(page, dpi / 72.0, Some(clip))?);
        if image.len() <= MAX_IMAGE_BYTES || dpi <= 36.0 {
            return image_part(&image, "image/png");
        }
        dpi = (dpi * 0.7).max(36.0);
    }
}
