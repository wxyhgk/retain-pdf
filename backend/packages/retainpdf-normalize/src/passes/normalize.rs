//! 各家适配器共用的小件：框、多边形、文字片段、整块当一行。
use super::support::{children_mut, in_set};
use crate::py::{self, Error, Py, Result};
use retainpdf_json::{array, object, Value};

/// 正好四项的列表换成小数，空的当 0；别的都是 `[0, 0, 0, 0]`。
pub fn normalize_bbox(value: &Value) -> Result<Value> {
    match value.as_array() {
        Some(items) if items.len() == 4 => items.iter().map(py::float_or_zero).collect::<Result<Vec<_>>>().map(Value::from),
        _ => Ok(no_bbox()),
    }
}

fn no_bbox() -> Value {
    array![0, 0, 0, 0]
}

pub fn normalize_polygon(value: &Value) -> Result<Value> {
    let mut out = Vec::new();
    for item in value.as_array().unwrap_or_default() {
        if let Some([x, y]) = item.as_array() {
            out.push(array![py::float_or_zero(x)?, py::float_or_zero(y)?]);
        }
    }
    Ok(Value::Array(out))
}

/// 一个还没有框的片段。
pub(super) fn segment(text: &str, raw_type: &str, segment_type: &str) -> Value {
    object! {
        "type" => segment_type,
        "raw_type" => raw_type,
        "text" => text,
        "bbox" => no_bbox(),
        "score" => Value::Null,
    }
}

pub fn build_text_segments(text: &str, raw_type: &str, segment_type: &str) -> Vec<Value> {
    if text.is_empty() {
        return Vec::new();
    }
    vec![segment(text, raw_type, segment_type)]
}

/// 整块当一行，片段照抄。
pub fn build_line_records(bbox: &Value, segments: &[Value]) -> Result<Vec<Value>> {
    if segments.is_empty() {
        return Ok(Vec::new());
    }
    let copy = |segment: &Value| match segment {
        Value::Object(_) => Ok(segment.clone()),
        Value::Array(_) | Value::String(_) => py::dict(segment).map(Value::from),
        other => Err(Error::type_error(format!("'{}' object is not iterable", py::type_name(other)))),
    };
    let spans = segments.iter().map(copy).collect::<Result<Vec<_>>>()?;
    Ok(vec![object! { "bbox" => bbox.clone(), "bbox_precision" => "block_fallback", "spans" => spans }])
}

/// 没有框的片段用块的框，行里没有框的用行的框，并写明这是估的（`bbox_precision`）。
pub fn inherit_missing_segment_bboxes(bbox: &Value, segments: &mut [Value], lines: &mut [Value]) -> Result<()> {
    for segment in segments {
        if lacks_bbox(segment)? {
            place(segment, py::items(bbox)?.into_owned(), "block")?;
        }
    }
    for line in lines {
        let own = line.find("bbox")?.filter(|own| py::truthy(own)).unwrap_or(bbox);
        let own = py::items(own)?.into_owned();
        for span in children_mut(line, "spans")? {
            if lacks_bbox(span)? {
                place(span, own.clone(), "line")?;
            }
        }
    }
    Ok(())
}

fn lacks_bbox(segment: &Value) -> Result<bool> {
    let empty = match segment.field("bbox")? {
        Value::Null => true,
        Value::Array(items) => {
            items.is_empty() || items.len() == 4 && items.iter().all(|item| py::eq(item, &Value::Int(0)))
        }
        _ => false,
    };
    Ok(empty || in_set(segment.field("bbox_precision")?, &["block", "line"])?)
}

fn place(segment: &mut Value, bbox: Vec<Value>, precision: &str) -> Result<()> {
    let segment = segment.object_mut()?;
    segment.insert("bbox", bbox);
    segment.insert("bbox_precision", precision);
    Ok(())
}
