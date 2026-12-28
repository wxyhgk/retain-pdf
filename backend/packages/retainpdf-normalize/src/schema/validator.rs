//! `document.v1` 的校验：哪里不对报哪里，报错文字和 Python 版一样（后端按它归类）。
use super::classification::derive_block_class;
use super::vocabulary::{BLOCK_CLASSES, BLOCK_TYPES, CONTENT_KINDS, LAYOUT_ROLES, SEGMENT_TYPES, SEMANTIC_ROLES};
use super::version::{DOCUMENT_SCHEMA_NAME, DOCUMENT_SCHEMA_VERSION};
use crate::passes::formula_numbers::FORMULA_NUMBER_SOURCES;
use crate::py::{
    eq, float, float_repr, is_int, is_number, less, repr, str, strip, truthy, type_name, Error, Py, Result,
};
use retainpdf_json::{object, Object, Value};
use std::collections::{HashMap, HashSet};
use std::fmt;

/// 正在查的位置，写出来是 `$.pages[0].blocks[3].content`。只有报错时才拼成文字。
#[derive(Clone, Copy)]
enum At<'a> {
    Root,
    Key(&'a At<'a>, &'a str),
    Index(&'a At<'a>, usize),
}

impl fmt::Display for At<'_> {
    fn fmt(&self, out: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            At::Root => out.write_str("$"),
            At::Key(parent, key) => write!(out, "{parent}.{key}"),
            At::Index(parent, index) => write!(out, "{parent}[{index}]"),
        }
    }
}

impl<'a> At<'a> {
    fn key(&'a self, key: &'a str) -> At<'a> {
        At::Key(self, key)
    }

    fn index(&'a self, index: usize) -> At<'a> {
        At::Index(self, index)
    }

    fn fail<T>(&self, message: impl fmt::Display) -> Result<T> {
        Err(Error::schema(format!("{self}: {message}")))
    }

    fn check(&self, ok: bool, message: impl FnOnce() -> String) -> Result<()> {
        if ok {
            Ok(())
        } else {
            self.fail(message())
        }
    }

    fn wrong_type<T>(&self, expected: &str, value: &Value) -> Result<T> {
        self.fail(format_args!("expected {expected}, got {}", type_name(value)))
    }

    fn dict<'v>(&self, value: &'v Value) -> Result<&'v Object> {
        value.as_object().map_or_else(|| self.wrong_type("dict", value), Ok)
    }

    fn list<'v>(&self, value: &'v Value) -> Result<&'v [Value]> {
        value.as_array().map_or_else(|| self.wrong_type("list", value), Ok)
    }

    fn str<'v>(&self, value: &'v Value) -> Result<&'v str> {
        value.as_str().map_or_else(|| self.wrong_type("str", value), Ok)
    }

    fn filled_str<'v>(&self, value: &'v Value) -> Result<&'v str> {
        let text = self.str(value)?;
        self.check(!text.is_empty(), || "expected non-empty string".into())?;
        Ok(text)
    }

    fn int(&self, value: &Value) -> Result<()> {
        if is_int(value) {
            Ok(())
        } else {
            self.wrong_type("int", value)
        }
    }

    fn bool(&self, value: &Value) -> Result<()> {
        if value.as_bool().is_some() {
            Ok(())
        } else {
            self.wrong_type("bool", value)
        }
    }

    fn one_of(&self, text: &str, allowed: &[&str], what: &str) -> Result<()> {
        self.check(allowed.contains(&text), || format!("unexpected {what} '{text}'"))
    }

    fn has_keys(&self, object: &Object, keys: &[&str]) -> Result<()> {
        match keys.iter().find(|key| !object.contains_key(key)) {
            Some(key) => self.fail(format_args!("missing key '{key}'")),
            None => Ok(()),
        }
    }

    /// 四个有限的数。
    fn bbox(&self, value: &Value) -> Result<[f64; 4]> {
        let items = self.list(value)?;
        if items.len() != 4 {
            return self.fail(format_args!("expected 4 numbers, got {}", items.len()));
        }
        let mut out = [0.0; 4];
        for (index, (item, slot)) in items.iter().zip(&mut out).enumerate() {
            let at = self.index(index);
            if !is_number(item) {
                return at.wrong_type("number", item);
            }
            *slot = float(item)?;
            at.check(slot.is_finite(), || "expected finite number".into())?;
        }
        Ok(out)
    }

    /// 没有面积的框不查，另外计数。
    fn within(&self, bbox: [f64; 4], container: [f64; 4], raw: &Value, name: &str) -> Result<()> {
        if !(bbox[2] > bbox[0] && bbox[3] > bbox[1]) {
            return Ok(());
        }
        let inside = !(bbox[0] < container[0] - TOLERANCE
            || bbox[1] < container[1] - TOLERANCE
            || bbox[2] > container[2] + TOLERANCE
            || bbox[3] > container[3] + TOLERANCE);
        self.check(inside, || format!("must stay within {name} bbox {}", repr(raw)))
    }

    /// 0 到 1 之间的数，`value` 已经确认是数。
    fn ratio(&self, value: &Value) -> Result<()> {
        let outside = less(value, &Value::Int(0))? || less(&Value::Int(1), value)?;
        self.check(!outside, || format!("expected 0.0 <= confidence <= 1.0, got {}", repr(value)))
    }
}

const TOLERANCE: f64 = 1e-3;

fn validate_content(at: &At, content: &Value) -> Result<()> {
    let content = at.dict(content)?;
    at.has_keys(content, &["kind"])?;
    let kind = at.key("kind").str(content.get("kind").unwrap_or(&Value::Null))?;
    at.key("kind").one_of(kind, &CONTENT_KINDS, "content kind")?;
    if let Some(text) = content.get("text") {
        at.key("text").str(text)?;
    }
    if let Some(texts) = content.get("line_texts") {
        let at = at.key("line_texts");
        for (index, text) in at.list(texts)?.iter().enumerate() {
            at.index(index).str(text)?;
        }
    }
    if let Some(flow) = content.get("text_flow") {
        let at = at.key("text_flow");
        at.one_of(at.str(flow)?, &["flow", "preserve_lines"], "text flow")?;
    }
    let primary = content.get("asset_id").map(|id| at.key("asset_id").filled_str(id)).transpose()?;
    if let Some(ids) = content.get("asset_ids") {
        let at = at.key("asset_ids");
        let ids = at.list(ids)?;
        at.check(!ids.is_empty(), || "expected at least one asset id".into())?;
        let mut seen = HashSet::new();
        for (index, id) in ids.iter().enumerate() {
            let at = at.index(index);
            let id = at.filled_str(id)?;
            at.check(seen.insert(id), || format!("duplicate asset id '{id}'"))?;
        }
        if primary.is_some_and(|primary| ids[0].as_str() != Some(primary)) {
            return at.index(0).fail("must match primary asset_id");
        }
    }
    if let Some(record) = content.get("formula_number") {
        validate_formula_number(&at.key("formula_number"), record, kind)?;
    }
    if let Some(id) = content.get("number_of_block_id") {
        at.key("number_of_block_id").filled_str(id)?;
    }
    if let Some(ids) = content.get("related_block_ids") {
        let at = at.key("related_block_ids");
        for (index, id) in at.list(ids)?.iter().enumerate() {
            at.index(index).str(id)?;
        }
    }
    if let Some(entries) = content.get("toc_entries") {
        let at = at.key("toc_entries");
        for (index, entry) in at.list(entries)?.iter().enumerate() {
            let at = at.index(index);
            let entry = at.dict(entry)?;
            for key in ["title", "page_label"] {
                at.has_keys(entry, &[key])?;
                at.key(key).str(entry.get(key).unwrap_or(&Value::Null))?;
            }
            if let Some(number) = entry.get("number") {
                at.key("number").str(number)?;
            }
            for key in ["level", "line_index"] {
                if let Some(value) = entry.get(key) {
                    at.key(key).int(value)?;
                }
            }
            if let Some(bbox) = entry.get("bbox") {
                at.key("bbox").bbox(bbox)?;
            }
        }
    }
    Ok(())
}

/// 行间公式的编号，只挂在 formula 块上。
fn validate_formula_number(at: &At, record: &Value, kind: &str) -> Result<()> {
    let record = at.dict(record)?;
    at.check(kind == "formula", || format!("only formula blocks carry a formula number, got content kind '{kind}'"))?;
    for key in ["text", "label", "source"] {
        at.has_keys(record, &[key])?;
        at.key(key).filled_str(record.get(key).unwrap_or(&Value::Null))?;
    }
    let source = record.get("source").and_then(Value::as_str).unwrap_or_default();
    at.key("source").one_of(source, &FORMULA_NUMBER_SOURCES, "formula number source")?;
    if let Some(value) = record.get("in_latex") {
        at.key("in_latex").bool(value)?;
    }
    if let Some(id) = record.get("block_id") {
        at.key("block_id").filled_str(id)?;
    }
    if let Some(value) = record.get("repaired") {
        at.key("repaired").bool(value)?;
    }
    if let Some(value) = record.get("repaired_from") {
        let at = at.key("repaired_from");
        at.str(value)?;
        let repaired = record.get("repaired").is_some_and(truthy);
        at.check(repaired, || "only a repaired number keeps repaired_from".into())?;
    }
    Ok(())
}

/// 公式上记的编号块、编号块上记的公式都在同一页，互相指着。
fn validate_formula_number_links(at: &At, blocks: &[Value]) -> Result<()> {
    let linked = |block: &&Value| {
        let content = &block["content"];
        content.get("formula_number").is_some() || content.get("number_of_block_id").is_some()
    };
    if !blocks.iter().any(|block| linked(&block)) {
        return Ok(());
    }
    let by_id: HashMap<&str, &Value> =
        blocks.iter().filter_map(|block| Some((block["block_id"].as_str()?, block))).collect();
    let all = at.key("blocks");
    for (index, block) in blocks.iter().enumerate() {
        let (at, id, content) = (all.index(index), &block["block_id"], &block["content"]);
        let at = at.key("content");
        if let Some(number_id) = content["formula_number"]["block_id"].as_str() {
            let record = at.key("formula_number");
            let at = record.key("block_id");
            let Some(number) = by_id.get(number_id) else {
                return at.fail(format_args!("no block '{number_id}' on this page"));
            };
            at.check(number["content"]["number_of_block_id"] == *id, || {
                "the number block must point back with content.number_of_block_id".into()
            })?;
        }
        if let Some(target) = content["number_of_block_id"].as_str() {
            let points_back =
                by_id.get(target).is_some_and(|formula| formula["content"]["formula_number"]["block_id"] == *id);
            at.key("number_of_block_id").check(points_back, || {
                format!("formula block '{target}' on this page must point back with content.formula_number.block_id")
            })?;
        }
    }
    Ok(())
}

fn validate_policy(at: &At, policy: &Value) -> Result<()> {
    let keys = ["translate", "translate_reason"];
    at.has_keys(at.dict(policy)?, &keys)?;
    at.key(keys[0]).bool(&policy[keys[0]])?;
    at.key(keys[1]).str(&policy[keys[1]]).map(drop)
}

fn validate_provenance(at: &At, provenance: &Value) -> Result<()> {
    at.has_keys(at.dict(provenance)?, &["provider", "raw_label", "raw_sub_type", "raw_bbox", "raw_path"])?;
    at.key("provider").filled_str(&provenance["provider"])?;
    at.key("raw_label").str(&provenance["raw_label"])?;
    at.key("raw_sub_type").str(&provenance["raw_sub_type"])?;
    at.key("raw_bbox").bbox(&provenance["raw_bbox"])?;
    at.key("raw_path").str(&provenance["raw_path"]).map(drop)
}

fn validate_assets(at: &At, assets: &Value) -> Result<()> {
    for (key, asset) in at.dict(assets)?.iter() {
        let at = at.key(key);
        at.has_keys(at.dict(asset)?, &["kind", "uri", "source"])?;
        at.key("kind").str(&asset["kind"])?;
        at.key("uri").filled_str(&asset["uri"])?;
        at.key("source").str(&asset["source"])?;
    }
    Ok(())
}

fn validate_derived(at: &At, derived: &Value) -> Result<()> {
    at.has_keys(at.dict(derived)?, &["role", "by", "confidence"])?;
    at.key("role").str(&derived["role"])?;
    at.key("by").str(&derived["by"])?;
    let (at, confidence) = (at.key("confidence"), &derived["confidence"]);
    if !is_number(confidence) {
        return at.wrong_type("number", confidence);
    }
    at.ratio(confidence)
}

fn validate_continuation_hint(at: &At, hint: &Value) -> Result<()> {
    at.has_keys(at.dict(hint)?, &["source", "group_id", "role", "scope", "reading_order", "confidence"])?;
    let one_of = |key: &str, allowed: &[&str]| {
        let at = at.key(key);
        at.one_of(at.str(&hint[key])?, allowed, &format!("continuation {key}"))
    };
    one_of("source", &["", "provider"])?;
    at.key("group_id").str(&hint["group_id"])?;
    one_of("role", &["", "single", "head", "middle", "tail"])?;
    one_of("scope", &["", "intra_page", "cross_page"])?;
    let (order_at, order) = (at.key("reading_order"), &hint["reading_order"]);
    if order.as_bool().is_some() || !is_int(order) {
        return order_at.wrong_type("integer", order);
    }
    order_at.check(!less(order, &Value::Int(-1))?, || format!("expected >= -1, got {}", repr(order)))?;
    let (at, confidence) = (at.key("confidence"), &hint["confidence"]);
    if confidence.as_bool().is_some() || !is_number(confidence) {
        return at.wrong_type("number", confidence);
    }
    at.ratio(confidence)
}

/// 返回它的框。
fn validate_segment(at: &At, segment: &Value) -> Result<[f64; 4]> {
    at.has_keys(at.dict(segment)?, &["type", "raw_type", "text", "bbox"])?;
    let kind_at = at.key("type");
    kind_at.one_of(kind_at.str(&segment["type"])?, &SEGMENT_TYPES, "segment type")?;
    at.key("raw_type").str(&segment["raw_type"])?;
    at.key("text").str(&segment["text"])?;
    let bbox = at.key("bbox").bbox(&segment["bbox"])?;
    let score = &segment["score"];
    if !score.is_null() && !is_number(score) {
        return at.key("score").wrong_type("number|null", score);
    }
    Ok(bbox)
}

fn validate_line(at: &At, line: &Value, block_bbox: [f64; 4], raw_block_bbox: &Value) -> Result<()> {
    let object = at.dict(line)?;
    if !object.contains_key("bbox") || !object.contains_key("spans") {
        return at.fail("missing key 'bbox' or 'spans'");
    }
    let bbox_at = at.key("bbox");
    let bbox = bbox_at.bbox(&line["bbox"])?;
    bbox_at.within(bbox, block_bbox, raw_block_bbox, "block")?;
    if let Some(precision) = object.get("bbox_precision") {
        let at = at.key("bbox_precision");
        let known = ["provider_layout", "block_fallback", "synthetic_newline", "synthetic_wrap"];
        at.one_of(at.str(precision)?, &known, "line bbox precision")?;
    }
    let spans = at.key("spans");
    for (index, span) in spans.list(&line["spans"])?.iter().enumerate() {
        let at = spans.index(index);
        let span_bbox = validate_segment(&at, span)?;
        at.key("bbox").within(span_bbox, bbox, &line["bbox"], "line")?;
    }
    Ok(())
}

fn validate_block(at: &At, block: &Value, page_index: usize, page_width: f64, page_height: f64) -> Result<()> {
    let object = at.dict(block)?;
    at.has_keys(
        object,
        &[
            "block_id",
            "page_index",
            "order",
            "geometry",
            "content",
            "layout_role",
            "semantic_role",
            "structure_role",
            "policy",
            "provenance",
            "continuation_hint",
            "metadata",
            "source",
        ],
    )?;
    at.key("block_id").str(&block["block_id"])?;
    validate_page_index(&at.key("page_index"), &block["page_index"], page_index)?;
    at.key("order").int(&block["order"])?;

    let geometry_at = at.key("geometry");
    at_least_bbox(&geometry_at, &block["geometry"])?;
    let (bbox_at, raw_bbox) = (geometry_at.key("bbox"), &block["geometry"]["bbox"]);
    let bbox = bbox_at.bbox(raw_bbox)?;
    bbox_at.check(!(bbox[2] <= bbox[0] || bbox[3] <= bbox[1]), || "expected a positive-area rectangle".into())?;
    let outside = bbox[0] < -TOLERANCE
        || bbox[1] < -TOLERANCE
        || bbox[2] > page_width + TOLERANCE
        || bbox[3] > page_height + TOLERANCE;
    bbox_at.check(!outside, || {
        format!("must stay within page bounds [0, 0, {}, {}]", float_repr(page_width), float_repr(page_height))
    })?;

    let content = &block["content"];
    validate_content(&at.key("content"), content)?;
    let role = |key: &str, allowed: &[&str], what: &str| -> Result<String> {
        let at = at.key(key);
        let raw = at.str(&block[key])?;
        let role = strip(raw).to_lowercase();
        at.check(allowed.contains(&role.as_str()), || format!("unexpected {what} '{raw}'"))?;
        Ok(role)
    };
    let layout_role = role("layout_role", &LAYOUT_ROLES, "layout role")?;
    let semantic_role = role("semantic_role", &SEMANTIC_ROLES, "semantic role")?;
    let structure_role = at.key("structure_role").str(&block["structure_role"])?;
    validate_policy(&at.key("policy"), &block["policy"])?;
    validate_provenance(&at.key("provenance"), &block["provenance"])?;
    validate_continuation_hint(&at.key("continuation_hint"), &block["continuation_hint"])?;
    at.key("metadata").dict(&block["metadata"])?;
    let source_at = at.key("source");
    let provider = source_at.dict(&block["source"])?.get("provider").and_then(Value::as_str).unwrap_or_default();
    source_at.key("provider").check(!provider.is_empty(), || "expected non-empty string".into())?;
    if let Some(order) = object.get("reading_order") {
        let at = at.key("reading_order");
        at.int(order)?;
        at.check(!less(order, &Value::Int(0))?, || format!("expected >= 0, got {}", repr(order)))?;
    }

    if let Some(kind) = object.get("type") {
        let at = at.key("type");
        let text = at.str(kind)?;
        at.one_of(text, &BLOCK_TYPES, "block type")?;
        at.check(*kind == content["kind"], || "must match content.kind in the canonical content projection".into())?;
    }
    if let Some(class) = object.get("block_class") {
        let at = at.key("block_class");
        let class = at.str(class)?;
        at.one_of(class, &BLOCK_CLASSES, "block class")?;
        let kind = content["kind"].as_str().unwrap_or_default();
        let expected = derive_block_class(kind, &layout_role, &semantic_role, structure_role);
        at.check(class == expected, || format!("expected '{expected}' from canonical roles"))?;
    }
    if let Some(sub_type) = object.get("sub_type") {
        at.key("sub_type").str(sub_type)?;
    }
    if let Some(own) = object.get("bbox") {
        let own = at.key("bbox").bbox(own)?;
        let differs = own.iter().zip(&bbox).any(|(left, right)| (left - right).abs() > 1e-6);
        bbox_at.check(!differs, || "must match block.bbox in the canonical PDF-point coordinate space".into())?;
    }
    if let Some(text) = object.get("text") {
        let at = at.key("text");
        let same = at.str(text)? == content["text"].as_str().unwrap_or_default();
        at.check(same, || "must match content.text in the canonical content projection".into())?;
    }
    if let Some(lines) = object.get("lines") {
        let at = at.key("lines");
        for (index, line) in at.list(lines)?.iter().enumerate() {
            validate_line(&at.index(index), line, bbox, raw_bbox)?;
        }
    }
    if let Some(segments) = object.get("segments") {
        let at = at.key("segments");
        for (index, segment) in at.list(segments)?.iter().enumerate() {
            let at = at.index(index);
            let segment_bbox = validate_segment(&at, segment)?;
            at.key("bbox").within(segment_bbox, bbox, raw_bbox, "block")?;
        }
    }
    if let Some(tags) = object.get("tags") {
        let at = at.key("tags");
        for (index, tag) in at.list(tags)?.iter().enumerate() {
            at.index(index).str(tag)?;
        }
    }
    if let Some(derived) = object.get("derived") {
        validate_derived(&at.key("derived"), derived)?;
    }
    Ok(())
}

fn at_least_bbox(at: &At, geometry: &Value) -> Result<()> {
    at.has_keys(at.dict(geometry)?, &["bbox"])
}

fn validate_page_index(at: &At, value: &Value, expected: usize) -> Result<()> {
    at.int(value)?;
    at.check(eq(value, &expected.into()), || format!("expected {expected}, got {}", repr(value)))
}

fn validate_page(at: &At, page: &Value, page_index: usize) -> Result<()> {
    let object = at.dict(page)?;
    at.has_keys(object, &["page_index", "width", "height", "unit", "blocks"])?;
    validate_page_index(&at.key("page_index"), &page["page_index"], page_index)?;
    if let Some(number) = object.get("page") {
        let at = at.key("page");
        at.int(number)?;
        at.check(!less(number, &Value::Int(1))?, || format!("expected >= 1, got {}", repr(number)))?;
    }
    for key in ["width", "height"] {
        let (at, value) = (at.key(key), &page[key]);
        if !is_number(value) {
            return at.wrong_type("number", value);
        }
        at.check(!less(value, &Value::Int(0))?, || format!("expected >= 0, got {}", repr(value)))?;
    }
    let unit_at = at.key("unit");
    let unit = unit_at.str(&page["unit"])?;
    unit_at.check(unit == "pt", || format!("expected 'pt', got '{unit}'"))?;
    let blocks_at = at.key("blocks");
    let blocks = blocks_at.list(&page["blocks"])?;
    for (index, block) in blocks.iter().enumerate() {
        validate_block(&blocks_at.index(index), block, page_index, float(&page["width"])?, float(&page["height"])?)?;
    }
    validate_formula_number_links(at, blocks)
}

/// 不合格就报 `DocumentSchemaValidationError`。
pub fn validate_document(data: &Value) -> Result<()> {
    let root = At::Root;
    let object = root.dict(data)?;
    root.has_keys(
        object,
        &["schema", "schema_version", "document_id", "source", "page_count", "pages", "derived", "markers"],
    )?;
    root.key("schema").check(data["schema"].as_str() == Some(DOCUMENT_SCHEMA_NAME), || {
        format!("expected '{DOCUMENT_SCHEMA_NAME}', got '{}'", str(&data["schema"]))
    })?;
    root.key("schema_version").check(data["schema_version"].as_str() == Some(DOCUMENT_SCHEMA_VERSION), || {
        format!("expected one of ('{DOCUMENT_SCHEMA_VERSION}',), got '{}'", str(&data["schema_version"]))
    })?;
    root.key("document_id").str(&data["document_id"])?;
    if let Some(id) = object.get("doc_id") {
        root.key("doc_id").filled_str(id)?;
    }
    root.key("source").dict(&data["source"])?;
    let (count_at, page_count) = (root.key("page_count"), &data["page_count"]);
    count_at.int(page_count)?;
    let pages_at = root.key("pages");
    let pages = pages_at.list(&data["pages"])?;
    if let Some(assets) = object.get("assets") {
        validate_assets(&root.key("assets"), assets)?;
    }
    root.key("derived").dict(&data["derived"])?;
    let markers_at = root.key("markers");
    let markers = markers_at.dict(&data["markers"])?;
    count_at.check(eq(page_count, &pages.len().into()), || {
        format!("expected {}, got {}", pages.len(), repr(page_count))
    })?;
    for (index, page) in pages.iter().enumerate() {
        validate_page(&pages_at.index(index), page, index)?;
    }
    validate_asset_references(&pages_at, pages, &data["assets"])?;
    if let Some(start) = markers.get("reference_start").filter(|start| !start.is_null()) {
        let at = markers_at.key("reference_start");
        at.has_keys(at.dict(start)?, &["page_index", "block_id", "order"])?;
    }
    Ok(())
}

/// 块里写的图片编号，顶层 `assets` 里都要有。
fn validate_asset_references(pages_at: &At, pages: &[Value], assets: &Value) -> Result<()> {
    for (page_index, page) in pages.iter().enumerate() {
        for (block_index, block) in page["blocks"].as_array().unwrap_or_default().iter().enumerate() {
            let content = &block["content"];
            let ids = content["asset_ids"].as_array().unwrap_or_default().iter().filter_map(Value::as_str);
            let primary = strip(content["asset_id"].as_str().unwrap_or_default());
            let extra = Some(primary).filter(|id| !id.is_empty() && !ids.clone().any(|other| other == *id));
            for (index, id) in extra.into_iter().chain(ids).enumerate() {
                if assets.get(id).is_none() {
                    let page_at = pages_at.index(page_index);
                    let blocks_at = page_at.key("blocks");
                    let block_at = blocks_at.index(block_index);
                    let content_at = block_at.key("content");
                    return content_at
                        .key("asset_ids")
                        .index(index)
                        .fail(format_args!("references missing top-level asset '{id}'"));
                }
            }
        }
    }
    Ok(())
}

/// 先校验，再数一遍：几页几块、多少图片没挂上、多少框是估的。
pub fn build_validation_report(data: &Value) -> Result<Value> {
    validate_document(data)?;
    // 校验过了，下面除了没查过的页 metadata 都能直接取。
    let pages = data["pages"].as_array().unwrap_or_default();
    let blocks: Vec<&Value> = pages.iter().flat_map(|page| page["blocks"].as_array().unwrap_or_default()).collect();
    let trimmed = |value: &Value| strip(value.as_str().unwrap_or_default()).to_owned();
    let is_image = |block: &&&Value| {
        block["content"]["kind"].as_str().is_some_and(|kind| matches!(kind.to_lowercase().as_str(), "image" | "chart"))
    };
    let asset_blocks = blocks.iter().filter(is_image).count();
    let linked = blocks.iter().filter(is_image).filter(|block| !trimmed(&block["content"]["asset_id"]).is_empty()).count();
    let unlinked = asset_blocks - linked;

    let mut referenced: HashSet<String> = HashSet::new();
    for block in &blocks {
        referenced.insert(trimmed(&block["content"]["asset_id"]));
        referenced.extend(block["content"]["asset_ids"].as_array().unwrap_or_default().iter().map(trimmed));
    }
    referenced.remove("");
    let no_assets = Object::new();
    let assets = data["assets"].as_object().unwrap_or(&no_assets);
    let unreferenced = assets.iter().filter(|(id, _)| !referenced.contains(*id)).count();

    let mut image_uris: HashSet<String> = HashSet::new();
    for page in pages {
        let markdown = page.child("metadata")?.child("markdown")?;
        let images = markdown.field("images")?.as_object().unwrap_or(&no_assets);
        image_uris.extend(images.iter().map(|(_, uri)| strip(&str(uri)).to_owned()));
    }
    image_uris.remove("");
    let asset_uris: HashSet<String> = assets.iter().map(|(_, asset)| trimmed(&asset["uri"])).collect();
    let covered = image_uris.intersection(&asset_uris).count();
    let uncovered = image_uris.len() - covered;

    let zeros = crate::schema::defaults::zero_bbox();
    let (mut zero, mut approximate, mut provider) = (0, 0, 0);
    let (mut formulas, mut provider_formulas, mut approximate_formulas) = (0, 0, 0);
    let mut line_precision = Object::new();
    for block in &blocks {
        for segment in block["segments"].as_array().unwrap_or_default() {
            let precision = str(&segment["bbox_precision"]);
            let (is_approximate, is_provider) = (matches!(&*precision, "block" | "line"), precision == "provider_layout");
            zero += usize::from(eq(&segment["bbox"], &zeros));
            approximate += usize::from(is_approximate);
            provider += usize::from(is_provider);
            if matches!(segment["type"].as_str(), Some("formula" | "inline_formula")) {
                formulas += 1;
                approximate_formulas += usize::from(is_approximate);
                provider_formulas += usize::from(is_provider);
            }
        }
        for line in block["lines"].as_array().unwrap_or_default() {
            let precision = line["bbox_precision"].as_str().filter(|text| !text.is_empty()).unwrap_or("unspecified");
            let count = line_precision.get(precision).and_then(Value::as_i64).unwrap_or(0);
            line_precision.insert(precision, count + 1);
        }
    }

    let warnings: Vec<String> = [
        (unlinked, "image/chart blocks have no asset_id"),
        (unreferenced, "top-level assets are not referenced by any block"),
        (uncovered, "provider Markdown images are absent from top-level assets"),
        (zero, "segments have no usable bbox"),
    ]
    .into_iter()
    .filter(|(count, _)| *count > 0)
    .map(|(count, text)| format!("{count} {text}"))
    .collect();
    Ok(object! {
        "valid" => true,
        "complete" => warnings.is_empty(),
        "warnings" => warnings,
        "schema" => data["schema"].clone(),
        "schema_version" => data["schema_version"].clone(),
        "page_count" => pages.len(),
        "block_count" => blocks.len(),
        "asset_count" => assets.len(),
        "referenced_asset_count" => referenced.len(),
        "unreferenced_asset_count" => unreferenced,
        "provider_markdown_image_count" => image_uris.len(),
        "covered_provider_markdown_image_count" => covered,
        "uncovered_provider_markdown_image_count" => uncovered,
        "asset_block_count" => asset_blocks,
        "linked_asset_block_count" => linked,
        "unlinked_asset_block_count" => unlinked,
        "zero_segment_bbox_count" => zero,
        "approximate_segment_bbox_count" => approximate,
        "provider_segment_bbox_count" => provider,
        "formula_segment_count" => formulas,
        "provider_formula_segment_bbox_count" => provider_formulas,
        "approximate_formula_segment_bbox_count" => approximate_formulas,
        "line_bbox_precision_counts" => line_precision,
        // 这两项上面校验时已经强制查过，不满足走不到这里。
        "geometry_bbox_consistent" => true,
        "segment_bbox_within_block" => true,
    })
}

/// 读文件再校验，返回文档。
pub fn validate_document_path(path: &std::path::Path) -> Result<Value> {
    let data = retainpdf_json::parse_bytes(&std::fs::read(path)?)?;
    validate_document(&data)?;
    Ok(data)
}

/// 查存下来的文档，返回带路径的校验报告。
pub fn validate_saved_document_path(path: &std::path::Path) -> Result<Value> {
    let report = || -> Result<Value> {
        let data = retainpdf_json::parse_bytes(&std::fs::read(path)?)?;
        let mut report = build_validation_report(&data)?;
        report.set("path", path.to_string_lossy().into_owned())?;
        Ok(report)
    };
    report().map_err(|error| match error.kind {
        "DocumentSchemaValidationError" => Error::runtime(format!(
            "normalized document schema validation failed: path={} error={error}",
            path.display()
        )),
        _ => error,
    })
}
