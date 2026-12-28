//! 把译文排回 PDF。眼下有：
//!
//! - `analysis`：每一页是文字页、扫描件还是画满线条的。
//! - `cleanup`：原文的字擦哪些地方、哪些地方不许动、哪些页不擦。
//! - `colors`：译文块的底色和字色。
//! - `item_text`：一块译文到底排什么字；`engine_text`：转成引擎要的写法（`tokens` 切开公式和字，`typography` 管中文排版）。
//! - `payload`：排版引擎的输入；`measure` 量原文字号、首行缩进。
//! - `formulas`：排完以后查有没有没排成的公式。
//! - `links`：原文的链接挪到译文里对应的字上。
//! - `obstacles`：原页上译文不该压到的线条、图片、墨迹，交给排版引擎。
//! - `rect`：矩形的交、并、切开。

#![forbid(unsafe_code)]

pub mod analysis;
pub mod base;
pub mod book;
pub mod cleanup;
pub mod colors;
pub mod engine;
pub mod engine_text;
pub mod fit_report;
pub mod formulas;
pub mod item_text;
pub mod links;
pub mod measure;
pub mod obstacles;
pub mod page;
mod parallel;
pub mod payload;
mod place;
pub mod rect;
pub mod tables;
pub mod toc;
pub mod toc_replace;
pub mod tokens;
pub mod typography;
