//! 模型交回来的词算不算术语、译法能不能用，全按规则定。
use super::segments::is_cjk;
use retainpdf_json::Value;
use retainpdf_py::unicode::{casefold, is_alpha};
use retainpdf_py::{is_space, prefix, squeeze, str_or_empty, strip, words, Result};
use retainpdf_regex::{escape, regex, Flags, Regex};
use std::collections::HashSet;

const MAX_WORDS: usize = 6;

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Term {
    pub source: String,
    pub target: String,
    /// `proper_noun` 或 `domain_term`。
    pub kind: String,
}

/// 泛学术词：整个候选就是它时不算术语，短语里有它没关系。
const GENERIC_WORDS: &str = "analysis answer appendix approach approaches article aspect assumption case cases chapter conclusion \
    conclusions condition conditions data definition discussion effect effects equation equations example examples experiment \
    experiments expression fact factor figure figures form formula function functions introduction literature method methods \
    model models number numbers order paper parameter parameters part point problem problems process property properties \
    quantity question reference references relation research result results section sections set solution solutions study \
    studies summary system systems table tables term terms theory type types value values variable variables way work";

const GREEK_LETTERS: &str = "alpha beta gamma delta epsilon zeta eta theta iota kappa lambda mu nu xi omicron pi rho sigma tau \
    upsilon phi chi psi omega";

/// 模型给的几条里能用的。同一个词只留头一条。
pub fn accept(raw: &[Value], text: &str) -> Result<Vec<Term>> {
    let mut seen = HashSet::new();
    let mut accepted = Vec::new();
    for raw in raw {
        let field = |key: &str| str_or_empty(&raw[key]);
        let (source, target) = (clean(&field("source")), clean(&field("target")));
        if is_term(&source)? && is_in(&source, text)? && is_usable_target(&source, &target) && seen.insert(casefold(&source)) {
            let kind = if strip(&field("kind")).to_lowercase() == "proper_noun" { "proper_noun" } else { "domain_term" };
            accepted.push(Term { source, target, kind: kind.into() });
        }
    }
    Ok(accepted)
}

/// 掐掉两头的标点、括号，最多 80 个字。
fn clean(text: &str) -> String {
    let text = squeeze(text);
    prefix(text.trim_matches(|char| " ,.;:()[]{}，。；：（）【】".contains(char)), 80).to_owned()
}

/// 数学符号、变量、交叉引用的编号、泛学术词都不是术语。`source` 已经 [`clean`] 过。
fn is_term(source: &str) -> Result<bool> {
    let has_math = |text: &str| text.contains(|char| "$\\^_{}=<>|~∑∫√±×÷∂∇≈≠≤≥".contains(char));
    let is_call = |text: &str| regex!(r"^[A-Za-z]{1,3}\s*\(.*\)$").match_(text).map(|found| found.is_some());
    let raw = squeeze(source);
    // `clean` 会再剥一层括号，和原样各看一遍。
    let cleaned = clean(source);
    if has_math(&raw) || is_call(&raw)? || has_math(&cleaned) || is_call(&cleaned)? {
        return Ok(false);
    }
    let count = |char: char| cleaned.matches(char).count();
    let is_stop_word = matches!(cleaned.to_lowercase().as_str(), "or" | "and" | "the" | "from" | "with" | "for" | "this" | "that");
    let is_reference = regex!(
        r"^(?:fig(?:ure)?s?|eqs?|equations?|tables?|sections?|sec|chapters?|ch|refs?|appendix)\.?\s*[\d(\[]",
        Flags::IGNORECASE
    );
    let letters = cleaned.chars().filter(|char| is_alpha(*char)).count();
    if cleaned.chars().count() < 2
        || is_stop_word
        || letters * 2 < cleaned.chars().filter(|char| !is_space(*char)).count().max(1)
        || count('(') != count(')')
        || cleaned.to_lowercase().contains("[math]")
        || regex!(r"^[a-z][A-Za-z0-9]?$").match_(&cleaned)?.is_some()
        || is_reference.match_(&cleaned)?.is_some()
    {
        return Ok(false);
    }
    let bare = regex!(r"^(?:the|a|an)\s+", Flags::IGNORECASE).sub("", &cleaned)?;
    let folded = casefold(strip(&bare));
    let is_generic = GENERIC_WORDS.split_whitespace().chain(GREEK_LETTERS.split_whitespace()).any(|word| word == folded);
    Ok(!is_generic && words(&bare).count() <= MAX_WORDS)
}

/// 原文里真有这个词。
fn is_in(source: &str, text: &str) -> Result<bool> {
    let (source, text) = (clean(source), squeeze(text));
    if source.is_empty() || text.is_empty() {
        return Ok(false);
    }
    if !source.contains(|char: char| char.is_ascii_alphanumeric()) {
        return Ok(text.to_lowercase().contains(&source.to_lowercase()));
    }
    let source = escape(&source).replace("\\ ", r"\s+");
    let pattern = Regex::new(&format!(r"(?<![A-Za-z0-9]){source}(?![A-Za-z0-9])"), Flags::IGNORECASE)?;
    Ok(pattern.search(&text)?.is_some())
}

pub fn is_usable_target(source: &str, target: &str) -> bool {
    let target = clean(target);
    if target.is_empty() || target.chars().count() > 40 || target.contains(|char| "，。；！？!?;".contains(char)) {
        return false;
    }
    // 软件名、数据集名、没有通行译名的人名可以照录原文。
    casefold(&target) == casefold(&clean(source)) || target.contains(is_cjk)
}

#[cfg(test)]
mod tests {
    use super::*;
    use retainpdf_json::{array, object};

    #[test]
    fn only_real_terms_survive() {
        for source in ["harmonic oscillator", "DFT", "the Born rule", "Schrödinger equation", "p-value"] {
            assert!(is_term(source).unwrap(), "{source}");
        }
        for source in ["x", "f(x", "f (x)", "the model", "Alpha", "Fig. 3", "Eq (2)", "E=mc", "1234a", "b c d e f g h", "a [math] b", ""] {
            assert!(!is_term(source).unwrap(), "{source}");
        }
    }

    #[test]
    fn a_term_must_be_in_the_text_with_a_noun_like_target() {
        let term = |source: &str, target: &str| object! { "source" => source, "target" => target, "kind" => "PROPER_NOUN " };
        let raw = array![
            term("Harmonic  oscillator.", "（谐振子）"), term("harmonic oscillator", "简谐振子"), term("virial theorem", "位力定理"),
            term("GROMACS", "gromacs"), term("spin", "spin state"), term("orbital", "轨道，电子的"),
        ];
        let accepted = accept(raw.as_array().unwrap(), "A harmonic oscillator in GROMACS with spin and orbital").unwrap();
        let pairs: Vec<_> = accepted.iter().map(|term| (&*term.source, &*term.target, &*term.kind)).collect();
        assert_eq!(pairs, [("Harmonic oscillator", "谐振子", "proper_noun"), ("GROMACS", "gromacs", "proper_noun")]);
    }
}
