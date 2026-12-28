//! OCR 出来的一块 → 译文文件里的一条记录；重跑时把记录和新的 OCR 结果对齐。
use super::policy::mark_policy_skip;
use super::protect::{protect_segment_formulas, protected_map_from_formula_map, re_protect_restored_formulas};
use crate::value::{first_text, get_or, put};
use retainpdf_blocks::hints::{continuation_hint, BodyRepair};
use retainpdf_blocks::items::TextItem;
use retainpdf_blocks::Block;
use retainpdf_json::{object, Object, Value};
use retainpdf_py::{eq, or_empty, strip, truthy, Py, Result};

const DIRECT_TYPST: &str = "direct_typst";
const CONTRACT_FIELDS: &[&str] = &[
    "block_kind", "block_class", "layout_role", "semantic_role", "structure_role", "policy_translate", "asset_id", "reading_order",
    "raw_block_type", "normalized_sub_type",
];
const SOURCE_FIELDS: &[&str] = &["bbox", "source_text", "source_line_texts", "text_flow", "toc_entries", "lines", "metadata"];

/// 块的语义，读的一方都靠它们。
fn contract_fields(item: &TextItem) -> Result<Object> {
    let mut block_class = item.block_class.clone();
    if block_class.is_empty() {
        block_class = Block::of(&object! {
            "block_kind" => item.kind.as_str(), "layout_role" => item.layout_role.as_str(),
            "semantic_role" => item.semantic_role.as_str(), "structure_role" => item.structure_role.as_str(),
            "normalized_sub_type" => item.normalized_sub_type.as_str(),
        })?
        .class()
        .into();
    }
    let label = |text: &str| Value::from(strip(text).to_lowercase());
    let raw_type = if item.raw_block_type.is_empty() { &item.kind } else { &item.raw_block_type };
    let values = [
        label(&item.kind), label(&block_class), label(&item.layout_role), label(&item.semantic_role), label(&item.structure_role),
        item.policy_translate.into(), strip(&item.asset_id).into(), item.reading_order.into(), label(raw_type),
        label(&item.normalized_sub_type),
    ];
    Ok(CONTRACT_FIELDS.iter().copied().zip(values).collect())
}

/// 接着上一块还是下一块，OCR 给的提示。
fn continuation_fields(metadata: &Value) -> Result<Object> {
    let hint = continuation_hint(or_empty(metadata).field("continuation_hint")?)?;
    Ok([
        ("ocr_continuation_source", "source"),
        ("ocr_continuation_group_id", "group_id"),
        ("ocr_continuation_role", "role"),
        ("ocr_continuation_scope", "scope"),
        ("ocr_continuation_reading_order", "reading_order"),
        ("ocr_continuation_confidence", "confidence"),
    ]
    .into_iter()
    .map(|(name, key)| (name, hint[key].clone()))
    .collect())
}

/// OCR 觉得版面有问题的地方。元数据里的名字有没有 `provider_` 前缀都认。
fn warning_fields(metadata: &Value) -> Result<Object> {
    let metadata = or_empty(metadata);
    let named = |name: &str| metadata.find(&name["provider_".len()..])?.map_or_else(|| metadata.field(name), Ok);
    let flag = |name: &'static str| Ok((name, Value::Bool(truthy(named(name)?))));
    let text = |name: &'static str| Ok((name, Value::from(retainpdf_py::str_or_empty(named(name)?).into_owned())));
    let repair = BodyRepair::of(metadata)?;
    [
        flag("provider_cross_column_merge_suspected"),
        flag("provider_reading_order_unreliable"),
        flag("provider_structure_unreliable"),
        flag("provider_text_missing_but_bbox_present"),
        flag("provider_peer_block_absorbed_text"),
        Ok(("provider_body_repair_applied", repair.applied.into())),
        Ok(("provider_body_repair_role", repair.role.into())),
        text("provider_body_repair_strategy"),
        Ok(("provider_suspected_peer_block_id", repair.peer_block_id.into())),
        flag("provider_continuation_suppressed"),
        text("provider_continuation_suppressed_reason"),
        text("provider_column_layout_mode"),
        text("provider_column_index_guess"),
    ]
    .into_iter()
    .collect()
}

/// 不翻的原因，空串是要翻。标签和 `skip_reason` 写的都是它。
fn skip_reason(item: &TextItem, contract: &Object) -> Result<String> {
    let with = |head: Object| -> Value { head.iter().chain(contract.iter()).map(|(key, value)| (key, value.clone())).collect::<Object>().into() };
    let payload = with([("block_type", Value::from(item.kind.as_str())), ("metadata", item.metadata.clone())].into_iter().collect());
    let block = Block::of(&payload)?;
    let mut legacy = Object::new();
    legacy.insert("block_type", item.kind.as_str());
    for (key, value) in or_empty(&item.metadata).as_object().into_iter().flat_map(Object::iter) {
        legacy.insert(key, value.clone());
    }
    let kind = block.own_kind();
    let is_algorithm = block.is_algorithm_like()? || Block::of(&legacy.into())?.is_algorithm_like()?;
    Ok(if is_algorithm {
        "skip_algorithm".into()
    } else if contract.get("semantic_role").and_then(Value::as_str) == Some("reference") {
        "skip_reference_zone".into()
    } else if kind == "image" {
        "skip_image_body".into()
    } else if kind == "table" {
        "skip_table_body".into()
    } else if kind == "code" {
        "code".into()
    } else if block.policy_translate().unwrap_or(kind == "text" && block.is_plain_bodylike()) {
        String::new()
    } else if kind.is_empty() {
        "skip_non_body_text".into()
    } else {
        format!("skip_{kind}")
    })
}

/// 新的一条记录，译文都是空的。
pub fn build_translation_record(item: &TextItem, math_mode: &str) -> Result<Value> {
    let contract = contract_fields(item)?;
    let skip = skip_reason(item, &contract)?;
    let (source, formula_map, protected_map) = if math_mode == DIRECT_TYPST {
        (item.text.clone(), Vec::new(), Vec::new())
    } else {
        protect_segment_formulas(&item.segments)?
    };
    let mut record = Object::new();
    let mut extend = |fields: Object| {
        for (key, value) in fields.iter() {
            record.insert(key, value.clone());
        }
    };
    let fields = |value: Value| retainpdf_py::dict(&value);
    extend(fields(object! {
        "item_id" => item.item_id.as_str(),
        "page_idx" => item.page_idx as i64,
        "block_idx" => item.block_idx as i64,
        "block_type" => item.kind.as_str(),
    })?);
    extend(contract);
    extend(fields(object! {
        "bbox" => item.bbox.clone(),
        "source_text" => item.text.as_str(),
        "source_line_texts" => item.line_texts.clone(),
        "text_flow" => if item.text_flow.is_empty() { "flow" } else { item.text_flow.as_str() },
        "toc_entries" => item.toc_entries.clone(),
        "lines" => item.lines.clone(),
        "metadata" => item.metadata.clone(),
    })?);
    extend(continuation_fields(&item.metadata)?);
    extend(warning_fields(&item.metadata)?);
    extend(fields(object! {
        "layout_mode" => "",
        "layout_split_x" => 0.0,
        "layout_zone" => "",
        "layout_zone_rank" => -1,
        "layout_zone_size" => 0,
        "layout_boundary_role" => "",
        "math_mode" => math_mode,
        "protected_source_text" => source.as_str(),
        "mixed_original_protected_source_text" => source.as_str(),
        "formula_map" => formula_map.clone(),
        "protected_map" => protected_map.clone(),
        "classification_label" => skip.as_str(),
        "should_translate" => skip.is_empty(),
        "skip_reason" => skip.as_str(),
        "mixed_literal_action" => "",
        "mixed_literal_prefix" => "",
        "translation_unit_id" => item.item_id.as_str(),
        "translation_unit_kind" => "single",
        "translation_unit_member_ids" => vec![item.item_id.as_str()],
        "translation_unit_protected_source_text" => source,
        "translation_unit_formula_map" => formula_map,
        "translation_unit_protected_map" => protected_map,
        "translation_unit_protected_translated_text" => "",
        "translation_unit_translated_text" => "",
        "translation_group_id" => "",
        "translation_group_kind" => "",
        "translation_group_strategy" => "",
        "protected_translated_text" => "",
        "translated_text" => "",
        "continuation_group" => "",
        "continuation_prev_text" => "",
        "continuation_next_text" => "",
        "continuation_decision" => "",
        "continuation_candidate_prev_id" => "",
        "continuation_candidate_next_id" => "",
        "group_protected_source_text" => "",
        "group_formula_map" => Vec::<Value>::new(),
        "group_protected_map" => Vec::<Value>::new(),
        "group_protected_translated_text" => "",
        "group_translated_text" => "",
        "final_status" => "",
        "translation_diagnostics" => object! {},
    })?);
    Ok(record.into())
}

/// 已有的记录和新的 OCR 结果对齐，译文、分组不动。返回变了没有。
pub(super) fn sync_translation_record(record: &mut Value, item: &TextItem, math_mode: &str) -> Result<bool> {
    let before = record.clone();
    let fresh = build_translation_record(item, math_mode)?;
    let copy = |record: &mut Value, keys: &[&str]| keys.iter().try_for_each(|key| put(record, key, fresh[*key].clone()).map(drop));
    let fill = |record: &mut Value, keys: &[&str]| keys.iter().try_for_each(|key| set_default(record, key, fresh[*key].clone()));
    let continuation = continuation_fields(&item.metadata)?;
    let warnings = warning_fields(&item.metadata)?;
    let hints: Vec<&str> = continuation.iter().chain(warnings.iter()).map(|(key, _)| key).collect();

    copy(record, CONTRACT_FIELDS)?;
    copy(record, SOURCE_FIELDS)?;
    // 很老的记录，缺的字段补上。
    let is_old = ["protected_source_text", "formula_map", "protected_translated_text"].iter().any(|key| record.get(key).is_none());
    if is_old {
        copy(record, &hints)?;
        for key in ["math_mode", "protected_source_text", "formula_map", "protected_map"] {
            record.set(key, fresh[key].clone())?;
        }
        fill(record, &[
            "classification_label", "should_translate", "protected_translated_text", "continuation_group", "continuation_prev_text",
            "continuation_next_text", "group_protected_source_text", "group_formula_map", "group_protected_translated_text",
            "group_translated_text",
        ])?;
    }
    copy(record, &["math_mode"])?;
    if math_mode == DIRECT_TYPST {
        // 组里的块，`translation_unit_*` 是整组的原文；自己的原文没变就不动它。
        let is_source_changed = put(record, "protected_source_text", item.text.as_str())?;
        copy(record, &["mixed_original_protected_source_text", "formula_map", "protected_map"])?;
        if is_source_changed || record.text("translation_unit_kind")? != "group" {
            let keys =
                ["translation_unit_protected_source_text", "translation_unit_formula_map", "translation_unit_protected_map"];
            copy(record, &keys)?;
        }
    }
    fill(record, &["classification_label"])?;
    let source = record.field("protected_source_text")?.clone();
    set_default(record, "mixed_original_protected_source_text", source.clone())?;
    fill(record, &[
        "mixed_literal_action", "mixed_literal_prefix", "layout_mode", "layout_split_x", "layout_zone", "layout_zone_rank",
        "layout_zone_size", "layout_boundary_role",
    ])?;
    copy(record, &hints)?;
    fill(record, &["should_translate", "skip_reason"])?;
    let skip = fresh.text("skip_reason")?;
    if !skip.is_empty() {
        mark_policy_skip(record, &skip, &skip)?;
    }
    let item_id = get_or(record, "item_id", item.item_id.as_str())?;
    let formula_map = record.field("formula_map")?.clone();
    set_default(record, "translation_unit_id", item_id.clone())?;
    fill(record, &["translation_unit_kind"])?;
    set_default(record, "translation_unit_member_ids", Value::Array(vec![item_id]))?;
    set_default(record, "translation_unit_protected_source_text", source)?;
    set_default(record, "translation_unit_formula_map", formula_map.clone())?;
    if record.get("protected_map").is_none() {
        record.set("protected_map", protected_map_from_formula_map(&formula_map)?)?;
    }
    let protected_map = record.field("protected_map")?.clone();
    set_default(record, "translation_unit_protected_map", protected_map)?;
    fill(record, &[
        "translation_unit_protected_translated_text", "translation_unit_translated_text", "translation_group_id",
        "translation_group_kind", "translation_group_strategy", "continuation_group", "continuation_prev_text",
        "continuation_next_text", "continuation_decision", "continuation_candidate_prev_id", "continuation_candidate_next_id",
        "group_protected_source_text", "group_formula_map", "group_protected_map", "group_protected_translated_text",
        "group_translated_text", "final_status", "translation_diagnostics",
    ])?;
    if !truthy(record.field("protected_translated_text")?) && truthy(record.field("translated_text")?) {
        let text = re_protect_restored_formulas(&first_text(record, &["translated_text"])?, &formula_map)?;
        record.set("protected_translated_text", text)?;
    }
    Ok(!eq(&before, record))
}

fn set_default(record: &mut Value, key: &str, value: Value) -> Result<()> {
    if record.find(key)?.is_none() {
        record.set(key, value)?;
    }
    Ok(())
}
