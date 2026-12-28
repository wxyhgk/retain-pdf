//! 把各家 OCR 的原始结果整理成统一的 `document.v1`，结果和原来的 Python 版逐字节一致。
//!
//! - `providers`：各家原始结果怎么读；
//! - `schema`：`document.v1` 的默认值、词表、分类、校验、报告；
//! - `passes`：整理好以后的加工（目录、符号表、公式编号、补行、对齐到 PDF）；
//! - `tables`：表格模型 `table.v1`；
//! - `source_pdf`：用 `retainpdf-pdf` 读原文；`stage`：从原始结果到落盘的整个阶段；
//! - `py`：Python 怎么看 JSON 值（`retainpdf-py` 包），前面几个都靠它。
#![forbid(unsafe_code)]

pub mod passes;
pub mod providers;
pub mod schema;
pub mod source_pdf;
pub mod stage;
pub mod tables;

pub use retainpdf_py as py;
