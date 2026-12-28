//! 任务目录 → 工作目录：把要排的几页准备好。任务目录只读，一个字节都不写。
//!
//! - 译文：每页一份，文件名按 `translation-manifest.json` 里写的，没有清单就是 `page-NNN.json`（一块一条，
//!   按 `block_idx` 对到归一化文档的 `order`）；
//! - 图、表、参考文献、页眉页码只在归一化文档 `document.v1.json` 里；表格译文在 `tables.v1.json`。
use std::collections::{BTreeMap, HashMap};
use std::path::{Path, PathBuf};

use retainpdf_json::{object, to_string, Object, Style, Value};
use retainpdf_pdf::Document;
use retainpdf_py::{float, general, int, read_json, round, str_or_empty, strip, truthy, Error, Result};
use retainpdf_stage_base::error::ErrorInfo;

use crate::check::Block;
use crate::typst::Typst;
use crate::viewer::{broken, clipped, picture, Rect};
use crate::os;

const FIGURE_LONG_SIDE: f64 = 2400.0;
/// 约 288 dpi。
const FIGURE_MAX_ZOOM: f64 = 4.0;
const README: &str = include_str!("../assets/workspace_readme.md");
const MATH: &str = include_str!("../assets/math_mitex.md");
const NO_MITEX: &str = "这台机器上没有现成的 LaTeX 转换包，直接写 Typst 的公式。";

pub struct Sources {
    pub pdf: PathBuf,
    /// 归一化文档。
    pub document: Option<PathBuf>,
    pub translated: PathBuf,
}

/// 任务目录不对、页码不对：说明原样给用户看。
pub fn job_error(message: impl Into<String>) -> Box<ErrorInfo> {
    let message = message.into();
    let failure_summary = message.clone();
    Box::new(ErrorInfo { failure_stage: "render".into(), failure_summary, ..ErrorInfo::new("JobError", message) })
}

fn field<'a>(value: &'a Value, key: &str) -> Result<&'a Value> {
    value.get(key).ok_or_else(|| Error::key(key))
}

fn whole(value: &Value) -> Result<i64> {
    int(value)?.as_i64().ok_or_else(|| Error::value(format!("页码、块号太大：{}", retainpdf_py::str(value))))
}

/// `str(x or "")`
fn text(value: &Value) -> String {
    str_or_empty(value).into_owned()
}

fn list<'a>(value: &'a Value, key: &str) -> &'a [Value] {
    value[key].as_array().unwrap_or_default()
}

/// 译文那一页的文件。
fn page_file(number: i64, translated: &Path) -> Result<PathBuf> {
    let manifest = translated.join("translation-manifest.json");
    let manifest = if manifest.is_file() { read_json(&manifest)? } else { Value::Null };
    let page = list(&manifest, "pages").iter().find(|page| page["page_index"].as_i64() == Some(number - 1));
    let name = match page {
        Some(page) => text(field(page, "path")?),
        None => format!("page-{number:03}.json"),
    };
    Ok(translated.join(Path::new(&name).file_name().unwrap_or_default()))
}

/// 归一化以后页边的字（arXiv 编号、下载水印）和作者、单位都叫 `metadata`，按服务商原来的叫法把页边的分出来：它不算内容。
fn block_kind(block: &Value) -> Result<String> {
    if text(&block["provenance"]["raw_label"]).contains("aside") {
        return Ok("aside_text".into());
    }
    Ok(match (text(field(block, "type")?), text(&block["sub_type"])) {
        (kind, _) if kind != "text" => kind,
        (kind, sub) if sub.is_empty() => kind,
        (_, sub) => sub,
    })
}

struct Entry {
    index: i64,
    reading: i64,
    bbox: Rect,
    kind: String,
    source: String,
    /// 归一化文档里的块号，对表格译文用。
    block_id: String,
}

impl Entry {
    fn new(block: &Value, index: i64, kind: String, source: &str) -> Result<Self> {
        let side = |side: &Value| Ok(round(float(side)?, 2));
        let bbox = field(block, "bbox")?.as_array().unwrap_or_default().iter().map(side).collect::<Result<Vec<_>>>()?;
        Ok(Self {
            index,
            reading: block.get("reading_order").map_or(Ok(index), whole)?,
            bbox: bbox.try_into().map_err(|_| Error::value(format!("第 {index} 块的框不是四个数")))?,
            kind,
            source: text(&block[source]),
            block_id: text(&block["block_id"]),
        })
    }
}

/// 任务里第 `number` 页的块，按阅读顺序，和各自在归一化文档里的块号；给模型的块号用给人看的页码 `shown`。
/// 归一化文档里的每一块都在，译文按块号补上；没有归一化文档就只有翻译过的那些。
fn page_blocks(number: i64, document: &Value, translated: &Path, shown: i64) -> std::result::Result<Vec<(Object, Entry)>, Box<ErrorInfo>> {
    let path = page_file(number, translated)?;
    let translations = if path.is_file() { Some(read_json(&path)?) } else { None };
    let mut items: BTreeMap<i64, &Value> = BTreeMap::new();
    for item in translations.as_ref().and_then(Value::as_array).unwrap_or_default() {
        items.insert(whole(field(item, "block_idx")?)?, item);
    }
    let page = list(document, "pages").iter().find(|page| page["page_index"].as_i64() == Some(number - 1));
    if page.is_none() && translations.is_none() {
        return Err(job_error(format!("没有第 {number} 页的数据")));
    }
    let mut entries = match page {
        Some(page) => list(page, "blocks")
            .iter()
            .map(|block| Entry::new(block, whole(field(block, "order")?)?, block_kind(block)?, "text"))
            .collect::<Result<Vec<_>>>()?,
        None => items
            .iter()
            .map(|(index, item)| {
                let kind = text(&item["block_type"]);
                let role = text(&item["structure_role"]);
                Entry::new(item, *index, if kind == "text" && !role.is_empty() { role } else { kind }, "source_text")
            })
            .collect::<Result<Vec<_>>>()?,
    };
    entries.sort_by_key(|entry| (entry.reading, entry.index));
    let block = |entry: Entry| {
        let item = items.get(&entry.index).copied().unwrap_or(&Value::Null);
        let mut block = Object::new();
        block.insert("id", format!("p{shown:03}-b{:03}", entry.index));
        block.insert("type", entry.kind.as_str());
        block.insert("bbox", entry.bbox.to_vec());
        block.insert("source", entry.source.as_str());
        let translation = text(&item["translated_text"]);
        if !strip(&translation).is_empty() {
            block.insert("translation", strip(&translation));
        }
        if truthy(&item["continuation_group"]) {
            block.insert("group", item["continuation_group"].clone());
        }
        (block, entry)
    };
    Ok(entries.into_iter().map(block).collect())
}

/// 块号 → 表格译文（HTML）。
fn tables(translated: &Path) -> Result<HashMap<String, Value>> {
    let path = translated.join("tables.v1.json");
    if !path.is_file() {
        return Ok(HashMap::new());
    }
    let tables = read_json(&path)?;
    let translated = list(&tables, "tables").iter().filter(|table| truthy(&table["translated_html"]));
    Ok(translated.map(|table| (text(&table["block_id"]), table["translated_html"].clone())).collect())
}

fn copy_dir(from: &Path, to: &Path) -> Result<()> {
    os(std::fs::create_dir_all(to), to)?;
    for entry in os(std::fs::read_dir(from), from)? {
        let entry = os(entry, from)?;
        let (source, target) = (entry.path(), to.join(entry.file_name()));
        if source.is_dir() {
            copy_dir(&source, &target)?;
        } else {
            os(std::fs::read(&source).and_then(|data| std::fs::write(&target, data)), &source)?;
        }
    }
    Ok(())
}

/// 写好工作目录，返回事后检查要对的块。
///
/// `pages` 是（任务里的第几页，它在书里的页码）：只翻了一部分页的书两者对不上。模型看到的、结果里报的都是书里的页码。
pub fn prepare(sources: &Sources, pages: &[(i64, i64)], root: &Path, typst: &Typst, mitex: Option<&Path>) -> std::result::Result<Vec<Block>, Box<ErrorInfo>> {
    let write = |name: &str, data: &[u8]| {
        let path = root.join(name);
        os(std::fs::write(&path, data), &path)
    };
    let document = sources.document.as_deref().map_or(Ok(Value::Null), read_json)?;
    let tables = tables(&sources.translated)?;
    for name in ["pages", "figures"] {
        let path = root.join(name);
        os(std::fs::create_dir_all(&path), &path)?;
    }
    let source = Document::open(&sources.pdf).map_err(broken)?;
    let ids = source.page_ids().map_err(broken)?;
    let absent: Vec<String> =
        pages.iter().filter(|(page, _)| !(1..=ids.len() as i64).contains(page)).map(|(page, _)| page.to_string()).collect();
    if !absent.is_empty() {
        return Err(job_error(format!("原文只有 {} 页，没有第 {} 页", ids.len(), absent.join("、"))));
    }
    let (mut expected, mut overview) = (Vec::new(), Vec::new());
    for (at, &(number, shown)) in pages.iter().enumerate() {
        let page = ids[number as usize - 1];
        let size = source.page_size(page);
        let mut blocks = Vec::new();
        for (mut block, entry) in page_blocks(number, &document, &sources.translated, shown)? {
            if let Some(table) = tables.get(&entry.block_id).filter(|_| entry.kind == "table") {
                block.insert("translation", table.clone());
            }
            let id = block.get("id").map(text).unwrap_or_default();
            if let (true, Some(clip)) = (matches!(&*entry.kind, "image" | "table"), clipped(entry.bbox, size)) {
                let (image, _) = picture(&source, page, Some(clip), FIGURE_LONG_SIDE, FIGURE_MAX_ZOOM)?;
                let name = format!("figures/{id}.{}", image.extension());
                write(&name, &image.data)?;
                block.insert("figure", name);
            }
            if entry.kind != "image" {
                let shown_text = block.get("translation").filter(|given| truthy(given)).map_or(entry.source, text);
                expected.push(Block { id, page: shown, kind: entry.kind, text: shown_text });
            }
            blocks.push(Value::from(block));
        }
        let (width, height) = (round(size.0, 2), round(size.1, 2));
        overview.push(format!(
            "- 书里第 {shown} 页：`source.pdf` 的第 {} 页，`pages/page-{shown:03}.json`，{} 块，{}×{} pt",
            at + 1,
            blocks.len(),
            general(width),
            general(height)
        ));
        let payload =
            object! { "page" => shown, "source_pdf_page" => at + 1, "width" => width, "height" => height, "blocks" => blocks };
        write(&format!("pages/page-{shown:03}.json"), to_string(&payload, &Style::utf8(Some(1))).as_bytes())?;
    }
    let indices: Vec<usize> = pages.iter().map(|(page, _)| *page as usize - 1).collect();
    let mut subset = source.select_pages(&indices).map_err(broken)?;
    // 不带链接、标注
    for page in subset.page_ids().map_err(broken)? {
        if let Some(page) = subset.get_mut(page).and_then(retainpdf_pdf::Object::as_dict_mut) {
            page.remove("Annots");
        }
    }
    write("source.pdf", &subset.to_bytes())?;
    if let Some(mitex) = mitex {
        copy_dir(mitex, &root.join("lib/mitex"))?;
    }
    write("fonts.txt", (typst.fonts()?.join("\n") + "\n").as_bytes())?;
    let first = format!("page-{:03}.json", pages.first().map_or(0, |(_, shown)| *shown));
    let math = strip(if mitex.is_some() { MATH } else { NO_MITEX });
    let readme = README.replace("@PAGES@", &overview.join("\n")).replace("@FIRST@", &first).replace("@MATH@", math);
    write("README.md", readme.as_bytes())?;
    Ok(expected)
}
