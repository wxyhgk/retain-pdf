//! 几个线程一起做一批活。
use crate::error::Result;
use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::mpsc::{channel, RecvTimeoutError};
use std::time::Duration;

/// 一次最多收这么多。
const MOST: usize = 64;

/// 按次序领活，做完的交给 `collect`（在调用方的线程里，按做完的先后，积下几件就一起交）。
/// 半秒没有做完的，拿空的调一次，好把已经收下的存盘。`collect` 出错就不再开新的，等在做的做完。
pub fn in_parallel<'a, T: Sync, R: Send>(
    jobs: &'a [T], workers: usize, work: impl Fn(&'a T) -> R + Sync, mut collect: impl FnMut(Vec<(&'a T, R)>) -> Result<()>,
) -> Result<()> {
    if workers <= 1 || jobs.len() <= 1 {
        return jobs.iter().try_for_each(|job| collect(vec![(job, work(job))]));
    }
    let next = AtomicUsize::new(0);
    std::thread::scope(|scope| {
        let (sender, results) = channel();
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
        loop {
            match results.recv_timeout(Duration::from_millis(500)) {
                Ok(first) => collect(std::iter::once(first).chain(results.try_iter()).take(MOST).collect())?,
                Err(RecvTimeoutError::Timeout) => collect(Vec::new())?,
                Err(RecvTimeoutError::Disconnected) => return Ok(()),
            }
        }
    })
}

/// 环境变量，去掉两头空白、转小写。
pub fn env(name: &str) -> String {
    std::env::var(name).map(|value| retainpdf_py::strip(&value).to_lowercase()).unwrap_or_default()
}

/// 开关；没写、写的看不懂是 `default`。
pub fn is_on(name: &str, default: bool) -> bool {
    match env(name).as_str() {
        "1" | "true" | "yes" | "on" => true,
        "0" | "false" | "no" | "off" => false,
        _ => default,
    }
}
