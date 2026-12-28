//! 预扫术语时给模型看的原文：正文块按先后切成一批一批。公式、页眉页脚、参考文献不看。
use retainpdf_blocks::items::{extract_text_items, TextItem};
use retainpdf_json::Value;
use retainpdf_py::{squeeze, strip, Result};
use retainpdf_regex::{regex, Flags};
use std::ops::RangeInclusive;

pub const BATCH_MAX_TOKENS: usize = 600;
pub const BATCH_MAX_SEGMENTS: usize = 12;
/// 切法变了就要换：旧的批结果不能再接着用。
pub const VERSION: &str = "prescan-segments-v1";

pub struct Segment {
    pub id: String,
    pub page: usize,
    pub text: String,
}

pub fn collect(document: &Value, pages: RangeInclusive<usize>) -> Result<Vec<Segment>> {
    let mut segments = Vec::new();
    for page in pages {
        for item in extract_text_items(document, page)? {
            let text = if is_prose(&item) { mask_math(&item.text)? } else { continue };
            // 页码、纯符号、纯中文里没有要翻的术语。
            if text.chars().filter(char::is_ascii_alphabetic).count() < 3 {
                continue;
            }
            let id = if item.item_id.is_empty() { format!("p{page:03}-{:05}", segments.len()) } else { item.item_id };
            segments.push(Segment { id, page, text });
        }
    }
    Ok(segments)
}

fn is_prose(item: &TextItem) -> bool {
    let kind = strip(&item.kind).to_lowercase();
    let roles = [&item.semantic_role, &item.structure_role, &item.layout_role].map(|role| role.to_lowercase());
    item.policy_translate != Some(false)
        && !matches!(kind.as_str(), "formula" | "equation" | "code" | "table" | "image" | "figure")
        && !roles.iter().any(|role| ["metadata", "reference", "bibliography"].iter().any(|skipped| role.contains(skipped)))
}

/// 公式换成 `[math]`，不然模型会把 `x_i` 当术语交回来。
fn mask_math(text: &str) -> Result<String> {
    let text = regex!(r"\$\$.+?\$\$", Flags::DOTALL).sub(" [math] ", text)?;
    let text = regex!(r"(?<!\\)\$(?:\\\$|[^$])+?(?<!\\)\$").sub(" [math] ", &text)?;
    Ok(squeeze(&text))
}

/// 第几批就是编号。一段超过上限时自己占一批，不截断，免得把术语切成半个。
pub fn batches(segments: &[Segment]) -> Vec<&[Segment]> {
    let mut batches = Vec::new();
    let (mut start, mut tokens) = (0, 0);
    for (at, segment) in segments.iter().enumerate() {
        let own = estimate_tokens(&segment.text);
        if at > start && (tokens + own > BATCH_MAX_TOKENS || at - start >= BATCH_MAX_SEGMENTS) {
            batches.push(&segments[start..at]);
            (start, tokens) = (at, 0);
        }
        tokens += own;
    }
    if start < segments.len() {
        batches.push(&segments[start..]);
    }
    batches
}

/// 汉字一个算一个，别的四个算一个。只用来切批，不用和谁的分词器一致，但每次算出来要一样。
fn estimate_tokens(text: &str) -> usize {
    let cjk = text.chars().filter(|char| is_cjk(*char)).count();
    cjk + (text.chars().count() - cjk).div_ceil(4)
}

pub fn is_cjk(char: char) -> bool {
    matches!(char, '\u{3400}'..='\u{9fff}' | '\u{f900}'..='\u{faff}')
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn math_is_hidden_and_long_segments_stand_alone() {
        assert_eq!(mask_math("a  $x_i$ and $$\n y $$ \\$5").unwrap(), "a [math] and [math] \\$5");
        let segment = |chars: usize| Segment { id: String::new(), page: 0, text: "a".repeat(chars) };
        let sizes = |segments: &[Segment]| batches(segments).iter().map(|batch| batch.len()).collect::<Vec<_>>();
        assert_eq!(sizes(&[segment(4), segment(9000), segment(4), segment(4)]), [1, 1, 2]);
        assert_eq!(sizes(&(0..25).map(|_| segment(4)).collect::<Vec<_>>()), [12, 12, 1]);
    }
}
