//! 各家适配器共用的：搭块、搭页、搭文档，写接续提示。
use super::Source;
use crate::py::{float_or_zero, str_or_empty, Error, Py, Result};
use crate::schema::classification::derive_block_class;
use crate::schema::contract_v1::{trimmed_strings, unique};
use crate::schema::defaults::{default_block_derived, normalize_block_continuation_hint};
use crate::schema::version::{DOCUMENT_SCHEMA_NAME, DOCUMENT_SCHEMA_VERSION};
use retainpdf_json::{object, Object, Value};
use std::collections::HashSet;

/// 一个块在文档里的位置：第几页、页里第几个。
pub(crate) type BlockAt = (usize, usize);

pub(crate) fn block_id(page_index: usize, order: usize) -> String {
    format!("p{:03}-b{order:04}", page_index + 1)
}

#[derive(Clone, Copy)]
pub(crate) struct Roles {
    pub layout: &'static str,
    pub semantic: &'static str,
    pub structure: &'static str,
}

/// 适配器从一个原始块读出来的东西。
pub(crate) struct BlockSpec {
    pub page_index: usize,
    pub order: usize,
    pub kind: &'static str,
    pub sub_type: String,
    pub bbox: Value,
    pub content: Object,
    pub text: String,
    pub lines: Value,
    pub segments: Value,
    pub tags: Value,
    pub derived: Value,
    pub roles: Roles,
    pub policy: Value,
    pub provenance: Option<Value>,
    pub metadata: Object,
    pub source: Value,
}

impl BlockSpec {
    pub fn into_record(self) -> Result<Value> {
        let class = derive_block_class(self.kind, self.roles.layout, self.roles.semantic, self.roles.structure);
        let mut record = object! {
            "block_id" => block_id(self.page_index, self.order),
            "page_index" => self.page_index,
            "order" => self.order,
            "type" => self.kind,
            "sub_type" => self.sub_type,
            "bbox" => self.bbox.clone(),
            "text" => self.text,
            "lines" => self.lines,
            "segments" => self.segments,
            "tags" => self.tags,
            "derived" => self.derived,
            "continuation_hint" => normalize_block_continuation_hint(&Value::Null)?,
            "metadata" => self.metadata,
            "source" => self.source,
            "reading_order" => self.order,
            "geometry" => object! { "bbox" => self.bbox },
            "content" => self.content,
            "layout_role" => self.roles.layout,
            "semantic_role" => self.roles.semantic,
            "structure_role" => self.roles.structure,
            "block_class" => class,
            "policy" => self.policy,
        };
        if let Some(provenance) = self.provenance {
            record.set("provenance", provenance)?;
        }
        Ok(record)
    }
}

/// 宽高是原始值，空的当 0。
pub(crate) fn page_record(
    page_index: usize, width: &Value, height: &Value, blocks: Vec<Value>, metadata: Object,
) -> Result<Value> {
    Ok(object! {
        "page_index" => page_index,
        "page" => page_index + 1,
        "width" => float_or_zero(width)?,
        "height" => float_or_zero(height)?,
        "unit" => "pt",
        "blocks" => blocks,
        "metadata" => metadata,
    })
}

/// `derived` 先只有说明，适配器再往里加。
pub(crate) fn document_record(
    source: &Source, provider: &str, raw_file_key: &str, pages: Vec<Value>, notes: &str,
) -> Value {
    object! {
        "schema" => DOCUMENT_SCHEMA_NAME,
        "schema_version" => DOCUMENT_SCHEMA_VERSION,
        "document_id" => source.document_id,
        "doc_id" => source.document_id,
        "source" => object! {
            "provider" => provider,
            "provider_version" => source.provider_version,
            "raw_files" => object! { raw_file_key => source.source_json_path },
        },
        "page_count" => pages.len(),
        "pages" => pages,
        "assets" => object! {},
        "derived" => object! { "notes" => notes },
        "markers" => object! {},
    }
}

pub(crate) fn policy(translate: bool, reason: impl Into<Value>) -> Value {
    object! { "translate" => translate, "translate_reason" => reason }
}

pub(crate) fn derived(role: &str, confidence: f64) -> Value {
    object! { "role" => role, "by" => "provider_rule", "confidence" => confidence }
}

/// MinerU 两种格式按角色记 `derived`。
pub(crate) fn derived_for_roles(roles: Roles) -> Value {
    if roles.layout == "caption" {
        derived("caption", 0.98)
    } else if roles.semantic == "abstract" {
        derived("abstract", 0.98)
    } else if roles.semantic == "reference" {
        derived("reference_entry", 0.98)
    } else {
        default_block_derived()
    }
}

/// 同一段拆在几块里：按顺序写上谁接谁。每块带着自己的阅读顺序。
pub(crate) fn assign_continuation(
    pages: &mut [Value], group_id: &str, blocks: &[(BlockAt, Value)], confidence: f64,
) -> Result<()> {
    let page_count = blocks.iter().map(|((page, _), _)| page).collect::<HashSet<_>>().len();
    let scope = if page_count > 1 { "cross_page" } else { "intra_page" };
    for (index, (at, reading_order)) in blocks.iter().enumerate() {
        let role = match index {
            _ if blocks.len() == 1 => "single",
            0 => "head",
            _ if index + 1 == blocks.len() => "tail",
            _ => "middle",
        };
        let hint = normalize_block_continuation_hint(&object! {
            "source" => "provider",
            "group_id" => group_id,
            "role" => role,
            "scope" => scope,
            "reading_order" => reading_order.clone(),
            "confidence" => confidence,
        })?;
        if let Some(block) = block_mut(pages, *at) {
            block.set("continuation_hint", hint)?;
        }
    }
    Ok(())
}

pub(crate) fn block_mut(pages: &mut [Value], (page, order): BlockAt) -> Option<&mut Value> {
    pages.get_mut(page)?.get_mut("blocks")?.as_array_mut()?.get_mut(order)
}

/// 图和它的说明块（图注、脚注）共用的图片字段。
pub(crate) const ASSET_METADATA_KEYS: [&str; 7] = [
    "asset_key",
    "asset_keys",
    "asset_kind",
    "asset_path",
    "asset_paths",
    "asset_resolved",
    "asset_resolved_count",
];

/// 列表里加上还没有的几项；原来的去空白、去空，都去重。
pub(crate) fn append_unique(target: &mut Object, key: &str, additions: &[&str]) {
    let mut all = target.get(key).map(trimmed_strings).unwrap_or_default();
    all.extend(additions.iter().map(|text| (*text).to_owned()));
    target.insert(key, unique(all));
}

/// `x[key] = str(x.get(key, "") or text)`
pub(crate) fn keep_or_set(target: &mut Object, key: &str, text: &str) {
    let old = target.get(key).map(str_or_empty).filter(|old| !old.is_empty());
    let value = old.map_or_else(|| text.to_owned(), |old| old.into_owned());
    target.insert(key, value);
}

/// `block.setdefault(key, {})`
pub(crate) fn sub_dict<'a>(block: &'a mut Value, key: &str) -> Result<&'a mut Object> {
    let block = block.object_mut()?;
    if !block.contains_key(key) {
        block.insert(key, object! {});
    }
    block.get_mut(key).map_or_else(|| Err(Error::key(key)), Py::object_mut)
}

/// `block.setdefault("content", {})`，并补上 `kind`。
pub(crate) fn content_mut<'a>(block: &'a mut Value, default_kind: &str) -> Result<&'a mut Object> {
    let kind = block.find("type")?.cloned().unwrap_or_else(|| default_kind.into());
    let content = sub_dict(block, "content")?;
    if !content.contains_key("kind") {
        content.insert("kind", kind);
    }
    Ok(content)
}
