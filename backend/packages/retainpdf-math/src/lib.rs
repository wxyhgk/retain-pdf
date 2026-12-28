//! 公式处理，`backend/math`（`retainpdf_math`）的 Rust 版，结果逐字节一致。
//!
//! - `spans`：从文本里找公式，`$…$` 行内、`$$…$$` 行间；
//! - `checks`：不用渲染器就能判断的问题；
//! - `direct_typst`：译文里 `$…$` 的机械格式规整；
//! - `source_repair`、`normalize`、`render_prep`：交给渲染器之前的改写；
//! - `render_check`：问排版引擎能不能渲染；
//! - `registry`：LaTeX 命令登记表（`latex_commands.json`）。
//!
//! 返回 `Result` 的只会因为两件事失败：Python 那边也会抛的 `ValueError`（花括号不配对），和正则步数到了上限。
#![forbid(unsafe_code)]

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
