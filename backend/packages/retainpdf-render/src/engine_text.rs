//! 译文 → 排版引擎要的纯文本：行内公式写 `$…$`，强制换行写 `\n`，字面的美元符写 `\$`，别的反斜杠照字面画。
//!
//! 引擎没有行内粗体、斜体，也不认 HTML 的上下标，这些在这里去掉或者改成公式。

use retainpdf_math::direct_typst::{close_trailing_inline_math, is_fullwidth_punctuation};
use retainpdf_math::render_prep::{normalize_angstrom_in_text, prepare_formula_for_render};
use retainpdf_py::{is_digits, is_space, squeeze, strip, Error, Result};
use retainpdf_regex::{regex, Match, Regex};

use crate::tokens::{rewrite, tokenize, Kind};
use crate::typography::{is_superscript, single_spaces, tidy};

/// `keep_lines`：逐行排的块，每个换行都留着。
pub fn engine_text(translated: &str, keep_lines: bool) -> Result<String> {
    let text = wrap_brackets(&close_trailing_inline_math(strip(translated)));
    let text = join_formula_lines(&text);
    let words = |text: &str| escape_lone_asterisks(&normalize_angstrom_in_text(text));
    let text = rewrite::<Error>(&text, |math| Ok(math.text.to_owned()), words)?;
    let text = rewrite::<Error>(
        &text,
        |math| {
            let body = math.body();
            if body.is_empty() {
                return Ok(math.text.to_owned());
            }
            let (formula, still_math) = prepare_formula_for_render(body, math.kind == Kind::Display)?;
            Ok(if still_math { format!("${formula}$") } else { formula })
        },
        |text| Ok(text.to_owned()),
    )?;
    let text = replace_symbols(&tidy(&space_formulas(&text)?)?)?;
    if strip(&text).is_empty() {
        return Ok(String::new());
    }
    let text = rewrite::<Error>(
        &text,
        |math| {
            // 引擎的行内公式不跨行，行间公式也写成行内
            let body = regex!(r"\s*\n\s*").sub(" ", math.body())?;
            let body = strip(&body);
            Ok(if body.is_empty() { String::new() } else { format!("${body}$") })
        },
        |text| html_scripts(&unescape(&strip_emphasis(text)?)),
    )?;
    Ok(strip(&single_spaces(&fold_lines(&text, keep_lines)?)).to_owned())
}

/// `($x$)` → `$(x)$`，括号和公式不会被拆到两行。
fn wrap_brackets(text: &str) -> String {
    let (mut out, mut from) = (String::with_capacity(text.len()), 0);
    for math in tokenize(text).iter().filter(|token| token.kind == Kind::Inline) {
        let before = text[..math.start].trim_end_matches(is_space).strip_suffix('(');
        let after = text[math.end()..].trim_start_matches(is_space).strip_prefix(')');
        if let (Some(before), Some(after)) = (before.filter(|before| before.len() >= from), after) {
            out.push_str(&text[from..before.len()]);
            out.push_str(&format!("$({})$", math.body()));
            from = text.len() - after.len();
        }
    }
    out + &text[from..]
}

/// 行内公式里的换行换成空格。
fn join_formula_lines(text: &str) -> String {
    let mut out = String::with_capacity(text.len());
    let mut chars = text.chars().peekable();
    let (mut inside, mut previous) = (false, '\0');
    while let Some(char) = chars.next() {
        if char == '$' && previous != '\\' {
            if chars.next_if_eq(&'$').is_some() {
                out.push('$');
            } else {
                inside = !inside;
            }
            out.push('$');
        } else if inside && matches!(char, '\r' | '\n') {
            if !out.ends_with(' ') {
                out.push(' ');
            }
            while let Some(blank) = chars.next_if(|char| matches!(char, '\r' | '\n' | '\t' | ' ')) {
                previous = blank;
            }
            continue;
        } else {
            out.push(char);
        }
        previous = char;
    }
    out
}

/// `**粗体**`、`*斜体*`。
fn emphasis() -> &'static Regex {
    regex!(r"(?<![\\*])(?P<marker>\*\*|\*)(?=\S)(?P<body>[^*\n]*?\S)(?P=marker)(?!\*)")
}

/// 不是强调标记的星号加上反斜杠。
fn escape_lone_asterisks(text: &str) -> Result<String> {
    if !text.contains('*') {
        return Ok(text.into());
    }
    let (mut out, mut from) = (String::new(), 0);
    for found in emphasis().finditer(text) {
        let found = found?;
        out.push_str(&text[from..found.start()].replace('*', r"\*"));
        out.push_str(found.as_str());
        from = found.end();
    }
    Ok(out + &text[from..].replace('*', r"\*"))
}

fn strip_emphasis(text: &str) -> Result<String> {
    let mut text = text.to_owned();
    while text.contains('*') {
        let next = emphasis().sub(r"\g<body>", &text)?;
        if next == text {
            break;
        }
        text = next;
    }
    Ok(text)
}

/// `\` 加标点还原成标点；`\$` 留给引擎。
fn unescape(text: &str) -> String {
    let mut out = String::with_capacity(text.len());
    let mut chars = text.chars().peekable();
    while let Some(char) = chars.next() {
        if char != '\\' {
            out.push(char);
        } else if chars.next_if_eq(&'$').is_some() {
            out.push_str(r"\$");
        } else {
            out.push(chars.next_if(char::is_ascii_punctuation).unwrap_or('\\'));
        }
    }
    out
}

/// 公式和前后的文字之间留一个空格；标点、括号、纯上标紧贴着。
fn space_formulas(text: &str) -> Result<String> {
    let mut out = String::with_capacity(text.len());
    // 上一个公式写到哪；后面还没见到字
    let mut after: Option<usize> = None;
    let is_blank = |char| matches!(char, ' ' | '\t');
    for token in tokenize(text) {
        if !token.is_math() {
            out.push_str(token.text);
            if let Some(from) = after.filter(|_| !strip(token.text).is_empty()) {
                let tail = out[from..].trim_start_matches(is_blank);
                if tail.chars().next().is_some_and(is_fullwidth_punctuation) {
                    let blank = out.len() - from - tail.len();
                    out.replace_range(from..from + blank, "");
                }
                after = None;
            }
            continue;
        }
        let kept = out.trim_end_matches(is_blank);
        if kept.chars().next_back().is_some_and(is_fullwidth_punctuation) {
            out.truncate(kept.len());
        }
        if is_superscript(token.text)? {
            out.push_str(token.text);
            after = None;
            continue;
        }
        let needs_space = |char: Option<char>, tight: &str| char.is_some_and(|char| !is_space(char) && !tight.contains(char) && !is_fullwidth_punctuation(char));
        if needs_space(out.chars().next_back(), "([{\"'“‘（【「『") {
            out.push(' ');
        }
        out.push_str(token.text);
        let rest = &text[token.end()..];
        if needs_space(rest.chars().next(), ".,;:!?)]}，。！？；：、（）【】「」『』") {
            out.push(' ');
        }
        after = (!rest.trim_start_matches(is_blank).is_empty()).then_some(out.len());
    }
    Ok(strip(&single_spaces(&out)).to_owned())
}

/// OCR、模型爱写的带圈字换成字本身。
fn replace_symbols(text: &str) -> Result<String> {
    let text = regex!(r"\$\s*\^\s*\{\s*(?:\\(?:circled|textcircled)\s*(?:R|\{\s*R\s*\})|\\(?:textregistered|registered)|®)\s*\}\s*\$").sub("®", text)?;
    let text = text.replace("$^®$", "®").replace(r"$^\circled{R}$", "®").replace(r"$^\textcircled{R}$", "®");
    let text = regex!(r"\\langlen\b").sub(r"\\langle n", &text)?;
    let text = text.replace(r"\circled{\times}", r"\otimes").replace(r"\circled{\parallel}", r"\circ");
    let text = text.replace(r"\textcircled{\times}", r"\otimes").replace(r"\textcircled{\parallel}", r"\circ");
    let circle = |found: &Match<'_, '_>| circled(strip(found.group(1).unwrap_or_default()));
    let text = regex!(r"\$\s*\\(?:textcircled|circled)\s*\{\s*([^{}$]{1,3}?)\s*\}\s*\$").sub_with(&text, 0, circle)?;
    Ok(regex!(r"\\(?:textcircled|circled)\s*\{\s*([^{}$]{1,3}?)\s*\}").sub_with(&text, 0, circle)?)
}

/// ①～⑳、Ⓐ～Ⓩ、ⓐ～ⓩ；别的写成「(x)」。
fn circled(inner: &str) -> String {
    let shift = |base: u32, by: u32| char::from_u32(base + by).map(String::from);
    let mut chars = inner.chars();
    let circled = match (chars.next(), chars.next()) {
        (Some('0'), None) => Some("⓪".into()),
        (Some(letter @ 'A'..='Z'), None) => shift(0x24B6, letter as u32 - 'A' as u32),
        (Some(letter @ 'a'..='z'), None) => shift(0x24D0, letter as u32 - 'a' as u32),
        _ if is_digits(inner) => inner.parse().ok().filter(|number| (1..=20).contains(number)).and_then(|number: u32| shift(0x2460, number - 1)),
        _ => None,
    };
    circled.unwrap_or_else(|| format!("({inner})"))
}

/// `<sup>37</sup>` → `$^{\text{37}}$`，直立，和 HTML 上标一样。
fn html_scripts(text: &str) -> Result<String> {
    if !text.contains('<') {
        return Ok(text.into());
    }
    let scripts = regex!(r"(?is)<(sup|sub)>(.*?)</\1>");
    let write = |found: &Match<'_, '_>| {
        let body = squeeze(found.group(2).unwrap_or_default());
        if body.is_empty() {
            return body;
        }
        let mark = if found.group(1).is_some_and(|name| name.eq_ignore_ascii_case("sup")) { '^' } else { '_' };
        let mut out = format!("${mark}{{\\text{{");
        for char in body.chars() {
            match char {
                '\\' => out.push_str(r"\textbackslash{}"),
                '^' | '~' => out.extend(['\\', char, '{', '}']),
                '{' | '}' | '$' | '%' | '#' | '&' | '_' => out.extend(['\\', char]),
                _ => out.push(char),
            }
        }
        out + "}}$"
    };
    Ok(scripts.sub_with(text, 0, write)?)
}

/// 空行是分段，留一个；单个换行只是源文件里折的，中日韩文字之间直接接上，别处换成空格。
fn fold_lines(text: &str, keep_lines: bool) -> Result<String> {
    if keep_lines {
        return Ok(text.split('\n').map(strip).filter(|line| !line.is_empty()).collect::<Vec<_>>().join("\n"));
    }
    let text = regex!(r"[ \t]*\n[ \t]*\n[\s]*").sub("\u{2029}", text)?;
    let is_wide = |char: Option<char>| {
        char.is_some_and(|char| matches!(char, '\u{3000}'..='\u{30ff}' | '\u{3400}'..='\u{4dbf}' | '\u{4e00}'..='\u{9fff}' | '\u{ac00}'..='\u{d7af}' | '\u{f900}'..='\u{faff}' | '\u{ff00}'..='\u{ffef}'))
    };
    let join = |found: &Match<'_, '_>| {
        let wide = is_wide(text[..found.start()].chars().next_back()) && is_wide(text[found.end()..].chars().next());
        String::from(if wide { "" } else { " " })
    };
    Ok(regex!(r"[ \t]*\n[ \t]*").sub_with(&text, 0, join)?.replace('\u{2029}', "\n\n"))
}
