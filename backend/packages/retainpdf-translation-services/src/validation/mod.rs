//! 译文能不能用。`Reviewer` 逐块检查，出 [`Issue`]；引擎据此退回重译，退回的理由是 [`Rejection`]。
mod leaks;
mod quality;
mod rejection;
mod residue;
mod similarity;

pub use leaks::{looks_like_protocol_shell, self_correction_leak, text_after_self_correction};
pub use quality::{is_keep_origin, review_placeholders, should_reject_keep_origin, Issue, Reviewer, Severity};
pub use rejection::{Reason, Rejection};
pub use residue::{is_direct_math, looks_like_english_prose, must_translate, unit_source_text};
