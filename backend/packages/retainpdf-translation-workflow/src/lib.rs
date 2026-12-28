//! 翻译的流程层，`backend/translation` 里 `workflow` 的 Rust 版。排好先后、管好落盘，不认识任何一个引擎，也不发请求。
//!
//! - `pages`、`page_policies`、`fixed_translations`：开翻前把每页的译文文件摆好、每块翻不翻定好；
//! - `concurrency`：同时发几路请求；
//! - `checkpoint`：断点；`shutdown`：被要求停下时等在途的请求；
//! - `revision`：译完以后改一块或一段的译文。
#![forbid(unsafe_code)]

pub mod checkpoint;
pub mod concurrency;
pub mod fixed_translations;
pub mod page_policies;
pub mod pages;
pub mod revision;
pub mod shutdown;

pub use retainpdf_py::{Error, Result};
