//! 把译文排回 PDF。眼下有：
//!
//! - `cleanup`：原文的字擦哪些地方、哪些地方不许动、哪些页不擦。
//! - `rect`：矩形的交、并、切开。

#![forbid(unsafe_code)]

pub mod cleanup;
pub mod rect;
