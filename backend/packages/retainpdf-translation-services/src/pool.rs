//! 几个线程一起做一批活。
use retainpdf_py::{Error, Result};
use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::mpsc;

/// 做完一件调一次 `done`（在调用方的线程里，按做完的先后）。
///
/// 有一件出错就不再开新的；已经在做的等它做完、照样交给 `done`（第三个参数是真），最后报第一个错。
pub(crate) fn run<'a, T: Sync, R: Send, E: From<Error> + Send>(
    jobs: &'a [T], workers: usize, work: impl Fn(&T) -> Result<R, E> + Sync, mut done: impl FnMut(&'a T, R, bool) -> Result<()>,
) -> Result<(), E> {
    if workers <= 1 || jobs.len() <= 1 {
        return jobs.iter().try_for_each(|job| Ok(done(job, work(job)?, false)?));
    }
    let next = AtomicUsize::new(0);
    let (sender, results) = mpsc::channel();
    std::thread::scope(|scope| {
        for _ in 0..workers.min(jobs.len()) {
            let (sender, next, work) = (sender.clone(), &next, &work);
            scope.spawn(move || {
                while let Some(job) = jobs.get(next.fetch_add(1, Ordering::Relaxed)) {
                    if sender.send((job, work(job))).is_err() {
                        break;
                    }
                }
            });
        }
        drop(sender);
        let mut failure = None;
        for (job, result) in results {
            match result {
                Ok(result) => done(job, result, failure.is_some())?,
                Err(error) => {
                    next.store(jobs.len(), Ordering::Relaxed);
                    failure.get_or_insert(error);
                }
            }
        }
        failure.map_or(Ok(()), Err)
    })
}
