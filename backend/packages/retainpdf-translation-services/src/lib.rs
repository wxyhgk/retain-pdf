//! 翻译的服务层，`backend/translation` 里 `services`、`llm/validation` 的 Rust 版。普通翻译、精翻都用它，它不认识任何一个引擎。
//! 要问模型的地方留成闭包，由调用方去发请求。
//!
//! - `context`：每块的前后文，提示词里的领域说明；
//! - `continuation`：被分栏、换页切开的一段话，连成一组；
//! - `policy`：哪些块不翻，翻的时候注意什么；
//! - `finalization`：最后还空着的块，用最简单的提示词再翻一遍；
//! - `glossary_usage`：术语表用上了多少；
//! - `memory`：边翻边记的术语，接口由普通翻译引擎实现；
//! - `qa`：翻译质量报告；
//! - `results`：模型的结果写回各块，攒一批落一次盘；
//! - `review_report`：全书逐块审查的结果；
//! - `validation`：译文能不能用。
#![forbid(unsafe_code)]

pub mod context;
pub mod continuation;
pub mod finalization;
pub mod glossary_usage;
pub mod memory;
pub mod policy;
mod pool;
pub mod qa;
pub mod results;
pub mod review_report;
pub mod validation;

pub use retainpdf_py::{Error, Result};
