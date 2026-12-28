//! 翻译问模型的那一层，`backend/translation` 里 `llm`（不含译文校验）的 Rust 版。普通翻译、精翻、目录、表格都从这里发请求。
//!
//! 一个进程建一个 [`Client`]，各线程共用；真正发请求的 [`retainpdf_net::Http`] 由外面给。
//!
//! - [`Client::request`]：发一次。重试、限流退避、换掉不认的字段、记用量、写请求日志都在里面；
//! - [`Error`]：没问成是哪种错，Key 被拒时整份停下（[`check_credential`]）；
//! - [`Connections`]：每个「地址 + 模型」用哪种协议、思考开多深；
//! - [`ExecutorRoute`]：请求改由后端的模型执行器发，[`Client::translate_unit`]、[`Client::scoped`] 给每个请求定编号；
//! - [`structured`]：从回答里取 JSON；[`schemas`]：要模型按什么形状回答；
//! - [`ControlContext`]、[`TailQueue`]、[`infer_domain_context`]：说明和术语、最后重来的队列、领域识别。
#![forbid(unsafe_code)]

mod client;
mod clock;
mod connections;
mod control;
mod domain;
mod error;
mod executor;
pub mod payload;
mod plan;
mod rejection;
mod reply;
pub mod schemas;
mod settings;
pub mod structured;
mod tail;

pub use client::{Call, Client, DEFAULT_BASE_URL, DEFAULT_MODEL};
pub use clock::{Clock, SystemClock};
pub use connections::{Connection, Connections, Profile};
pub use control::{normalize_preparation_mode, ControlContext, GlossaryMode, Limits, Retry, TermScope, Timeouts};
pub use domain::{infer_domain_context, Infer};
pub use error::{
    check_credential, review_retry_delay, Error, Result, CONTENT_REJECTED_REASON, REGION_FAILURE_SUGGESTION, REGION_FAILURE_SUMMARY,
    REVIEW_MAX_RETRIES,
};
pub use executor::{ExecutorRoute, Translated, Unit};
pub use rejection::{classify_for_agent, Incomplete, IncompleteKind, Rejection, RejectionKind};
pub use settings::Settings;
pub use tail::{TailItem, TailQueue};

/// 往标准输出写一行，后端收进任务日志；写不出去就算了。
fn say(line: &str) {
    use std::io::Write;
    let mut out = std::io::stdout().lock();
    _ = out.write_all(format!("{line}\n").as_bytes()).and_then(|()| out.flush());
}
