//! 任务记忆：边翻边从译文里学的术语、照抄原文的写法，存在 `job-memory.json`。
//!
//! 平时只读开翻时已有的那一份；设了 `RETAIN_TRANSLATION_LIVE_MEMORY_UPDATES=1` 才边翻边学。
use retainpdf_json::{object, Object, Value};
use retainpdf_py::{int, prefix, read_json, repr, squeeze, str_or_empty, strip, unicode, words, Error, Py, Result};
use retainpdf_regex::{regex, Flags};
use retainpdf_stage_base::io::{save_json_atomic, Layout};
use retainpdf_translation_services::memory::TranslationMemory;
use std::path::PathBuf;
use std::sync::{Mutex, MutexGuard, PoisonError};

/// 学到这么多条存一次盘。
const SAVE_EVERY: usize = 200;

pub struct Memory {
    path: PathBuf,
    state: Mutex<State>,
}

struct State {
    terms: Object,
    /// 照抄原文的写法，如命令行、参数。
    hints: Object,
    unsaved: usize,
}

impl Memory {
    /// 没有文件、读不了的当空的。
    pub fn load(path: PathBuf) -> Result<Self> {
        let stored = read_json(&path).unwrap_or_default();
        let table = |key: &str| stored.get(key).and_then(Value::as_object).cloned().unwrap_or_default();
        Ok(Self { path, state: Mutex::new(State { terms: table("terms"), hints: table("preserve_hints"), unsaved: 0 }) })
    }

    fn state(&self) -> MutexGuard<'_, State> {
        self.state.lock().unwrap_or_else(PoisonError::into_inner)
    }

    fn save(&self, state: &mut State) -> Result<()> {
        trim(&mut state.terms, 160)?;
        trim(&mut state.hints, 80)?;
        let sorted = |table: &Object| -> Object {
            let mut entries: Vec<_> = table.iter().collect();
            entries.sort_by_key(|(key, _)| *key);
            entries.into_iter().map(|(key, record)| (key, sort_keys(record))).collect()
        };
        let memory = object! { "preserve_hints" => sorted(&state.hints), "terms" => sorted(&state.terms), "version" => 1 };
        save_json_atomic(&self.path, &memory, Layout::Indent(2), false)?;
        state.unsaved = 0;
        Ok(())
    }
}

fn sort_keys(record: &Value) -> Value {
    let Some(record) = record.as_object() else { return record.clone() };
    let mut entries: Vec<_> = record.iter().map(|(key, value)| (key, value.clone())).collect();
    entries.sort_by_key(|(key, _)| *key);
    entries.into_iter().collect::<Object>().into()
}

/// 见得多的留下，一样多的留字典序大的。
fn trim(table: &mut Object, limit: usize) -> Result<()> {
    let mut entries = Vec::new();
    for (key, record) in table.iter() {
        entries.push((hits(record)?, key.to_owned(), record.clone()));
    }
    entries.sort_by(|a, b| (b.0, &b.1).cmp(&(a.0, &a.1)));
    entries.truncate(limit);
    *table = entries.into_iter().map(|(_, key, record)| (key, record)).collect();
    Ok(())
}

impl TranslationMemory for Memory {
    fn summary(&self) -> Result<String> {
        let state = self.state();
        let mut text = Vec::new();
        let mut terms = usable_terms(&state.terms)?;
        terms.sort_by(|a, b| (b.hits, &a.name).cmp(&(a.hits, &b.name)));
        if !terms.is_empty() {
            text.push("当前文档记忆：术语保持一致。".to_owned());
            text.extend(terms.iter().take(20).map(Term::line));
        }
        let hints = by_hits(&state.hints)?;
        if !hints.is_empty() {
            text.push("当前文档记忆：以下类型更可能是技术原文/代码/参数块，应优先保留排版和符号。".into());
            text.extend(hints.iter().take(8).map(|(_, hint)| format!("- {hint}")));
        }
        Ok(strip(&text.join("\n")).into())
    }

    fn summary_for(&self, batch: &[Value]) -> Result<String> {
        const FIELDS: [&str; 4] = ["translation_unit_protected_source_text", "protected_source_text", "source_text", "text"];
        let mut sources = Vec::new();
        for item in batch {
            sources.push(first(item, &FIELDS)?);
        }
        sources.retain(|source| !source.is_empty());
        let source = squeeze(&sources.join("\n"));
        if source.is_empty() {
            return Ok(String::new());
        }
        let state = self.state();
        let mut text = Vec::new();
        let mut terms = Vec::new();
        for term in usable_terms(&state.terms)? {
            if is_mentioned(&term.key, &source) {
                terms.push(term);
            }
        }
        let order = |term: &Term| (std::cmp::Reverse(term.hits), std::cmp::Reverse(term.key.chars().count()));
        terms.sort_by(|a, b| order(a).cmp(&order(b)).then_with(|| a.name.cmp(&b.name)));
        if !terms.is_empty() {
            text.push("当前块相关文档记忆：术语保持一致。".to_owned());
            text.extend(terms.iter().take(8).map(Term::line));
        }
        let mut hints = by_hits(&state.hints)?;
        hints.retain(|(_, hint)| {
            let (hint, source) = (squeeze(hint).to_lowercase(), source.to_lowercase());
            // 原文已经并成一行，Python 那边再按行比的一步比不出别的
            !hint.is_empty() && (source.contains(&hint) || hint.contains(&source))
        });
        if !hints.is_empty() {
            text.push("当前块相关文档记忆：以下内容此前更适合保留技术排版。".into());
            text.extend(hints.iter().take(2).map(|(_, hint)| format!("- {hint}")));
        }
        Ok(strip(&text.join("\n")).into())
    }

    fn learn(&self, batches: &[(&[Value], &Object)]) -> Result<usize> {
        const SOURCES: [&str; 3] = ["translation_unit_protected_source_text", "protected_source_text", "source_text"];
        const TEXTS: [&str; 2] = ["protected_translated_text", "translated_text"];
        let mut state = self.state();
        let mut learned = 0;
        for (item, translated) in batches.iter().flat_map(|(items, translated)| items.iter().map(move |item| (item, translated))) {
            let id = item.text("item_id")?;
            let mut text = translated.get(&id).map_or(Ok(String::new()), |result| first(result, &TEXTS))?;
            if text.is_empty() {
                text = first(item, &TEXTS)?;
            }
            let source = first(item, &SOURCES)?;
            if source.is_empty() || text.is_empty() {
                continue;
            }
            for (key, value) in term_candidates(&source, &text)? {
                add_term(&mut state.terms, &key, &value, &id)?;
                learned += 1;
            }
            if is_literal(&source)? {
                let is_short = source.chars().count() <= 80;
                let hint = if is_short { source.clone() } else { format!("{}...", prefix(&source, 77)) };
                let hint = prefix(&squeeze(&hint), 120).to_owned();
                count(&mut state.hints, &hint, object! { "key" => hint.as_str(), "hits" => 0, "sources" => Vec::<Value>::new() }, &id)?;
                learned += 1;
            }
        }
        state.unsaved += learned;
        if learned > 0 && state.unsaved >= SAVE_EVERY {
            self.save(&mut state)?;
        }
        Ok(learned)
    }

    fn flush(&self) -> Result<()> {
        let mut state = self.state();
        if state.unsaved > 0 { self.save(&mut state) } else { Ok(()) }
    }
}

/// 第一个有字的字段，空白并成一个。
fn first(item: &Value, keys: &[&str]) -> Result<String> {
    for key in keys {
        let text = item.text(key)?;
        if !text.is_empty() {
            return Ok(squeeze(&text));
        }
    }
    Ok(String::new())
}

fn hits(record: &Value) -> Result<i64> {
    let hits = record.field("hits")?;
    Ok(if retainpdf_py::truthy(hits) { int(hits)?.as_i64().unwrap_or(i64::MAX) } else { 0 })
}

/// 记一次：在哪一块见的，最多留最近 8 块。
fn count<'a>(table: &'a mut Object, key: &str, new: Value, source: &str) -> Result<&'a mut Value> {
    if !table.contains_key(key) {
        table.insert(key, new);
    }
    let record = table.get_mut(key).ok_or_else(|| Error::key(repr(&key.into())))?;
    record.set("hits", hits(record)? + 1)?;
    let mut sources = record["sources"].as_array().map(<[_]>::to_vec).unwrap_or_default();
    if !source.is_empty() && !sources.iter().any(|known| known.as_str() == Some(source)) {
        sources.push(source.into());
    }
    let extra = sources.len().saturating_sub(8);
    record.set("sources", sources.split_off(extra))?;
    Ok(record)
}

fn add_term(terms: &mut Object, key: &str, value: &str, source: &str) -> Result<()> {
    let new = object! { "key" => key, "value" => value, "hits" => 0, "sources" => Vec::<Value>::new() };
    let record = count(terms, key, new, source)?;
    // 只有英文的译法不盖掉中文的
    if has_cjk(value) || !has_cjk(&clean(&record.text("value")?)) {
        record.set("value", value)?;
    }
    let is_usable = Term::of(record)?.is_some();
    record.set("prompt_eligible", is_usable)?;
    Ok(())
}

// ── 哪些术语写进提示词 ──────────────────────────────────────────────────────

struct Term {
    name: String,
    key: String,
    value: String,
    hits: i64,
}

impl Term {
    /// 太长的、像句子的译法不往提示词里写。
    fn of(record: &Value) -> Result<Option<Self>> {
        let name = record.text("key")?.into_owned();
        let (key, value) = (clean(&name), clean(&record.text("value")?));
        let is_short = value.chars().count() <= 12 && cjk_count(&value) <= 8;
        let is_noun = !value.contains(['，', '。', '；', '：', '、', ',', '.', '!', '?', '！', '？'])
            && !value.contains(['的', '已', '将', '被', '从', '在', '这', '其']);
        let is_usable = is_term_key(&key)
            && words(&key).count() <= 4
            && !value.is_empty()
            && (key.to_lowercase() == value.to_lowercase() || (has_cjk(&value) && is_short && is_noun));
        Ok(if is_usable { Some(Self { hits: hits(record)?, name, key, value }) } else { None })
    }

    fn line(&self) -> String {
        format!("- {} => {}", self.key, self.value)
    }
}

fn usable_terms(terms: &Object) -> Result<Vec<Term>> {
    let mut usable = Vec::new();
    for (_, record) in terms.iter() {
        usable.extend(Term::of(record)?.filter(|term| term.hits >= 1));
    }
    Ok(usable)
}

fn by_hits(hints: &Object) -> Result<Vec<(i64, String)>> {
    let mut sorted = Vec::new();
    for (_, record) in hints.iter() {
        sorted.push((hits(record)?, str_or_empty(&record["key"]).into_owned()));
    }
    sorted.sort_by(|a, b| (b.0, &a.1).cmp(&(a.0, &b.1)));
    Ok(sorted)
}

/// 原文里有没有这个词：不分大小写，前后不能还连着字母数字。
fn is_mentioned(key: &str, source: &str) -> bool {
    let (key, source) = (key.to_lowercase(), source.to_lowercase());
    if !key.contains(|char: char| char.is_ascii_alphanumeric()) {
        return source.contains(&key);
    }
    let is_word = |char: Option<char>| char.is_some_and(|char| char.is_ascii_alphanumeric());
    let mut from = 0;
    while let Some(at) = source[from..].find(&key).map(|at| from + at) {
        if !is_word(source[..at].chars().next_back()) && !is_word(source[at + key.len()..].chars().next()) {
            return true;
        }
        from = at + source[at..].chars().next().map_or(1, char::len_utf8);
    }
    false
}

// ── 从译文里找术语 ──────────────────────────────────────────────────────────

fn clean(text: &str) -> String {
    let text = squeeze(text);
    let edge = |char: char| " ,.;:()[]{}，。；：（）【】".contains(char);
    prefix(text.trim_matches(edge), 80).to_owned()
}

fn cjk_count(text: &str) -> usize {
    text.chars().filter(|char| ('\u{4e00}'..='\u{9fff}').contains(char)).count()
}

fn has_cjk(text: &str) -> bool {
    cjk_count(text) > 0
}

fn is_term_key(key: &str) -> bool {
    key.chars().count() >= 2
        && !matches!(&*key.to_lowercase(), "or" | "and" | "the" | "from" | "with" | "for" | "this" | "that")
        && key.chars().any(unicode::is_alpha)
}

/// （英文，译法）。译文里写成「中文（English）」的；原文里大写开头的词，译文里照抄了的。
fn term_candidates(source: &str, translated: &str) -> Result<Vec<(String, String)>> {
    let mut found = Vec::new();
    let patterns = [
        regex!(r"(?P<zh>[\u4e00-\u9fff][\u4e00-\u9fffA-Za-z0-9·\-]{1,24})（(?:或称|又称|简称)?(?P<en>[A-Za-z][A-Za-z0-9 ._+/\-]{1,48})）", Flags::NONE),
        regex!(r"(?P<zh>[\u4e00-\u9fff][\u4e00-\u9fffA-Za-z0-9·\-]{1,24})\((?:or |also known as )?(?P<en>[A-Za-z][A-Za-z0-9 ._+/\-]{1,48})\)", Flags::NONE),
        // 和第一条重复：Python 就是这样，全角括号的一次记两回
        regex!(r"(?P<zh>[\u4e00-\u9fff][\u4e00-\u9fffA-Za-z0-9·\-]{1,24})（(?P<en>[A-Za-z][A-Za-z0-9 ._+/\-]{1,48})）", Flags::NONE),
    ];
    for pattern in patterns {
        for pair in pattern.finditer(translated) {
            let pair = pair?;
            let (key, value) = (clean(pair.name("en").unwrap_or("")), clean(pair.name("zh").unwrap_or("")));
            if is_term_key(&key) && has_cjk(&value) {
                found.push((key, value));
            }
        }
    }
    let token = regex!(r"\b[A-Z][A-Za-z0-9]*(?:[-_/][A-Za-z0-9]+)*(?:\s+[A-Z][A-Za-z0-9]*(?:[-_/][A-Za-z0-9]+)*){0,3}\b", Flags::NONE);
    let translated = translated.to_lowercase();
    for token in token.finditer(source).take(24) {
        let token = clean(token?.as_str());
        if is_term_key(&token) && translated.contains(&token.to_lowercase()) {
            found.push((token.clone(), token));
        }
    }
    Ok(found)
}

/// 命令行、赋值、参数表这类，照抄原文更好。`source` 已经并成一行。
fn is_literal(source: &str) -> Result<bool> {
    Ok(regex!(r"^\s*(?:[$>#]\s*\w+|[A-Za-z_][\w.-]*\s*=\s*\S+)", Flags::NONE).search(source)?.is_some()
        || regex!(r"\b(?:Default|Type|Input|Output|Usage|Example)\s*:\s*\\?<?[A-Z0-9_./-]+>?$", Flags::NONE).search(source)?.is_some())
}

#[cfg(test)]
mod tests {
    use super::*;
    use retainpdf_json::array;

    #[test]
    fn learns_terms_and_tells_only_related_ones() {
        let memory = Memory::load("/nonexistent/job-memory.json".into()).unwrap();
        let items = [object! { "item_id" => "a", "protected_source_text" => "The Density Functional is used." }];
        let result: Object = [("a", object! { "translated_text" => "使用密度泛函（density functional）。" })].into_iter().collect();
        assert_eq!(memory.learn(&[(&items, &result)]).unwrap(), 2);
        // 整串中文都算进译法里，「使用密度泛函」不算句子
        let summary = "当前块相关文档记忆：术语保持一致。\n- density functional => 使用密度泛函";
        assert_eq!(memory.summary_for(&items).unwrap(), summary);
        assert_eq!(memory.summary_for(&[object! { "source_text" => "Densities" }]).unwrap(), "");
        assert_eq!(memory.state().terms.get("density functional").unwrap()["sources"], array!["a"]);
    }

    #[test]
    fn only_noun_like_translations_reach_the_prompt() {
        let memory = Memory::load("/nonexistent/job-memory.json".into()).unwrap();
        for (key, value) in [("DFTB", "密度泛函紧束缚"), ("BJ", "相应的体系已从DFTB3-D3"), ("GFN2-xTB", "GFN2-xTB"), ("SCF", "自洽场")] {
            add_term(&mut memory.state().terms, key, value, "a").unwrap();
        }
        let summary = memory.summary().unwrap();
        assert!(summary.contains("DFTB => 密度泛函紧束缚") && summary.contains("GFN2-xTB => GFN2-xTB") && !summary.contains("BJ =>"), "{summary}");
        let related = memory.summary_for(&[object! { "source_text" => "The SCF procedure computes molecular orbitals." }]).unwrap();
        assert_eq!(related, "当前块相关文档记忆：术语保持一致。\n- SCF => 自洽场");
    }

    #[test]
    fn command_lines_are_remembered_and_saved() {
        let folder = std::env::temp_dir().join(format!("retainpdf-memory-{}", std::process::id()));
        let path = folder.join("job-memory.json");
        let memory = Memory::load(path.clone()).unwrap();
        let command = "$ uv venv deeph --python=3.13\n$ source deeph/bin/activate";
        let items = [object! { "item_id" => "a", "protected_source_text" => command }];
        let result: Object = [("a", object! { "translated_text" => command })].into_iter().collect();
        assert_eq!(memory.learn(&[(&items, &result)]).unwrap(), 1);
        memory.flush().unwrap();
        // 另开一份读回来，还在
        let again = Memory::load(path).unwrap();
        let summary = again.summary().unwrap();
        assert!(summary.contains("技术原文/代码/参数块") && summary.contains("$ uv venv deeph"), "{summary}");
        assert!(again.summary_for(&items).unwrap().contains("$ uv venv deeph"));
        std::fs::remove_dir_all(folder).unwrap();
    }
}
