//! 同时发几路请求：开局几路、最低几路，三条队列怎么分。
use retainpdf_json::Value;
use retainpdf_py::{int, strip};
use std::time::Duration;

const DEEPSEEK: &str = "deepseek_official";

/// Anthropic 的缓存条目要等第一个响应开始后才能用；预热最多等这么久，等不到就全放开。
pub const CACHE_WARMUP_MAX_WAIT: Duration = Duration::from_millis(2500);

/// 环境变量，去掉两头空白；没设是空串。
fn env(name: &str) -> String {
    std::env::var(name).map(|value| strip(&value).to_owned()).unwrap_or_default()
}

/// 被限流时最低降到几路。
pub fn floor_limit(workers: usize) -> usize {
    workers.clamp(1, 8)
}

/// 开局几路。DeepSeek 官方不设上限，可以用环境变量另定。
pub fn initial_limit(workers: usize, provider_family: &str) -> usize {
    let workers = workers.max(1);
    if provider_family != DEEPSEEK {
        return workers.min(32);
    }
    match int(&env("RETAIN_TRANSLATION_DEEPSEEK_INITIAL_CONCURRENCY_LIMIT").into()) {
        Ok(Value::Int(limit)) => workers.min(limit.max(1) as usize),
        _ => workers,
    }
}

/// 第一个请求单独放行，写进服务商的前缀缓存再放开。只有 DeepSeek 官方按前缀缓存计价，别家不值得等。
pub fn warms_prefix_cache(provider_family: &str) -> bool {
    let switch = env("RETAIN_TRANSLATION_PREFIX_CACHE_WARMUP").to_lowercase();
    provider_family == DEEPSEEK && !matches!(switch.as_str(), "0" | "false" | "off" | "no")
}

/// 三条队列各几批，或者各几路：合批的、单块的、单块里慢的。
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub struct Queues {
    pub batched_fast: usize,
    pub single_fast: usize,
    pub single_slow: usize,
}

/// 慢的最多占几路，免得把快的堵住。
pub fn slow_worker_limit(workers: usize, slow_batches: usize) -> usize {
    let base = match workers {
        0..=8 => 1,
        9..=24 => 2,
        _ => (workers / 8).min(4),
    };
    slow_batches.min(base.max(workers / 4))
}

/// 按各队列的批数分路数。
pub fn allocate_workers(workers: usize, batches: Queues) -> Queues {
    let workers = workers.max(1);
    let Queues { batched_fast, single_fast, single_slow } = batches;
    if workers == 1 {
        return match batches {
            _ if batched_fast > 0 => Queues { batched_fast: 1, ..Default::default() },
            _ if single_fast > 0 => Queues { single_fast: 1, ..Default::default() },
            _ => Queues { single_slow: single_slow.min(1), ..Default::default() },
        };
    }
    let fast_queues = usize::from(batched_fast > 0) + usize::from(single_fast > 0);
    if fast_queues == 0 {
        return Queues { single_slow: workers, ..Default::default() };
    }
    let slow = slow_worker_limit(workers, single_slow).min(workers - fast_queues);
    // 快的每条先保一路，剩下的按批数分。
    let spare = workers - slow - fast_queues;
    let batched = match (batched_fast, single_fast) {
        (0, _) => 0,
        (_, 0) => 1 + spare,
        _ => 1 + spare * batched_fast / (batched_fast + single_fast),
    };
    Queues { batched_fast: batched, single_fast: workers - slow - batched, single_slow: slow }
}
