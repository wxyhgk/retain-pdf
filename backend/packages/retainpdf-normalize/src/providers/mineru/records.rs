//! MinerU 的一个原始块 → 一条或几条块记录。
use super::geometry::{intersect, union, valid_bbox, Bbox};
use super::projection::{project, Projection};
use super::text::{descendant_lines, join_texts, keeps_lines, line_spans, raw_bbox, read_lines, spans};
use super::NAME;
use crate::providers::common::{block_id, derived_for_roles, policy};
use crate::py::{is_int, less, mapping, prefix, sort, strip, Py, Result};
use retainpdf_json::{object, Object, Value};

pub(super) fn raw_path(page_index: usize, path: &str) -> String {
    format!("/pdf_info/{page_index}/{path}")
}

/// 图片路径变成相对 MinerU 包里 `images` 目录的；不安全的给空。
fn relative_image_path(raw: &str) -> String {
    let normalized = strip(raw).replace('\\', "/");
    let mut path = normalized.as_str();
    while let Some(rest) = path.strip_prefix("./") {
        path = rest;
    }
    if path.starts_with('/') || path.contains("://") {
        return String::new();
    }
    let parts: Vec<&str> = path.split('/').filter(|part| !matches!(*part, "" | ".")).collect();
    if parts.contains(&"..") {
        return String::new();
    }
    match parts.as_slice() {
        ["md", "images", rest @ ..] | ["images", rest @ ..] => rest.join("/"),
        all => all.join("/"),
    }
}

/// 片段里的图片、表格：写进元数据，并返回第一份表格 HTML。
fn read_payload(block: &Value, metadata: &mut Object) -> Result<String> {
    let (mut image_paths, mut tables) = (Vec::<String>::new(), Vec::<String>::new());
    for span in descendant_lines(block).into_iter().flat_map(|line| spans(&line["spans"])) {
        for (key, seen) in [("image_path", &mut image_paths), ("html", &mut tables)] {
            let value = span.trimmed(key)?;
            if !value.is_empty() && !seen.contains(&value) {
                seen.push(value);
            }
        }
    }
    if !image_paths.is_empty() {
        let relative = image_paths.iter().map(|path| relative_image_path(path)).filter(|path| !path.is_empty());
        let relative = crate::schema::contract_v1::unique(relative.collect());
        metadata.insert("provider_image_paths", image_paths);
        if let Some(first) = relative.first() {
            metadata.insert("asset_key", first.as_str());
            metadata.insert("asset_keys", relative.clone());
            metadata.insert("asset_kind", "markdown_image");
            metadata.insert("asset_path", first.as_str());
            metadata.insert("asset_paths", relative);
            metadata.insert("asset_resolved", false);
            metadata.insert("asset_resolved_count", 0);
        }
    }
    if !tables.is_empty() {
        metadata.insert("provider_table_html_available", true);
        metadata.insert("provider_table_html_count", tables.len());
        metadata.insert("content_format", "html_table");
    }
    Ok(tables.into_iter().next().unwrap_or_default())
}

/// 块的框；合并子块时把每一行也包进来。
fn block_bbox(block: &Value, with_children: bool) -> Result<Value> {
    let mut boxes: Vec<Bbox> = valid_bbox(&block["bbox"])?.into_iter().collect();
    if with_children {
        for line in descendant_lines(block) {
            boxes.extend(valid_bbox(&line["bbox"])?);
        }
    }
    Ok(union(&boxes).map_or_else(|| raw_bbox(block), |bbox| Value::from(bbox.to_vec())))
}

/// 行、片段超出块一点点（取整误差）的夹回来；完全不相交的不动。
fn clamp_lines(lines: &mut [Value], block_bbox: Option<Bbox>) -> Result<()> {
    for line in lines {
        let own = valid_bbox(&line["bbox"])?;
        let Some(clamped) = own.zip(block_bbox).and_then(|(own, outer)| intersect(own, outer)) else { continue };
        line.set("bbox", clamped.to_vec())?;
        for span in line.get_mut("spans").and_then(Value::as_array_mut).into_iter().flatten() {
            if let Some(inner) = valid_bbox(&span["bbox"])?.and_then(|own| intersect(own, clamped)) {
                span.set("bbox", inner.to_vec())?;
            }
        }
    }
    Ok(())
}

/// 跑到块外面的行，连着的归一组。返回（留在块里的，外面的几组）。
fn split_orphan_lines(lines: Vec<Value>, block_bbox: Option<Bbox>) -> Result<(Vec<Value>, Vec<Vec<Value>>)> {
    let Some(block_bbox) = block_bbox else { return Ok((lines, Vec::new())) };
    let (mut main, mut groups) = (Vec::new(), Vec::<Vec<Value>>::new());
    let mut in_run = false;
    for line in lines {
        let is_orphan = valid_bbox(&line["bbox"])?.is_some_and(|own| intersect(own, block_bbox).is_none());
        match groups.last_mut().filter(|_| in_run && is_orphan) {
            Some(group) => group.push(line),
            None if is_orphan => groups.push(vec![line]),
            None => main.push(line),
        }
        in_run = is_orphan;
    }
    Ok((main, groups))
}

/// 各条记录都一样的部分。
struct Shared<'a> {
    block: &'a Value,
    page_index: usize,
    raw_path: String,
    raw_type: &'a str,
    raw_sub_type: String,
    projection: Projection,
    metadata: Object,
    table_html: String,
}

impl Shared<'_> {
    fn record(&self, order: usize, bbox: Value, lines: Vec<Value>, with_table: bool) -> Value {
        let projection = &self.projection;
        let text = join_texts(&lines, keeps_lines(self.raw_type));
        let segments: Vec<Value> = line_spans(&lines).cloned().collect();
        let mut record = object! {
            "block_id" => block_id(self.page_index, order),
            "page_index" => self.page_index,
            "order" => order,
            "type" => projection.kind,
            "sub_type" => projection.sub_type.as_str(),
            "bbox" => bbox,
            "text" => text.as_str(),
            "lines" => lines,
            "segments" => segments,
            "tags" => projection.tags.clone(),
            "derived" => derived_for_roles(projection.roles),
            "layout_role" => projection.roles.layout,
            "semantic_role" => projection.roles.semantic,
            "structure_role" => projection.roles.structure,
            "policy" => policy(projection.translate, projection.reason.as_str()),
            "metadata" => self.metadata.clone(),
            "source" => object! {
                "provider" => NAME,
                "raw_page_index" => self.page_index,
                "raw_path" => self.raw_path.as_str(),
                "raw_type" => self.raw_type,
                "raw_sub_type" => self.raw_sub_type.as_str(),
                "raw_bbox" => raw_bbox(self.block),
                "raw_text_excerpt" => prefix(&text, 200),
                "raw_unit" => "pt",
                "raw_origin" => "top_left",
            },
        };
        if let (true, Some(record)) = (with_table && self.has_table(), record.as_object_mut()) {
            record.insert("content", object! { "kind" => "table", "table_html" => self.table_html.as_str() });
        }
        record
    }

    fn has_table(&self) -> bool {
        self.projection.kind == "table" && !self.table_html.is_empty()
    }
}

/// 从 `order` 开始编号。行跑出块框的另成几条。
pub(super) fn build_records(
    block: &Value, raw_type: &str, page_index: usize, order: usize, path: &str, with_children: bool,
    group: Option<&Object>,
) -> Result<Vec<Value>> {
    let raw_sub_type = block.label("sub_type")?;
    let keep_lines = keeps_lines(raw_type);
    let mut lines = read_lines(block, with_children, keep_lines)?;
    let projection = project(raw_type, &raw_sub_type, !join_texts(&lines, keep_lines).is_empty());
    let bbox = block_bbox(block, with_children)?;
    let numbers = valid_bbox(&bbox)?;
    clamp_lines(&mut lines, numbers)?;

    let mut metadata = Object::new();
    metadata.insert("raw_index", block["index"].clone());
    metadata.insert("raw_angle", block["angle"].clone());
    metadata.insert("raw_sub_type", raw_sub_type.as_str());
    metadata.insert("parent_block_id", "");
    // 标题才有级别，1 是最高一级。
    let level = &block["level"];
    if is_int(level) && level.as_bool().is_none() {
        metadata.insert("raw_title_level", level.clone());
    }
    let table_html = read_payload(block, &mut metadata)?;
    let recovery = block.get(super::cross_page::RECOVERY_KEY).map(mapping).transpose()?;
    for (key, value) in recovery.into_iter().chain(group).flat_map(Object::iter) {
        metadata.insert(key, value.clone());
    }

    let (main, orphans) = split_orphan_lines(lines, numbers)?;
    let shared =
        Shared { block, page_index, raw_path: raw_path(page_index, path), raw_type, raw_sub_type, projection, metadata, table_html };
    // 表格内容归第一条真有东西的记录：行全跑到外面的空壳不留。
    let main_has_content = !main.is_empty() || shared.has_table();
    let mut records = vec![shared.record(order, bbox, main, main_has_content)];
    for (index, lines) in orphans.into_iter().enumerate() {
        let boxes = lines.iter().map(|line| valid_bbox(&line["bbox"])).collect::<Result<Vec<_>>>()?;
        let boxes: Vec<Bbox> = boxes.into_iter().flatten().collect();
        let bbox = union(&boxes).unwrap_or_default().to_vec().into();
        records.push(shared.record(order + 1 + index, bbox, lines, !main_has_content && index == 0));
    }
    Ok(records)
}

/// 一页最上层的块和它的路径，按 `index` 排；没有 `index` 的放后面。
pub(super) fn page_roots(page: &Value) -> Result<Vec<(&Value, String)>> {
    let mut roots = Vec::new();
    for field in ["para_blocks", "discarded_blocks"] {
        for (index, block) in page.field(field)?.as_array().unwrap_or_default().iter().enumerate() {
            if block.as_object().is_some() {
                let own = &block["index"];
                let key = if is_int(own) { own.clone() } else { Value::from(1_000_000 + roots.len()) };
                roots.push((key, block, format!("{field}/{index}")));
            }
        }
    }
    sort(&mut roots, |a, b| less(&a.0, &b.0))?;
    Ok(roots.into_iter().map(|(_, block, path)| (block, path)).collect())
}
