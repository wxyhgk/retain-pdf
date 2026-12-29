//! 交给 agent 之前，把不该翻的块标成保留原文，写明原因。
use crate::input::{block_source, is_heading, should_translate};
use retainpdf_blocks::Block;
use retainpdf_json::Value;
use retainpdf_language::{judge, Need};
use retainpdf_pdf::Document;
use retainpdf_py::{is_digits, repr, squeeze, Py, Result};
use retainpdf_regex::regex;
use retainpdf_stage_base::log;
use retainpdf_translation_core::payload::mark_policy_skip;
use retainpdf_translation_core::Pages;
use std::collections::{BTreeMap, BTreeSet};

/// 索引只在书的最后四分之一里认。
const INDEX_FROM_SHARE: f64 = 0.75;
const INDEX_HEADINGS: [&str; 7] =
    ["index", "subject index", "name index", "author index", "general index", "index of names", "index of subjects"];

/// 返回改了的页。
pub fn mark_untranslatable(book: &mut Pages, pdf: Option<&Document>) -> Result<BTreeSet<i64>> {
    let before = statuses(book)?;
    let headers = skip_running_headers(book, pdf)?;
    let index = skip_index(book)?;
    if headers + index > 0 {
        log!("book: agent keeps original for running headers={headers} index blocks={index}");
    }
    let nothing = skip_nothing_to_translate(book)?;
    if nothing.as_object().is_some_and(|counts| !counts.is_empty()) {
        log!("book: agent keeps original for blocks with nothing to translate {}", repr(&nothing));
    }
    let after = statuses(book)?;
    Ok(book.keys().copied().zip(before.iter().zip(&after)).filter(|(_, (old, new))| old != new).map(|(page, _)| page).collect())
}

fn statuses(book: &Pages) -> Result<Vec<Vec<Value>>> {
    book.values().map(|items| items.iter().map(|item| Ok(item.field("final_status")?.clone())).collect()).collect()
}

fn skip(item: &mut Value, reason: &str) -> Result<()> {
    mark_policy_skip(item, reason, reason)
}

/// OCR 认成标题的页眉，如 `[170] NOTES`：里面的数字正好是这一页印的页码。
fn skip_running_headers(book: &mut Pages, pdf: Option<&Document>) -> Result<usize> {
    let printed = printed_page_numbers(book, pdf)?;
    let header = regex!(r"^\[?(\d{1,4})\]?\s+\S.{0,48}$|^\S.{0,48}?\s+\[?(\d{1,4})\]?$");
    let mut count = 0;
    for (page, items) in book.iter_mut() {
        let Some(printed) = printed.get(page) else { continue };
        for item in items {
            if !should_translate(item)? || !is_heading(item)? {
                continue;
            }
            let source = block_source(item)?;
            let found = header.match_(&source)?;
            let number = found.and_then(|found| found.group(1).or(found.group(2))?.parse::<i64>().ok());
            if number == Some(*printed) {
                skip(item, "skip_running_header")?;
                count += 1;
            }
        }
    }
    Ok(count)
}

/// 每页书上印的页码：先看 PDF 的页码标签，没有再拿页脚的页码块算出全书差几页。
fn printed_page_numbers(book: &Pages, pdf: Option<&Document>) -> Result<BTreeMap<i64, i64>> {
    let labels = pdf.and_then(|pdf| pdf.printed_page_numbers().ok()).unwrap_or_default();
    let label = |page: &i64| Some((*page, (*labels.get(usize::try_from(*page).ok()?)?)?));
    let printed: BTreeMap<_, _> = book.keys().filter_map(label).collect();
    if !printed.is_empty() {
        return Ok(printed);
    }
    // 差几页、有几块这么说
    let mut offsets: Vec<(i64, usize)> = Vec::new();
    for (page, items) in book {
        for item in items {
            let text = block_source(item)?;
            if Block::of(item)?.sub_type()? != "page_number" || !is_digits(&text) {
                continue;
            }
            let Ok(number) = text.parse::<i64>() else { continue };
            let offset = page + 1 - number;
            match offsets.iter_mut().find(|(known, _)| *known == offset) {
                Some((_, count)) => *count += 1,
                None => offsets.push((offset, 1)),
            }
        }
    }
    let most = offsets.iter().rev().max_by_key(|(_, count)| *count).filter(|(_, count)| *count >= 3);
    Ok(most.map(|(offset, _)| book.keys().map(|page| (*page, page + 1 - offset)).collect()).unwrap_or_default())
}

/// 书后的索引，从标题的下一块到书尾：翻出来排序全乱，页码还是原书的。
fn skip_index(book: &mut Pages) -> Result<usize> {
    let Some(last) = book.keys().next_back().copied() else { return Ok(0) };
    let (mut started, mut count) = (false, 0);
    for (page, items) in book.iter_mut() {
        let is_near_end = *page as f64 >= last as f64 * INDEX_FROM_SHARE;
        for item in items {
            if started {
                if should_translate(item)? {
                    skip(item, "skip_back_matter_index")?;
                    count += 1;
                }
            } else if is_near_end && is_heading(item)? {
                let words = regex!(r"[^a-z ]+").sub(" ", &block_source(item)?.to_lowercase())?;
                started = INDEX_HEADINGS.contains(&&*squeeze(&words));
            }
        }
    }
    Ok(count)
}

/// 只有引注、纯数字、网址、代码、公式的块。交给模型只会原样交回、判成漏翻，最后进死信，用户以为没翻成。
/// 接续组的整组一起翻，不管。返回各种原因标了几块。
fn skip_nothing_to_translate(book: &mut Pages) -> Result<Value> {
    let mut counts = Value::from(retainpdf_json::Object::new());
    for item in book.values_mut().flatten() {
        if !should_translate(item)? || !item.text("final_status")?.is_empty() || item.children("translation_unit_member_ids")?.len() > 1 {
            continue;
        }
        if let Need::Nothing(kind) = judge(&block_source(item)?) {
            let reason = kind.label();
            skip(item, reason)?;
            let count = counts[reason].as_i64().unwrap_or_default();
            counts.set(reason, count + 1)?;
        }
    }
    Ok(counts)
}
