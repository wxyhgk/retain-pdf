//! 截页面的一块给模型看。
use retainpdf_json::Value;
use retainpdf_model_wire::image_part;
use retainpdf_normalize::source_pdf::SourcePdf;
use retainpdf_py as py;

/// 小块最多放大几倍，字太大反而看不全。
const MAX_ZOOM: f64 = 4.0;
/// 模型执行器一张图最多收 4 MB。
const MAX_BYTES: usize = 3_500_000;

/// `clip` 截成长边 `long_side` 像素的图片消息块；文件太大就缩小重截。
pub fn take(pdf: &SourcePdf, page: usize, clip: [f64; 4], long_side: f64) -> py::Result<Value> {
    let longest = (clip[2] - clip[0]).max(clip[3] - clip[1]).max(1.0);
    let mut dpi = (72.0 * (long_side / longest).min(MAX_ZOOM)).round_ties_even().max(36.0);
    loop {
        let image = retainpdf_image::png::encode(&pdf.render(page, dpi / 72.0, Some(clip))?);
        if image.len() <= MAX_BYTES || dpi <= 36.0 {
            return image_part(&image, "image/png");
        }
        dpi = (dpi * 0.7).max(36.0);
    }
}
