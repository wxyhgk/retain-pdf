//! 翻一批待翻的块：分批，几路一起问，写回，落盘，报进度，最后重来没成的。
use retainpdf_json::{Object, Value};
use retainpdf_model_client::{check_credential, ControlContext};
use retainpdf_py::{int, truthy};
use retainpdf_stage_base::events::Event;
use retainpdf_stage_base::log;
use retainpdf_translation_core::artifacts::{QueueWorkers, ResultStats};
use retainpdf_translation_core::payload::{pending_translation_items, Pending};
use retainpdf_translation_core::{ItemsByPage, Pages};
use retainpdf_translation_services::memory::TranslationMemory;
use retainpdf_translation_services::results::{Flusher, ResultApplier};
use retainpdf_translation_workflow::checkpoint::{Changes, Phase, Session};
use retainpdf_translation_workflow::engine::Plan;
use retainpdf_translation_workflow::pages::PagePaths;
use std::collections::{BTreeMap, HashSet};
use std::sync::{Mutex, PoisonError};
use std::time::{Duration, Instant};

use crate::ask::Translator;
use crate::batch::{exception, failed};
use crate::error::{Error, Result};
use crate::memory::Memory;
use crate::plan::{Known, Schedule, Task};
use crate::pool::{env, in_parallel, is_on};

const STAGE: &str = "translation_batches";

/// 写回和重来的统计。
#[derive(Default)]
struct Stats {
    applied: usize,
    apply_elapsed: Duration,
    /// 一次最多收了几批。
    most: usize,
    /// 重来了几趟：中途的，最后的。
    early: usize,
    last: usize,
    tail_items: usize,
    tail_failed: usize,
    tail_elapsed_ms: u64,
}

/// 翻译进度按块报。
struct Progress {
    pages: i64,
    /// 开翻时已经译好几块。边 OCR 边翻的几轮都从第一轮算起，进度才不会跳回去。
    base: i64,
    total: i64,
}

fn number(progress: &Value, key: &str) -> i64 {
    int(&progress[key]).ok().and_then(|number| number.as_i64()).unwrap_or(0)
}

/// 译好几块了。
pub fn completed_items(checkpoint: &Session) -> i64 {
    number(checkpoint.progress(), "completed_item_count")
}

impl Progress {
    fn new(progress: &Value, pages: usize, base: i64) -> Self {
        let carried = (number(progress, "completed_item_count") - base).max(0);
        Self { pages: pages as i64, base, total: carried + number(progress, "pending_item_count").max(0) }
    }

    fn report(
        &self, plan: &Plan, progress: &Value, batches: (usize, usize), done: Option<(Duration, Object)>,
    ) -> retainpdf_model_client::Result<()> {
        let translated = (number(progress, "completed_item_count") - self.base).clamp(0, self.total);
        let pages = number(progress, "completed_page_count").clamp(0, self.pages);
        let detail = format!("已翻译 {translated}/{} 块 · 已完成 {pages}/{} 页", self.total, self.pages);
        let (message, elapsed_ms) = match &done {
            Some((elapsed, _)) => ("翻译批次完成", Some(elapsed.as_millis() as i64)),
            None => (&*detail, None),
        };
        let mut payload = done.map(|(_, payload)| payload).unwrap_or_default();
        payload.insert("substage", STAGE);
        payload.insert("progress_unit", "block");
        payload.insert("batch_current", batches.0 as i64);
        payload.insert("batch_total", batches.1 as i64);
        payload.insert("completed_page_count", pages);
        payload.insert("page_count", self.pages);
        Ok(plan.shared.events.stage_progress(Event {
            stage: "translating",
            substage: STAGE,
            message,
            stage_detail: &detail,
            progress_current: Some(translated),
            progress_total: Some(self.total),
            elapsed_ms,
            payload,
            ..Default::default()
        })?)
    }
}

/// 重来的进度按条报。
fn report_tail(plan: &Plan, current: usize, total: usize, touched: &ItemsByPage, substage: &str) -> retainpdf_model_client::Result<()> {
    let pages: Vec<i64> = touched.keys().copied().collect();
    let numbers: Vec<_> = pages.iter().take(4).map(|page| (page + 1).to_string()).collect();
    let more = if pages.len() > 4 { "..." } else { "" };
    let recent = if pages.is_empty() { String::new() } else { format!("（最近页: {}{more}）", numbers.join(",")) };
    let payload = [
        ("substage", Value::from(substage)),
        ("touched_page_indexes", pages.iter().copied().collect()),
        ("touched_page_numbers", pages.iter().map(|page| page + 1).collect()),
    ];
    Ok(plan.shared.events.stage_progress(Event {
        stage: "translating",
        substage,
        message: &format!("正在处理翻译重试队列，第 {current}/{total} 项{recent}"),
        progress_current: Some(current as i64),
        progress_total: Some(total as i64),
        payload: payload.into_iter().collect(),
        ..Default::default()
    })?)
}

/// 翻一遍待翻的块；`held` 里的这一轮先不翻。`base` 见 [`Progress::base`]。
pub fn translate(
    to: &Translator,
    plan: &Plan,
    cx: &ControlContext,
    checkpoint: &mut Session,
    book: &mut Pages,
    paths: &PagePaths,
    held: &HashSet<String>,
    base: i64,
    document: &Value,
    layout: Option<&retainpdf_render::incremental::Queue>,
) -> Result<()> {
    let end = &plan.request.translator;
    let check = || check_credential(&plan.diagnostics, &end.base_url, &end.api_key, &end.model);
    // 前面的步骤里 Key 已经被拒了，不用开翻
    check()?;
    let started = Instant::now();
    plan.diagnostics.mark_phase_start(STAGE);
    let message = "开始批量翻译";
    plan.shared.events.stage_transition(Event { stage: "translating", substage: STAGE, message, ..Default::default() })?;
    let progress = Progress::new(checkpoint.progress(), book.len(), base);
    // 落盘时要写断点，报进度时要读断点
    let checkpoint = Mutex::new(checkpoint);
    let checkpoint = || checkpoint.lock().unwrap_or_else(PoisonError::into_inner);
    let unreported = Mutex::new(Ok(()));

    let mut flusher = Flusher::new(paths, 1, 0);
    flusher.on_flush = Some(Box::new(|book, changed| {
        checkpoint().update(Phase::Translating, book, paths, Changes::Hinted(changed))?;
        if let Some(queue) = layout {
            for &page in changed.keys() {
                if let Some(items) = book.get(&page) {
                    queue.submit(document, page, items);
                }
            }
        }
        Ok(())
    }));
    flusher.on_progress = Some(Box::new(|current, total, touched, substage| {
        let result = match substage {
            STAGE => progress.report(plan, checkpoint().progress(), (current, total), None),
            _ => report_tail(plan, current, total, touched, substage),
        };
        let mut first = unreported.lock().unwrap_or_else(PoisonError::into_inner);
        if first.is_ok() {
            *first = result;
        }
    }));

    let result = run(to, plan, cx, book, paths, held, flusher);
    plan.diagnostics.mark_phase_end(STAGE);
    let (batches, payload) = result?;
    // 批次里碰到 401、402、403：在飞的收完、已译的落了盘，到这里整份失败
    check()?;
    std::mem::replace(&mut *unreported.lock().unwrap_or_else(PoisonError::into_inner), Ok(()))?;
    progress.report(plan, checkpoint().progress(), (batches, batches), Some((started.elapsed(), payload)))?;
    log!("book: translation batches in {}", crate::single::since(started));
    Ok(())
}

/// 返回一共几批，和报完成时带的几项。
fn run(
    to: &Translator, plan: &Plan, cx: &ControlContext, book: &mut Pages, paths: &PagePaths, held: &HashSet<String>,
    mut flusher: Flusher,
) -> Result<(usize, Object)> {
    let workers = plan.request.workers.max(1);
    let units = {
        let mut flat: Vec<&mut Value> = book.values_mut().flatten().collect();
        let pending = pending_translation_items(&mut flat, held)?;
        let units = pending.into_iter().map(|unit| match unit {
            Pending::Block(at) => flat[at].clone(),
            Pending::Group(unit) => unit,
        });
        units.collect::<Vec<_>>()
    };
    let schedule = Schedule::new(units, &Known::of(book)?, plan.request.batch_size, workers, cx)?;
    let total = schedule.tasks.len();
    log!(
        "book: pending items={} batches={total} workers={workers} mode={} effective_batch_size={}",
        schedule.pending,
        plan.request.mode,
        schedule.batch_size
    );
    if !schedule.settled.is_empty() {
        log!("book: fast-path items={}", schedule.settled.len());
    }
    let copies: usize = schedule.duplicates.iter().map(|(_, copies)| copies.len()).sum();
    if copies > 0 {
        log!("book: deduped duplicate items={copies}");
    }
    let Schedule { batches, workers: queues, .. } = schedule;
    match schedule.shared_workers {
        _ if total == 0 => {}
        Some(workers) => log!("book: shared page-order queue batches={total} workers={workers}"),
        None => {
            log!("book: save flush interval={} batches", schedule.flush_interval);
            log!(
                "book: queue split batched_fast={} single_fast={} single_slow={} workers(batched_fast={}, single_fast={}, single_slow={})",
                batches.batched_fast,
                batches.single_fast,
                batches.single_slow,
                queues.batched_fast,
                queues.single_fast,
                queues.single_slow
            );
        }
    }
    flusher.set_schedule(schedule.flush_interval, total);
    let mut writer = Writer {
        to,
        applier: ResultApplier::new(book, schedule.duplicates.clone())?,
        book,
        flusher,
        memory: None,
        stats: Stats::default(),
    };
    // 提示词只看开翻时的那一份，学到的下一次才用
    let mut known = None;
    if let Some(dir) = paths.values().next().and_then(|path| path.parent()) {
        let path = dir.join("job-memory.json");
        let is_live = is_on("RETAIN_TRANSLATION_LIVE_MEMORY_UPDATES", false);
        log!("book: job memory mode={}", if is_live { "live_updates" } else { "snapshot_readonly" });
        known = Some(Memory::load(path.clone())?);
        writer.memory = if is_live { Some(Memory::load(path)?) } else { None };
    }
    let result = writer.run(&schedule, cx, known.as_ref(), workers);

    let Writer { flusher, stats, .. } = writer;
    let flushes = flusher.stats();
    let count = |key: &str| flushes.get(key).and_then(Value::as_i64).unwrap_or(0) as usize;
    let milliseconds = |key: &str| flushes.get(key).and_then(Value::as_f64).unwrap_or(0.0);
    let apply_elapsed_ms = (stats.apply_elapsed.as_secs_f64() * 1000.0).round() as u64;
    let run = &plan.diagnostics;
    run.set_effective_translation_batch_size(schedule.batch_size);
    run.set_workload(schedule.pending, total);
    run.set_translation_queue_workers(QueueWorkers {
        batched_fast_workers: queues.batched_fast,
        single_fast_workers: queues.single_fast,
        single_slow_workers: queues.single_slow,
        slow_worker_limit: schedule.slow_limit(workers),
        batched_fast_batches: batches.batched_fast,
        single_fast_batches: batches.single_fast,
        single_slow_batches: batches.single_slow,
        shared_workers: schedule.shared_workers.unwrap_or(0),
    });
    run.set_translation_result_stats(ResultStats {
        applied_batches: stats.applied,
        apply_elapsed_ms,
        max_result_drain_batch: stats.most,
        flush_count: count("flush_count"),
        flushed_page_total: count("flushed_page_total"),
        flush_elapsed_ms: count("flush_elapsed_ms") as u64,
        flush_callback_elapsed_ms: milliseconds("flush_callback_elapsed_ms"),
        flush_total_elapsed_ms: milliseconds("flush_total_elapsed_ms"),
        flush_commit_count: count("flush_commit_count"),
        flush_callback_failed_count: count("flush_callback_failed_count"),
        max_flush_pages: count("max_flush_pages"),
        tail_retry_drains: stats.early + stats.last,
        tail_retry_items: stats.tail_items,
        tail_retry_completed: stats.tail_items,
        tail_retry_failed: stats.tail_failed,
        tail_retry_elapsed_ms: stats.tail_elapsed_ms,
        early_tail_retry_drains: stats.early,
        final_tail_retry_drains: stats.last,
    });
    result?;
    let payload = [
        ("pending_items", schedule.pending),
        ("effective_batch_size", schedule.batch_size),
        ("fast_queue_workers", schedule.fast_workers()),
        ("apply_elapsed_ms", apply_elapsed_ms as usize),
        ("max_result_drain_batch", stats.most),
        ("tail_retry_items", stats.tail_items),
        ("flush_elapsed_ms", count("flush_elapsed_ms")),
    ];
    Ok((total, payload.into_iter().map(|(key, count)| (key, count as i64)).collect()))
}

/// 结果只在一个线程里写回、落盘。
struct Writer<'a, 'f> {
    to: &'a Translator<'a>,
    applier: ResultApplier,
    book: &'a mut Pages,
    flusher: Flusher<'f>,
    /// 边翻边学的。
    memory: Option<Memory>,
    stats: Stats,
}

impl Writer<'_, '_> {
    fn apply(&mut self, items: &[Value], result: &Object, touched: &mut ItemsByPage) -> Result<()> {
        let (result, changed) = self.applier.apply(self.book, result)?;
        self.flusher.mark_dirty(&changed);
        for (page, ids) in changed {
            touched.entry(page).or_default().extend(ids);
        }
        if let Some(memory) = &self.memory {
            memory.learn(&[(items, &result)])?;
        }
        Ok(())
    }

    fn run(&mut self, schedule: &Schedule, cx: &ControlContext, memory: Option<&Memory>, workers: usize) -> Result<()> {
        for (id, payload) in &schedule.settled {
            let result = [(&**id, payload.clone())].into_iter().collect();
            let (_, changed) = self.applier.apply(self.book, &result)?;
            self.flusher.mark_dirty(&changed);
        }
        if !schedule.settled.is_empty() && schedule.tasks.is_empty() {
            self.flusher.flush(self.book, "final flush for fast-path items")?;
        }
        let to = self.to;
        let memory = memory.map(|memory| memory as &dyn TranslationMemory);
        let total = schedule.tasks.len();
        let is_shared = schedule.shared_workers.is_some();
        let mut failure = None;
        if workers <= 1 {
            for (index, task) in schedule.tasks.iter().enumerate() {
                let result = match to.translate(&task.items, cx, memory, &format!("book: batch {}/{total}", index + 1)) {
                    Err(error) if is_executor(&error) => {
                        failure = Some(error);
                        break;
                    }
                    result => result?,
                };
                let touched = self.apply_all(vec![(task, result)])?;
                // 先落盘再报进度：进度读的是断点，反过来就总慢一拍
                self.flusher.flush_if_due(self.book, index + 1, &format!("flushed after batch {}/{total}", index + 1))?;
                self.flusher.record_progress(index + 1, &touched, STAGE);
            }
        } else {
            let queues = schedule.workers;
            let pool = if is_shared { "shared_page_order" } else { "fast" };
            let threads = (queues.batched_fast + queues.single_fast + queues.single_slow).max(1);
            if total > 0 {
                log!("book: start {pool} translation pool tasks={total} workers={}", threads.min(total));
            }
            let metrics = Metrics::new(total, threads);
            let tail_workers = tail_workers(threads);
            let mut completed = 0;
            let work = |task: &Task| {
                metrics.start();
                let result = to.translate(&task.items, cx, memory, &format!("book: {} batch {}/{}", task.queue, task.index, task.total));
                metrics.finish();
                result
            };
            let done = in_parallel(&schedule.tasks, threads, work, |results| {
                if results.is_empty() {
                    let label = format!("flushed while waiting after completed batch {completed}/{total}");
                    return Ok(self.flusher.flush_if_due(self.book, completed, &label)?);
                }
                let count = results.len();
                let mut drained = Vec::with_capacity(count);
                for (task, result) in results {
                    let result = match result {
                        Ok(result) => result,
                        // 执行器出错：这一批留着待翻，在飞的收完再报
                        Err(error) if is_executor(&error) => {
                            failure.get_or_insert(error);
                            Object::new()
                        }
                        Err(error) => {
                            log!("book: {} batch failed, preserving remaining completed results: {}", task.queue, error.described());
                            unhandled(&task.items, &error)?
                        }
                    };
                    drained.push((task, result));
                }
                let touched = self.apply_all(drained)?;
                metrics.applied(&touched);
                completed += count;
                self.flusher.flush_if_due(self.book, completed, &format!("flushed after completed batch {completed}/{total}"))?;
                self.flusher.record_progress(completed, &touched, STAGE);
                log!("book: completed batch {completed}/{total} (+{count})");
                let is_due = completed < total && completed % early_interval() == 0 && is_on("RETAIN_TRANSLATION_EARLY_TAIL_RETRY", true);
                if is_due && !is_shared { self.retry_tail(tail_workers, true) } else { Ok(()) }
            });
            if is_shared {
                to.run.set_scheduler_metrics(metrics.to_json());
            }
            done?;
        }
        if is_shared {
            // 重试归执行器管，这里不再来一遍
            self.flusher.flush(self.book, "final flush")?;
            to.client.check_executor()?;
        } else {
            if workers <= 1 {
                self.retry_tail(1, false)?;
                // 只有一路时统计里不写重试了几块，Python 也没写
                self.stats = Stats { tail_items: 0, tail_failed: 0, tail_elapsed_ms: 0, last: 0, ..std::mem::take(&mut self.stats) };
            } else {
                self.retry_tail(tail_workers(schedule.fast_workers()), false)?;
            }
            self.flusher.flush(self.book, "final flush")?;
        }
        failure.map_or(Ok(()), Err)
    }

    fn apply_all(&mut self, results: Vec<(&Task, Object)>) -> Result<ItemsByPage> {
        let (started, mut touched) = (Instant::now(), ItemsByPage::new());
        for (task, result) in &results {
            self.apply(&task.items, result, &mut touched)?;
        }
        self.stats.applied += results.len();
        self.stats.apply_elapsed += started.elapsed();
        self.stats.most = self.stats.most.max(results.len());
        Ok(touched)
    }

    /// 放到最后的那些重来一遍。中途来的（`is_early`）不报进度。
    fn retry_tail(&mut self, workers: usize, is_early: bool) -> Result<()> {
        let started = Instant::now();
        let jobs = self.to.tail.drain();
        if jobs.is_empty() {
            return Ok(());
        }
        let total = jobs.len();
        log!("book: translation tail queue start items={total} workers={workers}");
        let name = if is_early { "early translation tail retry" } else { "translation tail retry" };
        let base = self.flusher.total;
        if !is_early {
            self.flusher.total += total;
        }
        let (to, mut completed) = (self.to, 0);
        in_parallel(&jobs, workers, |job| to.retry(job), |results| {
            for (job, result) in results {
                let items = std::slice::from_ref(&job.job.item);
                let result = match result {
                    Ok(result) => result,
                    Err(error) => {
                        self.stats.tail_failed += 1;
                        let (id, reason) = (&job.item_id, &job.reason);
                        log!("book: translation tail item failed for {id} reason={reason}: {}", error.described());
                        unhandled(items, &error)?
                    }
                };
                let mut touched = ItemsByPage::new();
                self.apply(items, &result, &mut touched)?;
                completed += 1;
                if !is_early {
                    self.flusher.record_progress(base + completed, &touched, "translation_tail_retry");
                }
                self.flusher.flush_if_due(self.book, completed, &format!("flushed after {name} {completed}/{total}"))?;
            }
            Ok(())
        })?;
        if is_early {
            self.stats.early += 1;
        } else {
            self.stats.last += 1;
        }
        self.stats.tail_items += total;
        self.stats.tail_elapsed_ms += (started.elapsed().as_secs_f64() * 1000.0).round() as u64;
        Ok(())
    }
}

fn is_executor(error: &Error) -> bool {
    matches!(error, Error::Model(error) if error.is_executor())
}

/// 没料到的错：这几块记失败，别的照翻。
fn unhandled(items: &[Value], error: &Error) -> Result<Object> {
    failed(items, &exception(&["block_level", "batch_runner", "failed"], "batch_unhandled_exception", "protocol", error))
}

fn env_count(name: &str, default: usize) -> usize {
    let value = env(name);
    if truthy(&Value::from(&*value)) { value.parse::<i64>().map_or(default, |count| count.max(1) as usize) } else { default }
}

/// 中途每翻完几批重来一次。
fn early_interval() -> usize {
    env_count("RETAIN_TRANSLATION_EARLY_TAIL_RETRY_INTERVAL", 20)
}

/// 重来时几路。
fn tail_workers(workers: usize) -> usize {
    let divisor = env_count("RETAIN_TRANSLATION_TAIL_RETRY_WORKER_DIVISOR", 2);
    let limit = env_count("RETAIN_TRANSLATION_TAIL_RETRY_WORKER_LIMIT", 128);
    match env("RETAIN_TRANSLATION_TAIL_RETRY_WORKERS").as_str() {
        "" => (workers / divisor).max(1).min(limit),
        _ => env_count("RETAIN_TRANSLATION_TAIL_RETRY_WORKERS", 1),
    }
}

/// 走执行器时各批等了多久，写进运行诊断。
struct Metrics {
    since: Instant,
    tasks: usize,
    workers: usize,
    state: Mutex<MetricsState>,
}

#[derive(Default)]
struct MetricsState {
    active: usize,
    peak: usize,
    finished: usize,
    waits: Vec<f64>,
    first_applied: BTreeMap<i64, f64>,
}

impl Metrics {
    fn new(tasks: usize, workers: usize) -> Self {
        Self { since: Instant::now(), tasks, workers: workers.min(tasks), state: Mutex::default() }
    }

    fn with<R>(&self, run: impl FnOnce(&mut MetricsState, f64) -> R) -> R {
        let elapsed = (self.since.elapsed().as_secs_f64() * 1e6).round() / 1e3;
        run(&mut self.state.lock().unwrap_or_else(PoisonError::into_inner), elapsed)
    }

    fn start(&self) {
        self.with(|state, elapsed| {
            state.active += 1;
            state.peak = state.peak.max(state.active);
            state.waits.push(elapsed);
        });
    }

    fn finish(&self) {
        self.with(|state, _| {
            state.active -= 1;
            state.finished += 1;
        });
    }

    fn applied(&self, touched: &ItemsByPage) {
        self.with(|state, elapsed| touched.keys().for_each(|page| _ = state.first_applied.entry(page + 1).or_insert(elapsed)));
    }

    fn to_json(&self) -> Object {
        self.with(|state, _| {
            let mut waits = state.waits.clone();
            waits.sort_by(f64::total_cmp);
            let p95 = waits.get((waits.len() as f64 * 0.95) as usize).or(waits.last()).copied();
            let wait: Object = [
                ("sum", Value::from(waits.iter().sum::<f64>())),
                ("max", waits.last().copied().map_or(Value::Null, Value::from)),
                ("p95", p95.map_or(Value::Null, Value::from)),
            ]
            .into_iter()
            .collect();
            let first: Object = state.first_applied.iter().map(|(page, elapsed)| (page.to_string(), *elapsed)).collect();
            let scope = "since_translation_queue_creation; task metrics, not HTTP; applied is not committed";
            [
                ("task_count", Value::from(self.tasks as i64)),
                ("workers", Value::from(self.workers as i64)),
                ("peak_active_tasks", Value::from(state.peak as i64)),
                ("started_tasks", Value::from(waits.len() as i64)),
                ("finished_tasks", Value::from(state.finished as i64)),
                ("python_queue_wait_ms", wait.into()),
                ("first_result_applied_ms_by_page", first.into()),
                ("timing_scope", scope.into()),
            ]
            .into_iter()
            .collect()
        })
    }
}
