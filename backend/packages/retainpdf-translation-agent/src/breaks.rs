//! 接续组整段的译文怎么切回各块：按原文各块的正文长度比例，在附近找最近的中文标点切开，不切开公式、脚注标记、行内代码。
use crate::text::{lstrip, rstrip};
use retainpdf_py as py;
use retainpdf_regex::{regex, Lenient, Regex};
use std::ops::Range;

/// 切点前面最好是这些标点（句号、分号优先，逗号其次）。
const STRONG: &str = "。；！？";
const WEAK: &str = "，、：）」』”";
const LEADING: &str = "，。；：、！？）」』”";
/// 夹着的公式后面那段开头的标点：原文的标点在公式块里，删掉。
const AFTER_FORMULA: &str = "，。、；：,.;: ";
/// 在比例位置前后各找这么宽，占一段平均长度的比例。
const WINDOW: f64 = 0.35;

fn protected() -> &'static Regex {
    regex!(r"\$\$[^$]+\$\$|\$[^$]+\$|\{\{fn:[^}]+\}\}|`[^`\n]+`")
}

fn display() -> &'static Regex {
    regex!(r"\$\$[^$]+\$\$")
}

/// 句末标点后面紧跟的引用角标跟着前一句：切点挪到角标后面。
fn trailing_marks() -> &'static Regex {
    regex!(r"(?:\s*(?:\{\{fn:[^}]+\}\}|\$\s*\^\s*\{[^{}$]*\}\s*\$))+")
}

/// 一段文字，位置按字数算。
struct Text<'a> {
    text: &'a str,
    chars: Vec<char>,
    /// 每个字从第几个字节开始，末尾多一个总长。
    bytes: Vec<usize>,
    /// 公式、标记、代码占的范围。
    spans: Vec<Range<usize>>,
}

impl<'a> Text<'a> {
    fn new(text: &'a str) -> Self {
        let mut out = Self {
            text,
            chars: text.chars().collect(),
            bytes: text.char_indices().map(|(at, _)| at).chain([text.len()]).collect(),
            spans: Vec::new(),
        };
        out.spans = protected().each(text).map(|found| out.char_at(found.start())..out.char_at(found.end())).collect();
        out
    }

    fn char_at(&self, byte: usize) -> usize {
        self.bytes.partition_point(|at| *at < byte)
    }

    /// 能不能在这里切：不在公式、标记、代码中间，不把英文单词、数字切开。
    fn is_safe(&self, at: usize) -> bool {
        if at == 0 || at >= self.chars.len() || self.spans.iter().any(|span| span.start < at && at < span.end) {
            return false;
        }
        let (before, after) = (self.chars[at - 1], self.chars[at]);
        // 脚注标记跟着前面的词；左括号、左引号不放在段尾
        if self.text[self.bytes[at]..].starts_with("{{fn:") || "（(“「《".contains(before) {
            return false;
        }
        !(before.is_ascii_alphanumeric() && after.is_ascii_alphanumeric())
    }

    fn past_marks(&self, at: usize) -> usize {
        trailing_marks().lead_at(self.text, self.bytes[at]).map_or(at, |found| self.char_at(found.end()))
    }

    /// 不在公式、标记、代码里，也不是空白的字的位置。
    fn prose(&self) -> Vec<usize> {
        let mut spans = self.spans.iter().peekable();
        let is_prose = |at: &usize| {
            while spans.next_if(|span| span.end <= *at).is_some() {}
            spans.peek().is_none_or(|span| *at < span.start) && !py::is_space(self.chars[*at])
        };
        (0..self.chars.len()).filter(is_prose).collect()
    }

    /// `low..=high` 里离 `target` 最近的能切的地方；一样近取靠前的。
    fn nearest(&self, low: usize, high: usize, target: usize) -> Option<usize> {
        (low..=high).filter(|at| self.is_safe(*at)).min_by_key(|at| at.abs_diff(target))
    }
}

/// 把一整段译文按 `weights` 的比例切成几段。比例按正文算：公式两边一样长，算进去会把切点推偏。
pub fn split_by_ratio(text: &str, weights: &[usize]) -> Vec<String> {
    let Some((_, front)) = weights.split_last().filter(|(_, front)| !front.is_empty()) else {
        return vec![py::strip(text).to_owned()];
    };
    let all = Text::new(text);
    let length = all.chars.len();
    let total = weights.iter().sum::<usize>().max(1) as f64;
    let prose = all.prose();
    let window = ((length as f64 / weights.len() as f64 * WINDOW) as usize).max(4);
    let (mut cuts, mut cumulative) = (Vec::<usize>::new(), 0);
    for weight in front {
        cumulative += weight;
        let share = |count: usize| py::round((count * cumulative) as f64 / total, 0) as usize;
        let target = match prose.last() {
            Some(_) => prose[(prose.len() - 1).min(share(prose.len()).saturating_sub(1))] + 1,
            None => share(length),
        };
        let first = cuts.last().map_or(1, |cut| cut + 1);
        let low = first.max(target.saturating_sub(window));
        let high = length.saturating_sub(1).min(target + window);
        let after = |marks: &str| {
            let ends = (low - 1..high).filter(|at| marks.contains(all.chars[*at])).map(|at| all.past_marks(at + 1));
            ends.filter(|at| all.is_safe(*at)).min_by_key(|at| at.abs_diff(target))
        };
        let best = after(STRONG)
            .or_else(|| after(WEAK))
            .or_else(|| all.nearest(low, high, target))
            // 比例位置落在一个长公式中间：往两边找最近的能切处，宁可偏一点，也不把公式切成两半
            .or_else(|| all.nearest(first, length.saturating_sub(1), target))
            .unwrap_or(low.max(target.min(high)));
        cuts.push(best);
    }
    cuts.push(length);
    let mut start = 0;
    cuts.into_iter()
        .map(|cut| {
            let from = std::mem::replace(&mut start, cut.min(length));
            py::strip(&text[all.bytes[from]..all.bytes[start.max(from)]]).to_owned()
        })
        .collect()
}

/// 后面一段以标点开头（「。然后……」），把标点挪到前一段末尾。
pub fn move_leading_punctuation(parts: &mut [String]) {
    for index in 1..parts.len() {
        let mut moved = String::new();
        while let Some(char) = parts[index].chars().next().filter(|char| LEADING.contains(*char)) {
            moved.push(char);
            parts[index] = lstrip(&parts[index][char.len_utf8()..]).to_owned();
        }
        if !moved.is_empty() {
            parts[index - 1] = rstrip(&parts[index - 1]).to_owned() + &moved;
        }
    }
}

fn formula_key(text: &str) -> String {
    regex!(r"\s+").swap("", py::strip(text).trim_matches('$'))
}

/// 译文里夹着的那几处独立公式的位置（一处夹着几个公式的取整段）。先按内容找（空白不算，`$$` 写成 `$` 也认）；
/// 内容被改过、但独立公式的个数正好对得上，就按位置认。
fn formula_spans(text: &str, gaps: &[&str]) -> Option<Vec<Range<usize>>> {
    let mut at = 0;
    let mut find = |gap: &&str| {
        let mut keys: Vec<String> = display().texts(gap).into_iter().map(formula_key).collect();
        if keys.is_empty() {
            keys.push(formula_key(gap));
        }
        let mut span: Option<Range<usize>> = None;
        for key in keys {
            let mut formulas = protected().finditer_at(text, at).map_while(Result::ok);
            let found = formulas.find(|found| found.as_str().starts_with('$') && formula_key(found.as_str()) == key)?;
            span = Some(span.map_or(found.start(), |span| span.start)..found.end());
            at = found.end();
        }
        span
    };
    gaps.iter().map(&mut find).collect::<Option<Vec<_>>>().or_else(|| {
        let displays: Vec<_> = display().each(text).map(|found| found.span()).collect();
        (displays.len() == gaps.len()).then_some(displays)
    })
}

/// 接续组夹着独立公式（`before[i]` 是第 i 块前面夹着的）：在这些公式处切开、公式删掉，
/// 返回（这一段译文，归其中哪几块）。没有夹公式返回 `None`；译文里认不出那几个公式，删掉独立公式后整段当一段。
pub fn split_at_formulas(text: &str, before: &[&str]) -> Option<Vec<(String, Range<usize>)>> {
    let cuts: Vec<usize> = (1..before.len()).filter(|index| !py::strip(before[*index]).is_empty()).collect();
    if cuts.is_empty() {
        return None;
    }
    let gaps: Vec<&str> = cuts.iter().map(|index| before[*index]).collect();
    let Some(spans) = formula_spans(text, &gaps) else {
        let plain = regex!(r"\s*\$\$[^$]+\$\$\s*").swap(" ", text);
        return Some(vec![(py::strip(&plain).to_owned(), 0..before.len())]);
    };
    let starts = [0].into_iter().chain(spans.iter().map(|span| span.end));
    let ends = spans.iter().map(|span| span.start).chain([text.len()]);
    let firsts = [0].into_iter().chain(cuts.iter().copied());
    let lasts = cuts.iter().copied().chain([before.len()]);
    let pieces = starts.zip(ends).zip(firsts.zip(lasts)).map(|((start, end), (first, last))| {
        let mut piece = py::strip(&text[start..end]);
        if first > 0 {
            piece = py::strip(piece.trim_start_matches(|char| AFTER_FORMULA.contains(char)));
        }
        (piece.to_owned(), first..last)
    });
    Some(pieces.collect())
}
