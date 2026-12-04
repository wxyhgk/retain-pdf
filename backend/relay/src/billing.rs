//! 页额度怎么算（2026-11-27 用户定，见 docs/ops/planning/translation-subscription/20261127-按页卖翻译的订阅.md）：
//! 统一「页额度」，普通翻译 1 页扣 1、agent 翻译 1 页扣 3、只做 OCR 每 3 页扣 1（向上取整，2026-12-04 用户定）；开单按页数预扣，结算按实际译成的页扣、剩下的退回；
//! 中转自己看到的 OCR 页数封顶客户端报的页数；超时没结算的、失败或取消的单按已用 token 折成页（2026-12-04 用户定：取消不再全退，
//! 免得译完再调「取消」白用）。这里只有算数，没有库。

use serde::{Deserialize, Serialize};

/// 档位和每期送的页额度（统一单价 ¥0.025 / 页额度：¥9.9 / 400、¥29.9 / 1200、¥59.9 / 2400）。
pub const PLANS: &[(&str, i64)] = &[("basic", 400), ("standard", 1200), ("pro", 2400)];

pub fn plan_credits(plan: &str) -> Option<i64> {
    PLANS.iter().find(|(name, _)| *name == plan).map(|(_, credits)| *credits)
}

/// 单的档：普通翻译、agent 翻译、只做 OCR（不翻译，只能调 GLM-OCR）。
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Mode {
    Classic,
    Agent,
    Ocr,
}

impl Mode {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Classic => "classic",
            Self::Agent => "agent",
            Self::Ocr => "ocr",
        }
    }

    pub fn parse(value: &str) -> Option<Self> {
        match value {
            "classic" => Some(Self::Classic),
            "agent" => Some(Self::Agent),
            "ocr" => Some(Self::Ocr),
            _ => None,
        }
    }

    /// `pages` 页扣几个页额度：普通 1 页 1 个、agent 1 页 3 个、只做 OCR 每 3 页 1 个（向上取整）。
    pub fn credits(self, pages: i64) -> i64 {
        let pages = pages.max(0);
        match self {
            Self::Classic => pages,
            Self::Agent => pages * 3,
            Self::Ocr => (pages + 2) / 3,
        }
    }
}

/// 结算：`min(预扣, 计费页折成的页额度)`；计费页是客户端报的译成页，OCR 看到过页数时不超过它（超过记异常）。
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Settlement {
    pub charged: i64,
    pub refunded: i64,
    pub billed_pages: i64,
    /// 客户端报的页数比中转看到的 OCR 页数多。
    pub anomaly: Option<String>,
}

pub fn settle(reserved: i64, mode: Mode, translated_pages: i64, ocr_pages: i64) -> Settlement {
    let reported = translated_pages.max(0);
    let (billed_pages, anomaly) = if ocr_pages > 0 && reported > ocr_pages {
        (ocr_pages, Some(format!("reported {reported} translated pages but relay saw {ocr_pages} OCR pages")))
    } else {
        (reported, None)
    };
    let charged = mode.credits(billed_pages).clamp(0, reserved.max(0));
    Settlement { charged, refunded: reserved.max(0) - charged, billed_pages, anomaly }
}

/// 按用量收（超时没结算、失败或取消）：翻译单按已用 token 除以每页平常用量（每页上限的三分之一）折成页、向上取整；
/// 只做 OCR 的单按中转看到的 OCR 页数。再折成页额度，不超过预扣；什么都没用的全退。
pub fn expire(reserved: i64, mode: Mode, tokens_used: i64, per_page_token_cap: i64, ocr_pages: i64) -> Settlement {
    let pages = if mode == Mode::Ocr {
        ocr_pages.max(0)
    } else {
        let typical = (per_page_token_cap / 3).max(1);
        if tokens_used <= 0 { 0 } else { (tokens_used + typical - 1) / typical }
    };
    let charged = mode.credits(pages).clamp(0, reserved.max(0));
    Settlement { charged, refunded: reserved.max(0) - charged, billed_pages: pages, anomaly: None }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn plans_have_a_flat_unit_price() {
        assert_eq!(plan_credits("basic"), Some(400));
        assert_eq!(plan_credits("standard"), Some(1200));
        assert_eq!(plan_credits("pro"), Some(2400));
        assert_eq!(plan_credits("free"), None);
    }

    #[test]
    fn agent_pages_cost_three_credits_and_ocr_three_pages_one() {
        assert_eq!((Mode::Classic.credits(10), Mode::Agent.credits(10)), (10, 30));
        // 只做 OCR：每 3 页 1 个，向上取整（2026-12-04 用户定）
        assert_eq!([1, 3, 4, 100].map(|pages| Mode::Ocr.credits(pages)), [1, 1, 2, 34]);
        assert_eq!(Mode::Ocr.credits(0), 0);
        assert_eq!(Mode::parse("agent"), Some(Mode::Agent));
        assert_eq!(Mode::parse("ocr"), Some(Mode::Ocr));
        assert_eq!(Mode::parse("gpt"), None);
    }

    #[test]
    fn settling_charges_what_was_translated_and_refunds_the_rest() {
        // 预扣 30（agent 10 页），译成 7 页：扣 21 退 9
        assert_eq!(settle(30, Mode::Agent, 7, 0), Settlement { charged: 21, refunded: 9, billed_pages: 7, anomaly: None });
        // 报得比预扣还多：不超过预扣
        assert_eq!(settle(10, Mode::Classic, 50, 0).charged, 10);
        // 整单没成：全退
        assert_eq!(settle(10, Mode::Classic, 0, 10).refunded, 10);
    }

    #[test]
    fn ocr_pages_cap_the_reported_pages() {
        let settled = settle(60, Mode::Agent, 20, 12);
        assert_eq!((settled.charged, settled.refunded, settled.billed_pages), (36, 24, 12));
        assert!(settled.anomaly.is_some());
        assert!(settle(60, Mode::Agent, 12, 12).anomaly.is_none());
    }

    #[test]
    fn expired_and_cancelled_orders_are_charged_by_tokens_used() {
        // 每页上限 30000 → 平常 10000/页；用了 25000 → 3 页；普通扣 3
        assert_eq!(expire(10, Mode::Classic, 25_000, 30_000, 0).charged, 3);
        // agent 扣 9，但不超过预扣
        assert_eq!(expire(6, Mode::Agent, 25_000, 30_000, 0).charged, 6);
        assert_eq!(expire(10, Mode::Classic, 0, 30_000, 0), Settlement { charged: 0, refunded: 10, billed_pages: 0, anomaly: None });
        // 只做 OCR 的单按看到的 OCR 页数：预扣 34（100 页），做了 10 页就停 → 扣 4
        assert_eq!(expire(34, Mode::Ocr, 0, 1, 10).charged, 4);
    }
}
