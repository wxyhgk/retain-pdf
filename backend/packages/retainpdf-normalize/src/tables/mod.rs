//! 表格模型 `table.v1`：结构来自 OCR 的表格 HTML，格子的位置和原文来自原文 PDF 的文字层。
//!
//! - `html`：表格 HTML 怎么读（和 Python 的 `html.parser` 切得一样）；`entities`：`&amp;` 这类引用；
//! - `grid`：HTML 变成逻辑网格，每格起始行列、跨几行几列；
//! - `text_layer`：表格框里的文字拼成词、排成行，标出上下标；`symbol_fonts`：文字层错码的符号字体；
//! - `assemble`：哪几行文字属于第几行表格、每个词落在哪一列；
//! - `model`：拼成 `table.v1`；`structure`：给表格 agent 的结构初稿，和按它改过的初稿重建。
mod assemble;
mod entities;
mod grid;
mod html;
mod model;
mod structure;
mod symbol_fonts;
mod text_layer;

pub use entities::unescape;
pub use grid::{drop_caption_rows, parse_html_grid, GridCell, HtmlGrid};
pub use model::{build_table_model, content_kind, suggested_action, TABLE_MODEL_VERSION};
pub use structure::{table_structure, TableStructure, STRUCTURE_SOURCE};
pub use symbol_fonts::fix_symbol_char;
pub use text_layer::{table_text_lines, TextLine, Word};
