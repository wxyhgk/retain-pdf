//! 章首小型大写：书的每章第一段开头几个词常排成小型大写，OCR 出来是全大写（"CATCH," HE CALLED OUT LOUDLY. I was …），
//! 模型会读错。正文段落开头连着两个以上全大写的词、后面接着普通的小写正文时，还原成句首大写。
//!
//! 只动段落开头那一串；标题、正文中间的缩写不动。开头那串里的词在这段后面也以全大写出现的，当成缩写保留。
use crate::contract::PageInput;
use crate::text::{is_lower, is_upper};
use retainpdf_regex::{regex, Lenient, Regex};
use std::collections::HashSet;

const SKIP_CLASSES: [&str; 6] = ["section_heading", "toc_entry", "title", "header", "footer", "page_number"];
/// 后面至少有这么多个小写词，才算正文。
const MIN_LOWER_WORDS: usize = 3;

fn word() -> &'static Regex {
    regex!(r"[A-Za-z][A-Za-z'’-]*")
}

fn sentence_case(caps: &str, keep: &HashSet<&str>) -> String {
    let mut is_first = true;
    word().swap_with(caps, |found| {
        let before = caps[..found.start()].trim_end_matches([' ', '"', '\'', '“', '”', '‘', '’', '(', ')']);
        let is_start = std::mem::take(&mut is_first) || before.ends_with(['.', '!', '?']);
        let word = found.as_str();
        if word == "I" || keep.contains(word) {
            return word.to_owned();
        }
        let mut lower = word.to_lowercase();
        if is_start {
            lower[..1].make_ascii_uppercase();
        }
        lower
    })
}

/// 段落开头的全大写词还原成句首大写；不像章首小型大写的返回 `None`。
pub fn fix_small_caps_opening(text: &str) -> Option<String> {
    // 开头的引号、括号，然后连着的全大写词（词之间可以夹标点、引号、破折号）
    let lead = regex!(
        r#"^(?P<lead>[\s"'“‘(\[]*)(?P<caps>(?:[A-Z][A-Z'’-]*[A-Z]|[AI])(?:[\s,;:!?."'“”‘’()\-–—]+(?:[A-Z][A-Z'’-]*[A-Z]|[AI]))+)"#
    );
    let found = lead.lead(text)?;
    let (lead, caps) = (found.name("lead")?, found.name("caps")?);
    let rest = &text[found.end()..];
    let rest_words = word().texts(rest);
    if word().count(caps) < 2 || rest_words.iter().filter(|word| is_lower(word)).count() < MIN_LOWER_WORDS {
        return None;
    }
    let keep = rest_words.into_iter().filter(|word| word.chars().nth(1).is_some() && is_upper(word)).collect();
    Some(format!("{lead}{}{rest}", sentence_case(caps, &keep)))
}

pub fn fix_page_typography(pages: &mut [PageInput]) {
    for block in pages.iter_mut().flat_map(|page| &mut page.blocks) {
        if !SKIP_CLASSES.contains(&&*block.class) {
            if let Some(text) = fix_small_caps_opening(&block.text) {
                block.text = text;
            }
        }
    }
}
