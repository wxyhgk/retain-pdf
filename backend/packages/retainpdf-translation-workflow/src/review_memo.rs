//! 模型判过的「这两块连不连」存盘，重试任务时不用再花钱问一遍。
//!
//! 每对记着两块原文的摘要：OCR 重做以后块号没变、内容变了的，对不上就不用。
use retainpdf_json::{object, Value};
use retainpdf_py::{read_json, squeeze, str_or_empty, Py, Result};
use retainpdf_stage_base::io::{save_json_atomic, Layout};
use retainpdf_translation_core::hash::sha256;
use retainpdf_translation_core::Pages;
use retainpdf_translation_services::continuation::Decisions;
use std::collections::HashMap;
use std::path::Path;

/// 重试时后端也按这个名字把它拷进新任务。
pub const CONTINUATION_REVIEW_MEMO_FILE_NAME: &str = "continuation-review-memo.json";
const SCHEMA: &str = "continuation_review_memo_v1";

/// 还能用的结论。文件没有、坏了是空的。
pub fn load(dir: &Path, book: &Pages) -> Result<Decisions> {
    let mut known = Decisions::new();
    let Ok(saved) = read_json(&dir.join(CONTINUATION_REVIEW_MEMO_FILE_NAME)) else { return Ok(known) };
    let Some(pairs) = saved["pairs"].as_array().filter(|_| saved["schema"].as_str() == Some(SCHEMA)) else { return Ok(known) };
    let items = items_by_id(book)?;
    for pair in pairs {
        let Some(joins) = pair["join"].as_bool() else { continue };
        let id = |key: &str| str_or_empty(&pair[key]).into_owned();
        let key = (id("prev_item_id"), id("next_item_id"));
        if digest(&items, &key)?.is_some_and(|digest| pair["digest"].as_str() == Some(&digest)) {
            known.insert(key, joins);
        }
    }
    Ok(known)
}

pub fn save(dir: &Path, book: &Pages, known: &Decisions) -> Result<()> {
    let items = items_by_id(book)?;
    let mut pairs = Vec::new();
    for (key, joins) in known {
        if let Some(digest) = digest(&items, key)? {
            pairs.push(object! {
                "prev_item_id" => key.0.as_str(), "next_item_id" => key.1.as_str(), "digest" => digest, "join" => *joins,
            });
        }
    }
    let memo = object! { "schema" => SCHEMA, "pairs" => pairs };
    save_json_atomic(&dir.join(CONTINUATION_REVIEW_MEMO_FILE_NAME), &memo, Layout::Line, true)
}

fn items_by_id(book: &Pages) -> Result<HashMap<String, &Value>> {
    let items = book.values().flatten().map(|item| Ok((item.text("item_id")?.into_owned(), item)));
    items.filter(|entry| !matches!(entry, Ok((id, _)) if id.is_empty())).collect()
}

/// 只看两块自己的原文；整段的、接续组的原文连上以后会变，用它永远对不上。
fn digest(items: &HashMap<String, &Value>, (prev, next): &(String, String)) -> Result<Option<String>> {
    let (Some(prev), Some(next)) = (items.get(prev), items.get(next)) else { return Ok(None) };
    let (prev, next) = (prev.text("source_text")?, next.text("source_text")?);
    Ok(Some(sha256(format!("{}\x1f{}", squeeze(&prev), squeeze(&next)))))
}
