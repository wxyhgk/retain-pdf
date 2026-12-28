//! 按原文长什么样，决定走哪条路、翻不成时能不能退回原文。
use retainpdf_blocks::Block;
use retainpdf_json::Value;
use retainpdf_model_client::Limits;
use retainpdf_py::{squeeze, strip, truthy, unicode, Py, Result};
use retainpdf_regex::{regex, Flags};
use retainpdf_translation_core::item::{is_group_unit_id, source_text};
use retainpdf_translation_core::placeholders::{placeholder_sequence, strip_placeholders};
use retainpdf_translation_core::text_rules::{
    looks_like_code_literal, looks_like_hard_nontranslatable_metadata, looks_like_url_fragment,
};
use retainpdf_translation_services::validation::{must_translate, unit_source_text};
use std::collections::HashSet;

use crate::canonicalize::is_kept;
use crate::outcome::protected_source;
use crate::placeholders::{formula_count, has_formulas};

fn is_cjk(char: char) -> bool {
    matches!(char, '\u{3400}'..='\u{4dbf}' | '\u{4e00}'..='\u{9fff}')
}

pub fn cjk_count(text: &str) -> usize {
    text.chars().filter(|char| is_cjk(*char)).count()
}

fn english_words(text: &str) -> Result<Vec<Vec<&str>>> {
    Ok(regex!(r"[A-Za-z]+(?:[-'][A-Za-z]+)?", Flags::NONE).findall(text)?)
}

fn size(text: &str) -> usize {
    text.chars().count()
}

/// 接续组，或者组里的一块。
pub fn is_continued(item: &Value) -> Result<bool> {
    Ok(is_group_unit_id(&item.text("item_id")?)
        || is_group_unit_id(&item.text("translation_unit_id")?)
        || !item.trimmed("continuation_group")?.is_empty())
}

pub fn is_long(item: &Value) -> Result<bool> {
    Ok(size(&squeeze(&source_text(item)?)) >= 800)
}

/// 回了空译文时，原文只是个很短的标记，留着就行。
pub fn keeps_when_empty(item: &Value) -> Result<bool> {
    if looks_like_hard_nontranslatable_metadata(item)? {
        return Ok(true);
    }
    let text = squeeze(protected_source(item)?);
    if text.is_empty() || size(&text) > 4 || !text.chars().filter(|char| *char != ' ').all(unicode::is_alnum) {
        return Ok(false);
    }
    let block = Block::of(item)?;
    Ok(block.is_caption_like() || (block.policy_translate() == Some(false) && item.label("layout_zone")? == "non_flow"))
}

/// 正文本来就是中文。
pub fn is_cjk_body(item: &Value) -> Result<bool> {
    let block = Block::of(item)?;
    if block.kind() != "text" || !block.is_bodylike() {
        return Ok(false);
    }
    let text = squeeze(unit_source_text(item)?);
    let cjk = cjk_count(&text);
    let latin = text.chars().filter(char::is_ascii_alphabetic).count();
    Ok(size(&text) >= 16 && cjk >= 10.max(latin * 2).max(english_words(&text)?.len() * 2))
}

pub fn keeps_on_shell(item: &Value) -> Result<bool> {
    Ok(is_cjk_body(item)? || is_continued(item)? || !must_translate(item)?)
}

/// 查不过但看着是中文，接续组就收下，好过整段没译文。
pub fn is_acceptable(item: &Value, translated: &str) -> Result<bool> {
    let text = strip(translated);
    let cjk = cjk_count(text);
    if cjk < 8 || (text.starts_with('{') && text.contains("translated_text")) {
        return Ok(false);
    }
    let source_words = english_words(protected_source(item)?)?.len();
    let words = english_words(text)?.len();
    Ok(!(words as f64 >= (source_words as f64 * 0.7).max(16.0) && cjk < words))
}

/// 占位符多，先用带标签的写法。
pub fn prefers_tags(item: &Value) -> Result<bool> {
    Ok(has_formulas(item)? && !is_continued(item)? && placeholder_sequence(protected_source(item)?)?.len() >= 8)
}

/// 没有公式、不是接续段的文字，标题和短句也算：一块一问的话，每次都要重发两千多 token 的规则。
/// 没翻好的那几块会拆出来单问。
pub fn is_batchable(item: &Value, limits: &Limits) -> Result<bool> {
    let block = Block::of(item)?;
    if is_continued(item)? || block.kind() != "text" || !block.is_textual() {
        return Ok(false);
    }
    for key in ["formula_map", "translation_unit_formula_map", "group_formula_map"] {
        if truthy(item.field(key)?) {
            return Ok(false);
        }
    }
    let source = protected_source(item)?;
    Ok(!strip(source).is_empty()
        && !has_formulas(item)?
        && placeholder_sequence(source)?.len() <= limits.batch_max_placeholders
        && size(&squeeze(&strip_placeholders(source)?)) <= limits.batch_max_chars)
}

/// 公式太多、要先拆小的块。
pub fn is_heavy(item: &Value) -> Result<bool> {
    let source = protected_source(item)?;
    let (count, chars) = (formula_count(source)?, size(source));
    Ok(count >= Limits::default().formula_segments && (count >= 24 || (chars >= 1200 && count as f64 / chars as f64 >= 0.016)))
}

// ── 拆句子 ──────────────────────────────────────────────────────────────────

pub fn sentences(text: &str) -> Result<Vec<String>> {
    let parts = regex!(r"(?<=[.!?;:])\s+", Flags::NONE).split(text, 0)?;
    Ok(parts.into_iter().flatten().map(strip).filter(|part| !part.is_empty()).map(String::from).collect())
}

/// 没有句号可拆时按词数拆；行内公式算一个词，不从中间断开。
pub fn chunks(text: &str, words: usize) -> Result<Vec<String>> {
    let token = regex!(r"(?<!\\)\$(?:\\.|[^$\\\n])+(?<!\\)\$|\S+", Flags::NONE);
    let tokens: Vec<&str> = if text.contains('$') {
        token.findall(text)?.into_iter().map(|found| found[0]).collect()
    } else {
        retainpdf_py::words(text).collect()
    };
    if tokens.len() <= words {
        return Ok([strip(text)].into_iter().filter(|text| !text.is_empty()).map(String::from).collect());
    }
    Ok(tokens.chunks(words).map(|chunk| strip(&chunk.join(" ")).into()).collect())
}

/// 句子攒成段，`is_full` 说再放一句会不会超。
pub fn pack(sentences: Vec<String>, is_full: impl Fn(&[String], &str) -> Result<bool>) -> Result<Vec<String>> {
    let (mut packed, mut current) = (Vec::new(), Vec::new());
    for sentence in sentences {
        if !current.is_empty() && is_full(&current, &sentence)? {
            packed.push(current.join(" "));
            current.clear();
        }
        current.push(sentence);
    }
    if !current.is_empty() {
        packed.push(current.join(" "));
    }
    Ok(packed)
}

// ── 要带着提示重翻的 ────────────────────────────────────────────────────────

/// 模型把原文原样交回、被当成保留原文，可原文里明明有要翻的英文。
pub fn is_echo(item: &Value, payload: &Value) -> Result<bool> {
    let block = Block::of(item)?;
    if !is_kept(payload) || block.kind() != "text" || block.is_reference_entry_or_legacy()? {
        return Ok(false);
    }
    let source = strip_placeholders(unit_source_text(item)?)?;
    let source = regex!(r"\$[^$]*\$", Flags::NONE).sub(" ", &source)?;
    let source = strip(&source);
    if source.is_empty() || looks_like_code_literal(source)? || looks_like_url_fragment(source)? {
        return Ok(false);
    }
    // DFT、NMR 这类缩写不算英文单词
    Ok(regex!(r"\b(?:[A-Za-z][a-z]{2,}|[A-Z]{4,})\b", Flags::NONE).search(source)?.is_some())
}

/// 译文像是漏了后半段时，后半段里没出现的引用；没漏是空的。
///
/// 译文比原文短本来就正常，光看长度抓不到，所以看引用：最后一个译到的引用之后，原文还剩一大截，
/// 里面的引用一个都没出现。
pub fn lost_citations(item: &Value, payload: &Value) -> Result<Vec<String>> {
    let source = unit_source_text(item)?;
    let translated = payload.text("translated_text")?;
    let (chars, limit) = (size(source), size(source) as f64 * 0.35);
    if is_kept(payload) || Block::of(item)?.kind() != "text" || chars < 600 || translated.is_empty() || size(&translated) as f64 > limit {
        return Ok(Vec::new());
    }
    let present = numbers_in(&translated)?;
    let digits = regex!(r"\d+", Flags::NONE);
    let (mut tail, mut missing) = (0, Vec::new());
    for found in regex!(r"\[\s*(\d{1,4}(?:\s*[,，、\-‐-—−]\s*\d{1,4})*)\s*\]", Flags::NONE).finditer(source) {
        let found = found?;
        if digits.findall(found.group(1).unwrap_or(""))?.iter().any(|number| present.contains(number[0])) {
            tail = found.end();
            missing.clear();
        } else {
            missing.push(found.as_str().to_owned());
        }
    }
    let is_lost = missing.iter().collect::<HashSet<_>>().len() >= 2 && size(&source[tail..]) as f64 >= chars as f64 * 0.2;
    Ok(if is_lost { missing } else { Vec::new() })
}

/// 几块并在一起问，译文像是别的块的：原文里的命令名、开关名一个都没留下，冒出原文没有的命令名，或者比英文原文还长一截。
pub fn is_misplaced(item: &Value, payload: &Value) -> Result<bool> {
    let (source, translated) = (unit_source_text(item)?, payload.text("translated_text")?);
    if is_kept(payload) || translated.is_empty() {
        return Ok(false);
    }
    let (wanted, got) = (names_in(source)?, names_in(&translated)?);
    let (source, translated) = (source.to_lowercase(), translated.to_lowercase());
    let has_lost_all = wanted.len() >= 2 && !wanted.iter().any(|name| translated.contains(name));
    // 「此段与 p070-b000 为同一句，已并入上一块」这种话，说的是块号
    let block_id = regex!(r"\bp\d{3,}-b\d{3,}\b", Flags::NONE);
    if block_id.search(&translated)?.is_some() && block_id.search(&source)?.is_none() {
        return Ok(true);
    }
    let is_foreign = got.iter().any(|name| name.contains('_') && !source.contains(name));
    Ok(has_lost_all || is_foreign || (cjk_count(&source) == 0 && size(&translated) > size(&source) + 12))
}

/// `set_iddq_checks` 这样的命令名、`-edt` 这样的开关名（不带横线），小写。公式不算。
fn names_in(text: &str) -> Result<HashSet<String>> {
    let text = regex!(r"\$[^$]*\$", Flags::NONE).sub(" ", text)?;
    let names = regex!(r"(?<!\w)[-‐‑]([A-Za-z]\w+)|\b([A-Za-z][A-Za-z0-9]*_[A-Za-z0-9_]*[A-Za-z0-9])", Flags::NONE).findall(&text)?;
    Ok(names.into_iter().flatten().filter(|name| !name.is_empty()).map(str::to_lowercase).collect())
}

/// 译文里出现过的编号，什么写法都算；区间里的也算。
fn numbers_in(text: &str) -> Result<HashSet<String>> {
    let plain = unicode::nfkc(text);
    let mut numbers: HashSet<String> =
        regex!(r"\d+", Flags::NONE).findall(&plain)?.into_iter().map(|found| found[0].into()).collect();
    let value = |text: &str| text.chars().filter_map(retainpdf_py::digit).fold(0i64, |value, digit| value * 10 + i64::from(digit));
    for range in regex!(r"(\d{1,4})\s*[\-‐-—−~]\s*(\d{1,4})", Flags::NONE).findall(&plain)? {
        let (first, last) = (value(range[0]), value(range[1]));
        if (1..=50).contains(&(last - first)) {
            numbers.extend((first..=last).map(|number| number.to_string()));
        }
    }
    Ok(numbers)
}

/// 风格提示里多加一句，重翻用。
pub fn with_hint(item: &Value, hint: &str) -> Result<Value> {
    let mut item = item.clone();
    let old = item.trimmed("translation_style_hint")?.to_string();
    item.set("translation_style_hint", if old.is_empty() { hint.into() } else { format!("{old}\n{hint}") })?;
    Ok(item)
}

/// 整块换成另一段原文，去翻其中一截。
pub fn with_source(item: &Value, source: &str) -> Result<Value> {
    let mut item = item.clone();
    item.set("translation_unit_protected_source_text", source)?;
    item.set("protected_source_text", source)?;
    Ok(item)
}

#[cfg(test)]
mod tests {
    use super::*;
    use retainpdf_json::object;

    #[test]
    fn notices_a_translation_that_belongs_to_another_block() {
        let is_misplaced = |source: &str, translated: &str| {
            let item = object! { "item_id" => "a", "protected_source_text" => source, "source_text" => source };
            is_misplaced(&item, &object! { "decision" => "translate", "translated_text" => translated }).unwrap()
        };
        let context = "Context: dft -edt, patterns -scan, patterns -scan_diagnosis";
        assert!(is_misplaced(context, "用于指定在创建或选择检测 IDDQ 故障的图样时所使用的限制条件和约束。"));
        assert!(is_misplaced("See the command for details of this check.", "详见 set_iddq_checks 命令。"));
        assert!(is_misplaced("Default handling.", "◦可选开关，指定使用工具内部图样集，这是默认设置。只有在保存图样时才起作用。"));
        assert!(!is_misplaced(context, "上下文：dft -edt, patterns -scan, patterns -scan_diagnosis"));
        assert!(!is_misplaced("Use '‑stuck 0' or ‑rise to simulate it.", "使用“-stuck 0”或 -rise 进行仿真。"));
        assert!(is_misplaced("beginning of the test, if one exists, or through the end.", "（此段与 p070-b002 为同一句，已合并。）"));
        assert!(!is_misplaced("Error", "错误（Error）"));
        assert!(!is_misplaced("where $x_1$ is the state of the system", "其中 $x_1$ 是系统的状态"));
    }

    fn block(source: &str) -> Value {
        object! { "item_id" => "a", "block_type" => "text", "metadata" => object! { "structure_role" => "body" }, "protected_source_text" => source }
    }

    #[test]
    fn asks_again_only_when_english_words_came_back() {
        let kept = object! { "decision" => "keep_origin", "translated_text" => "" };
        for text in ["DFT", "B3LYP/6-31G*", "https://example.org/data", "$ \\mu_x $", "(8.94)"] {
            assert!(!is_echo(&block(text), &kept).unwrap(), "{text}");
        }
        for text in ["EXAMPLE", "We have", "First angle", "Matrix Form of the Roothaan Equations"] {
            assert!(is_echo(&block(text), &kept).unwrap(), "{text}");
        }
        assert!(!is_echo(&block("We have"), &object! { "decision" => "translate", "translated_text" => "我们有" }).unwrap());
    }

    #[test]
    fn sees_a_lost_half_by_its_citations() {
        let first = "The first methods were slow and needed a large amount of material for every single run [1-3]. ".repeat(5);
        let later = "Later work removed that limit with a small flow cell and a much shorter reaction time [6,7]. ".repeat(3);
        let third = "A second group reached the same result with a simple lamp and no special equipment at all [8]. ".repeat(3);
        let half = "最早的方法很慢，每次实验都要用掉大量原料[1-3]。".repeat(5);
        let lost = |source: &str, text: &str| lost_citations(&block(source), &object! { "decision" => "translate", "translated_text" => text }).unwrap();
        let source = [&*first, &later, &third].concat();
        assert_eq!(lost(&source, &half), ["[6,7]", "[6,7]", "[6,7]", "[8]", "[8]", "[8]"]);
        // 编号换了写法、写成区间也算译了
        assert!(lost(&source, &format!("{half}后来的工作$^{{6,7}}$，另一组〔8〕。")).is_empty());
        let apart = format!("{}[3], [4], [5], [6].", "The modules in one string carry the same output current in every case we looked at. ".repeat(10));
        assert!(lost(&apart, "各模块串联，输出电流相同³⁻⁶。").is_empty());
        assert_eq!(lost(&apart, "各模块串联，输出电流相同。"), ["[3]", "[4]", "[5]", "[6]"]);
        // 只少一处、短段落、没有引用的不管
        assert!(lost(&[&*first, &later].concat(), &half).is_empty());
        assert!(lost("Short text [1] and [2].", "短文。").is_empty());
        assert!(lost(&"Plain words without any marks at all. ".repeat(30), &half).is_empty());
    }
}
