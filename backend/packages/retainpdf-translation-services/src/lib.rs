//! 翻译的服务层，`backend/translation` 里 `services`、`llm/validation` 的 Rust 版。普通翻译、精翻都用它，它不认识任何一个引擎。
//! 要问模型的地方留成闭包，由调用方去发请求。
//!
//! - `policy`：哪些块不翻，翻的时候注意什么；
//! - `validation`：译文能不能用。
#![forbid(unsafe_code)]

pub mod policy;
pub mod validation;

pub use retainpdf_py::{Error, Result};
