//! 同时放几个请求出去：撞了上限就降，顺了再慢慢加。
//!
//! 降速之前就发出去的请求，回来报的 429、5xx、断线算同一次撞上限，不再降——不然一开局几个请求一起挨 429，
//! 32 → 16 → 8 连砍几刀，一本书的请求量加不回去。撞上限时在跑的路数记成回升目标，先快速升回那里，再往上慢慢试。
use super::journal::lock;
use retainpdf_json::{object, Value};
use std::sync::{Condvar, Mutex, MutexGuard, PoisonError};
use std::time::{Duration, Instant};

/// 拿到的槽位，还的时候带回来。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Slot {
    /// 拿的时候已经降过几次速。
    cuts: u32,
}

/// 预热：开头只放一个请求，让服务商把公共的系统提示词写进前缀缓存，也免得一起冷启动。
struct Warmup {
    /// 预热完恢复到几路。
    limit: usize,
    /// 最多等多久；`None` 是等第一个请求回来。Anthropic 的缓存在响应开始后就能用，不必等它结束。
    max_wait: Option<Duration>,
    started: Option<Instant>,
}

struct State {
    inflight: usize,
    limit: usize,
    initial: usize,
    peak: usize,
    floor: usize,
    /// 撞上限时在跑几路，减 2；回升先回到这里。
    ceiling: usize,
    /// 降过几次速。
    cuts: u32,
    success_streak: u32,
    slow_streak: u32,
    failures: u32,
    warmup: Option<Warmup>,
}

pub struct Limiter {
    /// 配置的路数，最多到这里。
    max: usize,
    /// DeepSeek 官方：扛得住，偶尔超时不降速。
    is_high_capacity: bool,
    state: Mutex<State>,
    freed: Condvar,
}

impl State {
    fn end_warmup(&mut self) {
        if let Some(warmup) = self.warmup.take() {
            self.limit = self.limit.max(warmup.limit);
        }
    }

    fn cut(&mut self, ratio: f64) {
        self.limit = ((self.limit as f64 * ratio) as usize).max(self.floor);
    }

    fn succeed(&mut self, max: usize, elapsed_ms: u64, needed: u32) {
        self.failures = 0;
        self.slow_streak = 0;
        self.success_streak += 1;
        if elapsed_ms <= 15_000 && self.success_streak >= needed && self.limit < max {
            self.limit += 1;
            self.peak = self.peak.max(self.limit);
            self.success_streak = 0;
        }
    }
}

impl Limiter {
    pub fn new(workers: usize, is_high_capacity: bool) -> Self {
        let max = workers.max(1);
        let state = State {
            inflight: 0,
            limit: max,
            initial: max,
            peak: max,
            floor: max.min(8),
            ceiling: 0,
            cuts: 0,
            success_streak: 0,
            slow_streak: 0,
            failures: 0,
            warmup: None,
        };
        Self { max, is_high_capacity, state: Mutex::new(state), freed: Condvar::new() }
    }

    /// 重新定开局几路、最低几路（不给是 8），要不要预热、预热最多等多久。
    pub fn configure(&self, initial: usize, floor: Option<usize>, warmup: bool, max_wait: Option<Duration>) {
        let limit = initial.clamp(1, self.max);
        let mut state = lock(&self.state);
        state.warmup = (warmup && limit > 1).then_some(Warmup { limit, max_wait, started: None });
        state.limit = if state.warmup.is_some() { 1 } else { limit };
        state.initial = limit;
        state.peak = state.peak.max(limit);
        state.floor = floor.unwrap_or(8).clamp(1, limit);
        self.freed.notify_all();
    }

    /// 开局几路，预热前后都一样。
    pub fn initial_limit(&self) -> usize {
        lock(&self.state).initial
    }

    /// 等到有空位。
    pub fn acquire(&self) -> Slot {
        let mut state = lock(&self.state);
        while state.inflight >= state.limit {
            let waited_enough = state.warmup.as_ref().is_some_and(|warmup| {
                warmup.max_wait.zip(warmup.started).is_some_and(|(max, started)| started.elapsed() >= max)
            });
            if waited_enough {
                state.end_warmup();
                self.freed.notify_all();
                continue;
            }
            state = self.wait(state);
        }
        if let Some(warmup) = &mut state.warmup {
            warmup.started.get_or_insert_with(Instant::now);
        }
        state.inflight += 1;
        Slot { cuts: state.cuts }
    }

    fn wait<'a>(&'a self, state: MutexGuard<'a, State>) -> MutexGuard<'a, State> {
        self.freed.wait_timeout(state, Duration::from_millis(250)).unwrap_or_else(PoisonError::into_inner).0
    }

    pub fn release(&self, slot: Slot, result: super::RequestResult) {
        let mut state = lock(&self.state);
        let inflight = state.inflight;
        state.inflight = inflight.saturating_sub(1);
        // 第一个请求成没成都结束预热，不能让整次运行一直一路一路地跑。
        state.end_warmup();
        self.adjust(&mut state, slot, result, inflight);
        self.freed.notify_all();
    }

    fn adjust(&self, state: &mut State, slot: Slot, result: super::RequestResult, inflight: usize) {
        let is_stale = slot.cuts < state.cuts;
        let is_overloaded = matches!(result.status_code, Some(408 | 429 | 500 | 502 | 503 | 504));
        let is_timeout = matches!(result.error_class, "ReadTimeout" | "ConnectTimeout" | "Timeout" | "ConnectionError");
        if !result.is_success {
            if !is_overloaded && !is_timeout {
                return;
            }
            state.failures += 1;
            state.success_streak = 0;
            state.slow_streak = 0;
            if is_stale {
                return;
            }
            if is_overloaded {
                let is_limited = result.status_code == Some(429);
                state.cut(if self.is_high_capacity || is_limited { 0.75 } else { 0.5 });
                if is_limited {
                    state.ceiling = inflight.saturating_sub(2).max(state.floor);
                    state.limit = state.limit.min(state.ceiling);
                }
            } else if self.is_high_capacity {
                // 偶尔超时不管；接连超时说明网络在变坏，每攒 5 次降一点。
                if state.failures.is_multiple_of(5) {
                    state.cut(0.85);
                }
                return;
            } else {
                state.ceiling = state.ceiling.max(state.limit);
                state.cut(0.5);
            }
            state.cuts += 1;
            return;
        }
        if self.is_high_capacity {
            return state.succeed(self.max, result.elapsed_ms, 12);
        }
        match result.elapsed_ms {
            60_000.. => {
                state.cut(if result.elapsed_ms >= 90_000 { 0.5 } else { 0.75 });
                state.success_streak = 0;
                state.slow_streak = 0;
            }
            45_000.. => {
                state.slow_streak += 1;
                state.success_streak = 0;
                if state.slow_streak >= 2 {
                    state.cut(0.85);
                    state.slow_streak = 0;
                }
            }
            _ => {
                let needed = if state.limit < state.ceiling { 2 } else { 12 };
                state.succeed(self.max, result.elapsed_ms, needed);
            }
        }
    }

    pub(super) fn summary(&self) -> Value {
        let state = lock(&self.state);
        object! {
            "enabled" => true, "configured_limit" => self.max, "initial_limit" => state.initial, "current_limit" => state.limit,
            "peak_limit" => state.peak, "floor_limit" => state.floor, "cut_count" => state.cuts, "ceiling_limit" => state.ceiling,
        }
    }
}
