//! 译文文件里的一块到底排什么字：用哪个字段的译文、要不要留原文、逐行排还是连着排。

use retainpdf_blocks::text_flow::{classify_text_flow, line_texts_from_lines, TEXT_FLOW_PRESERVE_LINES};
use retainpdf_blocks::Block;
use retainpdf_json::Value;
use retainpdf_py::{filled_lines, is_space, squeeze, strip, truthy, Py, Result};
use retainpdf_regex::{escape, regex, Flags, Regex};

use crate::tokens::{tokenize, Kind};

#[derive(Debug, Clone, Default, PartialEq)]
pub struct ItemText {
    /// 占位符没还原；空的就是不排，留着页面上原来的字。
    pub text: String,
    /// 目录、列表、术语表：每个换行都是真的。
    pub keep_lines: bool,
}

pub fn item_text(item: &Value) -> Result<ItemText> {
    if is_untranslated_formula(item)? {
        return Ok(ItemText::default());
    }
    let mut out = lay_lines(item, &translation(item)?)?;
    if out.text.is_empty() && renders_source(item)? {
        out.text = source(item)?;
    }
    // 人名、单位这种译文和原文一样的，不重画；目录条目和页码要重画，擦的时候它们会一起没
    let redraws = matches!(&*item.label("structure_role")?, "toc_entry" | "toc_page_label") || renders_source(item)?;
    if !redraws && squeeze(&source(item)?) == squeeze(&out.text) {
        return Ok(ItemText::default());
    }
    Ok(out)
}

/// 第一个有内容的字段。
fn first(item: &Value, keys: &[&str]) -> Result<String> {
    for key in keys {
        if truthy(item.field(key)?) {
            return item.trimmed(key);
        }
    }
    Ok(String::new())
}

fn is_group(item: &Value) -> Result<bool> {
    Ok(item.label("translation_unit_kind")? == "group")
}

/// 组里的块优先排自己那一段；几块一起翻、又没分开的才用整组的。
pub(crate) fn translation(item: &Value) -> Result<String> {
    let continues = !first(item, &["continuation_group", "continuation_group_id"])?.is_empty();
    if !is_group(item)? && !continues {
        return first(item, &["protected_translated_text", "translated_text", "translation_unit_protected_translated_text", "translation_unit_translated_text"]);
    }
    if continues || item.trimmed("translation_group_strategy")? == "aggregate_geometry" {
        let own = first(item, &["protected_translated_text", "translated_text"])?;
        if !own.is_empty() {
            return Ok(own);
        }
    }
    first(
        item,
        &[
            "translation_unit_protected_translated_text",
            "group_protected_translated_text",
            "protected_translated_text",
            "translation_unit_translated_text",
            "group_translated_text",
            "translated_text",
        ],
    )
}

fn source(item: &Value) -> Result<String> {
    if !is_group(item)? {
        return first(item, &["protected_source_text", "source_text", "translation_unit_protected_source_text", "translation_unit_source_text"]);
    }
    first(
        item,
        &[
            "translation_unit_protected_source_text",
            "group_protected_source_text",
            "protected_source_text",
            "translation_unit_source_text",
            "group_source_text",
            "source_text",
        ],
    )
}

fn should_translate(item: &Value) -> Result<bool> {
    Ok(item.find("should_translate")?.is_none_or(truthy))
}

fn skip_reason(item: &Value) -> Result<String> {
    Ok(first(item, &["skip_reason", "classification_label"])?.to_lowercase())
}

/// 不翻的独立公式：原样留在页面上。
fn is_untranslated_formula(item: &Value) -> Result<bool> {
    let source = source(item)?;
    if should_translate(item)? || source.is_empty() {
        return Ok(false);
    }
    if Block::of(item)?.class() == "formula" {
        return Ok(true);
    }
    if !matches!(&*skip_reason(item)?, "skip_display_formula" | "skip_model_keep_origin") {
        return Ok(false);
    }
    let tokens = tokenize(&source);
    let only_math = tokens.iter().all(|token| matches!(token.kind, Kind::Display | Kind::Inline | Kind::Placeholder | Kind::Space));
    Ok(only_math && tokens.iter().any(|token| token.kind == Kind::Display))
}

/// 没有译文时按原文重排：公式块，带公式或 LaTeX 命令的块。翻译失败的不算，那块原文还在页面上。
fn renders_source(item: &Value) -> Result<bool> {
    if is_untranslated_formula(item)? || item.trimmed("final_status")? == "failed" {
        return Ok(false);
    }
    if !should_translate(item)? && skip_reason(item)? == "skip_model_keep_origin" {
        return Ok(false);
    }
    let source = source(item)?;
    if source.is_empty() {
        return Ok(false);
    }
    let has_command = source.as_bytes().windows(2).any(|two| two[0] == b'\\' && two[1].is_ascii_alphabetic());
    Ok(has_command || Block::of(item)?.class() == "formula" || tokenize(&source).iter().any(|token| token.is_math()))
}

// ── 逐行排 ──────────────────────────────────────────────────────────────────

/// 图注有一行超过这么宽、这么多字，就连着排。
const CAPTION_LINE_UNITS: f64 = 52.0;
const CAPTION_LINE_CHARS: usize = 80;

fn lay_lines(item: &Value, text: &str) -> Result<ItemText> {
    let plain = |text: String| Ok(ItemText { text, keep_lines: false });
    if text.is_empty() {
        return plain(String::new());
    }
    let is_caption = Block::of(item)?.is_caption_like();
    let has_long_line = |lines: &[String]| lines.iter().any(|line| line.chars().count() > CAPTION_LINE_CHARS || units(line) > CAPTION_LINE_UNITS);
    let sources = source_lines(item)?;
    if text.contains('\n') {
        let lines: Vec<String> = filled_lines(text).map(str::to_owned).collect();
        if !(is_caption && has_long_line(&lines)) && has_line_structure(item, &sources)? {
            return Ok(ItemText { text: text.into(), keep_lines: true });
        }
        return plain(strip(&regex!(r"[ \t]*[\r\n]+[ \t]*").sub(" ", text)?).to_owned());
    }
    if is_caption && has_long_line(&sources) || !has_line_structure(item, &sources)? {
        return plain(text.into());
    }
    let lines = split_like(text, &sources)?;
    if lines.len() < 2 {
        return plain(text.into());
    }
    Ok(ItemText { text: lines.join("\n"), keep_lines: true })
}

fn source_lines(item: &Value) -> Result<Vec<String>> {
    if let Some(lines) = item.field("source_line_texts")?.as_array() {
        let lines = lines.iter().map(|line| strip(&retainpdf_py::str(line)).to_owned());
        return Ok(lines.filter(|line| !line.is_empty()).collect());
    }
    line_texts_from_lines(item.field("lines")?)
}

fn has_line_structure(item: &Value, sources: &[String]) -> Result<bool> {
    let role = first(item, &["semantic_role", "layout_role"])?.to_lowercase();
    let is_body = matches!(&*role, "body" | "abstract") && item.label("structure_role")? != "table_of_contents";
    if item.label("text_flow")? == TEXT_FLOW_PRESERVE_LINES && sources.len() >= 2 {
        return if is_body { is_list(sources) } else { Ok(true) };
    }
    if is_body {
        return Ok(false);
    }
    let text = if truthy(item.field("protected_source_text")?) { item.text("protected_source_text")? } else { item.text("source_text")? };
    Ok(classify_text_flow(&text, item.field("lines")?)? == TEXT_FLOW_PRESERVE_LINES)
}

/// 正文里只有每行都是列表项，或者都是很短的术语条目，才逐行排。
fn is_list(lines: &[String]) -> Result<bool> {
    let all = |pattern: &Regex| -> Result<bool> {
        for line in lines {
            if pattern.match_(line)?.is_none() {
                return Ok(false);
            }
        }
        Ok(true)
    };
    if all(regex!(r"\s*(?:(?:\d{1,4}|[A-Za-z])\s*[\.)、]|[-*•‣◦])\s+\S"))? {
        return Ok(true);
    }
    if !all(regex!(r"\s*(?:[A-Z][A-Z0-9-]{1,12}|[A-Z]\d{1,3}[A-Z]*)\s+\S"))? {
        return Ok(false);
    }
    let is_short = |line: &String| {
        let words = tokenize(line).iter().filter(|token| token.kind == Kind::Word).count();
        line.chars().count() <= 88 && !line.ends_with(['.', '!', '?', '。', '！', '？']) && words <= 9
    };
    Ok(lines.iter().all(is_short))
}

/// 大约几个汉字宽。
fn units(text: &str) -> f64 {
    pieces(text).iter().map(|piece| piece_units(piece)).sum()
}

/// 汉字、标点一个一段，西文按词，空白并在一起；换行不要。
fn pieces(text: &str) -> Vec<&str> {
    let mut out = Vec::new();
    for token in tokenize(text) {
        match token.kind {
            Kind::Space => out.extend(token.text.split('\n').filter(|blank| !blank.is_empty())),
            Kind::Placeholder => {
                // 占位符也拆开；头一个字符不是占位符的开头，剩下的照常切
                let head = token.text.chars().next().map_or(0, char::len_utf8);
                out.push(&token.text[..head]);
                out.extend(pieces(&token.text[head..]));
            }
            Kind::Display | Kind::Inline => {
                out.push("$");
                out.extend(pieces(&token.text[1..]));
            }
            _ => out.push(token.text),
        }
    }
    out
}

fn piece_units(piece: &str) -> f64 {
    let count = piece.chars().count() as f64;
    let Some(first) = piece.chars().next() else { return 0.0 };
    if piece.chars().all(is_space) {
        (count * 0.18).max(0.12)
    } else if first.is_ascii_alphanumeric() {
        (count * 0.55).max(0.8)
    } else if count > 1.0 {
        0.55
    } else if matches!(first, '\u{4e00}'..='\u{9fff}') {
        1.0
    } else if "，。！？；：、,.!?;:()[]{}<>《》“”‘’\"'".contains(first) {
        0.5
    } else {
        0.55
    }
}

/// 译文按原文各行的长短分成同样多行；原文每行都带编号的按编号分。
fn split_like(text: &str, sources: &[String]) -> Result<Vec<String>> {
    if let Some(lines) = split_at_markers(text, sources)? {
        return Ok(lines);
    }
    let weights: Vec<f64> = sources.iter().map(|line| units(line).max(1.0)).collect();
    let mut parts: Vec<&str> = Vec::new();
    for token in tokenize(text) {
        if token.is_math() { parts.push(token.text) } else { parts.extend(pieces(token.text)) }
    }
    let widths: Vec<f64> = parts.iter().map(|part| piece_units(part)).collect();
    let (total, all): (f64, f64) = (widths.iter().sum(), weights.iter().sum());
    let clean = |parts: &[&str]| squeeze(&parts.concat());
    let Some((_, leading)) = weights.split_last().filter(|_| total > 0.0) else { return Ok(vec![clean(&parts)]) };
    let (mut lines, mut start, mut at, mut width, mut wanted) = (Vec::new(), 0, 0, 0.0, 0.0);
    for weight in leading {
        wanted += weight;
        while at < parts.len() && width + widths[at] < total * (wanted / all) {
            width += widths[at];
            at += 1;
        }
        let mut end = at.min(parts.len()).max(start + 1);
        while end < parts.len() && parts[end].chars().all(is_space) {
            end += 1;
        }
        lines.push(clean(parts.get(start..end).unwrap_or_default()));
        start = end;
    }
    lines.push(clean(parts.get(start..).unwrap_or_default()));
    lines.retain(|line| !line.is_empty());
    Ok(lines)
}

/// 原文每行开头都是「1.」「a)」这样递增的编号，译文里又都找得到，就在编号处分。
fn split_at_markers(text: &str, sources: &[String]) -> Result<Option<Vec<String>>> {
    if sources.len() < 2 {
        return Ok(None);
    }
    let (mut starts, mut last) = (Vec::new(), None);
    for line in sources {
        let Some(found) = regex!(r"\s*(\d{1,4}|[A-Za-z])\s*([\.)、])\s+").match_(line)? else { return Ok(None) };
        let (body, suffix) = (found.group(1).unwrap_or_default(), found.group(2).unwrap_or_default());
        let first = body.chars().next().unwrap_or_default();
        let (kind, number) = match first {
            'a'..='z' => ('a', u32::from(first)),
            'A'..='Z' => ('A', u32::from(first)),
            _ => ('0', body.chars().filter_map(retainpdf_py::digit).fold(0, |all, digit| all * 10 + u32::from(digit))),
        };
        if last.is_some_and(|(other, end, before)| (other, end) != (kind, suffix) || before >= number) {
            return Ok(None);
        }
        last = Some((kind, suffix, number));
        let marker: Vec<String> = body.chars().chain(suffix.chars()).map(|char| escape(char.encode_utf8(&mut [0; 4]))).collect();
        let marker = Regex::new(&format!(r"(?<!\S){}\s+", marker.join(r"\s*")), Flags::NONE)?;
        let Some(found) = marker.search(text)? else { return Ok(None) };
        starts.push(found.start());
    }
    if !starts.is_sorted() || text[..starts[0]].chars().count() > 2 {
        return Ok(None);
    }
    let ends = starts.iter().skip(1).copied().chain([text.len()]);
    let lines: Vec<String> = starts.iter().zip(ends).map(|(start, end)| strip(&text[*start..end]).to_owned()).collect();
    Ok(lines.iter().all(|line| !line.is_empty()).then_some(lines))
}
