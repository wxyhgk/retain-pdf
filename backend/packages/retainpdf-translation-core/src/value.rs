//! 取字段的几种写法，`retainpdf_py::Py` 之外的。
use retainpdf_json::Value;
use retainpdf_py::{eq, items, len, str, str_or_empty, truthy, type_name, unhashable, Error, Py, Result};
use std::borrow::Cow;
use std::collections::HashMap;

/// `(x or "").method()`：不是字符串就报错。
pub(crate) fn text<'a>(value: &'a Value, method: &str) -> Result<&'a str> {
    match value {
        Value::String(text) => Ok(text),
        other if !truthy(other) => Ok(""),
        other => Err(Error::attribute(format!("'{}' object has no attribute '{method}'", type_name(other)))),
    }
}

/// `x.get(a) or x.get(b) or …`
pub(crate) fn first<'a>(item: &'a Value, keys: &[&str]) -> Result<&'a Value> {
    for key in keys {
        let value = item.field(key)?;
        if truthy(value) {
            return Ok(value);
        }
    }
    Ok(&Value::Null)
}

/// `str(x.get(a) or x.get(b) or … or "")`
pub(crate) fn first_text(item: &Value, keys: &[&str]) -> Result<String> {
    first(item, keys).map(|value| str_or_empty(value).into_owned())
}

/// `str(x.get(key, ""))`：写着 null 的得到 `None`。
pub(crate) fn raw_text(item: &Value, key: &str) -> Result<String> {
    Ok(item.find(key)?.map(|value| str(value).into_owned()).unwrap_or_default())
}

/// `x in {…}`
pub(crate) fn is_one_of(value: &Value, choices: &[&str]) -> Result<bool> {
    match value {
        Value::String(text) => Ok(choices.contains(&&**text)),
        Value::Array(_) | Value::Object(_) => Err(unhashable(value)),
        _ => Ok(false),
    }
}

/// `text[start..end]` 连同前后各 `margin` 个字。
pub(crate) fn around(text: &str, start: usize, end: usize, margin: usize) -> &str {
    let from = text[..start].char_indices().rev().take(margin).last().map_or(start, |(at, _)| at);
    let to = end + retainpdf_py::prefix(&text[end..], margin).len();
    &text[from..to]
}

/// `x.get(key, default)`
pub(crate) fn get_or(item: &Value, key: &str, default: impl Into<Value>) -> Result<Value> {
    Ok(item.find(key)?.cloned().unwrap_or_else(|| default.into()))
}

/// `x[key] = value`，返回值变了没有（没有这个键时按 null 比）。
pub(crate) fn put(item: &mut Value, key: &str, value: impl Into<Value>) -> Result<bool> {
    let value = value.into();
    let is_changed = !eq(item.field(key)?, &value);
    if is_changed || item.get(key).is_none() {
        item.set(key, value)?;
    }
    Ok(is_changed)
}

/// `bbox` 有四个数才算有。
pub(crate) fn bbox(item: &Value) -> Result<Option<Cow<'_, [Value]>>> {
    match item.find("bbox")? {
        Some(bbox) if len(bbox)? == 4 => items(bbox).map(Some),
        _ => Ok(None),
    }
}

/// 同一个键的下标放一起，键和下标都按第一次出现的先后。
pub(crate) fn grouped(keys: impl IntoIterator<Item = (String, usize)>) -> Vec<(String, Vec<usize>)> {
    let mut groups: Vec<(String, Vec<usize>)> = Vec::new();
    let mut place = HashMap::new();
    for (key, index) in keys {
        let at = *place.entry(key).or_insert_with_key(|key| {
            groups.push((key.clone(), Vec::new()));
            groups.len() - 1
        });
        groups[at].1.push(index);
    }
    groups
}
