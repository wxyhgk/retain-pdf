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
//! - `rect`：矩形的交、并、切开；`pixels`：看页面画出来的样子（底色、墨迹）。
//! - `page`：一页的译文块；`base`：译文叠在上面的底稿；`engine`、`native`：进程内排正文和表格。
//! - `book`：整本正文排好、查公式、放好链接；`fit_report`：排得挤不挤的报告。
//! - `toc_replace`：目录页只换标题；`toc`：目录标题的末行留给页码；`tables`：翻译过的表格放回原表框里。
//! - `reader_layout`：阅读页照着画字的版面。
//! - `stage`：渲染阶段本身，照 spec 从头跑到写出 PDF；`translations`：读翻译阶段交过来的译文。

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
pub mod incremental;
pub mod item_text;
pub mod links;
pub mod measure;
pub mod obstacles;
pub mod page;
mod native;
mod parallel;
pub mod payload;
mod pixels;
mod place;
pub mod reader_layout;
pub mod rect;
pub mod stage;
pub mod tables;
pub mod toc;
pub mod toc_replace;
pub mod tokens;
pub mod translations;
pub mod typography;
pub mod word;

/// 画页面的参数：没内嵌的标准字体用自带的代替，不填字会缺。
pub fn picturing() -> retainpdf_pdf::Picturing<'static> {
    retainpdf_pdf::Picturing { substitute: &retainpdf_standard_fonts::substitute, ..Default::default() }
}
