//! 框的几个判断，栏检测和跨栏修复共用。
use crate::py::{float_or_zero, max, min, Result};
use retainpdf_json::Value;

pub(super) type Bbox = [f64; 4];

/// 块的框；不是四个数就是 `None`。
pub(super) fn block_bbox(block: &Value) -> Result<Option<Bbox>> {
    let Some(items) = block["block_bbox"].as_array().filter(|items| items.len() == 4) else { return Ok(None) };
    let mut bbox = [0.0; 4];
    for (slot, item) in bbox.iter_mut().zip(items) {
        *slot = match float_or_zero(item) {
            Err(error) if error.is_type_or_value() => return Ok(None),
            number => number?,
        };
    }
    Ok(Some(bbox))
}

/// 上下重叠至少是矮的那个的四分之一。
pub(super) fn vertical_overlap(a: Bbox, b: Bbox) -> bool {
    let overlap = min(a[3], b[3]) - max(a[1], b[1]);
    overlap >= min(max(1.0, a[3] - a[1]), max(1.0, b[3] - b[1])) * 0.25
}

/// 按框查表用的键：0.0 和 -0.0 算一样。
pub(super) fn bits(bbox: Bbox) -> [u64; 4] {
    bbox.map(|number| (number + 0.0).to_bits())
}
