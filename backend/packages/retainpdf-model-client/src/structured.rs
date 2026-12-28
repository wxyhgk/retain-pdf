//! 从模型的回答里取 JSON：带代码块、弯引号、少括号、公式反斜杠没转义、多逗号，能救的都救。
use crate::error::{Error, Result};
use retainpdf_json::{parse, Object, Value};
use retainpdf_py::{self as py, lines, str as py_str, str_or_empty, strip, truthy, Py};
use retainpdf_regex::{escape, regex, Flags, Regex};

const DOTALL: Flags = Flags::DOTALL;

/// 回答里的那个 JSON 对象。
pub fn extract_json_text(content: &str) -> Result<String> {
    let mut text = strip(content).to_owned();
    if text.starts_with("```") {
        let mut lines: Vec<_> = lines(&text).skip(1).collect();
        if lines.last().is_some_and(|line| line.starts_with("```")) {
            lines.pop();
        }
        text = strip(&lines.join("\n")).to_owned();
    }
    // 先原样试：合法 JSON 的字符串里本来就可能有弯引号和全角冒号，一律替换会把好的改坏
    let loose = loose_json(&text);
    if !is_missing_braces(&loose) {
        if let Some(object) = outer_object(&text) {
            if parse(object).is_ok() || parse(&escape_latex_backslashes(object)).is_ok() {
                return Ok(object.to_owned());
            }
        }
    }
    let loose = if is_missing_braces(&loose) { format!("{{{loose}}}") } else { loose };
    outer_object(&loose).map(str::to_owned).ok_or_else(|| Error::value("Model response does not contain a JSON object."))
}

/// 弯引号、全角冒号换成 JSON 的。
fn loose_json(text: &str) -> String {
    let char = |char| match char {
        '“' | '”' | '„' | '‟' | '‘' | '’' | '‚' | '‛' => '"',
        '：' => ':',
        char => char,
    };
    strip(&strip(text).chars().map(char).collect::<String>()).to_owned()
}

/// 漏了最外层花括号，直接从 `"translations":` 写起。
fn is_missing_braces(text: &str) -> bool {
    regex!(r#"^\s*"translations"\s*:"#).search(text).is_ok_and(|found| found.is_some())
}

fn outer_object(text: &str) -> Option<&str> {
    let (start, end) = (text.find('{')?, text.rfind('}')?);
    (start < end).then(|| &text[start..=end])
}

/// 单块的译文。带标签的、JSON 的都认；都不是就当整段是译文，像是协议写坏了的报错。
pub fn extract_single_translation(content: &str, item_id: &str) -> Result<String> {
    let text = strip(content);
    if text.is_empty() {
        return Ok(String::new());
    }
    let pattern = regex!(
        r"<<<ITEM\s+item_id=(?P<item_id>[^\s>]+)(?:\s+decision=(?P<decision>[A-Za-z_-]+))?\s*>>>\s*(?P<content>.*?)\s*<<<END>>>",
        DOTALL
    );
    let blocks = pattern.finditer(text).collect::<std::result::Result<Vec<_>, _>>().map_err(py::Error::from)?;
    let named = blocks.iter().find(|block| block.name("item_id").map(strip) == Some(item_id));
    let only = if blocks.len() == 1 { blocks.first() } else { None };
    if let Some(block) = named.or(only) {
        return Ok(strip(block.name("content").unwrap_or_default()).to_owned());
    }
    let payload = match extract_json_text(text).and_then(|json| Ok(parse(&json).map_err(py::Error::from)?)) {
        Ok(payload) => payload,
        Err(error) => {
            let is_protocol = regex!(r"(translated_text|translations|item_id|decision|```json|<<<ITEM)", Flags::IGNORECASE)
                .search(text)
                .map_err(py::Error::from)?;
            return if is_protocol.is_some() { Err(error) } else { Ok(text.to_owned()) };
        }
    };
    if payload.get("translated_text").is_some() {
        return Ok(unwrap_translation_shell(&payload.trimmed("translated_text")?, item_id));
    }
    let empty = Vec::new();
    let translations = match payload.get("translations") {
        None => &empty[..],
        Some(Value::Array(translations)) => translations,
        Some(_) => return Ok(text.to_owned()),
    };
    for item in translations {
        if item.trimmed("item_id")? == item_id {
            return Ok(unwrap_translation_shell(&item.trimmed("translated_text")?, item_id));
        }
    }
    match translations {
        [only] => Ok(unwrap_translation_shell(&only.trimmed("translated_text")?, item_id)),
        _ => Ok(text.to_owned()),
    }
}

/// 译文外面又套了一层 JSON 的剥掉，最多三层。
pub fn unwrap_translation_shell(text: &str, item_id: &str) -> String {
    let mut current = strip(text).to_owned();
    for _ in 0..3 {
        if !current.contains("translated_text") || !current.contains('{') {
            break;
        }
        let Some(payload) = extract_json_text(&current).ok().and_then(|json| parse(&json).ok()) else { break };
        let shell = if payload.get("translated_text").is_some() {
            &payload
        } else {
            let translations = payload["translations"].as_array().unwrap_or_default();
            let is_ours = |item: &&Value| {
                !item_id.is_empty() && item.as_object().is_some() && strip(&str_or_empty(&item["item_id"])) == item_id
            };
            match (translations.iter().find(is_ours), translations) {
                (Some(item), _) => item,
                (None, [only]) if only.as_object().is_some() => only,
                _ => break,
            }
        };
        let next = strip(&str_or_empty(&shell["translated_text"])).to_owned();
        if next == current {
            break;
        }
        current = next;
    }
    current
}

/// 模型漏转义的 LaTeX 反斜杠补成 `\\`。
///
/// `\beta`、`\frac`、`\nu`、`\rho`、`\theta` 恰好以 JSON 的转义开头，不补会悄悄变成退格、换行；`\alpha` 之类直接解析失败。
/// 所以 `\b \f \n \r \t` 后面紧跟小写字母的当成公式。代价是换行后直接接小写英文的会得到字面的 `\nthe`。
pub fn escape_latex_backslashes(text: &str) -> String {
    let mut out = String::with_capacity(text.len());
    let mut rest = text;
    while let Some(at) = rest.find('\\') {
        out += &rest[..at];
        rest = &rest[at..];
        let next = rest.as_bytes().get(1).copied().unwrap_or(0);
        let width = match next {
            b'"' | b'\\' | b'/' => 2,
            b'u' if rest.as_bytes().get(2..6).is_some_and(|hex| hex.iter().all(u8::is_ascii_hexdigit)) => 6,
            b'b' | b'f' | b'n' | b'r' | b't' if !rest.as_bytes().get(2).is_some_and(u8::is_ascii_lowercase) => 2,
            _ => 0,
        };
        if width == 0 {
            out += "\\\\";
            rest = &rest[1..];
        } else {
            out += &rest[..width];
            rest = &rest[width..];
        }
    }
    out + rest
}

/// 尽力读出一个对象；实在不行按「键: 值」一行一行读。
pub fn parse_structured_json(content: &str) -> Result<Object> {
    let strict = || parse(&escape_latex_backslashes(&extract_json_text(content).ok()?)).ok();
    match strict().or_else(|| parse(&repair(content).ok()?).ok()) {
        Some(Value::Object(object)) => Ok(*object),
        Some(_) => Err(Error::value("Structured response is not a JSON object.")),
        None => key_value_lines(content),
    }
}

fn repair(content: &str) -> Result<String> {
    let text = strip_fences(content)?;
    let object = match extract_json_text(&text) {
        Ok(object) => object,
        Err(error) => outer_object(&text).ok_or(error)?.to_owned(),
    };
    let sub = |regex: &Regex, with: &str, text: &str| regex.sub(with, text).map_err(py::Error::from);
    let text = sub(regex!(r"[\x00-\x08\x0b\x0c\x0e-\x1f]"), "", &escape_latex_backslashes(&object))?;
    let text = sub(regex!(r"([{,]\s*)([A-Za-z_][A-Za-z0-9_\-]*)(\s*:)"), r#"\1"\2"\3"#, &text)?;
    Ok(sub(regex!(r",(\s*[}\]])"), r"\1", &text)?)
}

fn strip_fences(content: &str) -> Result<String> {
    let text = regex!(r"^```(?:json)?\s*|\s*```$", Flags::IGNORECASE).sub("", strip(content)).map_err(py::Error::from)?;
    Ok(strip(&text).to_owned())
}

fn key_value_lines(content: &str) -> Result<Object> {
    let mut out = Object::new();
    for line in lines(&strip_fences(content)?) {
        if let Some(found) = regex!(r"^\s*([A-Za-z_][A-Za-z0-9_\-]*)\s*:\s*(.+?)\s*$").match_(line).map_err(py::Error::from)? {
            let value = strip(found.group(2).unwrap_or_default()).trim_matches(['"', ',']);
            out.insert(found.group(1).unwrap_or_default(), value);
        }
    }
    if out.is_empty() {
        return Err(Error::value("Structured response could not be repaired."));
    }
    Ok(out)
}

/// 整体读不出来时单独找一个字段；`names` 是它的几种写法。
pub fn extract_string_field(content: &str, names: &[&str]) -> Result<String> {
    let text = strip_fences(content)?;
    for name in names {
        let value = find_field(&text, &escape(name))?;
        if !value.is_empty() {
            return Ok(value);
        }
    }
    Ok(String::new())
}

fn find_field(text: &str, name: &str) -> Result<String> {
    let line = Flags::IGNORECASE | Flags::MULTILINE;
    let patterns = [
        (format!(r#"["']{name}["']\s*:\s*"((?:\\.|[^"\\])*)""#), DOTALL),
        (format!(r#"["']{name}["']\s*:\s*'((?:\\.|[^'\\])*)'"#), DOTALL),
        (format!(r"^\s*{name}\s*:\s*(.+?)\s*$"), line),
        (format!(r#"^\s*["']{name}["']\s*:\s*(.+?)\s*$"#), line),
    ];
    for (index, (pattern, flags)) in patterns.iter().enumerate() {
        let regex = Regex::new(pattern, *flags).map_err(py::Error::from)?;
        let found = regex.search(text).map_err(py::Error::from)?;
        let value = found.as_ref().and_then(|found| found.group(1)).map(strip).unwrap_or_default();
        if value.is_empty() {
            continue;
        }
        let read = |text: String| parse(&text).ok().map(|value| strip(&py_str(&value)).to_owned());
        return Ok(match index {
            0 => read(format!("\"{}\"", escape_latex_backslashes(value))).unwrap_or_else(|| value.into()),
            1 => strip(&value.replace("\\'", "'").replace("\\\\", "\\")).into(),
            _ => match value.trim_matches(['"', ',', '\'']) {
                "" => continue,
                value => value.into(),
            },
        });
    }
    Ok(String::new())
}

/// 领域识别的回答：`domain`、`summary`、`translation_guidance`，加上 `preview_text`。
pub fn parse_domain_context(content: &str, preview_text: &str) -> Result<Object> {
    const FIELDS: [(&str, &[&str]); 3] = [
        ("domain", &["domain", "DOMAIN"]),
        ("summary", &["summary", "SUMMARY"]),
        ("translation_guidance", &["translation_guidance", "TRANSLATION_GUIDANCE", "guidance"]),
    ];
    let mut out = Object::new();
    match parse_structured_json(content) {
        Ok(payload) => {
            for (name, names) in FIELDS {
                let value = names.iter().find_map(|name| payload.get(name)).map(py_str).unwrap_or_default();
                out.insert(name, strip(&value));
            }
        }
        Err(error) => {
            for (name, names) in FIELDS {
                out.insert(name, extract_string_field(content, names)?);
            }
            if !out.iter().any(|(_, value)| truthy(value)) {
                return Err(error);
            }
        }
    }
    out.insert("preview_text", preview_text);
    Ok(out)
}

/// 续段判断：编号 → `join` 或 `break`。
pub fn parse_continuation_review(content: &str) -> Result<Vec<(String, &'static str)>> {
    let payload = parse_structured_json(content)?;
    let mut out: Vec<(String, &'static str)> = Vec::new();
    for item in payload.get("decisions").and_then(Value::as_array).unwrap_or_default().iter().filter(|it| it.as_object().is_some()) {
        let id = item.trimmed("pair_id")?;
        let decision = if item.label("decision")? == "join" { "join" } else { "break" };
        match out.iter_mut().find(|(known, _)| *known == id) {
            _ if id.is_empty() => {}
            Some(known) => known.1 = decision,
            None => out.push((id, decision)),
        }
    }
    Ok(out)
}

/// 乱码重建的回答。
pub fn parse_garbled_reconstruction(content: &str) -> Result<String> {
    let payload = parse_structured_json(content)?;
    Ok(strip(&payload.get("translated_text").map(str_or_empty).unwrap_or_default()).to_owned())
}
