//! 翻译的流程层，`backend/translation` 里 `workflow` 的 Rust 版。排好先后、管好落盘，不认识任何一个引擎。
//!
//! - `engine`：引擎的口子，底座给它备好什么、它交回什么；
//! - `execute`：翻一本书从头到尾：建计划、开断点、叫引擎、查漏、写清单；
//! - `prepare`：开翻前每个引擎都要走的几步，`review_memo` 记下模型判过的接续；
//! - `pages`、`page_policies`、`fixed_translations`：开翻前把每页的译文文件摆好、每块翻不翻定好；
//! - `concurrency`：同时发几路请求；
//! - `checkpoint`：断点；`shutdown`：被要求停下时等在途的请求；
//! - `revision`：译完以后改一块或一段的译文。
#![forbid(unsafe_code)]

pub mod checkpoint;
pub mod concurrency;
pub mod engine;
pub mod execute;
pub mod fixed_translations;
pub mod page_policies;
pub mod pages;
pub mod prepare;
pub mod review_memo;
pub mod revision;
pub mod shutdown;

pub use retainpdf_py::{Error, Result};
