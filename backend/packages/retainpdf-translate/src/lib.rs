//! 翻译阶段，`retainpdf_pipeline.translate` 的 Rust 版。后端把要做的写在 `translate.spec.json` 里（[`Spec`]），
//! [`run`] 从归一化文档翻到译文、清单、总结，不排版。
//!
//! 正文交给翻译引擎（`retainpdf-translation-workflow` 的底座，加上 `retainpdf-translation-agent-engine` 或普通的 `retainpdf-translation-classic`），这里管它前后的事：
//!
//! - `toc_upgrade`：重翻时把旧归一化文档里没拆的目录补拆；
//! - `toc`：目录、符号表一次翻完，作为定译和正文同时跑；
//! - `toc_context`：实验开关，翻译前让模型核对目录页，默认关；
//! - `tables`：正文翻完再翻表格；
//! - `prewarm`：OCR 期间先认领域，只是预热缓存。
//!
//! 另外几样由后端按需叫：`replay` 重翻一块看看，`revise` 改一块译文，`diagnose` 让模型看看任务为什么失败。
#![forbid(unsafe_code)]

mod chat;
#[cfg(test)]
mod choices_tests;
mod diagnose;
#[cfg(test)]
mod extras_tests;
mod prewarm;
mod replay;
mod revise;
mod screenshot;
mod spec;
mod stage;
mod tables;
#[cfg(test)]
mod tests;
mod toc;
mod toc_context;
mod toc_upgrade;

pub use diagnose::diagnose_failure;
pub use prewarm::prewarm_domain;
pub use replay::replay;
pub use revise::revise;
pub use spec::Spec;
pub use stage::run;
