//! 公式处理。
//!
//! - `spans`：从文本里找公式，`$…$` 行内、`$$…$$` 行间；
//! - `checks`：不用渲染器就能判断的问题；
//! - `direct_typst`：译文里 `$…$` 的机械格式规整；
//! - `source_repair`、`normalize`、`render_prep`：交给渲染器之前的改写；
//! - `typeset`、`render_check`：公式布局和翻译质检共用的 TeX 解析器；
//! - `registry`：LaTeX 命令登记表（`latex_commands.json`）。
//!
//! 公式布局遇到未支持的命令返回错误，由渲染阶段保留对应的原文块。
#![forbid(unsafe_code)]

pub mod typeset;
pub mod checks;
pub mod direct_typst;
pub mod normalize;
pub mod registry;
pub mod render_check;
pub mod render_prep;
pub mod source_repair;
pub mod spans;

pub use retainpdf_py::{Error, Result};

/// 前面有奇数个反斜杠。
fn is_escaped(text: &str, at: usize) -> bool {
    text[..at].bytes().rev().take_while(|byte| *byte == b'\\').count() % 2 == 1
}

/// `at` 处的反斜杠后面那一串拉丁字母（可能是空的）。
fn command_name(text: &str, at: usize) -> &str {
    let rest = &text[at + 1..];
    &rest[..rest.bytes().take_while(u8::is_ascii_alphabetic).count()]
}
