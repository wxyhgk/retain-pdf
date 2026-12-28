//! 怎么分批：不用问模型的先定下，一样的只翻一块，能并的并在一起，长的先发。
use retainpdf_blocks::Block;
use retainpdf_json::{object, Value};
use retainpdf_model_client::payload::result_entry;
use retainpdf_model_client::ControlContext;
use retainpdf_py::{strip, truthy, Py, Result};
use retainpdf_regex::{regex, Flags};
use retainpdf_translation_core::engine::Executor;
use retainpdf_translation_core::Pages;
use retainpdf_translation_core::item::{fixed_translation, is_group_unit_id, is_isolated_single_unit, is_standalone_number, source_text};
use retainpdf_translation_services::policy::keep_origin_reason;
use retainpdf_translation_services::results::{Duplicate, Duplicates};
use retainpdf_translation_workflow::concurrency::{allocate_workers, slow_worker_limit, Queues};
use std::cmp::Reverse;
use std::collections::HashMap;

use crate::judge;
use crate::outcome::protected_source;

/// 一批，和它在自己那条队列里排第几。
pub struct Task {
    pub queue: &'static str,
    pub index: usize,
    pub total: usize,
    pub items: Vec<Value>,
}

pub struct Schedule {
    /// 要翻几块，去掉重复的。
    pub pending: usize,
    pub duplicates: Duplicates,
    /// 不用问模型的。
    pub settled: Vec<(String, Value)>,
    /// 按先后排好。
    pub tasks: Vec<Task>,
    pub batch_size: usize,
    pub batches: Queues,
    pub workers: Queues,
    pub flush_interval: usize,
    /// 走后端执行器时一共几路。
    pub shared_workers: Option<usize>,
}

/// 一批几块。
pub fn batch_size(asked: usize, cx: &ControlContext) -> usize {
    asked.max(1).max(cx.limits.batch_size)
}

impl Schedule {
    /// `known` 是书里已经译好的，见 [`Known`]。
    pub fn new(items: Vec<Value>, known: &Known, asked: usize, workers: usize, cx: &ControlContext) -> Result<Self> {
        let executor = Executor::from_env()?;
        let batch_size = batch_size(asked, cx);
        let (items, duplicates) = dedupe(items)?;
        let pending = items.len();
        let (mut settled, mut together, mut singles) = (Vec::new(), Vec::new(), Vec::new());
        for item in items {
            let payload = settle(&item)?;
            if let Some(payload) = payload.map_or_else(|| known.copy(&item), |payload| Ok(Some(payload)))? {
                settled.push((item.text("item_id")?.into_owned(), payload));
            } else if batch_size > 1 && judge::is_batchable(&item, &cx.limits)? {
                together.push(item);
            } else {
                singles.push(vec![item]);
            }
        }
        let mut batches = match &executor {
            Some(executor) if executor.is_page_local => page_local(together, batch_size)?,
            Some(_) => split_pages(together, batch_size)?,
            None => chunked(together, batch_size),
        };
        batches.append(&mut singles);
        if executor.is_some() {
            batches.sort_by_cached_key(|batch| position(&batch[0]));
        }
        let (fast, single): (Vec<_>, Vec<_>) = batches.into_iter().partition(|batch| batch.len() > 1);
        let counts = Queues { batched_fast: fast.len(), single_fast: single.len(), single_slow: 0 };
        let total = counts.batched_fast + counts.single_fast;
        let mut tasks = Vec::with_capacity(total);
        for (queue, batches) in [("batched_fast", fast), ("single_fast", single)] {
            let total = batches.len();
            tasks.extend(batches.into_iter().enumerate().map(|(index, items)| Task { queue, index: index + 1, total, items }));
        }
        // 一路一路翻的照原来的次序；几路一起翻时长的先发，走执行器时按页的先后
        if executor.is_some() {
            tasks.sort_by_cached_key(|task| task.items.iter().map(position).min());
        } else if workers > 1 {
            let cost = |task: &Task| task.items.iter().map(|item| source_text(item).map_or(0, |text| text.chars().count())).sum::<usize>();
            tasks.sort_by_cached_key(|task| Reverse(cost(task)));
        }
        Ok(Self {
            pending,
            duplicates,
            settled,
            batch_size,
            batches: counts,
            workers: allocate_workers(workers, counts),
            flush_interval: if total <= 1 { 1 } else { (workers.max(1) * 2).clamp(2, 12) },
            shared_workers: executor.map(|_| workers.max(1).min(total)),
            tasks,
        })
    }

    pub fn fast_workers(&self) -> usize {
        self.workers.batched_fast + self.workers.single_fast
    }

    pub fn slow_limit(&self, workers: usize) -> usize {
        slow_worker_limit(workers.max(1), self.batches.single_slow)
    }
}

/// 原文、版式都一样的只留第一块。组、有公式或占位符的不并。
fn dedupe(items: Vec<Value>) -> Result<(Vec<Value>, Duplicates)> {
    let (mut unique, mut first, mut duplicates) = (Vec::new(), HashMap::new(), Duplicates::new());
    for item in items {
        if let Some(signature) = signature(&item)? {
            let id = item.text("item_id")?.into_owned();
            if let Some(representative) = first.get(&signature) {
                let copy = Duplicate { item_id: id, page_idx: item["page_idx"].as_i64() };
                match duplicates.iter_mut().find(|(id, _)| id == representative) {
                    Some((_, copies)) => copies.push(copy),
                    None => duplicates.push((String::clone(representative), vec![copy])),
                }
                continue;
            }
            first.insert(signature, id);
        }
        unique.push(item);
    }
    Ok((unique, duplicates))
}

/// 前几轮、上次运行已经译好的单块：原文、版式都一样的直接照抄，不再问。
#[derive(Default)]
pub struct Known(HashMap<Signature, (String, Value)>);

impl Known {
    pub fn of(book: &Pages) -> Result<Self> {
        let mut known = HashMap::new();
        for item in book.values().flatten().filter(|item| item["final_status"].as_str() == Some("translated")) {
            let translated = item.text("protected_translated_text")?;
            let translated = if translated.is_empty() { item.text("translated_text")? } else { translated };
            if let Some(signature) = signature(item)?.filter(|_| !translated.is_empty()) {
                known.entry(signature).or_insert_with(|| (translated.into_owned(), item["translation_diagnostics"].clone()));
            }
        }
        Ok(Self(known))
    }

    fn copy(&self, item: &Value) -> Result<Option<Value>> {
        let Some((translated, diagnostics)) = signature(item)?.and_then(|signature| self.0.get(&signature)) else { return Ok(None) };
        let mut payload = result_entry("translate", translated);
        if let Some(mut diagnostics) = diagnostics.as_object().cloned() {
            diagnostics.insert("item_id", item.text("item_id")?.into_owned());
            diagnostics.insert("page_idx", item.field("page_idx")?.clone());
            payload.set("translation_diagnostics", diagnostics)?;
        }
        Ok(Some(payload))
    }
}

type Signature = [String; 6];

fn signature(item: &Value) -> Result<Option<Signature>> {
    const NOT_ALONE: [&str; 5] =
        ["continuation_group", "formula_map", "translation_unit_formula_map", "protected_map", "translation_unit_protected_map"];
    let source = strip(protected_source(item)?);
    if source.is_empty() || is_group_unit_id(&item.text("item_id")?) || NOT_ALONE.iter().any(|key| truthy(&item[*key])) {
        return Ok(None);
    }
    let block = Block::of(item)?;
    Ok(Some([
        block.kind().into(),
        block.layout_role().to_string(),
        block.semantic_role().to_string(),
        source.into(),
        item.text("mixed_literal_action")?.into(),
        item.text("mixed_literal_prefix")?.into(),
    ]))
}

// ── 不用问模型的 ────────────────────────────────────────────────────────────

/// 定好了译文的、只有一个编号的、策略说保留原文的、「其中」这类连接词。
fn settle(item: &Value) -> Result<Option<Value>> {
    let fixed = fixed(item)?;
    // 定译排在最前：目录页码的定译就是页码本身，当成编号保留原文的话排版不重画它
    let is_preset = !fixed_translation(item)?.is_empty();
    let reason = match &fixed {
        Some(_) if is_preset => None,
        _ if is_standalone_number(item)? => Some("skip_standalone_number"),
        _ => keep_origin_reason(item)?,
    };
    let (mut payload, path, fallback, status) = match (reason, fixed) {
        (Some(_), _) => (result_entry("keep_origin", ""), "fast_path_keep_origin", "keep_origin", "kept_origin"),
        (None, Some(text)) => (result_entry("translate", &text), "fast_path_fixed_translation", "", "translated"),
        (None, None) => return Ok(None),
    };
    payload.set(
        "translation_diagnostics",
        object! {
            "item_id" => item.find("item_id")?.cloned().unwrap_or("".into()), "page_idx" => item.field("page_idx")?.clone(),
            "route_path" => retainpdf_json::array!["block_level", path], "output_mode_path" => Vec::<Value>::new(),
            "fallback_to" => fallback, "degradation_reason" => reason.unwrap_or(""), "final_status" => status,
        },
    )?;
    Ok(Some(payload))
}

fn fixed(item: &Value) -> Result<Option<String>> {
    if !is_isolated_single_unit(item)? || !item.text("mixed_literal_action")?.is_empty() {
        return Ok(None);
    }
    let preset = fixed_translation(item)?;
    if !preset.is_empty() {
        return Ok(Some(preset.to_string()));
    }
    let source = source_text(item)?;
    let Some(whole) = regex!(r"([A-Za-z]+)\s*([:：,，]?)", Flags::NONE).fullmatch(strip(&source))? else { return Ok(None) };
    let word = match &*whole.group(1).unwrap_or("").to_lowercase() {
        "and" => "和",
        "or" => "或",
        "where" => "其中",
        "so" => "所以",
        "then" => "则",
        "thus" | "hence" | "therefore" => "因此",
        "solution" => "解",
        "proof" => "证明",
        _ => return Ok(None),
    };
    let mark = match whole.group(2).unwrap_or("") {
        ":" | "：" => "：",
        "," | "，" => "，",
        _ => "",
    };
    Ok(Some(format!("{word}{mark}")))
}

// ── 分批 ────────────────────────────────────────────────────────────────────

/// 书里的先后：（最前面一页，阅读顺序，第几块，块号）；没有的排最后。
type Position = (i64, i64, i64, String);

fn position(item: &Value) -> Position {
    let number = |value: &Value| match value {
        Value::Bool(_) => 1 << 31,
        value => value.as_i64().filter(|number| *number >= 0).unwrap_or(1 << 31),
    };
    let members = item["translation_unit_members"].as_array().unwrap_or_default().iter().filter(|member| member.as_object().is_some());
    let page = members.map(|member| number(&member["page_idx"])).chain([number(&item["page_idx"])]).min();
    let id = item.get("item_id").map(|id| retainpdf_py::str(id).into_owned()).unwrap_or_default();
    (page.unwrap_or(1 << 31), number(&item["reading_order"]), number(&item["block_idx"]), id)
}

fn chunked(mut items: Vec<Value>, size: usize) -> Vec<Vec<Value>> {
    let mut chunks = Vec::new();
    while items.len() > size {
        let rest = items.split_off(size);
        chunks.push(std::mem::replace(&mut items, rest));
    }
    if !items.is_empty() {
        chunks.push(items);
    }
    chunks
}

/// 走执行器时一批不跨页：先翻前面的页，后面页的块不能搭前面的车。
fn split_pages(items: Vec<Value>, size: usize) -> Result<Vec<Vec<Value>>> {
    let mut batches: Vec<Vec<Value>> = Vec::new();
    for mut batch in chunked(items, size) {
        batch.sort_by_cached_key(position);
        let mut page = None;
        for item in batch {
            let this = Some(position(&item).0);
            match batches.last_mut() {
                Some(last) if page == this => last.push(item),
                _ => batches.push(vec![item]),
            }
            page = this;
        }
    }
    Ok(batches)
}

/// 同一页的挨着，每批最多 8 块、2400 字。
fn page_local(mut items: Vec<Value>, size: usize) -> Result<Vec<Vec<Value>>> {
    items.sort_by_cached_key(position);
    let mut batches: Vec<Vec<Value>> = Vec::new();
    let (mut current, mut chars, mut is_open) = (None, 0, false);
    for item in items {
        // 没写 math_mode 的按 placeholder 算，和别处的默认不一样；Python 就是这样
        let mode = item.get("math_mode").cloned().unwrap_or("placeholder".into());
        let (key, count) = (Some((position(&item).0, mode)), protected_source(&item)?.chars().count());
        match batches.last_mut() {
            Some(last) if is_open && key == current && last.len() < size.min(8) && chars + count <= 2400 => {
                last.push(item);
                chars += count;
            }
            _ => {
                batches.push(vec![item]);
                chars = count;
            }
        }
        // 自己就超长的一块，后面不再接
        is_open = count <= 2400;
        current = key;
    }
    Ok(batches)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn item(id: &str, page: i64, source: &str) -> Value {
        object! {
            "item_id" => id, "page_idx" => page, "protected_source_text" => source, "source_text" => source, "block_type" => "text",
            "block_kind" => "text", "layout_role" => "paragraph", "semantic_role" => "body", "structure_role" => "body",
            "policy_translate" => true, "translation_unit_id" => id, "translation_unit_kind" => "single",
        }
    }

    #[test]
    fn asks_once_for_repeated_text_and_not_at_all_for_connectives() {
        let text = "A sentence that has to be translated by the model.";
        let items = vec![item("a", 0, text), item("b", 0, "where:"), item("c", 3, text)];
        let schedule = Schedule::new(items, &Known::default(), 1, 4, &ControlContext::default()).unwrap();
        assert_eq!(schedule.duplicates, [("a".to_owned(), vec![Duplicate { item_id: "c".into(), page_idx: Some(3) }])]);
        assert_eq!(schedule.settled[0].1["translated_text"].as_str(), Some("其中："));
        assert_eq!(schedule.tasks.iter().map(|task| task.items.len()).collect::<Vec<_>>(), [1]);
    }

    #[test]
    fn copies_what_the_book_already_has_and_batches_short_lines() {
        let text = "A sentence that has to be translated by the model.";
        let mut done = item("a", 0, text);
        done.set("final_status", "translated").unwrap();
        done.set("translated_text", "一句要翻的话。").unwrap();
        let known = Known::of(&Pages::from([(0, vec![done])])).unwrap();
        let items = vec![item("b", 9, text), item("c", 9, "Usage"), item("d", 9, "Default handling"), item("e", 9, "Another sentence that has to be translated by the model.")];
        let schedule = Schedule::new(items, &known, 8, 4, &ControlContext::default()).unwrap();
        let (id, payload) = &schedule.settled[0];
        assert_eq!((id.as_str(), payload["translated_text"].as_str()), ("b", Some("一句要翻的话。")));
        assert_eq!(schedule.tasks.iter().map(|task| task.items.len()).collect::<Vec<_>>(), [3]);
    }

    #[test]
    fn keeps_pages_apart_for_the_executor() {
        let items = || vec![item("b", 1, "two"), item("a", 0, "one"), item("c", 1, "three")];
        let ids = |batches: Vec<Vec<Value>>| -> Vec<String> {
            batches.iter().map(|batch| batch.iter().map(|item| item["item_id"].as_str().unwrap()).collect()).collect()
        };
        assert_eq!(ids(split_pages(items(), 8).unwrap()), ["a", "bc"]);
        assert_eq!(ids(page_local(items(), 1).unwrap()), ["a", "b", "c"]);
    }
}
