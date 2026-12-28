//! 一页一个的译文文件：翻哪几页，文件叫什么，开翻前怎么摆好。
use retainpdf_blocks::items::extract_text_items;
use retainpdf_json::Value;
use retainpdf_py::{path_text, Error, Result};
use retainpdf_translation_core::payload::{ensure_translation_template, load_translations, summarize_payload};
use retainpdf_translation_core::Pages;
use retainpdf_translation_services::results::save_pages;
use std::collections::BTreeMap;
use std::ops::RangeInclusive;
use std::path::{Path, PathBuf};

/// 页码 → 译文文件。
pub type PagePaths = BTreeMap<i64, PathBuf>;

/// 从 0 数，两头都算；`end_page` 是负数就到最后一页。
pub fn resolve_page_range(total_pages: usize, start_page: i64, end_page: i64) -> Result<RangeInclusive<usize>> {
    let last = total_pages as i64 - 1;
    let start = start_page.max(0);
    let stop = if end_page < 0 { last } else { end_page.min(last) };
    if start > stop {
        return Err(Error::runtime(format!("Invalid page range: start_page={start}, end_page={stop}")));
    }
    Ok(start as usize..=stop as usize)
}

/// 2026-10-30 前文件名里带模型名；已经有旧名字的接着用，免得同一页出现两份。
pub fn page_path(dir: &Path, page: i64) -> PathBuf {
    let old = dir.join(format!("page-{:03}-deepseek.json", page + 1));
    if old.exists() { old } else { dir.join(format!("page-{:03}.json", page + 1)) }
}

/// 没有译文文件的页建一份，有的接着用，再全部读进来。`document` 是归一化文档。
pub fn load_pages(
    document: &Value, dir: &Path, range: impl IntoIterator<Item = usize>, math_mode: &str,
) -> Result<(PagePaths, Pages)> {
    std::fs::create_dir_all(dir)?;
    let (mut paths, mut book) = (PagePaths::new(), Pages::new());
    for page in range {
        let items = extract_text_items(document, page)?;
        let page = page as i64;
        let path = page_path(dir, page);
        ensure_translation_template(&items, &path, math_mode)?;
        book.insert(page, load_translations(&path, true)?);
        paths.insert(page, path);
    }
    Ok((paths, book))
}

/// 所有页都存盘。
pub fn save_all(book: &mut Pages, paths: &PagePaths) -> Result<()> {
    let pages: Vec<_> = book.keys().copied().collect();
    save_pages(book, paths, pages)
}

/// 每页译了几块、跳过几块，写进结果清单。
pub fn page_summaries(book: &Pages, paths: &PagePaths) -> Result<Vec<Value>> {
    book.iter().map(|(page, items)| summarize_payload(items, &path_text(&paths[page]), *page, 0)).collect()
}
