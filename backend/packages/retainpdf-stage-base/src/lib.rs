//! 各阶段的底座，`backend/base`（`retainpdf_base`）的 Rust 版；翻译、OCR、渲染都用，它谁也不依赖。
//!
//! - `events`：阶段事件，写 `logs/pipeline_events.jsonl`，阶段观察再交给 [`events::EventSink`]；
//! - `upstream_wait`：服务商限流等待报进阶段进度；
//! - `upstream`：失败的上游信息 `{provider, http_status, code}`；
//! - `error`、`failure`：一次失败的描述，和把它归类成 `structured failure json` 那一行；
//! - `usage`：模型用量台账；
//! - `ocr_stream`：OCR 做完一段公布一段；
//! - `io`：JSON 落盘、原子写；`paths`：输出根和缓存目录、任务目录里各子目录的名字；
//! - `log`：[`log!`]、[`log_error!`]，[`log::Log`]，读的一方走了也不出错的日志；
//! - `secrets`、`cache_ttl`、`toc_upgrade`、`contracts`。
//!
//! 和 Python 版的一处根本不同：没有「当前活动的事件 writer」这类全局状态。一个进程里可能同时跑几个任务，
//! 所以 [`events::Events`]、[`usage::Ledger`] 由调用方拿着往下传。
#![forbid(unsafe_code)]

pub mod cache_ttl;
pub mod contracts;
pub mod error;
pub mod events;
pub mod failure;
pub mod io;
pub mod log;
pub mod ocr_stream;
pub mod paths;
pub mod secrets;
pub mod spec;
pub mod time;
pub mod toc_upgrade;
pub mod upstream;
pub mod upstream_wait;
mod url;
pub mod usage;

pub use retainpdf_py::{Error, Result};

/// 环境变量去掉两头空白；没设是空串。
fn env(name: &str) -> String {
    retainpdf_py::strip(&std::env::var(name).unwrap_or_default()).to_owned()
}

/// 往标准输出写一行；写不出去就算了。
fn say(line: &str) {
    use std::io::Write;
    let mut out = std::io::stdout().lock();
    _ = out.write_all(format!("{line}\n").as_bytes()).and_then(|()| out.flush());
}
