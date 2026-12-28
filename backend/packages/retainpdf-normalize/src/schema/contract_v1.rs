//! 适配器出来的文档补齐合同字段：`content`、三个角色、大类、翻译策略、来源、顶层图片表。
use super::classification::derive_block_class;
use super::defaults::{dict_field, each_mut, zero_bbox};
use super::legacy_compat::normalize_tags;
use super::text_flow::{classify_text_flow_for_role, explicit_or_line_texts, TEXT_FLOW_PRESERVE_LINES};
use crate::passes::toc::build_toc_entries;
use crate::py::{int_or, list, str, strip, truthy, Py, Result};
use retainpdf_json::{object, Object, Value};
use std::collections::HashSet;

fn has_tag(block: &Value, wanted: &[&str]) -> Result<bool> {
    let tags = normalize_tags(block.field("tags")?)?;
    Ok(wanted.iter().any(|tag| tags.contains(*tag)))
}

fn derived_role(block: &Value) -> Result<String> {
    block.child("derived")?.label("role")
}

fn four_or_zero(value: &Value) -> Result<Value> {
    let bbox = list(value)?;
    Ok(if bbox.len() == 4 { Value::Array(bbox) } else { zero_bbox() })
}

fn layout_role(block: &Value) -> Result<String> {
    let explicit = block.label("layout_role")?;
    if !matches!(explicit.as_str(), "" | "unknown") {
        return Ok(explicit);
    }
    if block.label("type")? != "text" {
        return Ok("unknown".into());
    }
    let sub_type = block.label("sub_type")?;
    Ok(match sub_type.as_str() {
        "title" | "heading" | "header" | "footer" | "page_number" | "footnote" => return Ok(sub_type),
        "body" => "paragraph",
        "caption" | "figure_caption" | "image_caption" | "table_caption" | "code_caption" => "caption",
        _ if derived_role(block)? == "caption"
            || has_tag(block, &["caption", "image_caption", "table_caption", "table_footnote", "image_footnote"])? =>
        {
            "caption"
        }
        _ => "paragraph",
    }
    .into())
}

fn is_ancillary(layout_role: &str) -> bool {
    matches!(layout_role, "header" | "footer" | "page_number" | "footnote" | "caption")
}

fn semantic_role(block: &Value, layout_role: &str) -> Result<String> {
    let explicit = block.label("semantic_role")?;
    if !matches!(explicit.as_str(), "" | "unknown") {
        return Ok(explicit);
    }
    let role = derived_role(block)?;
    let sub_type = block.label("sub_type")?;
    Ok(if role == "abstract" || has_tag(block, &["abstract"])? {
        "abstract"
    } else if role == "formula_number" || sub_type == "formula_number" {
        "metadata"
    } else if role == "reference_entry"
        || has_tag(block, &["reference_entry", "reference_zone"])?
        || sub_type == "reference_entry"
    {
        "reference"
    } else if sub_type == "metadata" || role == "metadata" {
        "metadata"
    } else if matches!(role.as_str(), "acknowledgments" | "acknowledgements" | "acknowledgement") {
        "acknowledgement"
    } else if role == "affiliation" {
        "affiliation"
    } else if is_ancillary(layout_role) {
        "metadata"
    } else if block.label("type")? == "text" && matches!(layout_role, "paragraph" | "list_item") {
        "body"
    } else {
        "unknown"
    }
    .into())
}

fn structure_role(block: &Value, layout_role: &str, semantic_role: &str) -> Result<String> {
    for source in [block, block.child("metadata")?] {
        let role = source.label("structure_role")?;
        if !matches!(role.as_str(), "" | "unknown") {
            return Ok(role);
        }
    }
    if block.label("sub_type")? == "reference_entry" {
        return Ok("reference_entry".into());
    }
    Ok(match (semantic_role, layout_role) {
        ("reference", _) => "reference_entry",
        ("abstract", _) => "body",
        ("metadata", _) => "metadata",
        (_, "title" | "heading" | "caption" | "footnote") => layout_role,
        (_, "paragraph" | "list_item") => "body",
        (_, "header" | "footer" | "page_number") => "metadata",
        _ => "",
    }
    .into())
}

fn default_policy(kind: &str, layout_role: &str, semantic_role: &str) -> (bool, String) {
    if kind != "text" {
        (false, "non_text".into())
    } else if is_ancillary(layout_role) {
        (false, format!("layout_role={layout_role}"))
    } else if matches!(semantic_role, "reference" | "metadata" | "affiliation" | "acknowledgement" | "unknown") {
        (false, format!("semantic_role={semantic_role}"))
    } else if matches!(layout_role, "title" | "heading" | "paragraph" | "list_item") {
        match semantic_role {
            "abstract" => (true, "semantic_role=abstract".into()),
            "body" => (true, "main_text".into()),
            _ => (false, "conservative_skip".into()),
        }
    } else {
        (false, "conservative_skip".into())
    }
}

fn policy(block: &Value, kind: &str, layout_role: &str, semantic_role: &str) -> Result<Value> {
    let existing = block.field("policy")?;
    let (mut translate, mut reason) = (None, String::new());
    if existing.as_object().is_some() {
        reason = existing.trimmed("translate_reason")?;
        if reason != "missing_contract_fields" {
            translate = existing["translate"].as_bool();
        }
    }
    let (translate, reason) = match translate {
        None => default_policy(kind, layout_role, semantic_role),
        Some(translate) if reason.is_empty() => (translate, "explicit_policy".into()),
        Some(translate) => (translate, reason),
    };
    Ok(object! { "translate" => translate, "translate_reason" => reason })
}

fn provenance(block: &Value) -> Result<Value> {
    let explicit = block.field("provenance")?;
    let explicit = explicit.as_object().is_some() && truthy(explicit);
    let source = block.child(if explicit { "provenance" } else { "source" })?;
    let raw_label = if !explicit && source.find("raw_type")?.is_some() { "raw_type" } else { "raw_label" };
    let raw_bbox = match source.find("raw_bbox")? {
        Some(bbox) => bbox,
        None if explicit => &Value::Null,
        None => block.field("bbox")?,
    };
    let text = |key: &str| source.text(key).map(|text| text.into_owned());
    Ok(object! {
        "provider" => text("provider")?,
        "raw_label" => text(raw_label)?,
        "raw_sub_type" => text("raw_sub_type")?,
        "raw_bbox" => four_or_zero(raw_bbox)?,
        "raw_unit" => text("raw_unit")?,
        "raw_origin" => text("raw_origin")?,
        "raw_path" => text("raw_path")?,
    })
}

/// 列表里去掉两头空白后不空的；不是列表就是空的。
pub(crate) fn trimmed_strings(value: &Value) -> Vec<String> {
    let items = value.as_array().unwrap_or_default().iter();
    items.map(|value| strip(&str(value)).to_owned()).filter(|text| !text.is_empty()).collect()
}

/// `list(dict.fromkeys(items))`
pub(crate) fn unique(items: Vec<String>) -> Vec<String> {
    let mut seen = HashSet::new();
    items.into_iter().filter(|item| seen.insert(item.clone())).collect()
}

/// Markdown 图片的编号带上 `page-N/`，不同页同名的图不会混。
pub(crate) fn with_page_prefix(ids: Vec<String>, page_index: usize) -> Vec<String> {
    let prefix = format!("page-{}/", page_index + 1);
    ids.into_iter()
        .map(|id| if id.starts_with(&prefix) { id } else { format!("{prefix}{}", id.trim_start_matches('/')) })
        .collect()
}

fn content(block: &Value, page_index: usize, order: usize) -> Result<Object> {
    let existing = dict_field(block, "content")?;
    let kind = existing.get("kind").map_or_else(|| block.field("type"), Ok)?;
    let mut content = Object::new();
    content.insert("kind", if truthy(kind) { strip(&str(kind)).to_lowercase() } else { "unknown".into() });
    let text = block.text("text")?;
    if !text.is_empty() {
        content.insert("text", &*text);
    }
    let lines = block.field("lines")?;
    let line_texts = explicit_or_line_texts(&text, lines)?;
    if !line_texts.is_empty() {
        let flow =
            classify_text_flow_for_role(&text, lines, &block.text("semantic_role")?, &block.text("structure_role")?)?;
        content.insert("line_texts", line_texts.clone());
        content.insert("text_flow", flow);
    }
    if block.label("structure_role")? == "table_of_contents" {
        let entries = build_toc_entries(lines, &line_texts)?;
        if !entries.is_empty() {
            content.insert("toc_entries", entries);
            content.insert("text_flow", TEXT_FLOW_PRESERVE_LINES);
        }
    }

    let metadata = block.child("metadata")?;
    let asset_key = metadata.trimmed("asset_key")?;
    let mut asset_ids = trimmed_strings(metadata.field("asset_keys")?);
    if asset_ids.is_empty() {
        asset_ids = existing.get("asset_ids").map(trimmed_strings).unwrap_or_default();
    }
    if !asset_key.is_empty() && !asset_ids.contains(&asset_key) {
        asset_ids.insert(0, asset_key);
    }
    if asset_ids.is_empty() && !metadata.trimmed("asset_url")?.is_empty() {
        asset_ids = vec![format!("page_{:03}_asset_{order:04}", page_index + 1)];
    }
    if metadata.trimmed("asset_kind")? == "markdown_image" {
        asset_ids = with_page_prefix(asset_ids, page_index);
    }
    if !asset_ids.is_empty() {
        content.insert("asset_id", asset_ids[0].as_str());
        content.insert("asset_ids", unique(asset_ids));
    }
    for (key, value) in existing {
        if !content.contains_key(&key) {
            content.insert(key, value);
        }
    }
    Ok(content)
}

/// `values` 里还没有 `first` 时插到最前面。
fn with_first(mut values: Vec<String>, first: String) -> Vec<String> {
    if !first.is_empty() && !values.contains(&first) {
        values.insert(0, first);
    }
    values
}

/// 已有的在前、新的在后，去重。
fn merged(existing: Option<&Value>, more: &[String]) -> Vec<String> {
    let mut all = existing.map(trimmed_strings).unwrap_or_default();
    all.extend_from_slice(more);
    unique(all)
}

fn collect_block_assets(block: &Value, page_index: usize, assets: &mut Object) -> Result<()> {
    let content = block.child("content")?;
    let asset_id = content.trimmed("asset_id")?;
    let asset_ids = with_first(trimmed_strings(content.field("asset_ids")?), asset_id.clone());
    if asset_ids.is_empty() {
        return Ok(());
    }
    let metadata = block.child("metadata")?;
    let asset_kind = metadata.trimmed("asset_kind")?;
    let asset_path = metadata.trimmed("asset_path")?;
    let raw_paths = metadata.field("asset_paths")?.as_array().unwrap_or_default();
    let mut captions = with_first(trimmed_strings(content.field("captions")?), content.trimmed("caption")?);
    let mut caption_ids = trimmed_strings(content.field("caption_block_ids")?);
    if captions.is_empty() && !metadata.trimmed("caption_target_block_id")?.is_empty() {
        let (caption, id) = (content.trimmed("text")?, block.trimmed("block_id")?);
        if !caption.is_empty() {
            captions = vec![caption];
        }
        if !id.is_empty() {
            caption_ids = vec![id];
        }
    }
    for (index, id) in asset_ids.into_iter().enumerate() {
        let path = raw_paths.get(index).map(|path| strip(&str(path)).to_owned()).filter(|path| !path.is_empty());
        let path = path.unwrap_or_else(|| if id == asset_id { asset_path.clone() } else { id.clone() });
        let uri = if asset_kind == "markdown_image" && !path.is_empty() {
            format!("md/images/page-{}/{}", page_index + 1, path.trim_start_matches('/'))
        } else {
            let url = metadata.text("asset_url")?;
            strip(if url.is_empty() { &path } else { &url }).to_owned()
        };
        if uri.is_empty() {
            continue;
        }
        if !assets.contains_key(&id) {
            assets.insert(id.as_str(), object! { "kind" => "image", "uri" => uri, "source" => asset_kind.as_str() });
        }
        let Some(asset) = assets.get_mut(&id).and_then(Value::as_object_mut) else { continue };
        if !captions.is_empty() {
            let all = merged(asset.get("captions"), &captions);
            let first = asset.get("caption").and_then(Value::as_str).filter(|text| !text.is_empty()).unwrap_or(&all[0]);
            let first = first.to_owned();
            asset.insert("captions", all);
            asset.insert("caption", first);
        }
        if !caption_ids.is_empty() {
            let all = merged(asset.get("caption_block_ids"), &caption_ids);
            asset.insert("caption_block_ids", all);
        }
    }
    Ok(())
}

fn enrich_block(block: &mut Value, page_index: usize, order: usize) -> Result<()> {
    let reading_order = match block.find("reading_order")? {
        Some(value) => value,
        None => block.field("order")?,
    };
    block.set("reading_order", int_or(reading_order, order as i64)?)?;
    let geometry = block.child("geometry")?;
    let bbox = geometry.find("bbox")?.map_or_else(|| block.field("bbox"), Ok)?;
    block.set("geometry", object! { "bbox" => four_or_zero(bbox)? })?;
    let content = content(block, page_index, order)?;
    let kind = content.get("kind").and_then(Value::as_str).filter(|kind| !kind.is_empty()).unwrap_or("unknown").to_owned();
    block.set("content", content)?;
    let layout = layout_role(block)?;
    let semantic = semantic_role(block, &layout)?;
    let structure = structure_role(block, &layout, &semantic)?;
    block.set("layout_role", layout.as_str())?;
    block.set("semantic_role", semantic.as_str())?;
    block.set("structure_role", structure.as_str())?;
    block.set("block_class", derive_block_class(&kind, &layout, &semantic, &structure))?;
    block.set("policy", policy(block, &kind, &layout, &semantic)?)?;
    block.set("provenance", provenance(block)?)
}

/// 原地补齐。只接适配器刚搭好的文档：页码、块号已经是整数。
pub(crate) fn enrich_document(document: &mut Value) -> Result<()> {
    let doc_id = if document.find("doc_id")?.is_some() { "doc_id" } else { "document_id" };
    document.set("doc_id", document.text(doc_id)?.into_owned())?;
    each_mut(document, "pages", |page_index, page| {
        let number = page.field("page")?;
        let own_index = page.field("page_index")?.as_i64().unwrap_or(page_index as i64);
        let number = if number.is_null() { Value::Int(own_index + 1) } else { int_or(number, page_index as i64 + 1)? };
        page.set("page", number)?;
        each_mut(page, "blocks", |order, block| enrich_block(block, page_index, order))
    })?;
    let mut assets = Object::new();
    for (page_index, page) in document.children("pages")?.iter().enumerate() {
        for block in page.children("blocks")?.iter() {
            collect_block_assets(block, page_index, &mut assets)?;
        }
    }
    document.set("assets", assets)
}
