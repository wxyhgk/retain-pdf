//! 处理请求时 panic 了：回标准的 500 信封，日志记下 panic 的内容（2026-12-24）。
//!
//! 以前没有这一层：panic 只断掉那一条连接，客户端看到的是「连接被关了」，没有状态码，也没有能拿去查日志的编号。
//! 只兜得住回应头发出去之前的 panic；流式回应（进度流、下载）发到一半的照旧断开连接。

use std::any::Any;

use axum::response::{IntoResponse, Response};
use tower_http::catch_panic::CatchPanicLayer;

use crate::error::AppError;

type PanicResponse = fn(Box<dyn Any + Send + 'static>) -> Response;

pub(crate) fn catch_panic_layer() -> CatchPanicLayer<PanicResponse> {
    CatchPanicLayer::custom(panic_response as PanicResponse)
}

/// panic 的内容只进日志（`AppError::Internal` 记它、给编号），不回给调用方。
fn panic_response(panic: Box<dyn Any + Send + 'static>) -> Response {
    let message = panic
        .downcast_ref::<String>()
        .map(String::as_str)
        .or_else(|| panic.downcast_ref::<&str>().copied())
        .unwrap_or("(no message)");
    AppError::internal(format!("request handler panicked: {message}")).into_response()
}
