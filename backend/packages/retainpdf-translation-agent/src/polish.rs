//! 编辑：意思审过以后，把译文当一篇中文来读，只改文笔，交回整块改好的译文；程序裁判，不合格就留初译。
use crate::agent::{Agent, Role};
use crate::checks::{check_block, check_terms, style_signals, visible_length, Entry};
use crate::context::context_terms;
use crate::contract::{BlockInput, Issue, PageInput, Results};
use crate::memory::Category;
use crate::review::{is_no_worse, page_payload, replace_translation, reviewable, Report};
use crate::text::{cell, filled};
use crate::translationese::suspects;
use crate::Result;
use retainpdf_json::{object, Object, Value};
use retainpdf_py as py;
use retainpdf_regex::{regex, Lenient, Regex};
use std::collections::HashSet;

const SYSTEM: &str = include_str!("../assets/polish_system.txt");
const TOOL: &str = include_str!("../assets/polish_tool.json");
/// 改完和初译的长度比：防止编辑删内容或加内容。
const MIN_RATIO: f64 = 0.7;
const MAX_RATIO: f64 = 1.4;

/// 这几种体裁文笔要紧：审校分两轮，初译接上人文社科的译法，可以按节翻。
pub fn is_literary(genre: &str) -> bool {
    matches!(genre, "humanities" | "popular_book")
}

/// 改稿常顺手加的词：改出来比原来多、原文里又没有对应的英文，不收。
fn added_words() -> [(&'static str, &'static Regex); 7] {
    let maybe = regex!(r"probabl|perhaps|maybe|likely|might|may\b|seem|presumabl|possibl|guess|suspect|could");
    [
        ("说实话", regex!(r"honest|frank|truth")),
        ("其实", regex!(r"actual|in fact|indeed|really|in reality")),
        ("显然", regex!(r"obvious|clear|evident|apparent")),
        ("当然", regex!(r"of course|natural|certain")),
        ("大概", maybe),
        ("也许", maybe),
        ("或许", maybe),
    ]
}

pub fn has_added_words(source: &str, current: &str, revised: &str) -> bool {
    let source = source.to_lowercase();
    let is_added = |word| revised.matches(word).count() > current.matches(word).count();
    added_words().into_iter().any(|(word, english)| is_added(word) && !english.hits(&source))
}

/// 编辑一页，就地改 `results`。
pub fn polish_page(agent: &mut Agent, page: &PageInput, results: &mut Results) -> Result<Report> {
    let blocks = reviewable(page, results);
    let mut report = Report { mode: Some("polish"), reviewed: blocks.len(), ..Report::default() };
    if blocks.is_empty() {
        return Ok(report);
    }
    let mut terms = context_terms(&page.context);
    terms.retain(|term| term.status.is_binding());
    let glossary = terms.iter().filter(|term| term.category != Category::Abbr).map(|term| {
        object! { "source" => &*term.source, "target" => &*term.target, "category" => term.category.name() }
    });
    let mut payload = page_payload(page, glossary.collect());
    // 中文在前：编辑先只读中文找别扭的句子，再对照原文
    let records = blocks.iter().map(|block| {
        let translation = results.get(&block.id).and_then(|result| result.text()).unwrap_or("");
        let mut record = Object::new();
        record.insert("id", &*block.id);
        record.insert("class", &*block.class);
        record.insert("translation", translation);
        let suspects = suspects(translation);
        if !suspects.is_empty() {
            record.insert("suspects", suspects);
        }
        record.insert("source", &*block.text);
        record
    });
    payload.insert("blocks", records.collect::<Value>());
    let ids = blocks.iter().map(|block| &*block.id).collect();
    let data = match agent.call_tool(payload, SYSTEM, TOOL, Role::Reviewer, format!("polish {}", page.label), ids) {
        Err(error) if error.is_value_error() => {
            report.error = Some("no submit_rewrite tool call");
            return Ok(report);
        }
        data => data?,
    };
    let mut edited = HashSet::new();
    let edits = py::items_or_empty(data.get("blocks").unwrap_or(&Value::Null))?;
    for edit in edits.iter().filter_map(Value::as_object) {
        report.tickets += 1;
        report.record(edit, judge(&edit.clone().into(), &blocks, results, &terms, &mut edited));
    }
    Ok(report)
}

fn judge(edit: &Value, blocks: &[&BlockInput], results: &mut Results, terms: &[Entry], edited: &mut HashSet<String>) -> &'static str {
    let id = cell(edit, "block_id");
    let Some(block) = blocks.iter().find(|block| block.id == id) else { return "unknown_block" };
    if edited.contains(&*id) {
        return "duplicate_block";
    }
    let (category, label) = match edit["category"].as_str() {
        Some("meaning") => ("rewrite_meaning", "意思"),
        _ => ("rewrite_fluency", "文笔"),
    };
    let revised = py::strip(&filled(edit, "translation")).to_owned();
    let Some(result) = results.get_mut(&id) else { return "unknown_block" };
    let current = result.translation.clone().unwrap_or_default();
    if revised.is_empty() || revised == py::strip(&current) {
        return "no_change";
    }
    if revised.contains("[[BREAK]]") {
        return "referee_rejected";
    }
    let ratio = visible_length(&revised) as f64 / visible_length(&current).max(1) as f64;
    if !(MIN_RATIO..=MAX_RATIO).contains(&ratio) {
        return "length_changed";
    }
    if has_added_words(&block.text, &current, &revised) {
        return "added_words";
    }
    let after = check_block(&block.text, Some(&revised));
    if !is_no_worse(block, &current, &revised, &after) {
        return "referee_rejected";
    }
    let check_terms = |text: &str| check_terms(&block.text, Some(text), terms, &HashSet::new());
    let (terms_before, terms_after) = (check_terms(&current), check_terms(&revised));
    if terms_after.len() > terms_before.len() {
        return "terms_broken";
    }
    edited.insert(id.into_owned());
    let note = Issue::info(category, format!("编辑（{label}）：{}", py::prefix(&cell(edit, "changes"), 160)));
    let outdated = terms_before.into_iter().map(|issue| issue.code.into_owned()).collect();
    let signals = style_signals(&block.text, Some(&revised));
    replace_translation(result, revised, after.into_iter().chain(terms_after).chain(signals), note, &outdated);
    result.meta.insert("rewritten", true);
    "applied"
}
