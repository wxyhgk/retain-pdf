//! 不用问模型就知道该保留原文的块。
use super::command_listing::looks_like_command_listing;
use retainpdf_blocks::Block;
use retainpdf_json::Value;
use retainpdf_py::unicode::is_alnum;
use retainpdf_py::{is_space, prefix, squeeze, str_or_empty, strip, words, Py, Result};
use retainpdf_regex::{regex, Flags, Regex};
use retainpdf_translation_core::placeholders::strip_placeholders;
use retainpdf_translation_core::text_rules::looks_like_hard_nontranslatable_metadata;
use retainpdf_translation_core::value::{first_text, text};

/// 为什么保留原文；要翻的是 `None`。
pub fn keep_origin_reason(item: &Value) -> Result<Option<&'static str>> {
    const KEYS: &[&str] =
        &["translation_unit_protected_source_text", "group_protected_source_text", "protected_source_text", "source_text"];
    let source = first_text(item, KEYS)?;
    let source = strip(&source);
    let compact = squeeze(&strip_placeholders(source)?);
    let translate = policy_translate(item)?;
    let labels = labels(item)?;
    let block = Block::of(item)?;
    let raw_type = block.own_raw_type();

    if source.is_empty() {
        return Ok(Some("empty_source_text"));
    }
    if compact.is_empty() {
        return Ok(Some("placeholder_only"));
    }
    if translate == Some(false) {
        return Ok(Some("policy_skip"));
    }
    if labels.iter().any(|label| matches!(label.as_str(), "code" | "keep_origin" | "no_trans" | "skip_model_keep_origin")) {
        return Ok(Some("skip_model_keep_origin"));
    }
    if matches!(block.class(), "formula" | "image" | "table")
        || (block.class() == "unknown"
            && matches!(raw_type.as_str(), "display_formula" | "formula" | "image" | "table" | "chart"))
    {
        return Ok(Some("non_textual_raw_block"));
    }
    if looks_like_hard_nontranslatable_metadata(item)? {
        return Ok(Some("hard_metadata_fragment"));
    }
    if is_long_list(&compact)? {
        return Ok(Some("special_long_list_block"));
    }
    if is_hex_dump(source) {
        return Ok(Some("protocol_hex_dump"));
    }
    // 看没换过占位符的原文：占位符里的下划线、括号会被当成代码。
    if block.is_textual() && looks_like_command_listing(text(item.field("source_text")?, "split")?)? {
        return Ok(Some("command_listing"));
    }
    let is_label = compact.chars().count() <= 4 && compact.replace(' ', "").chars().all(is_alnum);
    if is_label
        && (block.is_caption_like()
            || (translate != Some(true) && item.trimmed("layout_zone")?.to_lowercase() == "non_flow"))
    {
        return Ok(Some("short_non_body_label"));
    }
    Ok(None)
}

/// 策略说翻不翻：块上写的 `should_translate: false` 最大，其次 `policy_translate`。没说是 `None`。
fn policy_translate(item: &Value) -> Result<Option<bool>> {
    let as_bool = |key: &str| -> Result<Option<bool>> {
        let value = item.field(key)?;
        Ok(value.as_bool().or_else(|| match strip(&str_or_empty(value)).to_lowercase().as_str() {
            "true" => Some(true),
            "false" => Some(false),
            _ => None,
        }))
    };
    if as_bool("should_translate")? == Some(false) {
        return Ok(Some(false));
    }
    match as_bool("policy_translate")? {
        Some(translate) => Ok(Some(translate)),
        None => Ok(Block::of(item)?.policy_translate()),
    }
}

fn labels(item: &Value) -> Result<Vec<String>> {
    let mut labels = vec![item.trimmed("skip_reason")?, item.trimmed("classification_label")?];
    let diagnostics = item.field("translation_diagnostics")?;
    if diagnostics.as_object().is_some() {
        labels.extend([diagnostics.trimmed("degradation_reason")?, diagnostics.trimmed("fallback_to")?]);
    }
    Ok(labels)
}

/// 每个词合多少个 `pattern`。
fn density(pattern: &Regex, text: &str, words: usize) -> Result<f64> {
    let count = pattern.finditer(text).try_fold(0, |count, found| found.map(|_| count + 1))?;
    Ok(count as f64 / words as f64)
}

/// 长长的作者、单位、致谢名单。
fn is_long_list(text: &str) -> Result<bool> {
    let words = words(text).count();
    if text.chars().count() < 900 || words < 130 {
        return Ok(false);
    }
    let commas = text.matches(',').count() as f64 / words as f64;
    let numbers = density(regex!(r"(?:^|\s)(?:\d{1,3}|[A-Z])[\.)]\s+"), text, words)?;
    let superscripts = density(regex!(r"\$\s*\^\s*\{?[\d,\-\s]+\}?\s*\$"), text, words)?;
    let names = density(regex!(r"\b[A-Z][a-zA-Z'\-]{2,}\b"), text, words)?;
    let heading = regex!(
        r"\b(data contributors?|contributors?|authors?|affiliations?|corresponding authors?|acknowledgements?)\b",
        Flags::IGNORECASE
    );
    let has_heading = heading.search(prefix(text, 300))?.is_some();
    Ok((has_heading && (commas >= 0.12 || superscripts >= 0.08))
        || numbers >= 0.12
        || (numbers >= 0.06 && commas >= 0.04)
        || (superscripts >= 0.14 && commas >= 0.10)
        || (commas >= 0.28 && names >= 0.50))
}

/// 协议报文、十六进制转储。
fn is_hex_dump(text: &str) -> bool {
    let tokens = text.split(is_space).filter(|token| !token.is_empty());
    let (mut total, mut bytes) = (0, 0);
    for token in tokens {
        total += 1;
        bytes += usize::from(token.len() == 2 && token.bytes().all(|byte| byte.is_ascii_hexdigit()));
    }
    let ratio = bytes as f64 / f64::from(total.max(1));
    total >= 24 && ((bytes >= 32 && ratio >= 0.55) || (bytes >= 128 && ratio >= 0.35))
}
