//! 整理好以后的加工。每一步都直接改 `document`，报错的类型和 Python 版一样。

pub mod estimated_lines;
pub mod formula_number_ocr;
pub mod formula_numbers;
pub mod formula_tokens;
pub mod geometry;
pub mod normalize;
pub mod ocr_model;
pub mod page_bounds;
pub mod pdf;
pub mod pdf_text_recovery;
pub mod repeated_text;
mod sequence;
pub(crate) mod support;
pub mod symbol_pages;
pub mod toc;
pub mod toc_pages;
pub mod toc_scan_lines;
pub mod toc_upgrade;
pub mod unicode;
mod unicode_tables;
