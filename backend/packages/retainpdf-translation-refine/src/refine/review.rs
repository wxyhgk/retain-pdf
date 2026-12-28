//! 挑错：让审校模型指出译错的地方。只定位，不打分；圈出的片段在译文里逐字找不到的不要。
use crate::ask;
use retainpdf_json::{object, parse, to_string, Object, Style, Value};
use retainpdf_model_client::structured::extract_json_text;
use retainpdf_model_client::{Error, Result};
use retainpdf_py::{lines, prefix, squeeze, str, str_or_empty, strip, truthy};
use retainpdf_translation_core::prompts::REFINE_REVIEW_SYSTEM;
use retainpdf_translation_core::terms::{matched_glossary_entries, GlossaryEntry, Level};
use retainpdf_translation_services::qa::Item;
use std::collections::{BTreeMap, HashMap, HashSet};

pub const BATCH_SIZE: usize = 30;
const BATCH_CHARS: usize = 16000;
const CONTEXT_CHARS: usize = 160;
const MAX_TERMS: usize = 12;
const STYLE_CHARS: usize = 800;

pub const CATEGORIES: [&str; 6] = ["mistranslation", "omission", "addition", "untranslated", "number_unit", "terminology"];
pub const SEVERITIES: [&str; 3] = ["critical", "major", "minor"];

/// 谁提的。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Origin {
    /// 审校模型。
    Review,
    /// 质量检查。
    Qa,
    /// 按规则直接改的，没问模型。
    Rule,
}

impl Origin {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Review => "review",
            Self::Qa => "qa",
            Self::Rule => "rule",
        }
    }
}

/// 一处问题。
#[derive(Clone, Debug)]
pub struct Finding {
    pub id: String,
    pub item_id: String,
    pub page_number: i64,
    pub category: String,
    pub severity: String,
    pub target_span: String,
    pub source_span: String,
    pub explanation: String,
    pub suggestion: String,
    pub origin: Origin,
    /// 是哪条质量检查报的；不是的话是 null。
    pub qa: Value,
}

impl Finding {
    /// 轻的只记下来，不改。
    pub fn is_fixable(&self) -> bool {
        matches!(self.severity.as_str(), "critical" | "major")
    }

    pub fn to_json(&self) -> Value {
        let mut out = object! {
            "finding_id" => self.id.as_str(),
            "item_id" => self.item_id.as_str(),
            "page_number" => self.page_number,
            "category" => self.category.as_str(),
            "severity" => self.severity.as_str(),
            "target_span" => self.target_span.as_str(),
            "source_span" => self.source_span.as_str(),
            "explanation" => self.explanation.as_str(),
            "suggestion" => self.suggestion.as_str(),
            "origin" => self.origin.as_str(),
        };
        if let Some(out) = out.as_object_mut().filter(|_| truthy(&self.qa)) {
            out.insert("qa", self.qa.clone());
        }
        out
    }

    /// 给模型看的几项，空的不写。
    pub fn shown(&self, fields: &[&str]) -> Value {
        let all = self.to_json();
        let value = |field: &str| all[if field == "issue_id" { "finding_id" } else { field }].clone();
        fields.iter().map(|field| (*field, value(field))).filter(|(_, value)| truthy(value)).collect::<Object>().into()
    }
}

/// 问题单的编号，一次精修里不重复。
#[derive(Default)]
pub struct Ids(pub u64);

impl Ids {
    pub fn next(&mut self) -> String {
        self.0 += 1;
        format!("rf-{:05}", self.0)
    }
}

#[derive(Default)]
pub struct Stats {
    pub candidates: usize,
    pub reviewed: i64,
    pub batches: i64,
    pub failed_batches: i64,
    pub raw_findings: i64,
    /// 为什么没要 → 几条。
    pub discarded: BTreeMap<&'static str, i64>,
}

fn clip(text: &str, limit: usize) -> String {
    let text = squeeze(text);
    let kept = prefix(&text, limit);
    if kept.len() == text.len() { text } else { format!("{}…", kept.trim_end_matches(retainpdf_py::is_space)) }
}

/// 这一块里出现的锁定术语。
pub fn locked_terms<'a>(glossary: &'a [GlossaryEntry], source: &str) -> Result<Vec<&'a GlossaryEntry>> {
    let mut found = matched_glossary_entries(glossary, source, &[Level::Preserve, Level::Canonical, Level::Preferred])?;
    found.truncate(MAX_TERMS);
    Ok(found)
}

pub fn terms_json(terms: &[&GlossaryEntry]) -> Vec<Value> {
    terms.iter().map(|term| object! { "source" => term.source.as_str(), "target" => term.target.as_str() }).collect()
}

/// `around` 是前后各一块。
pub fn item_payload(item: &Item, around: (Option<&Item>, Option<&Item>), terms: Vec<Value>, flags: &[Value]) -> Value {
    let context = |item: Option<&Item>| item.map(|item| clip(&item.protected_translated, CONTEXT_CHARS)).unwrap_or_default();
    let mut payload: Object = [
        ("item_id", Value::from(item.id.as_str())),
        ("page", item.page_number.into()),
        ("source", item.protected_source.as_str().into()),
        ("translation", item.protected_translated.as_str().into()),
        ("context_before", context(around.0).into()),
        ("context_after", context(around.1).into()),
    ]
    .into_iter()
    .collect();
    if !terms.is_empty() {
        payload.insert("locked_terms", terms);
    }
    if !flags.is_empty() {
        payload.insert("qa_flags", flags.to_vec());
    }
    payload.into()
}

/// 按块数、字数切批。
pub fn batches(payloads: Vec<Value>) -> Vec<Vec<Value>> {
    let mut batches: Vec<Vec<Value>> = Vec::new();
    let mut chars = 0;
    for payload in payloads {
        let own = to_string(&payload, &Style::utf8(None)).chars().count();
        match batches.last_mut() {
            Some(batch) if batch.len() < BATCH_SIZE && chars + own <= BATCH_CHARS => {
                batch.push(payload);
                chars += own;
            }
            _ => {
                batches.push(vec![payload]);
                chars = own;
            }
        }
    }
    batches
}

pub fn messages(batch: &[Value], style_notes: &str) -> [Value; 2] {
    let user = object! { "style_notes" => clip(style_notes, STYLE_CHARS), "items" => batch.to_vec() };
    ask::messages(REFINE_REVIEW_SYSTEM, &user)
}

/// 先按严格的 JSON 读，不行再用翻译的宽松读法：宽松的会把中文引号 “” 换成英文双引号，说明里带引号的好好的回答反而读坏。
pub(crate) fn read_answer(answer: &str) -> Result<Value> {
    let mut text = strip(answer).to_owned();
    if text.starts_with("```") {
        let mut lines: Vec<_> = lines(&text).skip(1).collect();
        if lines.last().is_some_and(|line| strip(line).starts_with("```")) {
            lines.pop();
        }
        text = strip(&lines.join("\n")).to_owned();
    }
    let braces = text.find('{').zip(text.rfind('}')).filter(|(start, end)| 0 < *start && start < end);
    let inner = braces.map(|(start, end)| &text[start..=end]);
    for candidate in [Some(&*text), inner].into_iter().flatten() {
        if let Ok(value) = parse(candidate) {
            return Ok(value);
        }
    }
    Ok(parse(&extract_json_text(&text)?).map_err(retainpdf_py::Error::from)?)
}

/// 回答里的一列；整个回答就是一列的也认。
pub(crate) fn read_rows(answer: &str, key: &str, missing: &str) -> Result<Vec<Value>> {
    let answer = read_answer(answer)?;
    let rows = if answer.as_object().is_some() { &answer[key] } else { &answer };
    rows.as_array().map(<[Value]>::to_vec).ok_or_else(|| Error::value(missing))
}

/// 审校指出的问题。空对象是没有问题。
pub fn read_findings(answer: &str) -> Result<Vec<Value>> {
    let answer = read_answer(answer)?;
    let findings = if answer.as_array().is_some() { &answer } else { &answer["findings"] };
    match findings.as_array() {
        Some(findings) => Ok(findings.to_vec()),
        None if answer.as_object().is_some_and(Object::is_empty) => Ok(Vec::new()),
        None => Err(Error::value("review response has no findings list")),
    }
}

/// 能用的问题。`seen` 跨批去重。
pub fn accept(
    raw: &[Value], items: &HashMap<&str, &Item>, stats: &mut Stats, ids: &mut Ids, seen: &mut HashSet<(String, String, String)>,
) -> Vec<Finding> {
    let mut accepted = Vec::new();
    for raw in raw {
        stats.raw_findings += 1;
        let text = |key: &str| str_or_empty(&raw[key]).into_owned();
        let label = |key: &str| strip(&text(key)).to_lowercase();
        let (id, category, severity, target_span) = (text("item_id"), label("category"), label("severity"), text("target_span"));
        let id = strip(&id);
        let refused = match items.get(id) {
            _ if raw.as_object().is_none() => "invalid_finding",
            None => "unknown_item",
            _ if !CATEGORIES.contains(&&*category) || !SEVERITIES.contains(&&*severity) => "invalid_finding",
            Some(item) if target_span.is_empty() || !item.protected_translated.contains(&target_span) => "target_span_not_found",
            _ if !seen.insert((id.to_owned(), category.clone(), target_span.clone())) => "duplicate",
            Some(item) => {
                accepted.push(Finding {
                    id: ids.next(),
                    item_id: id.into(),
                    page_number: item.page_number,
                    category,
                    severity,
                    target_span,
                    source_span: text("source_span"),
                    explanation: clip(&text("explanation"), 400),
                    suggestion: clip(&text("suggestion"), 400),
                    origin: Origin::Review,
                    qa: Value::Null,
                });
                continue;
            }
        };
        *stats.discarded.entry(refused).or_default() += 1;
    }
    accepted
}

// ── 质量检查报的问题 ────────────────────────────────────────────────────────

/// 一条违规涉及的块。
pub fn violation_items(violation: &Value) -> Vec<String> {
    let location = &violation["location"];
    let ids = location["item_ids"].as_array().filter(|ids| !ids.is_empty());
    let ids = ids.map_or_else(|| vec![location["item_id"].clone()], <[Value]>::to_vec);
    ids.iter().filter(|id| truthy(id)).map(|id| str(id).into_owned()).collect()
}

/// 块号 → 给审校看的违规。
pub fn flags_by_item(report: &Value) -> HashMap<String, Vec<Value>> {
    let mut flags: HashMap<String, Vec<Value>> = HashMap::new();
    for violation in report["violations"].as_array().unwrap_or_default() {
        for id in violation_items(violation) {
            let fields = ["check", "type", "severity", "message"].map(|key| (key, violation[key].clone()));
            flags.entry(id).or_default().push(fields.into_iter().collect::<Object>().into());
        }
    }
    flags
}

/// 严重的、改一个片段就能修的违规，和审校的意见一起改。占位符、标点、首现括注、排版放不下的不在里面。
pub fn from_qa(report: &Value, items: &HashMap<&str, &Item>, ids: &mut Ids) -> Vec<Finding> {
    let mut findings = Vec::new();
    for violation in report["violations"].as_array().unwrap_or_default() {
        let severity = str_or_empty(&violation["severity"]).into_owned();
        let category = match &*str_or_empty(&violation["check"]) {
            "numbers" => "number_unit",
            "references" => "mistranslation",
            "terms" => "terminology",
            "english_residue" => "untranslated",
            "omission" => "omission",
            _ => continue,
        };
        let location = &violation["location"];
        let item_id = str_or_empty(&location["item_id"]);
        let Some(item) = items.get(&*item_id).filter(|_| matches!(severity.as_str(), "critical" | "major")) else { continue };
        let evidence = violation["evidence"].as_object();
        let kept = ["length_ratio", "expected", "found", "source_excerpt", "translation_excerpt"];
        let kept = kept.into_iter().filter_map(|key| Some((key, evidence?.get(key)?.clone())));
        let members = &location["item_ids"];
        findings.push(Finding {
            id: ids.next(),
            item_id: item_id.clone().into_owned(),
            page_number: item.page_number,
            category: category.into(),
            severity,
            target_span: String::new(),
            source_span: String::new(),
            explanation: clip(&str_or_empty(&violation["message"]), 400),
            suggestion: String::new(),
            origin: Origin::Qa,
            qa: object! {
                "violation_id" => violation["id"].clone(),
                "check" => violation["check"].clone(),
                "type" => violation["type"].clone(),
                "item_ids" => if truthy(members) { members.clone() } else { vec![item_id.into_owned()].into() },
                "evidence" => kept.collect::<Object>(),
            },
        });
    }
    findings
}
