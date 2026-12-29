//! 占位符：别名、保护术语、去重，和对不上时打的日志。
use retainpdf_json::{Object, Value};
use retainpdf_model_client::payload::{result_entry, text_preview};
use retainpdf_py::{dict, items_or_empty, repr, str_or_empty, strip, truthy, Py, Result};
use retainpdf_regex::{regex, Flags};
use retainpdf_stage_base::log;
use retainpdf_translation_core::payload::{protect_glossary_terms, protected_map_from_formula_map};
use retainpdf_translation_core::placeholders::{formula_token, placeholder, placeholder_sequence};
use retainpdf_translation_core::terms::GlossaryEntry;
use retainpdf_translation_services::validation::{is_direct_math, unit_source_text, Reason};
use std::collections::HashMap;

use crate::error::Error;

pub fn has_formulas(item: &Value) -> Result<bool> {
    Ok(!is_direct_math(item)? && formula_token().search(unit_source_text(item)?)?.is_some())
}

pub fn formula_count(source: &str) -> Result<usize> {
    let mut count = 0;
    for found in regex!(r"<[ft]\d+-[0-9a-z]{3}/>|\[\[FORMULA_\d+]]", Flags::NONE).finditer(source) {
        found?;
        count += 1;
    }
    Ok(count)
}

/// 多余的重复占位符去掉；少了、多了没见过的都不动，返回 `None`。
pub fn drop_repeated(source: &str, translated: &str) -> Result<Option<String>> {
    let wanted = placeholder_sequence(source)?;
    let found = placeholder().finditer(translated).collect::<std::result::Result<Vec<_>, _>>()?;
    let seen: Vec<&str> = found.iter().map(|found| found.as_str()).collect();
    if wanted.is_empty() || seen.len() <= wanted.len() {
        return Ok(None);
    }
    let count = |names: &[&str]| {
        let mut counts = HashMap::new();
        names.iter().for_each(|name| *counts.entry((*name).to_owned()).or_insert(0) += 1);
        counts
    };
    let (wanted_counts, seen_counts) = (count(&wanted), count(&seen));
    if seen_counts.iter().any(|(name, count)| wanted_counts.get(name).is_none_or(|wanted| count < wanted)) {
        return Ok(None);
    }
    // 按原文的顺序各留一个
    let mut wanted_left = wanted.iter().peekable();
    let (mut text, mut end) = (String::new(), 0);
    for found in &found {
        text.push_str(&translated[end..found.start()]);
        if wanted_left.next_if(|name| **name == found.as_str()).is_some() {
            text.push_str(found.as_str());
        }
        end = found.end();
    }
    if wanted_left.peek().is_some() {
        return Ok(None);
    }
    text.push_str(&translated[end..]);
    let text = tidy(&text)?;
    Ok((placeholder_sequence(&text)? == wanted).then(|| strip(&text).to_owned()))
}

/// 去掉占位符、拼回句子以后留下的多余空格。
pub fn tidy(text: &str) -> Result<String> {
    let text = regex!(r"[ \t]{2,}", Flags::NONE).sub(" ", text)?;
    Ok(regex!(r"\s+([,.;:!?])", Flags::NONE).sub(r"\1", &text)?)
}

/// 把要照术语表写死的词换成占位符。只保护术语，不碰公式：识别给的公式边界常常是错的，锁死只会把错边界固定下来。
pub fn with_protected_terms(item: &Value, glossary: &[GlossaryEntry]) -> Result<Value> {
    let map_of = |unit: &str, own: &str| -> Result<Vec<Value>> {
        let value = item.field(unit)?;
        let value = if truthy(value) { value } else { item.field(own)? };
        Ok(items_or_empty(value)?.into_owned())
    };
    let mut existing = map_of("translation_unit_protected_map", "protected_map")?;
    if existing.is_empty() {
        existing = protected_map_from_formula_map(&map_of("translation_unit_formula_map", "formula_map")?.into())?;
    }
    let source = unit_source_text(item)?;
    let (text, map) = protect_glossary_terms(source, glossary, &existing)?;
    let mut item = item.clone();
    if text != source || map != existing {
        for key in ["translation_unit_protected_source_text", "protected_source_text"] {
            item.set(key, text.as_str())?;
        }
        for key in ["translation_unit_protected_map", "protected_map"] {
            item.set(key, map.clone())?;
        }
    }
    Ok(item)
}

/// 占位符换成不容易被模型改坏的 `@@P1@@`：（占位符，别名）。
pub fn aliases(item: &Value) -> Result<Vec<(String, String)>> {
    let mut names: Vec<String> = Vec::new();
    for name in placeholder_sequence(unit_source_text(item)?)? {
        if !names.iter().any(|seen| seen == name) {
            names.push(name.into());
        }
    }
    let free: Vec<_> = (1..).map(|id| format!("@@P{id}@@")).filter(|alias| !names.contains(alias)).take(names.len()).collect();
    Ok(names.into_iter().zip(free).collect())
}

pub fn with_aliases(item: &Value, aliases: &[(String, String)]) -> Result<Value> {
    let mut item = item.clone();
    let keys = [
        "source_text", "protected_source_text", "mixed_original_protected_source_text", "translation_unit_protected_source_text",
        "group_protected_source_text",
    ];
    for key in keys {
        if truthy(item.field(key)?) {
            let text = aliases.iter().fold(item.text(key)?.into_owned(), |text, (name, alias)| text.replace(name, alias));
            item.set(key, text)?;
        }
    }
    Ok(item)
}

pub fn restore_aliases(payload: &Value, aliases: &[(String, String)]) -> Result<Value> {
    let text = aliases.iter().fold(payload.text("translated_text")?.into_owned(), |text, (name, alias)| text.replace(alias, name));
    Ok(rebuilt(payload, &text))
}

/// 换了译文的结果，状态照旧。
pub fn rebuilt(payload: &Value, text: &str) -> Value {
    let mut out = result_entry(&str_or_empty(&payload["decision"]), text);
    if let (true, Some(out)) = (truthy(&payload["final_status"]), out.as_object_mut()) {
        out.insert("final_status", str_or_empty(&payload["final_status"]).into_owned());
    }
    if let (true, Some(out)) = (truthy(&payload["keep_reason"]), out.as_object_mut()) {
        out.insert("keep_reason", payload["keep_reason"].clone());
    }
    out
}

/// 术语占位符换回来；公式的照旧，等落盘时统一还原。
pub fn restore_terms(payload: Value, item: &Value) -> Result<Value> {
    let map = item.field("translation_unit_protected_map")?;
    let map = if truthy(map) { map } else { item.field("protected_map")? };
    let mut terms = Vec::new();
    for entry in items_or_empty(map)?.iter() {
        if matches!(&*entry.text("token_type")?, "term" | "formula") {
            terms.push(entry.clone());
        }
    }
    if terms.is_empty() {
        return Ok(payload);
    }
    let text = payload.text("translated_text")?;
    if text.is_empty() {
        return Ok(payload);
    }
    let text = retainpdf_translation_core::payload::restore_protected_tokens(&text, &terms.into())?;
    let mut restored: Object = dict(&payload)?;
    restored.insert("translated_text", text);
    Ok(restored.into())
}

/// 按占位符翻时另外交代的规矩。
pub fn stability_rules(sequence: &[String]) -> String {
    if sequence.is_empty() {
        return String::new();
    }
    format!(
        "Placeholder safety rules for this item:\n\
         - Allowed placeholders exactly: {}\n\
         - Placeholder sequence in source_text: {}\n\
         - Keep placeholders as atomic tokens.\n\
         - Do not invent, renumber, duplicate, omit, split, or reorder placeholders.\n\
         - If a placeholder stands for a whole formula or expression, keep that placeholder as one unit.",
        sequence.join(", "),
        sequence.join(" -> ")
    )
}

pub fn log_mismatch(label: &str, item: &Value, error: &Error) -> Result<()> {
    let list = |names: &[String]| repr(&names.iter().map(String::as_str).collect());
    let (source, translated) = match error {
        Error::Rejected(rejection) => (&*rejection.source_text, &*rejection.translated_text),
        _ => ("", ""),
    };
    let source = if source.is_empty() { unit_source_text(item)? } else { source };
    log!("{label}: placeholder diagnostic item={} block_type={}", field(item, "item_id")?, field(item, "block_type")?);
    log!("{label}: source preview: {}", text_preview(source, 220));
    if !translated.is_empty() {
        log!("{label}: translated preview: {}", text_preview(translated, 220));
    }
    match error.reason() {
        Some(Reason::UnexpectedPlaceholder { unexpected }) if !unexpected.is_empty() => {
            log!("{label}: unexpected placeholders: {}", list(unexpected));
        }
        Some(Reason::PlaceholderInventory { source, translated }) => {
            log!("{label}: placeholder seq source={} translated={}", list(source), list(translated));
        }
        _ => {}
    }
    Ok(())
}

fn field<'a>(item: &'a Value, key: &str) -> Result<std::borrow::Cow<'a, str>> {
    Ok(item.find(key)?.map(retainpdf_py::str).unwrap_or_default())
}
