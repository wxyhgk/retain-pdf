//! 编辑部（`mode=editorial`）：译好的书多轮修订，设计见 `docs/core/translation/editorial-agents.md`。
//!
//! 按规则改 → 审校挑错、质量检查 → 和术语库打架的交给术语专员 → 主编逐块分流 → 修订改（验收和精修一样）→
//! 审校复核 → 没解决的进下一轮；最后还没解决的列出来给人看。每件事都记进台账，中断以后接着做。
mod chief;
mod ledger;
mod terms;

use crate::ask;
use crate::preparation::{load_term_base, save, TERM_BASE_FILE_NAME};
use crate::refine::chat::{is_over_budget, Chat};
use crate::refine::config::Connection;
use crate::refine::desk::{applied, by_id, identity, mark, new_record, Desk};
use crate::refine::fix::{self, chars};
use crate::refine::report::{self, sorted_counts, stop};
use crate::refine::review::{self, read_rows, Finding, Origin, Stats};
use crate::refine::{fix_payloads, group, is_own_translations, skip};
use chief::{Action, Attempts, Decision, MAX_ROUNDS};
use ledger::Ledger;
use retainpdf_json::{array, object, Object, Value};
use retainpdf_model_client::Result;
use retainpdf_py::unicode::casefold;
use retainpdf_py::{int_or, prefix, str, str_or_empty, strip, truthy, Py};
use retainpdf_translation_core::prompts::EDITORIAL_REWRITE_SYSTEM;
use retainpdf_translation_services::qa::Item;
use std::collections::{BTreeMap, BTreeSet, HashMap, HashSet};
use terms::Ruling;

/// 审校、主编、修订各自同时发几个请求；写回还是一块一块来。小服务商也扛得住（智谱默认只许 5 个）。
const WORKERS: usize = 4;
const REWRITE_BATCH: usize = 4;
const REWRITE_CONTEXT: usize = 160;

/// 还没解决的块，按进来的先后。
struct Open {
    order: Vec<String>,
    issues: HashMap<String, Vec<Finding>>,
}

impl Open {
    fn ids(&self) -> Vec<String> {
        self.order.iter().filter(|id| self.issues.contains_key(*id)).cloned().collect()
    }

    fn add(&mut self, finding: Finding) {
        if !self.issues.contains_key(&finding.item_id) {
            self.order.retain(|id| *id != finding.item_id);
            self.order.push(finding.item_id.clone());
        }
        self.issues.entry(finding.item_id.clone()).or_default().push(finding);
    }
}

struct Chats<'a> {
    reviewer: Option<Chat<'a>>,
    chief: Option<Chat<'a>>,
    /// 局部改、整块重写，也是术语专员。
    fixer: Option<Chat<'a>>,
}

struct Office<'d, 'a> {
    desk: &'d mut Desk<'a>,
    chats: Chats<'a>,
    ledger: Ledger,
    /// 不问模型、按规则改的，连同对应的问题单。
    by_rule: Vec<(Finding, Value)>,
    attempts: HashMap<String, Attempts>,
    decisions: Vec<Decision>,
    /// 交给人的：块号 → 原因。
    escalated: Object,
    rechecked: HashSet<String>,
    recheck_findings: Vec<Finding>,
    is_over_budget: bool,
}

pub fn run(desk: &mut Desk) -> Result<()> {
    if let Some(versions) = desk.report.get_mut("prompt_versions") {
        for (key, version) in [
            ("chief", "editorial_chief.v1"),
            ("rewrite", "editorial_rewrite.v1"),
            ("term_request", "editorial_term_request.v1"),
            ("term_patrol", "editorial_term_patrol.v1"),
        ] {
            versions.set(key, version)?;
        }
    }
    let term_review = load_term_base(desk.dir).map(|base| base["review"].clone()).filter(|review| review.as_object().is_some());
    desk.report.set("editorial", section(term_review))?;
    desk.progress.total = 1;
    desk.progress.max_rounds = MAX_ROUNDS;
    desk.progress.step("prepare", "编辑部：读取译文与质检结果", Value::Null)?;
    let before = desk.open()?;
    if !is_own_translations(desk) {
        desk.note_error("editorial", None, "translations_dir is not <job_root>/translated; nothing written");
        let summary = desk.report["qa_before"].clone();
        return Ok(desk.report.set("qa_after", summary)?);
    }
    let identity = identity(desk.dir);
    let mut ledger = Ledger::open(desk.job_root, &identity)?;
    let is_reviewed = ledger.earlier("review.done").next().is_some();
    if !ledger.is_resumed() {
        let trigger = if desk.config.is_manual { "manual" } else { "auto" };
        let data = object! { "translation" => identity, "mode" => desk.config.mode.as_str(), "trigger" => trigger };
        ledger.append("run.start", "chief", "", &[], data)?;
    }
    put(desk, "resumed", is_reviewed)?;
    put(desk, "run_id", ledger.run_id.as_str())?;
    let chats = connect(desk)?;
    // 接着跑的时候，新问题单的编号接在台账里已有的后面。
    let used = ledger.earlier("issue.open").map(|record| {
        let id = str_or_empty(&record["finding"]["finding_id"]);
        let number = id.rsplit('-').next().filter(|number| retainpdf_py::is_digits(number)).and_then(|number| number.parse().ok());
        number.unwrap_or(0)
    });
    desk.ids.0 = used.max().unwrap_or(0);
    let mut office = Office {
        desk,
        chats,
        ledger,
        by_rule: Vec::new(),
        attempts: HashMap::new(),
        decisions: Vec::new(),
        escalated: Object::new(),
        rechecked: HashSet::new(),
        recheck_findings: Vec::new(),
        is_over_budget: false,
    };
    office.work(&before, is_reviewed)
}

fn section(term_review: Option<Value>) -> Value {
    object! {
        "ledger_path" => ledger::PATH,
        "run_id" => "",
        "resumed" => false,
        "rounds" => 0,
        "max_rounds" => MAX_ROUNDS,
        "decisions" => object! { "total" => 0, "by_action" => Object::new(), "by_source" => Object::new(), "overridden" => 0 },
        "disputes" => array![],
        "term_changes" => array![],
        "term_patrol" => array![],
        "escalated" => array![],
        "term_review" => term_review,
        "models" => Object::new(),
    }
}

fn put(desk: &mut Desk, key: &str, value: impl Into<Value>) -> Result<()> {
    Ok(desk.report.get_mut("editorial").map_or(Ok(()), |section| section.set(key, value))?)
}

fn connect<'a>(desk: &mut Desk<'a>) -> Result<Chats<'a>> {
    let (reviewer, fixer) = desk.config.connections()?;
    // 主编要多想一步：思考设的是「自动」时用中等，用户明说了的照用户的。
    let is_auto = matches!(&*reviewer.thinking, "" | "auto");
    let chief = Connection { thinking: if is_auto { "medium".into() } else { reviewer.thinking.clone() }, ..reviewer.clone() };
    desk.report.set("models", object! { "reviewer" => reviewer.to_json(), "fixer" => fixer.to_json() })?;
    let models = object! { "chief" => chief.to_json(), "rewriter" => fixer.to_json(), "terminologist" => fixer.to_json() };
    put(desk, "models", models)?;
    Ok(Chats { reviewer: desk.chat(&reviewer), chief: desk.chat(&chief), fixer: desk.chat(&fixer) })
}

impl Office<'_, '_> {
    fn work(&mut self, before: &Value, is_reviewed: bool) -> Result<()> {
        for (finding, mut record) in self.desk.fix_references(before)? {
            self.log_rule_fix(&finding, &record, "rules")?;
            record.set("action", Action::Patch.as_str())?;
            self.by_rule.push((finding, record));
        }
        let mut current = before.clone();
        if self.by_rule.iter().any(|(_, record)| is_applied(record)) {
            current = self.desk.check("refine_before")?;
        }

        let scoped = self.desk.scoped();
        let max_items = self.desk.config.max_items;
        let is_capped = max_items > 0 && scoped.len() > max_items;
        let candidates = if is_capped { &scoped[..max_items] } else { &scoped };
        let mut stats = Stats { candidates: scoped.len(), ..Default::default() };
        let mut reviewed = HashSet::new();
        let (findings, stopped) = if is_reviewed {
            (self.earlier_review(&mut stats, &mut reviewed)?, None)
        } else {
            self.first_review(candidates, &current, &mut stats, &mut reviewed)?
        };
        let stopped = stopped.or(is_capped.then_some(stop::MAX_ITEMS));

        // 争议要在收质量检查的问题之前定：术语库改了，检查就该按新译法判。
        let desk = &*self.desk;
        let (mut kept, mut disputes) = terms::split_disputes(findings.clone(), |id| desk.item(id).cloned(), &desk.locked_terms)?;
        if self.settle_disputes(&mut disputes, &findings)? {
            current = self.reload_terms()?;
        }
        put(self.desk, "disputes", disputes.clone())?;
        if self.patrol(&current)? {
            current = self.reload_terms()?;
        }
        let from_qa = review::from_qa(&current, &by_id(candidates), &mut self.desk.ids);
        for finding in &from_qa {
            self.open_issue(finding, "qa", Value::Null)?;
        }
        kept.extend(from_qa);
        let mut all: Vec<_> = self.by_rule.iter().map(|(finding, _)| finding).chain(&kept).cloned().collect();
        self.desk.sort_findings(&mut all);
        self.desk.report_review(&stats, &all, &scoped, &reviewed)?;

        let is_open = |finding: &&Finding| finding.is_fixable() && self.desk.item(&finding.item_id).is_some();
        let (order, issues) = group(kept.iter().filter(is_open));
        let mut open = Open { order, issues };
        self.resume_attempts(&mut open);
        for (id, _) in self.escalated.iter() {
            open.issues.remove(id);
        }
        self.is_over_budget = stopped == Some(stop::MAX_TOKENS);
        let mut fixes: Vec<_> = self.by_rule.iter().map(|(_, record)| record.clone()).collect();
        let mut round = 0;
        while !open.issues.is_empty() && round < MAX_ROUNDS && !self.is_over_budget {
            round += 1;
            self.desk.progress.round = round;
            fixes.extend(self.round(round, &mut open)?);
        }
        let stopped = if self.is_over_budget { Some(stop::MAX_TOKENS) } else { stopped };
        self.escalate_rest(&open);
        all.extend(self.recheck_findings.iter().cloned());
        let escalated = self.report_escalated(&all)?;
        self.report_rounds(round, &all)?;
        let count = self.desk.report_fixes(fixes, before, stopped)?.len();
        let data = object! {
            "status" => self.desk.report["status"].clone(),
            "applied" => count,
            "escalated" => escalated,
            "disputes" => disputes.len(),
            "rounds" => round,
            "tokens" => self.desk.report["token_usage"]["total_tokens"].clone(),
        };
        Ok(self.ledger.append("run.end", "chief", "", &[], data)?)
    }

    fn open_issue(&mut self, finding: &Finding, from: &str, extra: Value) -> Result<()> {
        let mut data = object! { "finding" => finding.to_json() };
        for (key, value) in extra.as_object().into_iter().flat_map(Object::iter) {
            data.set(key, value.clone())?;
        }
        Ok(self.ledger.append("issue.open", from, "chief", std::slice::from_ref(&finding.item_id), data)?)
    }

    /// 按规则改的一处：问题单和结果一起记。
    fn log_rule_fix(&mut self, finding: &Finding, record: &Value, from: &str) -> Result<()> {
        self.open_issue(finding, from, Value::Null)?;
        let data = object! {
            "action" => "rule",
            "status" => record["status"].clone(),
            "reason" => record["reject_reason"].clone(),
            "revision_id" => record["revision_id"].clone(),
            "round" => 0,
        };
        Ok(self.ledger.append("issue.resolve", "rules", "", std::slice::from_ref(&finding.item_id), data)?)
    }

    // ── 审校 ────────────────────────────────────────────────────────────────

    /// 上次已经审完了，从台账取回问题单。
    fn earlier_review(&self, stats: &mut Stats, reviewed: &mut HashSet<String>) -> Result<Vec<Finding>> {
        if let Some(done) = self.ledger.earlier("review.done").next_back() {
            stats.reviewed = int_or(&done["reviewed_item_count"], 0)?.as_i64().unwrap_or(0);
            stats.batches = int_or(&done["batch_count"], 0)?.as_i64().unwrap_or(0);
            reviewed.extend(done["reviewed_item_ids"].as_array().unwrap_or_default().iter().map(|id| str(id).into_owned()));
        }
        let rows = self.ledger.earlier("issue.open").map(|record| &record["finding"]);
        rows.filter(|row| row["origin"].as_str() == Some("review"))
            .map(|row| {
                let text = |key: &str| str_or_empty(&row[key]).into_owned();
                Ok(Finding {
                    id: text("finding_id"),
                    item_id: text("item_id"),
                    page_number: int_or(&row["page_number"], 0)?.as_i64().unwrap_or(0),
                    category: text("category"),
                    severity: text("severity"),
                    target_span: text("target_span"),
                    source_span: text("source_span"),
                    explanation: text("explanation"),
                    suggestion: text("suggestion"),
                    origin: Origin::Review,
                    qa: Value::Null,
                })
            })
            .collect()
    }

    fn first_review(
        &mut self, candidates: &[Item], current: &Value, stats: &mut Stats, reviewed: &mut HashSet<String>,
    ) -> Result<(Vec<Finding>, Option<&'static str>)> {
        let count = candidates.len();
        let message = format!("编辑部：审校开始挑错（{count} 块）");
        self.desk.progress.transition("review", &message, object! { "candidate_items" => count })?;
        let flags = review::flags_by_item(current);
        let chat = self.chats.reviewer.as_ref();
        let (findings, mut stopped) = self.desk.review(chat, candidates, &flags, stats, reviewed, WORKERS)?;
        if chat.is_none() && !candidates.is_empty() {
            stopped = Some(stop::NO_MODEL);
        }
        for finding in &findings {
            self.open_issue(finding, "reviewer", Value::Null)?;
        }
        if stopped.is_none() {
            let ids: BTreeSet<_> = reviewed.iter().cloned().collect();
            let data = object! {
                "reviewed_item_count" => stats.reviewed,
                "batch_count" => stats.batches,
                "reviewed_item_ids" => ids.into_iter().collect::<Vec<_>>(),
            };
            self.ledger.append("review.done", "reviewer", "chief", &[], data)?;
        }
        Ok((findings, stopped))
    }

    /// 改过的块让审校再看一遍，只要该修的；和术语库打架的这次已经定过了，不要。
    fn recheck(&mut self, ids: &[String], round: usize) -> Result<Vec<Finding>> {
        let Some(chat) = &self.chats.reviewer else { return Ok(Vec::new()) };
        let items: Vec<_> = ids.iter().filter_map(|id| self.desk.item(id).cloned()).collect();
        let message = format!("编辑部：审校复核第 {round} 轮改过的 {} 块", items.len());
        self.desk.progress.transition("recheck", &message, object! { "round" => round })?;
        let (mut stats, flags) = (Stats::default(), HashMap::new());
        let (findings, stopped) = self.desk.review(Some(chat), &items, &flags, &mut stats, &mut self.rechecked, WORKERS)?;
        self.is_over_budget |= stopped == Some(stop::MAX_TOKENS);
        let desk = &*self.desk;
        let (mut findings, _) = terms::split_disputes(findings, |id| desk.item(id).cloned(), &desk.locked_terms)?;
        findings.retain(Finding::is_fixable);
        for finding in &findings {
            self.open_issue(finding, "reviewer", object! { "recheck_round" => round })?;
        }
        self.recheck_findings.extend(findings.iter().cloned());
        Ok(findings)
    }

    // ── 术语专员 ────────────────────────────────────────────────────────────

    /// 问一遍；哪批没问成，那批的词就没有意见。`batch` 是记错误时批号前面的字。
    fn ask_terminologist(
        &mut self, messages: Vec<[Value; 2]>, message: impl Fn(usize, usize) -> String, batch: &str,
    ) -> Result<HashMap<String, terms::Proposal>> {
        let mut proposals = HashMap::new();
        let Some(chat) = &self.chats.fixer else { return Ok(proposals) };
        let total = messages.len();
        self.desk.progress.total += total;
        let answers = chat.request_all("terms", &messages, WORKERS, |done| {
            self.desk.progress.batch("terms", &message(done, total), done, total)
        })?;
        for (at, answer) in answers.into_iter().enumerate() {
            match answer.and_then(|answer| terms::read(&answer)) {
                Ok(found) => proposals.extend(found),
                Err(error) => self.desk.note_failure("terms", format!("{batch}{}", at + 1), &error),
            }
        }
        Ok(proposals)
    }

    /// 定审校和术语库的争议，改了的全书按规则统一。返回术语库改没改；`disputes` 里填上怎么定的。
    fn settle_disputes(&mut self, disputes: &mut [Value], findings: &[Finding]) -> Result<bool> {
        if disputes.is_empty() {
            return Ok(false);
        }
        let mut base = load_term_base(self.desk.dir).unwrap_or_default();
        let by_id: HashMap<_, _> = findings.iter().map(|finding| (&*finding.id, finding)).collect();
        let desk = &*self.desk;
        let requests = terms::requests(disputes, |id| by_id.get(id).copied(), |id| desk.item(id).cloned(), &mut base);
        for request in &requests {
            self.ledger.append("term.change_request", "reviewer", "terminologist", &request.items, request.payload.clone())?;
        }
        let payloads: Vec<_> = requests.iter().map(|request| request.payload.clone()).collect();
        let messages = payloads.chunks(terms::REQUEST_BATCH).map(terms::request_messages).collect();
        let message = |done, total| format!("编辑部：术语专员裁决改动申请 {done}/{total} 批");
        let proposals = self.ask_terminologist(messages, message, "")?;
        let (mut rulings, mut changes) = (HashMap::new(), Vec::new());
        for request in &requests {
            let key = casefold(&request.source);
            let ruling = match &self.chats.fixer {
                None => Ruling::new("escalate", "术语专员模型不可用"),
                Some(_) => terms::settle_request(request, proposals.get(&key)),
            };
            let data = object! {
                "term_source" => request.source.as_str(),
                "ruling" => ruling.decision,
                "target" => ruling.target.as_str(),
                "reason" => ruling.reason.as_str(),
            };
            self.ledger.append("term.decision", "terminologist", "chief", &request.items, data)?;
            if ruling.decision == "change_term_base" {
                for mut change in terms::change(&mut base, &request.source, &ruling.target, &ruling.reason, &self.ledger.run_id)? {
                    let is_own = change["source"].as_str() == Some(&request.source);
                    change.set("reason", if is_own { ruling.reason.as_str() } else { "随短词条一致化" })?;
                    changes.push(change);
                }
            }
            rulings.insert(key, ruling);
        }
        for dispute in disputes {
            let [id, source, current] = ["item_id", "term_source", "term_target"].map(|key| str(&dispute[key]).into_owned());
            let kept = Ruling::new("keep_term_base", "用户术语表或不可改的条目，维持");
            let ruling = rulings.get(&casefold(&source)).unwrap_or(&kept);
            dispute.set("ruling", ruling.decision)?;
            for (key, text) in [("new_target", &ruling.target), ("reason", &ruling.reason)] {
                if !text.is_empty() {
                    dispute.set(key, text.as_str())?;
                }
            }
            if ruling.decision == "escalate" && !self.escalated.contains_key(&id) {
                self.escalated.insert(id.as_str(), format!("术语有争议，需要人定：{source}（现译「{current}」）"));
            }
            self.ledger.append("dispute", "reviewer", "terminologist", &[id], dispute.clone())?;
        }
        if changes.is_empty() {
            return Ok(false);
        }
        save(&self.desk.dir.join(TERM_BASE_FILE_NAME), &base)?;
        for change in &mut changes {
            let [source, from, to] = ["source", "from", "to"].map(|key| str(&change[key]).into_owned());
            let explanation = format!("术语表把「{source}」改为「{to}」，按规则统一（原「{from}」）");
            let applied = self.unify([&source, &from, &to], &explanation, |item| {
                terms::replace_target(&item.protected_source, &item.protected_translated, change)
            })?;
            change.set("applied_item_ids", applied)?;
        }
        put(self.desk, "term_changes", changes)?;
        Ok(true)
    }

    /// 同一个英文词有的地方保留、有的地方译掉了，由术语专员定全书怎么统一。返回术语库改没改、译文改没改。
    ///
    /// 定了译成中文的，留着英文的地方在这里换掉；定了保留原文的，译掉的地方由质量检查按新术语库报出来，走后面的流程。
    fn patrol(&mut self, report: &Value) -> Result<bool> {
        let requests = terms::patrol_requests(report, |id| self.desk.item(id).cloned())?;
        if requests.is_empty() || self.chats.fixer.is_none() {
            return Ok(false);
        }
        let messages = requests.chunks(terms::PATROL_BATCH).map(terms::patrol_messages).collect();
        let message = |done, total| format!("编辑部：术语专员巡检 {done}/{total} 批");
        let proposals = self.ask_terminologist(messages, message, "patrol.")?;
        let blank = || object! { "schema" => "term_base_v1", "schema_version" => 1, "terms" => array![] };
        let mut base = load_term_base(self.desk.dir).unwrap_or_else(blank);
        let (mut rulings, mut is_changed) = (Vec::new(), false);
        for request in &requests {
            let source = str(&request["term_source"]).into_owned();
            let ruling = terms::settle_patrol(&source, proposals.get(&casefold(&source)));
            let data = object! {
                "patrol" => true,
                "term_source" => source.as_str(),
                "ruling" => ruling.decision,
                "target" => ruling.target.as_str(),
                "reason" => ruling.reason.as_str(),
            };
            self.ledger.append("term.decision", "terminologist", "chief", &[], data)?;
            is_changed |= ruling.decision != "leave" && terms::add(&mut base, &source, &ruling, &self.ledger.run_id);
            rulings.push((source, ruling));
        }
        if is_changed {
            save(&self.desk.dir.join(TERM_BASE_FILE_NAME), &base)?;
        }
        let count = self.by_rule.len();
        let mut rows = Vec::new();
        for (source, ruling) in rulings {
            let target = ruling.target.as_str();
            let applied = if ruling.decision == "translate" {
                let explanation = format!("术语专员定「{source}」全书统一译为「{target}」，按规则统一");
                let key = casefold(&source);
                self.unify([&source, &source, target], &explanation, |item| {
                    let is_there = casefold(&item.protected_source).contains(&key);
                    Ok(if is_there { terms::replace_english(&item.protected_translated, &source, target)? } else { None })
                })?
            } else {
                Vec::new()
            };
            rows.push(object! {
                "source" => source,
                "decision" => ruling.decision,
                "target" => target,
                "reason" => ruling.reason.as_str(),
                "applied_item_ids" => applied,
            });
        }
        put(self.desk, "term_patrol", rows)?;
        Ok(is_changed || self.by_rule.len() > count)
    }

    /// 全书按规则换一个词，不问模型，验收和修订一样。`term` 是（原文，译文里要换的，换成的）。返回改成了的块。
    fn unify(
        &mut self, [source, from, to]: [&str; 3], explanation: &str, replace: impl Fn(&Item) -> Result<Option<String>>,
    ) -> Result<Vec<String>> {
        let ids: Vec<_> = self.desk.items.iter().filter(|item| item.is_checked()).map(|item| item.id.clone()).collect();
        let mut applied = Vec::new();
        for id in ids {
            let Some(item) = self.desk.item(&id).cloned() else { continue };
            let Some(after) = replace(&item)? else { continue };
            let findings = [Finding {
                id: self.desk.ids.next(),
                item_id: item.id.clone(),
                page_number: item.page_number,
                category: "terminology".into(),
                severity: "minor".into(),
                target_span: from.into(),
                source_span: source.into(),
                explanation: explanation.into(),
                suggestion: to.into(),
                origin: Origin::Rule,
                qa: Value::Null,
            }];
            let mut record = new_record(&item, &findings);
            record.set("origin", "rule")?;
            record.set("action", Action::Patch.as_str())?;
            record.set("note", "按术语表统一（规则修正，未调用模型）")?;
            let is_tight = self.desk.is_tight(&item);
            let budget = fix::length_budget(&item, &findings, is_tight).max(if is_tight { 0 } else { chars(&after) });
            self.desk.accept(&mut record, &item, &findings, &after, budget)?;
            let [finding] = findings;
            self.log_rule_fix(&finding, &record, "terminologist")?;
            if is_applied(&record) {
                applied.push(id);
            }
            self.by_rule.push((finding, record));
        }
        Ok(applied)
    }

    fn reload_terms(&mut self) -> Result<Value> {
        self.desk.load_terms()?;
        self.desk.check("refine_before")
    }

    // ── 一轮 ────────────────────────────────────────────────────────────────

    /// 上次改成了的不再处理，没改成的算进次数。
    fn resume_attempts(&mut self, open: &mut Open) {
        self.attempts = open.order.iter().map(|id| (id.clone(), Attempts::default())).collect();
        for record in self.ledger.earlier("issue.resolve") {
            let [action, status, reason] = ["action", "status", "reason"].map(|key| str_or_empty(&record[key]));
            for id in record["refs"].as_array().unwrap_or_default().iter().filter_map(Value::as_str) {
                let Some(attempts) = self.attempts.get_mut(id).filter(|_| matches!(&*action, "patch" | "rewrite")) else { continue };
                if status == "applied" {
                    open.issues.remove(id);
                } else {
                    attempts.record(&action, &status, &reason);
                }
            }
        }
    }

    fn round(&mut self, round: usize, open: &mut Open) -> Result<Vec<Value>> {
        let message = format!("编辑部：第 {round} 轮，主编分流 {} 块", open.issues.len());
        self.desk.progress.transition("chief", &message, object! { "round" => round })?;
        let decisions = self.triage(open, round)?;
        let (mut patches, mut rewrites, mut notes) = (Vec::new(), Vec::new(), HashMap::new());
        for decision in decisions {
            let id = decision.item_id.clone();
            let mut data = decision.to_json();
            data.set("round", round)?;
            self.ledger.append("decision", "chief", "reviser", std::slice::from_ref(&id), data)?;
            notes.insert(id.clone(), decision.note.clone());
            match decision.action {
                Action::Patch => patches.push(id),
                Action::Rewrite => rewrites.push(id),
                Action::Keep => {
                    let reason = decision.reason.as_str();
                    let data = object! { "action" => "keep", "status" => "kept", "reason" => reason, "round" => round };
                    open.issues.remove(&id);
                    self.ledger.append("issue.resolve", "chief", "", &[id], data)?;
                }
                Action::Escalate => {
                    open.issues.remove(&id);
                    let reason = if decision.reason.is_empty() { "主编交给人处理" } else { &decision.reason };
                    self.escalated.insert(id, reason);
                }
            }
            self.decisions.push(decision);
        }
        let mut records = Vec::new();
        for (action, ids) in [(Action::Patch, patches), (Action::Rewrite, rewrites)] {
            let own = self.revise(action, &ids, &open.issues, &notes, round)?;
            records.extend(own.into_iter().map(|record| (action, record)));
        }
        let mut done = Vec::with_capacity(records.len());
        for (action, mut record) in records {
            record.set("action", action.as_str())?;
            record.set("round", round)?;
            let [id, status, reason] = ["item_id", "status", "reject_reason"].map(|key| str(&record[key]).into_owned());
            self.attempts.entry(id.clone()).or_default().record(action.as_str(), &status, &reason);
            let data = object! {
                "action" => action.as_str(),
                "status" => status,
                "reason" => reason,
                "detail" => record["reject_detail"].clone(),
                "revision_id" => record["revision_id"].clone(),
                "round" => round,
            };
            self.ledger.append("issue.resolve", "reviser", "chief", &[id], data)?;
            done.push(record);
        }
        let mut changed: Vec<_> = applied(&done).into_iter().collect();
        if changed.is_empty() {
            return Ok(done);
        }
        let now = self.desk.check("refine_check")?;
        for id in &changed {
            let left = open.issues.remove(id).map(|findings| still_open(findings, &now, id)).filter(|left| !left.is_empty());
            if let Some(left) = left {
                open.issues.insert(id.clone(), left);
            }
        }
        if !self.is_over_budget {
            changed.sort_by_key(|id| self.desk.order(id));
            for finding in self.recheck(&changed, round)? {
                let id = finding.item_id.clone();
                self.attempts.entry(id.clone()).or_default();
                if round < MAX_ROUNDS {
                    open.add(finding);
                    continue;
                }
                // 最后一轮新发现的来不及改了。
                open.issues.remove(&id);
                if !self.escalated.contains_key(&id) {
                    let reason = format!("改过之后审校复核仍发现问题：{}", prefix(&finding.explanation, 80));
                    self.escalated.insert(id, reason);
                }
            }
        }
        Ok(done)
    }

    /// 主编逐块定怎么办。只有一条路可走的不问。
    fn triage(&mut self, open: &Open, round: usize) -> Result<Vec<Decision>> {
        let ids = open.ids();
        let mut asked = Vec::new();
        let mut frames = Vec::with_capacity(ids.len());
        for id in &ids {
            let (findings, attempts) = (&open.issues[id], &self.attempts[id]);
            let (allowed, default) = chief::allowed(findings, attempts);
            if let Some(item) = self.desk.item(id).filter(|_| allowed.len() > 1) {
                asked.push(chief::item_payload(item, findings, attempts, &allowed, default));
            }
            frames.push((allowed, default));
        }
        let (mut proposals, mut failed) = (HashMap::new(), HashMap::new());
        let batches: Vec<_> = asked.chunks(chief::BATCH_SIZE).collect();
        let total = batches.len();
        self.desk.progress.total += total;
        let mut fail = |batch: &[Value], reason| failed.extend(batch.iter().map(|item| (str(&item["item_id"]).into_owned(), reason)));
        if let Some(chat) = &self.chats.chief {
            let messages: Vec<_> = batches.iter().map(|batch| chief::messages(batch)).collect();
            let answers = chat.request_all("chief", &messages, WORKERS, |done| {
                self.desk.progress.batch("chief", &format!("编辑部：主编第 {round} 轮分流 {done}/{total} 批"), done, total)
            })?;
            for (at, (batch, answer)) in batches.iter().zip(answers).enumerate() {
                match answer.and_then(|answer| chief::read(&answer)) {
                    Ok(found) => proposals.extend(found),
                    Err(error) if is_over_budget(&error) => {
                        self.is_over_budget = true;
                        fail(batch, "token 预算用完，按规则默认处理");
                    }
                    Err(error) => {
                        self.desk.note_failure("chief", format!("{round}.{}", at + 1), &error);
                        fail(batch, "主编请求失败，按规则默认处理");
                    }
                }
            }
        } else {
            fail(&asked, "主编模型不可用，按规则默认处理");
        }
        let settle = |(id, (allowed, default)): (&String, (Vec<Action>, Action))| match proposals.get(id) {
            _ if allowed.len() == 1 => Decision::by_rule(id, default, "只剩这一个动作可选"),
            Some(proposal) => Decision::settle(id, proposal, &allowed, default),
            None => Decision::by_rule(id, default, failed.get(id).copied().unwrap_or("主编没有给出决定，按规则默认处理")),
        };
        Ok(ids.iter().zip(frames).map(settle).collect())
    }

    /// 修订：各批一起问，回来以后按次序逐块验收、写回。
    fn revise(
        &mut self, action: Action, ids: &[String], issues: &HashMap<String, Vec<Finding>>, notes: &HashMap<String, String>, round: usize,
    ) -> Result<Vec<Value>> {
        let (phase, size, label) = match action {
            Action::Patch => ("fix", fix::BATCH_SIZE, "局部修改"),
            _ => ("rewrite", REWRITE_BATCH, "整块重写"),
        };
        let items: Vec<_> = ids.iter().filter_map(|id| self.desk.item(id).cloned()).collect();
        let batches: Vec<_> = items.chunks(size).collect();
        let total = batches.len();
        self.desk.progress.total += total;
        let blank = |batch: &[Item]| batch.iter().map(|item| new_record(item, &issues[&item.id])).collect::<Vec<_>>();
        let mut records = Vec::new();
        let Some(chat) = &self.chats.fixer else {
            skip(&mut records, blank(&items), "llm_unavailable")?;
            return Ok(records);
        };
        let mut messages = Vec::with_capacity(total);
        for batch in &batches {
            messages.push(match action {
                Action::Patch => {
                    let mut payloads = fix_payloads(self.desk, batch, issues)?;
                    for (item, payload) in batch.iter().zip(&mut payloads) {
                        if let Some(note) = notes.get(&item.id).filter(|note| !note.is_empty()) {
                            payload.set("note", note.as_str())?;
                        }
                    }
                    fix::messages(payloads)
                }
                _ => self.rewrite_messages(batch, issues, notes)?,
            });
        }
        let answers = chat.request_all(phase, &messages, WORKERS, |done| {
            self.desk.progress.batch(phase, &format!("编辑部：第 {round} 轮{label} {done}/{total} 批"), done, total)
        })?;
        for (at, (batch, answer)) in batches.into_iter().zip(answers).enumerate() {
            let proposals = answer.and_then(|answer| match action {
                Action::Patch => fix::read(&answer).map(Proposals::Patch),
                _ => read_rewrites(&answer).map(Proposals::Rewrite),
            });
            let proposals = match proposals {
                Ok(proposals) => proposals,
                Err(error) if is_over_budget(&error) => {
                    self.is_over_budget = true;
                    skip(&mut records, blank(batch), "budget_exhausted")?;
                    continue;
                }
                Err(error) => {
                    self.desk.note_failure(phase, format!("{round}.{}", at + 1), &error);
                    skip(&mut records, blank(batch), "llm_error")?;
                    continue;
                }
            };
            for (asked, mut record) in batch.iter().zip(blank(batch)) {
                // 同一批前面的块写回以后，接续的块可能也变了，按现在的来；长度上限照问的时候说的。
                let Some(item) = self.desk.item(&asked.id).cloned() else { continue };
                let findings = &issues[&item.id];
                match &proposals {
                    Proposals::Patch(proposals) => self.desk.try_fix(&mut record, &item, findings, proposals.get(&item.id))?,
                    Proposals::Rewrite(proposals) => match proposals.get(&item.id) {
                        None => mark(&mut record, "skipped", "model_returned_no_edit", "")?,
                        Some((text, note)) => {
                            record.set("note", note.as_str())?;
                            let budget = rewrite_budget(asked, findings, self.desk.is_tight(asked));
                            self.desk.accept(&mut record, &item, findings, text, budget)?;
                        }
                    },
                }
                records.push(record);
            }
        }
        Ok(records)
    }

    fn rewrite_messages(
        &self, batch: &[Item], issues: &HashMap<String, Vec<Finding>>, notes: &HashMap<String, String>,
    ) -> Result<[Value; 2]> {
        let neighbors = self.desk.neighbors();
        let mut payloads = Vec::with_capacity(batch.len());
        for item in batch {
            let (before, after) = neighbors.get(&*item.id).copied().unwrap_or_default();
            let (before, after) = (before.map_or("", |item| &item.protected_translated), after.map_or("", |item| &item.protected_translated));
            let shown = ["category", "severity", "explanation", "target_span", "source_span", "suggestion"];
            let terms = review::locked_terms(&self.desk.locked_terms, &item.protected_source)?;
            let findings = &issues[&item.id];
            payloads.push(object! {
                "item_id" => item.id.as_str(),
                "source" => item.protected_source.as_str(),
                "translation" => item.protected_translated.as_str(),
                "issues" => findings.iter().map(|finding| finding.shown(&shown)).collect::<Vec<_>>(),
                "note" => notes.get(&item.id).map_or("", String::as_str),
                "locked_terms" => review::terms_json(&terms),
                "context_before" => before.chars().skip(chars(before).saturating_sub(REWRITE_CONTEXT)).collect::<String>(),
                "context_after" => prefix(after, REWRITE_CONTEXT),
                "max_chars" => rewrite_budget(item, findings, self.desk.is_tight(item)),
            });
        }
        let style = &self.desk.style_notes;
        let style = if style.is_empty() { String::new() } else { format!("\n\n本书风格要点：\n{style}") };
        Ok(ask::messages(&format!("{EDITORIAL_REWRITE_SYSTEM}{style}"), &object! { "items" => payloads }))
    }

    // ── 报告 ────────────────────────────────────────────────────────────────

    /// 几轮下来还没解决的交给人。
    fn escalate_rest(&mut self, open: &Open) {
        for id in open.ids() {
            let reason = if self.is_over_budget {
                "token 预算用完，没来得及处理".into()
            } else if self.chats.fixer.is_none() {
                "修订模型不可用".into()
            } else if chief::allowed(&open.issues[&id], &self.attempts[&id]).1 == Action::Escalate {
                "达到修改次数上限，仍未解决".into()
            } else {
                format!("{MAX_ROUNDS} 轮后仍未解决")
            };
            self.escalated.insert(id, reason);
        }
    }

    /// 返回交给人的有几块。
    fn report_escalated(&mut self, all: &[Finding]) -> Result<usize> {
        let mut rows = Vec::new();
        for (id, reason) in self.escalated.iter() {
            let own: Vec<_> = all.iter().filter(|finding| finding.item_id == id).collect();
            let row = object! {
                "item_id" => id,
                "page_number" => self.desk.item(id).map_or(0, |item| item.page_number),
                "reason" => reason.clone(),
                "finding_ids" => own.iter().map(|finding| finding.id.clone()).collect::<Vec<_>>(),
                "categories" => fix::categories(own.iter().copied()),
                "attempts" => self.attempts.get(id).map(|attempts| attempts.history.clone()).unwrap_or_default(),
            };
            rows.push(((self.desk.order(id), id.to_owned()), row));
            self.ledger.append("issue.escalate", "chief", "human", &[id.to_owned()], object! { "reason" => reason.clone() })?;
        }
        rows.sort_by(|left, right| left.0.cmp(&right.0));
        let count = rows.len();
        put(self.desk, "escalated", rows.into_iter().map(|(_, row)| row).collect::<Vec<_>>())?;
        Ok(count)
    }

    fn report_rounds(&mut self, rounds: usize, all: &[Finding]) -> Result<()> {
        let count = |name: fn(&Decision) -> &'static str| {
            let mut counts = BTreeMap::new();
            self.decisions.iter().for_each(|decision| *counts.entry(name(decision)).or_default() += 1);
            sorted_counts(counts)
        };
        let decisions = object! {
            "total" => self.decisions.len(),
            "by_action" => count(|decision| decision.action.as_str()),
            "by_source" => count(Decision::source),
            "overridden" => self.decisions.iter().filter(|decision| decision.is_overridden).count(),
        };
        put(self.desk, "rounds", rounds)?;
        put(self.desk, "decisions", decisions)?;
        if !self.recheck_findings.is_empty() {
            let rows: Vec<_> = all.iter().map(Finding::to_json).collect();
            if let Some(review) = self.desk.report.get_mut("review") {
                review.set("summary", report::findings_summary(&rows))?;
                review.set("findings", rows)?;
            }
        }
        let recheck = object! { "item_count" => self.rechecked.len(), "finding_count" => self.recheck_findings.len() };
        put(self.desk, "recheck", recheck)
    }
}

/// 修订模型的回答：块号 → 几处修改，或者（整块译文，说明）。
enum Proposals {
    Patch(HashMap<String, fix::Proposal>),
    Rewrite(HashMap<String, (String, String)>),
}

fn read_rewrites(answer: &str) -> Result<HashMap<String, (String, String)>> {
    let mut rewrites = HashMap::new();
    for row in read_rows(answer, "rewrites", "rewrite response has no rewrites list")? {
        let id = strip(&str_or_empty(&row["item_id"])).to_owned();
        let text = str_or_empty(&row["translation"]);
        if !id.is_empty() && !strip(&text).is_empty() && !rewrites.contains_key(&id) {
            let note = str_or_empty(&row["note"]);
            rewrites.insert(id, (text.into_owned(), prefix(strip(&note), 200).to_owned()));
        }
    }
    Ok(rewrites)
}

/// 整块重写最多多少字：比局部改宽，补漏译的至少放到原文那么长。
fn rewrite_budget(item: &Item, findings: &[Finding], is_tight: bool) -> usize {
    let patch = fix::length_budget(item, findings, is_tight);
    if is_tight {
        return patch;
    }
    let source = chars(&item.protected_source);
    let budget = fix::stretched(chars(&item.protected_translated)) + source / 4;
    budget.max(patch).max(if fix::needs_growth(findings) { source } else { 0 })
}

fn is_applied(record: &Value) -> bool {
    record["status"].as_str() == Some("applied")
}

/// 改过的块：审校提的算解决了；质量检查报的，改后的报告里还有同样的就没解决。
fn still_open(findings: Vec<Finding>, report: &Value, id: &str) -> Vec<Finding> {
    let key = |row: &Value| (str(&row["check"]).into_owned(), str(&row["type"]).into_owned());
    let violations = report["violations"].as_array().unwrap_or_default().iter();
    let left: HashSet<_> = violations.filter(|violation| str(&violation["location"]["item_id"]) == id).map(key).collect();
    findings.into_iter().filter(|finding| truthy(&finding.qa) && left.contains(&key(&finding.qa))).collect()
}
