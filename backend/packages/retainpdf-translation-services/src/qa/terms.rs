//! 术语用得一不一致，首次出现时有没有括注原文。
//!
//! 对着三样查：译前抽的术语表 `term-base.v1.json`、用户的术语表（同一个词听用户的）、从译文里看出来的
//! 「同一个英文词有的地方留着、有的地方译了」。最后一种没有对照，看不出哪种对，只报 minor。
use super::text::{cjk, excerpt, strip_math};
use super::{Severity, Unit, Violation};
use retainpdf_json::{object, Object, Value};
use retainpdf_py::unicode::{casefold, is_alpha, is_upper};
use retainpdf_py::{path_text, prefix, read_json, round, squeeze, str_or_empty, strip, truthy, words, Py, Result};
use retainpdf_regex::{escape, regex, Flags, Regex};
use retainpdf_translation_core::terms::{glossary_from_values, matched_glossary_entries, GlossaryEntry, Level};
use std::cell::OnceCell;
use std::collections::{HashMap, HashSet};
use std::path::Path;
use std::sync::LazyLock;

pub(super) const CHECK: &str = "terms";
pub(super) const CHECK_ANNOTATIONS: &str = "annotations";

pub(super) struct Report {
    /// 术语表的情况：从哪来，几条，抽完了没有。
    pub term_base: Object,
    pub glossary_entries: i64,
    pub consistency: Value,
    pub annotations: Value,
    pub rows: Vec<Value>,
}

/// `annotation_rule` 是风格指南里管首现括注的那条规则，写进证据；没有是空串。
pub(super) fn check(
    units: &[Unit], glossary: &[GlossaryEntry], term_base: &Path, annotation_rule: &str, out: &mut Vec<Violation>,
) -> Result<Report> {
    let (term_base, entries) = load_term_base(term_base)?;
    let mut terms = terms_of(glossary, entries);
    let glossary_entries = terms.iter().filter(|term| term.origin == "glossary").count() as i64;
    check_terms(units, &mut terms, out)?;
    let mut annotations = Vec::new();
    for (at, unit) in units.iter().enumerate() {
        annotations_of(at, unit, &mut annotations)?;
    }
    let annotation_summary = check_annotations(units, &terms, &annotations, annotation_rule, out)?;
    let derived = check_derived(units, &terms, &annotations, out)?;
    let mut rows: Vec<Value> = terms.iter().filter(|term| !term.places.is_empty()).map(|term| term.row(units)).collect();
    rows.extend(derived.iter().map(Derived::row));
    let consistency = consistency(&terms, &derived, &term_base, glossary_entries);
    Ok(Report { term_base, glossary_entries, consistency, annotations: annotation_summary, rows })
}

fn rate(count: usize, total: usize) -> Option<f64> {
    (total > 0).then(|| round(count as f64 / total as f64, 4))
}

// ── 术语表 ──────────────────────────────────────────────────────────────────

struct Term {
    entry: GlossaryEntry,
    /// `glossary` 或 `term_base`。
    origin: &'static str,
    /// 必须用；不是的只算软约束。
    is_locked: bool,
    /// 审定过的只有标了的才要首现括注。
    is_annotated: bool,
    places: Vec<usize>,
    misses: Vec<usize>,
}

impl Term {
    fn hits(&self) -> usize {
        self.places.len() - self.misses.len()
    }

    fn row(&self, units: &[Unit]) -> Value {
        object! {
            "source" => self.entry.source.as_str(),
            "target" => self.entry.target.as_str(),
            "expected" => self.entry.expected(),
            "origin" => self.origin,
            "level" => self.entry.level.as_str(),
            "locked" => self.is_locked,
            "occurrences" => self.places.len() as i64,
            "hits" => self.hits() as i64,
            "consistency_rate" => rate(self.hits(), self.places.len()),
            "first_item_id" => units[self.places[0]].first_id(),
            "missed_item_ids" => self.misses.iter().take(20).map(|at| units[*at].first_id()).collect::<Value>(),
        }
    }
}

/// 译前术语表里的一条。
struct BaseEntry {
    entry: Object,
    is_from_user: bool,
    is_annotated: bool,
}

/// 读得宽松：外面包没包一层、字段叫什么都认。
fn load_term_base(path: &Path) -> Result<(Object, Vec<BaseEntry>)> {
    let mut meta = Object::new();
    let mut stop = |status: &str, error: Option<String>| {
        meta.insert("status", status);
        meta.insert("path", path_text(path));
        if let Some(error) = error {
            meta.insert("error", error);
        }
        Ok((std::mem::take(&mut meta), Vec::new()))
    };
    if !path.exists() {
        return stop("missing", None);
    }
    let payload = match read_json(path) {
        Ok(payload) => payload,
        Err(error) => return stop("unreadable", Some(format!("{}: {}", error.kind, error.message))),
    };
    let fields = payload.as_object();
    let listed = fields.and_then(|fields| ["terms", "entries", "items"].iter().find_map(|key| fields.get(key)?.as_array()));
    let Some(list) = listed.or_else(|| payload.as_array()) else { return stop("unrecognized", None) };
    let mut entries = Vec::new();
    for raw in list.iter().filter(|raw| raw.as_object().is_some()) {
        let source = first_text(raw, &["source", "term", "src", "source_term"])?;
        let target = first_text(raw, &["target", "translation", "tgt", "target_term"])?;
        // 人名、机构不强制，通用词剔掉了，都不查；文献和期刊名要留原文。
        let treatment = raw.text("treatment")?;
        if source.is_empty() || target.is_empty() || matches!(&*treatment, "free" | "drop") {
            continue;
        }
        let keeps_origin = treatment == "keep_original";
        let level = if keeps_origin { "preserve".into() } else { raw.text("level")? };
        let entry = object! {
            "source" => source,
            "target" => if keeps_origin { source } else { target },
            "level" => if level.is_empty() { "canonical" } else { &*level },
            "match_mode" => "case_insensitive",
        };
        entries.push(BaseEntry {
            entry: retainpdf_py::dict(&entry)?,
            is_from_user: raw.text("origin")? == "user_glossary",
            is_annotated: raw.field("annotate")?.as_bool() != Some(false),
        });
    }
    meta.insert("status", "loaded");
    meta.insert("path", path_text(path));
    meta.insert("entry_count", entries.len() as i64);
    if fields.is_some() {
        meta.insert("schema", payload.text("schema")?.into_owned());
        let is_complete = Some(payload.field("complete")?).filter(|value| !value.is_null()).is_none_or(truthy);
        meta.insert("complete", is_complete);
        if !is_complete {
            meta.insert("note", "术语表不完整（译前预扫未跑完），术语一致检查只覆盖已抽取的术语");
        }
    }
    Ok((meta, entries))
}

fn first_text<'a>(raw: &'a Value, keys: &[&str]) -> Result<&'a str> {
    for key in keys {
        let mut value = raw.field(key)?;
        if let Some(first) = value.as_array().and_then(<[Value]>::first) {
            value = first;
        }
        if let Some(fields) = value.as_object() {
            let texts = ["text", "target", "value"].map(|key| fields.get(key).unwrap_or(&Value::Null));
            value = texts.into_iter().find(|text| truthy(text)).unwrap_or(&Value::Null);
        }
        if let Some(text) = value.as_str().map(strip).filter(|text| !text.is_empty()) {
            return Ok(text);
        }
    }
    Ok("")
}

/// 用户的在前，同一个词只要第一条。
fn terms_of(glossary: &[GlossaryEntry], base: Vec<BaseEntry>) -> Vec<Term> {
    let mut seen = HashSet::new();
    let mut terms = Vec::new();
    for entry in glossary {
        if seen.insert(casefold(&entry.source)) {
            let is_locked = entry.level != Level::Preferred;
            let entry = entry.clone();
            terms.push(Term { entry, origin: "glossary", is_locked, is_annotated: true, places: vec![], misses: vec![] });
        }
    }
    let key = |base: &BaseEntry| base.entry.get("source").map(|source| casefold(&str_or_empty(source))).unwrap_or_default();
    // 重复的词，标记听最后一条的。
    let marks: HashMap<String, (bool, bool)> =
        base.iter().map(|base| (key(base), (base.is_from_user, base.is_annotated))).collect();
    let entries: Vec<Value> = base.into_iter().map(|base| base.entry.into()).collect();
    for entry in glossary_from_values(&entries) {
        let key = casefold(&entry.source);
        let (is_from_user, is_annotated) = marks.get(&key).copied().unwrap_or((false, true));
        if seen.insert(key) {
            // 术语表定了就不改，全书要统一；只有用户自己标成「尽量用」的是软约束。
            let is_locked = !(is_from_user && entry.level == Level::Preferred);
            terms.push(Term { entry, origin: "term_base", is_locked, is_annotated, places: vec![], misses: vec![] });
        }
    }
    terms
}

fn check_terms(units: &[Unit], terms: &mut [Term], out: &mut Vec<Violation>) -> Result<()> {
    let entries: Vec<GlossaryEntry> = terms.iter().map(|term| term.entry.clone()).collect();
    let place: HashMap<String, usize> = entries.iter().enumerate().map(|(at, entry)| (casefold(&entry.source), at)).collect();
    let levels = [Level::Preserve, Level::Canonical, Level::Preferred];
    for (at, unit) in units.iter().enumerate() {
        let translated = casefold(&unit.translated);
        for entry in matched_glossary_entries(&entries, &unit.source, &levels)? {
            let term = &mut terms[place[&casefold(&entry.source)]];
            term.places.push(at);
            let expected = entry.expected();
            if translated.contains(&casefold(expected)) {
                continue;
            }
            term.misses.push(at);
            let (kind, severity) = match term.is_locked {
                true => ("term_violation", Severity::Major),
                false => ("term_preferred_missing", Severity::Minor),
            };
            let evidence = object! {
                "term_source" => entry.source.as_str(),
                "expected" => expected,
                "origin" => term.origin,
                "level" => entry.level.as_str(),
                "source_excerpt" => excerpt(&unit.source, &entry.source),
                "translation_excerpt" => excerpt(&unit.translated, ""),
            };
            let message = format!("术语「{}」应译为「{expected}」，译文未采用", entry.source);
            out.push(Violation::of_unit(unit, CHECK, kind, severity, message, evidence));
        }
    }
    Ok(())
}

fn consistency(terms: &[Term], derived: &[Derived], term_base: &Object, glossary_entries: i64) -> Value {
    let bucket = |is_locked: bool| {
        let terms = || terms.iter().filter(move |term| term.is_locked == is_locked);
        let places: usize = terms().map(|term| term.places.len()).sum();
        let hits: usize = terms().map(Term::hits).sum();
        let summary = object! {
            "term_count" => terms().count() as i64,
            "matched_term_count" => terms().filter(|term| !term.places.is_empty()).count() as i64,
            "occurrences" => places as i64,
            "hits" => hits as i64,
            "consistency_rate" => rate(hits, places),
        };
        (places, hits, summary)
    };
    let (locked_places, locked_hits, locked) = bucket(true);
    let (preferred_places, preferred_hits, preferred) = bucket(false);
    let derived_places: usize = derived.iter().map(Derived::places).sum();
    let derived_hits: usize = derived.iter().map(Derived::consistent).sum();
    let places = locked_places + preferred_places + derived_places;
    object! {
        "overall_consistency_rate" => rate(locked_hits + preferred_hits + derived_hits, places),
        "locked" => locked,
        "preferred" => preferred,
        "derived" => object! {
            "term_count" => derived.len() as i64,
            "inconsistent_term_count" => derived.iter().filter(|it| it.kept > 0 && it.translated > 0).count() as i64,
            "occurrences" => derived_places as i64,
            "consistent" => derived_hits as i64,
            "consistency_rate" => rate(derived_hits, derived_places),
        },
        "term_base_complete" => term_base.get("complete").cloned(),
        "sources" => object! { "term_base" => term_base.clone(), "glossary_entry_count" => glossary_entries },
    }
}

// ── 首现括注 ────────────────────────────────────────────────────────────────

/// 「卷积神经网络（convolutional neural network，CNN）」
fn annotation() -> &'static Regex {
    regex!(concat!(
        "(?P<zh>[", cjk!(), "][", cjk!(), r"\-·]{0,15})\s*[（(]\s*",
        r"(?P<en>[A-Za-z][A-Za-z0-9 \-'’/.]*?[A-Za-z0-9.])",
        r"(?:\s*[,，;；]\s*(?P<abbr>[A-Za-z][A-Za-z0-9\-]*))?\s*[）)]"
    ))
}

struct Annotation {
    /// 在第几组。
    unit: usize,
    key: String,
    english: String,
    raw: String,
    /// 原文自己就带这个括号，译文跟着重复不算问题。
    is_in_source: bool,
}

fn normalized(text: &str) -> String {
    casefold(&squeeze(&text.replace('’', "'")))
}

fn annotations_of(at: usize, unit: &Unit, out: &mut Vec<Annotation>) -> Result<()> {
    let mut source = None;
    for found in annotation().finditer(&strip_math(&unit.translated)?) {
        let found = found?;
        let english = strip(found.name("en").unwrap_or_default());
        if english.chars().filter(|char| is_alpha(*char)).count() < 3 || regex!("[A-Za-z]{3,}").search(english)?.is_none() {
            continue;
        }
        let source = source.get_or_insert_with(|| normalized(&unit.source).replace("( ", "(").replace(" )", ")"));
        let key = normalized(english);
        out.push(Annotation {
            unit: at,
            is_in_source: source.contains(&format!("({key})")),
            key,
            english: english.into(),
            raw: found.as_str().into(),
        });
    }
    Ok(())
}

fn check_annotations(
    units: &[Unit], terms: &[Term], annotations: &[Annotation], rule: &str, out: &mut Vec<Violation>,
) -> Result<Value> {
    let mut report = |unit: &Unit, kind, message: String, evidence: Value| -> Result<()> {
        let mut evidence = evidence;
        if !rule.is_empty() {
            evidence.set("style_rule_id", rule)?;
        }
        out.push(Violation::of_unit(unit, CHECK_ANNOTATIONS, kind, Severity::Minor, message, evidence));
        Ok(())
    };
    // 正则不分大小写时 ı、İ 也算 i，先筛一遍的时候不能漏掉。
    let folded = |text: &str| casefold(text).replace("i\u{307}", "i").replace('ı', "i");
    let sources = units.iter().map(|unit| unit.source.replace('’', "'"));
    let sources: Vec<(String, String)> = sources.map(|source| (folded(&source), source)).collect();
    let mut place = HashMap::new();
    let mut by_key: Vec<Vec<&Annotation>> = Vec::new();
    for found in annotations {
        let at = *place.entry(&found.key).or_insert(by_key.len());
        if at == by_key.len() {
            by_key.push(Vec::new());
        }
        by_key[at].push(found);
    }
    let (mut at_first, mut duplicates) = (0, 0);
    for group in &by_key {
        let first = group[0];
        let (word, needle) = (any_case(&first.english)?, folded(&first.english));
        let mut earlier = None;
        for (at, (folded, source)) in sources[..first.unit].iter().enumerate() {
            if folded.contains(&needle) && word.search(source)?.is_some() {
                earlier = Some(&units[at]);
                break;
            }
        }
        match earlier {
            None => at_first += 1,
            Some(unit) => {
                let evidence = object! {
                    "term_source" => first.english.as_str(),
                    "annotation" => first.raw.as_str(),
                    "annotated_at_item_id" => units[first.unit].first_id(),
                    "annotated_at_page_number" => units[first.unit].page_number,
                    "source_excerpt" => excerpt(&unit.source, &first.english),
                    "translation_excerpt" => excerpt(&unit.translated, ""),
                };
                let message = format!("「{}」的括注没有放在首次出现处", first.english);
                report(unit, "annotation_not_at_first_occurrence", message, evidence)?;
            }
        }
        let mut seen = HashSet::from([first.unit]);
        for again in &group[1..] {
            if again.is_in_source || !seen.insert(again.unit) {
                continue;
            }
            duplicates += 1;
            let unit = &units[again.unit];
            let evidence = object! {
                "term_source" => again.english.as_str(),
                "annotation" => again.raw.as_str(),
                "first_annotated_item_id" => units[first.unit].first_id(),
                "translation_excerpt" => excerpt(&unit.translated, &again.raw),
            };
            let message = format!("「{}」已在首现处括注，此处重复括注", again.english);
            report(unit, "annotation_duplicate", message, evidence)?;
        }
    }

    let (mut known, mut covered) = (0, 0);
    for term in terms {
        let GlossaryEntry { source, target, level, .. } = &term.entry;
        let is_wanted = term.is_annotated && *level != Level::Preserve && casefold(target) != casefold(source);
        let Some(unit) = term.places.first().map(|at| &units[*at]).filter(|_| is_wanted) else { continue };
        known += 1;
        let pattern = Regex::new(&format!(r"{}\s*[（(]\s*{}", escape(target), escape(source)), Flags::IGNORECASE)?;
        if pattern.search(&strip_math(&unit.translated)?.replace('’', "'"))?.is_some() {
            covered += 1;
            continue;
        }
        let evidence = object! {
            "term_source" => source.as_str(),
            "expected" => format!("{target}（{source}）"),
            "origin" => term.origin,
            "source_excerpt" => excerpt(&unit.source, source),
            "translation_excerpt" => excerpt(&unit.translated, target),
        };
        let message = format!("术语「{source}」首次出现时缺少括注，应写作「{target}（{source}）」");
        report(unit, "annotation_missing", message, evidence)?;
    }
    let mut summary = object! {
        "annotated_term_count" => by_key.len() as i64,
        "annotated_at_first_occurrence" => at_first as i64,
        "annotation_first_occurrence_rate" => rate(at_first, by_key.len()),
        "duplicate_annotation_count" => duplicates,
        "known_term_count" => known as i64,
        "known_term_annotated_at_first" => covered as i64,
        "known_term_coverage_rate" => rate(covered, known),
    };
    if !rule.is_empty() {
        summary.set("style_rule_id", rule)?;
    }
    Ok(summary)
}

// ── 从译文里看出来的不一致 ──────────────────────────────────────────────────

const STOPWORDS: &str = "a an the of and or to in on at by for with from as is are was were be been being this that these \
    those it its we our you your they their he she his her which who whom whose what when where why how not no nor but if \
    then than so such into onto over under about above below between through during can could may might must shall should \
    will would do does did done have has had also only just more most very each both all any some other another same one two \
    three first second next last let see note thus hence where while however therefore solution example problem figure table \
    equation section chapter and/or vs via per eg ie etc al";

fn is_stopword(word: &str) -> bool {
    static WORDS: LazyLock<HashSet<&str>> = LazyLock::new(|| STOPWORDS.split_whitespace().collect());
    WORDS.contains(word)
}

/// 词的一部分：字母（带重音的也算）、数字、下划线。写在正则方括号里。
macro_rules! word_chars {
    () => {
        r"A-Za-zÀ-ÖØ-öø-ÿ\u0100-\u017F0-9_"
    };
}

fn is_word_char(char: char) -> bool {
    char.is_ascii_alphanumeric()
        || matches!(char, '_' | 'À'..='Ö' | 'Ø'..='ö' | 'ø'..='ÿ' | '\u{100}'..='\u{17f}')
}

/// 整个词，不分大小写。
fn any_case(word: &str) -> Result<Regex> {
    let pattern = format!(concat!("(?<![", word_chars!(), "]){}(?![", word_chars!(), "])"), escape(word));
    Ok(Regex::new(&pattern, Flags::IGNORECASE)?)
}

/// 整个词，分大小写。
fn has_word(text: &str, word: &str) -> bool {
    text.match_indices(word).any(|(at, _)| {
        !text[..at].ends_with(is_word_char) && !text[at + word.len()..].starts_with(is_word_char)
    })
}

/// 译文里留着的一个英文词，或者几个词的说法。
struct Phrase<'a> {
    text: &'a str,
    is_one_word: bool,
    /// 用到才编译。
    any_case: OnceCell<Regex>,
    /// 去掉虚词剩下的；没有虚词可去是空的。
    content: Vec<&'a str>,
    /// 出现了的话，这几个一定都在归一过的原文里，先拿它们筛。
    needles: Vec<String>,
}

impl<'a> Phrase<'a> {
    fn new(text: &'a str) -> Self {
        let words: Vec<&str> = words(text).collect();
        let is_one_word = words.len() == 1;
        if is_one_word {
            let needles = vec![casefold(&Self::singular(text).unwrap_or(text).replace('’', "'"))];
            return Self { text, is_one_word, any_case: OnceCell::new(), content: vec![], needles };
        }
        let content: Vec<&str> = words.iter().copied().filter(|word| !is_stopword(&casefold(word))).collect();
        let needles = if content.is_empty() { &words } else { &content };
        let needles = needles.iter().map(|word| casefold(&word.replace('’', "'"))).collect();
        let content = if content.len() < words.len() { content } else { vec![] };
        Self { text, is_one_word, any_case: OnceCell::new(), content, needles }
    }

    /// 复数的缩写认单数：CSFs 和 CSF。
    fn singular(text: &str) -> Option<&str> {
        text.strip_suffix('s').filter(|_| text.chars().count() > 3)
    }

    /// 一个词的分大小写：Hermite 不是 hermite。人名中间的 and 可能译成了「和」，每个大写的实词都在就算。
    fn is_in(&self, text: &str) -> Result<bool> {
        if has_word(text, self.text) {
            return Ok(true);
        }
        if self.is_one_word {
            return Ok(Self::singular(self.text).is_some_and(|word| has_word(text, word)));
        }
        let any_case = match self.any_case.get() {
            Some(pattern) => pattern,
            None => self.any_case.get_or_init({
                let pattern = any_case(self.text)?;
                || pattern
            }),
        };
        Ok(any_case.search(text)?.is_some()
            || !self.content.is_empty() && self.content.iter().all(|word| is_upper(prefix(word, 1)) && has_word(text, word)))
    }
}

struct Derived {
    source: String,
    /// 几处留着英文、几处译了。
    kept: usize,
    translated: usize,
}

impl Derived {
    fn places(&self) -> usize {
        self.kept + self.translated
    }

    fn consistent(&self) -> usize {
        self.kept.max(self.translated)
    }

    fn row(&self) -> Value {
        object! {
            "source" => self.source.as_str(),
            "origin" => "derived",
            "occurrences" => self.places() as i64,
            "kept_in_english" => self.kept as i64,
            "translated" => self.translated as i64,
            "consistent" => self.consistent() as i64,
            "consistency_rate" => rate(self.consistent(), self.places()),
        }
    }
}

struct Scanned<'a> {
    unit: &'a Unit,
    source: String,
    folded: String,
    translated: String,
}

fn check_derived(
    units: &[Unit], terms: &[Term], annotations: &[Annotation], out: &mut Vec<Violation>,
) -> Result<Vec<Derived>> {
    let mut scanned = Vec::new();
    for unit in units.iter().filter(|unit| !unit.is_reference) {
        let source = unit.source.replace('’', "'");
        let folded = casefold(&source);
        scanned.push(Scanned { unit, source, folded, translated: strip_math(&unit.translated)? });
    }
    let mut seen: HashSet<String> = terms.iter().map(|term| casefold(&term.entry.source)).collect();
    seen.extend(annotations.iter().map(|annotation| annotation.key.clone()));
    let mut phrases = phrases_of(&scanned, seen)?;
    phrases.sort_by_key(|(key, _)| std::cmp::Reverse(key.chars().count()));
    for scanned in &mut scanned {
        scanned.translated = scanned.translated.replace('’', "'");
    }
    let mut found: Vec<Derived> = Vec::new();
    let mut taken: Vec<&str> = Vec::new();
    for (key, text) in &phrases {
        if taken.iter().any(|longer| longer.contains(&**key)) {
            continue;
        }
        let phrase = Phrase::new(text);
        let (mut kept, mut translated) = (Vec::new(), Vec::new());
        for scanned in &scanned {
            if phrase.needles.iter().all(|needle| scanned.folded.contains(needle)) && phrase.is_in(&scanned.source)? {
                let side = if phrase.is_in(&scanned.translated)? { &mut kept } else { &mut translated };
                side.push(scanned.unit);
            }
        }
        if kept.len() + translated.len() < 2 {
            continue;
        }
        taken.push(key);
        found.push(Derived { source: text.clone(), kept: kept.len(), translated: translated.len() });
        if !kept.is_empty() && !translated.is_empty() {
            inconsistent(text, &kept, &translated, out);
        }
    }
    Ok(found)
}

/// 译文里留着、原文里也有的英文：（归一过的，头一次见到的写法）。`skipped` 里的不要。
fn phrases_of(scanned: &[Scanned], mut skipped: HashSet<String>) -> Result<Vec<(String, String)>> {
    let chunk = regex!(concat!(
        r"[A-Za-zÀ-ÖØ-öø-ÿ\u0100-\u017F][A-Za-zÀ-ÖØ-öø-ÿ\u0100-\u017F'’\-]*[A-Za-zÀ-ÖØ-öø-ÿ\u0100-\u017F]",
        r"(?:\s+[A-Za-zÀ-ÖØ-öø-ÿ\u0100-\u017F][A-Za-zÀ-ÖØ-öø-ÿ\u0100-\u017F'’\-]*[A-Za-zÀ-ÖØ-öø-ÿ\u0100-\u017F]){0,3}"
    ));
    let mut phrases = Vec::new();
    for scanned in scanned {
        for found in chunk.finditer(&annotation().sub(" ", &scanned.translated)?) {
            let text = found?.as_str();
            let words: Vec<&str> = words(text).collect();
            let is_content = |word: &&&str| !is_stopword(casefold(word).trim_matches(['\'', '’']));
            let letters: usize = words.iter().filter(is_content).map(|word| word.chars().count()).sum();
            // 变量、缩写、化学式、小写的普通词不算，只看专名那样的单词（Hermite、Morse）和几个词的说法。
            let is_common =
                words.len() == 1 && (text.chars().count() < 4 || is_upper(text) || !is_upper(prefix(text, 1)));
            if letters < 4 || is_common {
                continue;
            }
            let key = normalized(text);
            if !skipped.contains(&key) && Phrase::new(text).is_in(&scanned.source)? {
                skipped.insert(key.clone());
                phrases.push((key, text.to_owned()));
            }
        }
    }
    Ok(phrases)
}

fn inconsistent(text: &str, kept: &[&Unit], translated: &[&Unit], out: &mut Vec<Violation>) {
    // 一样多时报留着英文的，术语本来就该译。
    let (minority, note) = match kept.len().cmp(&translated.len()) {
        std::cmp::Ordering::Less => (kept, "多数处已译成中文"),
        std::cmp::Ordering::Equal => (kept, "两种处理各半"),
        std::cmp::Ordering::Greater => (translated, "多数处保留英文原文"),
    };
    let ids = |units: &[&Unit]| units.iter().take(10).map(|unit| unit.first_id()).collect::<Value>();
    for unit in minority {
        let evidence = object! {
            "term_source" => text,
            "origin" => "derived",
            "kept_in_english" => kept.len() as i64,
            "translated" => translated.len() as i64,
            "kept_item_ids" => ids(kept),
            "translated_item_ids" => ids(translated),
            "source_excerpt" => excerpt(&unit.source, text),
            "translation_excerpt" => excerpt(&unit.translated, text),
        };
        let message = format!(
            "「{text}」全书处理不一致：{} 处保留英文、{} 处译成中文（{note}）",
            kept.len(),
            translated.len()
        );
        out.push(Violation::of_unit(unit, CHECK, "term_inconsistent_rendering", Severity::Minor, message, evidence));
    }
}
