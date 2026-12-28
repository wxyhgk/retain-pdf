//! 普通翻译前后的几道工序，逐块翻译本身不在这里。译前准备、收尾修复的 Python 版在 `backend/translation-classic` 的
//! `services/{preparation,agents}` 和 `workflow/phases/repair.py`，还没换下来；精修、编辑部的 Python 版已删。
//!
//! - [`preparation`]：开翻前通读全书，定下术语库和风格指南；
//! - [`repair`]：翻完以后，乱码的段落重建、被判不合格的修一遍、还空着的补上；
//! - [`refine`]：渲染前的精修——挑错、定点修改、出报告；`editorial` 模式是多轮的编辑部流程。
#![forbid(unsafe_code)]

mod ask;
mod editorial;
pub mod preparation;
pub mod refine;
pub mod repair;
