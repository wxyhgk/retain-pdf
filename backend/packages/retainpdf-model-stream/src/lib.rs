//! 流式问模型。阅读页提问的 agent（`retainpdf-ask-agent`）和手机版重排的 agent（`retainpdf-layout-agent`）共用，两边互不依赖。
//!
//! - [`stream`]：三种协议的流式请求、思考档位；
//! - [`wire`]：`retainpdf-model-wire` 的协议写法，加几个取值的小工具；
//! - [`Error`]：报错，服务商回了错误状态码时带着 [`Rejected`]；
//! - [`store`]：记在本地的小 JSON 文件（思考档位的缓存、用户上次选的档位）；
//! - [`cache_path`]：思考档位的缓存放在哪。
//!
//! 翻译问模型走另一层 `retainpdf-model-client`（整个回答一次读完，带重试、限流、记账）。
#![forbid(unsafe_code)]

mod error;
pub mod store;
pub mod stream;
mod thinking_probe;
pub mod wire;

pub use error::{Error, Rejected, Result};
pub use thinking_probe::cache_path;
