//! MinerU 的 `layout.json`（middle.json）。
mod cross_page;
mod geometry;
pub(super) mod projection;
mod records;
mod relations;
mod text;

use super::common::{assign_continuation, BlockAt};
use super::Source;
use crate::py::{item, items_or_empty, len, str, str_or_empty, strip, truthy, Py, Result};
use crate::schema::version::{DOCUMENT_SCHEMA_NAME, DOCUMENT_SCHEMA_VERSION};
use cross_page::restore_cross_page_spans;
use projection::{is_known_label, TAXONOMY_PROFILE};
use records::{build_records, page_roots, raw_path};
use relations::attach_group;
use retainpdf_json::{object, Object, Value};
use std::collections::{BTreeMap, HashMap, HashSet};
use text::{child_blocks, layout_pages, raw_bbox};

pub(super) const NAME: &str = "mineru";

pub(super) fn detect(payload: &Value) -> Result<bool> {
    let pages = payload.field("pdf_info")?.as_array();
    Ok(pages.is_some_and(|pages| pages.first().is_none_or(|page| page.get("para_blocks").is_some())))
}

/// 正在读的一页。
struct Page {
    index: usize,
    blocks: Vec<Value>,
    /// 只当容器、自己没成块的有几个。
    containers: usize,
}

impl Page {
    fn visit(&mut self, block: &Value, path: &str, group: Option<&Object>) -> Result<()> {
        // 被合进别的块的空壳。
        if truthy(&block["lines_deleted"]) {
            return Ok(());
        }
        let raw_type = block.label("type")?;
        let has_children = child_blocks(block).next().is_some();
        let merge_children = has_children && matches!(raw_type.as_str(), "list" | "index");
        if !has_children || merge_children {
            let order = self.blocks.len();
            self.blocks.extend(build_records(block, &raw_type, self.index, order, path, merge_children, group)?);
            return Ok(());
        }
        self.containers += 1;
        let mut group = Object::new();
        group.insert("provider_group_type", raw_type.as_str());
        group.insert("provider_group_bbox", raw_bbox(block));
        group.insert("provider_group_raw_path", raw_path(self.index, path));
        let start = self.blocks.len();
        for (index, child) in child_blocks(block).enumerate() {
            self.visit(child, &format!("{path}/blocks/{index}"), Some(&group))?;
        }
        attach_group(&mut self.blocks[start..], &raw_type)
    }

    /// Markdown 里引用的图片 → 任务目录里的位置。
    fn markdown_images(&self) -> Object {
        let mut images = Object::new();
        for value in self.blocks.iter().flat_map(|block| block["metadata"]["asset_paths"].as_array().unwrap_or_default()) {
            let value = str_or_empty(value);
            let path = strip(&value);
            if !path.is_empty() {
                images.insert(path, format!("md/images/page-{}/{}", self.index + 1, path.trim_start_matches('/')));
            }
        }
        images
    }
}

fn read_page(page: &Value, index: usize) -> Result<(Value, usize)> {
    let size = page.field("page_size")?;
    let size_len = if truthy(size) { len(size)? } else { 0 };
    let side = |at: usize| if at < size_len { item(size, at) } else { Ok(Value::Int(0)) };
    let (width, height) = (side(0)?, side(1)?);
    let mut out = Page { index, blocks: Vec::new(), containers: 0 };
    for (block, path) in page_roots(page)? {
        out.visit(block, &path, None)?;
    }
    let images = out.markdown_images();
    let mut record = object! {
        "page_index" => index,
        "width" => width,
        "height" => height,
        "unit" => "pt",
        "blocks" => out.blocks,
    };
    if !images.is_empty() {
        record.set("metadata", object! { "markdown" => object! { "images" => images } })?;
    }
    Ok((record, out.containers))
}

/// 拆回各页的跨页段落连成一组接续提示，返回连了几组。
///
/// 一个原始块拆成几条记录的只认第一条。
fn link_cross_page(pages: &mut [Value]) -> Result<usize> {
    let mut by_path: HashMap<String, BlockAt> = HashMap::new();
    // 每条路径的第一条记录：在哪、从哪些路径来。
    let mut firsts: Vec<(BlockAt, Vec<String>)> = Vec::new();
    for (page_index, page) in pages.iter().enumerate() {
        for (order, block) in page["blocks"].as_array().unwrap_or_default().iter().enumerate() {
            let path = block["source"].text("raw_path")?.into_owned();
            if by_path.contains_key(&path) {
                continue;
            }
            by_path.insert(path, (page_index, order));
            let sources = &block["metadata"]["cross_page_source_paths"];
            firsts.push(((page_index, order), items_or_empty(sources)?.iter().map(|path| str(path).into_owned()).collect()));
        }
    }
    let mut next: HashMap<BlockAt, BlockAt> = HashMap::new();
    let mut has_previous: HashSet<BlockAt> = HashSet::new();
    let mut heads: Vec<BlockAt> = Vec::new();
    for (at, sources) in firsts {
        heads.push(at);
        let mut chain: Vec<BlockAt> =
            sources.iter().filter_map(|path| by_path.get(path)).copied().filter(|source| *source != at).collect();
        chain.sort_unstable();
        chain.push(at);
        for pair in chain.windows(2) {
            heads.push(pair[0]);
            next.entry(pair[0]).or_insert(pair[1]);
            has_previous.insert(pair[1]);
        }
    }
    let mut visited: HashSet<BlockAt> = HashSet::new();
    let mut hinted: HashSet<BlockAt> = HashSet::new();
    let mut linked = 0;
    for head in heads {
        if !visited.insert(head) || has_previous.contains(&head) || !next.contains_key(&head) {
            continue;
        }
        let mut chain = vec![head];
        while let Some(following) = chain.last().and_then(|last| next.get(last)).filter(|at| !chain.contains(at)) {
            chain.push(*following);
        }
        if chain.iter().any(|at| hinted.contains(at)) {
            continue;
        }
        hinted.extend(&chain);
        let group_id = format!("mineru-cross-page-{}", super::common::block_id(head.0, head.1));
        let blocks: Vec<_> = chain.into_iter().map(|at| (at, Value::from(at.1))).collect();
        assign_continuation(pages, &group_id, &blocks, 1.0)?;
        linked += 1;
    }
    Ok(linked)
}

fn count_labels(block: &Value, counts: &mut BTreeMap<String, usize>) -> Result<()> {
    let label = block.label("type")?;
    *counts.entry(if label.is_empty() { "<missing>".into() } else { label }).or_insert(0) += 1;
    child_blocks(block).try_for_each(|child| count_labels(child, counts))
}

pub(super) fn build(source: Source) -> Result<Value> {
    let payload = source.payload;
    let raw_pages = layout_pages(payload)?;
    let (physical_pages, cross_page) = restore_cross_page_spans(raw_pages)?;
    let mut pages = Vec::new();
    let mut containers = 0;
    for (index, page) in physical_pages.iter().enumerate() {
        let (record, skipped) = read_page(page, index)?;
        pages.push(record);
        containers += skipped;
    }
    let linked = link_cross_page(&mut pages)?;
    let mut labels = BTreeMap::new();
    for page in raw_pages {
        for (block, _) in page_roots(page)? {
            count_labels(block, &mut labels)?;
        }
    }
    let unknown: Vec<&str> =
        labels.keys().map(String::as_str).filter(|label| *label != "<missing>" && !is_known_label(label)).collect();
    let version = payload.text("_version_name")?;
    let mut signals = object! {
        "taxonomy_profile" => TAXONOMY_PROFILE,
        "backend" => payload.text("_backend")?.into_owned(),
        "mineru_version" => &*version,
        "raw_block_type_counts" => labels.iter().map(|(label, count)| (label.as_str(), *count)).collect::<Object>(),
        "unknown_block_types" => unknown,
        "structural_containers_not_emitted" => containers,
    };
    if !cross_page.is_empty() {
        for (key, value) in cross_page.iter() {
            signals.set(key, value.clone())?;
        }
        signals.set("cross_page_linked_group_count", linked)?;
    }
    Ok(object! {
        "schema" => DOCUMENT_SCHEMA_NAME,
        "schema_version" => DOCUMENT_SCHEMA_VERSION,
        "document_id" => source.document_id,
        "source" => object! {
            "provider" => NAME,
            "provider_version" => if source.provider_version.is_empty() { &*version } else { source.provider_version },
            "raw_files" => object! { "layout_json" => source.source_json_path },
        },
        "page_count" => pages.len(),
        "pages" => pages,
        "derived" => object! {
            "notes" => "MinerU middle.json adapted through RetainPDF canonical roles.",
            "provider_signals" => signals,
        },
    })
}
