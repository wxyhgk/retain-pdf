//! 接续：一段话被分栏、换页切成几块，翻的时候要连成一组。
//!
//! 先 [`annotate_continuations`] 按规则连，拿不准的标成候选；再 [`review_continuations`] 去问模型。
mod join;
mod review;
mod rules;

pub use join::{annotate_continuations, ContinuationSummary};
pub use review::{review_continuations, AskModel, ContinuationReview, Decisions, PairBatch};

// `continuation_decision` 的几种写法。
const PROVIDER_JOINED: &str = "provider_joined";
const RULE_JOINED: &str = "joined";
const REVIEW_JOINED: &str = "review_joined";
const CANDIDATE: &str = "candidate_break";
