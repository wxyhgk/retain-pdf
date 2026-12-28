//! 漏译：译文明显短了一截。阈值放得很保守，照原样写进报告。
//! 只数叙述的文字：两个字母以上的英文单词按字母数，汉字按字数；公式、数字、单个字母不算。科技文英译中一般是三到六成。
use super::text::{cjk_count, excerpt, prose};
use super::{Severity, Unit, Violation};
use retainpdf_json::{object, Value};
use retainpdf_py::{round, squeeze, strip, unicode::casefold, Result};
use retainpdf_regex::regex;

pub(super) const CHECK: &str = "omission";

const LEAST_SOURCE: usize = 80;
const LOW_RATIO: f64 = 0.18;
const LEAST_SOURCE_CRITICAL: usize = 200;
const CRITICAL_RATIO: f64 = 0.08;
const LEAST_SENTENCES: usize = 3;
/// 单看句数会误伤把长句合起来的正常译法，所以还要偏短。
const SENTENCE_RATIO: f64 = 0.28;

pub(super) fn thresholds() -> Value {
    object! {
        "min_source_chars" => LEAST_SOURCE as i64,
        "length_ratio_major" => LOW_RATIO,
        "critical_min_source_chars" => LEAST_SOURCE_CRITICAL as i64,
        "length_ratio_critical" => CRITICAL_RATIO,
        "min_source_sentences" => LEAST_SENTENCES as i64,
        "sentence_ratio_guard" => SENTENCE_RATIO,
        "length_unit" => "叙述文字长度：英文单词字母数（≥2 字母，不含 LaTeX 命令与公式）+ 汉字数",
    }
}

pub(super) fn check(units: &[Unit], out: &mut Vec<Violation>) -> Result<()> {
    for unit in units {
        let source = length(&unit.source)?;
        if source < LEAST_SOURCE {
            continue;
        }
        let translated = length(&unit.translated)?;
        let ratio = translated as f64 / source as f64;
        let (source_sentences, sentences) = (source_sentences(&unit.source)?, translated_sentences(&unit.translated)?);
        let (kind, severity, message) = if source >= LEAST_SOURCE_CRITICAL && ratio < CRITICAL_RATIO {
            let message = "译文长度不到原文的 8%，基本等于整段漏译".into();
            ("translation_nearly_empty", Severity::Critical, message)
        } else if ratio < LOW_RATIO {
            ("length_ratio_low", Severity::Major, format!("译文明显偏短（长度比 {ratio:.2}），疑似漏译"))
        } else if source_sentences >= LEAST_SENTENCES
            && sentences * 2 <= source_sentences
            && source_sentences - sentences >= 2
            && ratio < SENTENCE_RATIO
        {
            let message = format!("原文 {source_sentences} 句、译文只有 {sentences} 句且偏短，疑似漏句");
            ("sentence_count_low", Severity::Major, message)
        } else {
            continue;
        };
        let evidence = object! {
            "length_ratio" => round(ratio, 4),
            "source_chars" => source as i64,
            "translation_chars" => translated as i64,
            "source_sentences" => source_sentences as i64,
            "translation_sentences" => sentences as i64,
            "source_excerpt" => excerpt(&unit.source, ""),
            "translation_excerpt" => excerpt(&unit.translated, ""),
        };
        out.push(Violation::of_unit(unit, CHECK, kind, severity, message, evidence));
    }
    Ok(())
}

fn without_commands(text: &str) -> Result<String> {
    Ok(regex!(r"\\[A-Za-z]+").sub(" ", &prose(text)?)?)
}

fn letters_of_words(text: &str) -> impl Iterator<Item = usize> + '_ {
    text.split(|char: char| !char.is_ascii_alphabetic()).map(str::len)
}

fn length(text: &str) -> Result<usize> {
    let prose = without_commands(text)?;
    Ok(cjk_count(&prose) + letters_of_words(&prose).filter(|letters| *letters >= 2).sum::<usize>())
}

fn source_sentences(text: &str) -> Result<usize> {
    const ABBREVIATIONS: &[&str] = &[
        "e.g.", "i.e.", "et al.", "etc.", "fig.", "figs.", "eq.", "eqs.", "eqn.", "sec.", "ch.", "no.", "vs.", "cf.", "dr.",
        "mr.", "mrs.", "ms.", "prof.", "approx.", "ref.", "refs.", "vol.", "pp.", "p.", "tab.",
    ];
    let mut text = casefold(&squeeze(&without_commands(text)?));
    for abbreviation in ABBREVIATIONS {
        text = text.replace(abbreviation, &abbreviation.replace('.', "_"));
    }
    // 上面全变成小写了，后面的 `[A-Z0-9]` 只剩数字配得上，句数会数少；和 Python 版一样，阈值是照这个定的。
    let sentences = regex!(r#"[.!?](?=\s+["'(\[]?[A-Z0-9]|\s*$)"#).split(&text, 0)?;
    let words = |sentence: &str| {
        let words = sentence.split(|char: char| !char.is_ascii_lowercase());
        words.filter(|word| word.len() >= 2).count()
    };
    Ok(sentences.into_iter().flatten().filter(|sentence| words(sentence) >= 3).count())
}

fn translated_sentences(text: &str) -> Result<usize> {
    let text = prose(text)?;
    let sentences = regex!(r"[。！？!?]|\.(?=\s|$)").split(strip(&text), 0)?;
    let is_sentence = |sentence: &&str| {
        cjk_count(sentence) >= 4 || letters_of_words(sentence).filter(|letters| *letters > 0).count() >= 3
    };
    Ok(sentences.into_iter().flatten().filter(is_sentence).count())
}
