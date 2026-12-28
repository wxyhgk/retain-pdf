//! 缺了的字段补默认值，并记下每个字段补了几次。
use crate::py::{dict, eq, int, int_or, is_int, is_number, items_or_empty, len, len_or_zero, list, truthy, type_name, Error, Py, Result};
use retainpdf_json::{array, object, Object, Value};

pub(crate) fn zero_bbox() -> Value {
    array![0, 0, 0, 0]
}

pub fn default_block_policy() -> Value {
    object! { "translate" => false, "translate_reason" => "missing_contract_fields" }
}

pub fn default_block_derived() -> Value {
    object! { "role" => "", "by" => "", "confidence" => 0.0 }
}

pub fn default_block_continuation_hint() -> Value {
    object! {
        "source" => "",
        "group_id" => "",
        "role" => "",
        "scope" => "",
        "reading_order" => -1,
        "confidence" => 0.0,
    }
}

/// 类型不对的字段换成默认值，数字夹到允许的范围。
pub fn normalize_block_continuation_hint(value: &Value) -> Result<Value> {
    let mut hint = default_block_continuation_hint();
    let Some(value) = value.as_object() else { return Ok(hint) };
    for key in ["source", "group_id", "role", "scope"] {
        if let Some(text) = value.get(key).and_then(Value::as_str) {
            hint.set(key, crate::py::strip(text))?;
        }
    }
    if let Some(order) = value.get("reading_order").filter(|order| is_int(order) && order.as_bool().is_none()) {
        if crate::py::less(&Value::Int(-1), order)? {
            hint.set("reading_order", order.clone())?;
        }
    }
    if let Some(confidence) = value.get("confidence").filter(|value| is_number(value) && value.as_bool().is_none()) {
        let confidence = crate::py::float(confidence)?;
        // NaN 在 Python 的 min(1, max(0, nan)) 里变成 0。
        hint.set("confidence", if confidence > 0.0 { confidence.min(1.0) } else { 0.0 })?;
    }
    Ok(hint)
}

/// 补了哪些默认值，按字段第一次出现的顺序记次数。
#[derive(Default)]
struct Counter(Object);

impl Counter {
    fn add(&mut self, key: &str) {
        let count = self.0.get(key).and_then(Value::as_i64).unwrap_or(0);
        self.0.insert(key, count + 1);
    }
}

/// 没有这个键就补上，并记一次。
fn fill(target: &mut Value, key: &str, counter: &mut Counter, value: impl FnOnce(&Value) -> Result<Value>) -> Result<()> {
    if has_key(target, key)? {
        return Ok(());
    }
    let value = value(target)?;
    target.set(key, value)?;
    counter.add(key);
    Ok(())
}

/// `key in x`：列表找元素，字符串找子串。
fn has_key(value: &Value, key: &str) -> Result<bool> {
    match value {
        Value::Object(object) => Ok(object.contains_key(key)),
        Value::Array(items) => Ok(items.iter().any(|item| item.as_str() == Some(key))),
        Value::String(text) => Ok(text.contains(key)),
        other => Err(Error::type_error(format!("argument of type '{}' is not iterable", type_name(other)))),
    }
}

/// 四个数就用它，不然全零。
fn bbox_or_zero(block: &Value) -> Result<Value> {
    let bbox = block.field("bbox")?;
    if !truthy(bbox) || len(bbox)? != 4 {
        return Ok(zero_bbox());
    }
    Ok(Value::Array(list(bbox)?))
}

fn apply_block_defaults(block: &mut Value, page_index: usize, order: usize, counter: &mut Counter) -> Result<()> {
    fill(block, "page_index", counter, |_| Ok(page_index.into()))?;
    fill(block, "order", counter, |_| Ok(order.into()))?;
    fill(block, "reading_order", counter, |block| int_or(block.field("order")?, order as i64))?;
    fill(block, "tags", counter, |_| Ok(array![]))?;
    fill(block, "metadata", counter, |_| Ok(object! {}))?;
    fill(block, "source", counter, |_| Ok(object! {}))?;
    fill(block, "geometry", counter, |block| Ok(object! { "bbox" => bbox_or_zero(block)? }))?;
    fill(block, "content", counter, |block| {
        let kind = block.label("type")?;
        let kind = if kind.is_empty() { "unknown".into() } else { kind };
        Ok(object! { "kind" => kind, "text" => block.text("text")?.into_owned() })
    })?;
    fill(block, "layout_role", counter, |_| Ok("unknown".into()))?;
    fill(block, "semantic_role", counter, |_| Ok("unknown".into()))?;
    fill(block, "structure_role", counter, |_| Ok("".into()))?;
    fill(block, "policy", counter, |_| Ok(default_block_policy()))?;
    fill(block, "provenance", counter, |block| {
        let source = block.child("source")?;
        let raw_type = if source.find("raw_type")?.is_some() { "raw_type" } else { "raw_label" };
        Ok(object! {
            "provider" => source.text("provider")?.into_owned(),
            "raw_label" => source.text(raw_type)?.into_owned(),
            "raw_sub_type" => source.text("raw_sub_type")?.into_owned(),
            "raw_bbox" => bbox_or_zero(block)?,
            "raw_path" => source.text("raw_path")?.into_owned(),
        })
    })?;
    fill(block, "derived", counter, |_| Ok(default_block_derived()))?;
    match block.find("continuation_hint")? {
        None => fill(block, "continuation_hint", counter, |_| Ok(default_block_continuation_hint()))?,
        Some(hint) => {
            let normalized = normalize_block_continuation_hint(hint)?;
            if !eq(hint, &normalized) {
                block.set("continuation_hint", normalized)?;
                counter.add("continuation_hint");
            }
        }
    }
    Ok(())
}

/// 遍历 `x[key]` 里的每一项，原地改。
pub(crate) fn each_mut(
    target: &mut Value, key: &str, mut visit: impl FnMut(usize, &mut Value) -> Result<()>,
) -> Result<()> {
    if let Some(items) = target.get_mut(key).and_then(Value::as_array_mut) {
        return items.iter_mut().enumerate().try_for_each(|(index, item)| visit(index, item));
    }
    // 不是列表：能遍历的（字符串、dict）里面都是字符串，由 visit 报错；不能遍历的这里就报错。
    let mut items = items_or_empty(target.field(key)?)?.into_owned();
    items.iter_mut().enumerate().try_for_each(|(index, item)| visit(index, item))
}

/// 原地补默认值，返回补了什么。
pub fn apply_document_defaults(document: &mut Value) -> Result<Value> {
    let (mut documents, mut pages, mut blocks) = (Counter::default(), Counter::default(), Counter::default());
    fill(document, "derived", &mut documents, |_| Ok(object! {}))?;
    fill(document, "markers", &mut documents, |_| Ok(object! {}))?;
    if let Some(count) = document["pages"].as_array().map(<[Value]>::len) {
        fill(document, "page_count", &mut documents, |_| Ok(count.into()))?;
    }
    each_mut(document, "pages", |page_index, page| {
        fill(page, "page_index", &mut pages, |_| Ok(page_index.into()))?;
        each_mut(page, "blocks", |order, block| apply_block_defaults(block, page_index, order, &mut blocks))
    })?;
    let (pages_seen, blocks_seen) = count_pages_and_blocks(document)?;
    Ok(object! {
        "pages_seen" => pages_seen,
        "blocks_seen" => blocks_seen,
        "document_defaults" => documents.0,
        "page_defaults" => pages.0,
        "block_defaults" => blocks.0,
    })
}

pub(crate) fn count_pages_and_blocks(document: &Value) -> Result<(usize, usize)> {
    let pages = document.field("pages")?;
    let pages_seen = len_or_zero(pages)?;
    let mut blocks_seen = 0;
    for page in items_or_empty(pages)?.iter() {
        blocks_seen += len_or_zero(page.field("blocks")?)?;
    }
    Ok((pages_seen, blocks_seen))
}

/// `dict(x.get(key, {}) or {})`
pub(crate) fn dict_field(value: &Value, key: &str) -> Result<Object> {
    dict(value.field(key)?)
}

/// `int(x.get(key, 0) or 0)`
pub(crate) fn int_field(value: &Value, key: &str) -> Result<Value> {
    let value = value.field(key)?;
    if truthy(value) {
        int(value)
    } else {
        Ok(Value::Int(0))
    }
}
