//! 按节翻译：几页正文接成一份带段号的稿子一次翻，模型只当译者；程序按段号对回各块，两次都没交好的段退回逐块翻。
//!
//! 节的边界落在页边界上：到了一定字数、遇到新的标题就断，跨页的段落不断开。
use crate::agent::{answer_text, is_cut, Agent, Attempt, Role};
use crate::checks::{check_block, cjk, code, formula, meaning_flags, normalize_translation, short_outliers};
use crate::context::{build_context, Passage};
use crate::contract::{BlockInput, BlockResult, Issue, PageInput, Results, Status};
use crate::memory::{quote_around, term_pattern, Category, Glossary, Place, Term};
use crate::review::{review_page, Flags, Report};
use crate::text::{cell, is_upper, length, listed, number};
use crate::units::{merge_groups, split_units};
use crate::Result;
use retainpdf_json::{array, object, Object, Value};
use retainpdf_py as py;
use retainpdf_regex::{regex, Flags as Mode, Lenient, Match, Regex};
use std::collections::{BTreeMap, BTreeSet, HashMap, HashSet};
use std::ops::Range;

pub const SECTION_VERSION: &str = "agent-section-8";
const SYSTEM: &str = include_str!("../assets/section_system.txt");
/// 传给后面的节的本章梗概，最多几句、多少字。
const MAX_STORY: usize = 6;
const STORY_CHARS: usize = 600;
/// 退回逐块翻时，每段前后各带几段作上下文。
const FALLBACK_NEIGHBORS: usize = 2;
/// 一节最多多少英文词（到了就在下一页开头断）；不到 `MIN` 遇到标题也不断，免得一页一节。
const MAX_WORDS: usize = 2500;
const MIN_WORDS: usize = 600;
/// 一节的回答（含思考）可能很长。
const MAX_TOKENS: i64 = 32000;
const MAX_TERMS: usize = 120;
const MAX_QUOTED: usize = 20;
/// 一行没有汉字、英文词却有这么多：当成模型写进译稿的说明，去掉。
const NOTE_MIN_WORDS: usize = 5;

// ── 分节 ────────────────────────────────────────────────────────────────────

fn is_heading(block: &BlockInput) -> bool {
    let class = block.class.to_lowercase();
    class.contains("heading") || class.contains("title")
}

/// 把页分成连续的几节。在一页前断开的条件：已经攒够 [`MAX_WORDS`]，或者这页以标题开头且已经攒够 [`MIN_WORDS`]；
/// 上一页和这一页有同一个接续组（一段话跨页）的不断。
pub fn plan_sections(pages: &[PageInput]) -> Vec<Range<usize>> {
    let (mut sections, mut start, mut words) = (Vec::new(), 0, 0);
    for (index, page) in pages.iter().enumerate() {
        if index > start {
            let groups = |page: &PageInput| -> HashSet<String> {
                page.to_translate().filter_map(|block| Some(block.group.as_ref()?.id.clone())).collect()
            };
            let is_split = !groups(&pages[index - 1]).is_disjoint(&groups(page));
            let starts_with_heading = page.blocks.iter().find(|block| block.translate).is_some_and(is_heading);
            if !is_split && (words >= MAX_WORDS || starts_with_heading && words >= MIN_WORDS) {
                sections.push(start..index);
                (start, words) = (index, 0);
            }
        }
        words += page.to_translate().map(|block| py::words(&block.text).count()).sum::<usize>();
    }
    if !pages.is_empty() {
        sections.push(start..pages.len());
    }
    sections
}

/// 一节的几页拼成一页，好让跨页的接续组合成一段。
fn combine_pages(pages: &[&PageInput]) -> PageInput {
    let (first, last) = (pages[0], pages[pages.len() - 1]);
    PageInput {
        label: if pages.len() == 1 { first.label.clone() } else { format!("{}-{}", first.label, last.label) },
        blocks: pages.iter().flat_map(|page| page.blocks.iter().cloned()).collect(),
        section_path: first.section_path.clone(),
        document: first.document.clone(),
        chapter: first.chapter.clone(),
        context: Object::new(),
    }
}

// ── 章号 ────────────────────────────────────────────────────────────────────

fn label_pattern() -> &'static Regex {
    regex!(r"^(chapter|part|book)\s+([a-z]+(?:[\s-][a-z]+)?|\d{1,3}|[ivxlc]{1,8})\.?$", Mode::IGNORECASE)
}

/// 1 到 99；`None` 是认不出。
fn label_number(token: &str) -> Option<usize> {
    let token = token.to_lowercase();
    let roman = |char| Some(match char {
        'i' => 1,
        'v' => 5,
        'x' => 10,
        'l' => 50,
        'c' => 100,
        _ => return None,
    });
    let value = if py::is_digits(&token) {
        number(&token)
    } else if let Some(values) = token.chars().map(roman).collect::<Option<Vec<i64>>>() {
        let (mut total, mut highest) = (0, 0);
        for value in values.into_iter().rev() {
            total += if value < highest { -value } else { value };
            highest = highest.max(value);
        }
        usize::try_from(total).ok()?
    } else {
        const ONES: [&str; 20] = [
            "", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen",
            "fifteen", "sixteen", "seventeen", "eighteen", "nineteen",
        ];
        const TENS: [&str; 4] = ["twenty", "thirty", "forty", "fifty"];
        let value = |word: &str| {
            let tens = || TENS.iter().position(|name| *name == word).map(|at| (at + 2) * 10);
            ONES.iter().position(|name| *name == word).filter(|at| *at > 0).or_else(tens)
        };
        let words: Vec<usize> = token.split(|char| char == '-' || py::is_space(char)).map(value).collect::<Option<_>>()?;
        match words[..] {
            [one] => one,
            [tens, ones] if tens >= 20 => tens + ones,
            _ => return None,
        }
    };
    (1..=99).contains(&value).then_some(value)
}

/// 单独一块的章号（CHAPTER TWO、Chapter 2、PART ONE、Book 3）→ 第二章、第一部分、第三卷；别的返回 `None`。
/// 这类块由程序直接换：交给模型，它会把紧跟着的章名也写进来，版面上出现两遍。
fn chapter_label(text: &str) -> Option<String> {
    let found = label_pattern().lead(py::strip(text))?;
    let number = label_number(found.group(2)?)?;
    let digit = |digit: usize| "零一二三四五六七八九".chars().nth(digit).filter(|_| digit > 0).map(String::from).unwrap_or_default();
    let tens = if number >= 20 { digit(number / 10) } else { String::new() };
    let ten = if number >= 10 { "十" } else { "" };
    let kind = match &*found.group(1)?.to_lowercase() {
        "chapter" => "章",
        "part" => "部分",
        _ => "卷",
    };
    Some(format!("第{tens}{ten}{}{kind}", digit(number % 10)))
}

/// 章号块填上程序换好的译文。紧跟着的章名如果已定译文以同样的章号开头、原文却不带章号，去掉这个重复的章号。
fn label_chapters(blocks: &mut [BlockInput]) {
    for index in 0..blocks.len() {
        let block = &blocks[index];
        if !block.translate || block.fixed_translation.is_some() {
            continue;
        }
        let Some(label) = chapter_label(&block.text) else { continue };
        if let Some(next) = blocks[index + 1..].iter_mut().find(|block| block.translate) {
            let first_line = next.text.split('\n').next().unwrap_or("");
            let has_label = chapter_label(first_line).is_some() || label_pattern().lead(py::strip(&next.text)).is_some();
            let title = next.fixed_translation.as_deref().map(py::strip).and_then(|title| title.strip_prefix(&*label));
            let title = title.map(|title| title.trim_start_matches(|char| " \u{3000}:：·-—".contains(char)));
            if let Some(title) = title.filter(|title| !title.is_empty() && !has_label) {
                next.fixed_translation = Some(title.to_owned());
            }
        }
        blocks[index].fixed_translation = Some(label);
    }
}

// ── 稿子 ────────────────────────────────────────────────────────────────────

/// 稿子里的一段。
struct Paragraph<'a> {
    number: usize,
    unit: &'a BlockInput,
    /// 占位 → 原文写法，按出现的顺序。
    placeholders: Vec<(String, String)>,
}

fn kind(block: &BlockInput) -> &'static str {
    let class = block.class.to_lowercase();
    if is_heading(block) {
        "（标题）"
    } else if class.contains("footnote") {
        "（脚注）"
    } else if class.contains("caption") {
        "（图注）"
    } else {
        ""
    }
}

/// 合好接续组的一节 →（段落，稿子）。公式、行内代码换成占位，整节统一编号。
fn build_manuscript(units: &PageInput) -> (Vec<Paragraph<'_>>, String) {
    let (mut paragraphs, mut lines) = (Vec::new(), Vec::new());
    let (mut formulas, mut codes) = (0, 0);
    for block in units.blocks.iter().filter(|block| block.translate) {
        if let Some(translation) = &block.fixed_translation {
            lines.push(format!("§ {} → {}", py::strip(&block.text), py::strip(translation)));
            continue;
        }
        let mut placeholders = Vec::new();
        let mut protect = |prefix: char, count: &mut usize, found: &Match| {
            *count += 1;
            let key = format!("{prefix}{count}");
            let shown = format!("⟦{key}⟧");
            placeholders.push((key, found.as_str().to_owned()));
            shown
        };
        let text = formula().swap_with(&block.text, |found| protect('F', &mut formulas, found));
        let text = code().swap_with(&text, |found| protect('C', &mut codes, found));
        let number = paragraphs.len() + 1;
        lines.push(format!("¶{number}{} {}", kind(block), py::strip(&text)));
        paragraphs.push(Paragraph { number, unit: block, placeholders });
    }
    (paragraphs, lines.join("\n\n"))
}

/// 占位换回原文写法；少了、多了、重复的占位是错误（这一段要重交）。
fn restore(paragraph: &Paragraph, translation: &str) -> (String, Vec<Issue>) {
    let placeholder = regex!(r"⟦([FC]\d+)⟧");
    let seen: Vec<&str> = placeholder.each(translation).filter_map(|found| found.group(1)).collect();
    let original = |key: &str| paragraph.placeholders.iter().find(|(own, _)| own == key).map(|(_, text)| text.clone());
    let missing: Vec<&String> = paragraph.placeholders.iter().map(|(key, _)| key).filter(|key| !seen.contains(&&***key)).collect();
    let is_extra = |key: &&&str| original(key).is_none() || seen.iter().filter(|other| other == key).count() > 1;
    let extra: BTreeSet<&&str> = seen.iter().filter(is_extra).collect();
    let mut issues = Vec::new();
    if !missing.is_empty() {
        issues.push(Issue::error("placeholder_lost", format!("占位丢了：{}", listed(&missing))));
    }
    if !extra.is_empty() {
        let extra: Vec<_> = extra.into_iter().collect();
        issues.push(Issue::error("placeholder_extra", format!("多出或重复的占位：{}", listed(&extra))));
    }
    let restored =
        placeholder.swap_with(translation, |found| found.group(1).and_then(original).unwrap_or_else(|| found.as_str().to_owned()));
    (normalize_translation(&restored), issues)
}

// ── 译稿 ────────────────────────────────────────────────────────────────────

/// 去掉模型抄回来的 § 行（常被抄在前一段末尾）和夹在译稿里的英文说明，返回（干净的译文，去掉的说明行）。
fn strip_notes(body: &str) -> (String, Vec<&str>) {
    let lines = || body.split('\n').filter(|line| !py::strip(line).starts_with('§'));
    let is_note = |line: &&str| !cjk().hits(line) && regex!(r"[A-Za-z]+").count(line) >= NOTE_MIN_WORDS;
    let (mut dropped, mut kept): (Vec<&str>, Vec<&str>) = lines().partition(is_note);
    if !dropped.is_empty() && !kept.iter().any(|line| cjk().hits(line)) {
        // 去掉以后一个汉字都不剩：整段本来就是该保留英文的（书目、引注）
        (dropped, kept) = (Vec::new(), lines().collect());
    }
    let text = regex!(r"\n{3,}").swap("\n\n", &kept.join("\n"));
    (py::strip(&text).to_owned(), dropped.into_iter().map(py::strip).collect())
}

/// 译稿后面附的三节。
#[derive(Default)]
struct Tail {
    /// 报上的新词：（原文，译法）。
    terms: Vec<(String, String)>,
    /// 一句梗概。
    summary: String,
    /// 段号 → 译者没把握的原因。
    doubts: BTreeMap<usize, String>,
}

/// 译稿 →（正文部分，附的几节）。从第一个「@@」小节起都算附录。
fn split_tail(text: &str) -> (&str, Tail) {
    let mut tail = Tail::default();
    let marks: Vec<Match> = regex!(r"^[ \t]*@@[ \t]*(新词|拿不准|梗概)[ \t]*[:：]?[ \t]*", Mode::MULTILINE).each(text).collect();
    let Some(first) = marks.first() else { return (text, tail) };
    let ends = marks.iter().skip(1).map(Match::start).chain([text.len()]);
    for (mark, end) in marks.iter().zip(ends) {
        let chunk = py::strip(&text[mark.end()..end]);
        match mark.group(1) {
            Some("梗概") => tail.summary = py::prefix(&py::squeeze(chunk), 200).to_owned(),
            Some("拿不准") => {
                let doubt = regex!(r"\s*[-•]?\s*¶?\s*(\d+)\s*[：:，,、 ]\s*(.*)");
                for found in py::lines(chunk).filter_map(|line| doubt.lead(line)) {
                    let why = py::prefix(py::strip(found.group(2).unwrap_or("")), 120);
                    tail.doubts.insert(number(found.group(1).unwrap_or("")), if why.is_empty() { "译者没把握" } else { why }.to_owned());
                }
            }
            _ => tail.terms.extend(py::lines(chunk).filter_map(|line| {
                let mut parts = line.split(['|', '｜']).map(|part| part.trim_matches(|char| " -•\t「」".contains(char)));
                let (source, target) = (parts.next()?, parts.next()?);
                (!source.is_empty() && !target.is_empty()).then(|| (source.to_owned(), target.to_owned()))
            })),
        }
    }
    (&text[..first.start()], tail)
}

/// 模型交回的一段译文，和从里面去掉的说明行。
type Submitted = BTreeMap<usize, (String, Vec<String>)>;

/// 译稿 → 段号 → 译文。同一个段号写了几次的以最后一次为准：模型发现写错了会用同一个编号重写。
fn parse_section(text: &str) -> Submitted {
    let paragraph = regex!(r"^¶(\d+)[ \t]*(?:（[^）\n]{1,6}）)?[ \t]*(.*?)(?=^¶\d+|\Z)", Mode::MULTILINE | Mode::DOTALL);
    let mut out = Submitted::new();
    for found in paragraph.each(text) {
        let (body, dropped) = strip_notes(found.group(2).unwrap_or(""));
        if !body.is_empty() {
            out.insert(number(found.group(1).unwrap_or("")), (body, dropped.into_iter().map(str::to_owned).collect()));
        }
    }
    out
}

/// 这次回答是不是在最后一段中间断了。写到上限就算断；拿不到截断标志时，原文那段是整句收尾、译文却没有收尾的标点，也算断。
fn cut_paragraph(found: &Submitted, paragraphs: &[Paragraph], hit_limit: bool) -> Option<usize> {
    let (last, (text, _)) = found.last_key_value()?;
    if hit_limit {
        return Some(*last);
    }
    let plain = |text: &str| py::strip(&regex!(r"\{\{fn:[^}]+\}\}|\[\d+(?:\s*[,–-]\s*\d+)*\]").swap("", text)).to_owned();
    let source = paragraphs.iter().find(|paragraph| paragraph.number == *last).map_or(String::new(), |found| plain(&found.unit.text));
    let text = plain(text);
    let is_sentence = regex!(r#"[.!?…:;"'”’)\]]\s*$"#).hits(&source);
    let is_closed = regex!(r#"[。！？…：；.!?:;”’」』）)\]—"'*]\s*$|⟧\s*$|\}\}\s*$|\$\s*$"#).hits(&text);
    (is_sentence && !text.is_empty() && !is_closed).then_some(*last)
}

// ── 术语 ────────────────────────────────────────────────────────────────────

/// 这一节原文里出现、适用于这一节所在各章的术语表条目。
fn section_terms<'a>(glossary: &'a Glossary, text: &str, chapters: &[&str]) -> Vec<&'a Term> {
    let mut seen = HashSet::new();
    let found = chapters.iter().flat_map(|chapter| glossary.lookup(text, chapter));
    found.filter(|term| !term.source.is_empty() && !term.target.is_empty() && seen.insert(&term.id)).take(MAX_TERMS).collect()
}

/// 人名、术语、缩写、保留原文的专名，一行一条。
fn term_line(term: &Term, is_seen: bool) -> String {
    let Term { source, target, note, zh_full, .. } = term;
    if term.category == Category::Abbr {
        return if is_seen {
            format!("- {source}（前文已出现，只写 {source}）")
        } else if !zh_full.is_empty() {
            format!("- {source}：第一次写「{zh_full}（{source}）」，之后只写 {source}")
        } else {
            let full = if note.is_empty() { String::new() } else { format!("{note} 的缩写；") };
            format!("- {source}：{full}第一次写「中文全称（{source}）」，全称译成中文，之后只写 {source}")
        };
    }
    let note = if note.is_empty() { String::new() } else { format!("（{note}）") };
    let seen = if term.category == Category::Name && is_seen { "（前文已出现）" } else { "" };
    format!("- {source} → {target}{note}{seen}")
}

/// 原文里引号括起来的 2–6 个词的说法，去重。多半是作者的强调、反讽，也可能是别的学科的固定术语，列出来让模型逐个判断。
/// 每个词都大写开头的（多半是书名、机构名）不算。
fn quoted_phrases(text: &str) -> Vec<String> {
    let mut found: Vec<String> = Vec::new();
    for spot in regex!(r#"["“]([A-Za-z][A-Za-z'’ -]{2,60}?)["”]"#).each(text) {
        let phrase = py::squeeze(spot.group(1).unwrap_or(""));
        let phrase = phrase.trim_matches([' ', '-']);
        let words: Vec<&str> = py::words(phrase).collect();
        let is_title = words.iter().all(|word| word.starts_with(char::is_uppercase));
        let is_known = || found.iter().any(|known| known.to_lowercase() == phrase.to_lowercase());
        if (2..=6).contains(&words.len()) && !is_title && !is_known() {
            found.push(phrase.to_owned());
        }
    }
    found.truncate(MAX_QUOTED);
    found
}

/// 报上的新词归哪类：缩写（全大写）、专名（每个实词大写开头）、术语；译法里没有中文的不要。
fn term_kind(source: &str, target: &str) -> Option<Category> {
    if !cjk().hits(target) {
        return None;
    }
    if regex!(r"^[A-Z][A-Z0-9&]{1,9}s?$").hits(source) {
        return Some(Category::Abbr);
    }
    let words: Vec<&str> = py::words(source).collect();
    let is_capital = |word: &str| is_upper(py::prefix(word, 1));
    let is_particle = |word: &str| {
        ["de", "da", "del", "der", "di", "du", "la", "le", "van", "von", "of", "the", "and", "for", "y", "bin", "al"]
            .contains(&&*word.to_lowercase())
    };
    let is_name = (1..=5).contains(&words.len()) && is_capital(words[0]) && words.iter().all(|word| is_capital(word) || is_particle(word));
    Some(if is_name { Category::Name } else { Category::Term })
}

/// 一节翻完后往术语表里记译法。
struct Lessons<'a> {
    glossary: &'a mut Glossary,
    paragraphs: &'a [Paragraph<'a>],
    results: &'a Results,
    /// 段 id →（页码，章）。
    places: HashMap<&'a str, (&'a str, &'a str)>,
    abbreviations: usize,
    proposed: usize,
}

impl Lessons<'_> {
    /// 原文要真在某段里、译法要真在那段的译文里，才算数。`only`：只看这一段。
    fn register(&mut self, source: &str, target: &str, only: Option<&Paragraph>) -> bool {
        let source = py::strip(source);
        let target = regex!(r"[（(][^（）()]*[)）]\s*$").swap("", py::strip(target));
        let target = target.trim_matches(|char| "「」“”\"' ".contains(char));
        let Some(kind) = term_kind(source, target).filter(|_| length(target) <= 24) else { return false };
        let Some(pattern) = term_pattern(source, kind) else { return false };
        let candidates = only.map_or(self.paragraphs, std::slice::from_ref);
        for unit in candidates.iter().map(|paragraph| paragraph.unit) {
            let accepted = self.results.get(&unit.id).filter(|result| result.is_accepted());
            if !accepted.and_then(BlockResult::text).is_some_and(|text| text.contains(target)) || !pattern.hits(&unit.text) {
                continue;
            }
            let (page, chapter) = self.places.get(&*unit.id).copied().unwrap_or_default();
            if kind == Category::Abbr {
                self.glossary.learn_abbreviation(source, target, page, &unit.id);
                self.abbreviations += 1;
            } else {
                let Some(quote) = quote_around(&unit.text, source) else { continue };
                self.glossary.propose(source, target, kind, Place { block: &unit.id, page, chapter, quote: &quote });
                self.proposed += 1;
            }
            return true;
        }
        false
    }

    /// 译者附的「@@ 新词」，和审校改过的短专名、缩写。返回各记了几条。
    fn learn(&mut self, tails: &[Tail], report: Option<&Report>) -> Value {
        let mut seen = HashSet::new();
        for term in tails.iter().flat_map(|tail| &tail.terms) {
            if seen.insert(term) {
                self.register(&term.0, &term.1, None);
            }
        }
        let mut from_review = 0;
        for ticket in report.map_or(&[][..], |report| &report.applied) {
            let source = cell(ticket, "source_quote");
            let source = source.trim_matches(|char| " .,;:".contains(char));
            let fix = cell(ticket, "fix");
            let fix = py::strip(&fix);
            let is_short = py::words(source).count() <= 4 && length(fix) <= 16;
            if !is_short || !matches!(term_kind(source, fix), Some(Category::Abbr | Category::Name)) {
                continue;
            }
            let id = cell(ticket, "block_id");
            let paragraph = self.paragraphs.iter().find(|paragraph| paragraph.unit.id == id);
            from_review += usize::from(self.register(source, fix, paragraph));
        }
        object! {
            "reported" => seen.len(),
            "abbreviations" => self.abbreviations,
            "proposed" => self.proposed,
            "from_review" => from_review,
        }
    }
}

// ── 一节 ────────────────────────────────────────────────────────────────────

/// 给审校的可疑标记：程序对照原文的、比同节别的段短不少的、译者附的「@@ 拿不准」。
fn section_flags(paragraphs: &[Paragraph], results: &Results, tails: &[Tail]) -> Flags {
    let mut flags = Flags::new();
    let mut add = |id: &str, reason| flags.entry(id.to_owned()).or_default().push(reason);
    let mut pairs = Vec::new();
    for unit in paragraphs.iter().map(|paragraph| paragraph.unit) {
        if let Some(translation) = results.get(&unit.id).and_then(BlockResult::text) {
            pairs.push((&*unit.id, &*unit.text, translation));
            meaning_flags(&unit.text, translation).into_iter().for_each(|reason| add(&unit.id, reason));
        }
    }
    short_outliers(&pairs).into_iter().for_each(|(id, reason)| add(id, reason));
    for (number, why) in tails.iter().flat_map(|tail| &tail.doubts) {
        let paragraph = paragraphs.iter().find(|paragraph| paragraph.number == *number);
        if let Some(unit) = paragraph.map(|paragraph| paragraph.unit).filter(|unit| results.get(&unit.id).is_some()) {
            add(&unit.id, format!("译者没把握：{why}"));
        }
    }
    flags
}

/// 退回逐块翻时交给逐页译者的那一页：只有这几段和前后各几段（只作上下文），带上下文包。
fn fallback_page(units: &PageInput, wanted: &HashSet<&str>, results: &Results, brief: &Brief, glossary: &Glossary) -> PageInput {
    let mut keep = BTreeSet::new();
    for (index, _) in units.blocks.iter().enumerate().filter(|(_, block)| wanted.contains(&*block.id)) {
        keep.extend(index.saturating_sub(FALLBACK_NEIGHBORS)..units.blocks.len().min(index + FALLBACK_NEIGHBORS + 1));
    }
    let chosen = keep.into_iter().map(|index| {
        let block = units.blocks[index].clone();
        BlockInput { translate: block.translate && wanted.contains(&*block.id), ..block }
    });
    let mut page = PageInput { blocks: chosen.collect(), ..units.clone() };
    let passage = |block: &BlockInput| {
        let translation = results.get(&block.id)?.text()?.to_owned();
        Some(Passage { id: block.id.clone(), source: block.text.clone(), translation })
    };
    let previous: Vec<Passage> = page.blocks.iter().filter(|block| !wanted.contains(&*block.id)).filter_map(passage).collect();
    page.context = build_context(&page, glossary, &previous, std::iter::empty(), brief.style, brief.seen_names);
    page
}

/// 翻一节要知道的书里别处的东西。
pub struct Brief<'a> {
    pub title: &'a str,
    pub style: &'a str,
    /// 上一节最后几段。
    pub previous: &'a [Passage],
    /// 前面几节已经出现过的人名、缩写。
    pub seen_names: &'a HashSet<String>,
    /// 本章前面各节的一句话梗概。
    pub story: &'a [String],
}

pub struct SectionOutcome {
    /// 切回以后的各块。
    pub results: Results,
    pub info: Value,
    pub summary: String,
    pub review: Option<Report>,
}

/// 一节几页一次翻完，整节对照原文审一次意思，译者附的「@@ 新词」核实后记进术语表。
pub fn translate_section(agent: &mut Agent, pages: &[&PageInput], glossary: &mut Glossary, brief: &Brief) -> Result<SectionOutcome> {
    let (mut units, groups) = merge_groups(combine_pages(pages));
    label_chapters(&mut units.blocks);
    let units = units;
    let (paragraphs, manuscript) = build_manuscript(&units);
    let ids = |members: &[BlockInput]| members.iter().map(|member| member.id.clone()).collect();
    agent.members = groups.iter().map(|(id, members)| (id.clone(), ids(members))).collect();
    let fixed = || {
        let mut meta = Object::new();
        meta.insert("structure", "section");
        meta.insert("fixed", true);
        units.fixed().map(move |(block, translation)| BlockResult::fixed(&block.id, translation, meta.clone()))
    };
    let mut info = Object::new();
    info.insert("structure", "section");
    info.insert("section", &*units.label);
    info.insert("pages", pages.iter().map(|page| &*page.label).collect::<Value>());
    info.insert("paragraphs", paragraphs.len());
    if paragraphs.is_empty() {
        // 整节是图、公式：不发请求，已定译文的标题照交
        info.insert("attempts", 0);
        info.insert("fallback", array![]);
        info.insert("terms", 0);
        let results = split_units(fixed().collect(), &groups);
        return Ok(SectionOutcome { results, info: info.into(), summary: String::new(), review: None });
    }
    let text = paragraphs.iter().map(|paragraph| &*paragraph.unit.text).collect::<Vec<_>>().join(" ");
    let mut chapters: Vec<&str> = Vec::new();
    for page in pages {
        if !chapters.contains(&&*page.chapter) {
            chapters.push(&page.chapter);
        }
    }
    let terms: Vec<String> =
        section_terms(glossary, &text, &chapters).into_iter().map(|term| term_line(term, brief.seen_names.contains(&term.source))).collect();
    let term_count = terms.len();
    let mut talk = Talk {
        label: format!("agent-translate section {}", units.label),
        system: system_prompt(brief),
        messages: vec![object! { "role" => "user", "content" => first_message(&terms, &text, &manuscript, brief) }],
        paragraphs: &paragraphs,
        done: BTreeMap::new(),
        tails: Vec::new(),
    };
    let mut failed = talk.ask(agent, 1)?;
    let mut attempts = 1;
    if !failed.is_empty() {
        attempts = 2;
        talk.complain(&failed);
        failed = talk.ask(agent, 2)?;
    }

    let Talk { mut done, tails, .. } = talk;
    let model = agent.model().to_owned();
    let mut results = Results::default();
    for paragraph in paragraphs.iter().filter(|paragraph| !failed.contains(&paragraph.number)) {
        let Some((text, issues)) = done.remove(&paragraph.number) else { continue };
        let mut meta = Object::new();
        meta.insert("structure", "section");
        meta.insert("section", &*units.label);
        meta.insert("prompt_version", SECTION_VERSION);
        meta.insert("model", &*model);
        meta.insert("role", Role::Translator.name());
        meta.insert("attempt", attempts);
        results.insert(BlockResult::checked(&paragraph.unit.id, Some(text), issues, attempts, Vec::new(), meta));
    }
    let fallback: Vec<&str> =
        paragraphs.iter().filter(|paragraph| failed.contains(&paragraph.number)).map(|paragraph| &*paragraph.unit.id).collect();
    if !fallback.is_empty() {
        // 两次都没交好的段照旧逐块翻
        let page = fallback_page(&units, &fallback.iter().copied().collect(), &results, brief, glossary);
        let (mut again, _) = agent.translate_units(&page)?;
        for id in &fallback {
            let Some(result) = again.get_mut(id) else { continue };
            result.meta.insert("structure", "section_fallback");
            result.meta.insert("section", &*units.label);
            results.insert(result.clone());
        }
    }
    results.extend(fixed());
    agent.emit_check(attempts, results.iter())?;

    let flags = section_flags(&paragraphs, &results, &tails);
    let bound = section_terms(glossary, &text, &chapters).into_iter().filter(|term| term.status.is_binding()).map(|term| {
        object! {
            "source" => &*term.source,
            "target" => &*term.target,
            "status" => term.status.name(),
            "category" => term.category.name(),
        }
    });
    let mut context = Object::new();
    context.insert("style", brief.style);
    context.insert("terms", bound.collect::<Value>());
    let mut report = review_page(agent, &PageInput { context, ..units.clone() }, &mut results, true, &flags)?;
    let mut flagged: Vec<String> = flags.into_keys().collect();
    flagged.sort_unstable();

    let mut places: HashMap<&str, (&str, &str)> = HashMap::new();
    for page in pages {
        places.extend(page.blocks.iter().map(|block| (&*block.id, (&*page.label, &*page.chapter))));
    }
    for (id, members) in &groups {
        if let Some(place) = members.first().and_then(|member| places.get(&*member.id)).copied() {
            places.insert(id, place);
        }
    }
    let mut lessons = Lessons { glossary, paragraphs: &paragraphs, results: &results, places, abbreviations: 0, proposed: 0 };
    let learned = lessons.learn(&tails, Some(&report));
    let summary = tails.iter().rev().map(|tail| &tail.summary).find(|summary| !summary.is_empty()).cloned().unwrap_or_default();
    info.insert("attempts", attempts);
    info.insert("fallback", fallback.into_iter().collect::<Value>());
    info.insert("terms", term_count);
    info.insert("learned", learned);
    info.insert("summary", &*summary);
    let count = flagged.len();
    report.flagged = Some(flagged);
    info.insert("review", report.to_json());
    info.insert("flags", count);
    Ok(SectionOutcome { results: split_units(results, &groups), info: info.into(), summary, review: Some(report) })
}

fn system_prompt(brief: &Brief) -> String {
    let mut system = SYSTEM.to_owned();
    if !brief.title.is_empty() {
        system += &format!("\n\n这本书：{}", brief.title);
    }
    if !brief.style.is_empty() {
        system += &format!("\n文风：{}", brief.style);
    }
    system
}

fn first_message(terms: &[String], text: &str, manuscript: &str, brief: &Brief) -> String {
    let bullets = |items: &[String]| items.iter().map(|item| format!("- {item}")).collect::<Vec<_>>().join("\n");
    let mut parts = Vec::new();
    if !terms.is_empty() {
        parts.push(format!("人名、术语的译法：\n{}", terms.join("\n")));
    }
    let quoted = quoted_phrases(text);
    if !quoted.is_empty() {
        parts.push(format!(
            "原稿里加了引号的说法，逐个判断：是别的学科的固定术语（效应、技术、定律之类），用中文学界通行的译名，第一次写\"译名（原文）\"；\
             只是作者的强调、反讽、口头说法，照常译。\n{}",
            bullets(&quoted)
        ));
    }
    let mut story = &brief.story[brief.story.len().saturating_sub(MAX_STORY)..];
    while story.len() > 1 && story.iter().map(|line| length(line)).sum::<usize>() > STORY_CHARS {
        story = &story[1..];
    }
    if !story.is_empty() {
        parts.push(format!("本章前面各节讲了（只作上下文）：\n{}", bullets(story)));
    }
    let previous = &brief.previous[brief.previous.len().saturating_sub(2)..];
    if !previous.is_empty() {
        let shown = previous.iter().map(|passage| format!("原文：{}\n译文：{}", passage.source, passage.translation));
        parts.push(format!("上一节的最后几段（只作衔接参考，不要重译）：\n{}", shown.collect::<Vec<_>>().join("\n\n")));
    }
    parts.push(format!("下面是这一节的原稿：\n\n{manuscript}"));
    parts.join("\n\n")
}

/// 一节的那段对话：先交整节，有问题的段接着在同一段对话里重交一次。
struct Talk<'a> {
    label: String,
    system: String,
    messages: Vec<Value>,
    paragraphs: &'a [Paragraph<'a>],
    /// 段号 → 交回的译文和它的问题；没交的没有。
    done: BTreeMap<usize, (String, Vec<Issue>)>,
    tails: Vec<Tail>,
}

impl Talk<'_> {
    /// 发一次请求、收下交回的段；返回还不合格的段号。
    fn ask(&mut self, agent: &mut Agent, attempt: usize) -> Result<Vec<usize>> {
        let mut body = agent.body(Role::Translator, MAX_TOKENS, &self.system);
        body.insert("messages", self.messages.clone());
        agent.add_effort(&mut body);
        let label = if attempt == 1 { self.label.clone() } else { format!("{} retry", self.label) };
        let blocks = self.paragraphs.iter().map(|paragraph| &*paragraph.unit.id).collect();
        let response = agent.call(body, label, Role::Translator, Attempt { number: attempt, blocks })?;
        let content = Some(&response["content"]).filter(|content| py::truthy(content)).cloned().unwrap_or(array![]);
        self.messages.push(object! { "role" => "assistant", "content" => content });
        Ok(self.take(&answer_text(&response)?, is_cut(&response)))
    }

    fn take(&mut self, answer: &str, hit_limit: bool) -> Vec<usize> {
        let (body, tail) = split_tail(answer);
        self.tails.push(tail);
        let mut found = parse_section(body);
        let cut = cut_paragraph(&found, self.paragraphs, hit_limit);
        let mut failed = Vec::new();
        for paragraph in self.paragraphs {
            let number = paragraph.number;
            if self.done.get(&number).is_some_and(|(_, issues)| Status::of(issues) != Status::Error) {
                continue;
            }
            let Some((text, notes)) = found.remove(&number) else {
                self.done.remove(&number);
                failed.push(number);
                continue;
            };
            let (text, mut issues) = restore(paragraph, &text);
            issues.extend(check_block(&paragraph.unit.text, Some(&text)));
            if cut == Some(number) {
                issues.push(Issue::error("truncated", "回答在这一段中间断了（写到上限或没写完），要重交"));
            }
            if !notes.is_empty() {
                let message = format!("去掉了模型写进译稿的说明：{}", listed(&notes[..notes.len().min(2)]));
                issues.push(Issue::warn("model_note_dropped", message));
            }
            if Status::of(&issues) == Status::Error {
                failed.push(number);
            }
            self.done.insert(number, (text, issues));
        }
        failed
    }

    /// 告诉模型哪几段有什么问题。没交回的段只列段号，后面是空的。
    fn complain(&mut self, failed: &[usize]) {
        let line = |number: &usize| {
            let issues = self.done.get(number).map_or(&[][..], |(_, issues)| issues);
            let problems: Vec<&str> = issues.iter().filter(|issue| issue.is_error()).map(|issue| &*issue.message).collect();
            format!("¶{number}：{}", problems.join("；"))
        };
        let lines: Vec<String> = failed.iter().map(line).collect();
        let text = format!("下面几段有问题，请只重交这几段（同样用 ¶编号 开头），别的段不用再交：\n{}", lines.join("\n"));
        self.messages.push(object! { "role" => "user", "content" => text });
    }
}
