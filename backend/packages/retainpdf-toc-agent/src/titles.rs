//! 一本书的目录标题（或者符号表的说明）一次翻完，逐条检查。
//!
//! 一轮：把还没定的（同样的原文只问一次）发给模型，过了检查的收下，没过的连原因退回重交，最多三轮；多的分段问。
//! 定好的译文交给翻译引擎，这些块不再发请求，正文里同名的标题用同一个译名；没翻成的照旧普通翻译。
use crate::headings::{heading_translation, title_key};
use crate::{describe, dumps, list_in, Chat, Talk, MAX_ROUNDS};
use retainpdf_json::{object, Object, Value};
use retainpdf_py as py;
use retainpdf_regex::{regex, Lenient};
use std::collections::{BTreeSet, HashMap, HashSet};

pub const TOC_PROMPT_VERSION: &str = "toc_translate.v1";
pub const SYMBOL_PROMPT_VERSION: &str = "symbol_translate.v1";
const MAX_PER_REQUEST: usize = 80;
/// 译文最长是原文的几倍。
const MAX_LENGTH_RATIO: usize = 4;

/// 目录页上的一条。
#[derive(Clone, Debug, Default)]
pub struct TocEntry {
    pub id: String,
    pub title: String,
    /// 章号「1」「2.3」，没有就是空。
    pub number: String,
    pub level: i64,
}

/// 正文里的一个标题块。
#[derive(Clone, Debug)]
pub struct Heading {
    pub id: String,
    pub text: String,
}

/// 符号表的一条。要译的只是说明，符号、单位只给模型作参考。
#[derive(Clone, Debug, Default)]
pub struct SymbolEntry {
    pub id: String,
    pub description: String,
    pub symbol: String,
    pub unit: String,
}

#[derive(Clone, Debug)]
pub struct GlossaryTerm {
    pub source: String,
    pub target: String,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Status {
    Translated,
    /// 有几条到上限还没过。
    Partial,
    NoEntries,
    RequestFailed,
}

impl Status {
    pub fn name(self) -> &'static str {
        match self {
            Self::Translated => "translated",
            Self::Partial => "partial",
            Self::NoEntries => "no_entries",
            Self::RequestFailed => "request_failed",
        }
    }
}

/// 翻的是哪一种。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum Kind {
    Toc,
    Symbols,
}

#[derive(Clone, Debug)]
pub struct Outcome {
    kind: Kind,
    pub status: Status,
    /// 给翻译引擎的定译：块号 → 译文。目录条目带章号，正文标题对上的也在里面。
    pub fixed_translations: Object,
    /// 原文 → 译名。
    pub titles: Object,
    /// 到上限还没过的原文 → 最后一次的原因。
    pub rejected: Object,
    pub matched_headings: usize,
    pub requests: usize,
    pub rounds: usize,
    pub usage: Object,
    pub error: String,
}

impl Outcome {
    fn new(kind: Kind, status: Status) -> Self {
        let empty = Object::new;
        Self {
            kind, status, fixed_translations: empty(), titles: empty(), rejected: empty(), matched_headings: 0, requests: 0, rounds: 0,
            usage: empty(), error: String::new(),
        }
    }

    /// 写进结果文件的样子。
    pub fn to_json(&self) -> Object {
        let (version, titles) = match self.kind {
            Kind::Toc => (TOC_PROMPT_VERSION, "titles"),
            Kind::Symbols => (SYMBOL_PROMPT_VERSION, "terms"),
        };
        let mut out = Object::new();
        out.insert("status", self.status.name());
        out.insert("prompt_version", version);
        out.insert("fixed_translations", self.fixed_translations.clone());
        out.insert(titles, self.titles.clone());
        out.insert("rejected", self.rejected.clone());
        if self.kind == Kind::Toc {
            out.insert("matched_headings", self.matched_headings);
        }
        out.insert("requests", self.requests);
        out.insert("rounds", self.rounds);
        out.insert("usage", self.usage.clone());
        if !self.error.is_empty() {
            out.insert("error", &*self.error);
        }
        out
    }

    fn by_key(&self) -> HashMap<String, String> {
        self.titles.iter().map(|(source, text)| (title_key(source), py::str(text).into_owned())).collect()
    }
}

/// 要翻的一条原文，和它用得上的术语。
struct Item<'a> {
    source: String,
    terms: Vec<&'a GlossaryTerm>,
    /// 发给模型的那一条。
    entry: Value,
}

/// 同样的原文只留第一条。
fn unique<'a, T>(
    entries: &[T], glossary: &'a [GlossaryTerm], text: impl Fn(&T) -> &str, entry: impl Fn(usize, &T, &str) -> Value,
) -> Vec<Item<'a>> {
    let mut seen = HashSet::new();
    let mut items = Vec::new();
    for one in entries {
        let key = title_key(text(one));
        if key.is_empty() || !seen.insert(key) {
            continue;
        }
        let source = py::squeeze(text(one));
        let lowered = source.to_lowercase();
        let is_used =
            |term: &&GlossaryTerm| !term.source.is_empty() && !term.target.is_empty() && lowered.contains(&term.source.to_lowercase());
        let entry = entry(items.len() % MAX_PER_REQUEST, one, &source);
        items.push(Item { terms: glossary.iter().filter(is_used).collect(), source, entry });
    }
    items
}

/// 去掉模型常加的：首尾空白、引号、句号。
pub(crate) fn tidy(text: &str) -> String {
    let flat = py::squeeze(text);
    let bare = flat.trim_matches(|char| "\"'“”‘’「」".contains(char)).trim_end_matches(['。', '.']);
    py::strip(bare).to_owned()
}

/// 没过检查的原因：短码、说给模型的话。
type Problem = (&'static str, &'static str);

pub(crate) fn check<'a>(source: &str, text: &str, mut targets: impl Iterator<Item = &'a str>) -> Option<Problem> {
    if text.is_empty() {
        return Some(("empty", "译文是空的"));
    }
    // 一个词的标题（API、Python 这类名字、缩写）可以照原文留
    let is_prose = regex!(r"[A-Za-z]{2,}").count(source) >= 2;
    if is_prose && !regex!("[㐀-䶿一-鿿豈-﫿]").hits(text) {
        return Some(("not_translated", "没有译成中文"));
    }
    let digits = regex!(r"\d+");
    let (wanted, got) = (digits.texts(source), digits.texts(text));
    if got.iter().any(|number| !wanted.contains(number)) {
        return Some(("number_changed", "多出了原文里没有的数字（不要写章号、页码）"));
    }
    if wanted.iter().any(|number| !got.contains(number)) {
        return Some(("number_missing", "原文里的数字丢了"));
    }
    if text.chars().count() > (source.chars().count() * MAX_LENGTH_RATIO).max(12) {
        return Some(("too_long", "太长了，标题要简洁"));
    }
    targets.any(|target| !text.contains(target)).then_some(("glossary_not_used", "没按术语表译"))
}

/// 模型的回答：第几条 → 译文，写重了用第一次的。
fn answers(content: &str) -> HashMap<i64, String> {
    let mut found = HashMap::new();
    for row in list_in(content, "translations").unwrap_or_default() {
        let index = if py::is_int(&row["k"]) { py::int(&row["k"]).ok().and_then(|index| index.as_i64()) } else { None };
        if let (Some(index), Some(text)) = (index, row["zh"].as_str()) {
            found.entry(index).or_insert_with(|| text.to_owned());
        }
    }
    found
}

/// 问一段（不超过 [`MAX_PER_REQUEST`] 条），过了的收进 `out`。
fn translate_chunk(chunk: &[Item], chat: &Chat, out: &mut Outcome) -> py::Result<()> {
    let (purpose, prompt, field) = match out.kind {
        Kind::Toc => ("toc_translate", include_str!("../assets/toc_translate_system.txt"), "title"),
        Kind::Symbols => ("symbol_translate", include_str!("../assets/symbol_translate_system.txt"), "description"),
    };
    let terms: BTreeSet<(&str, &str)> = chunk.iter().flat_map(|item| &item.terms).map(|term| (&*term.source, &*term.target)).collect();
    let payload = object! {
        "entries" => chunk.iter().map(|item| item.entry.clone()).collect::<Value>(),
        "glossary" => terms.into_iter().map(|(source, target)| object! { "source" => source, "target" => target }).collect::<Value>(),
    };
    let mut talk = Talk::new(chat, purpose, prompt, dumps(&payload).into());
    let mut pending: Vec<(usize, Problem)> = (0..chunk.len()).map(|index| (index, ("", ""))).collect();
    for _ in 0..MAX_ROUNDS {
        out.rounds += 1;
        out.requests += 1;
        let content = talk.ask(&mut out.usage)?;
        let answers = answers(&content);
        pending.retain_mut(|(index, problem)| {
            let item = &chunk[*index];
            let text = answers.get(&(*index as i64)).map(|text| tidy(text)).unwrap_or_default();
            if let Some(found) = check(&item.source, &text, item.terms.iter().map(|term| &*term.target)) {
                *problem = found;
                return true;
            }
            out.titles.insert(&*item.source, text);
            false
        });
        if pending.is_empty() {
            return Ok(());
        }
        let retry = pending.iter().map(|&(index, (_, hint))| object! { "k" => index, field => &*chunk[index].source, "problem" => hint });
        talk.send_back(content, "这几条没过检查，只重交这几条：", &retry.collect());
    }
    for (index, (code, _)) in pending {
        out.rejected.insert(&*chunk[index].source, code);
    }
    Ok(())
}

fn translate(kind: Kind, items: &[Item], chat: &Chat) -> Outcome {
    let mut out = Outcome::new(kind, Status::Translated);
    let done = items.chunks(MAX_PER_REQUEST).try_for_each(|chunk| translate_chunk(chunk, chat, &mut out));
    if let Err(error) = done {
        out.status = Status::RequestFailed;
        out.error = describe(&error);
    } else if !out.rejected.is_empty() {
        out.status = Status::Partial;
    }
    out
}

/// 翻目录。`headings` 是正文标题，对上目录条目的用同一个译名。
pub fn translate_toc(entries: &[TocEntry], headings: &[Heading], glossary: &[GlossaryTerm], chat: &Chat) -> Outcome {
    if entries.is_empty() {
        return Outcome::new(Kind::Toc, Status::NoEntries);
    }
    let level = |entry: &TocEntry| if entry.level == 0 { 1 } else { entry.level };
    let items = unique(entries, glossary, |entry| &entry.title, |k, entry, title| {
        object! { "k" => k, "level" => level(entry), "title" => title }
    });
    let mut out = translate(Kind::Toc, &items, chat);
    let by_key = out.by_key();
    for entry in entries {
        if let Some(text) = by_key.get(&title_key(&entry.title)) {
            let text = if entry.number.is_empty() { text.clone() } else { format!("{} {text}", entry.number) };
            out.fixed_translations.insert(&*entry.id, text);
        }
    }
    for heading in headings {
        if out.fixed_translations.contains_key(&heading.id) {
            continue;
        }
        if let Some(text) = heading_translation(&heading.text, &by_key) {
            out.fixed_translations.insert(&*heading.id, text);
            out.matched_headings += 1;
        }
    }
    out
}

/// 翻符号表的说明。结果里的 `titles`（说明 → 译名）也是这本书的术语。
pub fn translate_symbols(entries: &[SymbolEntry], glossary: &[GlossaryTerm], chat: &Chat) -> Outcome {
    if entries.is_empty() {
        return Outcome::new(Kind::Symbols, Status::NoEntries);
    }
    let items = unique(entries, glossary, |entry| &entry.description, |k, entry, description| {
        object! { "k" => k, "symbol" => &*entry.symbol, "description" => description, "unit" => &*entry.unit }
    });
    let mut out = translate(Kind::Symbols, &items, chat);
    let by_key = out.by_key();
    for entry in entries {
        if let Some(text) = by_key.get(&title_key(&entry.description)) {
            out.fixed_translations.insert(&*entry.id, &**text);
        }
    }
    out
}
