//! 按名字调这个包的函数，`tests/python_cases.rs` 用它的分发。直接运行时标准输入每行 `[函数, 参数…]`，每行回结果；报错回 `{"error": [类型, 文字]}`。
use retainpdf_blocks::{document, hints, items, text_flow, Block};
use retainpdf_json::{array, object, to_string, Style, Value};
use retainpdf_py::{Error, Result};
use std::io::{self, BufRead, Write};

fn result<T: Into<Value>>(value: Result<T>) -> Value {
    value.map_or_else(|Error { kind, message }| object! { "error" => array![kind, message] }, Into::into)
}

fn semantics(item: &Value) -> Result<Value> {
    let block = Block::of(item)?;
    Ok(array![
        array![block.kind(), block.class(), block.layout_role(), block.semantic_role(), block.structure_role(), block.policy_translate()],
        array![block.own_kind(), block.own_raw_type(), block.own_layout_role(), block.own_semantic_role(), block.own_structure_role(), block.own_role()],
        array![
            block.is_caption_like(), block.is_footnote_like(), block.is_reference_entry(), result(block.is_reference_entry_or_legacy()),
            block.is_reference_heading(), result(block.is_algorithm_like()), block.is_title_like(), block.is_metadata_like(),
            block.is_textual(), block.is_plain_text(), block.is_plain_bodylike(),
        ],
        array![
            block.has_role(), block.role_values()?.into_iter().collect::<Value>(), result(block.is_document_title()),
            result(block.is_rendered_reference_entry()), block.is_bodylike(), result(block.is_rendered_plain_text()),
            result(block.is_rendered_plain_bodylike()), block.label(),
        ],
        array![result(block.sub_type()), block.tags()?.into_iter().collect::<Value>(), result(block.has_skip_translation_tag())],
    ])
}

fn repair(item: &Value) -> Result<Value> {
    let repair = hints::BodyRepair::of(item)?;
    Ok(array![repair.applied, repair.role, repair.peer_block_id])
}

fn reader(block: &Value) -> Value {
    array![
        result(document::raw_type(block)),
        result(document::bbox(block)),
        result(document::text(block).map(|text| text.into_owned())),
        result(document::line_texts(block)),
        result(document::text_flow(block)),
        result(document::toc_entries(block).map(<[Value]>::to_vec)),
        result(document::kind(block)),
        result(document::asset_id(block)),
        result(document::reading_order(block)),
        result(document::policy_translate(block)),
    ]
}

fn extracted(data: &Value, page: usize) -> Result<Value> {
    Ok(items::extract_text_items(data, page)?
        .into_iter()
        .map(|item| {
            object! {
                "item_id" => item.item_id, "page_idx" => item.page_idx, "block_idx" => item.block_idx,
                "block_type" => item.kind.as_str(), "bbox" => item.bbox, "text" => item.text, "segments" => item.segments,
                "lines" => item.lines, "line_texts" => item.line_texts, "text_flow" => item.text_flow,
                "toc_entries" => item.toc_entries, "metadata" => item.metadata, "block_kind" => item.kind,
                "block_class" => item.block_class, "layout_role" => item.layout_role, "semantic_role" => item.semantic_role,
                "structure_role" => item.structure_role, "policy_translate" => item.policy_translate, "asset_id" => item.asset_id,
                "reading_order" => item.reading_order, "raw_block_type" => item.raw_block_type,
                "normalized_sub_type" => item.normalized_sub_type,
            }
        })
        .collect())
}

fn call(name: &str, a: &Value, b: &Value) -> Value {
    match name {
        "semantics" => result(semantics(a)),
        "repair" => result(repair(a)),
        "hint" => result(hints::continuation_hint(a)),
        "reader" => reader(a),
        "flow" => array![
            result(text_flow::classify_text_flow(a.as_str().unwrap_or_default(), b)),
            result(text_flow::line_texts_from_lines(b)),
        ],
        "items" => result(extracted(a, b.as_i64().unwrap_or(0) as usize)),
        _ => panic!("没有 {name}"),
    }
}

pub fn answer(request: &Value) -> Value {
    call(request[0].as_str().unwrap_or_default(), &request[1], &request[2])
}

fn main() -> io::Result<()> {
    let mut out = io::BufWriter::new(io::stdout().lock());
    for line in io::stdin().lock().lines() {
        let request = retainpdf_json::parse(&line?).expect("不是 JSON");
        writeln!(out, "{}", to_string(&answer(&request), &Style::default()))?;
    }
    out.flush()
}
