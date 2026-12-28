//! 整理好的文档对齐到原文 PDF：坐标缩放成 PDF 的点，借文字层修字、找编号、拆目录和符号表；没有真实行的文字块估出行。
use super::estimated_lines::{build_lines, tighten_text_bbox};
use super::formula_number_ocr::attach_formula_numbers_from_page_images;
use super::formula_numbers::{attach_formula_numbers_from_pdf_text, repair_formula_number_separators};
use super::normalize::inherit_missing_segment_bboxes;
use super::ocr_model::Loader;
use super::pdf::Pdf;
use super::pdf_text_recovery::recover_corrupted_pdf_text;
use super::support::{child_dict, child_object, children_mut, loose_children_mut};
use super::symbol_pages::split_symbol_blocks_with_text_layer;
use super::toc::build_toc_entries;
use super::toc_pages::split_toc_blocks_with_text_layer;
use crate::py::{self, Error, Py, Result};
use retainpdf_json::{object, Object, Value};

/// 适配器出来的文档对齐到原文 PDF：缩放、再补行。之后要按最终文档重新出报告。
pub fn align_document_to_pdf(
    document: &mut Value, pdf: &dyn Pdf, load: &Loader<'_>, log: &dyn Fn(&str),
) -> Result<()> {
    rescale_document_geometry_to_pdf(document, pdf, load, log)?;
    rebuild_estimated_text_geometry(document)
}

/// OCR 的第 n 页对到原文的第 n 页，每页的坐标从 OCR 自己的单位缩放成 PDF 的点，再做要用到原文 PDF 的几步。
///
/// `load` 给扫描件认编号用的模型（没有就用 `ocr_model::no_model`）；`log` 收要打印的话。
pub fn rescale_document_geometry_to_pdf(
    document: &mut Value, pdf: &dyn Pdf, load: &Loader<'_>, log: &dyn Fn(&str),
) -> Result<()> {
    let pages = py::len(document.child("pages")?)?;
    let pdf_pages = pdf.page_count();
    if pages > pdf_pages {
        return Err(Error::runtime(format!(
            "OCR returned {pages} pages but the source PDF has {pdf_pages}: pages cannot be matched to the PDF"
        )));
    }
    if pages < pdf_pages {
        let mismatch = object! { "ocr_pages" => pages, "pdf_pages" => pdf_pages };
        child_object(document, "derived")?.insert("page_count_mismatch", mismatch);
        log(&format!(
            "normalize: OCR returned {pages} pages for a {pdf_pages}-page source PDF; matching pages by position"
        ));
    }
    let mut scaled = false;
    for (index, page) in children_mut(document, "pages")?.iter_mut().enumerate() {
        scaled |= rescale_page(page, index, pdf.page_size(index)?)?;
    }
    if scaled {
        child_object(document, "derived")?.insert("coordinate_space", "pdf_point");
    }
    recover_corrupted_pdf_text(document, pdf)?;
    attach_formula_numbers_from_pdf_text(document, pdf)?;
    attach_formula_numbers_from_page_images(document, pdf, load, log)?;
    repair_formula_number_separators(document)?;
    for (key, count) in [
        ("toc_blocks_split", split_toc_blocks_with_text_layer(document, pdf)?),
        ("symbol_entries_split", split_symbol_blocks_with_text_layer(document, pdf)?),
    ] {
        if count > 0 {
            child_object(document, "derived")?.insert(key, count);
        }
    }
    Ok(())
}

/// 缩放一页；没有页面尺寸、也没有块的只换上尺寸，返回 `false`。
fn rescale_page(page: &mut Value, index: usize, size: [f64; 2]) -> Result<bool> {
    let raw = [py::float_or_zero(page.field("width")?)?, py::float_or_zero(page.field("height")?)?];
    let has_size = !(raw[0] <= 0.0 || raw[1] <= 0.0);
    if !has_size && py::truthy(page.field("blocks")?) {
        return Err(Error::runtime(format!(
            "OCR page {} has no usable size ({} x {}) but has blocks: its coordinates cannot be scaled to the PDF",
            index + 1,
            py::float_repr(raw[0]),
            py::float_repr(raw[1])
        )));
    }
    let fields = page.object_mut()?;
    fields.insert("width", size[0]);
    fields.insert("height", size[1]);
    fields.insert("unit", "pt");
    if !has_size {
        return Ok(false);
    }
    let scale = [size[0] / raw[0], size[1] / raw[1]];
    for block in children_mut(page, "blocks")? {
        rescale_field(block, scale)?;
        if py::truthy(block.field("geometry")?) {
            rescale_field(child_dict(block, "geometry", "get")?, scale)?;
        }
        for line in children_mut(block, "lines")? {
            rescale_field(line, scale)?;
            for span in children_mut(line, "spans")? {
                rescale_field(span, scale)?;
            }
        }
        for segment in loose_children_mut(block, "segments")?.iter_mut().filter(|item| item.as_object().is_some()) {
            rescale_field(segment, scale)?;
        }
    }
    Ok(true)
}

/// `item["bbox"] = scale_bbox(item.get("bbox", []), …)`
fn rescale_field(item: &mut Value, scale: [f64; 2]) -> Result<()> {
    let bbox = match item.find("bbox")? {
        Some(bbox) => scale_bbox(bbox, scale)?,
        None => Value::Array(Vec::new()),
    };
    item.object_mut()?.insert("bbox", bbox);
    Ok(())
}

/// 往外取整到千分位（左上角往小、右下角往大）：本来套在里面的框，缩放完还套在里面。不是四个数的原样还回去。
pub fn scale_bbox(value: &Value, [scale_x, scale_y]: [f64; 2]) -> Result<Value> {
    let Some([x0, y0, x1, y1]) = value.as_array() else { return Ok(value.clone()) };
    let thousandths = |value: &Value, scale: f64, snap: fn(f64) -> f64| {
        let scaled = snap(py::float(value)? * scale * 1000.0);
        if scaled.is_nan() {
            return Err(Error::value("cannot convert float NaN to integer"));
        }
        if scaled.is_infinite() {
            return Err(Error::overflow("cannot convert float infinity to integer"));
        }
        // 先变成整数再除，没有 -0。
        Ok((scaled + 0.0) / 1000.0)
    };
    Ok([
        thousandths(x0, scale_x, f64::floor)?,
        thousandths(y0, scale_y, f64::floor)?,
        thousandths(x1, scale_x, f64::ceil)?,
        thousandths(y1, scale_y, f64::ceil)?,
    ]
    .into_iter()
    .collect())
}

fn has_provider_layout(block: &Value, key: &str) -> Result<bool> {
    for item in block.children(key)?.iter().filter(|item| item.as_object().is_some()) {
        if item.text("bbox_precision")? == "provider_layout" {
            return Ok(true);
        }
    }
    Ok(false)
}

/// 没有真实行的文字块，按文字和块框估出行、收紧块边。有 `provider_layout` 真实行的（MinerU）原样保留。
pub fn rebuild_estimated_text_geometry(document: &mut Value) -> Result<()> {
    for page in children_mut(document, "pages")? {
        for block in children_mut(page, "blocks")? {
            rebuild_block(block)?;
        }
    }
    Ok(())
}

fn rebuild_block(block: &mut Value) -> Result<()> {
    let block_type = block.text("type")?.into_owned();
    let sub_type = block.text("sub_type")?.into_owned();
    let text = block.text("text")?.into_owned();
    let raw_label = block.child("source")?.text("raw_type")?.into_owned();
    let original: Value = py::list(block.field("bbox")?)?.into();
    let has_segments = has_provider_layout(block, "segments")?;
    let has_lines = has_provider_layout(block, "lines")?;
    if !has_segments && !has_lines {
        let tightened = tighten_text_bbox(&original, &text, &block_type, &sub_type)?;
        if !py::eq(&tightened, &original) {
            let fields = block.object_mut()?;
            fields.insert("bbox", tightened.clone());
            if fields.get("geometry").is_some_and(py::truthy) {
                child_object(block, "geometry")?.insert("bbox", tightened);
            }
            let metadata = block.field("metadata")?;
            let mut metadata = if py::truthy(metadata) { metadata.clone() } else { Object::new().into() };
            let fields = metadata.object_mut()?;
            fields.insert("provider_bbox_tightened", true);
            fields.insert("provider_bbox_original", original);
            block.object_mut()?.insert("metadata", metadata);
        }
    }
    let mut lines: Vec<Value>;
    if has_lines {
        lines = block.children("lines")?.iter().filter(|line| line.as_object().is_some()).cloned().collect();
    } else {
        let empty = Value::Array(Vec::new());
        let bbox = block.find("bbox")?.unwrap_or(&empty).clone();
        let segments = block.children("segments")?.into_owned();
        lines = build_lines(&bbox, &segments, &text, &raw_label, &block_type, &sub_type)?;
        if !lines.is_empty() {
            inherit_missing_segment_bboxes(&bbox, children_mut(block, "segments")?, &mut lines)?;
            block.object_mut()?.insert("lines", lines.clone());
        }
    }
    if lines.is_empty() || block.label("structure_role")? != "table_of_contents" {
        return Ok(());
    }
    let line_texts: Vec<String> = match block.child("content")?.field("line_texts")? {
        Value::Array(texts) => texts.iter().map(|text| py::str(text).into_owned()).collect(),
        other if !py::truthy(other) => Vec::new(),
        _ => return Ok(()),
    };
    let entries = build_toc_entries(&lines.into(), &line_texts)?;
    if entries.is_empty() {
        return Ok(());
    }
    let content = block.field("content")?;
    let mut content = if py::truthy(content) { content.clone() } else { Object::new().into() };
    let fields = content.object_mut()?;
    fields.insert("toc_entries", entries);
    fields.insert("text_flow", "preserve_lines");
    block.object_mut()?.insert("content", content);
    Ok(())
}
