//! 块里引用了哪些图片：先看文字里的 `src="…"`，没有再按图片文件名里的坐标找。
use super::geometry::Bbox;
use crate::py::{float, max, min, str_or_empty, strip, Result};
use crate::schema::contract_v1::unique;
use retainpdf_json::{Object, Value};
use retainpdf_regex::{regex, Flags};

/// 图片文件名里写着它的框（`…_box_x1_y1_x2_y2.jpg`）。
fn box_in_name(key: &str) -> Result<Option<Bbox>> {
    let normalized = key.replace('\\', "/");
    let Some(name) = normalized.split('/').rfind(|part| !matches!(*part, "" | ".")) else { return Ok(None) };
    let pattern = regex!(
        r"_box_(-?\d+(?:\.\d+)?)_(-?\d+(?:\.\d+)?)_(-?\d+(?:\.\d+)?)_(-?\d+(?:\.\d+)?)(?:\.[^.]+)?$",
        Flags::IGNORECASE
    );
    let Some(found) = pattern.search(name)? else { return Ok(None) };
    let mut bbox = [0.0; 4];
    for (index, slot) in bbox.iter_mut().enumerate() {
        *slot = float(&found.group(index + 1).unwrap_or_default().into())?;
    }
    Ok(Some(bbox))
}

/// 在块里面（差 12 以内），或者中心在里面、八成以上重叠。
fn belongs(image: Bbox, block: Bbox) -> bool {
    const TOLERANCE: f64 = 12.0;
    let [x0, y0] = [block[0] - TOLERANCE, block[1] - TOLERANCE];
    let [x1, y1] = [block[2] + TOLERANCE, block[3] + TOLERANCE];
    if image[0] >= x0 && image[1] >= y0 && image[2] <= x1 && image[3] <= y1 {
        return true;
    }
    let width = max(0.0, min(image[2], block[2]) - max(image[0], block[0]));
    let height = max(0.0, min(image[3], block[3]) - max(image[1], block[1]));
    let area = max(0.0, image[2] - image[0]) * max(0.0, image[3] - image[1]);
    let (x, y) = ((image[0] + image[2]) / 2.0, (image[1] + image[3]) / 2.0);
    let overlap = if area > 0.0 { width * height / area } else { 0.0 };
    x0 <= x && x <= x1 && y0 <= y && y <= y1 && overlap >= 0.8
}

/// 框对得上的在前；块里的小图按从上到下、从左到右跟在后面。
fn keys_by_bbox(images: &Object, block: Bbox) -> Result<Vec<String>> {
    let (mut exact, mut inside) = (Vec::new(), Vec::new());
    for (key, _) in images.iter() {
        let Some(image) = box_in_name(key)? else { continue };
        if image.iter().zip(&block).all(|(left, right)| (left - right).abs() <= 2.0) {
            exact.push(key.to_owned());
        } else if belongs(image, block) {
            inside.push((image, key));
        }
    }
    inside.sort_by(|(a, a_key), (b, b_key)| {
        a[1].total_cmp(&b[1]).then(a[0].total_cmp(&b[0])).then_with(|| a_key.cmp(b_key))
    });
    exact.extend(inside.into_iter().map(|(_, key)| key.to_owned()));
    Ok(unique(exact))
}

pub(super) fn enrich(metadata: &mut Object, text: &str, images: &Object, block: Bbox) -> Result<()> {
    let mut keys = Vec::new();
    for groups in regex!(r#"src=["']([^"']+)["']"#, Flags::IGNORECASE).findall(text)? {
        keys.extend(groups.first().map(|key| strip(key).to_owned()).filter(|key| !key.is_empty()));
    }
    let keys = if keys.is_empty() { keys_by_bbox(images, block)? } else { unique(keys) };
    // 地址常是会过期的签名链接，只记有没有，不记地址。
    let has_image = |key: &&String| images.get(key).is_some_and(|uri| !str_or_empty(uri).is_empty());
    let resolved = keys.iter().filter(has_image).count();
    let first = keys.first().cloned().unwrap_or_default();
    metadata.insert("asset_key", first.as_str());
    metadata.insert("asset_keys", keys.clone());
    metadata.insert("asset_kind", if keys.is_empty() { "" } else { "markdown_image" });
    metadata.insert("asset_path", first);
    metadata.insert("asset_paths", Value::from(keys.clone()));
    metadata.insert("asset_resolved", !keys.is_empty() && resolved == keys.len());
    metadata.insert("asset_resolved_count", resolved);
    Ok(())
}
