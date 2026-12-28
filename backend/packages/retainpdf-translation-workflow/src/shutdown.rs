//! 翻译期间被要求停下（SIGTERM）：先把在途的模型请求等回来，再退出。
//!
//! 直接死掉的话，已经发出去的请求在请求日志里没有下文，下次启动全算「结果不明」，任务不自动续跑，要用户确认重复计费。
//! 所以关上闸门不再发新的，等一小会儿让在途的写上终态；还没回来的照旧算结果不明。
//! 不去打断正在跑的线程：打断会让调用方把块记成失败写进断点。
//!
//! 装信号处理是调用方的事：收到第一个信号就在另一个线程里调 [`drain`]，然后用 [`EXIT_CODE`] 退出；后面再来的信号不理。
use retainpdf_py::float;
use retainpdf_stage_base::log_error;
use retainpdf_translation_core::artifacts::DispatchGate;
use std::time::Duration;

/// 和被 SIGTERM 杀掉一样。
pub const EXIT_CODE: i32 = 128 + 15;

/// 最多等多久：默认 2 秒，比后端给的 3 秒宽限短。环境变量 `RETAIN_TRANSLATION_SHUTDOWN_DRAIN_SECONDS` 可以改，30 秒封顶。
pub fn grace() -> Duration {
    let set = std::env::var("RETAIN_TRANSLATION_SHUTDOWN_DRAIN_SECONDS").ok();
    let seconds = set.and_then(|value| float(&value.into()).ok()).filter(|seconds| !seconds.is_nan());
    Duration::from_secs_f64(seconds.unwrap_or(2.0).clamp(0.0, 30.0))
}

/// 关上闸门，等在途的请求。都回来了返回 true。
pub fn drain(gate: &DispatchGate, grace: Duration) -> bool {
    let (inflight, seconds) = (gate.begin_drain(), grace.as_secs_f64());
    log_error!(
        "translation: SIGTERM received; no new model requests, waiting up to {seconds:.1}s for {inflight} in-flight request(s)"
    );
    let is_settled = gate.wait_idle(grace);
    if is_settled {
        log_error!("translation: in-flight requests settled; exiting");
    } else {
        log_error!(
            "translation: {} request(s) still in flight after {seconds:.1}s; they stay unresolved in the request journal \
             (next start waits for user confirmation)",
            gate.inflight()
        );
    }
    is_settled
}
