//! 不让模型动的片段换成占位符 `<t1-4f2/>`，翻完换回来。`-4f2` 是内容的校验码，只用来让占位符不和正文撞上。
//!
//! 术语保护一直在用；公式保护只在 `math_mode` 是 `placeholder` 时用，现在的任务都是公式直写。
use super::split::inline_math;
use crate::hash::blake2s_16;
use crate::placeholders::protected_token;
use crate::terms::{glossary_hard_entries, GlossaryEntry, Level};
use crate::value::first_text;
use retainpdf_json::{object, Value};
use retainpdf_py::{is_space, items_or_empty, squeeze, strip, Py, Result};
use retainpdf_regex::{regex, Flags};
use std::ops::Range;

fn entry(tag: &str, kind: &str, original: &str, restore: &str, source_offset: i64, checksum: &str) -> Value {
    object! {
        "token_tag" => tag, "token_type" => kind, "original_text" => original, "restore_text" => restore,
        "source_offset" => source_offset, "checksum" => checksum,
    }
}

fn checksum(value: &str, kind: &str) -> String {
    let mut digest = blake2s_16(format!("{kind}\0{value}").as_bytes());
    digest.truncate(3);
    digest
}

fn tag_of(entry: &Value) -> Result<String> {
    first_text(entry, &["token_tag", "placeholder"])
}

// ── 还原 ────────────────────────────────────────────────────────────────────

/// 公式统一包一层 `$…$`。
fn wrap_formula(formula: &str) -> Result<String> {
    let formula = strip(formula);
    let inner = regex!(r"\$(?P<body>[^$\n]+)\$").fullmatch(formula)?.and_then(|found| found.group(1));
    let formula = inner.map_or(formula, strip);
    Ok(if formula.is_empty() && inner.is_none() { String::new() } else { format!("${formula}$") })
}

/// 占位符换回原文；术语换成指定的译法。
pub fn restore_protected_tokens(text: &str, protected_map: &Value) -> Result<String> {
    let mut text = text.to_owned();
    for entry in items_or_empty(protected_map)?.iter() {
        let tag = tag_of(entry)?;
        let mut restore = first_text(entry, &["restore_text", "formula_text", "original_text"])?;
        if entry.text("token_type")? == "formula" {
            restore = wrap_formula(&restore)?;
        }
        if !tag.is_empty() {
            text = text.replace(&tag, &restore);
        }
    }
    Ok(text)
}

/// 反过来：已经还原的公式再换成占位符，长的先换，已有的占位符里面不动。
pub fn re_protect_restored_formulas(text: &str, formula_map: &Value) -> Result<String> {
    let mut formulas = Vec::new();
    for entry in items_or_empty(formula_map)?.iter() {
        formulas.push((entry.text("formula_text")?.into_owned(), entry.text("placeholder")?.into_owned()));
    }
    formulas.sort_by_key(|(formula, _)| std::cmp::Reverse(formula.chars().count()));
    let mut parts: Vec<String> = Vec::new();
    let mut tokens = Vec::new();
    let mut from = 0;
    for token in protected_token().finditer(text) {
        let token = token?;
        parts.push(text[from..token.start()].into());
        tokens.push(token.as_str());
        from = token.end();
    }
    parts.push(text[from..].into());
    for (formula, placeholder) in formulas.iter().filter(|(formula, placeholder)| !formula.is_empty() && !placeholder.is_empty()) {
        // 单个字母、纯字母数字的，光秃秃地出现在正文里多半不是那个公式。
        let bare = strip(formula);
        let is_distinct = bare.chars().count() > 1
            && bare.contains(['\\', '_', '^', '{', '}', '(', ')', '[', ']', '+', '-', '=', '/', '*']);
        let wrapped = wrap_formula(formula)?;
        for part in &mut parts {
            // 只有空白的公式包出来是空串，Python 会在每个字之间都插一个占位符，这里跳过。
            if !wrapped.is_empty() {
                *part = part.replace(&wrapped, placeholder);
            }
            if is_distinct {
                *part = part.replace(formula, placeholder);
            }
        }
    }
    let mut out = String::new();
    for (index, part) in parts.iter().enumerate() {
        out += part;
        out += tokens.get(index).copied().unwrap_or_default();
    }
    Ok(out)
}

pub fn protected_map_from_formula_map(formula_map: &Value) -> Result<Vec<Value>> {
    if formula_map.as_object().is_some() {
        return Ok(Vec::new());
    }
    let mut out = Vec::new();
    for item in items_or_empty(formula_map)?.iter().filter(|item| item.as_object().is_some()) {
        let formula = item.text("formula_text")?;
        out.push(entry(&item.text("placeholder")?, "formula", &formula, &formula, -1, &checksum(&formula, "formula")));
    }
    Ok(out)
}

// ── 术语 ────────────────────────────────────────────────────────────────────

/// 术语表里硬性的几条换成占位符，接着 `existing` 的编号往下编；返回换过的文字和完整的对照表。
///
/// 已有的占位符和公式里面不换：`Si` 要是在 `$\mathrm{Si}$` 里换了，还原时中文就进了公式。
pub fn protect_glossary_terms(text: &str, entries: &[GlossaryEntry], existing: &[Value]) -> Result<(String, Vec<Value>)> {
    let mut taken: Vec<Range<usize>> = Vec::new();
    for found in protected_token().finditer(text).chain(inline_math().finditer(text)) {
        taken.push(found?.span());
    }
    let mut terms: Vec<(Range<usize>, &GlossaryEntry)> = Vec::new();
    for entry in glossary_hard_entries(entries) {
        for found in entry.pattern().finditer(text) {
            let span = found?.span();
            let is_free = !span.is_empty() && !taken.iter().any(|other| span.start < other.end && other.start < span.end);
            if is_free && entry.context_matches(text, span.start, span.end) {
                taken.push(span.clone());
                terms.push((span, entry));
            }
        }
    }
    terms.sort_by_key(|(span, _)| span.start);
    let mut map = existing.to_vec();
    if terms.is_empty() {
        return Ok((text.into(), map));
    }
    let mut count = last_term_index(existing)?;
    let (mut out, mut from) = (String::new(), 0);
    for (span, term) in terms {
        count += 1;
        let original = &text[span.clone()];
        let checksum = checksum(original, "term");
        let tag = format!("<t{count}-{checksum}/>");
        let restore = if term.level == Level::Preserve { original } else { &term.target };
        let offset = text[..span.start].chars().count() as i64;
        map.push(entry(&tag, "term", original, restore, offset, &checksum));
        out += &text[from..span.start];
        out += &tag;
        from = span.end;
    }
    Ok((out + &text[from..], map))
}

fn last_term_index(map: &[Value]) -> Result<u64> {
    let mut last = 0;
    for entry in map {
        let tag = tag_of(entry)?;
        let found = regex!(r"<(?P<prefix>[futnvc])(?P<index>\d+)-(?P<checksum>[0-9a-z]{3})/>").fullmatch(&tag)?;
        if let Some(index) = found.filter(|_| entry["token_type"].as_str() == Some("term")).and_then(|found| found.name("index")) {
            last = last.max(index.parse().unwrap_or(0));
        }
    }
    Ok(last)
}

// ── 公式（占位符模式） ──────────────────────────────────────────────────────

/// 一块的小段拼成原文，OCR 标成公式的换成占位符。返回（原文，公式对照表，完整对照表）。
pub(super) fn protect_segment_formulas(segments: &[Value]) -> Result<(String, Vec<Value>, Vec<Value>)> {
    struct Segment<'a> {
        is_formula: bool,
        is_text: bool,
        content: &'a str,
        span: Range<usize>,
    }
    let mut records: Vec<Segment> = Vec::new();
    let (mut text, mut length) = (String::new(), 0);
    for segment in segments {
        let content = strip(crate::value::text(segment.field("content")?, "strip")?);
        if content.is_empty() {
            continue;
        }
        if !records.is_empty() {
            text.push(' ');
            length += 1;
        }
        let start = length;
        text += content;
        length += content.chars().count();
        let kind = segment.text("type")?;
        records.push(Segment { is_formula: kind == "inline_equation", is_text: kind == "text", content, span: start..length });
    }
    let text = regex!(r"([}\]])([A-Za-z][a-z]{2,})").sub(r"\1 \2", &text)?;
    // `span` 按拼接时的字数算；上面那一步补过空格的话，后面的公式会错开几个字（Python 就是这样，照原样）。
    let at: Vec<usize> = text.char_indices().map(|(at, _)| at).chain([text.len()]).collect();
    let mut formulas = Vec::new();
    for (index, record) in records.iter().enumerate() {
        let pair = regex!(
            r"^ (?:\\alpha|α) \s* (?:\{\s*,\s*\}|,) \s* (?:\\beta|β) (?:\s*-\s*[A-Za-z]+)? $",
            Flags::VERBOSE
        );
        if !record.is_formula || pair.match_(record.content)?.is_some() {
            continue;
        }
        // 左边紧挨着 `2x`、`f(` 这种零碎的，边界不可信，不保护。
        let left = index.checked_sub(1).map(|left| &records[left]).filter(|left| left.is_text);
        if left.map_or(Ok(false), |left| is_formula_fragment(left.content))? {
            continue;
        }
        let span = at[record.span.start]..at[record.span.end];
        if !text[span.clone()].contains('\u{fffd}') && !is_false_alarm(&text[span.clone()])? {
            formulas.push((record.span.start, span));
        }
    }
    let (mut out, mut from) = (String::new(), 0);
    let (mut formula_map, mut protected_map) = (Vec::new(), Vec::new());
    for (offset, span) in formulas {
        let formula = &text[span.clone()];
        let checksum = checksum(formula, "formula");
        let tag = format!("<f{}-{checksum}/>", formula_map.len() + 1);
        formula_map.push(object! { "placeholder" => tag.as_str(), "formula_text" => formula });
        protected_map.push(entry(&tag, "formula", formula, formula, offset as i64, &checksum));
        out += &text[from..span.start];
        out += &tag;
        from = span.end;
    }
    Ok((out + &text[from..], formula_map, protected_map))
}

/// 公式左边的零碎：`2x`、`f(`，不是单词、不是标点。
fn is_formula_fragment(text: &str) -> Result<bool> {
    let text = squeeze(text);
    let length = text.chars().count();
    let words = regex!(r"[A-Za-z]+").findall(&text)?.len();
    if length > 24 || (text.contains(' ') && (words >= 2 || (words == 1 && length > 8))) {
        return Ok(false);
    }
    let compact = text.replace(' ', "");
    if matches!(compact.to_lowercase().as_str(), "and" | "or" | "to" | "of" | "by" | "with" | "from" | "for" | "in" | "at")
        || regex!(r"^[,.;:)\]}]+$").fullmatch(&compact)?.is_some()
        || regex!(r"^[A-Za-z0-9(){}\[\]_^\-+*/=~.,%\\:;]+$").fullmatch(&compact)?.is_none()
    {
        return Ok(false);
    }
    Ok(compact.contains(|char| "()[]{}_^-+*/=~.,%\\".contains(char))
        || regex!(r"[A-Za-z]+\d|\d+[A-Za-z]|[A-Z][a-z]?[A-Z]").search(&compact)?.is_some())
}

/// OCR 标成公式、其实不是的：大段英文、引文角标、单个希腊字母、`C-H` 这种键。
fn is_false_alarm(value: &str) -> Result<bool> {
    let words = plain_text(&regex!(r"\\[A-Za-z]+").sub(" ", value)?)?;
    let words = regex!(r"[A-Za-z]{3,}").findall(&words)?;
    let lowercase = words.iter().filter(|word| word[0].bytes().any(|byte| byte.is_ascii_lowercase())).count();
    if words.len() >= 4 && lowercase >= 3 {
        return Ok(true);
    }
    let plain = plain_text(value)?;
    let has = |marks: &[char]| plain.contains(marks);
    if !has(&['_', '^', '(', ')', '[', ']', '+', '=', '/'])
        && (is_citation(&plain)? || regex!(r"^(?:\\[A-Za-z]+|[α-ωΑ-Ωωγβμφαζη∂])$").fullmatch(&plain)?.is_some())
    {
        return Ok(true);
    }
    Ok(!has(&['_', '^', '+', '=', '/', '*'])
        && regex!(r"^[A-Za-z]{1,3}-[A-Za-z]{1,3}$").fullmatch(&plain.replace(' ', ""))?.is_some())
}

fn is_citation(plain: &str) -> Result<bool> {
    let list = regex!(r"^(?:\d+\s*[A-Za-z]|[A-Za-z])(?:\s*,\s*(?:\d+\s*[A-Za-z]|[A-Za-z])){2,}$");
    if list.fullmatch(plain)?.is_some() {
        return Ok(true);
    }
    let parts: Vec<&str> = plain.split(',').map(strip).filter(|part| !part.is_empty()).collect();
    for part in &parts {
        if regex!(r"^(?:\d+\s*[A-Za-z](?:\s*-\s*[A-Za-z])?|[A-Za-z](?:\s*-\s*[A-Za-z])?)$").fullmatch(part)?.is_none() {
            return Ok(false);
        }
    }
    Ok(parts.len() >= 4)
}

/// 去掉 `\mathrm{…}` 这类外壳和花括号，空白并成一个。
fn plain_text(value: &str) -> Result<String> {
    let mut text = value.trim_matches(is_space).to_owned();
    loop {
        let next = regex!(r"\\(?:mathrm|mathit|mathbf|mathcal|text)\s*\{\s*([^{}]+?)\s*\}").sub(r"\1", &text)?;
        if next == text {
            return Ok(squeeze(&next.replace(['{', '}'], "")));
        }
        text = next;
    }
}
