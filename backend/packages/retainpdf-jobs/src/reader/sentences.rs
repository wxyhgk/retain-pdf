//! 把一段原文切成句（2026-11-30，「回答精确到句的出处」）：AI 读书时每句前面标 `⟨n⟩`，回答里写 `[[p012-b0003#2]]`，
//! 查出处接口（`GET /jobs/:job_id/reader/citations`）按同一套规则切，所以句号一定对得上。
//! 方案 docs/ops/planning/reader-ask/20261130-回答精确到句的出处.md。
//!
//! 规则改了就是新版本（[`SENTENCES_VERSION`]），旧回答的出处按它当时的版本查；现在只有 v1。
//! - 英文等：`. ? !`（和 `…`）后面跟空白、下一个字是大写字母 / 数字 / 引号括号 / 中日文时断；前面是常见缩写、单个字母（人名缩写）不断。
//! - 中日文：`。！？；` 后面就断（紧跟的右引号、右括号算这一句）。
//! - `$…$` 公式、括号里面不断。
//! - 不到 4 个字（不算空白）的并进前一句（开头的并进后一句）。

/// 切句规则的版本。
pub const SENTENCES_VERSION: &str = "sentences.v1";

const MIN_SENTENCE_CHARS: usize = 4;

/// 句末的点后面是这些缩写时不断（小写比较，去掉末尾的点）。
const ABBREVIATIONS: &[&str] = &[
    "e.g", "i.e", "cf", "vs", "al", "fig", "figs", "eq", "eqs", "ref", "refs", "sec", "secs", "ch", "chap", "no", "nos",
    "vol", "vols", "pp", "p", "dr", "mr", "mrs", "ms", "prof", "st", "jr", "sr", "inc", "ltd", "co", "dept", "univ", "ed",
    "eds", "tab", "thm", "lem", "prop", "def", "cor", "approx", "resp", "ca", "viz", "op", "cit", "ibid", "et",
];

const CLOSERS: &[char] = &['"', '\'', '”', '’', '」', '』', '）', ')', ']', '】', '》', '〉'];
const OPENERS: &[char] = &['"', '\'', '“', '‘', '「', '『', '（', '(', '[', '【', '《', '〈'];

fn is_cjk(ch: char) -> bool {
    matches!(ch as u32, 0x3040..=0x30FF | 0x3400..=0x4DBF | 0x4E00..=0x9FFF | 0xF900..=0xFAFF | 0xAC00..=0xD7AF)
}

/// 点前面那个词（字母和内部的点），小写。
fn word_before(chars: &[char], dot: usize) -> String {
    let mut start = dot;
    while start > 0 && (chars[start - 1].is_alphabetic() || chars[start - 1] == '.') {
        start -= 1;
    }
    chars[start..dot].iter().collect::<String>().to_lowercase()
}

fn is_abbreviation(chars: &[char], dot: usize) -> bool {
    let word = word_before(chars, dot);
    let word = word.trim_start_matches('.');
    if word.is_empty() {
        return false;
    }
    // 单个字母：人名缩写（J. Smith）、编号（A. …）
    if word.chars().count() == 1 && word.chars().all(char::is_alphabetic) {
        return true;
    }
    ABBREVIATIONS.contains(&word)
}

/// 切句：返回每句在 `text` 里的字符下标范围 `[start, end)`（按 `char` 数，不是字节），首尾空白不算进去。没有字返回空。
pub fn split_sentences(text: &str) -> Vec<(usize, usize)> {
    let chars: Vec<char> = text.chars().collect();
    let mut cuts = Vec::new(); // 每句结束的位置（不含）
    let mut depth = 0i32;
    let mut in_math = false;
    let mut index = 0;
    while index < chars.len() {
        let ch = chars[index];
        match ch {
            '$' => in_math = !in_math,
            '(' | '[' | '{' | '（' | '【' => depth += 1,
            ')' | ']' | '}' | '）' | '】' => depth = (depth - 1).max(0),
            _ => {}
        }
        if in_math || depth > 0 {
            index += 1;
            continue;
        }
        let cjk_end = matches!(ch, '。' | '！' | '？' | '；');
        let latin_end = matches!(ch, '.' | '?' | '!' | '…');
        if cjk_end || latin_end {
            let mut end = index + 1;
            // 连着的句末标点、紧跟的右引号右括号算这一句
            while end < chars.len() && (matches!(chars[end], '.' | '?' | '!' | '…' | '。' | '！' | '？') || CLOSERS.contains(&chars[end])) {
                end += 1;
            }
            let boundary = if cjk_end {
                true
            } else {
                let mut next = end;
                while next < chars.len() && chars[next].is_whitespace() {
                    next += 1;
                }
                let spaced = next > end;
                let starts_sentence = chars.get(next).is_some_and(|&c| c.is_uppercase() || c.is_ascii_digit() || OPENERS.contains(&c) || is_cjk(c));
                let at_end = next >= chars.len();
                let abbreviation = ch == '.' && is_abbreviation(&chars, index);
                !abbreviation && (at_end || (spaced && starts_sentence) || chars.get(end).copied().is_some_and(is_cjk))
            };
            if boundary {
                cuts.push(end);
                index = end;
                continue;
            }
        }
        index += 1;
    }
    if cuts.last() != Some(&chars.len()) {
        cuts.push(chars.len());
    }

    // 切出来，去掉首尾空白
    let mut spans: Vec<(usize, usize)> = Vec::new();
    let mut start = 0;
    for cut in cuts {
        let (mut a, mut b) = (start, cut);
        while a < b && chars[a].is_whitespace() {
            a += 1;
        }
        while b > a && chars[b - 1].is_whitespace() {
            b -= 1;
        }
        if a < b {
            spans.push((a, b));
        }
        start = cut;
    }

    // 太短的并进前一句；第一句太短并进后一句
    let solid = |span: &(usize, usize)| chars[span.0..span.1].iter().filter(|c| !c.is_whitespace()).count();
    let mut merged: Vec<(usize, usize)> = Vec::new();
    let mut carry: Option<usize> = None;
    for span in spans {
        let span = (carry.take().unwrap_or(span.0), span.1);
        if solid(&span) < MIN_SENTENCE_CHARS {
            match merged.last_mut() {
                Some(last) => last.1 = span.1,
                None => carry = Some(span.0),
            }
            continue;
        }
        merged.push(span);
    }
    if let Some(start) = carry {
        // 整段都太短：就一句
        merged.push((start, chars.len()));
        let last = merged.last_mut().unwrap();
        while last.1 > last.0 && chars[last.1 - 1].is_whitespace() {
            last.1 -= 1;
        }
    }
    merged
}

/// 每句的字。
pub fn sentence_texts(text: &str) -> Vec<String> {
    let chars: Vec<char> = text.chars().collect();
    split_sentences(text).into_iter().map(|(a, b)| chars[a..b].iter().collect()).collect()
}

/// 给 AI 看的原文：两句以上时每句前面标 `⟨n⟩`（从 1 起），一句的原样返回。
pub fn number_sentences(text: &str) -> String {
    let spans = split_sentences(text);
    if spans.len() < 2 {
        return text.to_string();
    }
    let chars: Vec<char> = text.chars().collect();
    let mut out = String::with_capacity(text.len() + spans.len() * 6);
    let mut cursor = 0;
    for (number, (a, b)) in spans.iter().enumerate() {
        out.extend(&chars[cursor..*a]);
        out.push_str(&format!("⟨{}⟩", number + 1));
        out.extend(&chars[*a..*b]);
        cursor = *b;
    }
    out.extend(&chars[cursor..]);
    out
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn english_sentences_skip_abbreviations_initials_and_decimals() {
        let text = "We use Fig. 3 and Eq. (2.1) here, e.g. for p = 0.5. The result (see Sec. 4. below) holds! \
                    J. Smith et al. agree. Is it 3.14? Yes.";
        assert_eq!(
            sentence_texts(text),
            vec![
                "We use Fig. 3 and Eq. (2.1) here, e.g. for p = 0.5.",
                "The result (see Sec. 4. below) holds!",
                "J. Smith et al. agree.",
                "Is it 3.14?",
                "Yes.",
            ]
        );
    }

    #[test]
    fn chinese_sentences_split_after_the_full_stop_marks() {
        assert_eq!(
            sentence_texts("薛定谔方程是线性的。它描述了量子态的演化！这样对吗？“是的，没错。”最后一句；还有尾巴"),
            vec!["薛定谔方程是线性的。", "它描述了量子态的演化！", "这样对吗？", "“是的，没错。”", "最后一句；", "还有尾巴"]
        );
    }

    #[test]
    fn math_and_brackets_do_not_split_and_short_pieces_merge() {
        assert_eq!(sentence_texts("Let $x. Y$ be given. Then (A. B. C.) hold. Ok."), vec!["Let $x. Y$ be given.", "Then (A. B. C.) hold. Ok."]);
        assert_eq!(sentence_texts("1. Introduction to things. Second sentence here."), vec!["1. Introduction to things.", "Second sentence here."]);
        assert_eq!(sentence_texts("Hi."), vec!["Hi."]);
        assert!(split_sentences("   ").is_empty());
    }

    #[test]
    fn numbering_marks_only_multi_sentence_text() {
        assert_eq!(number_sentences("One sentence only."), "One sentence only.");
        assert_eq!(number_sentences("First one here. Second one here."), "⟨1⟩First one here. ⟨2⟩Second one here.");
        let spans = split_sentences("First one here. Second one here.");
        assert_eq!(spans, vec![(0, 15), (16, 32)]);
    }
}
