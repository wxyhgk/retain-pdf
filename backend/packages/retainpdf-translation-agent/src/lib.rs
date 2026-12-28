//! 翻译 agent 的核心，和 Python 包 `retainpdf_translation_agent` 行为一样：发的请求、收不收模型的回答、
//! 落盘的断点和请求缓存逐字节相同，旧任务接着跑得下去。
//!
//! 接线这样用：
//!
//! ```ignore
//! let mut agent = Agent::new(Options { model, reviewer_model, send, cache_dir, effort, instructions });
//! let run = DocumentRun { state_dir, glossary, structure: Structure::Section };
//! let outcome = run.run(&mut agent, pages, &mut |page| { /* 写回译文，页里带着这时的 calls 和 usage */ Ok(()) })?;
//! ```
//!
//! 调模型是一个闭包：收 Anthropic Messages 的请求体，交回回答的 JSON。直连 Anthropic 用 [`http::Messages`]，
//! 走 OpenAI 协议的由接线换算。
//!
//! 有意和 Python 不一样的：正则走到步数上限当没配上（Python 会一直转）。
#![forbid(unsafe_code)]

mod agent;
mod answer;
mod breaks;
mod checks;
mod context;
mod contract;
mod error;
pub mod http;
mod memory;
mod names;
mod polish;
mod reader;
mod review;
mod runner;
mod section;
mod text;
mod translationese;
mod typography;
mod units;

pub use agent::{Agent, Call, Options, Send, Usage, DEFAULT_MODEL, PROMPT_VERSION};
pub use checks::{escape_currency, nothing_to_translate, CHECKS_VERSION};
pub use contract::{BlockInput, BlockResult, Draft, Group, Issue, PageInput, Results, Severity, Status, CONTRACT_VERSION};
pub use error::{Error, Result, Stop};
pub use memory::{glossary_from_entries, Glossary, Term};
pub use runner::{DocumentRun, PageDone, RunOutcome, Structure, EDITORIAL_EVENT_VERSION, EVENTS_FILE};
pub use section::SECTION_VERSION;

#[cfg(test)]
mod tests;
