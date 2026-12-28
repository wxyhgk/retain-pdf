//! 翻完一遍以后的三道修复，按次序做：乱码的段落重建、有毛病的译文修一遍、还空着的再补。
//!
//! 改过的页在这里存盘，断点由调用方更新。
mod agent;
mod garbled;

pub use agent::repair_flawed;
pub use garbled::rebuild_garbled;

use retainpdf_json::{object, Object, Value};
use retainpdf_model_client::{Call, ControlContext, Error, Result, Translated};
use retainpdf_py::{int, strip, Py};
use retainpdf_stage_base::events::Event;
use retainpdf_stage_base::log;
use retainpdf_translation_core::artifacts::blocking_untranslated_items;
use retainpdf_translation_core::orchestration::refresh_pages_and_collect_changed;
use retainpdf_translation_core::Pages;
use retainpdf_translation_services::finalization::{self, FinalRecovery, RecoveryRequest};
use retainpdf_translation_services::results::save_pages;
use retainpdf_translation_services::validation::{Issue, Reviewer};
use retainpdf_translation_workflow::engine::Plan;
use retainpdf_translation_workflow::pages::PagePaths;
use std::collections::BTreeSet;
use std::time::Instant;

/// 全翻完了还空着、会挡住导出的块再补一遍；补不回来的保留原文，不挡别的。
pub fn recover_untranslated(plan: &Plan, book: &mut Pages, paths: &PagePaths, context: &ControlContext) -> Result<()> {
    const STAGE: &str = "final_untranslated_recovery";
    let blocking = blocking_untranslated_items(book)?.len();
    if blocking == 0 {
        return Ok(());
    }
    let started = Instant::now();
    // 名额跟着书走：没轮到的块会挡住导出，几万条的书固定补 64 块不够；真的大面积失败照样挡得住。
    let max_items = finalization::max_items(64 + book.values().map(Vec::len).sum::<usize>() / 100);
    let events = plan.shared.events;
    events.stage_transition(Event {
        payload: object_of([("blocking_untranslated", blocking), ("max_items", max_items)]),
        ..progress(STAGE, "开始最终未翻译收口", 0, blocking)
    })?;
    let client = plan.shared.client;
    let to = &plan.request.translator;
    let ask = |request: &RecoveryRequest| {
        let messages =
            [object! { "role" => "system", "content" => request.system.as_str() }, object! { "role" => "user", "content" => request.user.as_str() }];
        let answer = client.translate_unit(None, std::slice::from_ref(request.item), |_, unit| {
            let answer = client.request(&Call {
                messages: &messages,
                api_key: &to.api_key,
                model: &to.model,
                base_url: &to.base_url,
                temperature: 0.0,
                format: None,
                timeout_s: 45,
                label: &request.label,
                max_attempts: Some(2),
                protocol: "",
                thinking: "",
                diagnostics: Some(&plan.diagnostics),
                unit,
            })?;
            if strip(&answer).is_empty() {
                return Err(Error::value("final recovery returned empty translation"));
            }
            Ok(Translated::All([("text", answer)].into_iter().collect()))
        })?;
        let (Translated::All(answer) | Translated::Part(answer, _)) = answer;
        Ok(answer.get("text").and_then(Value::as_str).unwrap_or_default().to_owned())
    };
    let mut failure = Ok(());
    let recovery = FinalRecovery {
        ask: &ask,
        target_language: if context.target_language_name.is_empty() { "简体中文" } else { &context.target_language_name },
        max_items,
        workers: plan.request.workers.clamp(1, 32),
        on_progress: &mut |done, total, id| {
            let message = format!("正在补翻第 {done}/{total} 块（{id}）");
            let sent = events.stage_progress(Event { payload: object_of([("item_id", id)]), ..progress(STAGE, &message, done, total) });
            if failure.is_ok() {
                failure = sent;
            }
        },
    };
    let summary = finalization::recover_untranslated(book, recovery)?;
    failure?;
    save_touched(plan, book, paths, &summary.touched.values().flatten().cloned().collect(), STAGE)?;
    let message = format!(
        "最终未翻译收口完成：补成 {} 块，保留原文 {} 块，还有 {} 块没处理",
        summary.recovered, summary.dead_letters, summary.blocking_after
    );
    events.stage_progress(Event {
        elapsed_ms: Some(started.elapsed().as_millis() as i64),
        payload: summary.to_json(),
        ..progress(STAGE, &message, summary.attempted, blocking)
    })?;
    log!(
        "book: final untranslated recovery before={} attempted={} recovered={} dead_letter={} skipped_by_budget={} after={} in {:.2}s",
        summary.blocking_before, summary.attempted, summary.recovered, summary.dead_letters, summary.skipped, summary.blocking_after,
        started.elapsed().as_secs_f64()
    );
    Ok(())
}

/// 只存这一轮改过的块所在的页，加上刷新翻译单元时跟着变了的：整本重写的话，几千页的书改几块要写半小时。
fn save_touched(plan: &Plan, book: &mut Pages, paths: &PagePaths, touched: &BTreeSet<String>, stage: &'static str) -> Result<()> {
    let mut dirty = BTreeSet::new();
    for (page, items) in &*book {
        for item in items {
            if touched.contains(&*item.text("item_id")?) {
                dirty.insert(*page);
            }
        }
    }
    if dirty.is_empty() {
        return Ok(());
    }
    dirty.extend(refresh_pages_and_collect_changed(book)?);
    let message = format!("正在保存改动过的 {} 页", dirty.len());
    plan.shared.events.stage_progress(Event {
        progress_current: None,
        progress_total: None,
        payload: object_of([("dirty_pages", dirty.len())]),
        ..progress(stage, &message, 0, 0)
    })?;
    Ok(save_pages(book, paths, dirty)?)
}

/// 模型给的译文合不合格；返回不能要的问题。
fn errors_in(item: &Value, text: &str) -> Result<Vec<Issue>> {
    let result = object! { "decision" => "translate", "translated_text" => text };
    let mut issues = Reviewer::new(&[]).review(item, &result)?;
    let id = item.text("item_id")?;
    issues.retain(|issue| issue.is_error() && issue.item_id == id);
    Ok(issues)
}

fn progress<'a>(stage: &'a str, message: &'a str, done: usize, total: usize) -> Event<'a> {
    Event {
        stage,
        substage: stage,
        message,
        progress_current: Some(done as i64),
        progress_total: Some(total as i64),
        ..Default::default()
    }
}

fn object_of<const N: usize, V: Into<Value>>(fields: [(&str, V); N]) -> Object {
    fields.into_iter().map(|(key, value)| (key, value.into())).collect()
}

/// 肯多花钱换质量。
fn is_quality_profile() -> bool {
    matches!(&*var("RETAIN_TRANSLATION_REPAIR_PROFILE").to_lowercase(), "quality" | "strict" | "full")
}

fn var(name: &str) -> String {
    strip(&std::env::var(name).unwrap_or_default()).to_owned()
}

fn flag(name: &str, default: bool) -> bool {
    match &*var(name).to_lowercase() {
        "1" | "true" | "yes" | "on" => true,
        "0" | "false" | "no" | "off" => false,
        _ => default,
    }
}

/// 环境变量里的个数；没写是 `None`，写得不对是 `Some(None)`。
fn count(name: &str) -> Option<Option<usize>> {
    let value = var(name);
    let parsed = || Some(int(&value.as_str().into()).ok()?.as_i64()?.max(0) as usize);
    (!value.is_empty()).then(parsed)
}
