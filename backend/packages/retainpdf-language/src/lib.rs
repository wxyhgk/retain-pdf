//! 一段原文里有没有要翻的话，译文里还剩没剩没翻的话。
//!
//! 翻译前决定送不送模型、翻译后决定收不收、质检、补翻，都只问这里，别处不再自己数英文词。做法是先把一段拆开：
//! 公式、代码、网址、数值单位、缩写、代号是「照抄的」，剩下的词才是「话」（[`split`]）；再看这些词成不成句（[`judge`]）。
//!
//! 三种结论：
//! - [`Need::Nothing`]：没有话，不送模型，直接保留原文；
//! - [`Need::Unsure`]：有词，但不成句（人名、书名、命令参数、目录、关键词）。送模型，模型原样交回就收下，不算失败；
//! - [`Need::Prose`]：有整句的话，一定要翻，原样交回算没翻。
mod verbatim;

use retainpdf_py::{is_space, squeeze, unicode::is_upper};
use retainpdf_regex::{regex, Flags, Lenient, Regex};
pub use verbatim::{looks_like_reference, Kind};

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Need {
    Nothing(Kind),
    Unsure,
    Prose,
}

/// 英文虚词。有它们才成句；术语、软件名、作者名单里没有。
const FUNCTION_WORDS: &str = " the a an of and or to in on at by for with from as is are was were be been being this that these \
    those it its we our you your they their he she his her which who whose when where while if then than not but can could may \
    might must should will would has have had do does did into onto over under about between through such each there any all no \
    because however therefore after before during within without using ";

fn is_function(word: &str) -> bool {
    FUNCTION_WORDS.contains(&format!(" {} ", word.to_lowercase()))
}

fn is_cjk(char: char) -> bool {
    matches!(char, '\u{3040}'..='\u{30ff}' | '\u{3400}'..='\u{4dbf}' | '\u{4e00}'..='\u{9fff}')
}

fn has_cjk(text: &str) -> bool {
    text.chars().any(is_cjk)
}

/// 网址、邮箱、DOI、不带 http 的域名。
fn url() -> &'static Regex {
    regex!(
        r"(?:https?://|ftp://|www\.)\S+|\S+@\S+\.\w+|\b10\.\d{4,9}/\S+|\b[\w-]+(?:\.[\w-]+)*\.(?:com|org|edu|net|gov|io|info|ac|uk|cn|de|fr|jp)\b(?:/\S*)?"
    )
}

/// 去掉整段照抄的：代码块、行内代码、公式、标记、网址。里面有整句话的 `$…$` 不当公式：
/// Tcl 的 `$var`、美元金额也会凑成一对。
fn without_spans(text: &str) -> String {
    let text = regex!(r"```.*?(?:```|\Z)", Flags::DOTALL).swap(" ", text);
    let text = regex!(r"`[^`\n]+`|\{\{[^}]*\}\}").swap(" ", &text);
    let text = regex!(r"(?<!\\)\$\$[^$]+\$\$|(?<!\\)\$[^$]+(?<!\\)\$").swap_with(&text, |found| {
        let inner = found.as_str();
        let plain = regex!(r"\\[A-Za-z]+\s*\{[^}]*\}").swap(" ", inner);
        let is_sentence = plain.split(is_space).filter(|word| is_function(word) && word.len() > 1).count() >= 2;
        if is_sentence { inner.replace('$', " ") } else { " ".into() }
    });
    let text = regex!(r"\\[A-Za-z]+(?:\s*\{[^{}]*\})?").swap(" ", &text);
    url().swap(" ", &text)
}

/// 一段拆开以后。
struct Split {
    /// 话里的词，按顺序；断开的地方（代码、数字、公式）是空串。
    words: Vec<String>,
    /// 照抄的记号（代码、数字、单位、缩写）有几个。
    verbatim: usize,
}

/// 三个字母以上、小写或首字母大写的算词；全大写的四个以上，三个字母的多是缩写。哪种文字都算，中文不走这里。
fn is_word(part: &str) -> bool {
    let letters = part.chars().count();
    (letters >= 3 && part.chars().skip(1).all(char::is_lowercase)) || (letters >= 4 && part.chars().all(char::is_uppercase))
}

/// 英文以外的词（俄文、德文带变音的……）：没有虚词表，按小写词的个数算成不成句。
fn is_foreign(word: &str) -> bool {
    !word.is_ascii()
}

fn split(text: &str) -> Split {
    let mut out = Split { words: Vec::new(), verbatim: 0 };
    for token in without_spans(text).split(is_space).filter(|token| !token.is_empty()) {
        if verbatim::is_code(token) {
            out.verbatim += 1;
            out.words.push(String::new());
            continue;
        }
        let mut found = false;
        for part in token.split(|char: char| !char.is_alphabetic()).filter(|part| !part.is_empty()) {
            // 「a」「I」这类单个字母多半是符号，只有多于一个字母的虚词才当词
            if is_word(part) || (part.len() > 1 && is_function(part)) {
                out.words.push(part.to_owned());
                found = true;
            }
        }
        if !found {
            out.verbatim += usize::from(token.chars().any(char::is_alphanumeric));
            out.words.push(String::new());
        }
    }
    out
}

/// 成不成句：有虚词把小写的实词连起来，或者小写的实词多到不会是名单。
fn is_sentence(words: &[&str], verbatim: usize) -> bool {
    let shouts = words.iter().all(|word| is_upper(word));
    let function = words.iter().filter(|word| is_function(word)).count();
    let plain = words.iter().filter(|word| !is_function(word) && (shouts || word.starts_with(|char: char| char.is_lowercase()))).count();
    let foreign = words.iter().filter(|word| is_foreign(word)).count();
    (function >= 2 && plain >= 2 && words.len() >= 5 && function * 12 >= words.len())
        || (foreign * 2 >= words.len() && plain >= 4)
        || (plain >= 12 && plain * 2 >= words.len() && verbatim * 4 <= words.len())
}

/// 这段原文要不要翻。占位符先换成空格再传进来。
pub fn judge(source: &str) -> Need {
    let source = squeeze(source);
    // 原文夹着中文的一律交给模型
    let is_plain = !has_cjk(&source);
    if is_plain {
        if let Some(kind) = verbatim::whole(&source) {
            return Need::Nothing(kind);
        }
    }
    let Split { words, verbatim } = split(&source);
    let words: Vec<&str> = words.iter().map(String::as_str).filter(|word| !word.is_empty()).collect();
    // 连着两个全大写的（标题「SET UP」）可能是短词，不敢说是缩写
    let is_shouted = || regex!(r"\b[A-Z]{2,}\s+[A-Z]{2,}\b").hits(&without_spans(&source));
    if is_plain && words.is_empty() && !is_shouted() {
        return Need::Nothing(Kind::NoWords);
    }
    if is_plain && is_sentence(&words, verbatim) && !looks_like_reference(&source) { Need::Prose } else { Need::Unsure }
}

/// 译文里剩下的话。
#[derive(Clone, Debug, PartialEq, Eq)]
pub enum Leftover {
    /// 都翻了，或者本来就不用翻。
    None,
    /// 一个汉字都没有。
    Whole,
    /// 有中文，也有从原文照抄的整句，按出现的先后。
    Sentences(Vec<String>),
}

/// 译文里照抄的整句至少这么多个词才算没翻（原文更短时按原文的长度）：短的多半是书名、术语。
const LEAST_LEFTOVER_WORDS: usize = 12;

/// 要翻的话翻出来了没有。只看原文里的话还在不在，不看译文里英文多不多。
pub fn leftover(source: &str, translated: &str) -> Leftover {
    if translated.trim().is_empty() || judge(source) != Need::Prose {
        return Leftover::None;
    }
    if !has_cjk(translated) {
        return Leftover::Whole;
    }
    // 引号、括号里的是引用、原名，两边都不看；中文隔开的各看各的
    let source = words_of(&quoted().swap(" ", source));
    let translated = quoted().swap(" ", &translated.replace(is_cjk, "\n"));
    let copied: Vec<String> = translated.split('\n').flat_map(|part| copied_runs(&source, &words_of(part))).collect();
    if copied.is_empty() { Leftover::None } else { Leftover::Sentences(copied) }
}

/// 英文整句至少几个词、其中几个虚词，见 [`sentences`]。
pub const LEAST_SENTENCE_WORDS: usize = 6;
pub const LEAST_FUNCTION_WORDS: usize = 2;

fn words_of(text: &str) -> Vec<String> {
    split(text).words.into_iter().filter(|word| !word.is_empty()).collect()
}

/// `part` 里和原文连着一样、长到算一句的几段。两边用同一种拆法，中间夹着公式、代号也对得上。
fn copied_runs(source: &[String], part: &[String]) -> Vec<String> {
    let same = |a: &String, b: &String| a.to_lowercase() == b.to_lowercase();
    // 原文就一句短的，整句都抄了也算
    let least = LEAST_LEFTOVER_WORDS.min(source.len());
    let mut out = Vec::new();
    let mut from = 0;
    while from + least <= part.len() {
        let run = |at: usize| source[at..].iter().zip(&part[from..]).take_while(|(a, b)| same(a, b)).count();
        let longest = (0..source.len()).map(run).max().unwrap_or(0);
        let words = &part[from..from + longest];
        if longest >= least && words.iter().filter(|word| is_function(word)).count() >= LEAST_FUNCTION_WORDS {
            out.push(words.join(" "));
        }
        from += longest.max(1);
    }
    out
}

fn quoted() -> &'static Regex {
    regex!(r"《[^》]*》|“[^”]*”|「[^」]*」|（[^（）]*）|\([^()]*\)")
}

/// 中文译文里像整句的英文：（文字，几个词）。引号、括号里的不算，那是引用、原名。
pub fn sentences(text: &str) -> Vec<(String, usize)> {
    let text = without_spans(text);
    let text = quoted().swap(" ", &text);
    let code = regex!(r"\b\w+\([^()]*\)|\b[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)+\b|\b\w*_\w*\b|\b[a-z]+[A-Z]\w*\b");
    let text = code.swap(" ", &text);
    let mut out = Vec::new();
    for run in regex!(r"[A-Za-z][A-Za-z'’\-]*(?:[\s,;:]+[A-Za-z][A-Za-z'’\-]*)+").texts(&text) {
        let words = regex!(r"[A-Za-z][A-Za-z'’\-]*").texts(run);
        let function = words.iter().filter(|word| is_function(word)).count();
        let is_name = words.iter().filter(|word| !is_function(word) && !verbatim::is_name_particle(word)).all(|word| is_upper(&word[..1]));
        if words.len() >= LEAST_SENTENCE_WORDS && function >= LEAST_FUNCTION_WORDS && !is_name {
            out.push((run.trim().to_owned(), words.len()));
        }
    }
    out
}

/// 模型说整块不用翻时的写法，后面跟原因。
pub const KEPT_MARK: &str = "【保留原文】";

/// 模型明说整块保留原文，返回它给的原因；没说是 `None`。
pub fn kept_reason(answer: &str) -> Option<&str> {
    let reason = answer.trim().strip_prefix(KEPT_MARK)?.trim();
    // 后面跟着一大段的不是原因，是译文
    (reason.chars().count() <= 60).then_some(reason)
}

/// 两段的词一样多、一样的顺序：模型原样交回。
pub fn is_copy(source: &str, translated: &str) -> bool {
    let words = |text: &str| text.split(|char: char| !char.is_alphanumeric()).filter(|word| !word.is_empty()).map(str::to_lowercase).collect::<Vec<_>>();
    !translated.trim().is_empty() && words(source) == words(translated)
}

#[cfg(test)]
mod tests;
