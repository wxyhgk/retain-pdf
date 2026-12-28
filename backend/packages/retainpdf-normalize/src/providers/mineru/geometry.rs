//! MinerU 原始框的运算。
use crate::py::{float, max, min, Result};
use retainpdf_json::Value;

pub(super) type Bbox = [f64; 4];

/// 四个能转成小数的数、右下不在左上前面。太大的整数照样报错。
pub(super) fn valid_bbox(value: &Value) -> Result<Option<Bbox>> {
    let Some([a, b, c, d]) = value.as_array() else { return Ok(None) };
    let mut bbox = [0.0; 4];
    for (slot, item) in bbox.iter_mut().zip([a, b, c, d]) {
        *slot = match float(item) {
            Err(error) if error.is_type_or_value() => return Ok(None),
            number => number?,
        };
    }
    Ok(Some(bbox).filter(|bbox| !(bbox[2] < bbox[0] || bbox[3] < bbox[1])))
}

/// 两个框的公共部分，不相交是 `None`。
pub(super) fn intersect(inner: Bbox, outer: Bbox) -> Option<Bbox> {
    let bbox =
        [max(inner[0], outer[0]), max(inner[1], outer[1]), min(inner[2], outer[2]), min(inner[3], outer[3])];
    Some(bbox).filter(|bbox| !(bbox[2] < bbox[0] || bbox[3] < bbox[1]))
}

/// 包住所有框的框。
pub(super) fn union(boxes: &[Bbox]) -> Option<Bbox> {
    boxes.iter().copied().reduce(|a, b| [min(a[0], b[0]), min(a[1], b[1]), max(a[2], b[2]), max(a[3], b[3])])
}
