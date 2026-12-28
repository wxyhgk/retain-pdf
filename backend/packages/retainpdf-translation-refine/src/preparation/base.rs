//! 术语库 `term-base.v1.json`：各批抽到的译法投票，每批每个词一票，平票取先出现的；用户术语表里有的一律听用户的。
use super::load_object;
use super::prescan::Batch;
use super::segments::Segment;
use super::treatment;
use retainpdf_json::{object, Value};
use retainpdf_py::unicode::casefold;
use retainpdf_py::{eq, squeeze, truthy, Py, Result};
use retainpdf_regex::{escape, regex, Flags, Regex};
use retainpdf_translation_core::terms::{GlossaryEntry, Level, MatchMode};
use std::collections::{HashMap, HashSet};
use std::path::Path;

pub const SCHEMA: &str = "term_base_v1";
const FROM_USER: &str = "user_glossary";
pub const EXTRACTED: &str = "extracted";

struct Vote {
    source: String,
    target: String,
    kind: String,
}

/// 按出现次数从多到少。
pub fn vote(batches: &[Batch], segments: &[Segment], glossary: &[GlossaryEntry]) -> Result<Vec<Value>> {
    let mut votes: Vec<(String, Vec<Vote>)> = Vec::new();
    let mut place = HashMap::new();
    for batch in batches {
        let mut seen = HashSet::new();
        for term in batch.terms.iter().flatten() {
            let key = casefold(&term.source);
            if key.is_empty() || !seen.insert(key.clone()) {
                continue;
            }
            let at = *place.entry(key.clone()).or_insert(votes.len());
            if at == votes.len() {
                votes.push((key, Vec::new()));
            }
            votes[at].1.push(Vote { source: term.source.clone(), target: squeeze(&term.target), kind: term.kind.clone() });
        }
    }
    let mut terms = Vec::new();
    // 用户术语按头一次用到的先后排，没被抽到的接在后面。
    let mut from_user: Vec<(usize, Value)> = Vec::new();
    for (_, votes) in &votes {
        // 票数多的在前，一样多的先出现的在前。同一个译法不会在一批里投两次，所以先后就是批的先后。
        let mut ranked = tally(votes.iter().map(|vote| &*vote.target).filter(|target| !target.is_empty()));
        ranked.sort_by_key(|(_, count)| std::cmp::Reverse(*count));
        let Some(&(winner, winner_votes)) = ranked.first() else { continue };
        let source = most_common(votes.iter().map(|vote| &*vote.source));
        let row = |&(target, votes): &(&str, usize)| object! { "target" => target, "votes" => votes };
        if let Some(index) = covering(source, glossary)? {
            let at = match from_user.iter().position(|(known, _)| *known == index) {
                Some(at) => at,
                None => {
                    let Some(record) = user_record(&glossary[index], segments)? else { continue };
                    from_user.push((index, record));
                    from_user.len() - 1
                }
            };
            let record = &mut from_user[at].1;
            let own = record["target"].clone();
            if let Some(candidates) = record.get_mut("conflict_candidates").and_then(Value::as_array_mut) {
                for choice in &ranked {
                    if own.as_str() != Some(choice.0) && !candidates.iter().any(|known| known["target"].as_str() == Some(choice.0)) {
                        candidates.push(row(choice));
                    }
                }
            }
            continue;
        }
        let whole_word = format!(r"(?<![A-Za-z0-9_]){}(?![A-Za-z0-9_])", escape(source).replace("\\ ", r"\s+"));
        let pattern = Regex::new(&whole_word, Flags::IGNORECASE)?;
        let (frequency, first) = occurrences(segments, |text| pattern.finditer(text).try_fold(0, |count, found| Ok(found.map(|_| count + 1)?)))?;
        terms.push(object! {
            "source" => source,
            "target" => winner,
            "frequency" => frequency,
            "first_occurrence" => first,
            "conflict_candidates" => ranked[1..].iter().map(row).collect::<Vec<_>>(),
            "origin" => EXTRACTED,
            "votes" => winner_votes,
            "kind" => most_common(votes.iter().map(|vote| &*vote.kind)),
            "level" => "preferred",
        });
    }
    for (index, entry) in glossary.iter().enumerate() {
        if !from_user.iter().any(|(known, _)| *known == index) {
            from_user.extend(user_record(entry, segments)?.map(|record| (index, record)));
        }
    }
    terms.extend(from_user.into_iter().map(|(_, record)| record));
    terms.sort_by_cached_key(|term| {
        (std::cmp::Reverse(term["frequency"].as_i64()), casefold(term["source"].as_str().unwrap_or_default()))
    });
    Ok(terms)
}

/// 各出现几次，按头一次出现的先后。
fn tally<'a>(values: impl Iterator<Item = &'a str>) -> Vec<(&'a str, usize)> {
    let mut counts: Vec<(&str, usize)> = Vec::new();
    for value in values {
        match counts.iter_mut().find(|(known, _)| *known == value) {
            Some((_, count)) => *count += 1,
            None => counts.push((value, 1)),
        }
    }
    counts
}

/// 一样多的取先出现的。
fn most_common<'a>(values: impl Iterator<Item = &'a str>) -> &'a str {
    tally(values).into_iter().rev().max_by_key(|(_, count)| *count).map(|(value, _)| value).unwrap_or_default()
}

/// 全书出现几次，头一次在哪。
fn occurrences(segments: &[Segment], count: impl Fn(&str) -> Result<usize>) -> Result<(usize, Value)> {
    let (mut total, mut first) = (0, Value::Null);
    for segment in segments {
        let hits = count(&segment.text)?;
        if hits > 0 && total == 0 {
            first = object! { "page_index" => segment.page, "page_number" => segment.page + 1, "item_id" => segment.id.as_str() };
        }
        total += hits;
    }
    Ok((total, first))
}

/// 用户术语里能盖住整个词的那一条。
fn covering(source: &str, glossary: &[GlossaryEntry]) -> Result<Option<usize>> {
    let folded = casefold(source);
    let same = |entry: &GlossaryEntry| entry.match_mode != MatchMode::Regex && casefold(&entry.source) == folded;
    if let Some(index) = glossary.iter().position(same) {
        return Ok(Some(index));
    }
    for (index, entry) in glossary.iter().enumerate() {
        if entry.pattern().search(source)?.is_some_and(|found| found.span() == (0..source.len())) {
            return Ok(Some(index));
        }
    }
    Ok(None)
}

/// 全书没出现的不收。
fn user_record(entry: &GlossaryEntry, segments: &[Segment]) -> Result<Option<Value>> {
    let (frequency, first) = occurrences(segments, |text| {
        entry.pattern().finditer(text).try_fold(0, |count, found| {
            let found = found?;
            Ok(count + usize::from(entry.context_matches(text, found.start(), found.end())))
        })
    })?;
    Ok((frequency > 0).then(|| {
        object! {
            "source" => entry.source.as_str(),
            "target" => entry.expected(),
            "frequency" => frequency,
            "first_occurrence" => first,
            "conflict_candidates" => Vec::<Value>::new(),
            "origin" => FROM_USER,
            "votes" => 0,
            "kind" => FROM_USER,
            "level" => entry.level.as_str(),
        }
    }))
}

/// `payload` 是前几项（怎么算出来的），这里接上统计和术语。
pub fn payload(terms: Vec<Value>, mut payload: Value) -> Result<Value> {
    let conflicts: Vec<_> = terms
        .iter()
        .filter(|term| truthy(&term["conflict_candidates"]))
        .map(|term| ["source", "target", "conflict_candidates"].into_iter().map(|key| (key, term[key].clone())).collect())
        .map(|conflict: retainpdf_json::Object| Value::from(conflict))
        .collect();
    let count = |origin: &str| terms.iter().filter(|term| term["origin"].as_str() == Some(origin)).count();
    let summary = object! {
        "term_count" => terms.len(),
        "user_glossary_count" => count(FROM_USER),
        "extracted_count" => count(EXTRACTED),
        "conflict_count" => conflicts.len(),
    };
    payload.set("summary", summary)?;
    payload.set("terms", terms)?;
    payload.set("conflicts", conflicts)?;
    Ok(payload)
}

pub fn load(path: &Path) -> Option<Value> {
    load_object(path).filter(|base| {
        base["schema"].as_str() == Some(SCHEMA) && eq(&base["schema_version"], &1.into()) && base["terms"].as_array().is_some()
    })
}

/// 翻译时要另外注入的：只有抽出来的。用户的那些本来就按自己的级别在用。
pub fn glossary_entries(base: &Value) -> Result<Vec<GlossaryEntry>> {
    let mut entries = Vec::new();
    for term in base["terms"].as_array().unwrap_or_default().iter().filter(|term| term["origin"].as_str() == Some(EXTRACTED)) {
        let source = term.trimmed("source")?;
        let target = term.trimmed("target")?;
        let (level, target) = match treatment(term)? {
            _ if target.is_empty() => continue,
            "free" | "drop" => continue,
            "keep_original" => (Level::Preserve, source.clone()),
            _ => (Level::Preferred, target),
        };
        // 缩写分大小写，别的不分：句首大写的同一个词也要认得。
        let is_acronym = regex!(r"^[A-Z0-9][A-Z0-9\-]+s?$").match_(&source)?.is_some();
        let mode = if is_acronym { MatchMode::Exact } else { MatchMode::CaseInsensitive };
        entries.extend(GlossaryEntry::new(&source, &target, level, mode));
    }
    Ok(entries)
}
