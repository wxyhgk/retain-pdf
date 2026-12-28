//! 术语专员：审校和术语库打架时定改不改；同一个词全书译得不一样时定怎么统一。
//!
//! 只有预扫抽出来的术语能改，用户术语表里的一律维持。
use super::ledger::now;
use crate::ask;
use crate::preparation::{harmonize, is_usable_target};
use crate::refine::review::{locked_terms, read_rows, Finding, Origin};
use retainpdf_json::{array, object, Object, Value};
use retainpdf_model_client::Result;
use retainpdf_py::unicode::casefold;
use retainpdf_py::{int_or, prefix, str, str_or_empty, strip, truthy, Py};
use retainpdf_regex::{escape, Flags, Regex};
use retainpdf_translation_core::prompts::{EDITORIAL_TERM_PATROL_SYSTEM, EDITORIAL_TERM_REQUEST_SYSTEM};
use retainpdf_translation_core::terms::{glossary_from_values, matched_glossary_entries, GlossaryEntry, Level};
use retainpdf_translation_services::qa::Item;
use std::collections::{BTreeSet, HashMap};

pub const REQUEST_BATCH: usize = 10;
pub const PATROL_BATCH: usize = 15;
const MAX_SUGGESTIONS: usize = 5;
const MAX_EXAMPLES: usize = 3;
const EXCERPT_CHARS: usize = 160;

/// 术语库里的这一条。
fn find<'a>(term_base: &'a mut Value, source: &str) -> Option<&'a mut Value> {
    let source = casefold(source);
    let terms = term_base.get_mut("terms")?.as_array_mut()?;
    terms.iter_mut().find(|term| term.as_object().is_some() && casefold(&str_or_empty(&term["source"])) == source)
}

/// 出现的地方前后共 160 个字。
fn excerpt(text: &str, needle: &str) -> String {
    let before = text.find(needle).filter(|_| !needle.is_empty()).map_or(0, |at| text[..at].chars().count());
    text.chars().skip(before.saturating_sub(EXCERPT_CHARS / 2)).take(EXCERPT_CHARS).collect()
}

/// 审校想把锁定的译法改掉的挑出来交给术语专员。判断：圈出的片段里有锁定译法，建议里少了。
/// 片段里碰巧带着、建议照样留着的不算。返回（剩下的, 争议）。
pub fn split_disputes(
    findings: Vec<Finding>, item: impl Fn(&str) -> Option<Item>, locked: &[GlossaryEntry],
) -> Result<(Vec<Finding>, Vec<Value>)> {
    let (mut kept, mut disputes) = (Vec::new(), Vec::new());
    for finding in findings {
        let item = item(&finding.item_id).filter(|_| finding.origin == Origin::Review && finding.category == "terminology");
        let terms = item.map(|item| locked_terms(locked, &item.protected_source)).transpose()?.unwrap_or_default();
        let conflict = terms.into_iter().find(|term| {
            let count = |text: &str| text.matches(term.target.as_str()).count();
            !term.target.is_empty() && term.target != term.source && count(&finding.suggestion) < count(&finding.target_span)
        });
        match conflict {
            None => kept.push(finding),
            Some(term) => disputes.push(object! {
                "item_id" => finding.item_id.as_str(),
                "finding_id" => finding.id.as_str(),
                "term_source" => term.source.as_str(),
                "term_target" => term.target.as_str(),
                "ruling" => "keep_term_base",
                "explanation" => prefix(&finding.explanation, 300),
            }),
        }
    }
    Ok((kept, disputes))
}

/// 一条改动申请。
pub struct Request {
    pub source: String,
    pub items: Vec<String>,
    /// 给模型看的，也记进台账。
    pub payload: Value,
}

/// 争议按术语并成申请；改不了的术语不发。
pub fn requests<'a>(
    disputes: &[Value], finding: impl Fn(&str) -> Option<&'a Finding>, item: impl Fn(&str) -> Option<Item>, term_base: &mut Value,
) -> Vec<Request> {
    let mut requests: Vec<Request> = Vec::new();
    for dispute in disputes {
        let text = |key: &str| dispute[key].as_str().unwrap_or_default();
        let Some(term) = find(term_base, text("term_source")).filter(|term| term["origin"].as_str() == Some("extracted")) else {
            continue;
        };
        let (source, target) = (str(&term["source"]).into_owned(), str(&term["target"]).into_owned());
        let key = casefold(&source);
        let at = requests.iter().position(|request| casefold(&request.source) == key).unwrap_or_else(|| {
            let rows = term["conflict_candidates"].as_array().unwrap_or_default().iter().map(|row| &row["target"]);
            let others = rows.filter(|other| truthy(other) && other.as_str() != Some(&target)).chain([&term["prescan_target"]]);
            let others: BTreeSet<_> = others.filter(|other| truthy(other)).map(|other| str(other).into_owned()).collect();
            let payload = object! {
                "term_source" => source.as_str(),
                "current_target" => target.as_str(),
                "alternatives" => others.into_iter().collect::<Vec<_>>(),
                "suggestions" => array![],
                "examples" => array![],
            };
            requests.push(Request { source: source.clone(), items: Vec::new(), payload });
            requests.len() - 1
        });
        let request = &mut requests[at];
        let id = text("item_id");
        if !request.items.iter().any(|known| known == id) {
            request.items.push(id.to_owned());
        }
        let mut push = |key: &str, limit: usize, value: Option<Value>, is_unique: bool| {
            if let (Some(rows), Some(value)) = (request.payload.get_mut(key).and_then(Value::as_array_mut), value) {
                if rows.len() < limit && !(is_unique && rows.contains(&value)) {
                    rows.push(value);
                }
            }
        };
        let suggestion = finding(text("finding_id")).map(|finding| {
            object! { "suggestion" => finding.suggestion.as_str(), "reason" => prefix(&finding.explanation, 200) }
        });
        push("suggestions", MAX_SUGGESTIONS, suggestion, true);
        let example = item(id).map(|item| {
            object! {
                "item_id" => item.id.as_str(),
                "source" => excerpt(&item.protected_source, &source),
                "translation" => excerpt(&item.protected_translated, &target),
            }
        });
        push("examples", MAX_EXAMPLES, example, false);
    }
    requests
}

pub fn request_messages(batch: &[Value]) -> [Value; 2] {
    ask::messages(EDITORIAL_TERM_REQUEST_SYSTEM, &object! { "requests" => batch.to_vec() })
}

pub fn patrol_messages(batch: &[Value]) -> [Value; 2] {
    ask::messages(EDITORIAL_TERM_PATROL_SYSTEM, &object! { "terms" => batch.to_vec() })
}

/// 术语专员对一个词的意见，两种活都是这个样子。
pub struct Proposal {
    decision: String,
    target: String,
    reason: String,
}

/// 折叠了大小写的词 → 意见。
pub fn read(answer: &str) -> Result<HashMap<String, Proposal>> {
    let mut proposals = HashMap::new();
    for row in read_rows(answer, "decisions", "term request response has no decisions list")? {
        let text = |key: &str| strip(&str_or_empty(&row[key])).to_owned();
        let source = text("term_source");
        if !source.is_empty() {
            let reason = text("reason");
            let proposal =
                Proposal { decision: text("decision").to_lowercase(), target: text("target"), reason: prefix(&reason, 200).into() };
            proposals.insert(casefold(&source), proposal);
        }
    }
    Ok(proposals)
}

/// 定下来的：怎么办、新译法、理由。
#[derive(Clone)]
pub struct Ruling {
    pub decision: &'static str,
    pub target: String,
    pub reason: String,
}

impl Ruling {
    pub fn new(decision: &'static str, reason: impl Into<String>) -> Self {
        Self { decision, target: String::new(), reason: reason.into() }
    }
}

/// 改动申请怎么定。没回、不认识、改法不合格的交给人。
pub fn settle_request(request: &Request, proposal: Option<&Proposal>) -> Ruling {
    let escalate = |reason: String| Ruling::new("escalate", reason);
    let Some(proposal) = proposal else { return escalate("术语专员没有给出裁决".into()) };
    let target = proposal.target.as_str();
    match proposal.decision.as_str() {
        "keep" => Ruling::new("keep_term_base", &*proposal.reason),
        "escalate" => escalate(proposal.reason.clone()),
        "change" => {
            let is_new = !target.is_empty() && request.payload["current_target"].as_str() != Some(target);
            if is_new && is_usable_target(&request.source, target) {
                Ruling { target: target.into(), ..Ruling::new("change_term_base", &*proposal.reason) }
            } else {
                escalate(format!("术语专员要改但给的译法不合格「{target}」"))
            }
        }
        other => escalate(format!("术语专员给了不认识的裁决「{other}」")),
    }
}

/// 改术语库里的一条，长词条跟着改。返回全部变动 `{source, from, to}`。
pub fn change(term_base: &mut Value, source: &str, target: &str, reason: &str, run_id: &str) -> Result<Vec<Value>> {
    let Some(term) = find(term_base, source) else { return Ok(Vec::new()) };
    let (source, old) = (term["source"].clone(), term["target"].clone());
    let revision = object! {
        "from" => old.clone(),
        "to" => target,
        "by" => "terminologist",
        "reason" => reason,
        "run_id" => run_id,
        "at" => now(),
    };
    match term.get_mut("revisions").and_then(Value::as_array_mut) {
        Some(revisions) => revisions.push(revision),
        None => term.set("revisions", vec![revision])?,
    }
    term.set("target", target)?;
    // 旧译法降成落选的：统一的时候会把含着它的长词条一起改掉。
    let others = term["conflict_candidates"].as_array().unwrap_or_default().iter();
    let mut others: Vec<_> = others.filter(|row| row.as_object().is_some() && row["target"].as_str() != Some(target)).cloned().collect();
    if !others.iter().any(|row| row["target"] == old) {
        others.push(object! { "target" => old.clone(), "votes" => 0 });
    }
    term.set("conflict_candidates", others)?;
    let mut changes = vec![object! { "source" => source, "from" => old, "to" => target }];
    if let Some(terms) = term_base.get_mut("terms").and_then(Value::as_array_mut) {
        let harmonized = harmonize(terms)?;
        let row = |change: &Value| ["source", "from", "to"].map(|key| (key, change[key].clone())).into_iter().collect::<Object>();
        changes.extend(harmonized.iter().map(|change| row(change).into()));
    }
    Ok(changes)
}

/// 原文里有这个术语、译文用的是旧译法：换成新的。用不着改的是 `None`。
pub fn replace_target(source: &str, text: &str, change: &Value) -> Result<Option<String>> {
    let (old, new) = (str_or_empty(&change["from"]), str_or_empty(&change["to"]));
    if old.chars().count() < 2 || !text.contains(&*old) || old == new {
        return Ok(None);
    }
    let entry = object! {
        "source" => change["source"].clone(),
        "target" => &*new,
        "level" => "preferred",
        "match_mode" => "case_insensitive",
    };
    if matched_glossary_entries(&glossary_from_values(&[entry]), source, &[Level::Preferred])?.is_empty() {
        return Ok(None);
    }
    let replaced = if new.contains(&*old) { replace_outside(text, &old, &new) } else { text.replace(&*old, &new) };
    Ok((replaced != text).then_some(replaced))
}

/// 新译法里含着旧的（谐振子 → 简谐振子），已经是新译法的地方不能再套一层。
fn replace_outside(text: &str, old: &str, new: &str) -> String {
    let (mut out, mut rest) = (String::new(), text);
    while let Some(char) = rest.chars().next() {
        let taken = [new, old].into_iter().find(|word| rest.starts_with(word));
        match taken {
            Some(_) => out += new,
            None => out.push(char),
        }
        rest = &rest[taken.map_or(char.len_utf8(), str::len)..];
    }
    out
}

// ── 巡检：同一个英文词有的地方保留、有的地方译掉了 ──────────────────────────

/// 质量检查报的，一个词一条，附两种处理的几个例子。
pub fn patrol_requests(report: &Value, item: impl Fn(&str) -> Option<Item>) -> Result<Vec<Value>> {
    let mut requests: Vec<(String, Value)> = Vec::new();
    for violation in report["violations"].as_array().unwrap_or_default() {
        let evidence = &violation["evidence"];
        let source = str_or_empty(&evidence["term_source"]);
        let source = strip(&source);
        let key = casefold(source);
        let is_known = requests.iter().any(|(known, _)| *known == key);
        if violation["type"].as_str() != Some("term_inconsistent_rendering") || source.is_empty() || is_known {
            continue;
        }
        let examples = |ids: &Value| -> Vec<Value> {
            let items = ids.as_array().unwrap_or_default().iter().take(MAX_EXAMPLES).filter_map(|id| item(&str(id)));
            let row = |item: Item| {
                object! {
                    "source" => excerpt(&item.protected_source, source),
                    "translation" => excerpt(&item.protected_translated, source),
                }
            };
            items.map(row).collect()
        };
        let request = object! {
            "term_source" => source,
            "kept_in_english" => int_or(&evidence["kept_in_english"], 0)?,
            "translated" => int_or(&evidence["translated"], 0)?,
            "kept_examples" => examples(&evidence["kept_item_ids"]),
            "translated_examples" => examples(&evidence["translated_item_ids"]),
        };
        requests.push((key, request));
    }
    Ok(requests.into_iter().map(|(_, request)| request).collect())
}

/// 巡检怎么定。没回、不认识、译名不合格的不统一。
pub fn settle_patrol(source: &str, proposal: Option<&Proposal>) -> Ruling {
    let Some(proposal) = proposal else { return Ruling::new("leave", "术语专员没有给出决定") };
    let target = proposal.target.as_str();
    match proposal.decision.as_str() {
        "keep_original" => Ruling::new("keep_original", &*proposal.reason),
        "leave" => Ruling::new("leave", &*proposal.reason),
        "translate" if !target.is_empty() && is_usable_target(source, target) => {
            Ruling { target: target.into(), ..Ruling::new("translate", &*proposal.reason) }
        }
        "translate" => Ruling::new("leave", format!("术语专员给的译名不合格「{target}」")),
        other => Ruling::new("leave", format!("术语专员给了不认识的决定「{other}」")),
    }
}

/// 巡检定下的词加进术语库；已经有的以库为准。返回加没加。
pub fn add(term_base: &mut Value, source: &str, ruling: &Ruling, run_id: &str) -> bool {
    if find(term_base, source).is_some() {
        return false;
    }
    let is_kept = ruling.decision == "keep_original";
    let target = if is_kept { source } else { &ruling.target };
    let term = object! {
        "source" => source,
        "target" => target,
        "frequency" => 0,
        "first_occurrence" => Value::Null,
        "conflict_candidates" => array![],
        "origin" => "extracted",
        "votes" => 0,
        "kind" => "domain_term",
        "level" => if is_kept { "preserve" } else { "preferred" },
        "category" => "technical",
        "treatment" => if is_kept { "keep_original" } else { "lock" },
        "annotate" => false,
        "review_status" => "patrol",
        "revisions" => array![object! {
            "from" => "",
            "to" => target,
            "by" => "terminologist",
            "reason" => ruling.reason.as_str(),
            "run_id" => run_id,
            "at" => now(),
        }],
    };
    if let Some(terms) = term_base.get_mut("terms").and_then(Value::as_array_mut) {
        terms.push(term);
    }
    true
}

/// 译文里留着的英文词换成中文译名。括注里的（「位力定理（virial theorem）」）、公式里的不动。
pub fn replace_english(text: &str, word: &str, target: &str) -> retainpdf_py::Result<Option<String>> {
    let pattern = Regex::new(&format!("(?<![A-Za-z0-9]){}(?![A-Za-z0-9])", escape(word)), Flags::IGNORECASE)?;
    let (mut out, mut last) = (String::new(), 0);
    for found in pattern.finditer(text) {
        let found = found?;
        let before = &text[..found.start()];
        let is_in_math = before.matches('$').count() % 2 == 1;
        if !is_in_math && !before.trim_end_matches(retainpdf_py::is_space).ends_with(['（', '(']) {
            out += &text[last..found.start()];
            out += target;
            last = found.end();
        }
    }
    if last == 0 {
        return Ok(None);
    }
    out += &text[last..];
    // 英文两边原来的空格，中文里不要：「用 Hermite 多项式」→「用埃尔米特多项式」。
    let target = escape(target);
    let out = Regex::new(&format!("(?<=[\u{4e00}-\u{9fff}]) ({target})"), Flags::default())?.sub(r"\1", &out)?;
    let out = Regex::new(&format!("({target}) (?=[\u{4e00}-\u{9fff}])"), Flags::default())?.sub(r"\1", &out)?;
    Ok((out != text).then_some(out))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn english_words_become_chinese_outside_notes_and_formulas() {
        let run = |text: &str| replace_english(text, "Hermite", "埃尔米特").unwrap();
        assert_eq!(run("用 Hermite 多项式，hermite 型").unwrap(), "用埃尔米特多项式，埃尔米特型");
        assert_eq!(run("埃尔米特（Hermite）多项式 $Hermite$ 与 Hermitean"), None);
    }

    #[test]
    fn changed_targets_pull_longer_terms_along_and_are_not_nested() {
        let term = |source: &str, target: &str| {
            object! { "source" => source, "target" => target, "origin" => "extracted", "conflict_candidates" => array![] }
        };
        let mut base = object! { "terms" => array![term("oscillator", "谐振子"), term("quantum oscillator", "量子谐振子")] };
        let changes = change(&mut base, "Oscillator", "简谐振子", "", "ed-1").unwrap();
        assert_eq!(changes[0], object! { "source" => "oscillator", "from" => "谐振子", "to" => "简谐振子" });
        assert_eq!(base["terms"][0]["conflict_candidates"], array![object! { "target" => "谐振子", "votes" => 0 }]);
        let replaced = replace_target("Two oscillators.", "简谐振子与谐振子", &changes[0]).unwrap();
        assert_eq!(replaced.as_deref(), Some("简谐振子与简谐振子"));
    }
}
