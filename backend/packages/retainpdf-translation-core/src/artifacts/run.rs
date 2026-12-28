//! 一次运行的账：请求、用量、快慢、同时几路。写进 `translation_diagnostics.json`。
use super::adaptive::Limiter;
use super::journal::{lock, Outcome, RequestJournal};
use crate::hash::sha256;
use crate::provider::{is_deepseek_family_provider, is_deepseek_official_endpoint};
use retainpdf_json::{object, Object, Value};
use retainpdf_py::{int, strip, Py, Result};
use retainpdf_regex::regex;
use retainpdf_stage_base::error::ErrorInfo;
use std::collections::HashMap;
use std::sync::Mutex;
use std::time::Instant;

/// 诊断里写的服务商。`base_url` 照配置里写的来，不补默认端点：没配的不能算成官方，那会打开官方档位的并发。
pub fn classify_provider_family(base_url: &str, model: &str) -> &'static str {
    if is_deepseek_official_endpoint(base_url) {
        "deepseek_official"
    } else if is_deepseek_family_provider(model, base_url) {
        "deepseek_compatible"
    } else {
        "other"
    }
}

/// 请求标签说明它是哪个阶段发的。
pub fn infer_stage_from_request_label(request_label: &str) -> &'static str {
    let label = strip(request_label).to_lowercase();
    let starts = |heads: &[&str]| heads.iter().any(|head| label.starts_with(head));
    if label.is_empty() {
        "unspecified"
    } else if starts(&["book: batch", "book: single_fast batch", "book: single_slow batch"]) {
        "translation"
    } else if starts(&["classification page"]) {
        "classification"
    } else if starts(&["continuation-review"]) {
        "continuation_review"
    } else if starts(&["mixed-split"]) {
        "mixed_literal_split"
    } else if starts(&["garbled-reconstruct"]) {
        "garbled_reconstruction"
    } else if starts(&["domain-infer"]) {
        "domain_context"
    } else if starts(&["typst-repair"]) || label.contains(" typst-repair") {
        "typst_repair"
    } else {
        "other_llm"
    }
}

/// 各家 OpenAI 兼容接口的 `usage` 换成同一组数，没报的不写。
///
/// 缓存命中 DeepSeek 报在顶层；DashScope、OpenAI 报在 `prompt_tokens_details.cached_tokens`，不报未命中，用总数减。
pub fn normalize_token_usage(usage: &Value) -> Result<Object> {
    let number = |value: &Value| -> Result<Option<i64>> {
        Ok(if matches!(value, Value::Int(_) | Value::Float(_)) { int(value)?.as_i64() } else { None })
    };
    let mut counts = Object::new();
    for key in ["prompt_tokens", "completion_tokens", "total_tokens"] {
        if let Some(count) = number(usage.field(key)?)? {
            counts.insert(key, count);
        }
    }
    let mut hit = number(usage.field("prompt_cache_hit_tokens")?)?;
    let mut miss = number(usage.field("prompt_cache_miss_tokens")?)?;
    if hit.is_none() {
        hit = number(&usage["prompt_tokens_details"]["cached_tokens"])?;
        if let (Some(hit), None, Some(prompt)) = (hit, miss, counts.get("prompt_tokens").and_then(Value::as_i64)) {
            miss = Some(prompt.saturating_sub(hit).max(0));
        }
    }
    for (key, count) in [("prompt_cache_hit_tokens", hit), ("prompt_cache_miss_tokens", miss)] {
        if let Some(count) = count {
            counts.insert(key, count);
        }
    }
    Ok(counts)
}

/// 任务配置里写的。
#[derive(Clone, Debug, Default)]
pub struct RunSettings {
    pub provider_family: String,
    pub model: String,
    pub base_url: String,
    pub workers: usize,
    pub batch_size: usize,
    pub classify_batch_size: usize,
}

/// 实际用的。
#[derive(Clone, Copy, Debug, Default)]
pub struct EffectiveSettings {
    pub translation_workers: usize,
    pub policy_workers: usize,
    pub continuation_workers: usize,
    pub mixed_split_workers: usize,
    pub translation_batch_size: usize,
}

/// 翻译的三条队列各几路、几批；共用一个池子时只写 `shared_workers`。
#[derive(Clone, Copy, Debug, Default)]
pub struct QueueWorkers {
    pub batched_fast_workers: usize,
    pub single_fast_workers: usize,
    pub single_slow_workers: usize,
    pub slow_worker_limit: usize,
    pub batched_fast_batches: usize,
    pub single_fast_batches: usize,
    pub single_slow_batches: usize,
    pub shared_workers: usize,
}

/// 译文写回、落盘、末尾重试的统计。
#[derive(Clone, Copy, Debug, Default)]
pub struct ResultStats {
    pub applied_batches: usize,
    pub apply_elapsed_ms: u64,
    pub max_result_drain_batch: usize,
    pub flush_count: usize,
    pub flushed_page_total: usize,
    pub flush_elapsed_ms: u64,
    pub flush_callback_elapsed_ms: f64,
    pub flush_total_elapsed_ms: f64,
    pub flush_commit_count: usize,
    pub flush_callback_failed_count: usize,
    pub max_flush_pages: usize,
    pub tail_retry_drains: usize,
    pub tail_retry_items: usize,
    pub tail_retry_completed: usize,
    pub tail_retry_failed: usize,
    pub tail_retry_elapsed_ms: u64,
    pub early_tail_retry_drains: usize,
    pub final_tail_retry_drains: usize,
}

/// 一次请求的结果。
#[derive(Clone, Copy, Debug, Default)]
pub struct RequestResult<'a> {
    pub is_success: bool,
    pub elapsed_ms: u64,
    pub status_code: Option<u16>,
    pub error_class: &'a str,
}

struct Request {
    stage: String,
    label: String,
    timeout_s: u64,
    attempt: u32,
    /// 请求日志里的（编号，请求键）。
    journal: Option<(String, String)>,
}

#[derive(Default)]
struct Counts {
    total: u64,
    succeeded: u64,
    failed: u64,
    retried: u64,
    timeout: u64,
    http_error: u64,
    exception: u64,
}

#[derive(Default)]
struct State {
    sequence: u64,
    requests: HashMap<u64, Request>,
    /// 阶段 →（现在几个在途，最多几个）；空串是所有阶段加起来。
    inflight: HashMap<String, (usize, usize)>,
    counts: Counts,
    latencies: Vec<u64>,
    /// 去掉 `req#3` 的标签 → 最多试到第几次。
    retries: HashMap<String, u32>,
    slow: Vec<(u64, Value)>,
    /// 阶段、开始时间、总共花了多少毫秒。
    phases: Vec<(String, Option<Instant>, i64)>,
    effective: Object,
    workload: Object,
    queue_split: Object,
    scheduler: Value,
    first_page_commit: Option<Object>,
    result: ResultGroups,
    garbled: Object,
    tokens: HashMap<&'static str, i64>,
    requests_with_usage: u64,
    rejections: HashMap<[String; 3], ErrorInfo>,
}

#[derive(Default)]
struct ResultGroups {
    apply: Object,
    flush: Object,
    tail_retry: Object,
}

type Metrics = Box<dyn Fn() -> Object + Send + Sync>;

pub struct RunDiagnostics {
    settings: RunSettings,
    started: Instant,
    pub journal: Option<RequestJournal>,
    pub limiter: Limiter,
    checkpoint_metrics: Mutex<Option<Metrics>>,
    state: Mutex<State>,
}

const ALL_STAGES: &str = "";

impl RunDiagnostics {
    pub fn new(settings: RunSettings, journal: Option<RequestJournal>) -> Self {
        let limiter = Limiter::new(settings.workers, settings.provider_family == "deepseek_official");
        let (checkpoint_metrics, state) = Default::default();
        Self { settings, started: Instant::now(), journal, limiter, checkpoint_metrics, state }
    }

    // ── 设定和统计 ──────────────────────────────────────────────────────────

    pub fn set_effective_settings(&self, it: EffectiveSettings) {
        lock(&self.state).effective = [
            ("effective_workers_translation", it.translation_workers),
            ("effective_workers_policy", it.policy_workers),
            ("effective_workers_continuation", it.continuation_workers),
            ("effective_workers_mixed_split", it.mixed_split_workers),
            ("effective_batch_size_translation", it.translation_batch_size),
        ]
        .into_iter()
        .map(|(key, count)| (key, count.max(1)))
        .collect();
    }

    pub fn set_effective_translation_batch_size(&self, size: usize) {
        lock(&self.state).effective.insert("effective_batch_size_translation", size.max(1));
    }

    pub fn set_http_pool_settings(&self, pool_size: usize, pool_cap: usize) {
        let mut state = lock(&self.state);
        state.effective.insert("http_pool_size", pool_size.max(1));
        state.effective.insert("http_pool_cap", pool_cap.max(1));
    }

    pub fn set_workload(&self, pending_items: usize, total_batches: usize) {
        let mut state = lock(&self.state);
        state.workload.insert("pending_items", pending_items);
        state.workload.insert("total_batches", total_batches);
    }

    pub fn set_translation_queue_workers(&self, mut it: QueueWorkers) {
        if it.shared_workers > 0 {
            (it.batched_fast_workers, it.single_fast_workers, it.single_slow_workers, it.slow_worker_limit) = (0, 0, 0, 0);
        }
        let mut state = lock(&self.state);
        state.effective.insert("effective_workers_batched_fast", it.batched_fast_workers);
        state.effective.insert("effective_workers_single_fast", it.single_fast_workers);
        state.effective.insert("effective_workers_single_slow", it.single_slow_workers);
        state.effective.insert("slow_worker_limit", it.slow_worker_limit);
        state.queue_split = [
            ("batched_fast_batches", it.batched_fast_batches),
            ("single_fast_batches", it.single_fast_batches),
            ("single_slow_batches", it.single_slow_batches),
            ("fast_queue_batches", it.batched_fast_batches + it.single_fast_batches),
            ("slow_queue_batches", it.single_slow_batches),
            ("batched_fast_workers", it.batched_fast_workers),
            ("single_fast_workers", it.single_fast_workers),
            ("single_slow_workers", it.single_slow_workers),
        ]
        .into_iter()
        .collect();
        if it.shared_workers > 0 {
            state.queue_split.insert("scheduler", "shared_page_order");
            state.queue_split.insert("shared_workers", it.shared_workers);
        }
    }

    pub fn set_scheduler_metrics(&self, metrics: Object) {
        lock(&self.state).scheduler = metrics.into();
    }

    /// 写总结时才去问断点那边花了多久。
    pub fn set_checkpoint_metrics(&self, metrics: impl Fn() -> Object + Send + Sync + 'static) {
        *lock(&self.checkpoint_metrics) = Some(Box::new(metrics));
    }

    /// 每页第一次落盘离开始多久；`pages` 从 0 数。
    pub fn record_committed_pages(&self, pages: impl IntoIterator<Item = usize>) {
        let elapsed = retainpdf_py::round(self.started.elapsed().as_secs_f64() * 1000.0, 3);
        let mut state = lock(&self.state);
        let first = state.first_page_commit.get_or_insert_default();
        for page in pages {
            let page = (page + 1).to_string();
            if !first.contains_key(&page) {
                first.insert(page, elapsed);
            }
        }
    }

    /// 只收认得的几项。
    pub fn set_garbled_reconstruction_stats(&self, summary: &Value) -> Result<()> {
        let mut stats = Object::new();
        for key in [
            "garbled_candidates", "garbled_attempted", "garbled_skipped_by_budget", "garbled_reconstructed", "garbled_applied",
            "garbled_rejected", "garbled_no_result", "garbled_failed", "garbled_completed",
        ] {
            if let Some(count) = summary.find(key)? {
                stats.insert(key, int(count)?.as_i64().unwrap_or(i64::MAX).max(0));
            }
        }
        lock(&self.state).garbled = stats;
        Ok(())
    }

    pub fn set_translation_result_stats(&self, it: ResultStats) {
        // 没花时间写 0，不写 0.0。
        let millis = |value: f64| if value > 0.0 { Value::Float(value) } else { Value::Int(0) };
        let group = |value: Value| value.as_object().cloned().unwrap_or_default();
        lock(&self.state).result = ResultGroups {
            apply: group(object! {
                "applied_batches" => it.applied_batches,
                "apply_elapsed_ms" => it.apply_elapsed_ms,
                "max_result_drain_batch" => it.max_result_drain_batch,
            }),
            flush: group(object! {
                "flush_count" => it.flush_count,
                "flushed_page_total" => it.flushed_page_total,
                "flush_elapsed_ms" => it.flush_elapsed_ms,
                "flush_callback_elapsed_ms" => millis(it.flush_callback_elapsed_ms),
                "flush_total_elapsed_ms" => millis(it.flush_total_elapsed_ms),
                "flush_commit_count" => it.flush_commit_count,
                "flush_callback_failed_count" => it.flush_callback_failed_count,
                "max_flush_pages" => it.max_flush_pages,
            }),
            tail_retry: group(object! {
                "tail_retry_drains" => it.tail_retry_drains,
                "tail_retry_items" => it.tail_retry_items,
                "tail_retry_completed" => it.tail_retry_completed,
                "tail_retry_failed" => it.tail_retry_failed,
                "tail_retry_elapsed_ms" => it.tail_retry_elapsed_ms,
                "early_tail_retry_drains" => it.early_tail_retry_drains,
                "final_tail_retry_drains" => it.final_tail_retry_drains,
            }),
        };
    }

    /// 同一阶段可以进出好几次，时间加起来。
    pub fn mark_phase_start(&self, phase: &str) {
        let mut state = lock(&self.state);
        match state.phases.iter_mut().find(|(name, ..)| name == phase) {
            Some((_, started, _)) => *started = Some(Instant::now()),
            None => state.phases.push((phase.into(), Some(Instant::now()), 0)),
        }
    }

    pub fn mark_phase_end(&self, phase: &str) {
        let mut state = lock(&self.state);
        if let Some((_, started, elapsed)) = state.phases.iter_mut().find(|(name, ..)| name == phase) {
            if let Some(started) = started.take() {
                *elapsed += (started.elapsed().as_secs_f64() * 1000.0).round() as i64;
            }
        }
    }

    // ── 被拒的凭据 ──────────────────────────────────────────────────────────

    /// 记下这组凭据被上游以 401、402、403 拒了，只留第一次的错误。Key 失效、没余额时每个请求都会被拒，
    /// 记下以后就不再发了。`model` 不空时只记这个模型：别的模型照常用。
    pub fn record_credential_rejection(&self, base_url: &str, api_key: &str, model: &str, error: ErrorInfo) {
        lock(&self.state).rejections.entry(credential(base_url, api_key, model)).or_insert(error);
    }

    /// 这组凭据，或者它的这个模型，被拒过就给出第一次的错误。
    pub fn credential_rejection(&self, base_url: &str, api_key: &str, model: &str) -> Option<ErrorInfo> {
        let state = lock(&self.state);
        ["", model].iter().find_map(|model| state.rejections.get(&credential(base_url, api_key, model))).cloned()
    }

    // ── 请求 ────────────────────────────────────────────────────────────────

    /// 返回这次请求的编号。`attempt` 从 1 数。
    pub fn record_request_start(&self, stage: &str, request_label: &str, timeout_s: u64, attempt: u32) -> u64 {
        let stage = if stage.is_empty() { "unspecified" } else { stage };
        let logical = regex!(r"\s+req#\d+\b").sub("", request_label).unwrap_or_default();
        let logical = Some(strip(&logical)).filter(|label| !label.is_empty()).unwrap_or(request_label);
        let mut state = lock(&self.state);
        state.sequence += 1;
        state.counts.total += 1;
        if attempt > 1 {
            state.counts.retried += 1;
            if !logical.is_empty() {
                let most = state.retries.entry(logical.into()).or_insert(1);
                *most = attempt.max(*most);
            }
        }
        for stage in [stage, ALL_STAGES] {
            let (current, peak) = state.inflight.entry(stage.into()).or_default();
            *current += 1;
            *peak = (*peak).max(*current);
        }
        let request = Request { stage: stage.into(), label: request_label.into(), timeout_s, attempt, journal: None };
        let id = state.sequence;
        state.requests.insert(id, request);
        id
    }

    /// 真要发出去之前调：先写进请求日志。
    pub fn record_request_dispatch(&self, request_id: u64, request_key: &str) -> Result<()> {
        let Some(journal) = &self.journal else { return Ok(()) };
        let Some((stage, label, attempt)) = lock(&self.state)
            .requests
            .get(&request_id)
            .map(|request| (request.stage.clone(), request.label.clone(), request.attempt))
        else {
            return Ok(());
        };
        let token = journal.record_dispatch(request_key, &stage, &label, attempt)?;
        if let Some(request) = lock(&self.state).requests.get_mut(&request_id) {
            request.journal = Some((token, request_key.into()));
        }
        Ok(())
    }

    /// `outcome` 不给时，成功是 `succeeded`，失败是 `ambiguous`。
    pub fn record_request_end(&self, request_id: u64, result: RequestResult, outcome: Option<Outcome>) -> Result<()> {
        let mut state = lock(&self.state);
        let Some(request) = state.requests.remove(&request_id) else { return Ok(()) };
        for stage in [request.stage.as_str(), ALL_STAGES] {
            if let Some((current, _)) = state.inflight.get_mut(stage) {
                *current -= 1;
            }
        }
        state.latencies.push(result.elapsed_ms);
        let counts = &mut state.counts;
        if result.is_success {
            counts.succeeded += 1;
        } else {
            counts.failed += 1;
            if matches!(strip(result.error_class), "ReadTimeout" | "ConnectTimeout" | "Timeout") {
                counts.timeout += 1;
            } else if result.status_code.is_some() {
                counts.http_error += 1;
            } else {
                counts.exception += 1;
            }
        }
        let mut sample = object! {
            "stage" => request.stage, "request_label" => request.label, "attempt" => request.attempt,
            "elapsed_ms" => result.elapsed_ms, "timeout_s" => request.timeout_s, "success" => result.is_success,
        };
        if let Some(status) = result.status_code {
            sample.set("status_code", u32::from(status))?;
        }
        if !result.error_class.is_empty() {
            sample.set("error_class", result.error_class)?;
        }
        // 最慢的 12 个。
        let at = state.slow.partition_point(|(elapsed, _)| *elapsed >= result.elapsed_ms);
        state.slow.insert(at, (result.elapsed_ms, sample));
        state.slow.truncate(12);
        drop(state);
        if let (Some(journal), Some((token, key))) = (&self.journal, request.journal) {
            let outcome = outcome.unwrap_or(if result.is_success { Outcome::Succeeded } else { Outcome::Ambiguous });
            journal.record_terminal(&token, &key, outcome, result.status_code, result.error_class)?;
        }
        Ok(())
    }

    /// 服务商报的 `usage`；不是对象就不记。
    pub fn record_token_usage(&self, usage: &Value) -> Result<()> {
        if usage.as_object().is_none() {
            return Ok(());
        }
        let counts = normalize_token_usage(usage)?;
        let mut state = lock(&self.state);
        state.requests_with_usage += 1;
        for key in TOKEN_KEYS {
            if let Some(count) = counts.get(key).and_then(Value::as_i64) {
                let total = state.tokens.entry(key).or_default();
                *total = total.saturating_add(count);
            }
        }
        Ok(())
    }

    // ── 总结 ────────────────────────────────────────────────────────────────

    pub fn build_summary(&self) -> Object {
        let state = lock(&self.state);
        let settings = &self.settings;
        let mut summary: Object = [
            ("provider_family", Value::from(settings.provider_family.as_str())),
            ("model", settings.model.as_str().into()),
            ("base_url", settings.base_url.as_str().into()),
            ("configured_workers", settings.workers.into()),
            ("configured_batch_size", settings.batch_size.into()),
            ("configured_classify_batch_size", settings.classify_batch_size.into()),
        ]
        .into_iter()
        .collect();
        for (key, value) in state.effective.iter().chain(state.workload.iter()) {
            summary.insert(key, value.clone());
        }
        let counts = &state.counts;
        let peak = |stage: &str| state.inflight.get(stage).map_or(0, |(_, peak)| *peak);
        let latency = latency_summary(&state.latencies);
        let mut tokens: Object = [("requests_with_usage", state.requests_with_usage)].into_iter().collect();
        for key in TOKEN_KEYS {
            tokens.insert(key, state.tokens.get(key).copied().unwrap_or(0));
        }
        let phases: Object =
            state.phases.iter().filter(|(.., elapsed)| *elapsed > 0).map(|(name, _, elapsed)| (name.as_str(), *elapsed)).collect();
        let rest = object! {
            "request_counts" => object! {
                "total_http_attempts" => counts.total,
                "succeeded_attempts" => counts.succeeded,
                "failed_attempts" => counts.failed,
                "retried_attempts" => counts.retried,
                "timeout_attempts" => counts.timeout,
                "http_error_attempts" => counts.http_error,
                "request_exception_attempts" => counts.exception,
            },
            "retry_summary" => object! {
                "retrying_request_labels" => state.retries.len(),
                "max_http_attempt" => state.retries.values().max().copied().unwrap_or(1),
            },
            "concurrency_observed" => object! {
                "peak_inflight_translation_requests" => peak("translation"),
                "peak_inflight_classification_requests" => peak("classification"),
                "peak_inflight_policy_requests" => peak("mixed_literal_split"),
                "peak_inflight_all_llm_requests" => peak(ALL_STAGES),
            },
            "translation_queue_split" => state.queue_split.clone(),
            "scheduler_metrics" => state.scheduler.clone(),
            "first_page_commit_ms_since_run_start" => state.first_page_commit.clone(),
            "adaptive_concurrency" => self.limiter.summary(),
            "result_apply" => state.result.apply.clone(),
            "result_flush" => state.result.flush.clone(),
            "garbled_reconstruction" => state.garbled.clone(),
            "tail_retry" => state.result.tail_retry.clone(),
            "token_usage" => tokens,
            "phase_elapsed_ms" => phases,
            "slow_request_samples" => state.slow.iter().map(|(_, sample)| sample.clone()).collect::<Value>(),
            "recommendations" => recommendations(counts.timeout, peak("translation"), latency["p95"].as_i64().unwrap_or(0)),
        };
        for (key, value) in rest.as_object().into_iter().flat_map(Object::iter) {
            summary.insert(key, value.clone());
            // 放在请求数后面，和 Python 写的文件同一个顺序。
            if key == "request_counts" {
                summary.insert("latency_summary_ms", latency.clone());
            }
        }
        drop(state);
        if let Some(journal) = &self.journal {
            summary.insert("request_journal", journal.summary());
        }
        if let Some(metrics) = &*lock(&self.checkpoint_metrics) {
            summary.insert("checkpoint_timing", metrics());
        }
        summary
    }
}

const TOKEN_KEYS: [&str; 5] =
    ["prompt_tokens", "completion_tokens", "total_tokens", "prompt_cache_hit_tokens", "prompt_cache_miss_tokens"];

/// 不存 Key 本身，只存它的摘要。
fn credential(base_url: &str, api_key: &str, model: &str) -> [String; 3] {
    [strip(base_url).trim_end_matches('/').to_lowercase(), sha256(strip(api_key)), strip(model).into()]
}

fn latency_summary(latencies: &[u64]) -> Value {
    let mut sorted = latencies.to_vec();
    sorted.sort_unstable();
    let (Some(min), Some(max)) = (sorted.first(), sorted.last()) else {
        return object! { "count" => 0, "min" => 0, "p50" => 0, "p90" => 0, "p95" => 0, "max" => 0, "mean" => 0.0 };
    };
    let (sum, count) = (sorted.iter().sum::<u64>(), sorted.len() as u64);
    // 除得尽时写整数，和 `statistics.mean` 一样。
    let mean = match sum % count {
        0 => Value::from(sum / count),
        _ => retainpdf_py::round(sum as f64 / count as f64, 2).into(),
    };
    object! {
        "count" => count, "min" => *min, "p50" => percentile(&sorted, 50.0), "p90" => percentile(&sorted, 90.0),
        "p95" => percentile(&sorted, 95.0), "max" => *max, "mean" => mean,
    }
}

/// 两个数之间按比例取。
fn percentile(sorted: &[u64], percent: f64) -> u64 {
    let rank = (sorted.len() - 1) as f64 * (percent / 100.0);
    let (below, above) = (sorted[rank.floor() as usize], sorted[rank.ceil() as usize]);
    let weight = rank - rank.floor();
    (below as f64 * (1.0 - weight) + above as f64 * weight).round_ties_even() as u64
}

fn recommendations(timeouts: u64, peak: usize, p95: i64) -> Value {
    let mut out = Vec::new();
    if timeouts > 0 && peak >= 32 {
        out.push("Timeouts under high inflight translation suggest upstream saturation; reduce workers or keep adaptive concurrency enabled.");
    }
    if timeouts > 0 && p95 >= 60000 {
        out.push("High p95 latency plus timeouts suggests upstream queueing; inspect provider-side rate limits and retry budget.");
    }
    if out.is_empty() && peak > 0 {
        out.push("Observed concurrency is stable; use this artifact as the baseline before changing workers or timeout values.");
    }
    out.into_iter().collect()
}
