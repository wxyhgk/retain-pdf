//! 记断点的各步花了多久，写进运行诊断的 `checkpoint_timing`。
use retainpdf_json::Object;
use retainpdf_py::Result;
use std::sync::{Arc, Mutex, PoisonError};
use std::time::{Duration, Instant};

#[derive(Clone, Copy)]
pub(super) enum Stage {
    Update,
    Projection,
    ChangeValidation,
    Persist,
    Snapshot,
    Save,
    Observer,
    Prune,
    Event,
}

const NAMES: [&str; 9] =
    ["update", "projection", "change_validation", "persist", "snapshot", "save", "observer", "prune", "event"];

/// 每步成功几次、失败几次、共多久。外层的时间包括里层的。
#[derive(Clone, Default)]
pub struct Timings(Arc<Mutex<[(i64, i64, Duration); NAMES.len()]>>);

impl Timings {
    pub(super) fn measure<T>(&self, stage: Stage, run: impl FnOnce() -> Result<T>) -> Result<T> {
        let started = Instant::now();
        let result = run();
        let mut all = self.0.lock().unwrap_or_else(PoisonError::into_inner);
        let (done, failed, elapsed) = &mut all[stage as usize];
        *if result.is_ok() { done } else { failed } += 1;
        *elapsed += started.elapsed();
        result
    }

    pub fn to_json(&self) -> Object {
        let all = self.0.lock().unwrap_or_else(PoisonError::into_inner);
        let mut out = Object::new();
        for (name, (done, failed, elapsed)) in NAMES.iter().zip(all.iter()) {
            out.insert(format!("{name}_count"), *done);
            out.insert(format!("{name}_failed_count"), *failed);
            out.insert(format!("{name}_elapsed_ms"), elapsed.as_nanos() as f64 / 1e6);
        }
        out
    }
}
