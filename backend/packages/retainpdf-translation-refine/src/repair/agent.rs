//! 有毛病的译文（空的、英文没译干净、术语没用上……）让模型修一遍；修完还不合格的不要。
use super::{count, errors_in, flag, is_quality_profile, object_of, progress, save_touched};
use crate::ask::{ask, in_parallel};
use crate::preparation::SCHEMAS;
use retainpdf_json::{array, object, to_string, Object, Style, Value};
use retainpdf_model_client::structured::parse_structured_json;
use retainpdf_model_client::{Call, ControlContext, Error, Result};
use retainpdf_py::{dict, float, str, str_or_empty, strip, truthy, Py};
use retainpdf_stage_base::events::Event;
use retainpdf_stage_base::log;
use retainpdf_translation_core::artifacts::{blocking_untranslated_items, has_repaired_translation_artifact};
use retainpdf_translation_core::payload::{apply_translated_text_map, flat, record_translation_diagnostics};
use retainpdf_translation_core::placeholders::placeholder_sequence;
use retainpdf_translation_core::terms::{build_terms_guidance, matched_glossary_entries, GlossaryEntry, Level};
use retainpdf_translation_core::value::first_text;
use retainpdf_translation_core::Pages;
use retainpdf_translation_services::policy::keep_origin_reason;
use retainpdf_translation_services::validation::{unit_source_text, Issue, Reviewer};
use retainpdf_translation_workflow::engine::Plan;
use retainpdf_translation_workflow::pages::PagePaths;
use std::collections::BTreeSet;
use std::time::Instant;

const STAGE: &str = "agent_repair";
const WORKERS: usize = 8;

const SYSTEM: &str = "你是科技 PDF 翻译流水线里的译文修复器。
只修复当前这条简体中文译文。
不要添加解释，不要翻译周围的上下文，不要编造内容。
原文里出现的占位符必须逐字保留。
只返回符合所要求 schema 的 JSON。";

struct Candidate {
    item_id: String,
    page: Value,
    /// 修的是哪几种毛病，排好的。
    kinds: BTreeSet<&'static str>,
    messages: [Value; 2],
    /// 在书里的下标。
    at: usize,
}

struct Repair {
    text: String,
    kinds: Vec<String>,
    confidence: f64,
    needs_review: bool,
    notes: String,
}

pub fn repair_flawed(plan: &Plan, book: &mut Pages, paths: &PagePaths, context: &ControlContext) -> Result<()> {
    if !flag("RETAIN_TRANSLATION_AGENT_REPAIR", true) {
        log!("book: agent repair skipped by repair profile");
        return Ok(());
    }
    let blocking = blocking_untranslated_items(book)?.len();
    let limit = limit(book.values().map(Vec::len).sum(), blocking);
    if limit == 0 {
        return Ok(());
    }
    let started = Instant::now();
    let events = plan.shared.events;
    plan.diagnostics.mark_phase_start(STAGE);
    events.stage_transition(Event {
        payload: object_of([("blocking_untranslated", blocking)]),
        ..progress(STAGE, "开始执行翻译结果修复", 0, limit)
    })?;

    let mut items = flat(book);
    let glossary = &context.for_texts(&[])?.glossary;
    let (mut candidates, reviewed, mut skipped) = candidates(&mut items, glossary)?;
    skipped += candidates.len().saturating_sub(limit);
    candidates.truncate(limit);
    let total = candidates.len();
    let shown = candidates.iter().take(50).map(|candidate| {
        let kinds: Vec<_> = candidate.kinds.iter().copied().collect();
        object! { "item_id" => candidate.item_id.as_str(), "page_idx" => candidate.page.clone(), "issue_kinds" => kinds }
    });
    events.stage_progress(Event {
        payload: object_of([("candidates", shown.collect::<Vec<_>>())]),
        ..progress(STAGE, &format!("要修 {total} 块：{}", describe(&candidates)), 0, total)
    })?;
    let mut done = 0;
    let repairs = in_parallel(&candidates, WORKERS, |_, candidate| request(plan, candidate), |at, _| {
        done += 1;
        let id = candidates[at].item_id.as_str();
        let message = format!("正在修复第 {done}/{total} 块（{id}）");
        Ok::<_, Error>(events.stage_progress(Event {
            payload: object_of([("item_id", id)]),
            ..progress(STAGE, &message, done, total)
        })?)
    })?;

    let (mut repaired, mut failed) = (Object::new(), 0);
    for (candidate, repair) in candidates.iter().zip(repairs) {
        let item = &mut *items[candidate.at];
        let failure = match repair {
            Err(error) => failure(error.kind(), &error.to_string()),
            Ok(repair) => {
                let issues = errors_in(item, &repair.text)?;
                if issues.is_empty() {
                    repaired.insert(candidate.item_id.as_str(), result(repair));
                    continue;
                }
                let mut updates = failure("RepairValidationError", "Repair output failed translation quality validation.");
                updates.insert("agent_repair_issue_kinds", kinds(&issues));
                updates.insert("agent_repair_issues", issues.iter().map(|issue| issue.to_json().into()).collect::<Vec<Value>>());
                updates
            }
        };
        failed += 1;
        record_translation_diagnostics(item, STAGE, &failure)?;
    }
    if !repaired.is_empty() {
        apply_translated_text_map(&mut items, &repaired)?;
    }

    let touched = candidates.into_iter().map(|candidate| candidate.item_id).collect();
    save_touched(plan, book, paths, &touched, STAGE)?;
    plan.diagnostics.mark_phase_end(STAGE);
    let repaired = repaired.len();
    events.stage_progress(Event {
        elapsed_ms: Some(started.elapsed().as_millis() as i64),
        payload: object_of([
            ("reviewed_items", reviewed),
            ("candidate_items", total),
            ("repaired_items", repaired),
            ("skipped_items", skipped),
            ("failed_items", failed),
        ]),
        ..progress(STAGE, &format!("翻译结果修复完成：修好 {repaired} 块，没采纳或失败 {failed} 块"), repaired, total)
    })?;
    log!(
        "book: agent repair candidates={total} repaired={repaired} skipped={skipped} failed={failed} in {:.2}s",
        started.elapsed().as_secs_f64()
    );
    Ok(())
}

/// 最多修几块。平时只在有块挡住导出时才修：剩下的多半是英文没译干净，修了也过不了检查，白花钱。
fn limit(items: usize, blocking: usize) -> usize {
    let by_blocking = (blocking * 2).clamp(8, 256);
    match count("RETAIN_TRANSLATION_AGENT_REPAIR_LIMIT") {
        Some(count) => count.unwrap_or(by_blocking),
        None if is_quality_profile() => by_blocking.max((items / 80).min(64)),
        None => blocking.min(8),
    }
}

// ── 挑哪些 ──────────────────────────────────────────────────────────────────

/// 返回（要修的, 检查了几块, 跳过几块）；跳过的在诊断里写明为什么。
fn candidates(items: &mut [&mut Value], glossary: &[GlossaryEntry]) -> Result<(Vec<Candidate>, usize, usize)> {
    let (mut candidates, mut reviewed, mut skipped) = (Vec::new(), 0, 0);
    let reviewer = Reviewer::new(glossary);
    for (at, item) in items.iter_mut().enumerate() {
        let item = &mut **item;
        let id = item.text("item_id")?.into_owned();
        if id.is_empty() {
            continue;
        }
        let diagnostics = Value::from(dict(item.field("translation_diagnostics")?)?);
        let degraded = diagnostics.text("degradation_reason")?;
        let is_member = !item.trimmed("continuation_group")?.is_empty() || item.text("translation_unit_id")?.starts_with("group:");
        let known = if keep_origin_reason(item)?.is_some() {
            Some("policy_keep_origin_item")
        } else if is_member {
            Some("continuation_group_member")
        } else if has_repaired_translation_artifact(item, &diagnostics)? || degraded == "typst_math_repaired" {
            Some("already_repaired_in_flight")
        } else {
            None
        };
        if let Some(reason) = known {
            skipped += 1;
            skip(item, reason, &[])?;
            continue;
        }
        let current = first_text(item, &["protected_translated_text", "translation_unit_protected_translated_text", "translated_text"])?;
        let issues = reviewer.review(item, &object! { "decision" => "translate", "translated_text" => current.as_str() })?;
        reviewed += 1;
        let is_blocked = |issue: &Issue| {
            matches!(
                issue.kind,
                "placeholder_inventory_mismatch"
                    | "placeholder_order_changed"
                    | "unexpected_placeholder"
                    | "math_delimiter_unbalanced"
                    | "context_bleed"
            )
        };
        if issues.iter().any(is_blocked) {
            skipped += 1;
            skip(item, "blocking_quality_issue", &issues)?;
            continue;
        }
        let issues: Vec<_> = issues.into_iter().filter(|issue| label(issue.kind).is_some()).collect();
        if issues.is_empty() {
            continue;
        }
        // 翻的时候已经反复重试、放弃了的英文残留，再修还是一样的英文。
        let is_exhausted = matches!(&*degraded, "english_residue_repeated" | "english_residue_partial_accept");
        if is_exhausted && issues.iter().all(|issue| issue.kind.contains("english_residue")) {
            skipped += 1;
            skip(item, "residue_retries_exhausted", &issues)?;
            continue;
        }
        candidates.push(Candidate {
            page: item.field("page_idx")?.clone(),
            kinds: issues.iter().map(|issue| issue.kind).collect(),
            messages: messages(item, &id, &current, &issues, glossary)?,
            item_id: id,
            at,
        });
    }
    Ok((candidates, reviewed, skipped))
}

/// 能修的毛病，和给人看的说法。
fn label(kind: &str) -> Option<&'static str> {
    Some(match kind {
        "empty_translation" => "空译",
        "english_residue" | "english_residue_warning" => "英文残留",
        "mixed_english_residue" => "中英夹杂",
        "glossary_term_missing" => "术语没用上",
        "protocol_shell_output" => "输出成了协议格式",
        _ => return None,
    })
}

/// 「英文残留 5 块、术语没用上 2 块」
fn describe(candidates: &[Candidate]) -> String {
    let mut counts: Vec<(&str, usize)> = Vec::new();
    for label in candidates.iter().flat_map(|candidate| &candidate.kinds).filter_map(|kind| label(kind)) {
        match counts.iter_mut().find(|(known, _)| *known == label) {
            Some((_, count)) => *count += 1,
            None => counts.push((label, 1)),
        }
    }
    counts.sort_by_key(|(_, count)| std::cmp::Reverse(*count));
    let parts: Vec<_> = counts.iter().map(|(label, count)| format!("{label} {count} 块")).collect();
    if parts.is_empty() { "无".into() } else { parts.join("、") }
}

fn kinds(issues: &[Issue]) -> Vec<Value> {
    issues.iter().map(|issue| issue.kind.into()).collect()
}

fn skip(item: &mut Value, reason: &str, issues: &[Issue]) -> Result<()> {
    let mut updates = object_of([("agent_repair_skipped", true)]);
    updates.insert("agent_repair_skip_reason", reason);
    updates.insert("agent_repair_issue_kinds", kinds(issues));
    Ok(record_translation_diagnostics(item, STAGE, &updates)?)
}

fn failure(kind: &str, message: &str) -> Object {
    let mut updates = object_of([("agent_repair_failed", true)]);
    updates.insert("agent_repair_error_type", kind);
    updates.insert("agent_repair_error", message);
    updates
}

// ── 请求和回答 ──────────────────────────────────────────────────────────────

fn messages(item: &Value, id: &str, current: &str, issues: &[Issue], glossary: &[GlossaryEntry]) -> Result<[Value; 2]> {
    let source = unit_source_text(item)?;
    let mut user = object! {
        "item_id" => id,
        "target_language" => "简体中文",
        "source_text" => source,
        "current_translation" => current,
        "source_placeholders" => placeholder_sequence(source)?.into_iter().map(Value::from).collect::<Vec<_>>(),
        "issues" => issues.iter().map(|issue| issue.to_json().into()).collect::<Vec<Value>>(),
    };
    let terms = build_terms_guidance(matched_glossary_entries(glossary, source, &[Level::Preferred])?)?;
    if !terms.is_empty() {
        user.set("matched_glossary_guidance", terms)?;
    }
    let user = to_string(&user, &Style::utf8(Some(2)));
    Ok([object! { "role" => "system", "content" => SYSTEM }, object! { "role" => "user", "content" => user }])
}

fn request(plan: &Plan, candidate: &Candidate) -> Result<Repair> {
    let call = Call {
        messages: &candidate.messages,
        api_key: "",
        model: "",
        base_url: "",
        temperature: 0.2,
        format: Some(&SCHEMAS["agent_repair"]),
        timeout_s: 70,
        label: &format!("agent:repair:{}", candidate.item_id),
        max_attempts: None,
        protocol: "",
        thinking: "",
        diagnostics: None,
        unit: None,
    };
    let answer = ask(plan, "agent", vec!["repair".into(), format!("repair:{}", candidate.item_id)], call);
    read(&answer.map_err(|error| Error::new("RuntimeError", format!("{}: {error}", error.kind())))?)
}

/// 键名写错、包了一层的也认。
fn read(answer: &str) -> Result<Repair> {
    let mut answer = parse_structured_json(answer)?;
    for wrapper in ["result", "repair"] {
        if let Some(inner) = answer.get(wrapper).and_then(Value::as_object).cloned() {
            retainpdf_model_wire::extend(&mut answer, &inner);
        }
    }
    let answer = Value::from(answer);
    let text = first_text(&answer, &["repaired_text", "translated_text", "translation", "text", "output"])?;
    if strip(&text).is_empty() {
        return Err(Error::value("Repair response is missing repaired_text."));
    }
    let applied = answer.get("applied_issue_kinds").or_else(|| answer.get("applied_issues")).cloned().unwrap_or(array![]);
    let applied = applied.as_array().map_or_else(|| vec![applied.clone()], <[Value]>::to_vec);
    let applied = applied.iter().map(|kind| strip(&str(kind)).to_owned()).filter(|kind| !kind.is_empty()).collect();
    // 写成 NaN 的当 1；`clamp` 会原样留着 NaN。
    #[allow(clippy::manual_clamp)]
    let confidence = answer.get("confidence").and_then(|value| float(value).ok()).unwrap_or(0.0).min(1.0).max(0.0);
    Ok(Repair {
        text: strip(&text).to_owned(),
        kinds: applied,
        confidence,
        needs_review: answer.get("needs_manual_review").map_or(confidence < 0.75, truthy),
        notes: strip(&str_or_empty(&answer["notes"])).to_owned(),
    })
}

fn result(repair: Repair) -> Value {
    object! {
        "decision" => "translate",
        "translated_text" => repair.text,
        "final_status" => "translated",
        "translation_diagnostics" => object! {
            "agent_repaired" => true,
            "agent" => "repair",
            "applied_issue_kinds" => repair.kinds,
            "confidence" => repair.confidence,
            "needs_manual_review" => repair.needs_review,
            "notes" => repair.notes,
        },
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn wrapped_and_misnamed_answers_are_read() {
        let repair = read(r#"{"result":{"translation":" 热量 ","applied_issues":"english_residue","confidence":"0.5"}}"#).unwrap();
        assert_eq!((repair.text.as_str(), repair.kinds, repair.confidence), ("热量", vec!["english_residue".to_owned()], 0.5));
        assert!(repair.needs_review);
        assert!(read(r#"{"notes":"x"}"#).is_err());
    }
}
