//! 调试索引 `translation_debug_index.json`：每块一条，够在前端找出哪块为什么没译好。
use super::summary::{labels, preview, raw_excerpt};
use crate::item::should_translate;
use crate::value::first_text;
use crate::Pages;
use retainpdf_blocks::Block;
use retainpdf_json::{object, Object, Value};
use retainpdf_py::{dict, int, truthy, Py, Result};
use retainpdf_stage_base::io::{save_json, Layout};
use std::path::Path;

pub fn write_translation_debug_index(path: &Path, pages: &Pages) -> Result<Value> {
    let mut items = Vec::new();
    for (page_idx, page) in pages {
        for item in page {
            items.push(entry(item, *page_idx)?);
        }
    }
    let index = object! { "schema" => "translation_debug_index_v1", "schema_version" => 1, "items" => items };
    save_json(path, &index, Layout::Indent(2))?;
    Ok(index)
}

fn entry(item: &Value, page_idx: i64) -> Result<Value> {
    let diagnostics = Value::from(dict(item.field("translation_diagnostics")?)?);
    let block = Block::of(item)?;
    let own = |key: &str| Ok::<_, retainpdf_py::Error>(item.text(key)?.into_owned());
    let noted = |keys: &[&str]| first_text(&diagnostics, keys);
    let or = |text: String, fallback: &str| if text.is_empty() { own(fallback) } else { Ok(text) };
    // 0 也换成备用的：块号是 0 时写的是 -1，和 Python 写的一样。
    let number = |key: &str, fallback: i64| match item.field(key)? {
        value if truthy(value) => int(value),
        _ => Ok(Value::Int(fallback)),
    };
    let errors = diagnostics.children("error_trace")?;
    let final_status = own("final_status")?;
    Ok(object! {
        "item_id" => own("item_id")?,
        "page_idx" => number("page_idx", page_idx)?,
        "block_idx" => number("block_idx", -1)?,
        "block_type" => own("block_type")?,
        "block_kind" => block.own_kind(),
        "layout_role" => block.own_layout_role(),
        "semantic_role" => block.own_semantic_role(),
        "structure_role" => block.own_structure_role(),
        "math_mode" => own("math_mode")?,
        "continuation_group" => own("continuation_group")?,
        "classification_label" => own("classification_label")?,
        "should_translate" => should_translate(item)?,
        "skip_reason" => own("skip_reason")?,
        "final_status" => if final_status.is_empty() { noted(&["final_status"])? } else { final_status },
        "source_preview" => preview(&item.text("source_text")?, 220),
        "translated_preview" => preview(&item.text("translated_text")?, 220),
        "route_path" => labels(diagnostics.children("route_path")?.iter().cloned()),
        "fallback_to" => noted(&["fallback_to"])?,
        "degradation_reason" => noted(&["degradation_reason"])?,
        "provider" => noted(&["provider", "provider_family"])?,
        "prompt_mode" => or(noted(&["prompt_mode"])?, "math_mode")?,
        "request_label" => noted(&["request_label"])?,
        "raw_excerpt" => raw_excerpt(&diagnostics)?,
        "error_types" => labels(errors.iter().filter_map(|error| error.get("type")).cloned()),
        "term_scope" => diagnostics.field("term_scope")?.as_object().cloned().unwrap_or_else(Object::new),
    })
}
