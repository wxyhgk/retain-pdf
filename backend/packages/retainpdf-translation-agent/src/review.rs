//! 审校：对照原文找程序查不出的错，只开问题单；程序按单子改那一小段，改法不合适的不收。
use crate::agent::{Agent, Role};
use crate::checks::{check_block, meaning_flags, problem_codes, short_outliers, style_signals};
use crate::context::context_terms;
use crate::contract::{BlockInput, BlockResult, Draft, Issue, PageInput, Results, Status};
use crate::memory::Category;
use crate::polish::has_added_words;
use crate::text::cell;
use crate::{checks, Result};
use retainpdf_json::{object, Object, Value};
use retainpdf_py as py;
use retainpdf_regex::{regex, Lenient};
use std::collections::{HashMap, HashSet};

/// 理工类：接一段常见的一词多义。
const SCIENCE_SYSTEM: &str = concat!(include_str!("../assets/review_system.txt"), include_str!("../assets/review_science.txt"));
/// 只管意思，文笔留给下一轮的编辑。
const ACCURACY_SYSTEM: &str = concat!(include_str!("../assets/review_system.txt"), include_str!("../assets/review_accuracy.txt"));
const TOOL: &str = include_str!("../assets/review_tool.json");

const CLASSES: [&str; 9] = [
    "paragraph", "abstract", "footnote", "list_item", "figure_caption", "table_caption", "float_note", "margin_note", "acknowledgement",
];
const MIN_WORDS: usize = 8;
const MAX_EDITS_PER_BLOCK: usize = 2;
/// 改法首尾和前后文重叠这么多字以上，才当成重写了前后文、去掉。
const MIN_OVERLAP: usize = 4;
/// 替换后多出这么长的重复就不改。
const REPEAT_WINDOW: usize = 12;
/// 改过的块要按新译文重算的那几项。
const BLOCK_CHECK_CODES: [&str; 15] = [
    "missing", "empty", "formula_unbalanced", "code_changed", "citation_lost", "footnote_mark_lost", "number_lost", "untranslated",
    "no_chinese", "english_residue", "stray_english", "too_short", "too_long", "hedge_lost", "person_lost",
];

fn category_label(category: &str) -> Option<&'static str> {
    Some(match category {
        "mistranslation" => "错译",
        "omission" => "漏译或添加",
        "number_term" => "数字或术语",
        "fluency" => "不通顺",
        "tone" => "语气偏离",
        _ => return None,
    })
}

/// 块 id → 可疑之处，随块交给审校当提示。
pub type Flags = HashMap<String, Vec<String>>;

/// 一轮审校、编辑收了哪些单子、拒了哪些、为什么。
#[derive(Default)]
pub struct Report {
    pub mode: Option<&'static str>,
    pub reviewed: usize,
    pub tickets: usize,
    pub applied: Vec<Value>,
    pub rejected: Vec<Value>,
    pub error: Option<&'static str>,
    pub flagged: Option<Vec<String>>,
    /// 分两轮的，每轮各自的。
    pub rounds: Vec<(&'static str, Report)>,
}

impl Report {
    pub fn record(&mut self, ticket: &Object, verdict: &'static str) {
        let mut ticket = ticket.clone();
        ticket.insert("verdict", verdict);
        if verdict == "applied" { &mut self.applied } else { &mut self.rejected }.push(ticket.into());
    }

    /// 审校自己撤回的张数。
    pub fn withdrawn(&self) -> usize {
        self.rejected.iter().filter(|ticket| ticket["verdict"].as_str() == Some("withdrawn")).count()
    }

    pub fn to_json(&self) -> Value {
        let mut out = Object::new();
        if let Some(mode) = self.mode {
            out.insert("mode", mode);
        }
        out.insert("reviewed", self.reviewed);
        out.insert("tickets", self.tickets);
        out.insert("applied", self.applied.clone());
        out.insert("rejected", self.rejected.clone());
        if let Some(error) = self.error {
            out.insert("error", error);
        }
        if let Some(flagged) = &self.flagged {
            out.insert("flagged", flagged.clone());
        }
        for (name, round) in &self.rounds {
            out.insert(*name, round.to_json());
        }
        out.into()
    }
}

/// 要审的：正文类、够长、已经过了校验的块。
pub fn reviewable<'a>(page: &'a PageInput, results: &Results) -> Vec<&'a BlockInput> {
    let is_accepted = |block: &&BlockInput| results.get(&block.id).is_some_and(|result| result.text().is_some() && result.is_accepted());
    page.to_translate()
        .filter(is_accepted)
        .filter(|block| CLASSES.contains(&&*block.class) && py::words(&block.text).count() >= MIN_WORDS)
        .collect()
}

/// 逐页审校的意思闸门：程序逐块对照原文标出可疑处。
pub fn page_flags(page: &PageInput, results: &Results) -> Flags {
    let mut flags = Flags::new();
    let mut pairs = Vec::new();
    for block in reviewable(page, results) {
        let Some(result) = results.get(&block.id) else { continue };
        let translation = result.text().unwrap_or("");
        let mut reasons = meaning_flags(&block.text, translation);
        // 重翻过一次还把要保留英文的人名译成中文的，点名让审校改
        reasons.extend(result.issues.iter().filter(|issue| issue.code == "keep_original_lost").map(|issue| issue.message.clone()));
        if !reasons.is_empty() {
            flags.insert(block.id.clone(), reasons);
        }
        pairs.push((&*block.id, &*block.text, translation));
    }
    for (id, reason) in short_outliers(&pairs) {
        flags.entry(id.to_owned()).or_default().push(reason);
    }
    flags
}

/// 审一页，按收下的单子就地改 `results`。`accuracy_only`：分两轮时的第一轮，只收意思类的单子。
pub fn review_page(agent: &mut Agent, page: &PageInput, results: &mut Results, accuracy_only: bool, flags: &Flags) -> Result<Report> {
    let blocks = reviewable(page, results);
    let mut report = Report { reviewed: blocks.len(), ..Report::default() };
    if blocks.is_empty() {
        return Ok(report);
    }
    let is_bound = |term: &checks::Entry| term.status.is_binding() && term.category != Category::Abbr;
    let glossary = context_terms(&page.context)
        .into_iter()
        .filter(is_bound)
        .map(|term| object! { "source" => term.source, "target" => term.target });
    let mut payload = page_payload(page, glossary.collect());
    let records = blocks.iter().map(|block| {
        let mut record = Object::new();
        record.insert("id", &*block.id);
        record.insert("class", &*block.class);
        record.insert("source", &*block.text);
        record.insert("translation", results.get(&block.id).and_then(BlockResult::text));
        if let Some(flags) = flags.get(&block.id).filter(|flags| !flags.is_empty()) {
            record.insert("flags", flags.clone());
        }
        record
    });
    payload.insert("blocks", records.collect::<Value>());
    let system = if accuracy_only { ACCURACY_SYSTEM } else { SCIENCE_SYSTEM };
    let ids = blocks.iter().map(|block| &*block.id).collect();
    let data = match agent.call_tool(payload, system, TOOL, Role::Reviewer, format!("review {}", page.label), ids) {
        Err(error) if error.is_value_error() => {
            report.error = Some("no submit_review tool call");
            return Ok(report);
        }
        data => data?,
    };
    let mut edits = HashMap::new();
    let tickets = py::items_or_empty(data.get("issues").unwrap_or(&Value::Null))?;
    for ticket in tickets.iter().filter_map(Value::as_object) {
        report.tickets += 1;
        report.record(ticket, judge(&ticket.clone().into(), &blocks, results, &mut edits, accuracy_only));
    }
    Ok(report)
}

/// 审校、编辑请求开头相同的几项。
pub fn page_payload(page: &PageInput, glossary: Value) -> Object {
    let mut payload = Object::new();
    payload.insert("document", page.document.clone());
    payload.insert("page", &*page.label);
    payload.insert("style", page.context.get("style").cloned().unwrap_or_else(|| "".into()));
    payload.insert("glossary", glossary);
    payload
}

/// 一张单子收不收；收就改掉 `results` 里的那一段。
fn judge(ticket: &Value, blocks: &[&BlockInput], results: &mut Results, edits: &mut HashMap<String, usize>, accuracy_only: bool) -> &'static str {
    let old = cell(ticket, "translation_quote");
    let category = ticket["category"].as_str().unwrap_or("");
    // 第一轮只收意思类的单子；中文里夹着没翻的英文（模型常记成 fluency）也收，下一轮编辑不一定补
    let is_accuracy = matches!(category, "mistranslation" | "omission" | "number_term" | "tone");
    if accuracy_only && !is_accuracy && !regex!(r"[A-Za-z]{3,}").hits(&old) {
        return "not_accuracy";
    }
    let id = cell(ticket, "block_id");
    let Some(block) = blocks.iter().find(|block| block.id == id) else { return "unknown_block" };
    if ticket["must_fix"].as_bool() == Some(false) {
        return "withdrawn";
    }
    let Some(label) = category_label(category) else { return "bad_category" };
    if edits.get(&*id).is_some_and(|count| *count >= MAX_EDITS_PER_BLOCK) {
        return "too_many_edits";
    }
    let plain = |text: &str| py::squeeze(text).to_lowercase();
    let source_quote = cell(ticket, "source_quote");
    if py::strip(&source_quote).is_empty() || !plain(&block.text).contains(&plain(&source_quote)) {
        return "source_quote_not_found";
    }
    let Some(result) = results.get_mut(&id) else { return "unknown_block" };
    let current = result.translation.clone().unwrap_or_default();
    let Some((head, tail)) = current.split_once(&*old).filter(|_| !old.is_empty()) else { return "translation_quote_not_found" };
    if current.matches(&*old).count() > 1 {
        return "translation_quote_ambiguous";
    }
    let fix = cell(ticket, "fix");
    let is_same = |fix: &str| py::strip(fix).is_empty() || fix == old;
    if is_same(&fix) {
        return "no_change";
    }
    let fix = trim_overlap(head, tail, &fix);
    if is_same(&fix) {
        return "no_change";
    }
    let revised = format!("{head}{fix}{tail}");
    if adds_repeat(&current, &revised, &fix) {
        return "duplicates_context";
    }
    // 括号里的原文（第一次出现的“中文译名（原文）”）不许删
    let originals = regex!(r"[（(][^（）()]*[A-Za-z][^（）()]*[)）]");
    if originals.count(&fix) < originals.count(&old) {
        return "original_removed";
    }
    if has_added_words(&block.text, &current, &revised) {
        return "added_words";
    }
    let after = check_block(&block.text, Some(&revised));
    if !is_no_worse(block, &current, &revised, &after) || fix.contains("[[BREAK]]") {
        return "referee_rejected";
    }
    *edits.entry(id.into_owned()).or_default() += 1;
    let reason = cell(ticket, "reason");
    let message = format!("审校（{label}）：“{old}” → “{fix}”。{}", py::prefix(&reason, 120));
    let note = Issue::info(format!("review_{category}"), message);
    let signals = style_signals(&block.text, Some(&revised));
    replace_translation(result, revised, after.into_iter().chain(signals), note, &HashSet::new());
    "applied"
}

/// 裁判：错误、警告只许少不许多；语气信号（表示保留的词、人称）也不许新丢。
pub fn is_no_worse(block: &BlockInput, current: &str, revised: &str, after: &[Issue]) -> bool {
    let before = check_block(&block.text, Some(current));
    let (signals_before, signals_after) = (style_signals(&block.text, Some(current)), style_signals(&block.text, Some(revised)));
    problem_codes(after).is_subset(&problem_codes(&before)) && checks::codes(&signals_after).is_subset(&checks::codes(&signals_before))
}

/// 换上改好的译文：按新译文重算的几项（连同 `outdated`）换成 `fresh`，别的问题照留，`note` 记这次改了什么。
pub fn replace_translation(
    result: &mut BlockResult, revised: String, fresh: impl Iterator<Item = Issue>, note: Issue, outdated: &HashSet<String>,
) {
    let before = result.translation.replace(revised);
    result.history.push(Draft { translation: Some(before.unwrap_or_default()), issues: vec![note.clone()] });
    result.issues.retain(|issue| !BLOCK_CHECK_CODES.contains(&&*issue.code) && !outdated.contains(&*issue.code));
    result.issues.extend(fresh);
    result.issues.push(note);
    result.status = Status::of(&result.issues);
    result.meta.insert("reviewed", true);
}

/// 改法的结尾和要换那段后面的文字重叠（或开头和前面的重叠）时去掉重叠部分：审校常把整句写全，替换后半句就重复了。
fn trim_overlap(head: &str, tail: &str, fix: &str) -> String {
    let [head, tail, fix] = [head, tail, fix].map(|text| text.chars().collect::<Vec<_>>());
    let mut fix = &fix[..];
    let sizes = |fix: &[char], side: &[char]| (MIN_OVERLAP..=(fix.len().saturating_sub(1)).min(side.len())).rev();
    if let Some(size) = sizes(fix, &tail).find(|size| fix.ends_with(&tail[..*size])) {
        fix = &fix[..fix.len() - size];
    }
    if let Some(size) = sizes(fix, &head).find(|size| fix.starts_with(&head[head.len() - size..])) {
        fix = &fix[size..];
    }
    // 改法把句号写全了、后文本来就以标点开头：去掉一个
    let is_mark = |char: Option<&char>| char.is_some_and(|char| "。！？；，、：.!?;,:".contains(*char));
    if is_mark(fix.last()) && is_mark(tail.first()) {
        fix = &fix[..fix.len() - 1];
    }
    if is_mark(fix.first()) && is_mark(head.last()) {
        fix = &fix[1..];
    }
    fix.iter().collect()
}

/// 替换后改法里有一段在译文里出现的次数比原来多、而且不止一次：多半是改法重写了前后文、又没对齐。
fn adds_repeat(current: &str, revised: &str, fix: &str) -> bool {
    let chars: Vec<char> = fix.chars().collect();
    chars.windows(REPEAT_WINDOW).map(String::from_iter).filter(|window: &String| !py::strip(window).is_empty()).any(|window| {
        let after = revised.matches(&window).count();
        after >= 2 && after > current.matches(&window).count()
    })
}
