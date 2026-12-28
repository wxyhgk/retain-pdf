//! 诊断和它落的文件：这次运行发了多少请求、多慢、限了几路；哪些块没译出来。
//!
//! 和 Python 版不同：没有「当前活动的诊断对象」，也没有进程级的闸门。[`RunDiagnostics`]、[`DispatchGate`] 由调用方拿着往下传，
//! 并发的单次请求要单独记账就另建一个 [`RunDiagnostics`]。
mod adaptive;
mod debug_index;
mod journal;
mod review;
mod run;
mod summary;
mod untranslated;

pub use adaptive::{Limiter, Slot};
pub use debug_index::write_translation_debug_index;
pub use journal::{DispatchGate, Outcome, RequestJournal, TRANSLATION_REQUEST_JOURNAL_FILE_NAME};
pub use review::{
    enforce_no_blocking_review_errors, TRANSLATION_REVIEW_FILE_NAME, TRANSLATION_REVIEW_SCHEMA, TRANSLATION_REVIEW_SCHEMA_VERSION,
};
pub use run::{
    classify_provider_family, infer_stage_from_request_label, normalize_token_usage, EffectiveSettings, QueueWorkers, RequestResult,
    ResultStats, RunDiagnostics, RunSettings,
};
pub use summary::{aggregate_payload_diagnostics, write_translation_diagnostics};
pub use untranslated::{
    blocking_untranslated_items, has_repaired_translation_artifact, has_translation_artifact, is_allowed_untranslated,
    is_blocking_untranslated, item_final_status, translation_artifact_text,
};

use retainpdf_json::{object, Object, Value};

/// 校验、重试途中记下的一件事；攒在一个 `Vec` 里，写进 `translation_diagnostics`。
#[derive(Clone, Debug)]
pub struct Diagnostic {
    pub kind: String,
    pub item_id: String,
    pub page_idx: Option<i64>,
    pub stage: String,
    pub severity: String,
    pub message: String,
    pub is_retryable: bool,
    pub details: Object,
}

impl Default for Diagnostic {
    fn default() -> Self {
        Self {
            kind: String::new(),
            item_id: String::new(),
            page_idx: None,
            stage: "translation".into(),
            severity: "warning".into(),
            message: String::new(),
            is_retryable: true,
            details: Object::new(),
        }
    }
}

impl From<Diagnostic> for Value {
    fn from(it: Diagnostic) -> Self {
        object! {
            "kind" => it.kind, "item_id" => it.item_id, "page_idx" => it.page_idx, "stage" => it.stage, "severity" => it.severity,
            "message" => it.message, "retryable" => it.is_retryable, "details" => it.details,
        }
    }
}
