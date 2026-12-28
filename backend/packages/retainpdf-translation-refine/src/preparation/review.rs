//! 术语专员：给抽出来的每条术语定类别，类别决定怎么用。
//!
//! | 类别 | 怎么用 |
//! |---|---|
//! | `technical` | `lock`：锁定译法；`annotate` 的首次出现时括注原文 |
//! | `publication` | `keep_original`：保留原文 |
//! | `person`、`organization` | `free`：译者按上下文处理 |
//! | `common` | `drop`：不进术语表 |
//!
//! 用户术语不审。没审到的保持预扫时的样子（锁定、要括注），个数记在 `review.unreviewed_count`。
use super::base::EXTRACTED;
use super::candidate::is_usable_target;
use super::{prescan, Book, SCHEMAS, TARGET_LANGUAGE};
use crate::ask::{ask, in_parallel, messages, request_digest};
use retainpdf_json::{object, parse, Object, Value};
use retainpdf_model_client::structured::extract_json_text;
use retainpdf_model_client::{Call, Error, Result};
use retainpdf_py::unicode::casefold;
use retainpdf_py::{prefix, str, truthy, words, Py};
use retainpdf_stage_base::log;
use retainpdf_translation_core::prompts::TERM_REVIEW_SYSTEM;
use std::collections::HashMap;

pub const PROMPT_VERSION: &str = "term-review-v2";
const BATCH_SIZE: usize = 40;
const MAX_WORKERS: usize = 8;
const CONTEXT_CHARS: usize = 120;

/// 没审过的（旧术语库、审定失败）按锁定。
pub(crate) fn treatment(term: &Value) -> retainpdf_py::Result<&'static str> {
    Ok(match &*term.text("treatment")? {
        "keep_original" => "keep_original",
        "free" => "free",
        "drop" => "drop",
        _ => "lock",
    })
}

/// 翻译、修订、质检要用的：锁定译法的，锁定为保留原文的。
pub(crate) fn is_injected(term: &Value) -> retainpdf_py::Result<bool> {
    Ok(matches!(treatment(term)?, "lock" | "keep_original"))
}

/// 词（不分大小写）→ 定的类别、译法、要不要括注。
type Decisions = HashMap<String, (&'static str, String, bool)>;

/// 改 `base` 里的术语，结果记在 `base.review`。
pub fn run(book: &Book, base: &mut Value) -> Result<()> {
    let terms = base["terms"].as_array().unwrap_or_default();
    let extracted: Vec<usize> = (0..terms.len()).filter(|at| terms[*at]["origin"].as_str() == Some(EXTRACTED)).collect();
    let batches: Vec<_> = extracted.chunks(BATCH_SIZE).collect();
    let answers = in_parallel(&batches, book.workers(MAX_WORKERS, batches.len()), |at, batch| {
        let batch = batch.iter().map(|index| &terms[*index]);
        request(book, batch, at + 1, batches.len())
            .map_err(|error| log!("term-review: batch {} failed: {}: {error}", at + 1, error.kind()))
            .ok()
    }, |_, _| Ok::<_, Error>(()))?;
    let failed: Vec<_> = answers.iter().enumerate().filter(|(_, answer)| answer.is_none()).map(|(at, _)| Value::from(at + 1)).collect();
    let batch_count = batches.len();
    let mut terms = terms.to_vec();
    for (at, index) in extracted.iter().enumerate() {
        let term = &mut terms[*index];
        let source = casefold(&str(&term["source"]));
        match answers[at / BATCH_SIZE].as_ref().and_then(|answer| answer.get(&source)) {
            Some(decision) => apply(term, decision)?,
            None => term.set("review_status", "unreviewed")?,
        }
    }
    let changes = harmonize(&mut terms)?;

    let is_reviewed = |term: &&Value| term["review_status"].as_str() == Some("reviewed");
    let mut by_category = Object::new();
    let mut by_treatment = Object::new();
    let add = |counts: &mut Object, key: &str| {
        let count = counts.get(key).and_then(Value::as_i64).unwrap_or(0);
        counts.insert(key, count + 1);
    };
    for category in ["common", "organization", "person", "publication", "technical"] {
        terms.iter().filter(|term| term["category"].as_str() == Some(category)).for_each(|_| add(&mut by_category, category));
    }
    for kind in ["drop", "free", "keep_original", "lock"] {
        for term in &terms {
            if treatment(term)? == kind {
                add(&mut by_treatment, kind);
            }
        }
    }
    let count = |key: &str| by_treatment.get(key).and_then(Value::as_i64).unwrap_or(0);
    let locked = count("lock") + count("keep_original");
    let review = object! {
        "status" => if failed.is_empty() { "completed" } else if failed.len() == batch_count { "failed" } else { "partial" },
        "model" => book.model(),
        "prompt_version" => PROMPT_VERSION,
        "batch_count" => batch_count,
        "failed_batches" => failed,
        "candidate_count" => extracted.len(),
        "unreviewed_count" => extracted.len() - terms.iter().filter(is_reviewed).count(),
        "by_category" => by_category,
        "by_treatment" => by_treatment,
        "annotate_count" => terms.iter().filter(is_reviewed).filter(|term| truthy(&term["annotate"])).count(),
        "harmonized" => changes,
    };
    base.set("terms", terms)?;
    base.set("review", review)?;
    if let Some(summary) = base.get_mut("summary") {
        summary.set("locked_count", locked)?;
    }
    Ok(())
}

fn request<'t>(book: &Book, batch: impl Iterator<Item = &'t Value>, number: usize, total: usize) -> Result<Decisions> {
    let terms = batch.map(|term| {
        object! {
            "source" => term["source"].clone(),
            "target" => term["target"].clone(),
            "kind" => term["kind"].clone(),
            "frequency" => term["frequency"].clone(),
            "context" => context(book, term),
        }
    });
    let user = object! {
        "domain" => book.domain.as_str(),
        "target_language" => TARGET_LANGUAGE,
        "terms" => terms.collect::<Vec<_>>(),
    };
    let messages = messages(TERM_REVIEW_SYSTEM, &user);
    let call = Call {
        messages: &messages,
        temperature: 0.0,
        format: Some(&SCHEMAS["term_review"]),
        timeout_s: 120,
        label: &format!("term-review batch {number}/{total}"),
        max_attempts: Some(2),
        ..Default::default()
    };
    let digest = request_digest(prescan::PROMPT_VERSION, book.model(), &messages);
    decisions(&ask(book.plan, "term_review", vec![digest], call)?)
}

/// 词头一次出现的地方，前后各留一段。
fn context(book: &Book, term: &Value) -> String {
    let id = term["first_occurrence"]["item_id"].as_str().unwrap_or_default();
    let Some(segment) = book.segments.iter().rfind(|segment| segment.id == id) else { return String::new() };
    let source = str(&term["source"]);
    let folded = casefold(&segment.text);
    let Some(at) = folded.find(&casefold(&source)) else { return prefix(&segment.text, CONTEXT_CHARS * 2).into() };
    // 位置是折叠过大小写的文字里的字数，直接用在原文上。
    let at = folded[..at].chars().count();
    let total = segment.text.chars().count();
    let (start, end) = (at.saturating_sub(CONTEXT_CHARS), (at + source.chars().count() + CONTEXT_CHARS).min(total));
    let shown: String = segment.text.chars().take(end).skip(start).collect();
    format!("{}{shown}{}", if start > 0 { "…" } else { "" }, if end < total { "…" } else { "" })
}

/// 不认识的类别不要。
fn decisions(answer: &str) -> Result<Decisions> {
    let payload = parse(&extract_json_text(answer)?).map_err(retainpdf_py::Error::from)?;
    let mut decisions = Decisions::new();
    if payload.as_object().is_none() {
        return Ok(decisions);
    }
    for row in payload.children("terms")?.iter().filter(|row| row.as_object().is_some()) {
        let source = row.trimmed("source")?;
        let category = match row.label("category")?.as_str() {
            "technical" => "technical",
            "person" => "person",
            "organization" => "organization",
            "publication" => "publication",
            "common" => "common",
            _ => continue,
        };
        if !source.is_empty() {
            let is_annotated = category == "technical" && truthy(&row["annotate"]);
            decisions.insert(casefold(&source), (category, row.trimmed("target")?, is_annotated));
        }
    }
    Ok(decisions)
}

fn apply(term: &mut Value, (category, proposed, is_annotated): &(&'static str, String, bool)) -> Result<()> {
    let treatment = match *category {
        "technical" => "lock",
        "publication" => "keep_original",
        "common" => "drop",
        _ => "free",
    };
    term.set("category", *category)?;
    term.set("treatment", treatment)?;
    term.set("annotate", *is_annotated)?;
    term.set("review_status", "reviewed")?;
    let (source, target) = (term["source"].clone(), term["target"].clone());
    if *category == "publication" {
        term.set("prescan_target", target)?;
        term.set("target", source)?;
        term.set("level", "preserve")?;
    } else if *category == "technical" && target.as_str() != Some(proposed) && is_usable_target(&str(&source), proposed) {
        term.set("prescan_target", target)?;
        term.set("target", proposed.as_str())?;
    }
    Ok(())
}

// ── 锁定的术语之间不能互相打架 ──────────────────────────────────────────────

/// 只差单复数、连字符的统一成一个译法；长词条里含着短词条时，译法也用短词条锁定的那个。返回改了什么。
pub fn harmonize(terms: &mut [Value]) -> Result<Vec<Value>> {
    let mut locked = Vec::new();
    for (at, term) in terms.iter().enumerate() {
        if term["origin"].as_str() == Some(EXTRACTED) && treatment(term)? == "lock" {
            locked.push((at, term_words(&str(&term["source"]))));
        }
    }
    let mut changes = Vec::new();
    let mut change = |term: &mut Value, target: &str, reason: String| -> Result<()> {
        let old = term["target"].clone();
        changes.push(object! { "source" => term["source"].clone(), "from" => old.clone(), "to" => target, "reason" => reason });
        if term.find("harmonized_from")?.is_none() {
            term.set("harmonized_from", old)?;
        }
        Ok(term.set("target", target)?)
    };

    let mut groups: Vec<Vec<usize>> = Vec::new();
    let mut place = HashMap::new();
    for (at, words) in &locked {
        let group = *place.entry(words).or_insert_with(|| {
            groups.push(Vec::new());
            groups.len() - 1
        });
        groups[group].push(*at);
    }
    for variants in groups.iter().filter(|variants| variants.len() > 1) {
        let mut votes: Vec<(String, i64)> = Vec::new();
        for at in variants {
            let term = &terms[*at];
            let losers = term["conflict_candidates"].as_array().unwrap_or_default();
            for choice in std::iter::once(term).chain(losers) {
                let (target, count) = (str(&choice["target"]), choice["votes"].as_i64().unwrap_or(0).max(1));
                match votes.iter_mut().find(|(known, _)| *known == target) {
                    Some((_, votes)) => *votes += count,
                    None => votes.push((target.into_owned(), count)),
                }
            }
        }
        votes.sort_by(|a, b| b.1.cmp(&a.1).then_with(|| a.0.cmp(&b.0)));
        let winner = &votes[0].0;
        for at in variants {
            if terms[*at]["target"].as_str() != Some(winner) {
                change(&mut terms[*at], winner, "variant".into())?;
            }
        }
    }

    locked.sort_by_key(|(_, words)| words.len());
    for (long, long_words) in &locked {
        for (short, short_words) in &locked {
            // 只有短的那个词是更长词条的一截才算；没有词的（全是连字符）是谁的一截都算。
            let is_part = short_words.len() < long_words.len()
                && (short_words.is_empty() || long_words.windows(short_words.len()).any(|part| part == short_words));
            let (kept, target) = (str(&terms[*short]["target"]).into_owned(), str(&terms[*long]["target"]).into_owned());
            if !is_part || target.contains(&kept) {
                continue;
            }
            if let Some(loser) = losing_targets(&terms[*short]).into_iter().find(|loser| target.contains(loser.as_str())) {
                let reason = format!("compound:{}", str(&terms[*short]["source"]));
                change(&mut terms[*long], &target.replace(&loser, &kept), reason)?;
            }
        }
    }
    Ok(changes)
}

/// 落选的译法：预扫时票少的，审定前的。
fn losing_targets(term: &Value) -> Vec<String> {
    let losers = term["conflict_candidates"].as_array().unwrap_or_default().iter().map(|row| &row["target"]);
    let losers = losers.chain([&term["prescan_target"]]).filter_map(Value::as_str);
    losers.filter(|loser| !loser.is_empty() && term["target"].as_str() != Some(loser)).map(ToOwned::to_owned).collect()
}

/// 拆成词，连字符当空格，最后一个词去掉复数的 s。
fn term_words(source: &str) -> Vec<String> {
    let mut words: Vec<_> = words(&casefold(source).replace(['-', '‐', '–'], " ")).map(ToOwned::to_owned).collect();
    if let Some(last) = words.last_mut() {
        if last.chars().count() > 3 && last.ends_with('s') && !last.ends_with("ss") {
            last.pop();
        }
    }
    words
}
