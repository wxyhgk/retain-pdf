//! 模型的结果写回各块：[`ResultApplier`] 写到内存里、说出哪些块变了；[`Flusher`] 攒一批落一次盘。
mod apply;
mod flush;

pub use apply::{expand_duplicates, Duplicate, Duplicates, ResultApplier};
pub use flush::Flusher;

use retainpdf_py::{Error, Result};
use retainpdf_translation_core::payload::save_translations;
use retainpdf_translation_core::Pages;
use std::collections::BTreeMap;
use std::path::PathBuf;

/// 存这几页。
pub fn save_pages(book: &mut Pages, paths: &BTreeMap<i64, PathBuf>, pages: impl IntoIterator<Item = i64>) -> Result<()> {
    for page in pages {
        let missing = || Error::key(page.to_string());
        save_translations(paths.get(&page).ok_or_else(missing)?, book.get_mut(&page).ok_or_else(missing)?)?;
    }
    Ok(())
}
