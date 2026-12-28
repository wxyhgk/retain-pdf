//! 开翻前的几步，每个引擎都要走：每页的译文文件摆好、断开的段落连上、每块翻不翻定好。
//!
//! 整本翻的调 [`Run::prepare_book`]；边 OCR 边翻的每来一批页，自己按顺序调 [`Plan`] 上的几步。
use crate::checkpoint::{Changes, Phase};
use crate::engine::{Plan, Run};
use crate::pages::{load_pages, save_all, PagePaths};
use crate::{page_policies, review_memo};
use retainpdf_json::{array, object, Object, Value};
use retainpdf_model_client::{schemas, structured, Call, Result};
use retainpdf_stage_base::events::Event;
use retainpdf_stage_base::log;
use retainpdf_translation_core::orchestration::{finalize_orchestration_metadata, refresh_pages};
use retainpdf_translation_core::payload::flat;
use retainpdf_translation_core::Pages;
use retainpdf_translation_services::context::annotate_context_windows;
use retainpdf_translation_services::continuation::{ContinuationReview, Decisions, PairBatch};
use std::collections::HashMap;
use std::time::{Duration, Instant};

/// 隔一会儿才报一次进度：只看规则的步骤 0.1 秒能做完几十页，每页都报会把事件刷满。
///
/// 从建好那一刻算起，所以很快做完的一步只有开头、结尾两条，那两条由调用方自己报。
pub struct Throttle(Instant);

impl Default for Throttle {
    fn default() -> Self {
        Self(Instant::now())
    }
}

impl Throttle {
    const INTERVAL: Duration = Duration::from_secs(1);

    /// 到点了，可以报。
    pub fn is_due(&mut self) -> bool {
        let is_due = self.0.elapsed() >= Self::INTERVAL;
        if is_due {
            self.0 = Instant::now();
        }
        is_due
    }
}

fn step<'a>(stage: &'a str, message: &'a str) -> Event<'a> {
    Event { stage, substage: stage, message, ..Default::default() }
}

fn progress<'a>(stage: &'a str, message: &'a str, current: usize, total: usize) -> Event<'a> {
    Event { progress_current: Some(current as i64), progress_total: Some(total as i64), ..step(stage, message) }
}

fn fields(value: Value) -> Object {
    value.as_object().cloned().unwrap_or_default()
}

impl Plan<'_> {
    /// 不问模型就能定的连接。
    pub fn join_continuations(&self, book: &mut Pages, paths: &PagePaths) -> Result<()> {
        let started = Instant::now();
        page_policies::join_continuations(book, paths)?;
        self.shared.events.stage_progress(Event {
            elapsed_ms: Some(started.elapsed().as_millis() as i64),
            payload: fields(object! { "page_count" => book.len() as i64 }),
            ..step("continuation_review", "初始连续段整理完成")
        })?;
        log!("book: initial continuation pass in {:.2}s", started.elapsed().as_secs_f64());
        Ok(())
    }

    /// 拿不准的问模型。`known` 是已经判过的，问到的加进去；每判完一批就存盘，出错、被杀都不白花钱。
    pub fn review_continuations(&self, book: &mut Pages, paths: &PagePaths, known: &mut Decisions) -> Result<()> {
        const STAGE: &str = "continuation_review";
        let (started, total, events) = (Instant::now(), book.len(), self.shared.events);
        let dir = &self.request.output_dir;
        for (pair, joins) in review_memo::load(dir, book)? {
            known.entry(pair).or_insert(joins);
        }
        events.stage_transition(progress(STAGE, "开始复核跨栏/跨页连续段", 0, total))?;
        self.diagnostics.mark_phase_start(STAGE);
        let (mut throttle, mut reported) = (Throttle::default(), Ok(()));
        let review = ContinuationReview {
            ask: &|batch| Ok(self.ask_continuations(batch)?),
            workers: self.request.workers,
            on_progress: &mut |current, total| {
                if throttle.is_due() && reported.is_ok() {
                    let message = format!("正在判断跨栏/跨页连续段，第 {current}/{total} 批");
                    let payload = fields(object! { "progress_unit" => "page" });
                    reported = events.stage_progress(Event { payload, ..progress(STAGE, &message, current, total) });
                }
            },
            on_decided: &mut |book, known| review_memo::save(dir, book, known),
        };
        page_policies::review_and_save(book, paths, known, review)?;
        reported?;
        if !known.is_empty() {
            review_memo::save(dir, book, known)?;
        }
        self.diagnostics.mark_phase_end(STAGE);
        events.stage_progress(Event {
            elapsed_ms: Some(started.elapsed().as_millis() as i64),
            ..progress(STAGE, "跨栏/跨页连续段复核完成", total, total)
        })?;
        log!("book: continuation review in {:.2}s", started.elapsed().as_secs_f64());
        Ok(())
    }

    /// 复核只是顾问：回答认不出来、暂时连不上的，这一批照规则的来，下次再问。Key、余额的错照旧报。
    fn ask_continuations(&self, batch: &PairBatch) -> Result<HashMap<String, bool>> {
        let (client, translator, label) = (self.shared.client, &self.request.translator, &*batch.label);
        let [system, user] = batch.messages();
        let messages =
            [object! { "role" => "system", "content" => system }, object! { "role" => "user", "content" => user }];
        let identities: Value = batch.scope().into_iter().map(|(prev, next)| array![prev, next]).collect();
        let ask = || {
            client.scoped("continuation", identities.clone(), |unit| {
                client.request(&Call {
                    messages: &messages,
                    api_key: &translator.api_key,
                    model: &translator.model,
                    base_url: &translator.base_url,
                    temperature: 0.0,
                    format: Some(schemas::continuation_review_response()),
                    label,
                    diagnostics: Some(&self.diagnostics),
                    unit,
                    ..Default::default()
                })
            })
        };
        let answer = match client.retry_review(label, "continuation review", ask) {
            Err(error) if error.is_transient() && !client.uses_executor() => {
                let pairs = identities.as_array().map_or(0, |pairs| pairs.len());
                log!(
                    "{label}: continuation review gave up after transient upstream errors, keeping rule decisions for {pairs} \
                     pairs: {}: {error}",
                    error.kind()
                );
                return Ok(HashMap::new());
            }
            answer => answer?,
        };
        match structured::parse_continuation_review(&answer) {
            Ok(decisions) => Ok(decisions.into_iter().map(|(id, decision)| (id, decision == "join")).collect()),
            Err(error) if error.is_value() => {
                let preview: String = retainpdf_py::squeeze(&answer).chars().take(200).collect();
                log!(
                    "{label}: review response unparseable, keeping rule decisions: {error}; preview={}",
                    retainpdf_py::repr(&preview.into())
                );
                Ok(HashMap::new())
            }
            Err(error) => Err(error),
        }
    }

    /// 每块翻不翻、标题怎么译。
    pub fn apply_page_policies(&self, book: &mut Pages) -> Result<()> {
        const STAGE: &str = "page_policies";
        let (started, total, events) = (Instant::now(), book.len(), self.shared.events);
        self.diagnostics.mark_phase_start(STAGE);
        events.stage_transition(progress(STAGE, "开始执行页面策略和块分类", 0, total))?;
        log!("book: page policies start");
        log!("book: page policies mode={} total_pages={total}", self.request.mode);
        let (mut throttle, mut reported) = (Throttle::default(), Ok(()));
        page_policies::apply_page_policies(book, &self.policy, &mut |current, total, page| {
            if throttle.is_due() && reported.is_ok() {
                let message = format!("正在执行页面策略，第 {current}/{total} 页");
                let payload = fields(object! { "page_idx" => page, "page_number" => page + 1, "page_classified_items" => 0 });
                reported = events.stage_progress(Event { payload, ..progress(STAGE, &message, current, total) });
            }
        })?;
        reported?;
        self.diagnostics.mark_phase_end(STAGE);
        events.stage_progress(Event {
            elapsed_ms: Some(started.elapsed().as_millis() as i64),
            payload: fields(object! { "classified_items" => 0 }),
            ..progress(STAGE, "页面策略和块分类完成", total, total)
        })?;
        log!("book: page policies in {:.2}s", started.elapsed().as_secs_f64());
        Ok(())
    }

    /// 定好以后，把翻译单元、前后文写进每一块；返回改了几块的前后文。
    pub fn annotate_context(&self, book: &mut Pages) -> Result<usize> {
        finalize_orchestration_metadata(&mut flat(book))?;
        Ok(annotate_context_windows(book, &self.request.context_mode)?)
    }
}

impl Run<'_> {
    /// 整本书走完开翻前的几步，断点走到 [`Phase::PolicyReady`]。
    pub fn prepare_book(&mut self) -> Result<(PagePaths, Pages)> {
        let (plan, checkpoint) = (self.plan, &mut self.checkpoint);
        let (paths, mut book) =
            load_pages(&plan.document, &plan.request.output_dir, plan.pages.clone(), &plan.policy.math_mode)?;
        let mut commit = |phase, book: &mut Pages| checkpoint.update(phase, book, &paths, Changes::Ignored);
        commit(Phase::Preparing, &mut book)?;
        plan.join_continuations(&mut book, &paths)?;
        // 上一步每页都改了。先记下来再问模型，不然问模型时出错，页文件就比断点新
        refresh_pages(&mut book)?;
        save_all(&mut book, &paths)?;
        commit(Phase::Preparing, &mut book)?;
        plan.review_continuations(&mut book, &paths, &mut Decisions::new())?;
        save_all(&mut book, &paths)?;
        commit(Phase::Preparing, &mut book)?;
        plan.apply_page_policies(&mut book)?;
        let updated = plan.annotate_context(&mut book)?;
        if updated > 0 {
            log!("book: translation context windows updated={updated}");
        }
        save_all(&mut book, &paths)?;
        commit(Phase::PolicyReady, &mut book)?;
        Ok((paths, book))
    }
}
