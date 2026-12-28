//! 图表公式章节的引用、文献引用、占位符。编号要原样在，旁边要有对应的中文叫法。
use super::text::{excerpt, mask_math, plain_dashes};
use super::{Severity, Unit, Violation};
use crate::validation::review_placeholders;
use retainpdf_json::{object, Object, Value};
use retainpdf_py::{prefix, strip, Error, Py, Result};
use retainpdf_regex::{escape, regex, Flags, Match, Regex};
use std::collections::{BTreeMap, HashSet};

pub(super) const CHECK: &str = "references";
pub(super) const CHECK_PLACEHOLDERS: &str = "placeholders";
/// 少数派的叫法占到这么多才报不统一。
pub(super) const MINORITY_SHARE: f64 = 0.1;

/// 引用的类别和中文叫法。先列的先认：「公式」要先于「式」。
const KINDS: [(&str, &[&str]); 9] = [
    ("figure", &["图"]),
    ("table", &["表"]),
    ("equation", &["公式", "方程", "等式", "式"]),
    ("section", &["§", "节"]),
    ("chapter", &["章"]),
    ("problem", &["习题", "问题", "练习", "题"]),
    ("example", &["例题", "示例", "例"]),
    ("appendix", &["附录"]),
    ("scheme", &["流程图", "方案", "路线", "图式"]),
];

/// `Eqs. (5) to (7)`：类别的那一组不空，编号都在 `numbers` 里。
pub(super) fn ref_pattern() -> &'static Regex {
    regex!(
        r"(?<![A-Za-z])(?P<label>(?P<figure>fig(?:ure)?s?\.?)|(?P<table>tables?|tab\.)|(?P<equation>equations?|eqns?\.?|eqs?\.?)|(?P<section>sections?|sec(?:t)?s?\.|§§?)|(?P<chapter>chapters?|chap\.|ch\.)|(?P<problem>problems?|probs?\.|exercises?)|(?P<example>examples?)|(?P<appendix>appendix|appendices)|(?P<scheme>schemes?))\s*(?P<numbers>\(?(?:[A-Z]|\d+)(?:[.\-\u2010-\u2014\u2212]\d+)*[a-z]?\)?(?:\s*(?:,|and|&|or|to|through)\s*\(?(?:[A-Z]|\d+)(?:[.\-\u2010-\u2014\u2212]\d+)*[a-z]?\)?)*)",
        Flags::IGNORECASE
    )
}

fn citation() -> &'static Regex {
    regex!(r"\[(\d+(?:\s*[,\-\u2010-\u2014\u2212]\s*\d+)*)\]")
}

/// [`ref_pattern`] 找到的是哪一类。
pub(super) fn kind_of(found: &Match) -> Option<&'static str> {
    KINDS.iter().map(|(kind, _)| *kind).find(|kind| found.name(kind).is_some_and(|label| !label.is_empty()))
}

fn labels_of(kind: &str) -> &'static [&'static str] {
    KINDS.iter().find(|(name, _)| *name == kind).map_or(&[], |(_, labels)| labels)
}

/// 原文里引用的一个编号。`Eqs. (5) to (7)` 是两个，位置一样。
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct SourceRef {
    /// `figure`、`equation`……
    pub kind: &'static str,
    pub number: String,
    /// 整处引用的原文。
    pub raw: String,
    /// 在遮掉公式以后的原文里从哪开始。
    start: usize,
}

pub fn source_refs(source: &str) -> Result<Vec<SourceRef>> {
    let mut refs = Vec::new();
    let masked = mask_math(source)?;
    for found in ref_pattern().finditer(&masked) {
        let found = found?;
        let Some(kind) = kind_of(&found) else { continue };
        let mut first = String::new();
        let separator = regex!(r"\s*(?:,|and|&|or|to|through)\s*", Flags::IGNORECASE);
        for part in separator.split(found.name("numbers").unwrap_or_default(), 0)?.into_iter().flatten() {
            let number = plain_dashes(part);
            let number = strip(strip(&number).trim_matches(['(', ')']));
            let number: String = number.chars().filter(|char| !retainpdf_py::is_space(*char)).collect();
            let is_number = regex!(r"(?:[A-Z]|\d+)(?:-\d+|\.\d+)*[A-Za-z]?").fullmatch(&number)?.is_some();
            if !is_number || (kind != "appendix" && !number.chars().any(|char| retainpdf_py::digit(char).is_some())) {
                continue;
            }
            if first.is_empty() {
                first.clone_from(&number);
            } else if !has_same_head(&first, &number)? {
                // 「Table 5A, 49, 50」里的 49、50 是化合物编号。
                break;
            }
            refs.push(SourceRef { kind, number, raw: found.as_str().into(), start: found.start() });
        }
    }
    Ok(refs)
}

/// 头一个编号带后缀时，后面的要是同一个主编号。
fn has_same_head(first: &str, other: &str) -> Result<bool> {
    let Some(head) = regex!(r"\d+|[A-Z]").match_(first)? else { return Ok(false) };
    let head = head.as_str();
    let is_plain = head == first && !first.starts_with(|char: char| char.is_ascii_uppercase());
    Ok(is_plain || (other.starts_with(head) && other.len() > head.len()))
}

/// 引用整处抹掉，数字检查就不会把编号再算一遍。公式里的留着，那边两头都算公式里的数。
pub(super) fn remove_refs(text: &str) -> Result<String> {
    remove_citations(&ref_pattern().sub(" ", text)?)
}

pub(super) fn remove_citations(text: &str) -> Result<String> {
    Ok(citation().sub(" ", text)?)
}

/// `[3, 5–7]` 里的 3、5、7。
pub(super) fn citation_numbers(text: &str) -> Result<HashSet<String>> {
    let mut numbers = HashSet::new();
    for found in citation().finditer(text) {
        for number in regex!(r"\d+").finditer(found?.group(1).unwrap_or_default()) {
            numbers.insert(number?.as_str().to_owned());
        }
    }
    Ok(numbers)
}

// ── 核对 ────────────────────────────────────────────────────────────────────

/// 一个编号在译文里怎么样了。
#[derive(Clone, Copy, PartialEq)]
enum Outcome {
    /// 用的哪个叫法。
    Ok(&'static str),
    Missing,
    WrongKind,
    Untranslated,
    NoLabel,
}

fn find(translation: &str, wanted: &SourceRef) -> Result<Outcome> {
    let places = |number: &str| -> Result<Vec<(usize, usize)>> {
        let pattern = Regex::new(&format!(r"(?<![\d.]){}(?!\d|\.\d)", escape(number)), Flags::NONE)?;
        pattern.finditer(translation).map(|found| found.map(|found| (found.start(), found.end())).map_err(Error::from)).collect()
    };
    let mut found = places(&wanted.number)?;
    if found.is_empty() && wanted.number.contains('-') {
        let parts = wanted.number.split('-').filter(|part| !part.is_empty()).map(places).collect::<Result<Vec<_>>>()?;
        if parts.iter().all(|places| !places.is_empty()) {
            found = parts.into_iter().next().unwrap_or_default();
        }
    }
    let mut outcome = if found.is_empty() { Outcome::Missing } else { Outcome::NoLabel };
    let any_label = regex!(
        r"(?<![A-Za-z])(?:fig(?:ure)?s?\.?|tables?|tab\.|equations?|eqns?\.?|eqs?\.?|sections?|sec(?:t)?s?\.|§§?|chapters?|chap\.|ch\.|problems?|probs?\.|exercises?|examples?|appendix|appendices|schemes?)(?![A-Za-z])",
        Flags::IGNORECASE
    );
    for (start, end) in found {
        let before = last_chars(&translation[..start], 12);
        let label = label_before(before, wanted.kind).or_else(|| label_after(prefix(&translation[end..], 4), wanted.kind));
        if let Some(label) = label {
            return Ok(Outcome::Ok(label));
        }
        if any_label.search(before)?.is_some() {
            outcome = Outcome::Untranslated;
        } else if outcome == Outcome::NoLabel {
            let near = last_chars(before, 6);
            if KINDS.iter().any(|(kind, _)| *kind != wanted.kind && label_before(near, kind).is_some()) {
                outcome = Outcome::WrongKind;
            }
        }
    }
    Ok(outcome)
}

fn last_chars(text: &str, count: usize) -> &str {
    text.char_indices().rev().take(count).last().map_or("", |(at, _)| &text[at..])
}

/// 离编号最近的叫法，一样近取长的。
fn label_before(text: &str, kind: &str) -> Option<&'static str> {
    let distance = |label: &str| Some(text[text.rfind(label)? + label.len()..].chars().count());
    nearest(kind, distance)
}

fn label_after(text: &str, kind: &str) -> Option<&'static str> {
    nearest(kind, |label| Some(text[..text.find(label)?].chars().count()))
}

fn nearest(kind: &str, distance: impl Fn(&str) -> Option<usize>) -> Option<&'static str> {
    let labels = labels_of(kind).iter().filter_map(|label| Some((distance(label)?, std::cmp::Reverse(label.len()), *label)));
    labels.min_by_key(|(distance, length, _)| (*distance, *length)).map(|(_, _, label)| label)
}

/// 类别 → 每种叫法和用了它的几组，按先后。
type Variants<'a> = BTreeMap<&'static str, Vec<(&'static str, Vec<&'a Unit>)>>;

/// 返回一共核对了几处，和全书每类引用的叫法各用了几次。
pub(super) fn check(units: &[Unit], out: &mut Vec<Violation>) -> Result<(i64, Value)> {
    let mut count = 0;
    let mut variants = Variants::new();
    for unit in units {
        check_refs(unit, &mut count, &mut variants, out)?;
        check_citations(unit, &mut count, out)?;
    }
    for (kind, labels) in &variants {
        out.extend(inconsistent(kind, labels));
    }
    let counts = variants.iter().map(|(kind, labels)| (*kind, counts_of(labels)));
    Ok((count, counts.collect::<Object>().into()))
}

fn check_refs<'a>(unit: &'a Unit, count: &mut i64, variants: &mut Variants<'a>, out: &mut Vec<Violation>) -> Result<()> {
    let translation = plain_dashes(&mask_math(&unit.translated)?);
    let translation = regex!(r"(?<=\d)\s*-\s*(?=\d)").sub("-", &translation)?;
    let refs = source_refs(&unit.source)?;
    let mut outcomes = refs.iter().map(|wanted| find(&translation, wanted)).collect::<Result<Vec<_>>>()?;
    // 「式 (5) 至 (7)」：几个编号共用一个叫法，编号都在、有一个带着就都算对。
    let mut at = 0;
    for group in refs.chunk_by(|a, b| a.start == b.start) {
        let outcomes = &mut outcomes[at..at + group.len()];
        at += group.len();
        let shared = outcomes.iter().copied().find(|outcome| matches!(outcome, Outcome::Ok(_)));
        let is_shared = outcomes.iter().all(|outcome| matches!(outcome, Outcome::Ok(_) | Outcome::NoLabel));
        if let (Some(shared), true, true) = (shared, is_shared, outcomes.len() > 1) {
            outcomes.fill(shared);
        }
    }
    let mut seen = HashSet::new();
    for (found, outcome) in refs.iter().zip(outcomes) {
        if !seen.insert((found.kind, &found.number)) {
            continue;
        }
        *count += 1;
        let (kind, severity, message) = match outcome {
            Outcome::Ok(label) => {
                let labels = variants.entry(found.kind).or_default();
                match labels.iter_mut().find(|(known, _)| *known == label) {
                    Some((_, units)) => units.push(unit),
                    None => labels.push((label, vec![unit])),
                }
                continue;
            }
            Outcome::Missing => ("ref_number_missing", Severity::Major, "交叉引用编号在译文中缺失"),
            Outcome::WrongKind => ("ref_kind_mismatch", Severity::Major, "交叉引用的类别标签与原文不一致"),
            Outcome::Untranslated => ("ref_label_untranslated", Severity::Minor, "交叉引用的英文标签未译"),
            Outcome::NoLabel => ("ref_label_missing", Severity::Minor, "交叉引用编号保留了，但缺少中文类别标签"),
        };
        let raw = strip(&found.raw);
        let evidence = object! {
            "ref_kind" => found.kind,
            "ref_number" => found.number.as_str(),
            "expected_labels" => labels_of(found.kind).to_vec(),
            "source_excerpt" => excerpt(&unit.source, raw),
            "translation_excerpt" => excerpt(&unit.translated, &found.number),
        };
        out.push(Violation::of_unit(unit, CHECK, kind, severity, format!("{message}：{raw}"), evidence));
    }
    Ok(())
}

/// 文献引用常包在上标公式里（`$^{[12]}$`），所以两边都不遮公式。
fn check_citations(unit: &Unit, count: &mut i64, out: &mut Vec<Violation>) -> Result<()> {
    let compact = |text: &str| -> String { plain_dashes(text).chars().filter(|char| !retainpdf_py::is_space(*char)).collect() };
    let translation = compact(&unit.translated).replace('，', ",").replace('［', "[").replace('］', "]");
    for found in citation().finditer(&unit.source) {
        let found = found?;
        let content = found.group(1).unwrap_or_default();
        *count += 1;
        if translation.contains(&format!("[{}]", compact(content))) {
            continue;
        }
        let evidence = object! {
            "citation" => format!("[{content}]"),
            "source_excerpt" => excerpt(&unit.source, found.as_str()),
            "translation_excerpt" => excerpt(&unit.translated, ""),
        };
        let message = format!("文献引用 [{content}] 在译文中缺失或被改写");
        out.push(Violation::of_unit(unit, CHECK, "ref_citation_missing", Severity::Major, message, evidence));
    }
    Ok(())
}

fn counts_of(labels: &[(&'static str, Vec<&Unit>)]) -> Value {
    labels.iter().map(|(label, units)| (*label, units.len() as i64)).collect::<Object>().into()
}

/// 同一类引用全书用了几种叫法。
fn inconsistent(kind: &str, labels: &[(&'static str, Vec<&Unit>)]) -> Option<Violation> {
    let mut ranked: Vec<_> = labels.iter().map(|(label, units)| (*label, units.len())).collect();
    ranked.sort_by_key(|(_, count)| std::cmp::Reverse(*count));
    let total: usize = ranked.iter().map(|(_, count)| count).sum();
    let (majority, most) = *ranked.first()?;
    if ranked.len() < 2 || ((total - most) as f64 / total as f64) < MINORITY_SHARE {
        return None;
    }
    let minority = labels.iter().filter(|(label, _)| *label != majority);
    let samples: Vec<&Unit> = minority.flat_map(|(_, units)| units.iter().take(3).copied()).collect();
    let first = samples[0];
    let shown: Vec<_> = ranked.iter().map(|(label, count)| format!("{label}×{count}")).collect();
    let evidence = object! {
        "ref_kind" => kind,
        "variants" => counts_of(labels),
        "majority_label" => majority,
        "translation_excerpt" => excerpt(&first.translated, ""),
    };
    let message = format!("全书「{kind}」类引用的叫法不统一：{}", shown.join("、"));
    Some(Violation {
        item_ids: samples.iter().flat_map(|unit| &unit.item_ids).take(6).cloned().collect(),
        unit_id: String::new(),
        scope: "document",
        ..Violation::of_unit(first, CHECK, "ref_label_inconsistent", Severity::Minor, message, evidence)
    })
}

// ── 占位符 ──────────────────────────────────────────────────────────────────

/// 和逐块审查用同一个函数，只是按整组比。公式原样送模型的没有占位符。
pub(super) fn check_placeholders(units: &[Unit], out: &mut Vec<Violation>) -> Result<()> {
    for unit in units.iter().filter(|unit| !unit.is_direct_math) {
        for issue in review_placeholders(&unit.id, &unit.protected_source, &unit.protected_translated)? {
            let severity = if issue.is_error() { Severity::Critical } else { Severity::Minor };
            let mut evidence = Value::from(issue.details);
            evidence.set("source_excerpt", excerpt(&unit.protected_source, ""))?;
            evidence.set("translation_excerpt", excerpt(&unit.protected_translated, ""))?;
            let message = "占位符 / 公式保护标记与原文不一致";
            out.push(Violation::of_unit(unit, CHECK_PLACEHOLDERS, issue.kind, severity, message, evidence));
        }
    }
    Ok(())
}
