//! 主编：看问题清单、不看全文，逐块定怎么处理。
//!
//! 只能在规则框里选。选了框外的、没回这一块、整批请求失败，一律按默认的来，台账里记下是谁定的。
use crate::ask;
use crate::refine::review::{read_rows, Finding};
use retainpdf_json::{object, Value};
use retainpdf_model_client::Result;
use retainpdf_py::{prefix, str_or_empty, strip};
use retainpdf_translation_core::prompts::EDITORIAL_CHIEF_SYSTEM;
use retainpdf_translation_services::qa::Item;
use std::collections::HashMap;

pub const BATCH_SIZE: usize = 25;
pub const MAX_ROUNDS: usize = 2;
const MAX_PATCHES: usize = 2;
const MAX_REWRITES: usize = 1;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Action {
    /// 改几处。
    Patch,
    /// 整块重写。
    Rewrite,
    Keep,
    /// 交给人。
    Escalate,
}

impl Action {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Patch => "patch",
            Self::Rewrite => "rewrite",
            Self::Keep => "keep",
            Self::Escalate => "escalate",
        }
    }
}

/// 一块在这次运行里改过几次、结果怎么样。
#[derive(Clone, Default)]
pub struct Attempts {
    patches: usize,
    rewrites: usize,
    /// 局部改撞过墙了，再改还会撞同样的墙。
    is_dead_end: bool,
    pub history: Vec<String>,
}

impl Attempts {
    pub fn record(&mut self, action: &str, status: &str, reason: &str) {
        if action == "patch" {
            self.patches += 1;
            let walls =
                ["crosses_protected_token", "find_not_found", "find_not_unique", "introduces_placeholder", "validation_failed"];
            self.is_dead_end |= status == "rejected" && walls.contains(&reason);
        } else {
            self.rewrites += 1;
        }
        let reason = if reason.is_empty() { String::new() } else { format!("/{reason}") };
        self.history.push(format!("{action}:{status}{reason}"));
    }
}

/// 能选的，和不选时的默认。严重的漏译、数字问题不许不改：要么修，要么交给人。
pub fn allowed(findings: &[Finding], attempts: &Attempts) -> (Vec<Action>, Action) {
    let is_severe =
        findings.iter().any(|finding| finding.severity == "critical" && matches!(&*finding.category, "omission" | "number_unit"));
    let can_patch = attempts.patches < MAX_PATCHES && !attempts.is_dead_end;
    let can_rewrite = attempts.rewrites < MAX_REWRITES;
    let all = [(Action::Patch, can_patch), (Action::Rewrite, can_rewrite), (Action::Keep, !is_severe), (Action::Escalate, true)];
    let default = match (can_patch, can_rewrite) {
        (_, true) if is_severe => Action::Rewrite,
        (true, _) => Action::Patch,
        (_, true) => Action::Rewrite,
        _ => Action::Escalate,
    };
    (all.into_iter().filter(|(_, is_allowed)| *is_allowed).map(|(action, _)| action).collect(), default)
}

pub fn item_payload(item: &Item, findings: &[Finding], attempts: &Attempts, allowed: &[Action], default: Action) -> Value {
    let shown = ["issue_id", "category", "severity", "origin", "explanation", "target_span", "source_span"];
    let source = &item.protected_source;
    object! {
        "item_id" => item.id.as_str(),
        "page" => item.page_number,
        "issues" => findings.iter().map(|finding| finding.shown(&shown)).collect::<Vec<_>>(),
        "source_chars" => source.chars().count(),
        "translation_chars" => item.protected_translated.chars().count(),
        "has_formula" => ["$", "<f", "[[FORMULA", "@@P"].iter().any(|mark| source.contains(mark)),
        "attempts" => attempts.history.clone(),
        "allowed_actions" => allowed.iter().map(|action| action.as_str()).collect::<Vec<_>>(),
        "default_action" => default.as_str(),
    }
}

pub fn messages(batch: &[Value]) -> [Value; 2] {
    ask::messages(EDITORIAL_CHIEF_SYSTEM, &object! { "items" => batch.to_vec() })
}

pub struct Proposal {
    action: String,
    reason: String,
    note: String,
}

/// 块号 → 主编的意见；同一块给了两次的听头一次的。
pub fn read(answer: &str) -> Result<HashMap<String, Proposal>> {
    let mut proposals = HashMap::new();
    for row in read_rows(answer, "decisions", "chief response has no decisions list")? {
        let text = |key: &str| strip(&str_or_empty(&row[key])).to_owned();
        let id = text("item_id");
        if !id.is_empty() && !proposals.contains_key(&id) {
            let (reason, note) = (text("reason"), text("note"));
            let proposal = Proposal {
                action: text("action").to_lowercase(),
                reason: prefix(&reason, 300).into(),
                note: prefix(&note, 120).into(),
            };
            proposals.insert(id, proposal);
        }
    }
    Ok(proposals)
}

pub struct Decision {
    pub item_id: String,
    pub action: Action,
    /// 主编选的，不是按规则来的。
    pub is_by_model: bool,
    pub reason: String,
    pub note: String,
    /// 主编选了框外的，没听。
    pub is_overridden: bool,
}

impl Decision {
    pub fn by_rule(item_id: &str, action: Action, reason: &str) -> Self {
        let (reason, note) = (reason.into(), String::new());
        Self { item_id: item_id.into(), action, is_by_model: false, reason, note, is_overridden: false }
    }

    pub fn settle(item_id: &str, proposal: &Proposal, allowed: &[Action], default: Action) -> Self {
        let note = proposal.note.clone();
        match allowed.iter().find(|action| action.as_str() == proposal.action) {
            Some(action) => {
                let (item_id, reason) = (item_id.into(), proposal.reason.clone());
                Self { item_id, action: *action, is_by_model: true, reason, note, is_overridden: false }
            }
            None => {
                let action = if proposal.action.is_empty() { "空" } else { &proposal.action };
                let reason = format!("主编选了不允许的动作「{action}」，按规则默认处理");
                Self { note, is_overridden: true, ..Self::by_rule(item_id, default, &reason) }
            }
        }
    }

    pub fn source(&self) -> &'static str {
        if self.is_by_model { "model" } else { "rule" }
    }

    pub fn to_json(&self) -> Value {
        object! {
            "item_id" => self.item_id.as_str(),
            "action" => self.action.as_str(),
            "source" => self.source(),
            "reason" => self.reason.as_str(),
            "note" => self.note.as_str(),
            "overridden" => self.is_overridden,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::refine::review::Origin;

    #[test]
    fn severe_problems_cannot_be_kept_and_dead_ends_are_not_retried() {
        let finding = |category: &str, severity: &str| Finding {
            id: "rf-00001".into(),
            item_id: "p001-b001".into(),
            page_number: 1,
            category: category.into(),
            severity: severity.into(),
            target_span: String::new(),
            source_span: String::new(),
            explanation: String::new(),
            suggestion: String::new(),
            origin: Origin::Review,
            qa: Value::Null,
        };
        use Action::*;
        let (mild, severe) = ([finding("omission", "major")], [finding("omission", "critical")]);
        let mut attempts = Attempts::default();
        assert_eq!(allowed(&mild, &attempts), (vec![Patch, Rewrite, Keep, Escalate], Patch));
        assert_eq!(allowed(&severe, &attempts), (vec![Patch, Rewrite, Escalate], Rewrite));
        attempts.record("patch", "rejected", "find_not_found");
        assert_eq!(allowed(&mild, &attempts), (vec![Rewrite, Keep, Escalate], Rewrite));
        attempts.record("rewrite", "applied", "");
        assert_eq!(allowed(&severe, &attempts), (vec![Escalate], Escalate));
        assert_eq!(attempts.history, ["patch:rejected/find_not_found", "rewrite:applied"]);
    }
}
