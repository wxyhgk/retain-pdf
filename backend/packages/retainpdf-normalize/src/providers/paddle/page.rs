//! Paddle 的一页：先看整页（分类、分栏、修复），再逐块读，最后写页的说明。
use super::block;
use super::body_repair::{repair, Repair};
use super::columns::{analyze, page_side, ColumnSignals};
use super::geometry::{bits, Bbox};
use super::kinds::{classify, Kind};
use crate::passes::normalize::normalize_polygon;
use crate::passes::repeated_text::collapse_repeated_blocks;
use crate::providers::common::page_record;
use crate::py::{dict, float_or_zero, int_or, items_or_empty, truthy, Py, Result};
use crate::schema::defaults::dict_field;
use retainpdf_json::{array, object, Object, Value};
use std::collections::BTreeMap;

pub(super) struct LayoutBox<'a> {
    pub bbox: Bbox,
    pub raw: &'a Value,
}

pub(super) struct Page<'a> {
    pub index: usize,
    /// 原始块。连着重复的字已经收掉，修复过的已经改好。
    pub blocks: Vec<Value>,
    pub kinds: Vec<Kind>,
    pub layout_boxes: Vec<LayoutBox<'a>>,
    pub markdown_text: String,
    pub images: Object,
    pub columns: ColumnSignals,
    pub repair: Repair,
    /// 收掉重复字的记录。
    pub collapsed: BTreeMap<usize, Object>,
}

/// 框一样的只留最后一个（位置是第一个的）。
fn read_layout_boxes(raw_boxes: &[Value]) -> Result<Vec<LayoutBox<'_>>> {
    let mut out: Vec<LayoutBox> = Vec::new();
    let mut index_of = std::collections::HashMap::new();
    for raw in raw_boxes {
        let Some([a, b, c, d]) = raw.field("coordinate")?.as_array() else { continue };
        let bbox = [float_or_zero(a)?, float_or_zero(b)?, float_or_zero(c)?, float_or_zero(d)?];
        let index = *index_of.entry(bits(bbox)).or_insert(out.len());
        match out.get_mut(index) {
            Some(slot) => *slot = LayoutBox { bbox, raw },
            None => out.push(LayoutBox { bbox, raw }),
        }
    }
    Ok(out)
}

/// `page_meta` 要是 dict。GLM 的页改成同样的形状以后也走这里。
pub(in crate::providers) fn read(
    payload: &Value, index: usize, page_meta: &Value, preprocessed_image: &Value,
) -> Result<Value> {
    let pruned = payload.child("prunedResult")?;
    let raw_blocks = pruned.field("parsing_res_list")?;
    let (mut blocks, collapsed) =
        if truthy(raw_blocks) { collapse_repeated_blocks(raw_blocks)? } else { Default::default() };
    let raw_boxes = pruned.child("layout_det_res")?.children("boxes")?;
    let layout_boxes = read_layout_boxes(&raw_boxes)?;
    let markdown = payload.child("markdown")?;
    let markdown_text = markdown.text("text")?.into_owned();
    let images = dict_field(markdown, "images")?;
    let mut kinds = classify(&blocks)?;
    let width = page_side(page_meta, pruned, "width")?;
    let mut columns = analyze(&blocks, width)?;
    let mut repaired = Repair::default();
    if truthy(Value::from(dict_field(pruned, "model_settings")?).field("enable_body_repair")?) {
        repaired = repair(&mut blocks, &columns)?;
        kinds = classify(&blocks)?;
        columns = analyze(&blocks, width)?;
    }
    let page =
        Page { index, blocks, kinds, layout_boxes, markdown_text, images, columns, repair: repaired, collapsed };
    let records = (0..page.blocks.len()).map(|order| block::read(&page, order)).collect::<Result<Vec<_>>>()?;
    let metadata = page_metadata(&page, payload, pruned, &raw_boxes, page_meta, preprocessed_image, &records)?;
    let height = page_side(page_meta, pruned, "height")?;
    page_record(index, &width.into(), &height.into(), records, metadata)
}

fn page_metadata(
    page: &Page, payload: &Value, pruned: &Value, raw_boxes: &[Value], page_meta: &Value, preprocessed_image: &Value,
    records: &[Value],
) -> Result<Object> {
    let cli = Value::from(dict_field(payload, "_cli")?);
    let ids_where = |wanted: &dyn Fn(usize, &Value) -> bool| -> Vec<Value> {
        let records = records.iter().enumerate().filter(|(order, record)| wanted(*order, record));
        records.map(|(_, record)| record["block_id"].clone()).collect()
    };
    let ids_with = |key: &str| ids_where(&|_, record| truthy(&record["metadata"][key]));
    let image_path = |key: &str| format!("md/images/page-{}/{}", page.index + 1, key.trim_start_matches('/'));

    let mut out = Object::new();
    out.insert("input_image", payload.text("inputImage")?.into_owned());
    out.insert("preprocessed_image", crate::py::str_or_empty(preprocessed_image).into_owned());
    out.insert("raw_unit", "px");
    out.insert("provider_page_count", int_or(pruned.field("page_count")?, 0)?);
    out.insert("provider_page_meta", dict(page_meta)?);
    out.insert("model_settings", dict_field(pruned, "model_settings")?);
    out.insert(
        "markdown",
        object! {
            "text" => page.markdown_text.as_str(),
            "text_length" => page.markdown_text.chars().count(),
            "images" => page.images.iter().map(|(key, _)| (key, image_path(key))).collect::<Object>(),
        },
    );
    out.insert("output_images", dict_field(payload, "outputImages")?);
    out.insert("provider_transport", cli.text("transport")?.into_owned());
    out.insert("geometry_precision", cli.text("geometry_precision")?.into_owned());
    out.insert("column_layout_mode", page.columns.mode);
    out.insert("column_split_x", page.columns.split_x);
    out.insert("suspected_cross_column_merge_block_count", page.columns.suspected.len());
    out.insert("suspected_block_ids", ids_where(&|order, _| page.columns.suspected.contains(&order)));
    out.insert("layout_det_res", layout_boxes_record(raw_boxes)?);

    let missing = ids_with("provider_text_missing_but_bbox_present");
    out.insert("text_missing_but_bbox_present_count", missing.len());
    out.insert("text_missing_but_bbox_present_block_ids", missing);
    let absorbed = ids_with("provider_peer_block_absorbed_text");
    out.insert("peer_block_absorbed_text_count", absorbed.len());
    out.insert("peer_block_absorbed_text_block_ids", absorbed);
    out.insert("body_repair_pair_count", page.repair.pairs.len());
    out.insert("body_repair_block_count", page.repair.applied_count());
    out.insert("body_repair_pairs", page.repair.pairs.clone());
    out.insert("body_repair_block_ids", ids_with("provider_body_repair_applied"));
    Ok(out)
}

fn layout_boxes_record(raw_boxes: &[Value]) -> Result<Value> {
    let mut boxes = Vec::new();
    for raw in raw_boxes {
        let coordinate = raw.field("coordinate")?;
        let coordinate: Value = if truthy(coordinate) {
            let numbers = items_or_empty(coordinate)?.iter().map(float_or_zero).collect::<Result<Vec<_>>>()?;
            numbers.into_iter().take(4).collect()
        } else {
            array![0.0, 0.0, 0.0, 0.0]
        };
        boxes.push(object! {
            "label" => raw.text("label")?.into_owned(),
            "cls_id" => raw["cls_id"].clone(),
            "score" => raw["score"].clone(),
            "order" => raw["order"].clone(),
            "coordinate" => coordinate,
            "polygon_points" => normalize_polygon(&raw["polygon_points"])?,
        });
    }
    Ok(object! { "box_count" => boxes.len(), "boxes" => boxes })
}
