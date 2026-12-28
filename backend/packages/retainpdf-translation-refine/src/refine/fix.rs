//! 定点修改的请求、长度上限，和改完有没有冒出新问题。
use super::review::{read_rows, terms_json, violation_items, Finding};
use crate::ask;
use retainpdf_json::{object, Object, Value};
use retainpdf_model_client::Result;
use retainpdf_py::{prefix, squeeze, str, str_or_empty, strip};
use retainpdf_translation_core::prompts::REFINE_FIX_SYSTEM;
use retainpdf_translation_core::terms::GlossaryEntry;
use retainpdf_translation_services::qa::Item;
use std::collections::{BTreeMap, BTreeSet, HashMap, HashSet};

pub const BATCH_SIZE: usize = 8;

pub fn chars(text: &str) -> usize {
    text.chars().count()
}

/// 补漏译、补没翻的英文，要比原来长。
pub fn needs_growth(findings: &[Finding]) -> bool {
    findings.iter().any(|finding| matches!(finding.category.as_str(), "omission" | "untranslated"))
}

/// 改完最多多少字：原来的 110%；补漏译的再加上漏掉的那段原文的长度，没说漏了哪段就按整块原文。`is_tight` 的一个字都不许多。
pub fn length_budget(item: &Item, findings: &[Finding], is_tight: bool) -> usize {
    let base = chars(&item.protected_translated);
    if is_tight {
        return base;
    }
    let growing = findings.iter().filter(|finding| needs_growth(std::slice::from_ref(finding)));
    let spans: usize = growing.map(|finding| chars(&finding.source_span)).sum();
    let source = chars(&item.protected_source);
    let extra = match spans {
        _ if !needs_growth(findings) => 0,
        0 => source,
        spans => spans.min(source),
    };
    stretched(base) + extra
}

/// `floor(count * 1.1)`，按浮点数算。
pub fn stretched(count: usize) -> usize {
    (count as f64 * 1.10).floor() as usize
}

pub fn item_payload(item: &Item, findings: &[Finding], terms: &[&GlossaryEntry], max_chars: usize, is_tight: bool) -> Value {
    let shown = ["category", "severity", "target_span", "source_span", "explanation", "suggestion"];
    let mut payload: Object = [
        ("item_id", Value::from(item.id.as_str())),
        ("source", item.protected_source.as_str().into()),
        ("translation", item.protected_translated.as_str().into()),
        ("issues", findings.iter().map(|finding| finding.shown(&shown)).collect::<Vec<_>>().into()),
        ("max_chars", max_chars.into()),
        ("may_grow", (!is_tight).into()),
    ]
    .into_iter()
    .collect();
    if !terms.is_empty() {
        payload.insert("locked_terms", terms_json(terms));
    }
    payload.into()
}

pub fn messages(batch: Vec<Value>) -> [Value; 2] {
    ask::messages(REFINE_FIX_SYSTEM, &object! { "items" => batch })
}

/// 模型给一块的修改。
#[derive(Default)]
pub struct Proposal {
    pub edits: Vec<Value>,
    pub note: String,
}

/// 块号 → 怎么改；同一块给了两次的听头一次的。
pub fn read(answer: &str) -> Result<HashMap<String, Proposal>> {
    let mut proposals = HashMap::new();
    for row in read_rows(answer, "fixes", "fix response has no fixes list")?.iter().filter(|row| row.as_object().is_some()) {
        let id = str_or_empty(&row["item_id"]);
        let id = strip(&id);
        if !id.is_empty() && !proposals.contains_key(id) {
            let edits = row["edits"].as_array().unwrap_or_default().to_vec();
            let note = prefix(&squeeze(&str_or_empty(&row["note"])), 300).to_owned();
            proposals.insert(id.to_owned(), Proposal { edits, note });
        }
    }
    Ok(proposals)
}

/// （块号，检查，种类，轻重）
type Violation = [String; 4];

/// 这几块各有哪些违规。排版放不下的不算：改前改后看的是同一份旧的渲染结果。
pub fn violations(report: &Value, items: &HashSet<String>) -> BTreeMap<Violation, i64> {
    let mut found = BTreeMap::new();
    for violation in report["violations"].as_array().unwrap_or_default() {
        if violation["check"].as_str() == Some("layout_fit") {
            continue;
        }
        let touched: BTreeSet<_> = violation_items(violation).into_iter().filter(|id| items.contains(id)).collect();
        for id in touched {
            let [check, kind, severity] = ["check", "type", "severity"].map(|key| str(&violation[key]).into_owned());
            *found.entry([id, check, kind, severity]).or_default() += 1;
        }
    }
    found
}

/// 改之后多出来的违规，`检查/种类`。
pub fn introduced(before: &BTreeMap<Violation, i64>, after: &BTreeMap<Violation, i64>) -> Vec<String> {
    let extra = after.iter().filter(|(key, count)| **count > before.get(*key).copied().unwrap_or(0));
    extra.map(|([_, check, kind, _], _)| format!("{check}/{kind}")).collect()
}

pub fn categories<'f>(findings: impl IntoIterator<Item = &'f Finding>) -> Vec<Value> {
    findings.into_iter().map(|finding| finding.category.as_str()).collect::<BTreeSet<_>>().into_iter().map(Value::from).collect()
}

/// 写进修订历史的理由。
pub fn revision_reason(findings: &[Finding], note: &str) -> String {
    let categories: Vec<_> = findings.iter().map(|finding| finding.category.as_str()).collect::<BTreeSet<_>>().into_iter().collect();
    let explanations: Vec<_> = findings.iter().map(|finding| &*finding.explanation).filter(|text| !text.is_empty()).collect();
    let reason = format!("refine[{}] {}", categories.join(","), explanations.join("；"));
    let mut reason = strip(&reason).to_owned();
    if !note.is_empty() {
        reason += &format!("（{note}）");
    }
    prefix(&reason, 1900).to_owned()
}
