//! 翻译的流程层，`backend/translation` 里 `workflow` 的 Rust 版。排好先后、管好落盘，不认识任何一个引擎，也不发请求。
//!
//! - `checkpoint`：断点。
//! - `revision`：译完以后改一块或一段的译文。
#![forbid(unsafe_code)]

pub mod checkpoint;
pub mod revision;

pub use retainpdf_py::{Error, Result};
