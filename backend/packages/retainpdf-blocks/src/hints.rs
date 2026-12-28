//! OCR 留在块上的提示：和哪块是同一段、正文是怎么补上的。
use crate::legacy::normalized;
use retainpdf_json::{object, Value};
use retainpdf_py::{float, is_int, less, max, min, or_empty, strip, truthy, Py, Result};

/// 接续提示补齐成固定的六个键；写坏的字段用默认值。
pub fn continuation_hint(value: &Value) -> Result<Value> {
    let text = |key: &str| value.get(key).and_then(Value::as_str).map(strip).unwrap_or_default().to_owned();
    let is_plain = |value: &&Value| !matches!(value, Value::Bool(_));
    let order = value.get("reading_order").filter(is_plain).filter(|order| is_int(order));
    let order = match order {
        Some(order) if less(&Value::Int(-1), order)? => order.clone(),
        _ => Value::Int(-1),
    };
    let confidence = value.get("confidence").filter(is_plain).filter(|value| retainpdf_py::is_number(value));
    let confidence = confidence.map_or(Ok(0.0), float)?;
    Ok(object! {
        "source" => text("source"),
        "group_id" => text("group_id"),
        "role" => text("role"),
        "scope" => text("scope"),
        "reading_order" => order,
        "confidence" => min(1.0, max(0.0, confidence)),
    })
}

/// 缺的正文从别的块补上了的标记，写在块的 `metadata` 里。
#[derive(Clone, Debug, Default, PartialEq, Eq)]
pub struct BodyRepair {
    pub applied: bool,
    /// 这一块是补的还是被补的。
    pub role: String,
    /// 另一块的编号。
    pub peer_block_id: String,
}

impl BodyRepair {
    /// 旧名带 `provider_` 前缀。
    pub fn of(metadata: &Value) -> Result<Self> {
        let source = or_empty(metadata);
        let named = |key: &str, old: &str| -> Result<&Value> { source.find(key)?.map_or_else(|| source.field(old), Ok) };
        let peer = named("body_repair_peer_block_id", "provider_suspected_peer_block_id")?;
        Ok(Self {
            applied: truthy(source.field("body_repair_applied")?) || truthy(source.field("provider_body_repair_applied")?),
            role: normalized(named("body_repair_role", "provider_body_repair_role")?),
            peer_block_id: strip(&retainpdf_py::str_or_empty(peer)).into(),
        })
    }
}
