//! 挑词：一段原文加它的中文译文，哪几个中文词可以换成原文里的那个英文词。
//!
//! 规则（宁可少换，不换错）：
//!
//! 1. 原文和译文各自切句，句数一样就一句对一句；不一样就整段当一句。
//! 2. 原文这句里要学的词，它的词典义项在译文这句里**正好出现一处**，才是候选（两处、两个义项都在，分不清是哪个）。
//! 3. 位置必须是一个完整的词：正反两遍切词都切得出来，前后也不能粘着「非」「度」这类字。
//! 4. 同一句里别的英文词也有这个义项，分不清是谁翻的，不换。
//! 5. 公式、代码、引用编号、带英文的括号里不换，也不挨着已有的英文换。
//! 6. 一句最多换一个。优先换全书出现次数多的，一个词多见几次才记得住。
use crate::dictionary::Dictionary;
use retainpdf_py::{is_space, strip, Result};
use retainpdf_regex::{regex, Flags};
use std::cmp::Reverse;
use std::collections::{HashMap, HashSet};

macro_rules! math {
    () => {
        r"\$\$.*?\$\$|\$[^$]*\$|\\\(.*?\\\)|\\\[.*?\\\]"
    };
}

const EN_WORD: &str = r"(?<![\w$\\'’-])[a-z]{3,}(?![\w'’-])";
const MASK: char = '\0';

/// 前面、后面粘着这些字，多半是切断了一个更长的词（非|线性函数、平均能|量、复杂|度、基金|会）。
const JOINED_BEFORE: &str = "非不无未反超亚准半多单双微子副总各可再预充";
const JOINED_AFTER: &str = "量度性化率器者会仪机学式力值体图表法论型子素剂液员家区口端";
/// 后面跟着这些，是单位、项目的名字（国家自然科学|基金委员会），不动。
const NAME_AFTER: [&str; 10] = ["基金", "大学", "学院", "研究院", "研究所", "实验室", "出版", "委员", "协会", "公司"];

#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord)]
pub enum Kind {
    Term,
    General,
}

impl Kind {
    pub fn name(self) -> &'static str {
        match self {
            Self::Term => "term",
            Self::General => "general",
        }
    }
}

/// 译文 `[start, end)`（按字节）的 `zh` 换成 `word`。
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Swap {
    pub start: usize,
    pub end: usize,
    pub zh: String,
    pub word: String,
    pub lemma: String,
    pub kind: Kind,
}

impl Swap {
    fn moved(self, by: usize) -> Self {
        Self { start: self.start + by, end: self.end + by, ..self }
    }
}

#[derive(Clone, Debug)]
pub struct Options {
    pub level: String,
    pub general: bool,
    pub terms: bool,
}

/// `(原文句, 译文起, 译文止)`
pub fn sentence_pairs<'a>(source: &'a str, translated: &str) -> Result<Vec<(&'a str, usize, usize)>> {
    let is_filled = |part: &&str| !strip(part).is_empty();
    let english = regex!(r"(?<=[.;?!])\s+(?=[A-Z$\\(\[])").split(source, 0)?;
    let english: Vec<_> = english.into_iter().flatten().filter(is_filled).collect();
    let mut chinese = Vec::new();
    let mut at = 0;
    for part in translated.split_inclusive(['。', '；', '？', '！']) {
        if is_filled(&part) {
            chinese.push((at, at + part.len()));
        }
        at += part.len();
    }
    if english.len() == chinese.len() {
        return Ok(english.into_iter().zip(chinese).map(|(text, (start, end))| (text, start, end)).collect());
    }
    Ok(vec![(source, 0, translated.len())])
}

/// 原文里要学的一个词。
struct Target {
    kind: Kind,
    /// 写进译文的词。
    word: String,
    lemma: String,
    senses: Vec<&'static str>,
}

/// 这句原文里要学的词。`clean` 是去掉了公式、代码、网址的原文，`words` 是里面的小写单词。
fn targets(clean: &str, words: &[&str], dictionary: &Dictionary, options: &Options) -> Vec<Target> {
    let mut found: Vec<Target> = Vec::new();
    let mut add = |kind, word: &str, lemma: &str, form: &str| {
        if !found.iter().any(|target| target.lemma == lemma) {
            found.push(Target { kind, word: word.to_owned(), lemma: lemma.to_owned(), senses: dictionary.senses(form) });
        }
    };
    if options.terms {
        for chunk in clean.split(|char: char| !(char.is_ascii_alphabetic() || char == '-' || is_space(char))) {
            let tokens = chunk.split(|char: char| !char.is_ascii_alphabetic()).filter(|token| !token.is_empty());
            let tokens: Vec<_> = tokens.map(str::to_ascii_lowercase).collect();
            for size in [3, 2] {
                for phrase in tokens.windows(size) {
                    if let Some(term) = dictionary.term(&phrase.join(" ")) {
                        add(Kind::Term, term, term, term);
                    }
                }
            }
        }
    }
    let mut counts: HashMap<&str, usize> = HashMap::new();
    words.iter().for_each(|word| *counts.entry(dictionary.lemma(word)).or_default() += 1);
    for word in words {
        let lemma = dictionary.lemma(word);
        // 同一个写法出现两次，它的原形也至少两次，这里不会重复
        if counts[lemma] != 1 {
            continue;
        }
        if options.general && dictionary.is_general(word, &options.level) {
            add(Kind::General, word, lemma, word);
        } else if let Some(term) = dictionary.term(word).filter(|_| options.terms) {
            add(Kind::Term, term, term, word);
        }
    }
    found
}

/// 一句里所有可以换的地方，位置相对这句译文。
fn candidates(sentence: &str, translated: &str, dictionary: &Dictionary, options: &Options) -> Result<Vec<Swap>> {
    let noise = regex!(concat!(math!(), r"|`[^`]*`|<[^<>]*>|\S+@\S+|https?://\S+"), Flags::DOTALL);
    let clean = noise.sub(" ; ", sentence)?;
    let mut words = Vec::new();
    for found in regex!(EN_WORD).finditer(&clean) {
        words.push(found?.as_str());
    }
    let targets = targets(&clean, &words, dictionary, options);
    if targets.is_empty() {
        return Ok(Vec::new());
    }
    // 译文里不许动的：公式、代码、占位符、标签、网址、引用编号、带英文的括号
    let protected = regex!(
        concat!(math!(), r"|`[^`]*`|<[^<>]*>|\[\[.*?\]\]|https?://\S+|\[[\d,;\s–—-]+\]|[（(][^（）()]*[A-Za-z][^（）()]*[)）]"),
        Flags::DOTALL
    );
    let mut masked = String::with_capacity(translated.len());
    for found in protected.finditer(translated) {
        let span = found?.span();
        masked.push_str(&translated[masked.len()..span.start]);
        masked.extend(std::iter::repeat_n(MASK, span.len()));
    }
    masked.push_str(&translated[masked.len()..]);

    let cuts: Vec<_> = masked.char_indices().map(|(at, _)| at).chain([masked.len()]).collect();
    let boundaries = dictionary.boundaries(&masked, &cuts);
    let mut owners: HashMap<&str, HashSet<&str>> = HashMap::new();
    for word in &words {
        for sense in dictionary.senses(word) {
            owners.entry(sense).or_default().insert(dictionary.lemma(word));
        }
    }
    let mut found = Vec::new();
    for target in targets {
        let is_phrase = target.lemma.contains(' ');
        let Some((start, end)) = only_spot(&masked, &target.senses) else { continue };
        let zh = &masked[start..end];
        let is_shared = owners.get(zh).is_some_and(|owners| owners.iter().any(|owner| *owner != target.lemma));
        if !is_phrase && is_shared {
            continue;
        }
        let is_whole = stands_alone(&masked[..start], &masked[end..])
            && if is_phrase { !crosses_a_word(&masked, &cuts, start, end, dictionary) } else { boundaries.contains(&(start, end)) };
        if !is_whole {
            continue;
        }
        // 「提取的误差」是 extracted，不是 extract；别的时候写原形，同一个词全书长一个样
        let keeps_form = target.kind == Kind::General
            && masked[end..].starts_with('的')
            && (target.word.ends_with("ed") || target.word.ends_with("ing"));
        let word = if keeps_form { target.word } else { target.lemma.clone() };
        found.push(Swap { start, end, zh: zh.to_owned(), word, lemma: target.lemma, kind: target.kind });
    }
    Ok(found)
}

/// 这些义项在译文里唯一的一处；没有、不止一处都是 `None`。套在更长义项里的短义项不另算。
fn only_spot(text: &str, senses: &[&str]) -> Option<(usize, usize)> {
    let mut senses = senses.to_vec();
    senses.sort_by_key(|sense| Reverse(sense.len()));
    let mut spot: Option<(usize, usize)> = None;
    for sense in senses {
        let mut from = 0;
        while let Some(at) = text[from..].find(sense) {
            let (start, end) = (from + at, from + at + sense.len());
            match spot {
                Some((left, right)) if left <= start && end <= right => {}
                Some(_) => return None,
                None => spot = Some((start, end)),
            }
            from = start + text[start..].chars().next().map_or(1, char::len_utf8);
        }
    }
    spot
}

/// 前后没有英文、数字、不许动的东西，也没粘着像同一个词的字。
fn stands_alone(before: &str, after: &str) -> bool {
    let is_latin = |char: Option<char>| char.is_some_and(|char| char.is_ascii_alphanumeric() || char == MASK);
    let is_one_of = |char: Option<char>, choices: &str| char.is_some_and(|char| choices.contains(char));
    !is_latin(before.trim_end_matches(is_space).chars().next_back())
        && !is_latin(after.trim_start_matches(is_space).chars().next())
        && !is_one_of(before.chars().next_back(), JOINED_BEFORE)
        && !is_one_of(after.chars().next(), JOINED_AFTER)
        && !NAME_AFTER.iter().any(|name| after.starts_with(name))
}

/// 词组的中文多半切词切不出一整个；只要没有别的词跨过它的两头。
fn crosses_a_word(text: &str, cuts: &[usize], start: usize, end: usize, dictionary: &Dictionary) -> bool {
    let index = |at: usize| cuts.partition_point(|cut| *cut < at);
    let (start, end, last) = (index(start), index(end), cuts.len() - 1);
    let mut lefts = (start.saturating_sub(3)..start).map(|left| (left, start)).chain((start.max(end.saturating_sub(3))..end).map(|left| (left, end)));
    lefts.any(|(left, edge)| {
        // 三个字以上才算
        ((edge + 1).max(left + 3)..=last.min(left + 6)).any(|right| dictionary.is_word(&text[cuts[left]..cuts[right]]))
    })
}

/// 全书的段落 `(原文, 译文)` → 每段要换的地方（位置相对整段译文，从前到后）。
pub fn choose(units: &[(&str, &str)], dictionary: &Dictionary, options: &Options) -> Result<Vec<Vec<Swap>>> {
    let mut books: Vec<Vec<Vec<Swap>>> = Vec::with_capacity(units.len());
    let mut frequency: HashMap<String, usize> = HashMap::new();
    for (source, translated) in units {
        let mut sentences = Vec::new();
        for (sentence, start, end) in sentence_pairs(source, translated)? {
            let swaps = candidates(sentence, &translated[start..end], dictionary, options)?;
            swaps.iter().for_each(|swap| *frequency.entry(swap.lemma.clone()).or_default() += 1);
            sentences.push(swaps.into_iter().map(|swap| swap.moved(start)).collect());
        }
        books.push(sentences);
    }
    // 一样好的取先找到的
    let best = |swaps: Vec<Swap>| swaps.into_iter().rev().max_by_key(|swap| (frequency[&swap.lemma], swap.kind, Reverse(swap.start)));
    let mut chosen: Vec<Vec<Swap>> = books.into_iter().map(|sentences| sentences.into_iter().filter_map(best).collect()).collect();
    chosen.iter_mut().for_each(|swaps| swaps.sort_by_key(|swap| swap.start));
    Ok(chosen)
}

/// 换好的一个词在新译文里的位置，按字节。
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Placed<'a> {
    pub start: usize,
    pub end: usize,
    pub swap: &'a Swap,
}

/// 换好的译文，和每个英文词在新译文里的位置。
///
/// 英文和旁边的汉字之间留一个空格，和译文里原有英文的写法一样；挨着标点不加。
pub fn apply<'a>(translated: &str, swaps: &'a [Swap]) -> (String, Vec<Placed<'a>>) {
    let is_cjk = |char: Option<char>| char.is_some_and(|char| matches!(char, '\u{4e00}'..='\u{9fff}'));
    let mut out = String::with_capacity(translated.len());
    let mut placed = Vec::with_capacity(swaps.len());
    let mut at = 0;
    for swap in swaps {
        let before = translated[at..swap.start].trim_end_matches(' ');
        out.push_str(before);
        if is_cjk(before.chars().next_back()) {
            out.push(' ');
        }
        placed.push(Placed { start: out.len(), end: out.len() + swap.word.len(), swap });
        out.push_str(&swap.word);
        let rest = translated[swap.end..].trim_start_matches(' ');
        at = translated.len() - rest.len();
        if is_cjk(rest.chars().next()) {
            out.push(' ');
        }
    }
    out.push_str(&translated[at..]);
    (out, placed)
}
