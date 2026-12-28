//! 只看译文本身的：整句没翻的英文，标点和中英混排。按块查。
use super::text::{cjk, cjk_count, excerpt, mask_math, MASK};
use super::{Item, Severity, Violation};
use retainpdf_json::{object, Value};
use retainpdf_py::{prefix, strip, unicode::{casefold, is_upper}, Result};
use retainpdf_regex::{regex, Flags, Regex};
use retainpdf_translation_core::placeholders::strip_placeholders;
use retainpdf_translation_core::value::around;
use std::sync::LazyLock;

pub(super) const CHECK_RESIDUE: &str = "english_residue";
pub(super) const CHECK_PUNCTUATION: &str = "punctuation";

pub(super) const LEAST_WORDS: usize = 6;
pub(super) const MAJOR_WORDS: usize = 12;
/// 术语、软件名、数据集名里没有虚词，要有两个才算整句。
pub(super) const LEAST_FUNCTION_WORDS: usize = 2;

const FUNCTION_WORDS: &[&str] = &[
    "the", "a", "an", "of", "and", "or", "to", "in", "on", "at", "by", "for", "with", "from", "as", "is", "are", "was", "were",
    "be", "been", "being", "this", "that", "these", "those", "it", "its", "we", "our", "they", "their", "which", "who", "whose",
    "when", "where", "if", "then", "than", "so", "not", "but", "can", "could", "may", "might", "must", "should", "will", "would",
    "has", "have", "had", "do", "does", "did", "into", "onto", "over", "under", "about", "between", "through", "such", "each",
];
/// 人名里的小词。
const NAME_PARTICLES: &[&str] =
    &["van", "der", "den", "de", "von", "la", "le", "da", "di", "du", "del", "y", "et", "al"];

pub(super) fn check(items: &[&Item], out: &mut Vec<Violation>) -> Result<()> {
    for item in items {
        out.extend(residue(item)?);
        punctuation(item, out)?;
    }
    Ok(())
}

/// 像整句的英文：（文字，几个词）。
fn english_sentences(text: &str) -> Result<Vec<(String, usize)>> {
    let text = strip_placeholders(&mask_math(text)?)?.replace(MASK, " ");
    let text = regex!(r"(?:https?://|www\.)\S+|\b10\.\d{4,9}/\S+|\S+@\S+\.\w+", Flags::IGNORECASE).sub(" ", &text)?;
    let text = regex!(r"[（(][^（）()]*[A-Za-z][^（）()]*[）)]").sub(" ", &text)?;
    let code = regex!(
        r"`[^`]*`|\b\w+\([^()]*\)|\b[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)+\b|\b\w*_\w*\b|\b[a-z]+[A-Z]\w*\b"
    );
    let text = code.sub(" ", &text)?;
    let mut sentences = Vec::new();
    for run in regex!(r"[A-Za-z][A-Za-z'’\-]*(?:[\s,;:]+[A-Za-z][A-Za-z'’\-]*)+").finditer(&text) {
        let run = run?.as_str();
        let words = regex!(r"[A-Za-z][A-Za-z'’\-]*").finditer(run).map(|word| Ok(word?.as_str())).collect::<Result<Vec<_>>>()?;
        let (function, content): (Vec<&str>, Vec<&str>) =
            words.iter().partition(|word| FUNCTION_WORDS.contains(&&*casefold(word)));
        // 书名、机构名、作者名单，每个词都是大写开头。
        let is_name = content
            .iter()
            .filter(|word| !NAME_PARTICLES.contains(&&*casefold(word)))
            .all(|word| is_upper(prefix(word, 1)));
        if words.len() >= LEAST_WORDS && function.len() >= LEAST_FUNCTION_WORDS && !is_name {
            sentences.push((strip(run).to_owned(), words.len()));
        }
    }
    Ok(sentences)
}

fn residue(item: &Item) -> Result<Option<Violation>> {
    if item.is_reference || item.is_code {
        return Ok(None);
    }
    let sentences = english_sentences(&item.translated)?;
    let Some((longest, words)) = sentences.iter().rev().max_by_key(|(_, words)| words) else { return Ok(None) };
    let is_untranslated = cjk_count(&item.translated) == 0 && *words >= MAJOR_WORDS;
    let (kind, severity, message) = if is_untranslated {
        ("untranslated_block", Severity::Critical, "整块译文没有中文，疑似整段未翻译".into())
    } else {
        let severity = if *words >= MAJOR_WORDS { Severity::Major } else { Severity::Minor };
        ("english_sentence_residue", severity, format!("译文残留英文整句（最长 {words} 词）"))
    };
    let evidence = object! {
        "residue" => sentences.iter().take(3).map(|(text, _)| prefix(text, 200)).collect::<Value>(),
        "longest_word_count" => *words as i64,
        "source_excerpt" => excerpt(&item.source, prefix(longest, 40)),
        "translation_excerpt" => excerpt(&item.translated, prefix(longest, 40)),
    };
    Ok(Some(Violation::of_item(item, CHECK_RESIDUE, kind, severity, message, evidence)))
}

/// 名字、正则、说明。
pub(super) static PUNCTUATION: LazyLock<[(&str, &Regex, &str); 8]> = LazyLock::new(|| {
    [
        (
            "halfwidth_punctuation",
            regex!(concat!(
                "(?<=[", cjk!(), "])[,;:?!]|[,;:?!](?=\\s*[", cjk!(), "])|(?<=[", cjk!(), "])\\.(?![\\d.]|[A-Za-z])"
            )),
            "中文语境应使用全角标点（，；：？！。）",
        ),
        (
            "halfwidth_parentheses",
            // 化学名里的半角括号是命名的一部分：「2-(4-氟苯基)氧杂环丁烷」。
            regex!(concat!(r"(?<![-\d′'\[\]()A-Za-z])\((?=[^()]*[", cjk!(), r"])[^()]*\)(?![-\d(])")),
            "括号内含中文时应使用全角括号（）",
        ),
        ("fullwidth_alnum", regex!(r"[０-９Ａ-Ｚａ-ｚ]+"), "数字和字母应使用半角"),
        (
            "ellipsis_style",
            // 「0, 1, 2, ...」这种西文数列照西文的写法。
            regex!(
                r"(?<![.…])(?<!\d,\s)(?<!\d,)\.{3,}(?!\.)|(?<!…)(?<!\d,\s)(?<!\d,)…(?!…)|。{2,}|…{3,}"
            ),
            "省略号应写作「……」",
        ),
        (
            "dash_style",
            // 一边是汉字才算破折号；「5–12」是范围，「自旋–自旋耦合」的一字线是连接号。
            regex!(concat!(
                "(?<=[", cjk!(), r"])\s*(?:-{2,}|(?<!—)—(?!—)|—{3,}|―+)\s*(?=[", cjk!(), r"\ue000])",
                r"|(?<=\ue000)\s*(?:-{2,}|(?<!—)—(?!—)|—{3,}|―+)\s*(?=[", cjk!(), "])"
            )),
            "破折号应写作「——」",
        ),
        (
            "name_separator",
            regex!(concat!("[", cjk!(), r"][\u2022\u30fb\u2027\u2219][", cjk!(), "]")),
            "外国人名间隔号应使用「·」",
        ),
        ("straight_quotes", regex!(concat!("\"(?=[^\"]*[", cjk!(), "])[^\"]*\"")), "中文语境应使用中文引号“”"),
        (
            "fullwidth_punctuation_spacing",
            // 标点和公式之间的空格是渲染时有意加的。
            regex!(
                r"(?<=[，。；：！？、）】》」』])[ \t]+(?=[^\s\ue000])|(?<=[^\s\ue000])[ \t]+(?=[，。；：！？、）】》」』])"
            ),
            "全角标点前后不应有空格",
        ),
    ]
});

/// 同一块同一类只报一条，写上几处和例子。
fn punctuation(item: &Item, out: &mut Vec<Violation>) -> Result<()> {
    if item.is_code || cjk_count(&item.translated) == 0 {
        return Ok(());
    }
    let text = strip_placeholders(&mask_math(&item.translated)?)?;
    for (kind, pattern, message) in PUNCTUATION.iter() {
        let places = pattern.finditer(&text).map(|found| Ok(found?.span())).collect::<Result<Vec<_>>>()?;
        if places.is_empty() {
            continue;
        }
        let example = |place: &std::ops::Range<usize>| around(&text, place.start, place.end, 8).replace(MASK, "$…$");
        let evidence = object! {
            "count" => places.len() as i64,
            "examples" => places.iter().take(3).map(example).collect::<Value>(),
            "translation_excerpt" => excerpt(&item.translated, ""),
        };
        let message = format!("{message}（{} 处）", places.len());
        out.push(Violation::of_item(item, CHECK_PUNCTUATION, kind, Severity::Minor, message, evidence));
    }
    Ok(())
}
