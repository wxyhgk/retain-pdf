//! 翻译前通读：程序从全文挑候选词组，连同全部标题、样张交给模型，定下体裁、文风、全书统一的术语和标题译法。
use crate::agent::{Agent, Role};
use crate::checks::{check_block, check_terms, without_marks, Entry};
use crate::contract::{BlockInput, Issue, PageInput};
use crate::memory::{find_terms, quote_of, term_pattern, Category, Glossary, NewTerm, Origin, TermStatus};
use crate::names::hyphenated_names;
use crate::text::{filled, is_lower, length, rstrip};
use crate::Result;
use retainpdf_json::{object, Object, Value};
use retainpdf_py::{self as py, Py};
use retainpdf_regex::{regex, Flags, Lenient};
use std::collections::{HashMap, HashSet};

const SYSTEM: &str = include_str!("../assets/reader_system.txt");
const TOOL: &str = include_str!("../assets/reader_tool.json");
const MAX_CANDIDATES: usize = 120;
const MAX_HEADINGS: usize = 200;
/// 用户术语表里随通读请求带上的条数（只带原文里出现的）。
const MAX_USER_TERMS: usize = 200;
const SAMPLE_CHARS: usize = 6000;
/// 长的书在正文里从哪几处开始取样张（按段数的比例）；第一处不从 0 开始，前面常是推荐语、作者介绍、出版说明。
const SAMPLE_SPOTS: [f64; 3] = [0.08, 0.4, 0.7];
/// 同文同译只管短块（标题、书名、页眉这种）。
const SAME_TEXT_MAX_WORDS: usize = 16;
const LONG_PARAGRAPH_WORDS: usize = 60;

const STOP_WORDS: &str = "a about above after again against all almost also although always am among an and another any are as at be because \
    been before being below between both but by can could did do does doing done down during each either else enough even ever every few \
    for from further had has have having he her here hers herself him himself his how however i if in into is it its itself just less \
    like many may me might more most much must my myself neither never no nor not now of off often on once one only or other others our \
    ours ourselves out over own per perhaps rather same she should since so some such than that the their theirs them themselves then \
    there these they this those though through thus to too toward towards under until up upon us very was we were what when where \
    whether which while who whom whose why will with within without would yet you your yours yourself first second third new two three \
    four five six seven eight nine ten many several page pages make makes made use used uses using way ways well also still even \
    figure table section chapter example see eq fig something anything nothing say says said cannot back read run start create copy \
    running single get gets got take takes give gives part parts kind sort thing things time times later finally today \
    instead indeed meanwhile";
/// 标题是这些的，到下一个标题为止不取样张。
const SIDE_MATTER: [&str; 16] = [
    "contents", "table of contents", "acknowledgments", "acknowledgements", "acknowledgment", "acknowledgement", "copyright",
    "dedication", "about the author", "about the authors", "also by", "praise for", "list of figures", "list of tables",
    "list of illustrations", "abbreviations",
];
/// 遇到就到书尾。
const BACK_MATTER: [&str; 8] = ["notes", "endnotes", "references", "bibliography", "works cited", "index", "glossary", "appendix"];

/// 通读结果；存在 `reading.json` 里。
#[derive(Clone, Debug)]
pub struct Reading {
    pub genre: String,
    pub domain: String,
    /// 人名第一次写“中文译名（原文）”、之后只写中文；不是就保留英文。
    pub transliterates: bool,
    pub style: String,
    pub terms: Vec<Value>,
    /// 块 id → 译文。
    pub headings: Object,
    /// 书名的中文译名：封面、书名页、页眉上的书名统一用它。
    pub book_title: String,
    /// 定译名时的原书名。
    pub title_source: String,
    pub candidates: i64,
}

impl Reading {
    pub fn name_policy(&self) -> &'static str {
        if self.transliterates { "transliterate" } else { "keep" }
    }

    pub fn to_json(&self) -> Value {
        object! {
            "genre" => &*self.genre,
            "domain" => &*self.domain,
            "name_policy" => self.name_policy(),
            "style" => &*self.style,
            "terms" => self.terms.clone(),
            "headings" => self.headings.clone(),
            "book_title" => &*self.book_title,
            "title_source" => &*self.title_source,
            "candidates" => self.candidates,
        }
    }

    pub fn from_json(value: &Value) -> Result<Self> {
        let text = |key| Ok::<_, py::Error>(value.text(key)?.into_owned());
        Ok(Self {
            genre: Some(text("genre")?).filter(|genre| !genre.is_empty()).unwrap_or_else(|| "other".into()),
            domain: text("domain")?,
            transliterates: value["name_policy"].as_str() == Some("transliterate"),
            style: text("style")?,
            terms: value.children("terms")?.into_owned(),
            headings: value["headings"].as_object().cloned().unwrap_or_default(),
            book_title: text("book_title")?,
            title_source: text("title_source")?,
            candidates: value["candidates"].as_i64().unwrap_or(0),
        })
    }

    /// 放进每页上下文包的文风说明：体裁、人名规则、通读员写的说明。
    pub fn style_text(&self) -> String {
        let policy = if self.transliterates {
            "人名全书第一次写“中文译名（原文）”，之后只写中文译名"
        } else {
            "人名保留英文，用人名命名的方法、定理也是（Slater 行列式），带连字符的人名一律英文（Hartree–Fock 方法、Born–Oppenheimer 近似）；\
             中文里早已固定的照旧（薛定谔方程、泡利不相容原理、哈密顿量）；术语表里给了译法的以术语表为准"
        };
        py::strip(&format!("体裁：{}（{}）。{policy}。{}", self.genre, self.domain, self.style)).to_owned()
    }
}

fn is_heading(block: &BlockInput) -> bool {
    matches!(&*block.class, "section_heading" | "toc_entry")
}

/// 正文各段：（章，文字）。
fn paragraphs(pages: &[PageInput]) -> impl Iterator<Item = (&str, &str)> {
    let blocks = pages.iter().flat_map(|page| page.to_translate().map(move |block| (page, block)));
    blocks.filter(|(_, block)| !is_heading(block)).map(|(page, block)| (&*page.chapter, &*block.text))
}

/// 正文（不看标题、公式）里带连字符的人名。
fn book_names(pages: &[PageInput]) -> Vec<String> {
    hyphenated_names(paragraphs(pages).map(|(_, text)| without_marks(text)))
}

/// 用户术语表里这份原文用得上的条目，给通读员看。
fn user_terms(glossary: &Glossary, pages: &[PageInput]) -> Vec<Value> {
    let terms: Vec<_> = glossary.pinned().filter(|term| term.origin == Origin::User).collect();
    if terms.is_empty() {
        return Vec::new();
    }
    let blocks = pages.iter().flat_map(|page| &page.blocks).filter(|block| block.translate);
    let text = blocks.map(|block| &*block.text).collect::<Vec<_>>().join("\n");
    let shown = |term: &&crate::Term| object! { "source" => &*term.source, "target" => &*term.target };
    find_terms(&text, &terms).into_iter().take(MAX_USER_TERMS).map(shown).collect()
}

/// 一个词组：出现几次、在哪几章。
#[derive(Default)]
struct Phrase<'a> {
    text: String,
    count: usize,
    chapters: HashSet<&'a str>,
}

/// 按第一次出现的顺序数。
#[derive(Default)]
struct Counter<'a> {
    phrases: Vec<Phrase<'a>>,
    places: HashMap<String, usize>,
}

impl<'a> Counter<'a> {
    fn add(&mut self, text: String, chapter: &'a str) {
        let at = *self.places.entry(text).or_insert_with_key(|text| {
            self.phrases.push(Phrase { text: text.clone(), ..Phrase::default() });
            self.phrases.len() - 1
        });
        self.phrases[at].count += 1;
        self.phrases[at].chapters.insert(chapter);
    }
}

fn count_phrases<'a>(texts: &[(&'a str, &str)]) -> (Counter<'a>, Counter<'a>) {
    let word = regex!(r"[A-Za-z][A-Za-z'-]*[A-Za-z]|[A-Za-z]");
    // 大写开头、连着的几个词（人名、机构、产品）；句首的单个大写词不算
    let capitalized = regex!(r"\b[A-Z][\w'-]*(?:\s+(?:(?:of|de|von|van|der|la|le|du)\s+)?[A-Z][\w'-]*)*");
    let stop_words: HashSet<&str> = STOP_WORDS.split_ascii_whitespace().collect();
    // 全文里以小写出现过的词：句首大写的这种词是普通词，不是专名的一部分
    let lowercase: HashSet<&str> =
        texts.iter().flat_map(|(_, text)| word.texts(text)).filter(|word| is_lower(word)).collect();
    let (mut common, mut proper) = (Counter::default(), Counter::default());
    for (chapter, text) in texts {
        let plain = without_marks(text);
        let words: Vec<String> = word.texts(&plain).into_iter().map(str::to_lowercase).collect();
        for size in 1..=3 {
            for gram in words.windows(size) {
                let is_stop = |word: &String| stop_words.contains(&**word);
                if !is_stop(&gram[0]) && !is_stop(&gram[size - 1]) && gram.iter().all(|word| word.len() >= 3) {
                    common.add(gram.join(" "), chapter);
                }
            }
        }
        for found in capitalized.each(&plain) {
            let before = rstrip(&plain[..found.start()]);
            let starts_sentence = before.is_empty() || before.ends_with(|char| ".!?:\"'“‘".contains(char));
            let is_ordinary = |word: &&str| {
                let lower = word.to_lowercase();
                stop_words.contains(&*lower) || starts_sentence && lowercase.contains(&*lower)
            };
            let words: Vec<&str> = py::words(found.as_str()).skip_while(is_ordinary).collect();
            if words.is_empty() || starts_sentence && words == [found.as_str()] {
                continue;
            }
            let name = words.join(" ");
            let name = name.strip_suffix("'s").or_else(|| name.strip_suffix("’s")).unwrap_or(&name);
            if length(name) > 2 {
                proper.add(name.to_owned(), chapter);
            }
        }
    }
    (common, proper)
}

/// 全文反复出现的词组和专名，按（次数 × 词数）排，每个附 1–2 句原文。
fn candidate_phrases(pages: &[PageInput]) -> Vec<Value> {
    let texts: Vec<(&str, &str)> = paragraphs(pages).collect();
    let (common, proper) = count_phrases(&texts);
    let common = common.phrases.into_iter().filter_map(|phrase| {
        let size = phrase.text.matches(' ').count() + 1;
        (phrase.count >= if size == 1 { 5 } else { 3 }).then_some(((phrase.count * size) as f64, phrase))
    });
    let proper = proper.phrases.into_iter().filter(|phrase| phrase.count >= 2).map(|phrase| (phrase.count as f64 * 2.5, phrase));
    let mut picked: Vec<(f64, Phrase)> = common.chain(proper).collect();
    picked.sort_by(|a, b| b.0.total_cmp(&a.0));
    // 被更长的词组盖住、次数差不多的短词组去掉（"bounding" 和 "bounding box"）
    let mut chosen: Vec<(String, Phrase)> = Vec::new();
    for (_, phrase) in picked {
        let lower = phrase.text.to_lowercase();
        let is_covered = |(longer, other): &(String, Phrase)| {
            other.text != phrase.text && longer.contains(&lower) && other.count as f64 >= phrase.count as f64 * 0.8
        };
        if !chosen.iter().any(is_covered) {
            chosen.push((lower, phrase));
        }
        if chosen.len() >= MAX_CANDIDATES {
            break;
        }
    }
    let record = |(_, phrase): (String, Phrase)| {
        let pattern = term_pattern(&phrase.text, Category::Term)?;
        let (mut examples, mut seen) = (Vec::new(), HashSet::new());
        for (chapter, text) in &texts {
            if seen.contains(chapter) {
                continue;
            }
            if let Some(quote) = quote_of(text, &pattern) {
                examples.push(object! { "chapter" => *chapter, "text" => py::prefix(&quote, 200) });
                seen.insert(chapter);
            }
            if examples.len() >= 2 {
                break;
            }
        }
        (!examples.is_empty()).then(|| {
            object! { "phrase" => phrase.text, "count" => phrase.count, "chapters" => phrase.chapters.len(), "examples" => examples }
        })
    };
    chosen.into_iter().filter_map(record).collect()
}

/// 判断「同一句原文」用：不分大小写、不计标点和空白。
fn same_text_key(text: &str) -> String {
    py::squeeze(&regex!(r"[^\w\s]").swap(" ", &py::unicode::casefold(text)))
}

/// 书名和冒号前的主标题（封面上常只印主标题）。
fn title_keys(title: &str) -> HashSet<String> {
    let main = title.split([':', '：']).next().unwrap_or("");
    [title, main].map(same_text_key).into_iter().filter(|key| !key.is_empty()).collect()
}

fn heading_records(pages: &[PageInput]) -> Vec<Value> {
    let blocks = pages.iter().flat_map(|page| page.blocks.iter().map(move |block| (page, block)));
    let record = |(page, block): (&PageInput, &BlockInput)| {
        let mut record = Object::new();
        record.insert("id", &*block.id);
        record.insert("class", &*block.class);
        record.insert("text", &*block.text);
        record.insert("chapter", &*page.chapter);
        if let Some(level) = block.attributes.get("level").filter(|level| py::truthy(level)) {
            record.insert("level", level.clone());
        }
        Value::from(record)
    };
    blocks.filter(|(_, block)| block.translate && is_heading(block)).map(record).collect()
}

/// 正文段落：跳过标题是目录、致谢、版权、注释、参考文献、索引之类的部分，和带版权声明、ISBN 的段。
fn body_paragraphs(pages: &[PageInput]) -> Vec<&str> {
    let side_line = regex!(
        r"©|\bcopyright\b|\ball rights reserved\b|\bisbn\b|library of congress|cataloging-in-publication|printed in",
        Flags::IGNORECASE
    );
    let mut out = Vec::new();
    let mut is_skipping = false;
    for block in pages.iter().flat_map(|page| &page.blocks) {
        if is_heading(block) || matches!(&*block.class, "title" | "heading") {
            let name = py::squeeze(&regex!(r"[^a-z ]+").swap(" ", &block.text.to_lowercase()));
            // 注释、参考文献、索引在书后：后面都不算正文（尾注里还按章分小标题，不能遇到下一个标题就停止跳过）
            if BACK_MATTER.contains(&&*name) && !out.is_empty() {
                return out;
            }
            is_skipping = SIDE_MATTER.contains(&&*name);
        } else if !is_skipping && block.translate && !side_line.hits(&block.text) {
            out.push(&*block.text);
        }
    }
    out
}

/// 给通读员的样张：长的书在正文开头、四成处、七成处各取三分之一；太短的从头连取。
fn sample_text(pages: &[PageInput]) -> String {
    let mut texts = body_paragraphs(pages);
    if texts.is_empty() {
        texts = paragraphs(pages).map(|(_, text)| text).collect();
    }
    // 书名页、作者、版次这些短行不算正文：从第一段长段落开始
    let first_long = texts.iter().position(|text| py::words(text).count() >= LONG_PARAGRAPH_WORDS).unwrap_or(0);
    let texts = &texts[first_long..];
    let total: usize = texts.iter().map(|text| length(text)).sum();
    let spots: &[f64] = if total > SAMPLE_CHARS * 2 { &SAMPLE_SPOTS } else { &[0.0] };
    let share = SAMPLE_CHARS / spots.len();
    let mut out = Vec::new();
    for spot in spots {
        let mut left = share;
        for text in &texts[(texts.len() as f64 * spot) as usize..] {
            if left == 0 {
                break;
            }
            let part = py::prefix(text, left);
            left -= length(part);
            out.push(part);
        }
        if spots.len() > 1 {
            out.push("……");
        }
    }
    if out.last() == Some(&"……") {
        out.pop();
    }
    out.join("\n\n")
}

/// 通读整篇。标题太多时分几次请求，体裁和文风取第一次的。`glossary` 里的用户术语随请求交给通读员照用。
pub fn read_document(agent: &mut Agent, pages: &[PageInput], glossary: &Glossary) -> Result<Reading> {
    let candidates = candidate_phrases(pages);
    // 原文相同的标题只问一次；一组里有正文标题就拿它去问（目录条目跟着正文标题走）
    let mut groups: Vec<(String, Vec<Value>)> = Vec::new();
    let mut places: HashMap<String, usize> = HashMap::new();
    for record in heading_records(pages) {
        let key = same_text_key(&filled(&record, "text"));
        let at = *places.entry(key.clone()).or_insert(groups.len());
        if at == groups.len() {
            groups.push((key, Vec::new()));
        }
        groups[at].1.push(record);
    }
    let asked = |records: &[Value]| {
        records.iter().find(|record| record["class"].as_str() != Some("toc_entry")).unwrap_or(&records[0]).clone()
    };
    let headings: Vec<Value> = groups.iter().map(|(_, records)| asked(records)).collect();
    // 问的那块 → 这一组的全部块
    let group_of: HashMap<&str, &[Value]> =
        headings.iter().zip(&groups).filter_map(|(heading, (_, records))| Some((heading["id"].as_str()?, &records[..]))).collect();
    let sample = sample_text(pages);
    let user_terms = user_terms(glossary, pages);
    let taken: HashSet<String> = user_terms.iter().map(|term| same_text_key(&filled(term, "source"))).collect();
    let mut names = book_names(pages);
    names.retain(|name| !taken.contains(&same_text_key(name)));
    let document = pages.first().map(|page| Value::from(page.document.clone())).unwrap_or_else(|| Object::new().into());
    let mut reading = Reading::from_json(&object! { "candidates" => candidates.len() })?;
    let batches = headings.len().div_ceil(MAX_HEADINGS).max(1);
    for index in 0..batches {
        let mut payload = Object::new();
        payload.insert("document", document.clone());
        let batch = headings.iter().skip(index * MAX_HEADINGS).take(MAX_HEADINGS);
        payload.insert("headings", batch.cloned().collect::<Value>());
        if !user_terms.is_empty() {
            payload.insert("glossary", user_terms.clone());
        }
        if !names.is_empty() {
            payload.insert("hyphenated_names", names.clone());
        }
        if index == 0 {
            payload.insert("sample", &*sample);
            payload.insert("candidates", candidates.clone());
        } else {
            let (number, Reading { genre, style, .. }) = (index + 1, &reading);
            let note = format!("这是第 {number} 批标题。体裁是 {genre}，文风说明：{style}；只需交回 headings，其余字段照填。");
            payload.insert("note", note);
        }
        let label = format!("read {}/{batches}", index + 1);
        let data = Value::from(agent.call_tool(payload, SYSTEM, TOOL, Role::Reader, label, Vec::new())?);
        if index == 0 {
            let first = Reading::from_json(&data)?;
            let terms = first.terms.into_iter().filter(|term| py::truthy(&term["source"]) && py::truthy(&term["target"]));
            reading = Reading {
                style: py::prefix(&first.style, 600).to_owned(),
                terms: terms.collect(),
                headings: Object::new(),
                book_title: py::strip(py::strip(&first.book_title).trim_matches(['《', '》'])).to_owned(),
                title_source: py::strip(&filled(&document, "title")).to_owned(),
                candidates: reading.candidates,
                ..first
            };
        }
        for item in data.children("headings")?.iter() {
            let translation = filled(item, "translation");
            let Some(group) = item["id"].as_str().and_then(|id| group_of.get(id)) else { continue };
            if !py::strip(&translation).is_empty() {
                for record in *group {
                    reading.headings.insert(filled(record, "id").into_owned(), py::strip(&translation));
                }
            }
        }
    }
    Ok(reading)
}

/// 把通读结果登记进术语表（审定，按章的只管那几章），标题和目录条目的译法变成「已定好的译文」。
///
/// 用户术语表和带连字符的人名排在前面：和它们打架的译法不收，标题译文不照它们的也不定。
/// 标题译文过不了校验（丢了编号、公式）的不定，留给逐页翻。
pub fn apply_reading(reading: &Reading, glossary: &mut Glossary, pages: &mut [PageInput]) -> Result<()> {
    if !reading.transliterates {
        glossary.keep_names(&book_names(pages));
    }
    let chapters: HashSet<&str> = pages.iter().map(|page| &*page.chapter).filter(|chapter| !chapter.is_empty()).collect();
    for item in &reading.terms {
        let source = py::strip(&filled(item, "source")).to_owned();
        // 译法里不许带括号说明："参考（标注）" → "参考"
        let target = regex!(r"\s*[（(][^（）()]*[)）]").swap("", &filled(item, "target"));
        let category = match item["category"].as_str() {
            Some("name") if reading.transliterates => Category::Name,
            Some("name" | "keep") => Category::Keep,
            _ => Category::Term,
        };
        let target = if category == Category::Keep && !py::strip(&target).is_empty() { &source } else { py::strip(&target) };
        // 缩写由程序登记
        if source.is_empty() || target.is_empty() || glossary.find(&source, "", Category::Abbr).is_some() {
            continue;
        }
        let scope = item.children("chapters")?;
        let scope = scope.iter().filter_map(Value::as_str).filter(|chapter| chapters.contains(chapter));
        glossary.add(NewTerm {
            source: &source,
            target,
            category,
            status: TermStatus::Approved,
            scope: scope.map(str::to_owned).collect(),
            reason: "翻译前通读",
            note: py::prefix(&filled(item, "note"), 120),
            ..NewTerm::default()
        });
    }

    let pinned: Vec<Entry> = glossary.pinned().map(|term| Entry::of(&term.for_context("").into(), None)).collect();
    let term_issues = |block: &BlockInput, text: &str| check_terms(&block.text, Some(text), &pinned, &HashSet::new());
    for block in pages.iter_mut().flat_map(|page| &mut page.blocks) {
        let given = block.fixed_translation.as_deref();
        if given.is_some_and(|text| term_issues(block, text).iter().any(|issue| issue.code == "keep_original_lost")) {
            block.fixed_translation = None;
        }
    }
    let fixed = fixed_translations(reading, pages, term_issues);
    // 调用方已经定了的（目录 agent 给目录条目和对上的标题）不改：目录和正文按它对齐
    for block in pages.iter_mut().flat_map(|page| &mut page.blocks).filter(|block| block.translate && block.fixed_translation.is_none()) {
        block.fixed_translation = fixed.get(&block.id).and_then(Value::as_str).map(str::to_owned);
    }
    Ok(())
}

/// 块 id → 定下的译文。
fn fixed_translations(reading: &Reading, pages: &[PageInput], term_issues: impl Fn(&BlockInput, &str) -> Vec<Issue>) -> Object {
    let blocks: Vec<&BlockInput> = pages.iter().flat_map(|page| &page.blocks).collect();
    let by_id: HashMap<&str, &BlockInput> = blocks.iter().map(|block| (&*block.id, *block)).collect();
    let title_keys = if reading.book_title.is_empty() { HashSet::new() } else { title_keys(&reading.title_source) };
    // 书名不进术语表：术语匹配不分大小写，书名是普通词组（"The Gift"）时会把正文里的 the gift 也锁成书名译法
    let mut fixed = Object::new();
    for (id, translation) in reading.headings.iter() {
        let Some(block) = by_id.get(id) else { continue };
        // 书名做标题时和书名译名一字不差
        let is_title = title_keys.contains(&same_text_key(&block.text));
        let translation = if is_title { &reading.book_title } else { translation.as_str().unwrap_or("") };
        // 标题丢了编号也不行（"1 The Ledger" 译成"账簿"）
        let is_broken = |issue: &Issue| issue.is_error() || issue.code == "number_lost";
        if !check_block(&block.text, Some(translation)).iter().any(is_broken) && term_issues(block, translation).is_empty() {
            fixed.insert(id.to_owned(), translation);
        }
    }
    // 目录条目和它指向的标题原文一样时，直接用标题的译文
    for block in blocks.iter().filter(|block| block.class == "toc_entry") {
        let target = block.relations.get("toc_target").and_then(Value::as_str).and_then(|id| by_id.get(id));
        let same = target.filter(|target| py::squeeze(&target.text) == py::squeeze(&block.text));
        if let Some(translation) = same.and_then(|target| fixed.get(&target.id)).cloned() {
            fixed.insert(block.id.clone(), translation);
        }
    }
    // 同文同译：原文和某个已定标题、或和书名一样的短块（书名页、页眉上的书名、章名），直接用同一个译文
    let mut by_text: HashMap<String, String> = title_keys.into_iter().map(|key| (key, reading.book_title.clone())).collect();
    for (id, translation) in fixed.iter() {
        if let (Some(block), Some(translation)) = (by_id.get(id), translation.as_str()) {
            by_text.entry(same_text_key(&block.text)).or_insert_with(|| translation.to_owned());
        }
    }
    for block in blocks {
        if fixed.contains_key(&block.id) || !block.translate || py::words(&block.text).count() > SAME_TEXT_MAX_WORDS {
            continue;
        }
        let known = by_text.get(&same_text_key(&block.text)).filter(|text| !text.is_empty());
        if let Some(translation) = known.filter(|text| !check_block(&block.text, Some(text)).iter().any(Issue::is_error)) {
            fixed.insert(block.id.clone(), &**translation);
        }
    }
    fixed
}
