//! 时间和随机数，测试里换成假的，不真等。
use retainpdf_net::Cancel;
use std::hash::{BuildHasher, RandomState};
use std::time::{Duration, Instant};

pub trait Clock: Send + Sync {
    /// 从某个起点算起过了多久，只用来相减。
    fn now(&self) -> Duration;
    /// 等一会儿；叫停了就提前回来。
    fn sleep(&self, time: Duration, cancel: &Cancel);
    /// 0 到 1 之间。
    fn random(&self) -> f64;
}

pub struct SystemClock(Instant);

impl Default for SystemClock {
    fn default() -> Self {
        Self(Instant::now())
    }
}

impl Clock for SystemClock {
    fn now(&self) -> Duration {
        self.0.elapsed()
    }

    fn sleep(&self, time: Duration, cancel: &Cancel) {
        let until = Instant::now() + time;
        while !cancel.is_set() {
            let left = until.saturating_duration_since(Instant::now());
            if left.is_zero() {
                break;
            }
            std::thread::sleep(left.min(Duration::from_millis(50)));
        }
    }

    fn random(&self) -> f64 {
        // 标准库的哈希种子来自系统随机数，每次都换
        (RandomState::new().hash_one(self.now()) >> 11) as f64 / (1u64 << 53) as f64
    }
}
