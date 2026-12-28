//! 网络不好没翻成的块，先放一边，最后再来一遍。
use std::collections::HashSet;
use std::sync::{Mutex, PoisonError};

/// 放一边的一块。`job` 是重来时要用的东西，由放的人定。
#[derive(Clone, Debug)]
pub struct TailItem<T> {
    pub item_id: String,
    pub reason: String,
    pub attempt: i64,
    /// 小的先来。
    pub priority: i64,
    pub job: T,
}

impl<T> TailItem<T> {
    /// 因为网络没翻成的，按最普通的次序。
    pub fn transport(item_id: &str, job: T) -> Self {
        Self { item_id: item_id.into(), reason: "transport".into(), attempt: 1, priority: 100, job }
    }
}

pub struct TailQueue<T>(Mutex<Vec<TailItem<T>>>);

impl<T> Default for TailQueue<T> {
    fn default() -> Self {
        Self(Mutex::new(Vec::new()))
    }
}

impl<T> TailQueue<T> {
    fn with<R>(&self, run: impl FnOnce(&mut Vec<TailItem<T>>) -> R) -> R {
        run(&mut self.0.lock().unwrap_or_else(PoisonError::into_inner))
    }

    /// 同一块、同一个原因只留先放的。
    pub fn push(&self, item: TailItem<T>) {
        self.with(|items| items.push(item));
    }

    /// 全拿走，先急的，再试得少的。
    pub fn drain(&self) -> Vec<TailItem<T>> {
        let mut items = self.with(std::mem::take);
        let mut seen = HashSet::new();
        items.retain(|item| seen.insert((item.item_id.clone(), retainpdf_py::strip(&item.reason).to_lowercase())));
        items.sort_by_key(|item| (item.priority, item.attempt));
        items
    }

    pub fn is_empty(&self) -> bool {
        self.with(|items| items.is_empty())
    }
}
