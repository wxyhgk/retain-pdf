//! 按页并行：每页互不相干，几个线程各拿各的，结果照原来的顺序。

use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::Mutex;

/// 嵌套很深的表单要的栈。
const STACK: usize = 16 << 20;
/// 再多内存吃不消：每个线程可能同时画着一整页。
const MOST: usize = 12;

pub fn map<T: Sync, R: Send>(items: &[T], work: impl Fn(&T) -> R + Sync) -> Vec<R> {
    let threads = std::thread::available_parallelism().map_or(1, usize::from).min(MOST).min(items.len());
    if threads <= 1 {
        return items.iter().map(work).collect();
    }
    let next = AtomicUsize::new(0);
    let done = Mutex::new(Vec::with_capacity(items.len()));
    std::thread::scope(|scope| {
        for _ in 0..threads {
            let run = || {
                while let Some((index, item)) = Some(next.fetch_add(1, Ordering::Relaxed)).and_then(|index| Some((index, items.get(index)?))) {
                    let result = work(item);
                    done.lock().unwrap_or_else(std::sync::PoisonError::into_inner).push((index, result));
                }
            };
            // 起不了线程就由下面这一句在本线程做完
            _ = std::thread::Builder::new().stack_size(STACK).spawn_scoped(scope, run);
        }
    });
    let mut done = done.into_inner().unwrap_or_else(std::sync::PoisonError::into_inner);
    let missing: Vec<usize> = (next.into_inner().min(items.len())..items.len()).collect();
    done.extend(missing.into_iter().map(|index| (index, work(&items[index]))));
    done.sort_by_key(|(index, _)| *index);
    done.into_iter().map(|(_, result)| result).collect()
}

#[cfg(test)]
mod tests {
    #[test]
    fn results_keep_their_order() {
        let items: Vec<u64> = (0..500).collect();
        assert_eq!(super::map(&items, |item| item * 2), items.iter().map(|item| item * 2).collect::<Vec<_>>());
        assert!(super::map(&[] as &[u8], |item| *item).is_empty());
    }
}
