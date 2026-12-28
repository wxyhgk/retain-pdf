//! Paddle 的一个原始块 → 块记录。
use super::assets;
use super::geometry::{bits, Bbox};
use super::kinds::normalized;
use super::page::Page;
use super::NAME;
use crate::passes::estimated_lines::{build_lines, build_segments, tighten_text_bbox};
use crate::passes::normalize::{inherit_missing_segment_bboxes, normalize_bbox, normalize_polygon};
use crate::passes::toc::build_toc_entries;
use crate::providers::common::{block_id, BlockSpec};
use crate::py::{filled_lines, float, float_or_zero, is_number, items, prefix, squeeze, str_or_empty, truthy, Py, Result};
use crate::schema::text_flow::{classify_text_flow_for_role, explicit_or_line_texts, TEXT_FLOW_PRESERVE_LINES};
use retainpdf_json::{object, Object, Value};
use retainpdf_regex::regex;

pub(super) fn read(page: &Page, order: usize) -> Result<Value> {
    let block = &page.blocks[order];
    let kind = &page.kinds[order];
    let raw_label = block.text("block_label")?.into_owned();
    let label = normalized(&raw_label);
    let raw_bbox = normalize_bbox(block.field("block_bbox")?)?;
    let text = block.trimmed("block_content")?;
    let bbox = tighten_text_bbox(&raw_bbox, &text, kind.kind, kind.sub_type)?;
    let mut segments = build_segments(&text, &raw_label)?;
    let formula_trace = place_inline_formulas(&mut segments, &bbox, page)?;
    let mut lines = build_lines(&bbox, &segments, &text, &raw_label, kind.kind, kind.sub_type)?;
    inherit_missing_segment_bboxes(&bbox, &mut segments, &mut lines)?;
    let lines = Value::from(lines);
    let line_texts = explicit_or_line_texts(&text, &lines)?;
    let mut metadata = read_metadata(page, order, &label, &raw_bbox, &text)?;
    for (key, value) in formula_trace {
        metadata.insert(key, value);
    }

    let roles = kind.roles(&label);
    let policy = kind.policy(&label);
    let text_flow = classify_text_flow_for_role(&text, &lines, roles.semantic, roles.structure)?;
    let is_toc = kind.sub_type == "table_of_contents";
    let toc_entries = if is_toc { build_toc_entries(&lines, &line_texts)? } else { Vec::new() };
    metadata.insert("structure_role", roles.structure);
    metadata.insert("layout_role", roles.layout);
    metadata.insert("semantic_role", roles.semantic);
    metadata.insert("policy_translate", policy["translate"].clone());

    let mut content = Object::new();
    content.insert("kind", kind.kind);
    content.insert("text", text.as_str());
    if !line_texts.is_empty() {
        content.insert("line_texts", line_texts);
        content.insert("text_flow", if toc_entries.is_empty() { text_flow } else { TEXT_FLOW_PRESERVE_LINES });
    }
    if !toc_entries.is_empty() {
        content.insert("toc_entries", toc_entries);
    }
    let raw_path = format!("/layoutParsingResults/{}/prunedResult/parsing_res_list/{order}", page.index);
    BlockSpec {
        page_index: page.index,
        order,
        kind: kind.kind,
        sub_type: kind.sub_type.into(),
        bbox,
        content,
        lines,
        segments: segments.into(),
        tags: kind.tags.iter().copied().collect(),
        derived: kind.derived(&label),
        roles,
        policy,
        // 来源记服务商给的框，不是收紧过的。
        provenance: Some(object! {
            "provider" => NAME,
            "raw_label" => raw_label.as_str(),
            "raw_sub_type" => "",
            "raw_bbox" => raw_bbox.clone(),
            "raw_unit" => "px",
            "raw_origin" => "top_left",
            "raw_path" => raw_path.as_str(),
        }),
        metadata,
        source: object! {
            "provider" => NAME,
            "raw_page_index" => page.index,
            "raw_type" => raw_label,
            "raw_sub_type" => "",
            "raw_bbox" => raw_bbox,
            "raw_unit" => "px",
            "raw_origin" => "top_left",
            "raw_text_excerpt" => prefix(&text, 200),
            "raw_block_id" => block["block_id"].clone(),
            "raw_path" => raw_path,
        },
        text,
    }
    .into_record()
}

fn corners(bbox: &Value) -> Result<Bbox> {
    let mut out = [0.0; 4];
    for (slot, item) in out.iter_mut().zip(items(bbox)?.iter()) {
        *slot = float_or_zero(item)?;
    }
    Ok(out)
}

/// 版面检测给了行内公式的框，但没说是哪个公式：个数正好相等才按位置对上。
fn place_inline_formulas(segments: &mut [Value], bbox: &Value, page: &Page) -> Result<[(&'static str, Value); 4]> {
    let block = corners(bbox)?;
    let mut candidates: Vec<(Bbox, &Value)> = Vec::new();
    for layout_box in &page.layout_boxes {
        let [x0, y0, x1, y1] = layout_box.bbox;
        if layout_box.raw.label("label")? == "inline_formula"
            && !(x1 <= x0 || y1 <= y0)
            && x0 >= block[0]
            && y0 >= block[1]
            && x1 <= block[2]
            && y1 <= block[3]
        {
            candidates.push((layout_box.bbox, layout_box.raw));
        }
    }
    let key = |bbox: &Bbox| [bbox[1], bbox[0], bbox[3], bbox[2]];
    candidates.sort_by(|(a, _), (b, _)| key(a).partial_cmp(&key(b)).unwrap_or(std::cmp::Ordering::Equal));

    let formulas = segments.iter_mut().filter(|segment| segment["type"].as_str() == Some("inline_formula"));
    let formulas: Vec<&mut Value> = formulas.collect();
    let (count, candidate_count) = (formulas.len(), candidates.len());
    let matched = if count == candidate_count { count } else { 0 };
    for (segment, (bbox, raw)) in formulas.into_iter().zip(candidates).take(matched) {
        segment.set("bbox", bbox.to_vec())?;
        segment.set("bbox_precision", "provider_layout")?;
        if is_number(&raw["score"]) {
            segment.set("score", float(&raw["score"])?)?;
        }
    }
    Ok([
        ("provider_inline_formula_segment_count", count.into()),
        ("provider_inline_formula_candidate_count", candidate_count.into()),
        ("provider_inline_formula_bbox_count", matched.into()),
        ("provider_inline_formula_bbox_complete", (matched > 0).into()),
    ])
}

fn read_metadata(page: &Page, order: usize, label: &str, raw_bbox: &Value, text: &str) -> Result<Object> {
    let block = &page.blocks[order];
    let mut metadata = Object::new();
    metadata.insert("raw_group_id", block["group_id"].clone());
    metadata.insert("raw_global_block_id", block["global_block_id"].clone());
    metadata.insert("raw_global_group_id", block["global_group_id"].clone());
    metadata.insert("raw_block_order", block["block_order"].clone());
    metadata.insert("raw_polygon", normalize_polygon(&block["block_polygon_points"])?);
    metadata.insert("provider_geometry_precision", block.text("_cli_geometry_precision")?.into_owned());
    if let Some((key, value)) = &page.kinds[order].metadata {
        metadata.insert(*key, value.clone());
    }
    let signals = [page.columns.blocks.get(&order), page.repair.blocks.get(&order), page.collapsed.get(&order)];
    for (key, value) in signals.into_iter().flatten().flat_map(Object::iter) {
        metadata.insert(key, value.clone());
    }
    let bbox = corners(raw_bbox)?;
    add_layout_match(&mut metadata, bbox, page)?;
    add_content_profile(&mut metadata, label, text);
    assets::enrich(&mut metadata, text, &page.images, bbox)?;
    add_markdown_match(&mut metadata, text, &page.markdown_text)?;
    let peer = metadata.get("provider_suspected_peer_order").and_then(Value::as_i64);
    let peer = peer.map(|order| block_id(page.index, order as usize)).unwrap_or_default();
    metadata.insert("provider_suspected_peer_block_id", peer);
    add_plain_signals(&mut metadata);
    Ok(metadata)
}

/// 和版面检测里哪个框一模一样。
fn add_layout_match(metadata: &mut Object, bbox: Bbox, page: &Page) -> Result<()> {
    let found = page.layout_boxes.iter().find(|layout_box| bits(layout_box.bbox) == bits(bbox));
    metadata.insert("layout_det_matched", found.is_some());
    if let Some(found) = found {
        metadata.insert("layout_det_label", found.raw.text("label")?.into_owned());
        for key in ["cls_id", "score", "order"] {
            metadata.insert(format!("layout_det_{key}"), found.raw[key].clone());
        }
        metadata.insert("layout_det_polygon", normalize_polygon(&found.raw["polygon_points"])?);
    }
    Ok(())
}

fn add_content_profile(metadata: &mut Object, label: &str, text: &str) {
    let lowered = text.to_lowercase();
    let (has_table, has_image) = (lowered.contains("<table"), lowered.contains("<img"));
    let length = text.chars().count();
    let format = |is_html: bool, name: &'static str| if is_html { name } else { "plain_text" };
    metadata.insert("content_is_rich", matches!(label, "image" | "table" | "algorithm" | "figure_title"));
    metadata.insert("content_length", length);
    metadata.insert("content_line_count", filled_lines(text).count());
    match label {
        "table" => {
            metadata.insert("content_format", format(has_table, "html_table"));
            metadata.insert("contains_table_tag", has_table);
            metadata.insert("contains_img_tag", has_image);
            metadata.insert("html_length", length);
        }
        "image" => {
            metadata.insert("content_format", format(has_image, "html_image"));
            metadata.insert("contains_img_tag", has_image);
            metadata.insert("contains_table_tag", has_table);
            metadata.insert("html_length", length);
        }
        "algorithm" => {
            let is_command = lowered.contains("python ") || lowered.contains("bash ") || text.contains("scripts/");
            metadata.insert("content_format", "code_like_text");
            metadata.insert("contains_img_tag", has_image);
            metadata.insert("contains_table_tag", has_table);
            metadata.insert("looks_like_command", is_command);
        }
        "figure_title" => {
            metadata.insert("content_format", format(lowered.contains("<div"), "html_caption"));
            metadata.insert("contains_img_tag", has_image);
            metadata.insert("contains_table_tag", has_table);
        }
        _ => {}
    }
}

/// 开头 160 个字在整页 Markdown 里出现几次。
fn add_markdown_match(metadata: &mut Object, text: &str, markdown: &str) -> Result<()> {
    let plain = squeeze(&regex!(r"<[^>]+>").sub(" ", text)?);
    let start = prefix(&plain, 160);
    let count = if start.is_empty() { 0 } else { markdown.matches(start).count() };
    metadata.insert("markdown_match_text", start);
    metadata.insert("markdown_match_found", count > 0);
    metadata.insert("markdown_match_count", count);
    Ok(())
}

/// 不带 `provider_` 前缀的一份，给下游用。
fn add_plain_signals(metadata: &mut Object) {
    let flag = |key: &'static str| (key, true);
    let text = |key: &'static str| (key, false);
    for (key, is_flag) in [
        flag("cross_column_merge_suspected"),
        flag("reading_order_unreliable"),
        flag("structure_unreliable"),
        flag("text_missing_but_bbox_present"),
        flag("peer_block_absorbed_text"),
        flag("body_repair_attempted"),
        flag("body_repair_applied"),
        text("body_repair_role"),
        text("body_repair_strategy"),
        text("body_repair_peer_block_id"),
        flag("continuation_suppressed"),
        text("continuation_suppressed_reason"),
        text("column_layout_mode"),
        text("column_index_guess"),
    ] {
        let source = match key {
            "body_repair_peer_block_id" => "provider_suspected_peer_block_id".to_owned(),
            key => format!("provider_{key}"),
        };
        let value = metadata.get(&source).unwrap_or(&Value::Null);
        let value: Value = if is_flag { truthy(value).into() } else { (&*str_or_empty(value)).into() };
        metadata.insert(key, value);
    }
}
