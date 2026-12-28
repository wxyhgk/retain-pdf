//! OCR 认坏的字（替换字符 `�`）：原文 PDF 的文字层里同一处的字足够像，就换成文字层的。
use super::pdf::{Pdf, TextLine};
use super::sequence::SequenceMatcher;
use super::support::{self, child_object, max, min, Bbox};
use super::unicode::nfkc;
use crate::py::{self, Error, Py, Result};
use retainpdf_json::{object, Value};
use retainpdf_regex::regex;

const BAD: char = '\u{fffd}';

const GREEK: [(char, &str); 24] = [
    ('α', "alpha"),
    ('β', "beta"),
    ('γ', "gamma"),
    ('δ', "delta"),
    ('ε', "epsilon"),
    ('ζ', "zeta"),
    ('η', "eta"),
    ('θ', "theta"),
    ('ι', "iota"),
    ('κ', "kappa"),
    ('λ', "lambda"),
    ('μ', "mu"),
    ('ν', "nu"),
    ('ξ', "xi"),
    ('ο', "omicron"),
    ('π', "pi"),
    ('ρ', "rho"),
    ('σ', "sigma"),
    ('τ', "tau"),
    ('υ', "upsilon"),
    ('φ', "phi"),
    ('χ', "chi"),
    ('ψ', "psi"),
    ('ω', "omega"),
];
const SYMBOLS: [(char, &str); 6] =
    [('∈', "in"), ('≤', "le"), ('≥', "ge"), ('∞', "infty"), ('×', "times"), ('⋅', "cdot")];

fn command(char: char) -> Option<&'static str> {
    GREEK.iter().chain(&SYMBOLS).find(|(own, _)| *own == char).map(|(_, name)| *name)
}

fn tex(text: &str) -> String {
    let mut out = String::new();
    for char in nfkc(text).chars() {
        match command(char) {
            Some(name) => out.extend(["\\", name, " "]),
            None => out.push(char),
        }
    }
    out
}

/// 一行字：连着的数学字体、希腊字母包成 `$…$`，小一圈又偏上偏下的写成上下标。
fn line_text(line: &TextLine) -> Result<String> {
    let (mut out, mut math) = (String::new(), String::new());
    let mut in_math = false;
    let (mut baseline, mut size) = (0.0, 0.0);
    let flush = |math: &mut String, out: &mut String| {
        out.extend(["$", py::strip(math), "$"]);
        math.clear();
    };
    for span in &line.spans {
        let text = span.text();
        let is_math = text.chars().any(|char| ('\u{1d400}'..='\u{1d7ff}').contains(&char) || command(char).is_some());
        let goes_on = in_math
            && !py::strip(&text).is_empty()
            && regex!(r"[\d\s(),.\[\]+=−\-]+|[A-Z]{1,3}").fullmatch(&text)?.is_some();
        if !is_math && !goes_on {
            if std::mem::take(&mut in_math) {
                flush(&mut math, &mut out);
            }
            out.push_str(&text);
            continue;
        }
        let (y, small) = (span.origin[1], in_math && span.size < size * 0.85);
        if small && y > baseline + size * 0.1 {
            math.extend(["_{", &tex(&text), "}"]);
        } else if small && y < baseline - size * 0.1 {
            math.extend(["^{", &tex(&text), "}"]);
        } else {
            math.push_str(&tex(&text));
            if is_math {
                (baseline, size) = (y, span.size);
            }
        }
        in_math = true;
    }
    if in_math {
        flush(&mut math, &mut out);
    }
    Ok(py::strip(&out).to_owned())
}

/// 去掉空白后的每个字是不是「独立符号位置上的替换字符」。两边紧挨着都是英文字母时是单词中间的坏字
/// （`photore�sistors`），删掉就对；别处本来是一个独立的符号（变量、希腊字母）。
fn standalone_damage(original: &str) -> Vec<bool> {
    let chars: Vec<char> = original.chars().collect();
    let is_letter = |char: Option<&char>| char.is_some_and(char::is_ascii_alphabetic);
    let flag = |(at, char): (usize, &char)| {
        if *char != BAD {
            return false;
        }
        let left = chars[..at].iter().rfind(|char| **char != BAD);
        let right = chars[at..].iter().find(|char| **char != BAD);
        !(is_letter(left) && is_letter(right))
    };
    chars.iter().enumerate().filter(|(_, char)| !py::is_space(**char)).map(flag).collect()
}

/// 认出来的几截字，按先后都在文字层里，中间每处坏字对着至少一个字。
fn fits(damaged: &str, embedded: &str) -> bool {
    let mut parts = damaged.split(BAD).enumerate().filter(|(at, part)| *at == 0 || !part.is_empty()).map(|(_, part)| part);
    let Some(mut rest) = embedded.strip_prefix(parts.next().unwrap_or("")) else { return false };
    let skip_one = |text: &str| text.chars().next().map(char::len_utf8);
    let mut parts: Vec<&str> = parts.collect();
    let last = if damaged.ends_with(BAD) { Some("") } else { parts.pop() };
    for part in parts {
        let Some(found) = skip_one(rest).and_then(|from| Some(from + rest[from..].find(part)?)) else { return false };
        rest = &rest[found + part.len()..];
    }
    match last {
        Some(last) => skip_one(rest).is_some_and(|from| rest[from..].ends_with(last)),
        None => rest.is_empty(),
    }
}

/// 同上，后面还可以多出最多三个字母、数字。
fn fits_with_tail(damaged: &str, embedded: &str) -> bool {
    let tail = embedded.bytes().rev().take(3).take_while(u8::is_ascii_alphanumeric).count();
    (0..=tail).any(|count| fits(damaged, &embedded[..embedded.len() - count]))
}

/// 文字层里的这段字能不能拿来换。`original` 是 OCR 原文，另外两段去掉了空白。
fn is_same_text(original: &str, damaged: &str, embedded: &str) -> bool {
    // 短公式可能丢了大半符号：剩下的标点、运算符要全都对上。
    let total = support::width(damaged);
    let known = damaged.chars().filter(|char| *char != BAD).count();
    if known >= 8 {
        // OCR 还可能把最后的下标漏了。
        let mostly_lost = damaged.contains('=') && (total - known) * 2 > total;
        if fits(damaged, embedded) || (mostly_lost && fits_with_tail(damaged, &nfkc(embedded))) {
            return true;
        }
    }
    let matcher = SequenceMatcher::new(damaged, embedded);
    if matcher.ratio() < 0.8 {
        return false;
    }
    // 文字层里那个符号本来就没有时相似度照样很高（「设 � 为训练图像」对「设 为训练图像」），换过去等于把符号删掉。
    let standalone = standalone_damage(original);
    let lost = matcher.deleted().any(|range| standalone[range].contains(&true));
    !lost
}

fn compact(text: &str) -> String {
    text.chars().filter(|char| !py::is_space(*char)).collect()
}

/// 块里有没有替换字符；有就给出文字。
fn damaged_text(block: &Value) -> Result<Option<String>> {
    let is_bad = |item: &Value| item.as_str() == Some("\u{fffd}");
    match block.find("text")? {
        None => Ok(None),
        Some(Value::String(text)) => Ok(text.contains(BAD).then(|| text.to_string())),
        Some(odd @ (Value::Array(_) | Value::Object(_))) if py::items(odd)?.iter().any(is_bad) => {
            Err(Error::attribute(format!("'{}' object has no attribute 'split'", py::type_name(odd))))
        }
        Some(Value::Array(_) | Value::Object(_)) => Ok(None),
        Some(other) => {
            Err(Error::type_error(format!("argument of type '{}' is not iterable", py::type_name(other))))
        }
    }
}

/// 返回换了几块。坐标要已经是 PDF 的点；图片页、对不上的地方保留 OCR 的字。
pub fn recover_corrupted_pdf_text(document: &mut Value, pdf: &dyn Pdf) -> Result<usize> {
    let mut repaired = 0;
    if document.find("pages")?.is_some_and(Value::is_null) {
        return Err(Error::type_error("'NoneType' object is not iterable"));
    }
    for (index, page) in support::children_mut(document, "pages")?.iter_mut().enumerate().take(pdf.page_count()) {
        if page.find("blocks")?.is_some_and(Value::is_null) {
            return Err(Error::type_error("'NoneType' object is not iterable"));
        }
        for block in support::children_mut(page, "blocks")? {
            let Some(original) = damaged_text(block)? else { continue };
            let Some([x0, y0, x1, y1]) = support::bbox(support::item(block, "bbox")?)? else {
                return Err(Error::value("Rect: bad args"));
            };
            let region = [x0 - 1.0, y0 - 1.0, x1 + 1.0, y1 + 1.0];
            let lines: Vec<TextLine> = pdf.text(index, Some(region))?.into_iter().flat_map(|block| block.lines).collect();
            let texts: Vec<String> = lines.iter().map(|line| line.spans.iter().map(|span| span.text()).collect()).collect();
            let plain = texts.join(" ");
            if plain.is_empty() || plain.contains(BAD) || !is_same_text(&original, &compact(&original), &compact(&plain)) {
                continue;
            }
            replace(block, &lines)?;
            child_object(block, "metadata")?.insert("pdf_text_recovered", true);
            repaired += 1;
        }
    }
    Ok(repaired)
}

/// 取字时框往外放了 1 点，校验要求行框在块框里：收回来。
fn pull_in(bbox: &Bbox, container: &Value) -> Result<Value> {
    let Some([left, top, right, bottom]) = container.as_array().filter(|items| items.len() == 4) else {
        return Ok(support::value(bbox));
    };
    let [left, top, right, bottom] = [py::float(left)?, py::float(top)?, py::float(right)?, py::float(bottom)?];
    let clamp = |value: f64, low: f64, high: f64| min(max(value, low), high);
    let [x0, y0, x1, y1] = *bbox;
    Ok(support::value(&[
        clamp(x0, left, right),
        clamp(y0, top, bottom),
        clamp(x1, left, right),
        clamp(y1, top, bottom),
    ]))
}

/// 恢复的文字写回块上所有带文字的地方：翻译读的是 `content.text`，校验要求它和 `text` 一样。
fn replace(block: &mut Value, lines: &[TextLine]) -> Result<()> {
    let own = block.child("geometry")?.field("bbox")?;
    let container = if py::truthy(own) { own } else { block.field("bbox")? }.clone();
    let mut raw_type = String::new();
    for segment in block.children("segments")?.iter().filter(|segment| segment.as_object().is_some()) {
        if py::truthy(segment.field("raw_type")?) {
            raw_type = segment.text("raw_type")?.into_owned();
            break;
        }
    }
    if raw_type.is_empty() {
        raw_type.push_str("text");
    }
    let texts = lines.iter().map(line_text).collect::<Result<Vec<_>>>()?;
    let text = texts.join(" ");
    let (mut new_lines, mut segments, mut filled) = (Vec::new(), Vec::new(), Vec::new());
    for (line, line_text) in lines.iter().zip(&texts) {
        let bbox = pull_in(&line.bbox, &container)?;
        let span = object! {
            "type" => "text",
            "raw_type" => raw_type.as_str(),
            "text" => line_text.as_str(),
            "bbox" => bbox.clone(),
            "score" => 1.0,
        };
        if !line_text.is_empty() {
            let mut segment = span.clone();
            segment.object_mut()?.insert("bbox_precision", "line");
            segments.push(segment);
            filled.push(line_text.as_str());
        }
        new_lines.push(object! { "bbox" => bbox, "spans" => vec![span] });
    }
    let fields = block.object_mut()?;
    fields.insert("text", text.as_str());
    fields.insert("lines", new_lines);
    fields.insert("segments", segments);
    if let Some(content) = fields.get_mut("content").and_then(Value::as_object_mut) {
        content.insert("text", text);
        if filled.is_empty() {
            content.remove("line_texts");
        } else {
            content.insert("line_texts", filled);
        }
    }
    Ok(())
}
