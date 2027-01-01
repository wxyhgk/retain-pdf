//! OCR 阶段（`provider-ocr`）：原文交给 OCR，存好原始结果，整理成 `document.v1`，边做边公布到 `ocr/stream/`。
//!
//! 只做后端会起的几种：GLM-OCR、Paddle 按片并行、PaddleOCR 命令行、配置里的本机命令。
//! Paddle 整份一个任务和 MinerU 由后端（`retainpdf-runner` 的 `ocr_flow`）自己发请求，不经过这里。
//!
//! 请求过的片不会再请求：每片的原始结果一到就落盘，重跑时按原文的 sha256 认。
#![forbid(unsafe_code)]

pub mod config;
pub mod digital;
mod encode;
pub mod failures;
pub mod glm;
mod local_command;
mod normalize;
pub mod paddle;
pub mod pages;
mod process;
pub mod retry;
pub mod spec;
pub mod stage;

/// 发请求的接口在 `retainpdf-net`，这里照旧叫 `http`。
pub use retainpdf_net::blocking as http;

pub use stage::run;

use http::Http;
use retainpdf_normalize::passes::ocr_model::{OcrModel, Unavailable};
use retainpdf_stage_base::error::ErrorInfo;
use retainpdf_stage_base::events::Events;
use retainpdf_stage_base::log::Log;
use spec::{Dirs, Spec};
use std::path::PathBuf;
use std::time::{Duration, Instant};

pub type Error = Box<ErrorInfo>;
pub type Result<T> = std::result::Result<T, Error>;

pub(crate) fn runtime(message: impl Into<String>) -> Error {
    ErrorInfo::new("RuntimeError", message).into()
}

/// 环境变量去掉两头空白；没设是空串。
pub(crate) fn env(name: &str) -> String {
    retainpdf_py::strip(&std::env::var(name).unwrap_or_default()).to_owned()
}

/// 整数的环境变量，没写、写错用默认。
pub(crate) fn env_int(name: &str, default: i64) -> i64 {
    retainpdf_py::int(&env(name).into()).ok().and_then(|value| value.as_i64()).unwrap_or(default)
}

pub(crate) fn env_float(name: &str, default: f64) -> f64 {
    retainpdf_py::float(&env(name).into()).unwrap_or(default)
}

/// 要用的时候才加载扫描件认编号的小模型；没有就给 `ocr_model::no_model`。
pub type LoadModel = dyn Fn() -> std::result::Result<&'static dyn OcrModel, Unavailable> + Sync;

/// 正在跑的任务，各家共用。
pub struct Job<'a> {
    pub spec: Spec,
    pub dirs: Dirs,
    pub events: Events,
    pub log: Log,
    pub http: &'a dyn Http,
    pub clock: &'a dyn Clock,
    pub load_model: &'a LoadModel,
    /// 服务商的 Key、Token。只进请求头或子进程的环境变量。
    pub credential: String,
}

/// 看表和等；测试里换成不真等的。
pub trait Clock: Sync {
    /// 秒，只用来算隔了多久。
    fn now(&self) -> f64;
    fn sleep(&self, time: Duration);
}

pub struct SystemClock(Instant);

impl Default for SystemClock {
    fn default() -> Self {
        Self(Instant::now())
    }
}

impl Clock for SystemClock {
    fn now(&self) -> f64 {
        self.0.elapsed().as_secs_f64()
    }

    fn sleep(&self, time: Duration) {
        std::thread::sleep(time);
    }
}

/// 一家做完了交回来的。
pub(crate) struct Done {
    pub source_pdf: PathBuf,
    /// 服务商的原始结果。
    pub result: PathBuf,
}
