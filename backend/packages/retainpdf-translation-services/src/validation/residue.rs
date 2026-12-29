//! 译文里还剩多少没翻的话。话怎么算在 `retainpdf-language`，这里只管从块上取原文、看是不是文字块。
use retainpdf_blocks::Block;
use retainpdf_json::Value;
use retainpdf_language::{judge, leftover, Leftover, Need};
use retainpdf_py::{Py, Result};
use retainpdf_translation_core::placeholders::strip_placeholders;
use retainpdf_translation_core::value::{first, text};

/// 发给模型的原文，整组的优先；没有是空串。
pub fn unit_source_text(item: &Value) -> Result<&str> {
    const KEYS: &[&str] =
        &["translation_unit_protected_source_text", "group_protected_source_text", "protected_source_text", "source_text"];
    text(first(item, KEYS)?, "strip")
}

/// 公式原样送模型，不换成占位符。
pub fn is_direct_math(item: &Value) -> Result<bool> {
    Ok(item.trimmed("math_mode")? == "direct_typst")
}

/// 原文有整句的话，必须翻：模型说要保留原文也不行。
pub fn must_translate(item: &Value) -> Result<bool> {
    let block = Block::of(item)?;
    Ok(block.is_textual()
        && !block.is_reference_entry_or_legacy()?
        && judge(&strip_placeholders(unit_source_text(item)?)?) == Need::Prose)
}

/// 要翻的话还剩多少没翻。
pub(super) fn untranslated(item: &Value, translated: &str) -> Result<Leftover> {
    if !must_translate(item)? {
        return Ok(Leftover::None);
    }
    Ok(leftover(&strip_placeholders(unit_source_text(item)?)?, &strip_placeholders(translated)?))
}
