//! 每页的上下文包：大小固定（约 7000 token），不随文章变长而变大。
//!
//! 每部分有预算；总数还超就从不重要的往下砍。token 按「ASCII 四个字符一个、其余一个字符一个」粗估，够用来卡预算。
use crate::checks::Entry;
use crate::contract::{BlockInput, PageInput};
use crate::memory::{Category, Glossary, Origin, Term};
use crate::text::{last, length};
use retainpdf_json::{object, to_string, Object, Style, Value};
use retainpdf_py as py;
use retainpdf_py::hash::sha256_hex;
use std::collections::HashSet;

const BUDGET: usize = 7000;
const STYLE_CHARS: usize = 500;
const TERMS_TOKENS: usize = 1500;
/// 缩写、人名、保留原文合起来。
const NAMES_TOKENS: usize = 700;
const NEIGHBORS_TOKENS: usize = 1000;
const NEIGHBOR_BLOCKS: usize = 2;
const PREVIOUS_CHARS: usize = 400;
const NEXT_CHARS: usize = 300;

/// `json.dumps(value, ensure_ascii=False)`
pub fn dumps(value: &Value) -> String {
    to_string(value, &Style::utf8(None))
}

fn estimate_tokens(value: &Value) -> usize {
    let text = dumps(value);
    let ascii = text.bytes().filter(u8::is_ascii).count();
    ascii / 4 + length(&text) - ascii
}

fn tail(text: &str, limit: usize) -> String {
    if length(text) <= limit { text.to_owned() } else { format!("…{}", last(text, limit)) }
}

fn head(text: &str, limit: usize) -> String {
    if length(text) <= limit { text.to_owned() } else { format!("{}…", py::prefix(text, limit)) }
}

/// 从前往后留，留到预算用完；返回留下的和砍掉的条数。
fn fit(mut items: Vec<Value>, limit: usize) -> (Vec<Value>, usize) {
    let (total, mut used) = (items.len(), 0);
    let kept = items.iter().take_while(|item| {
        used += estimate_tokens(item);
        used <= limit
    });
    let kept = kept.count();
    items.truncate(kept);
    (items, total - kept)
}

/// 已经定下的一段：原文和译文。
#[derive(Clone, Debug)]
pub struct Passage {
    pub id: String,
    pub source: String,
    pub translation: String,
}

/// `next_blocks`：下一页要翻的块。`used`：前面已经用过的缩写和人名（原文写法），不再算第一次。
pub fn build_context<'a>(
    page: &PageInput, glossary: &Glossary, previous: &[Passage], next_blocks: impl Iterator<Item = &'a BlockInput>, style: &str,
    used: &HashSet<String>,
) -> Object {
    let texts: Vec<&str> = page.blocks.iter().filter(|block| block.translate).map(|block| &*block.text).collect();
    let found = glossary.lookup(&texts.join("\n"), &page.chapter);
    let of = |category| found.iter().copied().filter(move |term: &&Term| term.category == category);
    let shown = |term: &Term| Value::from(term.for_context(&page.chapter));
    let is_pinned = |term: &&Term| term.origin != Origin::Agent;

    // 用户术语表的、审定的排前面：预算不够时先砍候选
    let mut terms: Vec<&Term> = of(Category::Term).collect();
    terms.sort_by_cached_key(|term| (!is_pinned(term), !term.binds(&page.chapter), term.source.to_lowercase()));
    let (terms, terms_cut) = fit(terms.into_iter().map(shown).collect(), TERMS_TOKENS);

    let first_use = |term: &Term| !used.contains(&term.source);
    let abbreviation = |term: &Term| {
        object! {
            "id" => &*term.id,
            "abbr" => &*term.source,
            "expansion" => &*term.note,
            "defined_on" => &*term.page,
            "first_use" => first_use(term),
        }
    };
    let person = |term: &Term| {
        object! {
            "id" => &*term.id,
            "source" => &*term.source,
            "target" => &*term.target,
            "category" => Category::Name.name(),
            "status" => term.status.name(),
            "first_use" => first_use(term),
        }
    };
    // 用户术语表的、带连字符的人名排最前：预算不够先砍别的
    let names = (of(Category::Keep).filter(is_pinned).map(shown))
        .chain(of(Category::Abbr).map(abbreviation))
        .chain(of(Category::Name).map(person))
        .chain(of(Category::Keep).filter(|term| !is_pinned(term)).map(shown));
    let (names, names_cut) = fit(names.collect(), NAMES_TOKENS);
    let is_abbreviation = |item: &&Value| item.get("abbr").is_some();
    let is_person = |item: &&Value| item["category"].as_str() == Some(Category::Name.name());

    let earlier = previous[previous.len().saturating_sub(NEIGHBOR_BLOCKS)..].iter().map(|block| {
        object! {
            "page" => "previous",
            "id" => &*block.id,
            "source" => tail(&block.source, PREVIOUS_CHARS),
            "translation" => tail(&block.translation, PREVIOUS_CHARS),
        }
    });
    let later = next_blocks
        .take(NEIGHBOR_BLOCKS)
        .map(|block| object! { "page" => "next", "id" => &*block.id, "source" => head(&block.text, NEXT_CHARS) });
    let (neighbors, neighbors_cut) = fit(earlier.chain(later).collect(), NEIGHBORS_TOKENS);
    let on = |side: &str| neighbors.iter().filter(|item| item["page"].as_str() == Some(side)).cloned().collect::<Value>();

    let mut context = object! {
        "glossary_version" => glossary.version,
        "style" => head(style, STYLE_CHARS),
        "terms" => terms,
        "abbreviations" => names.iter().filter(is_abbreviation).cloned().collect::<Value>(),
        "names" => names.iter().filter(is_person).cloned().collect::<Value>(),
        "keep" => names.iter().filter(|item| !is_abbreviation(item) && !is_person(item)).cloned().collect::<Value>(),
        "previous" => on("previous"),
        "next" => on("next"),
        // 本章摘要一直没有人给；留着这个键，估出来的大小和以前一样
        "summary" => "",
    };
    let mut truncated = Object::new();
    for (name, cut) in [("terms", terms_cut), ("names", names_cut), ("neighbors", neighbors_cut)] {
        if cut > 0 {
            truncated.insert(name, cut);
        }
    }
    // 各部分预算之和可能比总预算大：按顺序砍，越靠后越重要
    for name in ["previous", "next", "keep", "abbreviations", "names", "terms"] {
        while estimate_tokens(&context) > BUDGET {
            if context.get_mut(name).and_then(Value::as_array_mut).and_then(Vec::pop).is_none() {
                break;
            }
            let before = truncated.get(name).and_then(Value::as_i64).unwrap_or(0);
            truncated.insert(name, before + 1);
        }
    }
    let mut out = std::mem::take(&mut context).as_object_mut().map(std::mem::take).unwrap_or_default();
    out.retain(|name, value| name == "glossary_version" || py::truthy(value));
    if !truncated.is_empty() {
        out.insert("truncated", truncated);
    }
    let sorted = Style { sort_keys: true, ..Style::utf8(None) };
    let whole = Value::from(out.clone());
    let hash = sha256_hex(to_string(&whole, &sorted).as_bytes());
    out.insert("hash", &hash[..16]);
    out.insert("estimated_tokens", estimate_tokens(&out.clone().into()));
    out
}

/// 包里的全部术语、保留原文、人名、缩写。
pub fn context_terms(context: &Object) -> Vec<Entry> {
    let items = |name| context.get(name).and_then(Value::as_array).unwrap_or_default().iter();
    let abbreviation = |item: &Value| {
        let known = object! { "id" => item["id"].clone(), "source" => item["abbr"].clone(), "target" => item["abbr"].clone(), "status" => "approved" };
        Entry::of(&known, Some(Category::Abbr))
    };
    items("terms")
        .map(|item| Entry::of(item, None))
        .chain(items("keep").map(|item| Entry::of(item, Some(Category::Keep))))
        .chain(items("names").map(|item| Entry::of(item, None)))
        .chain(items("abbreviations").map(abbreviation))
        .collect()
}
