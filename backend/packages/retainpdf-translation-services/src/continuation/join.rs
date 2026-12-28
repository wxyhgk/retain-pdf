//! 把同一段话的几块连成接续组：OCR 说的先认，剩下的按规则；拿不准的标成候选，留给模型。
use super::rules::{decide, is_head, is_tail, looks_like_caption, number, Decision, Part};
use super::{CANDIDATE, PROVIDER_JOINED, REVIEW_JOINED, RULE_JOINED};
use retainpdf_blocks::Block;
use retainpdf_json::Value;
use retainpdf_py::{squeeze, strip, Py, Result};
use retainpdf_translation_core::item::source_text;
use retainpdf_translation_core::reading_order::continuation_reading_order;
use retainpdf_translation_core::value::grouped;
use std::borrow::BorrowMut;
use std::collections::{BTreeMap, BTreeSet, HashMap};

/// 一段正文写到页底，翻过整页的图表接着写，中间最多隔这么多页。
const MAX_FLOAT_PAGES_BETWEEN: i64 = 2;

/// 一块的接续，算好以后一起写回去。
#[derive(Clone, Default)]
struct Link {
    group: String,
    decision: &'static str,
    prev_text: String,
    next_text: String,
    prev_candidate: String,
    next_candidate: String,
}

/// 重新算整本的接续，返回连上的块数。
pub fn annotate_continuations<T: BorrowMut<Value>>(book: &mut [T]) -> Result<usize> {
    let order = continuation_reading_order(&book.iter().map(|item| item.borrow()).collect::<Vec<_>>())?;
    let items: Vec<&Value> = order.iter().map(|index| book[*index].borrow()).collect();
    let links = link(&items)?;
    let mut joined = 0;
    for (index, link) in order.into_iter().zip(links) {
        joined += usize::from(!link.group.is_empty());
        let item = book[index].borrow_mut();
        item.set("continuation_group", link.group)?;
        item.set("continuation_prev_text", link.prev_text)?;
        item.set("continuation_next_text", link.next_text)?;
        item.set("continuation_decision", link.decision)?;
        item.set("continuation_candidate_prev_id", link.prev_candidate)?;
        item.set("continuation_candidate_next_id", link.next_candidate)?;
    }
    Ok(joined)
}

fn link(items: &[&Value]) -> Result<Vec<Link>> {
    let parts = items.iter().map(|item| Part::of(item)).collect::<Result<Vec<_>>>()?;
    let mut links = vec![Link::default(); items.len()];
    for scope in ["intra_page", "cross_page"] {
        for (group, chain) in provider_groups(items, &parts, scope)? {
            join(&mut links, &parts, &chain, &group, PROVIDER_JOINED);
        }
    }

    let roles = body_roles(items, &parts)?;
    let float_pages = float_only_pages(items, &parts)?;
    let decide = |a: usize, b: usize| -> Result<Decision> {
        // 中间隔的页只有图表时，当下一块就在紧挨着的下一页。
        let between = parts[b].page - parts[a].page - 1;
        let is_neighbor =
            (1..=MAX_FLOAT_PAGES_BETWEEN).contains(&between) && (parts[a].page + 1..parts[b].page).all(|page| float_pages.contains(&page));
        if is_neighbor {
            return decide(&parts[a], &Part { page: parts[a].page + 1, ..parts[b].clone() });
        }
        decide(&parts[a], &parts[b])
    };
    // 跨页的要从上一页最后一块接到下一页第一块；不知道头尾的不拦。
    let at_page_edge = |a: usize, b: usize| {
        let (tail, head) = (roles[a].unwrap_or(&parts[a].role), roles[b].unwrap_or(&parts[b].role));
        parts[a].page == parts[b].page || (tail.is_empty() || is_tail(tail)) && (head.is_empty() || is_head(head))
    };
    let next_part = |links: &[Link], after: usize| {
        let is_next = |at: &usize| {
            links[*at].decision != PROVIDER_JOINED && parts[*at].page >= parts[after].page && parts[*at].is_eligible
        };
        (after + 1..items.len()).find(is_next)
    };
    let ask = |links: &mut [Link], a: usize, b: usize| -> Result<()> {
        links[a].next_candidate = items[b].text("item_id")?.into_owned();
        links[b].prev_candidate = items[a].text("item_id")?.into_owned();
        for at in [a, b] {
            if links[at].group.is_empty() {
                links[at].decision = CANDIDATE;
            }
        }
        Ok(())
    };

    let (mut at, mut groups) = (0, 0);
    while at < items.len() {
        let first = at;
        at += 1;
        if links[first].decision == PROVIDER_JOINED || !parts[first].is_eligible {
            continue;
        }
        let mut chain = vec![first];
        while let Some(next) = next_part(&links, chain[chain.len() - 1]) {
            let last = chain[chain.len() - 1];
            let decision = decide(last, next)?;
            if decision == Decision::Join && at_page_edge(last, next) {
                chain.push(next);
                continue;
            }
            // 分数说接、头尾说不接：不悄悄接上，也不悄悄放过。已经连起来的一串到头了，拿不准的不再往后问。
            if decision == Decision::Join || decision == Decision::Ask && chain.len() == 1 {
                ask(&mut links, last, next)?;
            }
            break;
        }
        if chain.len() > 1 {
            groups += 1;
            let group = format!("cg-{:03}-{groups:03}", parts[first].page + 1);
            join(&mut links, &parts, &chain, &group, RULE_JOINED);
            at = chain[chain.len() - 1] + 1;
        }
    }
    Ok(links)
}

fn join(links: &mut [Link], parts: &[Part], chain: &[usize], group: &str, decision: &'static str) {
    for (position, at) in chain.iter().enumerate() {
        let text = |position: Option<usize>| {
            position.and_then(|position| chain.get(position)).map(|at| parts[*at].text.clone()).unwrap_or_default()
        };
        let link = &mut links[*at];
        link.group = group.into();
        link.decision = decision;
        link.prev_text = text(position.checked_sub(1));
        link.next_text = text(Some(position + 1));
        if decision == PROVIDER_JOINED {
            link.prev_candidate.clear();
            link.next_candidate.clear();
        }
    }
}

// ── OCR 说的 ────────────────────────────────────────────────────────────────

/// OCR 标了同一组、而且信得过的：（组号，按阅读顺序的各块）。
fn provider_groups(items: &[&Value], parts: &[Part], scope: &str) -> Result<Vec<(String, Vec<usize>)>> {
    let mut members = Vec::new();
    for (at, item) in items.iter().enumerate().filter(|(at, _)| parts[*at].is_eligible) {
        let is_same = |key: &str, expected: &str| Ok::<_, retainpdf_py::Error>(item.field(key)?.as_str() == Some(expected));
        if is_same("ocr_continuation_source", "provider")? && is_same("ocr_continuation_scope", scope)? {
            let group = strip(&item.text("ocr_continuation_group_id")?).to_owned();
            if !group.is_empty() {
                members.push((group, at));
            }
        }
    }
    let mut usable = Vec::new();
    for (group, mut chain) in grouped(members) {
        let mut ranks = HashMap::new();
        for at in &chain {
            let rank = items[*at].field("ocr_continuation_reading_order")?.as_i64().filter(|rank| *rank >= 0);
            let Some(rank) = rank else { break };
            ranks.insert(rank, *at);
        }
        if chain.len() < 2 || ranks.len() < chain.len() {
            continue;
        }
        chain = ranks.into_iter().collect::<BTreeMap<_, _>>().into_values().collect();
        let is_usable = match scope {
            "intra_page" => chain.iter().all(|at| parts[*at].page == parts[chain[0]].page),
            _ => crosses_one_page(items, parts, &chain)?,
        };
        if is_usable {
            usable.push((group, chain));
        }
    }
    Ok(usable)
}

/// 恰好从一页接到下一页，接的地方在页边上，两边的字也够多。
fn crosses_one_page(items: &[&Value], parts: &[Part], chain: &[usize]) -> Result<bool> {
    let mut crossings = 0;
    for pair in chain.windows(2) {
        let (a, b) = (&parts[pair[0]], &parts[pair[1]]);
        if a.page == b.page {
            continue;
        }
        let is_edge = |at: usize, part: &Part, double: &str| -> Result<bool> {
            Ok(match items[at].label("layout_mode")?.as_str() {
                "double" => part.zone == double,
                _ => matches!(part.zone.as_str(), "single_column" | "full_width"),
            })
        };
        let length = |part: &Part| part.text.chars().filter(|char| *char != ' ').count();
        let (before, after) = (length(a), length(b));
        let is_usable = b.page == a.page + 1
            && is_tail(&a.role)
            && is_head(&b.role)
            && is_edge(pair[0], a, "right_column")?
            && is_edge(pair[1], b, "left_column")?
            && before >= 8
            && after >= 8
            && before + after >= 32;
        if !is_usable {
            return Ok(false);
        }
        crossings += 1;
    }
    Ok(crossings == 1)
}

// ── 页的样子 ────────────────────────────────────────────────────────────────

/// 每一栏里只算能接续的块，谁是头、谁是尾。`layout_boundary_role` 把图注也算进去，页首是图注时，
/// 下面第一段正文就成了 `middle`。分栏排序不全的不知道前后还有什么，是 `None`。
fn body_roles(items: &[&Value], parts: &[Part]) -> Result<Vec<Option<&'static str>>> {
    let mut zones: BTreeMap<(i64, &str), Vec<(i64, usize)>> = BTreeMap::new();
    for (at, part) in parts.iter().enumerate().filter(|(_, part)| !part.role.is_empty()) {
        zones.entry((part.page, &part.zone)).or_default().push((number(items[at], "layout_zone_rank", -1)?, at));
    }
    let mut roles = vec![None; items.len()];
    for mut zone in zones.into_values() {
        zone.sort();
        let mut is_complete = true;
        for (expected, (rank, at)) in zone.iter().enumerate() {
            is_complete &= *rank == expected as i64 && number(items[*at], "layout_zone_size", -1)? == zone.len() as i64;
        }
        if !is_complete {
            continue;
        }
        let body: Vec<_> = zone.iter().map(|(_, at)| *at).filter(|at| parts[*at].is_eligible).collect();
        for (position, at) in body.iter().enumerate() {
            roles[*at] = Some(match position {
                _ if body.len() == 1 => "single",
                0 => "head",
                _ if position == body.len() - 1 => "tail",
                _ => "middle",
            });
        }
    }
    Ok(roles)
}

/// 有块、但全是图表、图注、脚注的页：段落可以隔着它接到下一页。有正文样的块或者标题的不算。
fn float_only_pages(items: &[&Value], parts: &[Part]) -> Result<BTreeSet<i64>> {
    let mut pages = BTreeMap::new();
    for (item, part) in items.iter().zip(parts) {
        let only_floats = pages.entry(part.page).or_insert(true);
        if *only_floats {
            *only_floats = !Block::of(item)?.is_plain_text() || looks_like_caption(&squeeze(&source_text(item)?))?;
        }
    }
    Ok(pages.into_iter().filter(|(_, only_floats)| *only_floats).map(|(page, _)| page).collect())
}

// ── 计数 ────────────────────────────────────────────────────────────────────

/// 各种接续各有几块。
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub struct ContinuationSummary {
    pub provider_joined: usize,
    pub rule_joined: usize,
    pub review_joined: usize,
    /// 拿不准、等模型看的。
    pub candidates: usize,
}

impl ContinuationSummary {
    pub fn of<'a>(items: impl IntoIterator<Item = &'a Value>) -> Result<Self> {
        let mut summary = Self::default();
        for item in items {
            match item.field("continuation_decision")?.as_str() {
                Some(PROVIDER_JOINED) => summary.provider_joined += 1,
                Some(RULE_JOINED) => summary.rule_joined += 1,
                Some(REVIEW_JOINED) => summary.review_joined += 1,
                Some(CANDIDATE) => summary.candidates += 1,
                _ => {}
            }
        }
        Ok(summary)
    }

    pub fn joined(&self) -> usize {
        self.provider_joined + self.rule_joined + self.review_joined
    }
}
