//! 整理好以后的加工。每一步都直接改 `document`，报错的类型和 Python 版一样。

pub mod estimated_lines;
pub mod formula_numbers;
pub mod formula_tokens;
pub mod normalize;
pub mod page_bounds;
pub mod pdf;
pub mod repeated_text;
mod support;
pub mod toc;
pub mod unicode;
mod unicode_tables;
