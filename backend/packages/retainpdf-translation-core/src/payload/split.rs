//! 整组译文切回各块。公式不拆；能切在句末就切在句末，否则按原文长短的比例找最近的好切点。
use crate::item::{own_source, source_text};
use retainpdf_blocks::Block;
use retainpdf_json::Value;
use retainpdf_math::direct_typst::has_balanced_unescaped_dollars;
use retainpdf_py::{is_space, strip, Py, Result};
use retainpdf_regex::{regex, Regex};
use std::borrow::Borrow;
use std::ops::Range;

macro_rules! inline { () => { r"(?<!\\)\$(?:\\.|[^$\\\n])+(?<!\\)\$" } }
macro_rules! display { () => { r"(?<!\\)\$\$[\s\S]+?(?<!\\)\$\$" } }

pub(super) fn inline_math() -> &'static Regex {
    regex!(inline!())
}

fn display_math() -> &'static Regex {
    regex!(display!())
}

fn any_math() -> &'static Regex {
    regex!(concat!(display!(), "|", inline!()))
}

const CLOSERS: &str = "\"'”’)]}）】」』";

// ── 夹着的独立公式 ──────────────────────────────────────────────────────────

/// 组里每块前面、和上一块之间夹着的独立公式（几个就换行连起来）；第一块和没夹公式的是空串。
///
/// 一段话常被独立公式隔开。拼组时把公式原文放进去，模型才看得到；切回来时就在公式处切，公式本身是单独一块，删掉。
/// `payload` 按阅读顺序，`members` 是组里各块的下标。
pub fn formulas_between<T: Borrow<Value>>(payload: &[T], members: &[usize]) -> Result<Vec<String>> {
    let mut out = vec![String::new(); members.len()];
    for (slot, pair) in out.iter_mut().skip(1).zip(members.windows(2)) {
        let mut formulas = Vec::new();
        for item in payload.get(pair[0] + 1..pair[1]).unwrap_or_default() {
            formulas.extend(display_formula(item.borrow())?);
        }
        *slot = formulas.join("\n");
    }
    Ok(out)
}

/// 独立公式块的原文，统一写成 `$$ … $$`。
fn display_formula(item: &Value) -> Result<Option<String>> {
    if Block::of(item)?.own_kind() != "formula" && item.text("block_type")?.to_lowercase() != "formula" {
        return Ok(None);
    }
    let text = source_text(item)?;
    let body = strip(strip(&text).trim_matches('$'));
    Ok((!body.is_empty()).then(|| format!("$$ {body} $$")))
}

/// 译文里这几处公式的位置，一处有几个公式的取整段；对不上是 `None`。
///
/// 先按内容找（空白不算，`$$` 写成 `$` 也认）；内容改过、但独立公式的个数正好对得上，就按位置认。
fn find_formulas(text: &str, gaps: &[&str]) -> Result<Option<Vec<Range<usize>>>> {
    let key = |formula: &str| -> String { strip(formula).trim_matches('$').chars().filter(|char| !is_space(*char)).collect() };
    let mut spans = Vec::new();
    let mut from = 0;
    'gaps: for gap in gaps {
        let mut formulas: Vec<&str> = display_math().findall(gap)?.into_iter().map(|found| found[0]).collect();
        if formulas.is_empty() {
            formulas.push(gap);
        }
        let mut span: Option<Range<usize>> = None;
        for wanted in formulas.into_iter().map(key) {
            let mut hit = None;
            for found in any_math().finditer_at(text, from) {
                let found = found?;
                if key(found.as_str()) == wanted {
                    hit = Some(found.span());
                    break;
                }
            }
            let Some(hit) = hit else { break 'gaps };
            from = hit.end;
            span = Some(span.map_or(hit.start, |span| span.start)..hit.end);
        }
        spans.extend(span);
    }
    if spans.len() == gaps.len() {
        return Ok(Some(spans));
    }
    let displays = display_math().finditer(text).map(|found| Ok(found?.span())).collect::<Result<Vec<_>>>()?;
    Ok((displays.len() == gaps.len()).then_some(displays))
}

// ── 切 ──────────────────────────────────────────────────────────────────────

/// 整组译文切给各块，一块一段，切不出来的是空串。
pub fn split_group_protected_translation(translation: &str, items: &[&Value]) -> Result<Vec<String>> {
    if items.len() <= 1 {
        return Ok(vec![strip(translation).into()]);
    }
    let is_direct = is_direct(items)?;
    let gaps = items.iter().map(|item| item.trimmed("translation_unit_formula_before")).collect::<Result<Vec<_>>>()?;
    let cuts: Vec<usize> = (1..items.len()).filter(|&index| !gaps[index].is_empty()).collect();
    if !is_direct {
        return split_by_ratio(translation, items);
    }
    if cuts.is_empty() {
        // 原文没有独立公式、译文却写成了 `$$`：多半是行内公式写错了，正文框里也排不下，改回 `$…$`。
        let mut is_unrequested = translation.contains("$$");
        for item in items {
            is_unrequested = is_unrequested && !own_source(item)?.contains("$$");
        }
        if !is_unrequested {
            return split_by_ratio(translation, items);
        }
        let inline = |found: &retainpdf_regex::Match| format!("${}$", strip(&found.as_str()[2..found.as_str().len() - 2]));
        return split_by_ratio(&display_math().sub_with(translation, 0, inline)?, items);
    }
    let wanted: Vec<&str> = cuts.iter().map(|&index| &*gaps[index]).collect();
    let Some(spans) = find_formulas(translation, &wanted)? else {
        let text = regex!(concat!(r"\s*(?:", display!(), r")\s*")).sub(" ", translation)?;
        return split_by_ratio(strip(&text), items);
    };
    let mut chunks = Vec::new();
    let (mut from, mut first) = (0, 0);
    let ends = spans.iter().map(|span| span.start).chain([translation.len()]);
    for (index, end) in ends.enumerate() {
        let mut piece = strip(&translation[from..end]);
        if index > 0 {
            // 公式后面接着的标点，在原文里属于公式那一块。
            piece = strip(piece.trim_start_matches(['，', '。', '、', '；', '：', ',', '.', ';', ':', ' ']));
        }
        let last = cuts.get(index).copied().unwrap_or(items.len());
        chunks.extend(split_by_ratio(piece, &items[first..last])?);
        from = spans.get(index).map_or(end, |span| span.end);
        first = last;
    }
    Ok(chunks)
}

fn is_direct(items: &[&Value]) -> Result<bool> {
    for item in items {
        if item.trimmed("math_mode")? == "direct_typst" {
            return Ok(true);
        }
    }
    Ok(false)
}

fn split_by_ratio(translation: &str, items: &[&Value]) -> Result<Vec<String>> {
    let translation = strip(translation);
    let mut chunks = vec![String::new(); items.len()];
    if items.len() <= 1 || (is_direct(items)? && !has_balanced_unescaped_dollars(translation)) {
        // `$` 不成对时认不出公式的边界，怎么切都可能切坏公式：整段放第一个框，其余留空。
        chunks[0] = translation.into();
        return Ok(chunks);
    }
    let tokens = Tokens::of(translation)?;
    let sources = items.iter().map(|item| own_source(item)).collect::<Result<Vec<_>>>()?;
    let weights = sources.iter().map(|source| Ok(text_cost(source)?.max(1.0))).collect::<Result<Vec<_>>>()?;
    let total_weight = weights.iter().sum::<f64>().max(1.0);
    let total_cost = tokens.costs.iter().sum::<f64>();

    let mut cursor = 0;
    let (mut spent, mut seen) = (0.0, 0.0);
    for index in 0..items.len() - 1 {
        seen += weights[index];
        let target = total_cost * seen / total_weight;
        // 后面每块至少留一个记号。
        let limit = tokens.texts.len().saturating_sub(items.len() - index - 1);
        let sentence = if ends_sentence(&sources[index]) {
            let is_labelled = regex!(r"^\s*[A-Z][A-Za-z]*(?:[ -][A-Za-z]+){0,3}\s*[:：]\s").match_(&sources[index + 1])?.is_some();
            tokens.sentence_cut(cursor, limit, target, is_labelled)?
        } else {
            None
        };
        let cut = match sentence {
            Some(cut) => cut,
            None => tokens.nearest_cut(cursor, limit, target, spent),
        };
        chunks[index] = tokens.join(cursor, cut);
        // 句末切点用从头累计的，比例切点接着上一刀加：两种加法的浮点尾数不一样，切点会跟着变。
        spent = if sentence.is_some() { tokens.costs[..cut].iter().sum() } else { spent + tokens.cost(cursor, cut) };
        cursor = cut;
    }
    chunks[items.len() - 1] = tokens.join(cursor, tokens.texts.len());
    Ok(chunks)
}

/// 原文以句末标点收尾，后面可以跟引号、括号。
fn ends_sentence(text: &str) -> bool {
    let text = text.trim_end_matches(is_space).trim_end_matches(|char| CLOSERS.contains(char)).trim_end_matches(is_space);
    text.ends_with(['。', '！', '？', '.', '!', '?'])
}

/// 一段译文切成的记号：占位符、公式、英文词、单个汉字、标点、空白。
struct Tokens<'a> {
    texts: Vec<&'a str>,
    /// 大致占多宽，一个汉字是 1。
    costs: Vec<f64>,
    is_citation: Vec<bool>,
}

impl<'a> Tokens<'a> {
    fn of(text: &'a str) -> Result<Self> {
        let token = regex!(concat!(
            r"<[futnvc]\d+-[0-9a-z]{3}/>|\[\[FORMULA_\d+]]|\s+|", display!(), "|", inline!(), r"|[A-Za-z0-9_\-./]+|[\u4e00-\u9fff]|."
        ));
        let mut tokens = Self { texts: Vec::new(), costs: Vec::new(), is_citation: Vec::new() };
        for found in token.finditer(text) {
            let text = found?.as_str();
            tokens.texts.push(text);
            tokens.costs.push(token_cost(text));
            // `$^{12}$`、`$ ^{26-28} $`：句末标点后面紧跟的角标属于前一句。
            let is_citation = text.starts_with('$') && regex!(r"\$\s*\^\s*\{[^{}$]*\}\s*\$").fullmatch(text)?.is_some();
            tokens.is_citation.push(is_citation);
        }
        Ok(tokens)
    }

    fn slice(&self, from: usize, to: usize) -> Range<usize> {
        let to = to.min(self.texts.len());
        from.min(to)..to
    }

    fn join(&self, from: usize, to: usize) -> String {
        strip(&self.texts[self.slice(from, to)].concat()).into()
    }

    fn cost(&self, from: usize, to: usize) -> f64 {
        self.costs[self.slice(from, to)].iter().sum()
    }

    fn is_blank(&self, index: usize) -> bool {
        self.texts[index].chars().all(is_space)
    }

    fn next_visible(&self, cut: usize) -> Option<usize> {
        (cut..self.texts.len()).find(|&index| !self.is_blank(index))
    }

    /// 句末的切点里离目标最近的；下一块以小标题开头时，优先译文里紧跟着小标题的。一个句末都没有是 `None`。
    fn sentence_cut(&self, cursor: usize, limit: usize, target: f64, is_labelled: bool) -> Result<Option<usize>> {
        let mut cuts: Vec<usize> = (cursor + 1..=limit).filter(|&cut| self.is_sentence_end(cut)).collect();
        if is_labelled {
            let mut labelled = Vec::new();
            for &cut in &cuts {
                let head = self.texts[self.slice(cut, cut + 16)].concat();
                let label = regex!(r"^[一-鿿A-Za-z][一-鿿A-Za-z ]{0,11}[：:]");
                if label.match_(head.trim_start_matches(is_space))?.is_some() {
                    labelled.push(cut);
                }
            }
            if !labelled.is_empty() {
                cuts = labelled;
            }
        }
        let distance = |cut: usize| (self.cost(0, cut) - target).abs();
        Ok(cuts.into_iter().map(|cut| (cut, distance(cut))).min_by(|a, b| a.1.total_cmp(&b.1)).map(|(cut, _)| cut))
    }

    /// 前 `cut` 个记号是不是正好一句话。
    fn is_sentence_end(&self, cut: usize) -> bool {
        if self.next_visible(cut).is_some_and(|next| self.is_citation[next]) {
            return false;
        }
        let mut left = cut;
        while left > 0 {
            let index = left - 1;
            if !(self.is_citation[index] || (self.is_blank(index) && left < cut && self.is_citation[left])) {
                break;
            }
            left -= 1;
        }
        while left > 0 && self.texts[left - 1].chars().all(|char| CLOSERS.contains(char)) {
            left -= 1;
        }
        let Some(last) = left.checked_sub(1).map(|index| self.texts[index]) else { return false };
        // 英文句号后面是空白或结尾才算，`58.1`、`e.g` 不算。
        last.ends_with(['。', '！', '？'])
            || (last.ends_with(['.', '!', '?']) && (cut >= self.texts.len() || self.is_blank(cut)))
    }

    /// 目标附近最好的切点：离得近，又切在标点后面。
    fn nearest_cut(&self, cursor: usize, limit: usize, target: f64, spent: f64) -> usize {
        let mut anchor = cursor + 1;
        let mut cost = spent;
        while anchor < limit && cost < target {
            cost += self.costs[anchor - 1];
            anchor += 1;
        }
        let left = (cursor + 1).max(anchor.saturating_sub(36));
        let mut cost = self.cost(cursor, left);
        let mut best = (anchor, f64::INFINITY);
        for cut in left..=limit.min(anchor + 36) {
            if cut > left {
                cost += self.costs[cut - 1];
            }
            let score = (spent + cost - target).abs() + self.penalty(cut);
            if score < best.1 {
                best = (cut, score);
            }
        }
        best.0
    }

    /// 切在句末、分句标点后面减分，下一块以标点开头加分；分低的好。
    fn penalty(&self, cut: usize) -> f64 {
        let mut last = cut.checked_sub(1);
        while let Some(index) = last {
            if !(self.is_citation[index] || (self.is_blank(index) && index > 0 && self.is_citation[index - 1])) {
                break;
            }
            last = index.checked_sub(1);
        }
        let last = last.map_or("", |index| self.texts[index].trim_end_matches(is_space));
        let bonus = if last.ends_with(['。', '！', '？', '；', '.', '!', '?', ';']) {
            6.0
        } else if last.ends_with(['，', '、', '：', ',', ':']) {
            4.0
        } else {
            0.0
        };
        let is_bad_start = self.next_visible(cut).is_some_and(|next| {
            self.is_citation[next] || self.texts[next].starts_with(|char| "，。、；：！？）】」』,.;:!?)]}".contains(char))
        });
        if is_bad_start { 6.0 - bonus } else { -bonus }
    }
}

fn token_cost(token: &str) -> f64 {
    if token.chars().all(is_space) {
        0.2
    } else if token.starts_with('<') || token.starts_with("[[FORMULA_") {
        3.0
    } else if token.bytes().all(|byte| byte.is_ascii_alphanumeric() || b"_-./".contains(&byte)) {
        (token.len() as f64 * 0.55).max(1.0)
    } else {
        1.0
    }
}

fn text_cost(text: &str) -> Result<f64> {
    let token = regex!(r"<[futnvc]\d+-[0-9a-z]{3}/>|\[\[FORMULA_\d+]]|\s+|[A-Za-z0-9_\-./]+|[\u4e00-\u9fff]|.");
    let mut cost = 0.0;
    for found in token.finditer(text) {
        cost += token_cost(found?.as_str());
    }
    Ok(cost)
}
