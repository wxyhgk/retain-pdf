//! 扫描件上找字、认字的小模型（Python 那边是 rapidocr 带的 PP-OCRv6 small）。没有模型时用到它的步骤都跳过。
use crate::py::{Error, Result};
use super::support::{highest, lowest, Bbox};
use retainpdf_image::Image;
use std::fmt;

/// 图都是单通道灰度。报错只写原因：一处认不出来不影响别处。
pub trait OcrModel {
    /// 找字：每个字框是一个多边形（一般四个角），坐标是这张小图的像素。
    fn detect(&self, image: &Image) -> std::result::Result<Vec<Vec<[f64; 2]>>, String>;

    /// 认字：整张小图当一行，给出认出来的几段字和各自的把握（0 到 1）。
    fn recognize(&self, image: &Image) -> std::result::Result<Vec<(String, f64)>, String>;
}

/// 模型用不了；`reason` 记进统计。
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Unavailable {
    /// `ocr_engine_unavailable`（没装）、`ocr_model_unavailable`（模型文件不对）、`ocr_engine_failed`（加载失败）
    pub reason: String,
    pub detail: String,
}

impl fmt::Display for Unavailable {
    fn fmt(&self, out: &mut fmt::Formatter<'_>) -> fmt::Result {
        out.write_str(&self.reason)?;
        if self.detail.is_empty() {
            Ok(())
        } else {
            write!(out, ": {}", self.detail)
        }
    }
}

/// 要用的时候才加载模型。
pub type Loader<'a> = dyn Fn() -> std::result::Result<&'a dyn OcrModel, Unavailable> + 'a;

/// 没有模型：和 Python 没装 rapidocr 时一样。
pub fn no_model<'a>() -> std::result::Result<&'a dyn OcrModel, Unavailable> {
    let detail = "ModuleNotFoundError: No module named 'rapidocr'".into();
    Err(Unavailable { reason: "ocr_engine_unavailable".into(), detail })
}

/// `region`（整页像素）里的字框，坐标换回整页的。
pub(super) fn detect(model: &dyn OcrModel, page: &Image, region: &Bbox) -> Result<Vec<Bbox>> {
    let (left, top) = (region[0].trunc(), region[1].trunc());
    let mut out = Vec::new();
    for polygon in model.detect(&crop(page, region)?).map_err(Error::runtime)? {
        let axis = |at: usize| polygon.iter().map(move |point| point[at]);
        let (Some(x0), Some(y0), Some(x1), Some(y1)) = (lowest(axis(0)), lowest(axis(1)), highest(axis(0)), highest(axis(1)))
        else {
            return Err(Error::value("min() arg is an empty sequence"));
        };
        out.push([left + x0, top + y0, left + x1, top + y1]);
    }
    // 倒着的框、没有面积的框不要。
    out.retain(|bbox| bbox[2] > bbox[0] && bbox[3] > bbox[1]);
    Ok(out)
}

/// `region` 里的一行字和把握（几段里最低的）。
pub(super) fn recognize(model: &dyn OcrModel, page: &Image, region: &Bbox) -> Result<(String, f64)> {
    let parts = model.recognize(&crop(page, region)?).map_err(Error::runtime)?;
    let score = lowest(parts.iter().map(|(_, score)| *score)).unwrap_or(0.0);
    Ok((parts.into_iter().map(|(text, _)| text).collect(), score))
}

/// Pillow 的 `image.crop`：坐标去掉小数，超出图的部分是黑的。
fn crop(page: &Image, region: &Bbox) -> Result<Image> {
    if region.iter().any(|value| value.is_nan()) {
        return Err(Error::value("cannot convert float NaN to integer"));
    }
    if region.iter().any(|value| value.is_infinite()) {
        return Err(Error::overflow("cannot convert float infinity to integer"));
    }
    let [left, top, right, bottom] = region.map(|value| value as i64);
    if right < left {
        return Err(Error::value("Coordinate 'right' is less than 'left'"));
    }
    if bottom < top {
        return Err(Error::value("Coordinate 'lower' is less than 'upper'"));
    }
    let (width, height) = ((right - left) as usize, (bottom - top) as usize);
    let size = width.checked_mul(height).filter(|size| *size <= retainpdf_image::MAX_BYTES);
    let size = size.ok_or(Error { kind: "MemoryError", message: String::new() })?;
    let mut data = vec![0; size];
    if width > 0 {
        for (y, row) in (top..).zip(data.chunks_exact_mut(width)) {
            let Some(source) = usize::try_from(y).ok().and_then(|y| page.data.chunks_exact(page.width).nth(y)) else {
                continue;
            };
            let (from, to) = (left.clamp(0, page.width as i64), right.clamp(0, page.width as i64));
            row[(from - left) as usize..(to - left) as usize].copy_from_slice(&source[from as usize..to as usize]);
        }
    }
    Ok(Image { width, height, channels: 1, data })
}
