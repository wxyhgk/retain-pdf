//! 目录换字用的文字工具：条目译文剪成只剩标题、量宽、切行。

use retainpdf_font::Font;
use retainpdf_py::{is_space, squeeze, strip, unicode::nfkc};
use retainpdf_regex::{escape, regex, Flags, Regex};

const NO_LINE_START: &str = "，。、；：？！）》」』】〉”’,.;:?!)%";
const NO_LINE_END: &str = "（《「『【〈“‘(";
/// 汉字和西文字母、数字挨着时中间空多少个字，和正文一样。
const CJK_LATIN_SPACE: f64 = 0.25;

pub fn has_cjk(text: &str) -> bool {
    text.chars().any(|c| matches!(c, '\u{3000}'..='\u{303f}' | '\u{3040}'..='\u{30ff}' | '\u{3400}'..='\u{4dbf}' | '\u{4e00}'..='\u{9fff}' | '\u{f900}'..='\u{faff}' | '\u{ff00}'..='\u{ffef}'))
}

/// 译文里剩下的公式、标签、Markdown 标记。
pub fn has_markup(text: &str) -> bool {
    regex!(r"\$|\\[a-zA-Z(\[]|<[a-zA-Z/][^>]*>|\*\*|^#{1,6}\s|`").search(text).ok().flatten().is_some()
}

/// 比较「译文和原文一样」用：只留字母数字，不计大小写。
pub fn meaningful(text: &str) -> String {
    nfkc(text).chars().filter(|c| c.is_alphanumeric()).flat_map(char::to_lowercase).collect()
}

pub fn squash(text: &str) -> String {
    text.chars().filter(|c| !is_space(*c)).collect()
}

pub fn visible_count(text: &str) -> usize {
    text.chars().filter(|c| !is_space(*c)).count()
}

/// `pattern` 在开头匹配上的那一段后面是什么。
fn after<'t>(pattern: &Regex, text: &'t str) -> Option<&'t str> {
    let found = pattern.match_(text).ok().flatten()?;
    Some(&text[found.group_span(0)?.end..])
}

/// 条目译文剪成只剩标题：章号、标签（「Chapter 1」「第1章」）、点线、页码都留在原图上，译文里带的去掉。
pub fn title_translation(text: &str, number: &str, label: &str, page_label: &str, source_title: &str) -> String {
    let squeezed = squeeze(text);
    let mut text = squeezed.as_str();
    if !number.is_empty() {
        let chapter = || Regex::new(&format!(r"^第\s*{}\s*[章节部篇卷编讲]\s*[:：.、]?\s*", escape(number.trim_end_matches('.'))), Flags::NONE).ok();
        text = match text.strip_prefix(number) {
            Some(rest) => rest.trim_start_matches([' ', '.', ':', '：', '、']),
            None => chapter().and_then(|pattern| after(&pattern, text)).unwrap_or(text),
        };
    }
    if !label.is_empty() {
        let verbatim = Regex::new(&format!(r"^{}\s*[:：.．、\-–—]?\s*", escape(label)), Flags::IGNORECASE).ok();
        let chinese = regex!(
            r"^\s*(?:第\s*[0-9０-９IVXLCivxlc一二三四五六七八九十百零〇两]+\s*[章节部篇卷编讲课]|第?\s*[0-9IVXLC一二三四五六七八九十]+\s*部分|(?:附录|附錄|附件|补充材料|補充材料|补遗)\s*[A-Za-z0-9IVXivx一二三四五六七八九十]*)\s*[:：.．、\-–—]?\s*"
        );
        text = match verbatim.and_then(|pattern| after(&pattern, text)) {
            Some(rest) => rest,
            None => after(chinese, text).filter(|rest| !rest.is_empty()).unwrap_or(text),
        };
    }
    if !page_label.is_empty() && !source_title.trim_end().ends_with(page_label) {
        text = text.strip_suffix(page_label).map_or(text, str::trim_end);
    }
    strip(&regex!(r"(?:\s*[.·…‥⋯_]){2,}\s*$").sub("", text).unwrap_or_default()).to_owned()
}

/// 符号表条目的译文剪成只剩说明：带上的符号和分隔符（「A = 参考面积」）、行尾的单位去掉。
pub fn description_translation(text: &str, symbol: &str, separator: &str, unit: &str, source: &str) -> String {
    let separators = regex!(r"^\s*[=≡:：—–\-]\s*");
    let squeezed = squeeze(text);
    let mut text = squeezed.as_str();
    if let Some(rest) = text.strip_prefix(symbol).filter(|rest| !symbol.is_empty() && after(separators, rest).is_some()) {
        text = rest;
    }
    if !separator.is_empty() || !symbol.is_empty() {
        text = after(separators, text).unwrap_or(text);
    }
    let compact = |text: &str| squash(&nfkc(text));
    let (all, tail) = (compact(text), compact(unit));
    if !tail.is_empty() && all.len() > tail.len() && all.ends_with(&tail) {
        let places = text.char_indices().rev().filter(|(_, c)| !is_space(*c));
        let at = places.map(|(at, _)| at).nth(tail.chars().count() - 1).unwrap_or(0);
        text = text[..at].trim_end_matches([' ', ',', '，', '、', ';', '；']);
    }
    if !source.trim_end().ends_with(['.', '。']) {
        text = text.trim_end_matches(['。', '.']);
    }
    strip(text).to_owned()
}

fn is_latin(c: char) -> bool {
    c.is_alphanumeric() && (c.is_ascii() || matches!(c, '\u{c0}'..='\u{24f}' | '\u{370}'..='\u{3ff}' | '\u{400}'..='\u{4ff}'))
}

fn is_han(c: char) -> bool {
    matches!(c, '\u{3040}'..='\u{30ff}' | '\u{3400}'..='\u{4dbf}' | '\u{4e00}'..='\u{9fff}' | '\u{f900}'..='\u{faff}')
}

/// 一个字多宽。
pub fn width(c: char, font: &Font, size: f64) -> f64 {
    let advance = font.advance(font.glyph_for_char(c).unwrap_or(0)).unwrap_or(0.0);
    advance / f64::from(font.metrics().units_per_em) * size
}

/// 一行字每个字的 x（从 0 起）和总宽。
pub fn place(text: &str, font: &Font, size: f64) -> (Vec<(f64, char)>, f64) {
    let (mut out, mut x, mut previous) = (Vec::new(), 0.0, None);
    for c in text.chars() {
        if previous.is_some_and(|before| is_han(before) && is_latin(c) || is_latin(before) && is_han(c)) {
            x += CJK_LATIN_SPACE * size;
        }
        out.push((x, c));
        x += width(c, font, size);
        previous = Some(c);
    }
    (out, x)
}

fn measure(text: &str, font: &Font, size: f64) -> f64 {
    place(text, font, size).1
}

/// 切行的单位：西文词、数字串整段，汉字和标点一个一个，空格单独。
fn tokens(text: &str) -> Vec<&str> {
    let is_word = |c: char| c.is_ascii_alphanumeric() || matches!(c, '\u{c0}'..='\u{24f}' | '\u{370}'..='\u{3ff}' | '\u{400}'..='\u{4ff}') || "-–.,:;'’()/+%".contains(c);
    let mut out = Vec::new();
    let mut rest = text;
    while let Some(c) = rest.chars().next() {
        let end = if is_word(c) { rest.find(|c| !is_word(c)).unwrap_or(rest.len()) } else { c.len_utf8() };
        out.push(&rest[..end]);
        rest = &rest[end..];
    }
    out
}

fn is_blank(text: &str) -> bool {
    text.chars().all(is_space)
}

/// 放不放得进 `width` 这么宽的一行。
pub fn fits(text: &str, font: &Font, size: f64, width: f64) -> bool {
    measure(text.trim_end(), font, size) <= width + 0.01
}

/// 能不能在第 `index` 个单位前面断行：标点避头尾，西文词、数字不拆开。
fn is_breakable(parts: &[&str], index: usize) -> bool {
    let before = parts[..index].iter().rev().find(|part| !is_blank(part)).and_then(|part| part.chars().last());
    let next = parts[index..].iter().find(|part| !is_blank(part)).and_then(|part| part.chars().next());
    let (Some(before), Some(next)) = (before, next) else { return false };
    if NO_LINE_START.contains(next) || NO_LINE_END.contains(before) {
        return false;
    }
    is_blank(parts[index - 1]) || is_blank(parts[index]) || is_han(before) || is_han(next) || !(before.is_alphanumeric() || next.is_alphanumeric())
}

/// 照原文分行：按原来每行的宽度比例 `shares` 切成同样几行，每行至少 2 个字、放得进 `widths`。
/// 按比例切的末行放不下时，再试一遍前面的行尽量装满。
pub fn split_by_lines(text: &str, font: &Font, size: f64, widths: &[f64], shares: &[f64]) -> Option<Vec<String>> {
    [false, true].into_iter().find_map(|fill| split(text, font, size, widths, shares, fill))
}

fn split(text: &str, font: &Font, size: f64, widths: &[f64], shares: &[f64], fill: bool) -> Option<Vec<String>> {
    let parts = tokens(strip(text));
    let wide = |range: std::ops::Range<usize>| measure(parts[range].concat().trim_end(), font, size);
    let joined = |range: std::ops::Range<usize>| strip(&parts[range].concat()).to_owned();
    let (total, whole) = (wide(0..parts.len()), shares.iter().sum::<f64>());
    let mut lines = Vec::new();
    let mut start = 0;
    for line in 0..widths.len() - 1 {
        let target = total * shares[..=line].iter().sum::<f64>() / whole;
        let mut best: Option<(usize, f64)> = None;
        for index in start + 1..parts.len() {
            if !is_breakable(&parts, index) {
                continue;
            }
            let head = joined(start..index);
            if visible_count(&head) < 2 {
                continue;
            }
            if visible_count(&joined(index..parts.len())) < 2 * (widths.len() - line - 1) || !fits(&head, font, size, widths[line]) {
                break;
            }
            let distance = if fill { -(index as f64) } else { (wide(0..index) - target).abs() };
            if best.is_none_or(|(_, least)| distance < least) {
                best = Some((index, distance));
            }
        }
        let (end, _) = best?;
        lines.push(joined(start..end));
        start = end;
    }
    let last = joined(start..parts.len());
    let is_good = visible_count(&last) >= 2 && fits(&last, font, size, *widths.last()?);
    lines.push(last);
    is_good.then_some(lines)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn only_the_title_is_left_of_a_translated_entry() {
        let title = |text: &str, number: &str, label: &str, page: &str, source: &str| title_translation(text, number, label, page, source);
        assert_eq!(title("1.2 引言 ..... 15", "1.2", "", "15", "Introduction"), "引言");
        assert_eq!(title("第 3 章：结果", "3.", "", "", "Results"), "结果");
        assert_eq!(title("第1章 引言", "", "Chapter 1", "", "Introduction"), "引言");
        assert_eq!(title("Chapter 1: 引言", "", "chapter 1", "", "Introduction"), "引言");
        assert_eq!(title("附录 A", "", "Appendix A", "", ""), "附录 A", "只有标签的不剪空");
        assert_eq!(title("展望 2030", "", "", "2030", "Vision 2030"), "展望 2030", "原标题就以这个数结尾");
    }

    #[test]
    fn symbols_and_units_are_cut_from_descriptions() {
        assert_eq!(description_translation("A = 参考面积， m²", "A", "=", "m2", "reference area, m²"), "参考面积");
        assert_eq!(description_translation("— 速度。", "", "—", "", "velocity"), "速度");
        assert_eq!(description_translation("A 类误差", "A", "", "", "type A error"), "A 类误差");
        assert_eq!(description_translation("速度。", "v", "=", "", "The velocity."), "速度。");
    }

    #[test]
    fn lines_break_only_where_reading_allows() {
        let parts = tokens("用（deep learning）方法，v2.0");
        assert_eq!(parts, ["用", "（", "deep", " ", "learning", "）", "方", "法", "，", "v2.0"]);
        let breaks: Vec<usize> = (1..parts.len()).filter(|index| is_breakable(&parts, *index)).collect();
        assert_eq!(breaks, [1, 3, 4, 6, 7]);
    }

    #[test]
    fn markup_and_chinese_are_recognised() {
        assert!(["$x$", r"\frac", "<b>粗", "**粗**", "## 标题", "`a`"].iter().all(|text| has_markup(text)));
        assert!(!has_markup("a < b, 50% # 1"));
        assert!(has_cjk("第 1 章") && has_cjk("ア") && !has_cjk("Résumé"));
        assert_eq!(meaningful("Ａ-b. ﬁ"), "abfi");
    }
}
