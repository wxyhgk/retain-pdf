//! 读 OCR 阶段写的归一化文档。取一页要翻的块用 `retainpdf_blocks::items::extract_text_items`。
use retainpdf_blocks::document;
use retainpdf_json::Value;
use retainpdf_py::{path_text, read_json, repr, Error, Py, Result};
use std::path::Path;

/// 只收归一化文档，各家 OCR 的原始结果不认。
pub fn load_ocr_json(path: &Path) -> Result<Value> {
    let data = read_json(path)?;
    if document::is_normalized(&data)? {
        return Ok(data);
    }
    let schema = data.as_object().is_some().then(|| data.find("schema")).transpose()?.flatten();
    Err(Error::runtime(format!(
        "translate expects normalized document.v1.json (schema 'normalized_document_v1'); got schema={}: {}. If this is a raw \
         provider payload, run the ocr/normalize stage first to produce document.v1.json, then retry translate.",
        schema.map_or("''".into(), repr),
        path_text(path)
    )))
}

pub fn page_count(data: &Value) -> Result<usize> {
    Ok(document::pages(data)?.len())
}
