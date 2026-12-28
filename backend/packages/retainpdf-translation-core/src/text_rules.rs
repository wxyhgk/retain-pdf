//! 只看文字的判断：网址、邮箱、版权行、代码、参考文献；和按角色写进提示词的一句话。
use crate::value::text as text_of;
use retainpdf_blocks::Block;
use retainpdf_json::Value;
use retainpdf_py::{or_empty, squeeze, strip, unicode::is_alpha, words, Py, Result};
use retainpdf_regex::{regex, Flags};

pub const TITLE_STYLE_HINT: &str = "Title rule: translate titles as concise formal headings. Preserve numbering, \
    formula placeholders, symbols, and proper nouns; apply the document domain \
    guidance and matched terminology when choosing technical wording; do not \
    expand into body prose.";

fn style_hint(structure_role: &str) -> &'static str {
    match structure_role {
        "abstract" => "This block is an abstract sentence or paragraph. Translate it as compact academic summary prose.",
        "heading" => "This block is a section heading. Translate it as a short academic heading, not as a full sentence.",
        "title" => TITLE_STYLE_HINT,
        "figure_caption" => "This block is a figure-style caption or note. Keep caption style concise; preserve numbering, labels, and visual references.",
        "image_caption" => "This block is a figure caption. Keep caption style concise; preserve figure numbering/letters and visual references.",
        "table_caption" => "This block is a table caption. Keep caption style concise; preserve table numbering and parameter symbols.",
        "code_caption" => "This block is a code/listing caption. Keep listing identifiers and code names unchanged where appropriate.",
        "caption" => "This block is a caption. Keep it concise and caption-like rather than paragraph-like.",
        "table_footnote" => "This block is a table footnote. Keep it brief and note-like; preserve symbols, superscripts, and markers.",
        "image_footnote" => "This block is an image footnote. Keep it brief and note-like; preserve symbols, superscripts, and markers.",
        "footnote" => "This block is a footnote. Keep it brief and note-like rather than expanding it into body prose.",
        _ => "",
    }
}

/// 这块该怎么译：角色对应的一句，加上块自己写的 `translation_style_hint`。
pub fn structure_style_hint(item: &Value) -> Result<String> {
    let item = or_empty(item);
    let own = item.trimmed("translation_style_hint")?;
    let by_role = style_hint(&item.label("structure_role")?);
    Ok(match (own.is_empty(), by_role.is_empty()) {
        (false, false) => format!("{by_role}\n{own}"),
        (true, _) => by_role.into(),
        _ => own,
    })
}

/// 三个字母以上的英文词有几个。
pub fn natural_word_count(text: &str) -> Result<usize> {
    let mut count = 0;
    for word in regex!(r"[A-Za-z]+(?:[-'][A-Za-z]+)?").finditer(text) {
        count += usize::from(word?.as_str().len() >= 3);
    }
    Ok(count)
}

fn without_brackets(text: &str) -> &str {
    strip(text).trim_matches(['(', ')', '[', ']', '<', '>', '"', '\'', '“', '”', '‘', '’', ',', ';'])
}

pub fn looks_like_url_fragment(text: &str) -> Result<bool> {
    let url = regex!(
        r"^(?:(?:https?://|ftp://|www\.)\S+|(?:[A-Za-z0-9-]+\.)+[A-Za-z]{2,}(?:/[A-Za-z0-9._~:/?#\[\]@!$&()*+,;=%-]*)?)$",
        Flags::IGNORECASE
    );
    let text = without_brackets(text);
    Ok(!text.is_empty() && !text.contains(retainpdf_py::is_space) && url.fullmatch(text)?.is_some())
}

pub fn looks_like_pure_email_fragment(text: &str) -> Result<bool> {
    Ok(regex!(r"[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}").fullmatch(without_brackets(text))?.is_some())
}

/// 页脚那种短短一行的版权声明；整段的免责声明要翻，不算。
pub fn looks_like_short_copyright_tail(text: &str) -> Result<bool> {
    const SIGNALS: &[&str] =
        &["all rights reserved", "copyright", "trademark", "registered and unregistered", "intellectual property rights", "key symbol", "periodicals"];
    const DISCLAIMERS: &[&str] = &[
        "redistribution of this document", "accepts no liability", "written permission", "this material is distributed",
        "advised to seek independent professional advice",
    ];
    let text = squeeze(text);
    if text.is_empty() || text.chars().count() > 220 {
        return Ok(false);
    }
    let lowered = text.to_lowercase();
    let has = |markers: &[&str]| markers.iter().any(|marker| lowered.contains(marker));
    let copyright = regex!(
        r"\b(?:copyright|all rights reserved|trademarks?|registered|unregistered|intellectual property rights?)\b",
        Flags::IGNORECASE
    );
    Ok(has(SIGNALS)
        && !has(DISCLAIMERS)
        && regex!(r"[A-Za-z]+(?:[-'][A-Za-z]+)?").findall(&text)?.len() <= 32
        && copyright.search(&text)?.is_some())
}

/// 网址、邮箱、版权行：不用问模型就知道不翻。
pub fn looks_like_hard_nontranslatable_text(text: &str) -> Result<bool> {
    Ok(looks_like_url_fragment(text)? || looks_like_pure_email_fragment(text)? || looks_like_short_copyright_tail(text)?)
}

pub fn looks_like_hard_nontranslatable_metadata(item: &Value) -> Result<bool> {
    if !Block::of(item)?.is_textual() {
        return Ok(false);
    }
    looks_like_hard_nontranslatable_text(&squeeze(text_of(or_empty(item).field("source_text")?, "split")?))
}

/// 一行代码、命令、程序输入，不是话。
pub fn looks_like_code_literal(text: &str) -> Result<bool> {
    let is_operator = |char: char| "(){}[]=*<>+/,;:".contains(char);
    let text = squeeze(text);
    let length = text.chars().count();
    let tokens = words(&text).count();
    if length < 24 || !(2..=64).contains(&tokens) || text.contains(|char| ('\u{4e00}'..='\u{9fff}').contains(&char)) {
        return Ok(false);
    }
    let mut code_tokens = 0;
    for token in words(&text) {
        let is_code = token.contains(is_operator)
            || token.contains('_')
            || regex!(r"\b\d+(?:\.\d+)?D[+-]?\d+\b", Flags::IGNORECASE).search(token)?.is_some()
            || regex!(r"^[A-Z][A-Z0-9_.-]{3,}$").fullmatch(token)?.is_some()
            || regex!(r"(?=.*[A-Za-z])(?=.*\d)").search(token)?.is_some();
        code_tokens += usize::from(is_code);
    }
    if regex!(r"\bDO\d+[A-Z]\s*=", Flags::IGNORECASE).search(&text)?.is_some() && code_tokens >= 2 {
        return Ok(true);
    }
    if code_tokens < (tokens / 2).max(3) {
        return Ok(false);
    }
    let letters = text.chars().filter(|char| is_alpha(*char));
    let uppercase = letters.clone().filter(|char| char.is_uppercase()).count();
    let is_shouting = uppercase as f64 / letters.count().max(1) as f64 >= 0.55;
    let prose = regex!(
        r"\b(a|an|the|this|that|these|those|is|are|was|were|be|been|being|has|have|had|do|does|did|can|could|may|might|must|should|would|will|our|their|its|during|through|within|than|therefore|however|because|while|where|which|whose|method|function|equation|theory|energy|calculation|model|procedure|results|using|used|shows|demonstrates)\b",
        Flags::IGNORECASE
    );
    Ok(natural_word_count(&text)? <= 4
        || text.chars().filter(|char| is_operator(*char)).count() >= (length / 18).max(6)
        || (is_shouting && prose.search(&text)?.is_none()))
}

/// 一条参考文献：编号或作者打头，带年份、期刊、页码、DOI。
pub fn looks_like_reference_entry_text(text: &str) -> Result<bool> {
    let text = squeeze(text);
    let commas = text.matches([',', ';']).count();
    let year = regex!(r"\b(?:18|19|20)\d{2}[a-z]?\b", Flags::IGNORECASE).search(&text)?.is_some();
    let doi = regex!(r"\bdoi\b|10\.\d{4,9}/|https?://", Flags::IGNORECASE).search(&text)?.is_some();
    let journal = regex!(
        r"\b(?:j\.|journal|chem|phys|soc|rev\.?|lett\.?|commun\.?|proc\.?|science|nature|acs|springer|elsevier|wiley|vol\.?|volume|pages?|pp\.?|issue|no\.?)\b",
        Flags::IGNORECASE
    );
    let journal = journal.search(&text)?.is_some();
    let pages = regex!(r"\b\d{1,4}\s*[-–]\s*\d{1,5}\b").search(&text)?.is_some();
    let author = regex!(
        r"^(?:\(?\[?\d{1,3}\]?\)?[.)]?\s+)?(?:[A-Z][A-Za-z'`.-]+,\s*(?:[A-Z]\.\s*)+|[A-Z][A-Za-z'`.-]+(?:\s+[A-Z][A-Za-z'`.-]+){0,2}\s*,\s*(?:[A-Z]\.\s*)+)"
    );
    let starts_like_one = || -> Result<bool> {
        Ok(regex!(r"^(?:\(?\[?\d{1,3}\]?\)?[.)]?\s+)").match_(&text)?.is_some() || author.match_(&text)?.is_some())
    };
    Ok((doi && (year || commas >= 1))
        || (year && (journal || pages) && commas >= 1)
        || ((year || doi || journal || pages || commas >= 2) && starts_like_one()?))
}
