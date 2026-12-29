//! 哪条线路正歇着：限速了、连着出错的，过一会儿再用，这段时间请求先走备用。只在内存里。
//! 和「key 坏了」（`keys.rs`）是两回事：那个要人去处理，这个自己就好。

use std::collections::BTreeMap;
use std::sync::{Arc, Mutex, MutexGuard, PoisonError};
use std::time::{Duration, Instant};

use crate::store::Route;

/// 连着错几次才歇；限速一次就歇。
const FAILURES: u32 = 3;
const SHORTEST: Duration = Duration::from_secs(20);
const LONGEST: Duration = Duration::from_secs(300);

#[derive(Clone, Default)]
pub struct Rests(Arc<Mutex<BTreeMap<String, Rest>>>);

#[derive(Default)]
struct Rest {
    failures: u32,
    until: Option<Instant>,
}

/// 限速是按模型算的，同一把 key 的别的模型不受牵连。
fn name(route: &Route) -> String {
    format!("{} {}", route.key_env, route.model)
}

impl Rests {
    fn lock(&self) -> MutexGuard<'_, BTreeMap<String, Rest>> {
        self.0.lock().unwrap_or_else(PoisonError::into_inner)
    }

    pub fn is_resting(&self, route: &Route) -> bool {
        self.lock().get(&name(route)).and_then(|rest| rest.until).is_some_and(|until| until > Instant::now())
    }

    pub fn worked(&self, route: &Route) {
        self.lock().remove(&name(route));
    }

    /// `asked`：对方说过多久再来（`Retry-After`）。
    pub fn failed(&self, route: &Route, is_rate_limit: bool, asked: Option<Duration>) {
        let mut rests = self.lock();
        let rest = rests.entry(name(route)).or_default();
        rest.failures += 1;
        let over = if is_rate_limit { rest.failures - 1 } else { rest.failures.saturating_sub(FAILURES) };
        if is_rate_limit || rest.failures >= FAILURES {
            // 越错越久
            let pause = asked.unwrap_or(SHORTEST * 2u32.pow(over.min(4))).clamp(Duration::from_secs(1), LONGEST);
            rest.until = Some(Instant::now() + pause);
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_rate_limit_rests_at_once_and_other_errors_after_three() {
        let route = |model: &str| Route {
            tier: "agent".into(), protocol: "openai".into(), base_url: String::new(), model: model.into(), key_env: "K".into(), per_page_tokens: 1,
        };
        let (rests, a, b) = (Rests::default(), route("a"), route("b"));
        rests.failed(&a, true, None);
        assert!(rests.is_resting(&a) && !rests.is_resting(&b));
        rests.worked(&a);
        assert!(!rests.is_resting(&a));
        rests.failed(&b, false, None);
        rests.failed(&b, false, None);
        assert!(!rests.is_resting(&b));
        rests.failed(&b, false, None);
        assert!(rests.is_resting(&b));
    }
}
