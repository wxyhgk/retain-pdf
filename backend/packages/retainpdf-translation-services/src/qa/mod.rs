//! 翻译质量报告 `artifacts/translation_qa.v1.json`：不问模型，全书查一遍数字、引用、术语、漏译、标点、溢出。
//! 只出报告，不改译文。
//!
//! 数字、引用、术语、漏译按整组比：接续组是一起翻、再分回各块的，块和块之间语序会换。标点、残留的英文按块查。
mod decimal;
mod fit;
mod items;
mod numbers;
mod omission;
mod references;
mod report;
mod rewrite;
mod style;
mod terms;
mod text;

pub use items::{items_of, Item};
pub use references::{source_refs, SourceRef};
pub use report::{
    build_for_job, build_translation_qa, is_enabled, job_glossary, load_pages, refresh_after_render, write_for_run, QaInputs,
    TRANSLATION_QA_FILE_NAME,
};
pub use rewrite::untranslated_ref_rewrites;
pub use text::math as inline_math;

use items::Unit;
use retainpdf_json::{object, Value};

/// 从重到轻。
#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord)]
enum Severity {
    Critical,
    Major,
    Minor,
}

impl Severity {
    const ALL: [Self; 3] = [Self::Critical, Self::Major, Self::Minor];

    fn as_str(self) -> &'static str {
        match self {
            Self::Critical => "critical",
            Self::Major => "major",
            Self::Minor => "minor",
        }
    }
}

/// 查出来的一处问题。
struct Violation {
    check: &'static str,
    kind: &'static str,
    severity: Severity,
    message: String,
    item_ids: Vec<String>,
    page_number: i64,
    block_idx: i64,
    unit_id: String,
    /// `unit` 整组，`item` 一块，`document` 全书。
    scope: &'static str,
    evidence: Value,
}

impl Violation {
    fn of_unit(
        unit: &Unit, check: &'static str, kind: &'static str, severity: Severity, message: impl Into<String>, evidence: Value,
    ) -> Self {
        Self {
            check,
            kind,
            severity,
            message: message.into(),
            item_ids: unit.item_ids.clone(),
            page_number: unit.page_number,
            block_idx: unit.block_idx,
            unit_id: unit.id.clone(),
            scope: "unit",
            evidence,
        }
    }

    fn of_item(
        item: &Item, check: &'static str, kind: &'static str, severity: Severity, message: impl Into<String>, evidence: Value,
    ) -> Self {
        Self {
            check,
            kind,
            severity,
            message: message.into(),
            item_ids: vec![item.id.clone()],
            page_number: item.page_number,
            block_idx: item.block_idx,
            unit_id: item.unit_id.clone(),
            scope: "item",
            evidence,
        }
    }

    fn sort_key(&self) -> (i64, i64, Severity, &str, &str) {
        let page = if self.page_number > 0 { self.page_number } else { 1 << 30 };
        (page, self.block_idx, self.severity, self.check, self.kind)
    }

    fn into_json(self, id: String, review_kinds: Vec<&str>) -> Value {
        let mut out = object! {
            "id" => id,
            "check" => self.check,
            "type" => self.kind,
            "severity" => self.severity.as_str(),
            "scope" => self.scope,
            "message" => self.message,
            "location" => object! {
                "item_id" => self.item_ids.first().map_or("", String::as_str),
                "item_ids" => self.item_ids,
                "unit_id" => self.unit_id,
                "page_number" => self.page_number,
                "block_idx" => self.block_idx,
            },
            "evidence" => self.evidence,
        };
        if let (Value::Object(out), false) = (&mut out, review_kinds.is_empty()) {
            out.insert("translation_review_kinds", review_kinds);
        }
        out
    }
}
