//! 文档里的块：翻译和渲染都从这里问「这一块是什么」。
//!
//! - [`Block`]：译文文件里的一块，或归一化文档里的一块，两种写法都认。
//! - [`document`]：读归一化文档 `document.v1`。
//! - [`items`]：从归一化文档的一页取出要翻的块。
//! - [`hints`]：OCR 留下的接续提示、补正文的标记。
//! - [`text_flow`]：一块文字连着排还是保留分行。
#![forbid(unsafe_code)]

mod block;
pub mod document;
pub mod hints;
pub mod items;
mod legacy;
pub mod text_flow;

pub use block::{Block, BLOCK_CLASSES};
