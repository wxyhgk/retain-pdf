//! 翻译的公共部分，`backend/translation` 里 `core`、`artifacts`、提示词的 Rust 版。普通翻译、精翻、目录、表格都建在它上面，
//! 它不认识任何一个引擎，也不发请求。
//!
//! 译文文件里的一块（item）就是一个 [`retainpdf_json::Value`] 对象，一页是一个数组；字段名和落盘格式两边共用，
//! 所以这里不另造结构体。块的语义（是不是标题、图注……）在 `retainpdf-blocks`。
//!
//! - `item`、`text_rules`：一块的原文，和只看文字就能下的判断；
//! - `placeholders`、`terms`、`prompts`、`user_instructions`：占位符写法、术语表、提示词；
//! - `payload`：译文文件读写、建模板、拼成翻译单元、保护公式和术语、切开写回；
//! - `orchestration`、`reading_order`、`context`：给块分组、阅读顺序、发给模型的上下文；`ocr` 读归一化文档；
//! - `artifacts`、`status`：诊断、请求日志、限流，哪些块没译出来；
//! - `engine`、`provider`：什么变了译文就不能复用，用的是哪家。
//! - `value`：从一块里取字段的写法，翻译的几个包共用。
#![forbid(unsafe_code)]

pub mod artifacts;
pub mod context;
pub mod engine;
pub mod hash;
pub mod item;
pub mod ocr;
pub mod orchestration;
pub mod payload;
pub mod placeholders;
pub mod prompts;
pub mod provider;
pub mod reading_order;
pub mod status;
pub mod terms;
pub mod text_rules;
pub mod user_instructions;
pub mod value;

pub use retainpdf_py::{Error, Result};

/// 译文文件，页码（从 0 数）→ 这一页的块。
pub type Pages = std::collections::BTreeMap<i64, Vec<retainpdf_json::Value>>;

/// 页 → 块号，说的是哪些块改了。
pub type ItemsByPage = std::collections::BTreeMap<i64, std::collections::BTreeSet<String>>;
