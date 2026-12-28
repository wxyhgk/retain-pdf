//! 规则拿不准的一对对，把握大的直接连，剩下的问模型。模型只是顾问，问不到就照规则的。
use super::rules::{break_score, is_head, is_tail, join_score, Part};
use super::REVIEW_JOINED;
use retainpdf_json::{object, to_string, Style, Value};
use retainpdf_py::{squeeze, truthy, Py, Result};
use retainpdf_translation_core::orchestration::{annotate_payload_layout_zones, finalize_orchestration_metadata};
use retainpdf_translation_core::payload::flat;
use retainpdf_translation_core::value::{bbox, get_or, grouped};
use retainpdf_translation_core::{prompts, Pages};
use std::collections::{BTreeMap, BTreeSet, HashMap};
use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::mpsc;

const BATCH_SIZE: usize = 24;

/// （前一块，后一块）→ 模型说连不连。
pub type Decisions = BTreeMap<(String, String), bool>;

/// 一次问模型的几对。
#[derive(Clone, Debug)]
pub struct PairBatch {
    /// 日志、请求里的名字，`continuation-review 1/3`。
    pub label: String,
    pairs: Vec<Value>,
}

impl PairBatch {
    /// 系统提示词、用户消息。
    pub fn messages(&self) -> [String; 2] {
        let user = object! { "task" => prompts::CONTINUATION_REVIEW_TASK, "pairs" => self.pairs.clone() };
        [prompts::CONTINUATION_REVIEW_SYSTEM.into(), to_string(&user, &Style::utf8(None))]
    }

    /// 这一批的身份，按块号排好：同样几对的请求算同一个。
    pub fn scope(&self) -> Vec<(String, String)> {
        let mut keys: Vec<_> = self.pairs.iter().map(key_of).collect();
        keys.sort();
        keys
    }
}

/// 问模型。返回 `pair_id` → 连不连；这一批没问到、又不碍事的（暂时性的上游错误，答得认不出来）是空的。
/// 重试、认哪些错误可以放过，都归它。
pub type AskModel<'a> = dyn Fn(&PairBatch) -> Result<HashMap<String, bool>> + Sync + 'a;

pub struct ContinuationReview<'a> {
    pub ask: &'a AskModel<'a>,
    /// 同时问几批。
    pub workers: usize,
    /// 每问完一批：（问完几批，一共几批）。
    pub on_progress: &'a mut dyn FnMut(usize, usize),
    /// 有了新结论，调用方落盘。结论是花钱问来的，不等全部问完。
    pub on_decided: &'a mut dyn FnMut(&Pages, &Decisions) -> Result<()>,
}

/// 处理整本的候选，返回连上的块数。`known` 里有结论的不再问，问到的加进去。连上了才调 `save`。
///
/// 有一批出错时，已经在问的照样等它问完、记下，再报错。
pub fn review_continuations(
    book: &mut Pages, known: &mut Decisions, review: ContinuationReview, save: impl FnOnce(&mut Pages) -> Result<()>,
) -> Result<usize> {
    let pairs = candidate_pairs(book)?;
    let count = pairs.len();
    let pairs: Vec<_> = pairs.into_iter().filter(|pair| pair.is_at_boundary).collect();
    if pairs.len() != count {
        println!("book: continuation review filtered {count} -> {} boundary pairs", pairs.len());
    }
    if pairs.is_empty() {
        finalize_orchestration_metadata(&mut flat(book))?;
        return Ok(0);
    }
    let count = pairs.len();
    let (mut approved, mut unsure) = (Vec::new(), Vec::new());
    for pair in pairs {
        match pair.verdict {
            Some(true) => approved.push(key_of(&pair.payload)),
            Some(false) => {}
            None => unsure.push(pair.payload),
        }
    }
    let remembered = unsure.iter().filter(|pair| known.contains_key(&key_of(pair))).count();
    unsure.retain(|pair| match known.get(&key_of(pair)) {
        Some(true) => {
            approved.push(key_of(pair));
            false
        }
        Some(false) => false,
        None => true,
    });
    if remembered > 0 {
        println!("book: continuation review reused={remembered} decided pairs");
    }
    if !approved.is_empty() || unsure.len() != count {
        println!(
            "book: continuation review short-circuit auto_join={} skip_review={} remaining_review={}",
            approved.len(), count - unsure.len() - approved.len(), unsure.len()
        );
    }
    let is_reviewed = !unsure.is_empty();
    if is_reviewed {
        ask_model(book, known, unsure, &mut approved, review)?;
    }
    let applied = apply_joins(&mut flat(book), &approved)?;
    for items in book.values_mut() {
        annotate_payload_layout_zones(items)?;
    }
    finalize_orchestration_metadata(&mut flat(book))?;
    if applied > 0 {
        save(book)?;
        let source = if is_reviewed { "pairs" } else { "auto-joined pairs" };
        println!("book: continuation review approved={applied} items from {source}={}", approved.len());
    }
    Ok(applied)
}

fn ask_model(
    book: &Pages, known: &mut Decisions, pairs: Vec<Value>, approved: &mut Vec<(String, String)>, review: ContinuationReview,
) -> Result<()> {
    let ContinuationReview { ask, workers, on_progress, on_decided } = review;
    let count = pairs.len().div_ceil(BATCH_SIZE);
    let mut batches = Vec::new();
    for (index, pairs) in pairs.chunks(BATCH_SIZE).enumerate() {
        let mut pairs = pairs.to_vec();
        for (offset, pair) in pairs.iter_mut().enumerate() {
            pair.set("pair_id", format!("pair-{:03}-{:03}", index + 1, offset + 1))?;
        }
        batches.push(PairBatch { label: format!("continuation-review {}/{count}", index + 1), pairs });
    }
    let mut record = |batch: &PairBatch, answer: HashMap<String, bool>| -> Result<()> {
        let mut decided = Decisions::new();
        for pair in &batch.pairs {
            // 没答的不能记成「不连」，下次照旧问。
            if let Some(joins) = answer.get(&*pair.text("pair_id")?) {
                decided.insert(key_of(pair), *joins);
            }
        }
        approved.extend(decided.iter().filter(|(_, joins)| **joins).map(|(key, _)| key.clone()));
        if !decided.is_empty() {
            known.extend(decided);
            on_decided(book, known)?;
        }
        Ok(())
    };
    if workers <= 1 || count == 1 {
        for (index, batch) in batches.iter().enumerate() {
            record(batch, ask(batch)?)?;
            on_progress(index + 1, count);
        }
        return Ok(());
    }
    let next = AtomicUsize::new(0);
    let (sender, answers) = mpsc::channel();
    std::thread::scope(|scope| {
        for _ in 0..workers.min(count) {
            let (sender, batches, next) = (sender.clone(), &batches, &next);
            scope.spawn(move || {
                while let Some(batch) = batches.get(next.fetch_add(1, Ordering::Relaxed)) {
                    if sender.send((batch, ask(batch))).is_err() {
                        break;
                    }
                }
            });
        }
        drop(sender);
        let (mut done, mut failure) = (0, None);
        for (batch, answer) in answers {
            match answer {
                Ok(answer) => {
                    record(batch, answer)?;
                    done += 1;
                    if failure.is_none() {
                        on_progress(done, count);
                    }
                }
                Err(error) => {
                    next.store(count, Ordering::Relaxed);
                    failure.get_or_insert(error);
                }
            }
        }
        failure.map_or(Ok(()), Err)
    })
}

// ── 候选 ────────────────────────────────────────────────────────────────────

struct Candidate {
    /// 给模型看的。
    payload: Value,
    /// 跨页、跨栏，或者在一栏的头尾；别的不用问。
    is_at_boundary: bool,
    /// 分数差得远的不用问。
    verdict: Option<bool>,
}

fn key_of(pair: &Value) -> (String, String) {
    let text = |key: &str| pair[key].as_str().unwrap_or_default().to_owned();
    (text("prev_item_id"), text("next_item_id"))
}

fn candidate_pairs(book: &Pages) -> Result<Vec<Candidate>> {
    let mut by_id = HashMap::new();
    for item in book.values().flatten() {
        by_id.insert(item.text("item_id")?, item);
    }
    let (mut seen, mut pairs) = (BTreeSet::new(), Vec::new());
    for item in book.values().flatten() {
        let (id, next_id) = (item.text("item_id")?, item.text("continuation_candidate_next_id")?);
        let Some(next) = by_id.get(&next_id).filter(|_| !id.is_empty() && !next_id.is_empty()) else { continue };
        if !seen.insert((id.clone(), next_id.clone())) {
            continue;
        }
        let (a, b) = (Part::of(item)?, Part::of(next)?);
        let payload = object! {
            "prev_item_id" => &*id,
            "next_item_id" => &*next_id,
            "prev_text" => a.text.as_str(),
            "next_text" => b.text.as_str(),
            "prev_page_idx" => get_or(item, "page_idx", -1)?,
            "next_page_idx" => get_or(next, "page_idx", -1)?,
            "prev_bbox" => bbox(item)?.unwrap_or_default().into_owned(),
            "next_bbox" => bbox(next)?.unwrap_or_default().into_owned(),
        };
        let (joins, breaks) = (join_score(&a, &b)?, break_score(&a, &b)?);
        let is_edge = |part: &Part| is_head(&part.role) || is_tail(&part.role);
        let is_repaired = truthy(item.field("provider_body_repair_applied")?) || truthy(next.field("provider_body_repair_applied")?);
        let is_at_boundary = if a.page != b.page {
            true
        } else if a.zone != b.zone {
            a.crosses_column_at_boundary(&b) || joins.is_some()
        } else {
            is_edge(&a) || is_edge(&b)
        };
        // 不可能接的按 -999 分比。
        let joins = joins.unwrap_or(-999);
        let verdict = if joins >= 7 && joins >= breaks + 4 {
            Some(true)
        } else if breaks >= 6 && breaks >= joins + 3 {
            Some(false)
        } else {
            None
        };
        pairs.push(Candidate { payload, is_at_boundary: is_at_boundary && !is_repaired, verdict });
    }
    Ok(pairs)
}

// ── 连起来 ──────────────────────────────────────────────────────────────────

/// 一块属于哪一串，按并查集记。
struct Chains(Vec<Option<usize>>);

impl Chains {
    fn find(&mut self, mut at: usize) -> usize {
        while let Some(parent) = self.0[at].filter(|parent| *parent != at) {
            self.0[at] = self.0[parent];
            at = parent;
        }
        *self.0[at].get_or_insert(at)
    }

    fn join(&mut self, a: usize, b: usize) {
        let (a, b) = (self.find(a), self.find(b));
        self.0[a] = Some(b);
    }
}

/// 说好要连的一对对连成组。原来就在组里的，整组一起并进来，按阅读顺序排成一串。返回改了的块数。
fn apply_joins(items: &mut [&mut Value], approved: &[(String, String)]) -> Result<usize> {
    if approved.is_empty() {
        return Ok(0);
    }
    let (mut index, mut groups) = (HashMap::new(), Vec::new());
    for (at, item) in items.iter().enumerate() {
        index.insert(item.text("item_id")?.into_owned(), at);
        let group = item.text("continuation_group")?;
        if !group.is_empty() {
            groups.push((group.into_owned(), at));
        }
    }
    let mut chains = Chains(vec![None; items.len()]);
    let pairs: Vec<_> = approved.iter().filter_map(|(a, b)| Some([*index.get(a)?, *index.get(b)?])).collect();
    for [a, b] in &pairs {
        chains.join(*a, *b);
    }
    let touched: BTreeSet<_> = pairs.iter().flatten().map(|at| chains.find(*at)).collect();
    for (_, members) in grouped(groups) {
        if members.iter().any(|at| chains.0[*at].is_some() && touched.contains(&chains.find(*at))) {
            for member in &members[1..] {
                chains.join(members[0], *member);
            }
        }
    }
    let mut merged: HashMap<usize, Vec<usize>> = HashMap::new();
    for at in 0..items.len() {
        if chains.0[at].is_some() {
            merged.entry(chains.find(at)).or_default().push(at);
        }
    }
    let mut merged: Vec<_> = merged.into_values().filter(|chain| chain.len() > 1).collect();
    merged.sort();
    let mut changed = 0;
    for (number, chain) in merged.iter().enumerate() {
        let group = format!("cg-review-{:04}", 1001 + number);
        let texts = chain.iter().map(|at| Ok(squeeze(&items[*at].text("protected_source_text")?))).collect::<Result<Vec<_>>>()?;
        for (position, at) in chain.iter().enumerate() {
            let item = &mut *items[*at];
            let is_same = item.field("continuation_decision")?.as_str() == Some(REVIEW_JOINED)
                && item.field("continuation_group")?.as_str() == Some(&group);
            changed += usize::from(!is_same);
            let text = |position: Option<usize>| position.and_then(|at| texts.get(at)).map_or("", String::as_str);
            item.set("continuation_group", group.as_str())?;
            item.set("continuation_decision", REVIEW_JOINED)?;
            item.set("continuation_candidate_prev_id", "")?;
            item.set("continuation_candidate_next_id", "")?;
            item.set("continuation_prev_text", text(position.checked_sub(1)))?;
            item.set("continuation_next_text", text(Some(position + 1)))?;
        }
    }
    Ok(changed)
}
