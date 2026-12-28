//! 精修、编辑部共用的：正在改的译文、挑错、一处改动收不收。
use super::chat::{is_over_budget, Chat, Tokens};
use super::config::{Config, Connection};
use super::edits::{self, Refused};
use super::fix::{self, chars, Proposal};
use super::progress::Progress;
use super::report::{self, stop};
use super::review::{self, Finding, Ids, Origin, Stats};
use crate::preparation::{load_object, load_term_base, render_style_guidance, term_base_entries, STYLE_GUIDE_FILE_NAME};
use retainpdf_json::{array, object, Value};
use retainpdf_model_client::{Client, Error, Result};
use retainpdf_py::{prefix, read_json, strip, truthy, Py};
use retainpdf_stage_base::events::Events;
use retainpdf_translation_core::payload::load_translation_manifest;
use retainpdf_translation_core::terms::GlossaryEntry;
use retainpdf_translation_core::Pages;
use retainpdf_translation_services::qa::{
    build_for_job, build_translation_qa, items_of, job_glossary, load_pages, source_refs, untranslated_ref_rewrites, Item, QaInputs,
};
use retainpdf_translation_workflow::revision::{self, preview_revision, revise_translation_item, Failure};
use std::collections::{HashMap, HashSet};
use std::path::Path;
use std::sync::Mutex;

pub struct Desk<'a> {
    client: &'a Client,
    tokens: &'a Mutex<Tokens>,
    pub config: &'a Config,
    pub job_root: &'a Path,
    /// 译文目录。
    pub dir: &'a Path,
    /// 边做边填，出错时填到哪算哪。
    pub report: Value,
    pub progress: Progress<'a>,
    pub ids: Ids,
    pages: Pages,
    /// 照现在的 `pages` 整理的，按阅读顺序。
    pub items: Vec<Item>,
    places: HashMap<String, usize>,
    user_terms: Vec<GlossaryEntry>,
    /// 用户的术语加上术语库里锁定的。
    pub locked_terms: Vec<GlossaryEntry>,
    pub style_notes: String,
    /// 上次渲染已经放不下的块，不许改长。
    tight: HashSet<String>,
}

impl<'a> Desk<'a> {
    pub fn new(
        client: &'a Client, events: &'a Events, tokens: &'a Mutex<Tokens>, config: &'a Config, job_root: &'a Path, dir: &'a Path,
    ) -> Self {
        Self {
            client,
            tokens,
            config,
            job_root,
            dir,
            report: report::blank(config, identity(dir)),
            progress: Progress::new(events, config.mode),
            ids: Ids::default(),
            pages: Pages::new(),
            items: Vec::new(),
            places: HashMap::new(),
            user_terms: Vec::new(),
            locked_terms: Vec::new(),
            style_notes: String::new(),
            tight: HashSet::new(),
        }
    }

    /// 读译文、质量检查、术语、风格指南；返回改之前的质量报告。
    pub fn open(&mut self) -> Result<Value> {
        self.set_pages(load_pages(self.dir)?)?;
        let before = self.check("refine_before")?;
        self.report.set("qa_before", report::qa_summary(&before)?)?;
        self.load_terms()?;
        self.style_notes = load_object(&self.dir.join(STYLE_GUIDE_FILE_NAME)).map(|guide| render_style_guidance(&guide)).transpose()?.unwrap_or_default();
        for violation in before["violations"].as_array().unwrap_or_default() {
            if violation["check"].as_str() == Some("layout_fit") && truthy(&violation["location"]["item_ids"]) {
                self.tight.extend(review::violation_items(violation));
            }
        }
        Ok(before)
    }

    /// 术语库改过以后要再读一次。
    pub fn load_terms(&mut self) -> Result<()> {
        self.user_terms = job_glossary(self.job_root);
        self.locked_terms = self.user_terms.clone();
        if let Some(base) = load_term_base(self.dir) {
            self.locked_terms.extend(term_base_entries(&base)?);
        }
        Ok(())
    }

    /// 全书查一遍，看的是盘上的译文。
    pub fn check(&self, mode: &str) -> Result<Value> {
        Ok(build_for_job(self.job_root, Some(self.dir), mode)?)
    }

    fn set_pages(&mut self, pages: Pages) -> Result<()> {
        self.items = items_of(&pages)?;
        self.places = self.items.iter().enumerate().map(|(at, item)| (item.id.clone(), at)).collect();
        self.pages = pages;
        Ok(())
    }

    pub fn item(&self, id: &str) -> Option<&Item> {
        self.places.get(id).map(|at| &self.items[*at])
    }

    /// 第几块；不认识的算 0。
    pub fn order(&self, id: &str) -> usize {
        self.places.get(id).copied().unwrap_or(0)
    }

    pub fn is_tight(&self, item: &Item) -> bool {
        self.tight.contains(&item.id)
    }

    /// 要管的块：译好了的、页码在范围里的。
    pub fn scoped(&self) -> Vec<Item> {
        self.items.iter().filter(|item| item.is_checked() && self.config.has_page(item.page_number)).cloned().collect()
    }

    /// 块号 → 前后各一块译好了的。
    pub fn neighbors(&self) -> HashMap<&str, (Option<&Item>, Option<&Item>)> {
        let items: Vec<_> = self.items.iter().filter(|item| item.is_checked()).collect();
        let around = |at: usize| (at.checked_sub(1).map(|before| items[before]), items.get(at + 1).copied());
        items.iter().enumerate().map(|(at, item)| (&*item.id, around(at))).collect()
    }

    /// 连不上（没有 Key、没有模型名）是 `None`。
    pub fn chat(&self, to: &Connection) -> Option<Chat<'a>> {
        to.is_usable().then(|| Chat { client: self.client, tokens: self.tokens, to: to.clone() })
    }

    pub fn note_error(&mut self, phase: &str, batch: Option<String>, message: &str) {
        let mut error = object! { "phase" => phase };
        if let (Some(error), Some(batch)) = (error.as_object_mut(), batch) {
            error.insert("batch", batch);
        }
        if let Some(error) = error.as_object_mut() {
            error.insert("message", prefix(message, 500));
        }
        if let Some(errors) = self.report.get_mut("errors").and_then(Value::as_array_mut) {
            errors.push(error);
        }
    }

    pub fn note_failure(&mut self, phase: &str, batch: String, error: &Error) {
        self.note_error(phase, Some(batch), &format!("{}: {error}", error.kind()));
    }

    // ── 挑错 ────────────────────────────────────────────────────────────────

    /// 返回问题和提前停下的原因。真审过的块记进 `reviewed`，失败的批不算。
    pub fn review(
        &mut self, chat: Option<&Chat>, candidates: &[Item], flags: &HashMap<String, Vec<Value>>, stats: &mut Stats,
        reviewed: &mut HashSet<String>, workers: usize,
    ) -> Result<(Vec<Finding>, Option<&'static str>)> {
        let Some(chat) = chat.filter(|_| !candidates.is_empty()) else { return Ok((Vec::new(), None)) };
        let neighbors = self.neighbors();
        let mut payloads = Vec::with_capacity(candidates.len());
        for item in candidates {
            let around = neighbors.get(&*item.id).copied().unwrap_or_default();
            let terms = review::terms_json(&review::locked_terms(&self.locked_terms, &item.protected_source)?);
            payloads.push(review::item_payload(item, around, terms, flags.get(&item.id).map_or(&[], |flags| flags)));
        }
        let batches = review::batches(payloads);
        let total = batches.len();
        self.progress.total += total;
        let messages: Vec<_> = batches.iter().map(|batch| review::messages(batch, &self.style_notes)).collect();
        let answers = chat.request_all("review", &messages, workers, |done| {
            self.progress.batch("review", &format!("精修：挑错已完成 {done}/{total} 批"), done, total)
        })?;
        let items = by_id(candidates);
        let mut seen = HashSet::new();
        let mut findings = Vec::new();
        for (at, (batch, answer)) in batches.iter().zip(answers).enumerate() {
            let number = (at + 1).to_string();
            let answer = match answer {
                Err(error) if is_over_budget(&error) => return Ok((findings, Some(stop::MAX_TOKENS))),
                answer => answer,
            };
            stats.batches += 1;
            let answer = match answer {
                Ok(answer) => answer,
                Err(error) => {
                    stats.failed_batches += 1;
                    self.note_failure("review", number, &error);
                    continue;
                }
            };
            stats.reviewed += batch.len() as i64;
            reviewed.extend(batch.iter().filter_map(|item| item["item_id"].as_str()).map(str::to_owned));
            match review::read_findings(&answer) {
                Ok(raw) => findings.extend(review::accept(&raw, &items, stats, &mut self.ids, &mut seen)),
                Err(error) => {
                    stats.failed_batches += 1;
                    self.note_error("review", Some(number), &format!("unparseable response: {error}"));
                }
            }
        }
        let is_all_failed = stats.batches > 0 && stats.failed_batches == stats.batches;
        Ok((findings, is_all_failed.then_some(stop::MODEL_ERROR)))
    }

    /// 挑错的结果写进报告。
    pub fn report_review(&mut self, stats: &Stats, findings: &[Finding], scoped: &[Item], reviewed: &HashSet<String>) -> Result<()> {
        let rows: Vec<_> = findings.iter().map(Finding::to_json).collect();
        let discarded: retainpdf_json::Object = stats.discarded.iter().map(|(reason, count)| (*reason, *count)).collect();
        let fields: [(&str, Value); 8] = [
            ("candidate_item_count", stats.candidates.into()),
            ("reviewed_item_count", stats.reviewed.into()),
            ("batch_count", stats.batches.into()),
            ("failed_batch_count", stats.failed_batches.into()),
            ("raw_finding_count", stats.raw_findings.into()),
            ("discarded", discarded.into()),
            ("summary", report::findings_summary(&rows)),
            ("findings", rows.into()),
        ];
        for (key, value) in fields.into_iter().chain(report::coverage(scoped, reviewed)) {
            self.report.get_mut("review").map_or(Ok(()), |review| review.set(key, value))?;
        }
        Ok(())
    }

    /// 按块在书里的先后；同一块审校提的在前。
    pub fn sort_findings(&self, findings: &mut [Finding]) {
        findings.sort_by_cached_key(|finding| (self.order(&finding.item_id), finding.origin != Origin::Review, finding.id.clone()));
    }

    // ── 改 ──────────────────────────────────────────────────────────────────

    /// 按模型给的几处修改改一块，结果写进 `record`。
    pub fn try_fix(&mut self, record: &mut Value, item: &Item, findings: &[Finding], proposal: Option<&Proposal>) -> Result<()> {
        let Some(proposal) = proposal.filter(|proposal| !proposal.edits.is_empty()) else {
            return mark(record, "skipped", "model_returned_no_edit", "");
        };
        record.set("note", proposal.note.as_str())?;
        let before = item.protected_translated.as_str();
        record.set("before", before)?;
        record.set("length_before", chars(before))?;
        let (after, applied) = match edits::apply(before, &proposal.edits) {
            Ok(applied) => applied,
            Err(Refused::Edit(reason, detail)) => {
                let shown = proposal.edits.iter().filter(|edit| edit.as_object().is_some()).cloned();
                record.set("edits", shown.collect::<Vec<_>>())?;
                return mark(record, "rejected", reason, &detail);
            }
            Err(Refused::Failed(error)) => return Err(error.into()),
        };
        record.set("edits", applied)?;
        let budget = fix::length_budget(item, findings, self.is_tight(item));
        self.accept(record, item, findings, &after, budget)
    }

    /// 改好的译文收不收，收就写回去。定点修改、整块重写、按规则改的都走这里。
    pub fn accept(&mut self, record: &mut Value, item: &Item, findings: &[Finding], after: &str, budget: usize) -> Result<()> {
        let before = item.protected_translated.as_str();
        record.set("before", before)?;
        record.set("length_before", chars(before))?;
        record.set("after", after)?;
        record.set("length_after", chars(after))?;
        if strip(after) == strip(before) {
            return mark(record, "rejected", "unchanged", "edits produced no change");
        }
        if strip(after) == strip(&item.protected_source) {
            return mark(record, "rejected", "same_as_source", "edited text equals the source");
        }
        record.set("length_budget", budget)?;
        if chars(after) > budget {
            let reason = if self.is_tight(item) { "fit_no_growth" } else { "length_budget_exceeded" };
            return mark(record, "rejected", reason, &format!("{} chars > budget {budget}", chars(after)));
        }
        // 先看写回时的校验过不过，再看这一段（连同接续的几块）有没有多出违规。
        let preview = match preview_revision(self.job_root, &self.pages, &item.id, after) {
            Ok(preview) => preview,
            Err(Failure::Refused(refusal)) if refusal.reason == "item_not_translatable" => {
                return mark(record, "skipped", refusal.reason, &refusal.message);
            }
            Err(failure) => return refuse(record, failure),
        };
        let unit: HashSet<String> = preview.unit_ids.into_iter().chain([item.id.clone()]).collect();
        let old = self.pages.iter().filter(|(page, _)| preview.pages.contains_key(page)).map(|(page, items)| (*page, items.clone()));
        let old = fix::violations(&self.check_pages(&old.collect())?, &unit);
        let new = fix::violations(&self.check_pages(&preview.pages)?, &unit);
        let introduced = fix::introduced(&old, &new);
        if !introduced.is_empty() {
            return mark(record, "rejected", "qa_new_violation", &introduced.join(", "));
        }
        let reason = fix::revision_reason(findings, record["note"].as_str().unwrap_or_default());
        let request = revision::Request {
            item_id: &item.id,
            translated_text: after,
            source: "refine",
            reason: &reason,
            scope: "item",
            ..Default::default()
        };
        // 接进渲染时把渲染进程的停止信号传进来：停在写盘中途要原样退回；现在被杀了靠下一次改的时候收拾
        let result = match revise_translation_item(self.job_root, &request, &|| false) {
            Ok(result) => result,
            Err(failure) => return refuse(record, failure),
        };
        if !truthy(&result["changed"]) {
            return mark(record, "skipped", "revision_unchanged", "");
        }
        record.set("revision_id", result["revision"]["revision_id"].clone())?;
        record.set("generation", result["generation"].clone())?;
        let paths = load_translation_manifest(self.dir)?;
        let mut pages = std::mem::take(&mut self.pages);
        for page in preview.pages.keys() {
            if let Some(path) = paths.get(page) {
                pages.insert(*page, retainpdf_py::list(&read_json(path)?)?);
            }
        }
        self.set_pages(pages)?;
        mark(record, "applied", "", "")
    }

    fn check_pages(&self, pages: &Pages) -> Result<Value> {
        let inputs = QaInputs {
            job_root: self.job_root,
            translations_dir: self.dir,
            glossary: &self.user_terms,
            review: &Value::Null,
            review_source: "inline",
            mode: "refine_check",
        };
        Ok(build_translation_qa(pages, inputs)?)
    }

    /// 没译的英文交叉引用（`Eqs. (5) to (7)`、`Section 2.3`）按体例换成中文，不问模型；原文里真有引用才换。
    pub fn fix_references(&mut self, before: &Value) -> Result<Vec<(Finding, Value)>> {
        let label = equation_label(before);
        let ids: Vec<_> = self.scoped().into_iter().map(|item| item.id).collect();
        let mut fixed = Vec::new();
        for id in ids {
            let Some(item) = self.item(&id).cloned() else { continue };
            if source_refs(&item.protected_source)?.is_empty() {
                continue;
            }
            let rewrites = untranslated_ref_rewrites(&item.protected_translated, &label)?;
            let Some((find, replace)) = rewrites.first() else { continue };
            let finding = Finding {
                id: self.ids.next(),
                item_id: item.id.clone(),
                page_number: item.page_number,
                category: "untranslated".into(),
                severity: "minor".into(),
                target_span: strip(find).into(),
                source_span: String::new(),
                explanation: "交叉引用的英文标签没有译".into(),
                suggestion: replace.clone(),
                origin: Origin::Rule,
                qa: Value::Null,
            };
            let findings = [finding];
            let mut record = new_record(&item, &findings);
            record.set("origin", "rule")?;
            let edit = |(find, replace): &(String, String)| object! { "op" => "replace", "find" => find.as_str(), "replace" => replace.as_str() };
            let proposal = Proposal {
                edits: rewrites.iter().map(edit).collect(),
                note: "按体例把没译的英文交叉引用标签换成中文（规则修正，未调用模型）".into(),
            };
            self.try_fix(&mut record, &item, &findings, Some(&proposal))?;
            let [finding] = findings;
            fixed.push((finding, record));
        }
        Ok(fixed)
    }

    // ── 收尾 ────────────────────────────────────────────────────────────────

    /// 改了什么、花了多少、违规多了还是少了。返回改过的块。
    pub fn report_fixes(&mut self, fixes: Vec<Value>, before: &Value, stopped: Option<&str>) -> Result<HashSet<String>> {
        let applied = applied(&fixes);
        self.report.set("fix_summary", report::fixes_summary(&fixes))?;
        self.report.set("fixes", fixes)?;
        self.report.set("token_usage", self.tokens.lock().map(|tokens| tokens.to_json()).unwrap_or_default())?;
        self.report.set("stopped_reason", stopped)?;
        let after = if applied.is_empty() { None } else { Some(self.check("refine_after")?) };
        let after = after.as_ref().unwrap_or(before);
        self.report.set("qa_after", report::qa_summary(after)?)?;
        self.report.set("qa_delta", report::qa_delta(before, after, &applied))?;
        let now = identity(self.dir);
        self.report.get_mut("translation").map_or(Ok(()), |translation| translation.set("after", now))?;
        if stopped.is_some() {
            self.report.set("status", "stopped")?;
        }
        Ok(applied)
    }
}

/// 改成了的块。
pub fn applied(fixes: &[Value]) -> HashSet<String> {
    let done = fixes.iter().filter(|fix| fix["status"].as_str() == Some("applied"));
    done.filter_map(|fix| fix["item_id"].as_str()).map(str::to_owned).collect()
}

/// 编号重复的听后一个。
pub fn by_id(items: &[Item]) -> HashMap<&str, &Item> {
    items.iter().map(|item| (&*item.id, item)).collect()
}

/// 一块的修改记录，还没改时的样子。
pub fn new_record(item: &Item, findings: &[Finding]) -> Value {
    object! {
        "item_id" => item.id.as_str(),
        "page_number" => item.page_number,
        "finding_ids" => findings.iter().map(|finding| finding.id.clone()).collect::<Vec<_>>(),
        "categories" => fix::categories(findings),
        "status" => "skipped",
        "reject_reason" => "",
        "reject_detail" => "",
        "before" => item.protected_translated.as_str(),
        "after" => Value::Null,
        "edits" => array![],
        "note" => "",
        "revision_id" => Value::Null,
        "length_before" => chars(&item.protected_translated),
        "length_after" => Value::Null,
        "length_budget" => Value::Null,
    }
}

pub fn mark(record: &mut Value, status: &str, reason: &str, detail: &str) -> Result<()> {
    record.set("status", status)?;
    record.set("reject_reason", reason)?;
    Ok(record.set("reject_detail", prefix(detail, 500))?)
}

fn refuse(record: &mut Value, failure: Failure) -> Result<()> {
    match failure {
        Failure::Refused(refusal) => {
            let reason = if refusal.outcome == "rejected" { "validation_failed" } else { "revision_conflict" };
            mark(record, "rejected", reason, &refusal.message)
        }
        Failure::Failed(error) => Err(error.into()),
    }
}

/// 译文是哪一次翻出来的。
pub fn identity(dir: &Path) -> Value {
    let checkpoint = load_object(&dir.join(retainpdf_translation_workflow::checkpoint::TRANSLATION_CHECKPOINT_FILE_NAME)).unwrap_or_default();
    let text = |key: &str| retainpdf_py::str_or_empty(&checkpoint[key]).into_owned();
    let generation = Some(&checkpoint["generation"]).filter(|value| retainpdf_py::is_int(value));
    object! { "attempt_id" => text("attempt_id"), "fingerprint" => text("fingerprint"), "generation" => generation.cloned() }
}

/// 全书多数用的叫法：式、方程、公式；没统计到用「式」。
fn equation_label(report: &Value) -> String {
    let mut labels = report["violations"].as_array().unwrap_or_default().iter().filter(|violation| {
        violation["type"].as_str() == Some("ref_label_inconsistent") && violation["evidence"]["ref_kind"].as_str() == Some("equation")
    });
    let label = labels.find_map(|violation| violation["evidence"]["majority_label"].as_str().filter(|label| !label.is_empty()));
    label.unwrap_or("式").into()
}
