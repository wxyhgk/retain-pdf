//! 逐块检查译文：空的、公式坏了、漏译、串进上下文、没翻、占位符和术语对不上。
use super::leaks::{looks_like_protocol_shell, self_correction_leak};
use super::residue::{english_residue, is_direct_math, must_translate, unit_source_text, Residue};
use retainpdf_blocks::Block;
use retainpdf_json::{object, Object, Value};
use retainpdf_math::checks::{dropped_latex_commands, unbalanced_brace_math_spans};
use retainpdf_math::render_check::{unrenderable_formulas, FormulaRenderer, NodeRenderer};
use retainpdf_math::spans::has_balanced_inline_math_delimiters;
use retainpdf_py::{dict, or_empty, round, strip, unicode::casefold, Py, Result};
use retainpdf_regex::{escape, regex, Flags, Regex};
use retainpdf_translation_core::artifacts::is_allowed_untranslated;
use retainpdf_translation_core::item::is_group_unit_id;
use retainpdf_translation_core::placeholders::placeholder_sequence;
use retainpdf_translation_core::terms::{matched_glossary_entries, GlossaryEntry, Level};
use retainpdf_translation_core::value::{first_text, text};
use std::collections::{BTreeSet, HashSet};

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Severity {
    Error,
    Warning,
}

#[derive(Clone, Debug)]
pub struct Issue {
    pub item_id: String,
    pub kind: &'static str,
    pub severity: Severity,
    pub message: String,
    /// 重译一次可能会好。
    pub is_retryable: bool,
    pub details: Object,
}

impl Issue {
    fn new(item_id: &str, kind: &'static str, severity: Severity, message: impl Into<String>) -> Self {
        let (item_id, message) = (item_id.into(), message.into());
        Self { item_id, kind, severity, message, is_retryable: true, details: Object::new() }
    }

    fn error(item_id: &str, kind: &'static str, message: impl Into<String>) -> Self {
        Self::new(item_id, kind, Severity::Error, message)
    }

    fn warning(item_id: &str, kind: &'static str, message: impl Into<String>) -> Self {
        Self::new(item_id, kind, Severity::Warning, message)
    }

    fn with(mut self, key: &str, value: impl Into<Value>) -> Self {
        self.details.insert(key, value);
        self
    }

    fn not_retryable(self) -> Self {
        Self { is_retryable: false, ..self }
    }

    pub fn is_error(&self) -> bool {
        self.severity == Severity::Error
    }

    pub fn to_json(&self) -> Object {
        let mut out = Object::new();
        out.insert("item_id", self.item_id.as_str());
        out.insert("kind", self.kind);
        out.insert("severity", if self.is_error() { "error" } else { "warning" });
        out.insert("message", self.message.as_str());
        out.insert("retryable", self.is_retryable);
        if !self.details.is_empty() {
            out.insert("details", self.details.clone());
        }
        out
    }
}

/// 模型回的 `decision` 是不是要保留原文。
pub fn is_keep_origin(decision: &Value) -> Result<bool> {
    let decision = strip(text(decision, "strip")?).to_lowercase().replace('-', "_");
    Ok(matches!(decision.as_str(), "keep" | "skip" | "no_translate" | "keeporigin" | "keep_origin"))
}

/// 模型说保留原文，但这块是英文正文，不能信。`result` 是它的回答；占位符实在对不上才退回原文的不算。
pub fn should_reject_keep_origin(item: &Value, result: &Value) -> Result<bool> {
    Ok(or_empty(result).text("_internal_reason")? != "placeholder_unstable"
        && Block::of(item)?.is_textual()
        && must_translate(item)?)
}

/// 检查译文的一方：对着哪张术语表，拿什么试渲染公式。
pub struct Reviewer<'a> {
    pub glossary: &'a [GlossaryEntry],
    pub renderer: &'a dyn FormulaRenderer,
}

impl<'a> Reviewer<'a> {
    pub fn new(glossary: &'a [GlossaryEntry]) -> Self {
        Self { glossary, renderer: NodeRenderer::shared() }
    }

    /// `result` 是模型对这一块的回答，或者写在块上的译文：`decision`、`translated_text`、`translation_diagnostics`。
    pub fn review(&self, item: &Value, result: &Value) -> Result<Vec<Issue>> {
        let id = item.text("item_id")?;
        let source = unit_source_text(item)?;
        let translated = result.text("translated_text")?;
        let keeps_origin = is_keep_origin(result.field("decision")?)?;
        let diagnostics = dict(result.child("translation_diagnostics")?)?;
        if keeps_origin && should_reject_keep_origin(item, result)? {
            let message = "Long body text was kept as origin and should be reviewed";
            return Ok(vec![Issue::warning(&id, "keep_origin_degraded", message)]);
        }
        if keeps_origin || is_allowed_untranslated(item, &diagnostics.into())? {
            return Ok(Vec::new());
        }
        let mut issues = Vec::new();
        if strip(&translated).is_empty() {
            issues.push(Issue::error(&id, "empty_translation", "Translation output is empty"));
        } else {
            self.review_text(item, &id, source, &translated, &mut issues)?;
            let borrowed = borrowed_terms(item, source, &translated, self.glossary)?;
            if !borrowed.is_empty() {
                let message =
                    "Translated output contains terms borrowed from neighboring context not present in current source";
                issues.push(Issue::warning(&id, "context_borrow", message).with("borrowed_terms", borrowed));
            }
        }
        if !is_direct_math(item)? {
            issues.extend(review_placeholders(&id, source, &translated)?);
        }
        issues.extend(self.missing_terms(&id, source, &translated)?);
        Ok(issues)
    }

    fn review_text(&self, item: &Value, id: &str, source: &str, translated: &str, issues: &mut Vec<Issue>) -> Result<()> {
        if is_direct_math(item)? {
            self.review_math(id, source, translated, issues)?;
        }
        if looks_like_protocol_shell(translated)? {
            let message = "Translated output still contains JSON/protocol shell";
            issues.push(Issue::error(id, "protocol_shell_output", message));
        }
        let leaked = self_correction_leak(source, translated)?;
        if !leaked.is_empty() {
            let message = "Translated output contains the model's own self-correction";
            issues.push(Issue::error(id, "self_correction_leak", message).with("leaked", leaked));
        }
        issues.extend(truncated(id, source, translated));
        let leaked = following_math(item, source, translated)?;
        if !leaked.is_empty() {
            let message = "Translated output appears to include following context not present in current source";
            // 接续的一截本来就没写完，写回时会把多出来的后文公式修掉，不用重译。
            let is_continued = !item.trimmed("continuation_group")?.is_empty()
                || is_group_unit_id(&item.text("translation_unit_id")?);
            let severity = if is_continued { Severity::Warning } else { Severity::Error };
            let leaked: Value = leaked.into_iter().take(5).collect();
            issues.push(Issue::new(id, "context_bleed", severity, message).with("leaked_math", leaked));
        }
        issues.extend(english_residue(item, translated)?.map(|residue| match residue {
            Residue::Untranslated => {
                Issue::error(id, "english_residue", "Translated output still looks predominantly English")
            }
            Residue::Mixed => Issue::error(
                id,
                "mixed_english_residue",
                "Translated output still contains long copied English residue spans",
            ),
            Residue::Heavy => Issue::warning(
                id,
                "english_residue_warning",
                "Translated output still contains substantial English residue",
            )
            .not_retryable(),
        }));
        Ok(())
    }

    fn review_math(&self, id: &str, source: &str, translated: &str, issues: &mut Vec<Issue>) -> Result<()> {
        if !has_balanced_inline_math_delimiters(translated) {
            let message = "Translated output has unbalanced inline math delimiters";
            issues.push(Issue::error(id, "math_delimiter_unbalanced", message));
        }
        let broken = unbalanced_brace_math_spans(source, translated);
        if broken.is_empty() {
            // 花括号对得上不代表排得出来，问排版引擎本身；引擎用不了时当作没查。
            let failed = unrenderable_formulas(source, translated, self.renderer)?.unwrap_or_default();
            if !failed.is_empty() {
                let shown: Vec<_> = failed.iter().take(3).map(|it| format!("${}$（{}）", it.tex, it.error)).collect();
                let message = format!("公式渲染器排不出来：{}", shown.join("；"));
                let formulas: Value = failed
                    .iter()
                    .take(5)
                    .map(|it| object! { "tex" => it.tex.as_str(), "error" => it.error.as_str() })
                    .collect();
                issues.push(Issue::error(id, "math_unrenderable", message).with("formulas", formulas));
            }
        } else {
            let shown: Vec<_> = broken.iter().take(3).map(|tex| format!("${tex}$")).collect();
            let message = format!("公式里的花括号不配对，渲染器解析不了：{}", shown.join("；"));
            let formulas: Value = broken.into_iter().take(5).collect();
            issues.push(Issue::error(id, "math_braces_unbalanced", message).with("formulas", formulas));
        }
        let mut dropped = dropped_latex_commands(source, translated);
        if !dropped.is_empty() {
            let counts: Object = dropped.iter().map(|(name, count)| (name.as_str(), *count as i64)).collect();
            dropped.sort();
            let shown: Vec<_> = dropped.iter().map(|(name, count)| format!("\\{name}×{count}")).collect();
            let message = format!("译文丢失了原文的 LaTeX 命令：{}", shown.join("，"));
            issues.push(Issue::warning(id, "formula_commands_dropped", message).with("dropped_commands", counts));
        }
        Ok(())
    }

    /// 原文里有这条术语，译文没用规定的译法。
    fn missing_terms(&self, id: &str, source: &str, translated: &str) -> Result<Vec<Issue>> {
        if source.is_empty() {
            return Ok(Vec::new());
        }
        let translated = casefold(translated);
        let levels = [Level::Preserve, Level::Canonical, Level::Preferred];
        let entries = matched_glossary_entries(self.glossary, source, &levels)?;
        let missing = entries.into_iter().filter(|entry| !translated.contains(&casefold(entry.expected())));
        Ok(missing
            .map(|entry| {
                let message = "Matched glossary term was not reflected in translated output";
                Issue::warning(id, "glossary_term_missing", message)
                    .not_retryable()
                    .with("source", entry.source.as_str())
                    .with("target", entry.target.as_str())
                    .with("level", entry.level.as_str())
                    .with("expected", entry.expected())
            })
            .collect())
    }
}

/// 占位符多了、少了、换了顺序。
pub fn review_placeholders(item_id: &str, source: &str, translated: &str) -> Result<Vec<Issue>> {
    let source = placeholder_sequence(source)?;
    let translated = placeholder_sequence(translated)?;
    let mut issues = Vec::new();
    let known: HashSet<_> = source.iter().collect();
    let unexpected: BTreeSet<_> = translated.iter().filter(|token| !known.contains(token)).collect();
    if !unexpected.is_empty() {
        let message = "Translated output contains placeholders not present in source";
        let unexpected: Value = unexpected.into_iter().copied().collect();
        issues.push(Issue::error(item_id, "unexpected_placeholder", message).with("unexpected", unexpected));
    }
    if source != translated {
        let sorted = |tokens: &[&str]| {
            let mut tokens: Vec<_> = tokens.iter().map(|token| (*token).to_owned()).collect();
            tokens.sort();
            tokens
        };
        let issue = if sorted(&source) == sorted(&translated) {
            let message = "Protected token order changed but inventory is preserved";
            Issue::warning(item_id, "placeholder_order_changed", message).not_retryable()
        } else {
            Issue::error(item_id, "placeholder_inventory_mismatch", "Placeholder inventory mismatch")
        };
        issues.push(issue.with("source_sequence", source).with("translated_sequence", translated));
    }
    Ok(issues)
}

/// 英译中一般是原文字数的三到五成，不到 15% 是只译了一截。
fn truncated(id: &str, source: &str, translated: &str) -> Option<Issue> {
    const LEAST_SOURCE: usize = 200;
    const LEAST_RATIO: f64 = 0.15;
    let (source, translated) = (strip(source).chars().count(), strip(translated).chars().count());
    let ratio = translated as f64 / source as f64;
    if source < LEAST_SOURCE || translated == 0 || ratio >= LEAST_RATIO {
        return None;
    }
    let message = format!(
        "Translated output is abnormally short vs source (ratio={ratio:.3}, source_chars={source}, translated_chars={translated})"
    );
    Some(
        Issue::error(id, "truncated_translation", message)
            .with("ratio", round(ratio, 4))
            .with("source_chars", source as i64)
            .with("translated_chars", translated as i64)
            .with("min_source_chars", LEAST_SOURCE as i64)
            .with("max_ratio", LEAST_RATIO),
    )
}

/// 一对 `$` 之间，不跨行。
fn inline_math() -> &'static Regex {
    regex!(r"(?<!\\)\$(?:\\.|[^$\\\n])+(?<!\\)\$")
}

/// 这一截没写完，模型把后一截的公式也写进来了。
fn following_math(item: &Value, source: &str, translated: &str) -> Result<Vec<String>> {
    let is_finished = strip(source).is_empty() || regex!(r#"[.!?。！？；;:：)\]）】”’"']\s*$"#).search(strip(source))?.is_some();
    if is_finished || !is_direct_math(item)? {
        return Ok(Vec::new());
    }
    let after = first_text(item, &["translation_context_after", "continuation_next_text"])?;
    let own: Vec<&str> = inline_math().finditer(source).map(|found| Ok(found?.as_str())).collect::<Result<_>>()?;
    let mut leaked = Vec::new();
    for found in inline_math().finditer(&after) {
        let tex = found?.as_str();
        if !own.contains(&tex) && translated.contains(tex) {
            leaked.push(tex.to_owned());
        }
    }
    Ok(leaked)
}

/// 这一截没写完，模型从前后文借词补全：编号标签（「Scheme 18」），或者只有前后文才有的长专有名词。
fn borrowed_terms(item: &Value, source: &str, translated: &str, glossary: &[GlossaryEntry]) -> Result<Vec<String>> {
    const STOPWORDS: &[&str] = &[
        "about", "after", "before", "between", "during", "these", "those", "this", "that", "with", "from", "into", "such",
        "when", "where", "which", "while", "their", "there", "here", "have", "been", "would", "could", "should", "first",
        "second", "other", "more", "most", "some", "many", "each", "both", "through", "under", "over", "because", "scheme",
        "schemes", "figure", "figures", "table", "tables", "equation", "equations", "section", "sections", "chapter",
        "chapters",
    ];
    const FIELDS: [&str; 4] =
        ["translation_context_before", "translation_context_after", "continuation_prev_text", "continuation_next_text"];
    let mut context = Vec::new();
    for key in FIELDS {
        context.push(item.text(key)?);
    }
    let context = context.join(" ");
    let mut borrowed: Vec<String> = Vec::new();
    if strip(&context).is_empty() {
        return Ok(borrowed);
    }
    let (source_folded, translated_folded) = (casefold(source), casefold(translated));
    let mut seen = HashSet::new();
    let english = regex!(
        r"\b(scheme|figures?|fig\.?|tables?|equations?|eq\.?|sections?|chapters?)\s*\.?\s*(\d{1,3}[a-z]?)",
        Flags::IGNORECASE
    );
    let chinese = regex!(r"(图|表|方案|公式|方程|章节)\s*(\d{1,3}[a-z]?)");
    for found in english.finditer(&context).chain(chinese.finditer(&context)) {
        let found = found?;
        let (Some(kind), Some(number)) = (found.group(1), found.group(2)) else { continue };
        let (kind, names) = label_names(kind);
        if !has_number(source, number)?
            && has_number(translated, number)?
            && names.iter().any(|name| translated_folded.contains(name))
        {
            let label = format!("{kind} {number}");
            if seen.insert(casefold(&label)) {
                borrowed.push(label);
            }
        }
    }
    let terms: HashSet<String> =
        glossary.iter().flat_map(|entry| [&entry.source, &entry.target]).map(|word| casefold(word)).collect();
    for found in regex!(r"\b[A-Z][A-Za-z\-]{4,}\b").finditer(&context) {
        let word = found?.as_str();
        let folded = casefold(word);
        if !STOPWORDS.contains(&folded.as_str())
            && !source_folded.contains(&folded)
            && !terms.contains(&folded)
            && translated_folded.contains(&folded)
            && seen.insert(folded)
        {
            borrowed.push(word.into());
        }
    }
    borrowed.truncate(5);
    Ok(borrowed)
}

/// 编号标签归到哪一类，这一类在译文里可能怎么写。
fn label_names(label: &str) -> (&'static str, &'static [&'static str]) {
    match label.to_lowercase().trim_end_matches('.') {
        "fig" | "figure" | "figures" | "图" => ("figure", &["figure", "fig", "图"]),
        "table" | "tables" | "表" => ("table", &["table", "表"]),
        "equation" | "equations" | "eq" | "公式" | "方程" => ("equation", &["equation", "eq", "公式", "方程"]),
        "section" | "sections" | "chapter" | "chapters" | "章节" => ("section", &["section", "chapter", "节", "章"]),
        _ => ("scheme", &["scheme", "方案"]),
    }
}

/// 有这个编号，前后不连着别的数字。
fn has_number(text: &str, number: &str) -> Result<bool> {
    let pattern = Regex::new(&format!(r"(?<!\d){}(?!\d)", escape(number)), Flags::NONE)?;
    Ok(pattern.search(text)?.is_some())
}
