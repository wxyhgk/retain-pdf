//! 学习版（英语学习）：把已经翻好的中文译文按词典换进一部分英文词。只用程序，不调模型。
//!
//! - `dictionary`：编译进程序的词库（ECDICT 整理出来的，见 `lexicon/README.md`）；
//! - `words`：一段原文加它的译文，挑出哪几个中文词换成哪个英文词；
//! - `build`：把一个任务的 `translated/` 抄一份、换好词，交给渲染。
//!
//! 方案：`docs/ops/planning/study-version/20261225-学习版第一步.md`。
#![forbid(unsafe_code)]

mod build;
mod dictionary;
mod words;

pub use build::{build, build_for_render};
pub use dictionary::{dictionary, Dictionary, LEVELS};
pub use words::{apply, choose, sentence_pairs, Kind, Options, Placed, Swap};
