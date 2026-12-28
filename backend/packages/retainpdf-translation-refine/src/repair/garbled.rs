//! 原文被 OCR 弄成乱码的段落：让模型还原意思，直接写成中文。平时不做，质量档或者环境变量打开才做。
use super::{count, errors_in, flag, is_quality_profile, object_of, progress};
use crate::ask::{in_parallel, messages};
use retainpdf_blocks::Block;
use retainpdf_json::{object, Object, Value};
use retainpdf_model_client::structured::parse_garbled_reconstruction;
use retainpdf_model_client::{schemas, Call, Error, Result, DEFAULT_BASE_URL, DEFAULT_MODEL};
use retainpdf_model_wire::openai_base;
use retainpdf_py::{dict, is_int, items_or_empty, str_or_empty, strip, Py};
use retainpdf_regex::regex;
use retainpdf_stage_base::events::Event;
use retainpdf_stage_base::log;
use retainpdf_translation_core::artifacts::has_translation_artifact;
use retainpdf_translation_core::orchestration::refresh_pages_and_collect_changed;
use retainpdf_translation_core::payload::{
    apply_group_translated_entry, apply_reconstructed_unit_text, effective_translation_unit_id, flat, is_aggregate_geometry_group_unit,
    mark_translation_required, pending_translation_items, record_translation_diagnostics, restore_protected_tokens,
    salvage_reasoning_leak, set_final_status,
};
use retainpdf_translation_core::provider::is_deepseek_family_provider;
use retainpdf_translation_core::value::{first, first_text};
use retainpdf_translation_core::Pages;
use retainpdf_translation_services::policy::keep_origin_reason;
use retainpdf_translation_services::results::save_pages;
use retainpdf_translation_services::validation::Issue;
use retainpdf_translation_workflow::engine::{Endpoint, Plan};
use retainpdf_translation_workflow::pages::PagePaths;
use std::collections::{BTreeMap, BTreeSet, HashSet};
use std::time::Instant;

const STAGE: &str = "garbled_repair";

const SYSTEM: &str = r"你负责修复被 OCR 破坏的科技文本块，并把它翻译成流畅的简体中文。
输入里可能有重复片段、断行错乱，以及伪造的 LaTeX 公式噪声。
保守地还原原意。
不要提及 OCR 有损坏。
只返回一个 JSON 对象，键名为 translated_text。
translated_text 里只放纯中文文本。
不要输出 \\bf、\\mathbf、\\mathrm 这类 LaTeX 命令。
如果材料名或符号是明确的，用自然的科学写法保留，例如 alpha-Al2O3 或 α-Al2O3。
";

#[derive(Clone, Copy, PartialEq, Eq)]
enum Outcome {
    Applied,
    Rejected,
    NoResult,
    Failed,
}

/// 一个要重建的单元。
struct Candidate {
    /// 各块在书里的下标；请求按头一个够格的块写。
    members: Vec<usize>,
    id: Value,
    messages: [Value; 2],
}

pub fn rebuild_garbled(plan: &Plan, book: &mut Pages, paths: &PagePaths) -> Result<()> {
    let (events, pages) = (plan.shared.events, book.len());
    if !flag("RETAIN_TRANSLATION_GARBLED_RECONSTRUCTION", is_quality_profile()) {
        log!("book: garbled reconstruction skipped by repair profile");
        let mut payload = object_of([("skipped_by_repair_profile", true)]);
        payload.insert("repair_profile", if is_quality_profile() { "quality" } else { "fast" });
        return Ok(events.stage_progress(Event { payload, ..progress(STAGE, "乱码候选段修复已跳过", 0, 0) })?);
    }
    let started = Instant::now();
    plan.diagnostics.mark_phase_start("garbled_reconstruction");
    events.stage_transition(progress(STAGE, "开始修复乱码候选段", 0, pages))?;

    let mut items = flat(book);
    pending_translation_items(&mut items, &HashSet::new())?;
    let mut candidates = candidates(&items)?;
    let total = candidates.len();
    candidates.truncate(count("RETAIN_TRANSLATION_GARBLED_MAX_CANDIDATES").flatten().unwrap_or(64));
    let attempted = candidates.len();
    let (mut outcomes, mut dirty) = (Vec::new(), BTreeSet::new());
    if total > 0 {
        let (to, reason) = endpoint(plan)?;
        let workers = plan.request.workers.min(12).min(attempted).max(1);
        log!("book: garbled reconstruction candidates={attempted} workers={workers}");
        log!("book: garbled reconstruction provider={} {} reason={reason}", to.model, openai_base(&to.base_url));
        in_parallel(&candidates, workers, |_, candidate| request(plan, &to, candidate), |at, answer| {
            // 写回时出的错不是请求的错，要报上去。
            let outcome = match answer {
                Ok(text) => settle(&mut items, &candidates[at].members, text, &mut dirty)?,
                Err(_) => {
                    log!("garbled-reconstruct: skipped category=request_or_parse_failed");
                    Outcome::Failed
                }
            };
            outcomes.push(outcome);
            // 做完一个单元不等于做完一页，所以页数最后存盘时才动，这里另报做了几个。
            let mut payload = object_of([("progress_unit", "page")]);
            payload.insert("garbled_completed", outcomes.len());
            payload.insert("garbled_attempted", attempted);
            payload.insert("dirty_pages", pages_json(&dirty));
            let message = format!("正在修复乱码候选段，第 {}/{attempted} 项", outcomes.len());
            Ok::<_, Error>(events.stage_progress(Event { payload, ..progress(STAGE, &message, 0, pages) })?)
        })?;
    }

    let of = |wanted| outcomes.iter().filter(|outcome| **outcome == wanted).count();
    let (applied, rejected, no_result, failed) =
        (of(Outcome::Applied), of(Outcome::Rejected), of(Outcome::NoResult), of(Outcome::Failed));
    let completed = outcomes.len();
    let skipped = total - attempted;
    let summary = object_of([
        ("garbled_candidates", total),
        ("garbled_attempted", attempted),
        ("garbled_skipped_by_budget", skipped),
        ("garbled_reconstructed", applied),
        ("garbled_applied", applied),
        ("garbled_rejected", rejected),
        ("garbled_no_result", no_result),
        ("garbled_failed", failed),
        ("garbled_completed", completed),
    ]);
    plan.diagnostics.mark_phase_end("garbled_reconstruction");
    plan.diagnostics.set_garbled_reconstruction_stats(&summary.clone().into())?;
    if !dirty.is_empty() {
        dirty.extend(refresh_pages_and_collect_changed(book)?);
        save_pages(book, paths, dirty.iter().copied())?;
    }
    let mut payload = object_of([("progress_unit", "page")]);
    summary.into_iter().for_each(|(key, value)| _ = payload.insert(key, value));
    payload.insert("dirty_pages", pages_json(&dirty));
    events.stage_progress(Event {
        elapsed_ms: Some(started.elapsed().as_millis() as i64),
        payload,
        ..progress(STAGE, &format!("乱码候选段处理完成，失败 {failed} 项"), pages, pages)
    })?;
    log!(
        "book: garbled reconstruction candidates={total} attempted={attempted} skipped_by_budget={skipped} reconstructed={applied} \
         rejected={rejected} no_result={no_result} failed={failed} completed={completed} in {:.2}s",
        started.elapsed().as_secs_f64()
    );
    Ok(())
}

fn pages_json(pages: &BTreeSet<i64>) -> Vec<Value> {
    pages.iter().copied().map(Value::from).collect()
}

/// DeepSeek 修这个最稳：任务自己用的不是它、而本机有它的 Key，就换成它。
fn endpoint(plan: &Plan) -> Result<(Endpoint, &'static str)> {
    let to = &plan.request.translator;
    let key = || plan.shared.client.api_key("", "", false);
    if is_deepseek_family_provider(&to.model, openai_base(&to.base_url)) {
        let api_key = if to.api_key.is_empty() { key()? } else { to.api_key.clone() };
        return Ok((Endpoint { api_key, ..to.clone() }, "job_provider"));
    }
    let api_key = key()?;
    if api_key.is_empty() {
        return Ok((to.clone(), "job_provider_fallback"));
    }
    Ok((Endpoint { model: DEFAULT_MODEL.into(), base_url: DEFAULT_BASE_URL.into(), api_key }, "prefer_deepseek_api"))
}

fn request(plan: &Plan, to: &Endpoint, candidate: &Candidate) -> Result<String> {
    let id = retainpdf_py::str(&candidate.id);
    let client = plan.shared.client;
    let answer = client.scoped("translation", vec![id.to_string()].into(), |unit| {
        client.request(&Call {
            messages: &candidate.messages,
            api_key: &to.api_key,
            model: &to.model,
            base_url: &to.base_url,
            temperature: 0.0,
            format: Some(schemas::garbled_reconstruction_response()),
            timeout_s: 120,
            label: &format!("garbled-reconstruct {id}"),
            max_attempts: None,
            protocol: "",
            thinking: "",
            diagnostics: Some(&plan.diagnostics),
            unit,
        })
    })?;
    parse_garbled_reconstruction(&answer)
}

// ── 挑哪些 ──────────────────────────────────────────────────────────────────

/// 一起翻的一组算一个，按编号排。
fn candidates(items: &[&mut Value]) -> Result<Vec<Candidate>> {
    let mut units: BTreeMap<String, (Vec<usize>, Option<usize>)> = BTreeMap::new();
    for (at, item) in items.iter().enumerate() {
        let id = item.find("item_id")?.map(|id| retainpdf_py::str(id).into_owned()).unwrap_or_default();
        let key = if is_aggregate_geometry_group_unit(item)? { effective_translation_unit_id(item)? } else { format!("item:{id}") };
        let (members, first) = units.entry(key).or_default();
        members.push(at);
        if first.is_none() && is_garbled_item(item)? {
            *first = Some(at);
        }
    }
    let chosen = units.into_values().filter_map(|(members, first)| Some((members, first?)));
    chosen
        .map(|(members, first)| {
            let item = &*items[first];
            let id = item.find("item_id")?.cloned().unwrap_or_else(|| "".into());
            let user = object! { "item_id" => id.clone(), "source_text" => source_of(item)?, "formula_hints" => formula_hints(item)? };
            Ok(Candidate { members, id, messages: messages(SYSTEM, &user) })
        })
        .collect()
}

fn source_of(item: &Value) -> Result<String> {
    let text = first_text(item, &["translation_unit_protected_source_text", "protected_source_text", "source_text"])?;
    Ok(strip(&text).to_owned())
}

fn formulas(item: &Value) -> Result<Vec<String>> {
    let formulas = first(item, &["translation_unit_formula_map", "formula_map", "render_formula_map"])?;
    items_or_empty(formulas)?.iter().map(|entry| Ok(strip(&entry.text("formula_text")?).to_owned())).collect()
}

fn is_garbled_item(item: &Value) -> Result<bool> {
    if Block::of(item)?.own_kind().to_lowercase() != "text" || keep_origin_reason(item)?.is_some() {
        return Ok(false);
    }
    let source = source_of(item)?;
    let is_long = |limit: usize| source.chars().count() >= limit;
    let translated =
        first_text(item, &["translation_unit_protected_translated_text", "protected_translated_text", "translated_text"])?;
    let is_empty = strip(&translated).is_empty();
    let diagnostics = Value::from(dict(item.field("translation_diagnostics")?)?);
    let is_poor = is_empty || item.trimmed("final_status")? == "failed" || diagnostics.trimmed("final_status")? == "failed";
    let formulas = formulas(item)?;
    for formula in &formulas {
        if is_garbled_formula(formula) && (is_poor || !has_translation_artifact(item)? && is_long(80)) {
            return Ok(true);
        }
    }
    if !formulas.is_empty() || has_protected_formula(item)? {
        return Ok(false);
    }
    Ok(is_glued(&source)? && is_poor && is_long(80) || is_empty && is_long(120))
}

fn has_protected_formula(item: &Value) -> Result<bool> {
    let protected = first(item, &["translation_unit_protected_map", "protected_map"])?.as_array().unwrap_or_default();
    Ok(protected.iter().any(|entry| str_or_empty(&entry["token_type"]) == "formula"))
}

fn is_garbled_formula(formula: &str) -> bool {
    let count = |pattern: &retainpdf_regex::Regex| pattern.finditer(formula).count();
    let legacy = count(regex!(r"\\(?:bf|rm|it|sf|tt|pmb)\b"));
    let clean = count(regex!(r"\\(?:mathrm|mathbf|mathit|mathsf|mathtt|text|textit|textbf)\b"));
    let greek = count(regex!(r"(?:\\alpha|α)"));
    let doubled = count(regex!(r"\{\s*\{\s*(?:\\alpha|α)\s*\}\s*\}"));
    if greek >= 8 || legacy >= 2 || doubled >= 2 {
        return true;
    }
    let is_clean = clean >= 3 && legacy == 0 && greek <= 2 && doubled == 0;
    !is_clean && formula.chars().count() >= 180 && greek >= 4
}

/// 首字母粘在后一个词上，或者全大写的词连着重复。
fn is_glued(text: &str) -> retainpdf_py::Result<bool> {
    Ok(text.contains("ASMALL")
        || text.contains("ABIG")
        || regex!(r"\b([A-Z])([A-Z][a-z]{3,})\b").search(text)?.is_some()
        || regex!(r"\b([A-Z]{2,})(?=\s+\1\b)").search(text)?.is_some())
}

/// 好好的短公式给模型看，最多 12 个。
fn formula_hints(item: &Value) -> Result<Vec<Value>> {
    let mut hints = Vec::new();
    for formula in formulas(item)? {
        if !formula.is_empty() && formula.chars().count() <= 80 && !is_garbled_formula(&formula) {
            hints.push(formula.into());
        }
    }
    hints.truncate(12);
    Ok(hints)
}

// ── 写回 ────────────────────────────────────────────────────────────────────

/// 一个单元的回答写回它的各块。不合格的只在诊断里记一笔，那几页也要存。
fn settle(items: &mut [&mut Value], members: &[usize], text: &str, dirty: &mut BTreeSet<i64>) -> Result<Outcome> {
    if text.is_empty() {
        return Ok(Outcome::NoResult);
    }
    let head = &*items[members[0]];
    let salvaged = salvage_reasoning_leak(text)?;
    let maps = ["translation_unit_protected_map", "translation_unit_formula_map", "protected_map", "formula_map"];
    let clean = restore_protected_tokens(salvaged.as_deref().unwrap_or(text), first(head, &maps)?)?;
    let issues = errors_in(head, &clean)?;
    if !issues.is_empty() {
        let updates = rejected(&issues);
        for at in members {
            record_translation_diagnostics(items[*at], "garbled_reconstruction", &updates)?;
        }
    } else {
        if is_aggregate_geometry_group_unit(head)? {
            let result = object! { "decision" => "translate", "translated_text" => clean, "final_status" => "translated" };
            apply_group_translated_entry(items, members, &result, "")?;
        } else {
            members.iter().try_for_each(|at| apply_reconstructed_unit_text(items[*at], &clean))?;
        }
        for at in members {
            mark_rebuilt(items[*at], salvaged.is_some())?;
        }
    }
    for at in members {
        let page = items[*at].field("page_idx")?;
        dirty.extend(page.as_i64().filter(|_| is_int(page)));
    }
    Ok(if issues.is_empty() { Outcome::Applied } else { Outcome::Rejected })
}

fn rejected(issues: &[Issue]) -> Object {
    let mut updates = object_of([("garbled_reconstruction_rejected", true)]);
    updates.insert("garbled_reconstruction_issue_kinds", issues.iter().map(|issue| issue.kind).collect::<Vec<_>>());
    updates.insert("garbled_reconstruction_issues", issues.iter().map(|issue| issue.to_json().into()).collect::<Vec<Value>>());
    updates
}

fn mark_rebuilt(item: &mut Value, is_salvaged: bool) -> Result<()> {
    mark_translation_required(item, "llm_reconstructed_garbled")?;
    set_final_status(item, "translated")?;
    let diagnostics = Value::from(dict(item.field("translation_diagnostics")?)?);
    let mut route = Vec::new();
    for part in items_or_empty(diagnostics.field("route_path")?)?.iter() {
        let part = str_or_empty(part);
        if !part.is_empty() && part != "failed" {
            route.push(Value::from(&*part));
        }
    }
    route.push("garbled_reconstruction".into());
    let mut updates = object_of([("final_status", "translated")]);
    updates.insert("garbled_reconstructed", true);
    updates.insert("degradation_reason", "garbled_reconstructed");
    updates.insert("fallback_to", "");
    updates.insert("route_path", route);
    if is_salvaged {
        updates.insert("reasoning_leak_salvaged", true);
    }
    Ok(record_translation_diagnostics(item, "garbled_reconstruction", &updates)?)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn broken_fonts_and_repeated_letters_are_garbled() {
        assert!(is_garbled_formula(r"{\bf x} {\rm y}"));
        assert!(is_garbled_formula(r"{{\alpha}} { { α } }"));
        assert!(!is_garbled_formula(r"\mathrm{a}\mathbf{b}\text{c} \alpha"));
        assert!(is_glued("ASMALL cat").unwrap() && is_glued("the TThermal field").unwrap() && is_glued("DFT DFT").unwrap());
        assert!(!is_glued("The thermal field of DFT").unwrap());
    }
}
