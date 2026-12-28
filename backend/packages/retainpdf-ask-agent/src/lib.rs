//! 阅读页提问的自带 agent（以前是 Python 的 `backend/ask-agent`）。
//!
//! - [`run`]：ACP 服务端，标准输入输出、每行一条 JSON-RPC；输入输出、环境变量、发请求的一方都由调用方给，
//!   单独起进程或在后端进程里跑都行。[`run_summarize`] 是压缩对话的那个子命令。
//! - [`stream`]：三种协议的流式模型请求、思考档位，重排 agent 也用它。
//! - [`http`]：发请求的接口（`retainpdf-net`）。真的实现在 `retainpdf-http` 的 `ModelHttp`。
//!
//! 给模型的话、协议消息、请求体和 Python 版逐字节一样，用 `tools/compare.py` 对。
#![forbid(unsafe_code)]

mod backend;
mod control;
mod convert;
mod error;
pub mod memory;
pub mod openui;
mod run;
mod selection;
pub mod server;
pub mod stream;
mod summarize;
mod text;
mod thinking_choice;
mod thinking_probe;
pub mod tools;
mod wire;

pub use backend::Call;
pub use error::{Error, Rejected, Result};
pub use retainpdf_net as http;
pub use retainpdf_py as py;
pub use run::{run, run_summarize, Env};
pub use wire::{thinking_menu, Protocol, ThinkingMenu};
