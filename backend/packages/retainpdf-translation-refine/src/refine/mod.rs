//! 渲染前的精修：挑错、改、出报告（`artifacts/refine_report.v1.json`）。出什么错都不耽误渲染，只记进报告。
//!
//! 改动由程序把关：长度有上限，写回时的校验要过，质量检查不能多出新问题；不合格就保留原译。原译留在修订历史里。
pub(crate) mod chat;
pub(crate) mod config;
pub(crate) mod desk;
mod edits;
pub(crate) mod fix;
mod progress;
pub(crate) mod report;
pub(crate) mod review;

pub use config::{Config, Mode, Model};

use chat::{is_over_budget, Chat, Tokens};
use desk::{applied, by_id, mark, new_record, Desk};
use report::stop;
use retainpdf_json::{object, Value};
use retainpdf_model_client::{Client, Result};
use retainpdf_py::{str, str_or_empty, Py};
use retainpdf_stage_base::events::Events;
use retainpdf_stage_base::log;
use retainpdf_stage_base::paths::resolve;
use review::{Finding, Stats};
use retainpdf_translation_services::qa::Item;
use std::collections::{HashMap, HashSet};
use std::path::Path;
use std::time::Instant;

/// 只渲染的任务在渲染之前调。返回写出的报告；没开、自动跑而这份译文已经精修过的是 `None`。
pub fn run(client: &Client, events: &Events, job_root: &Path, translations_dir: &Path, config: &Config) -> Option<Value> {
    if config.mode == Mode::Off {
        return None;
    }
    let started = Instant::now();
    let path = report::path(job_root);
    if !config.is_manual && path.is_file() && !is_retranslated(&path, translations_dir) {
        log!("refine: skipped, already refined for this translation -> {}", retainpdf_py::path_text(&path));
        return None;
    }
    let tokens = Tokens::new(config.max_tokens);
    let mut desk = Desk::new(client, events, &tokens, config, job_root, translations_dir);
    let done = match config.mode {
        Mode::Editorial => {
            let started = desk.progress.transition("start", "编辑部开始处理译文", Value::Null);
            started.and_then(|()| crate::editorial::run(&mut desk))
        }
        mode => {
            let started = desk.progress.transition("start", &format!("开始精修译文（{}）", mode.as_str()), Value::Null);
            started.and_then(|()| refine(&mut desk))
        }
    };
    if let Err(error) = done {
        log!("refine: failed {}: {error}", error.kind());
        desk.note_error("refine", None, &format!("{}: {error}", error.kind()));
        _ = desk.report.set("status", "failed").and_then(|()| desk.report.set("stopped_reason", stop::ERROR));
    }
    let elapsed = (started.elapsed().as_secs_f64() * 1000.0).round_ties_even() as i64;
    _ = desk.report.set("elapsed_ms", elapsed).and_then(|()| desk.report.set("generated_at", report::now()));
    let Desk { report, progress, .. } = desk;
    let path = match report::write(job_root, &report) {
        Ok(path) => retainpdf_py::path_text(&path),
        Err(error) => {
            log!("refine: report write failed {}: {error}", error.kind);
            return Some(report);
        }
    };
    let extra = object! {
        "refine_status" => report["status"].clone(),
        "stopped_reason" => report["stopped_reason"].clone(),
        "next_page" => report["review"]["next_page"].clone(),
        "report_path" => path.as_str(),
    };
    _ = progress.done(&report::done_message(&report), extra);
    let fixes = &report["fix_summary"];
    log!(
        "refine: status={} findings={} applied={} rejected={} skipped={} tokens={} -> {path}",
        str(&report["status"]), str(&report["review"]["summary"]["finding_count"]), str(&fixes["applied"]), str(&fixes["rejected"]),
        str(&fixes["skipped"]), str(&report["token_usage"]["total_tokens"]),
    );
    Some(report)
}

/// 上次精修的不是现在这份译文。看不出是哪一份的当没重翻，免得白花钱。
fn is_retranslated(report: &Path, translations_dir: &Path) -> bool {
    let refined = retainpdf_py::read_json(report).unwrap_or_default();
    let (refined, now) = (&refined["translation"]["before"], desk::identity(translations_dir));
    let differs = |key: &str| {
        let (old, new) = (str_or_empty(&refined[key]), str_or_empty(&now[key]));
        !old.is_empty() && !new.is_empty() && old != new
    };
    // 精修自己会让 `generation` 变大，不比它。
    differs("attempt_id") || differs("fingerprint")
}

/// 译文目录不是任务自己的那个就不能写回。
pub(crate) fn is_own_translations(desk: &Desk) -> bool {
    resolve(desk.dir) == resolve(&desk.job_root.join("translated"))
}

fn refine(desk: &mut Desk) -> Result<()> {
    let config = desk.config;
    desk.progress.total = 1;
    desk.progress.step("prepare", "精修：读取译文与 QA", Value::Null)?;
    let before = desk.open()?;
    let is_own = is_own_translations(desk);
    if config.mode.applies_fixes() && !is_own {
        desk.note_error("fix", None, "translations_dir is not <job_root>/translated; fixes skipped");
    }
    let can_write = config.mode.applies_fixes() && is_own;
    // 先做不花钱的，审校看到的就是改过的。
    let by_rule = if can_write { desk.fix_references(&before)? } else { Vec::new() };
    let (mut findings, mut fixes): (Vec<_>, Vec<_>) = by_rule.into_iter().unzip();
    let rechecked = if applied(&fixes).is_empty() { None } else { Some(desk.check("refine_before")?) };
    let current = rechecked.as_ref().unwrap_or(&before);

    let scoped = desk.scoped();
    let is_capped = config.max_items > 0 && scoped.len() > config.max_items;
    let candidates = if is_capped { &scoped[..config.max_items] } else { &scoped };
    let (reviewer, fixer) = config.connections()?;
    desk.report.set("models", object! { "reviewer" => reviewer.to_json(), "fixer" => fixer.to_json() })?;
    let (reviewer, fixer) = (desk.chat(&reviewer), desk.chat(&fixer));
    if reviewer.is_none() {
        desk.note_error("review", None, "reviewer model or credential unavailable; LLM review skipped");
    }
    if config.mode.applies_fixes() && fixer.is_none() {
        desk.note_error("fix", None, "translation model or credential unavailable; fixes skipped");
    }

    let mut stats = Stats { candidates: scoped.len(), ..Default::default() };
    let mut reviewed = HashSet::new();
    let count = candidates.len();
    desk.progress.transition("review", &format!("精修：开始挑错（{count} 块）"), object! { "candidate_items" => count })?;
    let flags = review::flags_by_item(current);
    let (found, mut stopped) = desk.review(reviewer.as_ref(), candidates, &flags, &mut stats, &mut reviewed, 1)?;
    if reviewer.is_none() && !candidates.is_empty() {
        stopped = Some(stop::NO_MODEL);
    }
    stopped = stopped.or(is_capped.then_some(stop::MAX_ITEMS));
    findings.extend(found);
    findings.extend(review::from_qa(current, &by_id(candidates), &mut desk.ids));
    desk.sort_findings(&mut findings);
    desk.report_review(&stats, &findings, &scoped, &reviewed)?;

    if can_write {
        desk.progress.transition("fix", "精修：开始定点修改", Value::Null)?;
        let is_out = stopped == Some(stop::MAX_TOKENS);
        let (by_model, is_out) = fix_all(desk, fixer.as_ref(), &findings, is_out)?;
        fixes.extend(by_model);
        stopped = stopped.or(is_out.then_some(stop::MAX_TOKENS));
    }
    desk.report_fixes(fixes, &before, stopped)?;
    Ok(())
}

/// 一批一批地改；返回修改记录，和预算是不是用完了。`is_out` 是挑错时就用完了。
fn fix_all(desk: &mut Desk, chat: Option<&Chat>, findings: &[Finding], mut is_out: bool) -> Result<(Vec<Value>, bool)> {
    let (order, issues) = group(findings.iter().filter(|finding| finding.is_fixable()));
    let order: Vec<_> = order.into_iter().filter(|id| desk.item(id).is_some()).collect();
    let batches: Vec<_> = order.chunks(fix::BATCH_SIZE).collect();
    let total = batches.len();
    desk.progress.total += total;
    let mut records = Vec::new();
    for (at, ids) in batches.into_iter().enumerate() {
        let number = at + 1;
        let items: Vec<_> = ids.iter().filter_map(|id| desk.item(id).cloned()).collect();
        let mut batch: Vec<_> = items.iter().map(|item| new_record(item, &issues[&item.id])).collect();
        let Some(chat) = chat.filter(|_| !is_out) else {
            let reason = if is_out { "budget_exhausted" } else { "llm_unavailable" };
            skip(&mut records, batch, reason)?;
            continue;
        };
        let messages = fix::messages(fix_payloads(desk, &items, &issues)?);
        let proposals = match chat.request("fix", &messages).and_then(|answer| fix::read(&answer)) {
            Ok(proposals) => proposals,
            Err(error) if is_over_budget(&error) => {
                is_out = true;
                skip(&mut records, batch, "budget_exhausted")?;
                continue;
            }
            Err(error) => {
                desk.note_failure("fix", number.to_string(), &error);
                skip(&mut records, batch, "llm_error")?;
                desk.progress.step("fix", &format!("精修：修改第 {number}/{total} 批失败"), Value::Null)?;
                continue;
            }
        };
        for (id, record) in ids.iter().zip(&mut batch) {
            // 同一批前面的块写回以后，接续的块可能也变了，按现在的来。
            let Some(item) = desk.item(id).cloned() else { continue };
            desk.try_fix(record, &item, &issues[id], proposals.get(id))?;
        }
        records.extend(batch);
        let count = applied_count(&records);
        desk.progress.step("fix", &format!("精修：修改 {number}/{total} 批，已采纳 {count} 处"), object! { "applied" => count })?;
    }
    Ok((records, is_out))
}

fn applied_count(records: &[Value]) -> usize {
    records.iter().filter(|record| record["status"].as_str() == Some("applied")).count()
}

/// 一批都不改了，记下原因。
pub(crate) fn skip(records: &mut Vec<Value>, mut batch: Vec<Value>, reason: &str) -> Result<()> {
    batch.iter_mut().try_for_each(|record| mark(record, "skipped", reason, ""))?;
    records.extend(batch);
    Ok(())
}

/// 按块分开，块按头一处问题的先后。
pub(crate) fn group<'f>(findings: impl IntoIterator<Item = &'f Finding>) -> (Vec<String>, HashMap<String, Vec<Finding>>) {
    let (mut order, mut issues) = (Vec::new(), HashMap::<String, Vec<Finding>>::new());
    for finding in findings {
        let own = issues.entry(finding.item_id.clone()).or_default();
        if own.is_empty() {
            order.push(finding.item_id.clone());
        }
        own.push(finding.clone());
    }
    (order, issues)
}

/// 定点修改的请求里每块一份。
pub(crate) fn fix_payloads(desk: &Desk, items: &[Item], issues: &HashMap<String, Vec<Finding>>) -> Result<Vec<Value>> {
    let payload = |item: &Item| {
        let (own, is_tight) = (&issues[&item.id], desk.is_tight(item));
        let terms = review::locked_terms(&desk.locked_terms, &item.protected_source)?;
        Ok(fix::item_payload(item, own, &terms, fix::length_budget(item, own, is_tight), is_tight))
    };
    items.iter().map(payload).collect()
}
