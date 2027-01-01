//! 普通翻译引擎：把待翻的块分批问模型，翻坏的换几种问法抢救，整本翻，或者跟着 OCR 边识别边翻。
//!
//! 翻一本书用 [`Classic`]，交给 `retainpdf_translation_workflow::execute::execute`；单独翻一块用 [`translate_item`]。译前准备、翻完以后的修补在
//! `retainpdf-translation-refine` 里，这里只管什么时候叫它。
//!
//! 一批块怎么走：`book` 分批、写回、报进度 → `batch` 查缓存、并着问、拆单块 → `single`（公式换成占位符的）或
//! `direct`（公式由模型自己写的）→ `ask` 发请求、读回答。
#![forbid(unsafe_code)]

mod ask;
mod batch;
mod book;
mod cache;
mod canonicalize;
mod direct;
mod error;
mod judge;
mod memory;
mod outcome;
mod placeholders;
mod plan;
mod pool;
mod prompts;
mod segments;
mod single;

use ask::Translator;
use retainpdf_json::Value;
use retainpdf_model_client::{check_credential, Client, ControlContext, Result, TailQueue};
use retainpdf_py::{str_or_empty, truthy};
use retainpdf_stage_base::events::Event;
use retainpdf_stage_base::ocr_stream::OcrStreamState;
use retainpdf_stage_base::{log, paths::translation_unit_cache_dir};
use retainpdf_translation_core::artifacts::{RunDiagnostics, RunSettings};
use retainpdf_translation_core::ocr::load_ocr_json;
use retainpdf_translation_core::payload::{load_translations, pending_translation_items, Pending};
use retainpdf_translation_core::Pages;
use retainpdf_translation_refine::{preparation, repair};
use retainpdf_translation_services::continuation::{is_joinable, Decisions};
use retainpdf_translation_workflow::checkpoint::{Changes, Phase};
use retainpdf_translation_workflow::engine::{Endpoint, Engine, Plan, Preparation, Run, Translated, LEGACY};
use retainpdf_translation_workflow::pages::{load_pages, page_summaries, save_all, PagePaths};
use std::collections::HashSet;
use std::time::Instant;

/// 单独翻一块，不读也不写任务目录，译文缓存照用。没翻成就报错。
pub fn translate_item(client: &Client, endpoint: &Endpoint, cx: &ControlContext, item: &Value, label: &str) -> Result<Value> {
    let settings = RunSettings {
        provider_family: String::new(),
        model: endpoint.model.clone(),
        base_url: endpoint.base_url.clone(),
        workers: 1,
        batch_size: 1,
        classify_batch_size: 0,
    };
    let to = Translator {
        client,
        endpoint,
        run: &RunDiagnostics::new(settings, None),
        // 用户点「重翻」得重新问一次，不能拿整书翻译的旧答案。重复重翻仍可复用单块结果。
        cache: cache::Cache::new(translation_unit_cache_dir().join("replay"), endpoint, &cx.mode)?,
        memory_mode: "off",
        tail: TailQueue::default(),
    };
    Ok(to.translate_alone(item, cx, label)?)
}

/// 普通翻译引擎。
pub struct Classic;

impl Engine for Classic {
    fn name(&self) -> &'static str {
        LEGACY
    }

    fn follows_ocr(&self) -> bool {
        true
    }

    fn batch_size(&self, plan: &Plan, context: &ControlContext) -> usize {
        plan::batch_size(plan.request.batch_size, context)
    }

    fn prepare(&self, plan: &Plan, mode: &str) -> Result<Preparation> {
        preparation::prepare(plan, mode)
    }

    fn translate(&self, run: &mut Run) -> Result<Translated> {
        let (plan, cx) = (run.plan, run.context);
        let to = Translator {
            client: plan.shared.client,
            endpoint: &plan.request.translator,
            run: &plan.diagnostics,
            cache: cache::Cache::new(translation_unit_cache_dir(), &plan.request.translator, &cx.mode)?,
            memory_mode: &plan.request.memory_mode,
            tail: TailQueue::default(),
        };
        let layout = retainpdf_render::incremental::Queue::start(plan.request.source_pdf.as_deref(), &plan.request.output_dir);
        let (paths, mut book) = match run.stream {
            Some(stream) => follow_ocr(&to, run, stream.clone(), layout.as_ref())?,
            None => {
                let (paths, mut book) = run.prepare_book()?;
                let base = book::completed_items(&run.checkpoint);
                book::translate(&to, plan, cx, &mut run.checkpoint, &mut book, &paths, &HashSet::new(), base, &plan.document, layout.as_ref())?;
                (paths, book)
            }
        };
        finish(run, &mut book, &paths)
    }
}

/// 翻完以后修补，每步提交一次断点。
fn finish(run: &mut Run, book: &mut Pages, paths: &PagePaths) -> Result<Translated> {
    let (plan, cx, end) = (run.plan, run.context, &run.plan.request.translator);
    // Key 被拒了的话，修和补也都会被拒
    check_credential(&plan.diagnostics, &end.base_url, &end.api_key, &end.model)?;
    let mut commit = |phase, book: &mut Pages| run.checkpoint.update(phase, book, paths, Changes::Detected);
    commit(Phase::Repairing, book)?;
    repair::rebuild_garbled(plan, book, paths)?;
    commit(Phase::Repairing, book)?;
    repair::repair_flawed(plan, book, paths, cx)?;
    commit(Phase::Repairing, book)?;
    repair::recover_untranslated(plan, book, paths, cx)?;
    commit(Phase::Validating, book)?;
    let mut pages = Pages::new();
    for page in book.keys() {
        pages.insert(*page, load_translations(&paths[page], true)?);
    }
    let summaries = page_summaries(&pages, paths)?;
    Ok(Translated { pages, summaries })
}

/// 跟着 OCR 翻：每公布一批页翻一轮。
///
/// 每轮在已经到的所有页上重新定接续、策略、前后文；挨着没到的页的那一块接不接得上还不知道，连同它的组先扣住。
/// 页不一定按次序到。问过没翻成的也扣住，不然轮数多了每轮都重问一遍（2026-11 有本六千多页的书一块问了三百次）。
/// 最后一轮不扣。
fn follow_ocr(
    to: &Translator,
    run: &mut Run,
    mut stream: OcrStreamState,
    layout: Option<&retainpdf_render::incremental::Queue>,
) -> Result<(PagePaths, Pages)> {
    let (plan, cx, started) = (run.plan, run.context, Instant::now());
    let (mut paths, mut book, mut known) = (PagePaths::new(), Pages::new(), Decisions::new());
    let mut later: Option<Value> = None;
    let mut unfinished = HashSet::new();
    let mut base = 0;
    for round in 1.. {
        let is_ready = |page: usize| stream.ready_pages.contains(&page);
        let new = plan.pages.clone().filter(|page| is_ready(*page) && !book.contains_key(&(*page as i64)));
        let document = later.as_ref().unwrap_or(&plan.document);
        let (new_paths, new_pages) = load_pages(document, &plan.request.output_dir, new.collect::<Vec<_>>(), &plan.policy.math_mode)?;
        paths.extend(new_paths);
        book.extend(new_pages);
        let is_last = stream.done || plan.pages.clone().all(is_ready);

        if round == 1 {
            run.checkpoint.update(Phase::Preparing, &mut book, &paths, Changes::Ignored)?;
        }
        plan.join_continuations(&mut book, &paths)?;
        plan.review_continuations(&mut book, &paths, &mut known)?;
        plan.apply_page_policies(&mut book)?;
        plan.annotate_context(&mut book)?;
        save_all(&mut book, &paths)?;
        // 后面几轮已经在翻了，阶段不能退回去；新到的页定好策略才记进断点
        let (phase, changes) = match round {
            1 => (Phase::PolicyReady, Changes::Ignored),
            _ => (Phase::Translating, Changes::Detected),
        };
        run.checkpoint.update(phase, &mut book, &paths, changes)?;

        let mut held = if is_last { HashSet::new() } else { held_back(&book, plan)? };
        if !is_last {
            held.extend(unfinished.iter().cloned());
        }
        let (ready, total) = (stream.ready_pages.len(), stream.total_pages);
        let is_final = if is_last { "True" } else { "False" };
        log!("book: stream round={round} ocr_ready={ready}/{total} pages={} held_back={} final={is_final}", book.len(), held.len());
        let payload = [("progress_unit", Value::from("page")), ("round", round.into()), ("held_back_items", (held.len() as i64).into())];
        plan.shared.events.stage_progress(Event {
            stage: "translating",
            substage: "ocr_stream",
            message: &format!("跟着 OCR 翻译：已到 {ready}/{total} 页"),
            progress_current: Some(ready as i64),
            progress_total: Some(total),
            payload: payload.into_iter().collect(),
            ..Default::default()
        })?;
        if round == 1 {
            base = book::completed_items(&run.checkpoint);
        }
        book::translate(to, plan, cx, &mut run.checkpoint, &mut book, &paths, &held, base, document, layout)?;
        if is_last {
            log!("book: stream translation rounds={round} in {}", single::since(started));
            break;
        }
        unfinished.extend(still_pending(&mut book, &held)?);
        stream = run.wait_for_ocr(stream.seq)?;
        later = Some(load_ocr_json(&stream.document_path)?);
    }
    Ok((paths, book))
}

/// 这一轮问过、还是没翻成的块；`held` 里的没问过，不算。
fn still_pending(book: &mut Pages, held: &HashSet<String>) -> Result<Vec<String>> {
    let mut flat: Vec<&mut Value> = book.values_mut().flatten().collect();
    let (mut ids, mut groups) = (Vec::new(), HashSet::new());
    for unit in pending_translation_items(&mut flat, held)? {
        match unit {
            Pending::Block(at) => ids.push(str_or_empty(&flat[at]["item_id"]).into_owned()),
            Pending::Group(unit) => _ = groups.insert(str_or_empty(&unit["item_id"]).into_owned()),
        }
    }
    let members = flat.iter().filter(|item| groups.contains(&*str_or_empty(&item["translation_unit_id"])));
    ids.extend(members.map(|item| str_or_empty(&item["item_id"]).into_owned()));
    Ok(ids)
}

/// 还不知道接不接得上邻页的块：下一页没到，页末最后一个；上一页没到，页首第一个。组里有一块就扣整组。
fn held_back(book: &Pages, plan: &Plan) -> Result<HashSet<String>> {
    let is_missing = |page: i64| usize::try_from(page).is_ok_and(|page| plan.pages.contains(&page)) && !book.contains_key(&page);
    let mut edges: Vec<&Value> = Vec::new();
    for (page, items) in book {
        let mut joinable = Vec::new();
        for item in items {
            if is_joinable(item)? {
                joinable.push(item);
            }
        }
        edges.extend(joinable.last().filter(|_| is_missing(page + 1)));
        edges.extend(joinable.first().filter(|_| is_missing(page - 1)));
    }
    let groups: HashSet<_> = edges.iter().map(|item| &item["continuation_group"]).filter(|group| truthy(group)).map(str_or_empty).collect();
    let members = book.values().flatten().filter(|item| groups.contains(&str_or_empty(&item["continuation_group"])));
    let ids = members.chain(edges.iter().copied()).map(|item| str_or_empty(&item["item_id"]).into_owned());
    Ok(ids.filter(|id| !id.is_empty()).collect())
}
