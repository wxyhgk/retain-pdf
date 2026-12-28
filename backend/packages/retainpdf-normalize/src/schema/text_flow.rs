//! 一块文字是连着排的，还是要保留原来的分行（目录、列表、一行一条的短句）。
use crate::py::{digit, filled_lines, float, is_space, squeeze, strip, truthy, Py, Result};
use retainpdf_json::Value;
use retainpdf_regex::{regex, Flags};

pub const TEXT_FLOW_PRESERVE_LINES: &str = "preserve_lines";
pub const TEXT_FLOW_FLOW: &str = "flow";

/// 一行的文字：字符串、带 `text` 的，或者把 `spans` 拼起来。
pub fn line_text(line: &Value) -> Result<String> {
    if let Some(text) = line.as_str() {
        return Ok(squeeze(text));
    }
    if line.as_object().is_none() {
        return Ok(String::new());
    }
    let explicit = squeeze(&line.text("text")?);
    if !explicit.is_empty() {
        return Ok(explicit);
    }
    let spans = [line.field("spans")?, line.field("segments")?].into_iter().find(|spans| truthy(spans));
    let mut out = String::new();
    for span in spans.and_then(Value::as_array).unwrap_or_default() {
        if span.as_object().is_none() {
            continue;
        }
        let content = if truthy(span.field("content")?) { span.text("content")? } else { span.text("text")? };
        out.push(' ');
        out.push_str(&content);
    }
    Ok(squeeze(&out))
}

pub fn line_texts_from_lines(lines: &Value) -> Result<Vec<String>> {
    let mut out = Vec::new();
    for line in lines.as_array().unwrap_or_default() {
        let text = line_text(line)?;
        if !text.is_empty() {
            out.push(text);
        }
    }
    Ok(out)
}

/// `[line.strip() …]` 有两行以上就用它，不然看 `lines`。
pub fn explicit_or_line_texts(text: &str, lines: &Value) -> Result<Vec<String>> {
    let explicit: Vec<String> = filled_lines(text).map(str::to_owned).collect();
    if explicit.len() >= 2 {
        Ok(explicit)
    } else {
        line_texts_from_lines(lines)
    }
}

fn line_bboxes(lines: &Value) -> Vec<[f64; 4]> {
    let bbox = |line: &Value| -> Option<[f64; 4]> {
        let values = line.get("bbox")?.as_array()?;
        let numbers: Vec<f64> = values.iter().map(|value| float(value).ok()).collect::<Option<_>>()?;
        numbers.try_into().ok()
    };
    lines.as_array().unwrap_or_default().iter().filter_map(bbox).collect()
}

/// Python 的 `max(a, b)`：`b` 更大才换，所以有 NaN 时留前一个。
fn max(a: f64, b: f64) -> f64 {
    if b > a {
        b
    } else {
        a
    }
}

fn largest(values: impl Iterator<Item = f64>) -> f64 {
    values.reduce(max).unwrap_or(0.0)
}

/// `sorted(values)[len(values) // 2]`
fn upper_median(values: &[f64]) -> Result<f64> {
    let mut sorted = values.to_vec();
    crate::py::sort(&mut sorted, |a, b| Ok(a < b))?;
    Ok(sorted[sorted.len() / 2])
}

/// 左边对齐、行距均匀。
pub fn line_geometry_is_regular(lines: &Value) -> Result<bool> {
    let bboxes = line_bboxes(lines);
    if bboxes.len() < 4 {
        return Ok(false);
    }
    let heights: Vec<f64> = bboxes.iter().map(|bbox| max(0.0, bbox[3] - bbox[1])).collect();
    let pitches: Vec<f64> =
        bboxes.windows(2).filter(|pair| pair[1][1] > pair[0][1]).map(|pair| pair[1][1] - pair[0][1]).collect();
    if pitches.is_empty() {
        return Ok(false);
    }
    let (height, pitch) = (upper_median(&heights)?, upper_median(&pitches)?);
    if height <= 0.0 || pitch <= 0.0 {
        return Ok(false);
    }
    let aligned = largest(bboxes.iter().map(|bbox| (bbox[0] - bboxes[0][0]).abs())) <= max(3.0, height * 0.4);
    let regular = largest(pitches.iter().map(|value| (value - pitch).abs())) <= max(3.0, pitch * 0.18);
    Ok(aligned && regular)
}

/// `1. `、`a) ` 或者 `• ` 开头，后面有字。
fn is_marked(line: &str) -> bool {
    let line = line.trim_start_matches(is_space);
    let after_marker = |rest: &str| {
        let rest_trimmed = rest.trim_start_matches(is_space);
        rest_trimmed.len() < rest.len() && !rest_trimmed.is_empty()
    };
    if let Some(rest) = line.strip_prefix(['-', '*', '•', '‣', '◦']) {
        return after_marker(rest);
    }
    let digits: usize = line.chars().take_while(|char| digit(*char).is_some()).map(char::len_utf8).sum();
    let count = line[..digits].chars().count();
    let rest = match count {
        0 => match line.strip_prefix(|char: char| char.is_ascii_alphabetic()) {
            Some(rest) => rest,
            None => return false,
        },
        1..=4 => &line[digits..],
        _ => return false,
    };
    rest.trim_start_matches(is_space).strip_prefix(['.', ')', '、']).is_some_and(after_marker)
}

/// 六成以上的行带编号或圆点。
fn mostly_marked<T: AsRef<str>>(lines: &[T]) -> bool {
    let marked = lines.iter().filter(|line| is_marked(line.as_ref())).count();
    !lines.is_empty() && marked as f64 / lines.len() as f64 >= 0.6
}

pub fn looks_like_preserved_line_flow(text: &str, lines: &Value) -> Result<bool> {
    if strip(text).is_empty() {
        return Ok(false);
    }
    let explicit: Vec<&str> = filled_lines(text).collect();
    if explicit.len() >= 3 && mostly_marked(&explicit) {
        return Ok(true);
    }
    let texts = line_texts_from_lines(lines)?;
    if texts.len() < 6 || !line_geometry_is_regular(lines)? {
        return Ok(false);
    }
    let sentence_end = regex!(r"[.!?。！？]\s*$");
    let soft_end = regex!(
        r"(?:[-,，;；:]|(?:\b(?:and|or|of|for|to|in|on|with|the|a|an)\b))\s*$",
        Flags::IGNORECASE
    );
    let (mut sentence_ends, mut soft_ends, mut word_count) = (0, 0, 0);
    for line in &texts[..texts.len() - 1] {
        sentence_ends += usize::from(sentence_end.search(line)?.is_some());
        soft_ends += usize::from(soft_end.search(line)?.is_some());
    }
    for line in &texts {
        word_count += regex!(r"[A-Za-z0-9]+(?:[-'][A-Za-z0-9]+)*").findall(line)?.len();
    }
    Ok(sentence_ends <= (texts.len() / 8).max(1)
        && soft_ends <= (texts.len() / 4).max(3)
        && word_count as f64 / texts.len() as f64 <= 9.5)
}

pub fn looks_like_structured_line_flow(text: &str, lines: &Value) -> Result<bool> {
    let texts = explicit_or_line_texts(text, lines)?;
    if texts.len() < 3 {
        return Ok(false);
    }
    Ok(mostly_marked(&texts) || looks_like_preserved_line_flow(text, lines)?)
}

pub fn classify_text_flow(text: &str, lines: &Value) -> Result<&'static str> {
    Ok(if looks_like_structured_line_flow(text, lines)? { TEXT_FLOW_PRESERVE_LINES } else { TEXT_FLOW_FLOW })
}

pub fn classify_text_flow_for_role(
    text: &str, lines: &Value, semantic_role: &str, structure_role: &str,
) -> Result<&'static str> {
    if strip(structure_role).to_lowercase() == "table_of_contents" {
        return Ok(TEXT_FLOW_PRESERVE_LINES);
    }
    let structured = looks_like_structured_line_flow(text, lines)?;
    let bodylike = matches!(strip(semantic_role).to_lowercase().as_str(), "body" | "abstract");
    if structured || (!bodylike && filled_lines(text).count() >= 3) {
        Ok(TEXT_FLOW_PRESERVE_LINES)
    } else {
        Ok(TEXT_FLOW_FLOW)
    }
}
