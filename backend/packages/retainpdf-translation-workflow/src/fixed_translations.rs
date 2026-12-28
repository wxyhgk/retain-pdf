//! 定好的译文：目录 agent 给目录条目和对上的正文标题定的译名，引擎见了就用，不再问模型。
//!
//! 算它要问模型，和领域识别、译前准备同时跑（调用方另起线程，给它一份文档）；算完用 [`or_none`] 收下，[`apply`] 写进文档，
//! 抽取条目时由元数据带过去。
use retainpdf_json::{Object, Value};
use retainpdf_py::unicode::{casefold, is_alpha};
use retainpdf_py::{or_empty, squeeze, str, str_or_empty, strip, words, Py, Result};
use retainpdf_regex::regex;
use retainpdf_stage_base::error::ErrorInfo;
use retainpdf_stage_base::log;
use retainpdf_translation_core::terms::{GlossaryEntry, Level, MatchMode};
use std::collections::HashSet;

/// 术语原文最多几个词，再长的是说明不是术语。
const TERM_MAX_WORDS: usize = 8;

/// 算好的结果 `{块号: 译文}`，去掉空的。失败了只打日志：照常翻，不会比没有它差。
pub fn or_none(computed: Result<Object, Box<ErrorInfo>>) -> Object {
    let fixed = computed.unwrap_or_else(|error| {
        let line = format!("fixed translations: failed, translating normally ({}: {})", error.kind, error.message);
        log!("{}", line.chars().take(500).collect::<String>());
        Object::new()
    });
    let fixed = fixed.iter().filter(|(id, text)| !id.is_empty() && !strip(&str(text)).is_empty());
    fixed.map(|(id, text)| (id, Value::from(&*str(text)))).collect()
}

/// 写进文档块的元数据，返回写了几块。
pub fn apply(document: &mut Value, fixed: &Object) -> Result<usize> {
    let mut count = 0;
    if fixed.is_empty() {
        return Ok(count);
    }
    for page in list_mut(document, "pages")? {
        for block in list_mut(page, "blocks")? {
            if block.as_object().is_none() {
                continue;
            }
            let Some(translation) = fixed.get(&block.text("block_id")?).filter(|text| !str(text).is_empty()) else {
                continue;
            };
            if block.find("metadata")?.and_then(Value::as_object).is_none() {
                block.set("metadata", Object::new())?;
            }
            let metadata = block.object_mut()?.get_mut("metadata").expect("刚保证有");
            metadata.set("fixed_translation", translation.clone())?;
            metadata.set("fixed_translation_source", "toc_agent")?;
            count += 1;
        }
    }
    Ok(count)
}

/// 没有的、空的当没有元素。
fn list_mut<'a>(value: &'a mut Value, key: &str) -> Result<&'a mut [Value]> {
    value.children(key)?;
    let list = value.object_mut()?.get_mut(key).and_then(Value::as_array_mut);
    Ok(list.map(|list| &mut list[..]).unwrap_or_default())
}

/// 符号表里的说明定了译的，当这本书的术语，正文里同一个词用同一个译名。用户术语表里有的、译名没有汉字的、太长太短的不要，
/// 重复的取第一次。它是模型给的建议，不进断点的指纹，也不强制替换。
pub fn book_terms(document: &Value, glossary: &[GlossaryEntry]) -> Result<Vec<GlossaryEntry>> {
    let mut taken: HashSet<_> = glossary.iter().map(|entry| casefold(&entry.source)).collect();
    let mut terms = Vec::new();
    for page in document.children("pages")?.iter() {
        for block in page.children("blocks")?.iter() {
            let Some(metadata) = block.get("metadata").filter(|metadata| metadata.as_object().is_some()) else { continue };
            let text = |key: &str| metadata.get(key).map(|value| squeeze(&str_or_empty(or_empty(value)))).unwrap_or_default();
            let (source, target) = (text("fixed_translation_term_source"), text("fixed_translation"));
            let source = source.trim_end_matches('.');
            let target = target.trim_end_matches(['。', '.']);
            let is_term = regex!(r"[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]").search(target)?.is_some()
                && words(source).count() <= TERM_MAX_WORDS
                && source.chars().filter(|char| is_alpha(*char)).count() >= 3;
            if is_term && taken.insert(casefold(source)) {
                let term = GlossaryEntry::new(source, target, Level::Preferred, MatchMode::CaseInsensitive);
                terms.extend(term.map(|term| term.with_note("book term: symbol table")));
            }
        }
    }
    Ok(terms)
}

/// 和译前预扫出来的术语并在一起；同一个原文用符号表的，那是作者自己给的定义。
pub fn with_book_terms(book_terms: &[GlossaryEntry], prepared: &[GlossaryEntry]) -> Vec<GlossaryEntry> {
    let taken: HashSet<_> = book_terms.iter().map(|entry| casefold(&entry.source)).collect();
    let rest = prepared.iter().filter(|entry| !taken.contains(&casefold(&entry.source)));
    book_terms.iter().chain(rest).cloned().collect()
}
