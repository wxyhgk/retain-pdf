//! 把略微超出页边的框夹回页内：OCR 的坐标有取整误差，常常超出一两个单位，校验会因此让整本书失败。
//!
//! 只夹每条边超出不到页面那一边 1% 的，超得更多的多半是数据真的错了，留给校验报错。块夹了，里面的行和片段跟着收进来。
//! 在适配器出来、第一次校验之前调，坐标还是 OCR 自己的单位。
use super::support::{self, bbox, child_object, children_mut, loose_children_mut, max, min, Bbox};
use crate::py::{self, Py, Result};
use retainpdf_json::{object, Object, Value};

const TOLERANCE_RATIO: f64 = 0.01;
/// 校验器自己的容差：在这以内本来就算在页内。
const VALIDATOR_TOLERANCE: f64 = 1e-3;

/// 返回夹了几个块。
pub fn clamp_page_overflow(document: &mut Value) -> Result<usize> {
    let mut count = 0;
    for page in children_mut(document, "pages")? {
        let Some((width, height)) = page_size(page)? else { continue };
        for block in children_mut(page, "blocks")? {
            if let Some(clamped) = clamp(block.field("bbox")?, width, height)? {
                move_block(block, clamped)?;
                count += 1;
            }
        }
    }
    if count > 0 {
        child_object(document, "derived")?.insert("page_overflow_clamped_block_count", count);
    }
    Ok(count)
}

fn page_size(page: &Value) -> Result<Option<(f64, f64)>> {
    let size = py::float_or_zero(page.field("width")?).and_then(|w| Ok((w, py::float_or_zero(page.field("height")?)?)));
    match size {
        Ok((width, height)) if width <= 0.0 || height <= 0.0 => Ok(None),
        Ok(size) => Ok(Some(size)),
        Err(error) if error.is_type_or_value() => Ok(None),
        Err(error) => Err(error),
    }
}

/// 略微超出时回夹好的框。
fn clamp(value: &Value, width: f64, height: f64) -> Result<Option<Bbox>> {
    let Some([x0, y0, x1, y1]) = bbox(value)? else { return Ok(None) };
    let within = |dx: f64, dy: f64| x0 >= -dx && y0 >= -dy && x1 <= width + dx && y1 <= height + dy;
    if within(VALIDATOR_TOLERANCE, VALIDATOR_TOLERANCE)
        || !within(width * TOLERANCE_RATIO, height * TOLERANCE_RATIO)
    {
        return Ok(None);
    }
    let clamped = [max(0.0, x0), max(0.0, y0), min(width, x1), min(height, y1)];
    Ok((clamped[2] > clamped[0] && clamped[3] > clamped[1]).then_some(clamped))
}

fn move_block(block: &mut Value, clamped: Bbox) -> Result<()> {
    let fields = block.object_mut()?;
    let original = fields.insert("bbox", support::value(&clamped));
    if let Some(geometry) = fields.get_mut("geometry").and_then(Value::as_object_mut) {
        if geometry.contains_key("bbox") {
            geometry.insert("bbox", support::value(&clamped));
        }
    }
    for line in loose_children_mut(block, "lines")?.iter_mut().filter(|line| line.as_object().is_some()) {
        shrink(line, &clamped)?;
        let container = bbox(line.field("bbox")?)?.unwrap_or(clamped);
        shrink_all(line, "spans", &container)?;
    }
    shrink_all(block, "segments", &clamped)?;
    let fields = block.object_mut()?;
    if !matches!(fields.get("metadata"), Some(Value::Object(_))) {
        fields.insert("metadata", Object::new());
    }
    child_object(block, "metadata")?.insert("page_overflow_clamped", object! { "original_bbox" => original });
    Ok(())
}

fn shrink_all(value: &mut Value, key: &str, container: &Bbox) -> Result<()> {
    for item in loose_children_mut(value, key)? {
        if item.get("bbox").is_some() {
            shrink(item, container)?;
        }
    }
    Ok(())
}

/// 有一部分出界就裁成相交的部分；整个在外面的不动，让校验报出来。
fn shrink(item: &mut Value, container: &Bbox) -> Result<()> {
    let own = item.field("bbox")?;
    let shrunk = bbox(own)?.and_then(|b| {
        if b[0] >= container[0] && b[1] >= container[1] && b[2] <= container[2] && b[3] <= container[3] {
            return None;
        }
        let cut = [max(b[0], container[0]), max(b[1], container[1]), min(b[2], container[2]), min(b[3], container[3])];
        (cut[2] > cut[0] && cut[3] > cut[1]).then(|| support::value(&cut))
    });
    let new = shrunk.unwrap_or_else(|| own.clone());
    item.object_mut()?.insert("bbox", new);
    Ok(())
}
