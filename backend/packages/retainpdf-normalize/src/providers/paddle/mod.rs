//! PaddleOCR（PP-StructureV3、PaddleOCR-VL）的 `layoutParsingResults`。
mod assets;
mod block;
mod body_repair;
pub(super) mod captions;
pub(super) mod columns;
mod continuation;
mod entities;
mod geometry;
mod kinds;
pub(super) mod page;

use super::common::document_record;
use super::Source;
use crate::py::{item, items_or_empty, or_empty, truthy, Py, Result};
use crate::schema::defaults::dict_field;
use retainpdf_json::{Object, Value};

pub(super) const NAME: &str = "paddle";

pub(super) fn detect(payload: &Value) -> Result<bool> {
    Ok(payload["layoutParsingResults"].as_array().is_some() && payload["dataInfo"].as_object().is_some())
}

/// 逐行结果拼起来的，页信息可能不全：对不上就不用，免得把别的页的尺寸安上去。
fn page_info_is_complete(payload: &Value, pages_meta: &Value) -> Result<bool> {
    let meta = payload.child("_meta")?;
    if meta.field("dataInfoComplete")?.as_bool() == Some(false) {
        return Ok(false);
    }
    if meta.label("source")? != "paddle_jsonl" {
        return Ok(true);
    }
    let count = |value: &Value| if truthy(value) { value.as_array().map(<[Value]>::len) } else { Some(0) };
    let counts = (count(payload.field("layoutParsingResults")?), count(pages_meta));
    Ok(!matches!(counts, (Some(results), Some(metas)) if results != metas))
}

pub(super) fn build(source: Source) -> Result<Value> {
    let payload = source.payload;
    let empty = Value::Array(Vec::new());
    let pages_meta = payload.child("dataInfo")?.field("pages")?;
    let is_complete = page_info_is_complete(payload, pages_meta)?;
    let list_or_empty = |value| if truthy(value) { value } else { &empty };
    let pages_meta = if is_complete { list_or_empty(pages_meta) } else { &empty };
    let images = list_or_empty(payload.field("preprocessedImages")?);

    let mut pages = Vec::new();
    for (index, page) in items_or_empty(payload.field("layoutParsingResults")?)?.iter().enumerate() {
        let meta = Some(item(pages_meta, index)?).filter(|meta| meta.as_object().is_some());
        let meta = meta.unwrap_or_else(|| Object::new().into());
        pages.push(page::read(or_empty(page), index, &meta, &item(images, index)?)?);
    }
    continuation::assign(&mut pages)?;
    captions::attach_adjacent(&mut pages)?;
    let signals = columns::summarize(&pages, NAME)?;
    let mut document =
        document_record(&source, NAME, "source_json", pages, "Adapted from PaddleOCR layoutParsingResults payload.");
    add_provider_info(&mut document, payload, signals, "dataInfo")?;
    Ok(document)
}

/// 分栏情况，和服务商自己的说明（`pages` 已经在各页里）。
pub(super) fn add_provider_info(document: &mut Value, payload: &Value, signals: Value, info_key: &str) -> Result<()> {
    let derived = super::common::sub_dict(document, "derived")?;
    derived.insert("provider_signals", signals);
    derived.insert("provider_payload_meta", dict_field(payload, "_meta")?);
    let mut info = dict_field(payload, info_key)?;
    info.remove("pages");
    derived.insert("provider_data_info", info);
    Ok(())
}
