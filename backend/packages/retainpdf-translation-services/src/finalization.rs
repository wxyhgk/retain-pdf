//! 全翻完了还空着、会挡住导出的块：每块单独、用最简单的提示词再翻一遍。还不行就记成死信，不挡别的。
use crate::policy::keep_origin_reason;
use crate::pool;
use crate::validation::Reviewer;
use retainpdf_json::{array, object, Object, Value};
use retainpdf_py::{strip, unicode::is_alpha, Error, Py, Result};
use retainpdf_stage_base::error::ErrorInfo;
use retainpdf_translation_core::artifacts::blocking_untranslated_items;
use retainpdf_translation_core::payload::{
    apply_group_translated_entry, apply_single_translated_entry, effective_translation_unit_id, flat,
    is_aggregate_geometry_group_unit, mark_keep_origin, mark_translation_failed, pending_translation_items,
    record_translation_diagnostics,
};
use retainpdf_translation_core::value::first_text;
use retainpdf_translation_core::{ItemsByPage, Pages};
use std::collections::{HashMap, HashSet};

const MAX_ITEMS_ENV: &str = "RETAIN_TRANSLATION_FINAL_RECOVERY_MAX_ITEMS";

/// 一次补译的请求。
#[derive(Clone, Debug)]
pub struct RecoveryRequest<'a> {
    /// 要补的块；一起翻的几块是头一块。
    pub item: &'a Value,
    /// 日志、请求里的名字，`final-untranslated-recovery <块号>`。
    pub label: String,
    pub system: String,
    pub user: String,
}

/// 问模型，返回它答的全文。出错时 `message` 是给人看的（没钱了、Key 不对要写清），连同类型写进死信。
pub type AskModel<'a> = dyn Fn(&RecoveryRequest) -> Result<String, Box<ErrorInfo>> + Sync + 'a;

pub struct FinalRecovery<'a> {
    pub ask: &'a AskModel<'a>,
    /// 译成什么语言，写进提示词，如「简体中文」。
    pub target_language: &'a str,
    /// 最多补几块，见 [`max_items`]。
    pub max_items: usize,
    pub workers: usize,
    /// 每补完一块：（补完几块，一共几块，块号）。
    pub on_progress: &'a mut dyn FnMut(usize, usize, &str),
}

#[derive(Clone, Debug, Default, PartialEq, Eq)]
pub struct RecoverySummary {
    pub blocking_before: usize,
    pub attempted: usize,
    pub recovered: usize,
    pub dead_letters: usize,
    pub blocking_after: usize,
    /// 太多了没轮到的。
    pub skipped: usize,
    /// 这一轮改过的块，它们的页要重新存。
    pub touched: ItemsByPage,
}

impl RecoverySummary {
    pub fn to_json(&self) -> Object {
        [
            ("blocking_before", self.blocking_before),
            ("attempted_items", self.attempted),
            ("recovered_items", self.recovered),
            ("dead_letter_items", self.dead_letters),
            ("blocking_after", self.blocking_after),
            ("skipped_by_budget", self.skipped),
        ]
        .into_iter()
        .map(|(key, count)| (key, count as i64))
        .collect()
    }
}

/// 要补的一块，或者一起翻的一组。
struct Candidate {
    /// 组里各块在书里的下标。
    members: Vec<usize>,
    is_group: bool,
}

pub fn recover_untranslated(book: &mut Pages, recovery: FinalRecovery) -> Result<RecoverySummary> {
    let FinalRecovery { ask, target_language, max_items, workers, on_progress } = recovery;
    // 顺带把每块的单元字段算好。
    pending_translation_items(&mut flat(book), &HashSet::new())?;
    let mut summary = RecoverySummary { blocking_before: blocking_untranslated_items(book)?.len(), ..Default::default() };
    if summary.blocking_before == 0 {
        return Ok(summary);
    }
    let pages: Vec<i64> = book.iter().flat_map(|(page, items)| items.iter().map(|_| *page)).collect();
    let mut touched = Vec::new();
    let (mut candidates, mut by_key) = (Vec::new(), HashMap::new());
    {
        let blocking = |book: &Pages| -> Result<HashSet<String>> {
            let items = blocking_untranslated_items(book)?;
            let ids = items.iter().filter_map(|item| item["item_id"].as_str()).filter(|id| !id.is_empty());
            Ok(ids.map(str::to_owned).collect())
        };
        let blocked = blocking(book)?;
        for (index, item) in flat(book).into_iter().enumerate() {
            if blocked.contains(&*item.text("item_id")?) && keep_origin_reason(item)?.is_some() {
                keep_origin(item)?;
                touched.push(index);
            }
        }
        let blocked = blocking(book)?;
        summary.blocking_after = blocked.len();
        let items: Vec<&Value> = book.values().flatten().collect();
        for (index, item) in items.iter().enumerate() {
            let is_group = is_aggregate_geometry_group_unit(item)?;
            let key = if is_group { effective_translation_unit_id(item)? } else { format!("item:{index}") };
            by_key.entry(key).or_insert_with(Vec::new).push(index);
        }
        let mut seen = HashSet::new();
        for (index, item) in items.iter().enumerate() {
            let is_recoverable = blocked.contains(&*item.text("item_id")?)
                && keep_origin_reason(item)?.is_none()
                && source_of(item)?.chars().any(is_alpha);
            if !is_recoverable {
                continue;
            }
            let is_group = is_aggregate_geometry_group_unit(item)?;
            let key = if is_group { effective_translation_unit_id(item)? } else { format!("item:{index}") };
            if seen.insert(key.clone()) {
                candidates.push(Candidate { members: by_key.remove(&key).unwrap_or_default(), is_group });
            }
        }
        summary.skipped = candidates.len().saturating_sub(max_items);
        candidates.truncate(max_items);
    }

    let mut results = Vec::new();
    if !candidates.is_empty() {
        let items: Vec<&Value> = book.values().flatten().collect();
        let (count, mut done) = (candidates.len(), 0);
        let recover = |candidate: &Candidate| Ok::<_, Error>(recover_one(items[candidate.members[0]], ask, target_language));
        pool::run(&candidates, workers.min(count), recover, |candidate, result, _| {
            done += 1;
            on_progress(done, count, &items[candidate.members[0]].text("item_id")?);
            results.push((candidate, result));
            Ok(())
        })?;
        summary.attempted = count;
    }
    let mut items = flat(book);
    for (candidate, result) in results {
        touched.extend(&candidate.members);
        match result {
            Ok(result) => {
                summary.recovered += 1;
                if candidate.is_group {
                    apply_group_translated_entry(&mut items, &candidate.members, &result, "")?;
                } else {
                    apply_single_translated_entry(items[candidate.members[0]], &result, "", "")?;
                }
            }
            Err(error) => {
                summary.dead_letters += candidate.members.len();
                for index in &candidate.members {
                    dead_letter(items[*index], &error)?;
                }
            }
        }
    }
    for index in touched {
        summary.touched.entry(pages[index]).or_default().insert(items[index].text("item_id")?.into_owned());
    }
    if summary.attempted > 0 {
        summary.blocking_after = blocking_untranslated_items(book)?.len();
    }
    Ok(summary)
}

/// 最多补几块：环境变量定了就照它的，不然用 `default`。
pub fn max_items(default: usize) -> usize {
    let value = std::env::var(MAX_ITEMS_ENV).unwrap_or_default();
    match retainpdf_py::int(&strip(&value).into()).ok().and_then(|count| count.as_i64()) {
        Some(count) => count.max(0) as usize,
        None => default,
    }
}

fn source_of(item: &Value) -> Result<String> {
    let keys = ["translation_unit_protected_source_text", "protected_source_text", "source_text"];
    Ok(strip(&first_text(item, &keys)?).to_owned())
}

fn recover_one(item: &Value, ask: &AskModel, target_language: &str) -> Result<Value, Box<ErrorInfo>> {
    let item_id = item.field("item_id")?;
    let request = RecoveryRequest {
        item,
        label: format!("final-untranslated-recovery {}", item.text("item_id")?),
        system: format!(
            "把当前这个科技 PDF 文本块翻译成{target_language}。\n每一处行内 LaTeX 公式和占位符都必须逐字保留。\n只返回译文正文，不要返回 JSON。"
        ),
        user: source_of(item)?,
    };
    let answer = ask(&request)?;
    let translated = strip(&answer);
    if translated.is_empty() {
        return Err(Error::value("final recovery returned empty translation").into());
    }
    let result = object! {
        "decision" => "translate",
        "translated_text" => translated,
        "final_status" => "translated",
        "translation_diagnostics" => object! {
            "item_id" => item_id.clone(),
            "page_idx" => item.field("page_idx")?.clone(),
            "route_path" => array!["block_level", "final_untranslated_recovery"],
            "fallback_to" => "final_untranslated_recovery",
            "degradation_reason" => "blocking_untranslated_recovered",
            "final_status" => "translated",
        },
    };
    let issues = Reviewer::new(&[]).review(item, &result)?;
    let errors: Vec<_> = issues.iter().filter(|issue| issue.is_error()).map(|issue| issue.kind).take(3).collect();
    if errors.is_empty() {
        return Ok(result);
    }
    Err(Error::value(format!("final recovery output failed validation: {}", errors.join(", "))).into())
}

fn keep_origin(item: &mut Value) -> Result<()> {
    mark_keep_origin(item)?;
    let updates = object! {
        "item_id" => item.field("item_id")?.clone(),
        "page_idx" => item.field("page_idx")?.clone(),
        "route_path" => array!["block_level", "final_untranslated_recovery", "policy_keep_origin"],
        "fallback_to" => "policy_keep_origin",
        "degradation_reason" => "policy_keep_origin",
        "final_status" => "kept_origin",
    };
    record_translation_diagnostics(item, "final_recovery", &retainpdf_py::dict(&updates)?)
}

fn dead_letter(item: &mut Value, error: &ErrorInfo) -> Result<()> {
    mark_translation_failed(item, &Value::Null)?;
    let updates = object! {
        "item_id" => item.field("item_id")?.clone(),
        "page_idx" => item.field("page_idx")?.clone(),
        "route_path" => array!["block_level", "final_untranslated_recovery", "dead_letter"],
        "fallback_to" => "dead_letter_queue",
        "degradation_reason" => "final_untranslated_recovery_failed",
        "final_status" => "failed",
        "dead_letter" => true,
        "final_recovery_error_type" => error.kind.as_str(),
        "final_recovery_error" => format!("{}: {}", error.kind, error.message),
    };
    record_translation_diagnostics(item, "final_recovery", &retainpdf_py::dict(&updates)?)
}
