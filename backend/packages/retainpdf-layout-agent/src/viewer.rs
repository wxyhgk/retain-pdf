//! 看 PDF 和图片：页图、放大一块、抽文字。
use std::path::Path;

use retainpdf_image::{jpeg, png};
use retainpdf_pdf::{Document, Picturing, Ref};
use retainpdf_py::{general, round, Error, Result};
use retainpdf_render::picturing;

use crate::record::Image;
use crate::workspace::suffix;
use crate::{told, Problem};

/// 页图长边的像素。三家模型都收得下；看细处用 region 放大。
pub const LONG_SIDE: f64 = 1600.0;
pub const MAX_ZOOM: f64 = 6.0;
/// 一张图编码后太大（整页照片）就换 JPEG。
const MAX_PNG_BYTES: usize = 2_500_000;
/// 图片当一页看时，一英寸多少像素。
const IMAGE_DPI: f64 = 96.0;

pub type Rect = [f64; 4];

pub struct View {
    pub page_count: usize,
    pub page_size: (f64, f64),
    pub shown: Vec<i64>,
    pub images: Vec<Image>,
    /// 图上每 pt 几个像素，几张里最小的。
    pub zoom: f64,
}

pub fn broken(error: impl std::fmt::Display) -> Error {
    Error::runtime(error.to_string())
}

/// 框落在页面里的那部分；不在页上是 `None`。
pub fn clipped([x0, y0, x1, y1]: Rect, (width, height): (f64, f64)) -> Option<Rect> {
    let clip = [x0.max(0.0), y0.max(0.0), x1.min(width), y1.min(height)];
    (clip[0] < clip[2] && clip[1] < clip[3]).then_some(clip)
}

/// 画一页或页上的一块，长边最多 `long_side` 像素；返回图和每 pt 几个像素。
pub fn picture(document: &Document, page: Ref, clip: Option<Rect>, long_side: f64, max_zoom: f64) -> Result<(Image, f64)> {
    let (width, height) = clip.map_or_else(|| document.page_size(page), |[x0, y0, x1, y1]| (x1 - x0, y1 - y0));
    let scale = (long_side / width.max(height).max(1.0)).min(max_zoom);
    let drawn = document.picture(page, &Picturing { scale, clip, ..picturing() }).map_err(broken)?;
    let data = png::encode(&drawn);
    if data.len() <= MAX_PNG_BYTES {
        return Ok((Image { mime: "image/png", data }, scale));
    }
    let data = jpeg::encode(&drawn, 85, true).map_err(broken)?;
    Ok((Image { mime: "image/jpeg", data }, scale))
}

fn open(path: &Path) -> Result<Document> {
    if suffix(path) == "pdf" {
        return Document::open(path).map_err(broken);
    }
    let data = std::fs::read(path)?;
    let image = if data.starts_with(b"\x89PNG") { png::decode(&data) } else { jpeg::decode(&data, None).map(|jpeg| jpeg.image) };
    let image = image.map_err(broken)?;
    let points = |pixels: usize| pixels as f64 * 72.0 / IMAGE_DPI;
    Document::from_image(&image, points(image.width), points(image.height)).map_err(broken)
}

/// `pages` 从 1 数，超出的跳过；`region` 是页上的一块（pt，左上角原点），给了就放大只看它。
pub fn view(path: &Path, pages: &[i64], region: Option<Rect>) -> std::result::Result<View, Problem> {
    let look = || -> std::result::Result<View, Problem> {
        let document = open(path)?;
        let ids = document.page_ids().map_err(broken)?;
        let first = document.page_size(*ids.first().ok_or_else(|| Error::runtime("一页都没有"))?);
        let mut view = View {
            page_count: ids.len(),
            page_size: (round(first.0, 2), round(first.1, 2)),
            shown: Vec::new(),
            images: Vec::new(),
            zoom: MAX_ZOOM,
        };
        for &number in pages {
            let Some(&page) = usize::try_from(number - 1).ok().and_then(|at| ids.get(at)) else { continue };
            let size = document.page_size(page);
            let clip = region.and_then(|region| clipped(region, size));
            if region.is_some() && clip.is_none() {
                return told(format!("region 不在第 {number} 页上（{}×{} pt）。", general(size.0), general(size.1)));
            }
            let (image, zoom) = picture(&document, page, clip, LONG_SIDE, MAX_ZOOM)?;
            view.zoom = view.zoom.min(zoom);
            view.shown.push(number);
            view.images.push(image);
        }
        Ok(view)
    };
    look().or_else(|problem| match problem {
        Problem::Broken(error) => told(format!("打不开 {}：{error}", path.file_name().unwrap_or_default().to_string_lossy())),
        told => Err(told),
    })
}

/// 整份 PDF 的文字，一行一行。
pub fn text(path: &Path) -> Result<String> {
    let document = Document::open(path).map_err(broken)?;
    let mut out = String::new();
    for page in document.page_ids().map_err(broken)? {
        for line in document.text_page(page).map_err(broken)?.blocks.iter().flat_map(|block| &block.lines) {
            line.spans.iter().for_each(|span| out.push_str(&span.text()));
            out.push('\n');
        }
    }
    Ok(out)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::tests::temp_dir;

    #[test]
    fn a_picture_file_is_one_page() {
        let dir = temp_dir("viewer");
        let mut image = retainpdf_image::Image::new(200, 100, 3).unwrap();
        image.data[..200 * 50 * 3].fill(255);
        std::fs::write(dir.join("a.png"), png::encode(&image)).unwrap();
        std::fs::write(dir.join("b.jpg"), jpeg::encode(&image, 90, true).unwrap()).unwrap();
        for name in ["a.png", "b.jpg"] {
            let view = view(&dir.join(name), &[1, 2], None).ok().unwrap();
            assert_eq!((view.page_count, view.page_size, &view.shown[..]), (1, (150.0, 75.0), &[1][..]));
            let seen = png::decode(&view.images[0].data).unwrap();
            assert_eq!((seen.width, seen.height), (900, 450));
            // 上半边是白的、下半边是黑的
            let at = |y: usize| seen.data[(y * seen.width + 450) * seen.channels];
            assert!(at(20) > 250 && at(430) < 5, "{} {}", at(20), at(430));
        }
        std::fs::write(dir.join("c.pdf"), "x").unwrap();
        assert!(matches!(view(&dir.join("c.pdf"), &[1], None), Err(Problem::Told(message)) if message.starts_with("打不开 c.pdf：")));
        std::fs::remove_dir_all(dir).unwrap();
    }
}
