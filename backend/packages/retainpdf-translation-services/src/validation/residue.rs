//! 译文里还剩多少英文。
use super::similarity::ratio;
use retainpdf_blocks::Block;
use retainpdf_json::Value;
use retainpdf_py::unicode::{is_alnum, is_alpha, is_lower};
use retainpdf_py::{is_space, squeeze, strip, truthy, Py, Result};
use retainpdf_regex::{regex, Regex};
use retainpdf_translation_core::placeholders::{formula_token, strip_placeholders};
use retainpdf_translation_core::text_rules::{looks_like_code_literal, looks_like_reference_entry_text, looks_like_url_fragment};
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

fn english_word() -> &'static Regex {
    regex!(r"[A-Za-z]+(?:[-'][A-Za-z]+)?")
}

fn count(pattern: &Regex, text: &str) -> Result<usize> {
    pattern.finditer(text).try_fold(0, |count, found| Ok(found.map(|_| count + 1)?))
}

fn chinese_chars(text: &str) -> usize {
    text.chars().filter(|char| ('\u{4e00}'..='\u{9fff}').contains(char)).count()
}

fn has_link(text: &str) -> bool {
    ["@", "http://", "https://"].iter().any(|mark| text.contains(mark))
}

/// 像一段英文的话：不是代码、网址，至少 8 个词。
pub fn looks_like_english_prose(text: &str) -> Result<bool> {
    let text = strip_placeholders(text)?;
    let text = strip(&text);
    Ok(!text.is_empty()
        && !looks_like_code_literal(text)?
        && !has_link(text)
        && !looks_like_url_fragment(text)?
        && count(english_word(), text)? >= 8
        && text.chars().filter(|char| is_alpha(*char)).count() >= 30)
}

/// 原文是一段英文正文，模型说要保留原文也不行，必须翻。
pub fn must_translate(item: &Value) -> Result<bool> {
    let source = strip(unit_source_text(item)?);
    let block = Block::of(item)?;
    if source.is_empty()
        || looks_like_code_literal(source)?
        || is_garbled(source)?
        || regex!(r"^[A-Za-z][A-Za-z0-9._/-]{0,7}$").fullmatch(source)?.is_some()
        || !block.is_plain_bodylike()
    {
        return Ok(false);
    }
    let least_words = if truthy(item.field("continuation_group")?) {
        6
    } else if is_direct_math(item)? || has_formula_map(item)? {
        5
    } else {
        8
    };
    Ok(count(english_word(), &strip_placeholders(source)?)? >= least_words && looks_like_english_prose(source)?)
}

fn has_formula_map(item: &Value) -> Result<bool> {
    Ok(truthy(first(item, &["formula_map", "translation_unit_formula_map"])?))
}

fn is_garbled(text: &str) -> Result<bool> {
    let text = strip_placeholders(text)?;
    let visible = text.chars().filter(|char| !is_space(*char));
    let total = visible.clone().count();
    let odd = visible.filter(|char| !is_alnum(*char) && !".,;:!?()[]{}'\"-_/+*&%$#=@".contains(*char)).count();
    Ok(total == 0 || text.contains('\u{fffd}') || odd as f64 / total as f64 > 0.35)
}

/// 译文里十个词以上的整段英文。
fn long_english_spans(text: &str) -> Result<Vec<String>> {
    let text = strip_placeholders(text)?;
    let mut spans = Vec::new();
    for found in regex!(r"[A-Za-z][A-Za-z0-9\s,;:()'./%+-]{30,}").finditer(&text) {
        let span = squeeze(found?.as_str());
        // 谱线、数值列表这类数字很密的本来就该照抄。
        let letters = span.chars().filter(char::is_ascii_alphabetic).count();
        let digits = span.chars().filter(char::is_ascii_digit).count();
        let is_data = digits >= ((letters as f64 * 0.35) as usize).max(6);
        if !is_data && count(english_word(), &span)? >= 10 && looks_like_english_prose(&span)? {
            spans.push(span);
        }
    }
    Ok(spans)
}

/// 去掉占位符、标点，小写，只剩词。
fn english_surface(text: &str) -> Result<String> {
    let text = squeeze(&strip_placeholders(text)?).to_lowercase();
    Ok(squeeze(&regex!(r"[^a-z0-9]+").sub(" ", &text)?))
}

/// 译文基本就是把原文抄了一遍。
fn is_mostly_copied(source: &str, translated: &str) -> Result<bool> {
    let (source, translated) = (english_surface(source)?, english_surface(translated)?);
    if source.is_empty() || translated.is_empty() {
        return Ok(false);
    }
    Ok(source == translated
        || (source.len().min(translated.len()) >= 32 && ratio(source.as_bytes(), translated.as_bytes()) >= 0.82))
}

/// 隶属、通讯作者的标记。上标数字、Unicode 的星号也要认，否则它们会被当成独立的作者。
const AFFILIATION_MARKS: &str = " *†‡§¶⁎∗✉#0123456789⁰¹²³⁴⁵⁶⁷⁸⁹,;.";

fn is_affiliation_mark(segment: &str) -> bool {
    let segment = strip(segment);
    let is_letter = segment.chars().count() <= 2 && segment.chars().all(is_alpha) && is_lower(segment);
    is_letter || segment.chars().all(|char| AFFILIATION_MARKS.contains(char))
}

/// 一行作者名字：照抄不算没翻。
fn is_author_list(text: &str) -> Result<bool> {
    let text = strip_placeholders(text)?;
    let text = strip(&text);
    if text.is_empty() || text.chars().count() > 240 || has_link(text) {
        return Ok(false);
    }
    // 字母要管到 Latin Extended-A，否则 Uludağ、Serdaroğlu 这样的名字一个都认不出来。
    let name = regex!(r"\b(?:[A-Z]\.\s*)?[A-ZÀ-ÖØ-Þ\u0100-\u017F][A-Za-zÀ-ÖØ-öø-ÿ\u0100-\u017F'`´.-]{1,}\b");
    let (mut segments, mut names) = (0, 0);
    let text = text.replace(" and ", ", ");
    for segment in regex!(r",|;|\band\b").split(&text, 0)?.into_iter().flatten() {
        let segment = segment.trim_matches(|char| AFFILIATION_MARKS.contains(char));
        if !is_affiliation_mark(segment) {
            segments += 1;
            names += usize::from((2..=5).contains(&count(name, segment)?));
        }
    }
    Ok(segments >= 3 && names >= (segments - 1).max(3))
}

/// 译文的英文多到什么程度，从重到轻。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(super) enum Residue {
    /// 把原文抄了一遍，一个汉字都没有。
    Untranslated,
    /// 有汉字，也有整段照抄的英文。
    Mixed,
    /// 英文偏多，不一定错。
    Heavy,
}

pub(super) fn english_residue(item: &Value, translated: &str) -> Result<Option<Residue>> {
    let translated = strip(translated);
    if translated.is_empty() || !must_translate(item)? {
        return Ok(None);
    }
    let source = strip(unit_source_text(item)?);
    let block = Block::of(item)?;
    let is_reference = block.is_reference_entry_or_legacy()?
        || (block.is_metadata_like() && looks_like_reference_entry_text(strip(&strip_placeholders(source)?))?);
    if is_reference || !looks_like_english_prose(source)? {
        return Ok(None);
    }

    let plain = strip_placeholders(translated)?;
    let (chinese, english) = (chinese_chars(&plain), count(english_word(), &plain)?);
    let spans = long_english_spans(translated)?;
    let is_group = truthy(item.field("continuation_group")?);
    let has_formulas = is_group || has_formula_map(item)?;
    // 公式多、保留了几个英文术语的正常译文。
    let keeps_terms = (has_formulas || is_direct_math(item)?)
        && chinese >= 6
        && spans.is_empty()
        && english <= (chinese * 2).max(24)
        && (1..=8).contains(&longest_english_chunk(&plain)?);
    let is_formula_dense = has_formulas && count(formula_token(), source)? >= if is_group { 1 } else { 3 };

    let is_fine = keeps_terms || (is_direct_math(item)? && chinese > 0) || is_author_list(source)?;
    let is_heavy = !is_fine
        && (!spans.is_empty()
            || (english >= 12 && (chinese == 0 || (!is_formula_dense && english >= (chinese / 2).max(12)))));
    if is_heavy && chinese == 0 && is_mostly_copied(source, translated)? {
        return Ok(Some(Residue::Untranslated));
    }
    if !is_formula_dense && !keeps_terms && chinese > 0 {
        for span in &spans {
            if count(english_word(), span)? >= 12 && is_mostly_copied(source, span)? {
                return Ok(Some(Residue::Mixed));
            }
        }
    }
    Ok(is_heavy.then_some(Residue::Heavy))
}

/// 最长的一串连着的英文有几个词。
fn longest_english_chunk(text: &str) -> Result<usize> {
    let mut longest = 0;
    for found in regex!(r"[A-Za-z][A-Za-z0-9'./%+\-]*(?:\s+[A-Za-z][A-Za-z0-9'./%+\-]*)*").finditer(text) {
        longest = longest.max(count(english_word(), found?.as_str())?);
    }
    Ok(longest)
}
