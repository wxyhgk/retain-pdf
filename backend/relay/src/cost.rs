//! 一次请求花了多少钱（2026-12-29）：按服务商公开的单价算，每次请求当场算好存进 `usage.cost_micro`，以后改单价不动历史。
//!
//! 单位是微元（百万分之一元）：单价按「每百万 token 多少钱」写，乘上 token 数正好是微元。单价先看库里改过的（`model_prices`），没有就用这里的。

use serde::{Deserialize, Serialize};

use crate::proxy::Usage;

/// 一个页额度值多少微元：¥0.025（见 `billing::PLANS`）。收入 = 扣掉的额度 × 它。
pub const CREDIT_MICRO: i64 = 25_000;

/// 每百万 token 的单价。
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Price {
    pub model: String,
    pub input: f64,
    pub cache_read: f64,
    pub cache_write: f64,
    pub output: f64,
    /// 标价的货币换成人民币乘多少：人民币是 1，美元是当时的汇率。
    pub rate: f64,
}

impl Price {
    pub fn cost_micro(&self, usage: &Usage) -> i64 {
        let cost = usage.input as f64 * self.input + usage.cache_read as f64 * self.cache_read + usage.cache_write as f64 * self.cache_write
            + usage.output as f64 * self.output;
        (cost * self.rate).round() as i64
    }

    pub fn is_valid(&self) -> bool {
        let prices = [self.input, self.cache_read, self.cache_write, self.output];
        !self.model.is_empty() && self.model.len() <= 100 && prices.iter().all(|price| (0.0..=10_000.0).contains(price)) && (0.01..=100.0).contains(&self.rate)
    }
}

/// 1 美元换多少人民币（2026-12-28 欧洲央行参考价）。
const USD: f64 = 6.68;

/// `(模型, 输入, 读缓存, 写缓存, 输出, 换成人民币)`。查价日期和出处见 docs/ops/planning/translation-subscription/20261229-管理页算赚了多少.md。
const PRICES: &[(&str, f64, f64, f64, f64, f64)] = &[
    ("claude-haiku-5-5", 0.10, 0.01, 0.125, 0.50, USD),
    ("glm-5.3-flash", 0.8, 0.23, 0.0, 2.8, 1.0),
    ("glm-ocr", 0.2, 0.2, 0.0, 0.2, 1.0),
    // 官方没写读缓存打几折，按不打折算，只会算多
    ("qwen3.8-flash", 0.8, 0.8, 0.8, 2.7, 1.0),
    // 分忙闲时，按忙时算，只会算多（闲时一半）
    ("deepseek-flash", 2.0, 0.04, 0.0, 8.0, 1.0),
    ("gpt-5.5", 5.0, 0.5, 0.0, 30.0, USD),
];

pub fn known_prices() -> Vec<Price> {
    let price = |&(model, input, cache_read, cache_write, output, rate): &(&str, f64, f64, f64, f64, f64)| Price {
        model: model.to_owned(), input, cache_read, cache_write, output, rate,
    };
    PRICES.iter().map(price).collect()
}
