use super::save_pages;
use retainpdf_json::{Object, Value};
use retainpdf_py::Result;
use retainpdf_translation_core::{ItemsByPage, Pages};
use std::collections::BTreeMap;
use std::path::PathBuf;
use std::time::{Duration, Instant};

const MAX_DELAY: Duration = Duration::from_millis(750);

/// 每次落盘以后调，参数是整本和这一次改了的块；断点接在这里。
type OnFlush<'a> = Box<dyn FnMut(&mut Pages, &ItemsByPage) -> Result<()> + Send + 'a>;
/// （翻完几批，一共几批，改了的块，在做什么）。
type OnProgress<'a> = Box<dyn FnMut(usize, usize, &ItemsByPage, &str) + Send + 'a>;

/// 改过的页攒着，够几批、过了四分之三秒、或者全翻完了，才落一次盘。
pub struct Flusher<'a> {
    paths: &'a BTreeMap<i64, PathBuf>,
    interval: usize,
    /// 一共几批；补译、重试会往上加。
    pub total: usize,
    pub on_progress: Option<OnProgress<'a>>,
    pub on_flush: Option<OnFlush<'a>>,
    dirty: ItemsByPage,
    /// 上一次报进度：什么时候，翻完几批。
    reported: Option<(Instant, usize)>,
    flushed: (Instant, usize),
    stats: Stats,
}

#[derive(Default)]
struct Stats {
    count: i64,
    pages: i64,
    save: Duration,
    callback: Duration,
    whole: Duration,
    commits: i64,
    failed: i64,
    max_pages: i64,
}

impl<'a> Flusher<'a> {
    /// 每 `interval` 批落一次盘。
    pub fn new(paths: &'a BTreeMap<i64, PathBuf>, interval: usize, total: usize) -> Self {
        Self {
            paths,
            interval: interval.max(1),
            total,
            on_progress: None,
            on_flush: None,
            dirty: ItemsByPage::new(),
            reported: None,
            flushed: (Instant::now(), 0),
            stats: Stats::default(),
        }
    }

    /// 分好批以后才知道的两样。
    pub fn set_schedule(&mut self, interval: usize, total: usize) {
        (self.interval, self.total) = (interval.max(1), total);
    }

    pub fn mark_dirty(&mut self, changed: &ItemsByPage) {
        for (page, ids) in changed.iter().filter(|(_, ids)| !ids.is_empty()) {
            self.dirty.entry(*page).or_default().extend(ids.iter().cloned());
        }
    }

    /// 报进度：每 20 批或者每秒最多一次，最后一批一定报。
    pub fn record_progress(&mut self, completed: usize, touched: &ItemsByPage, substage: &str) {
        let Some(on_progress) = &mut self.on_progress else { return };
        let is_due = self.reported.is_none_or(|(at, count)| completed >= count + 20 || at.elapsed() >= Duration::from_secs(1));
        if completed >= self.total || is_due {
            self.reported = Some((Instant::now(), completed));
            on_progress(completed, self.total, touched, substage);
        }
    }

    pub fn flush_if_due(&mut self, book: &mut Pages, completed: usize, label: &str) -> Result<()> {
        let (at, count) = self.flushed;
        if completed >= self.total || completed >= count + self.interval || at.elapsed() >= MAX_DELAY {
            self.flush(book, label)?;
            self.flushed.1 = completed;
        }
        Ok(())
    }

    /// 现在就落盘。没成的留着，下次再存。
    pub fn flush(&mut self, book: &mut Pages, label: &str) -> Result<()> {
        if self.dirty.is_empty() {
            return Ok(());
        }
        let started = Instant::now();
        let result = self.flush_now(book, label);
        self.stats.whole += started.elapsed();
        result
    }

    fn flush_now(&mut self, book: &mut Pages, label: &str) -> Result<()> {
        let started = Instant::now();
        save_pages(book, self.paths, self.dirty.keys().copied())?;
        let elapsed = started.elapsed();
        let pages = self.dirty.len() as i64;
        self.stats.count += 1;
        self.stats.pages += pages;
        self.stats.save += elapsed;
        self.stats.max_pages = self.stats.max_pages.max(pages);
        retainpdf_stage_base::log!("book: {label} pages={pages} in {:.2}s", elapsed.as_secs_f64());
        if let Some(on_flush) = &mut self.on_flush {
            let started = Instant::now();
            let result = on_flush(book, &self.dirty);
            self.stats.callback += started.elapsed();
            self.stats.failed += i64::from(result.is_err());
            result?;
        }
        self.stats.commits += 1;
        self.dirty.clear();
        self.flushed.0 = Instant::now();
        Ok(())
    }

    /// 写进运行诊断。
    pub fn stats(&self) -> Object {
        let milliseconds = |time: Duration| Value::from(time.as_nanos() as f64 / 1e6);
        [
            ("flush_count", Value::Int(self.stats.count)),
            ("flushed_page_total", Value::Int(self.stats.pages)),
            ("flush_elapsed_ms", Value::Int((self.stats.save.as_secs_f64() * 1000.0).round() as i64)),
            ("flush_callback_elapsed_ms", milliseconds(self.stats.callback)),
            ("flush_total_elapsed_ms", milliseconds(self.stats.whole)),
            ("flush_commit_count", Value::Int(self.stats.commits)),
            ("flush_callback_failed_count", Value::Int(self.stats.failed)),
            ("max_flush_pages", Value::Int(self.stats.max_pages)),
        ]
        .into_iter()
        .collect()
    }
}
