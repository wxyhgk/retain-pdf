//! 译文里的一页：有哪些块，每块到底排什么字。

use retainpdf_blocks::Block;
use retainpdf_json::Value;
use retainpdf_py::{Py, Result};

use crate::engine_text::engine_text;
use crate::item_text::{item_text, ItemText};

/// 这些状态的块留着原文，也不擦。
const KEPT: [&str; 10] = [
    "empty_translation", "failed", "ignored", "keep_origin", "kept_origin", "not_translated", "preserve_source", "source_preserved", "skipped", "skip_translation",
];
const KEPT_DECISIONS: [&str; 5] = ["ignore", "keep_origin", "preserve_source", "skip", "skip_translation"];

#[derive(Debug, Clone)]
pub struct Page {
    /// 原件的第几页，从 0 数。
    pub index: usize,
    pub items: Vec<Value>,
    /// 每块交给引擎的字，空的不排。
    pub texts: Vec<ItemText>,
}

impl Page {
    pub fn new(index: usize, items: Vec<Value>) -> Result<Self> {
        let texts = items.iter().map(|item| {
            let found = item_text(item)?;
            // 公式坏到整理不了的块留着原文，不连累整本
            Ok(ItemText { text: engine_text(&found.text, found.keep_lines).unwrap_or_default(), ..found })
        });
        Ok(Self { index, texts: texts.collect::<Result<_>>()?, items })
    }
}

/// 翻译阶段说了这块留着原文。
pub fn is_kept(item: &Value) -> Result<bool> {
    let first = |keys: &[&str]| -> Result<String> {
        for key in keys {
            let label = item.label(key)?;
            if !label.is_empty() {
                return Ok(label);
            }
        }
        Ok(String::new())
    };
    let status = first(&["final_status", "translation_status", "status"])?;
    if !status.is_empty() {
        return Ok(KEPT.contains(&&*status));
    }
    let decision = first(&["decision", "translation_decision"])?;
    if !decision.is_empty() {
        return Ok(KEPT_DECISIONS.contains(&&*decision));
    }
    match item.field("should_translate")?.as_bool() {
        Some(should) => Ok(!should),
        None => Block::of(item)?.has_skip_translation_tag(),
    }
}
