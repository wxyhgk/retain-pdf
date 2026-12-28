//! 把 OCR 写出来的 LaTeX 整理成 MathJax、mitex 都认的样子。规则的先后不能换。
use retainpdf_py::unicode::is_alpha;
use retainpdf_py::{is_space, squeeze, strip, Error, Result};
use retainpdf_regex::{regex, Match, Regex};

/// 宏套宏最多这么多层。Python 从最外层调时也是套到 250 层上下抛 `RecursionError`，调用处栈越深越早。
const MAX_DEPTH: usize = 250;

/// 依次替换；模板里的 `\1` 照 Python 的写法。
macro_rules! rewrite {
    ($text:ident: $($pattern:literal => $template:literal,)+) => {
        $($text = regex!($pattern).sub($template, &$text)?;)+
    };
}
pub(crate) use rewrite;

/// 替换成什么要算、算的时候可能出错的 `re.sub`。
fn replace(pattern: &Regex, text: &str, mut with: impl FnMut(&Match) -> Result<String>) -> Result<String> {
    let (mut out, mut last) = (String::with_capacity(text.len()), 0);
    for found in pattern.finditer(text) {
        let found = found?;
        out.push_str(&text[last..found.start()]);
        out.push_str(&with(&found)?);
        last = found.end();
    }
    out.push_str(&text[last..]);
    Ok(out)
}

/// 反复做，直到不再变。
fn until_stable(mut text: String, step: impl Fn(&str) -> Result<String>) -> Result<String> {
    loop {
        let next = step(&text)?;
        if next == text {
            return Ok(text);
        }
        text = next;
    }
}

fn group<'t>(found: &Match<'_, 't>, index: usize) -> &'t str {
    found.group(index).unwrap_or_default()
}

fn compact(text: &str) -> String {
    text.chars().filter(|char| !is_space(*char)).collect()
}

fn compact_mathrm_payload(text: &str) -> Result<String> {
    let join = |found: &Match| Ok(format!("\\mathrm{{{}}}", compact(group(found, 1))));
    let text = replace(regex!(r"\\mathrm\s*\{\s*\{\s*([A-Za-z0-9](?:\s+[A-Za-z0-9])+)\s*\}\s*\}"), text, join)?;
    replace(regex!(r"\\mathrm\s*\{\s*([A-Za-z0-9](?:\s+[A-Za-z0-9])+)\s*\}"), &text, join)
}

fn repair_common_ocr_formula_noise(mut text: String) -> Result<String> {
    rewrite!(text: r"\bC\s*0\s*0\s*H(?=\s*\^\s*\{\s*\*\s*\})" => "COOH",);
    text = replace(regex!(r"\\mathrm\s*\{\s*([A-Za-z0-9]+)\s*\^\s*\{\s*([^{}]+?)\s*\}\s*\}"), &text, |found| {
        Ok(format!("\\mathrm{{{}^{{{}}}}}", group(found, 1), compact(group(found, 2))))
    })?;
    rewrite!(text:
        r"(?<=\d)\s*\.\s*(?=\d)" => ".",
        r"(?<=\d)\s+(?=\d)" => "",
        r"~\s*\\mathrm\s*\{\s*e\s*V\s*\}\s*\.?" => r" \\mathrm{eV}",
        r"\\vec\s*\{\s*([A-Za-z])\s*\}" => r"\1",
        r"\\bf\s*\{\s*([A-Za-z0-9\-+*/]+)\s*\}" => r"\1",
        r"\{\s*\\bf\s+([^{}]+?)\s*\}" => r"{\1}",
        r"^\{\s*([A-Za-z])\s*\}(?=\s+\{)" => r"\1",
        r"\s*([,.;:])\s*$" => "",
    );
    Ok(text)
}

fn unwrap_style_wrappers(text: String) -> Result<String> {
    let unwrap = |found: &Match| Ok(format!("{{{}}}", strip(group(found, 1))));
    until_stable(text, |text| {
        let text = replace(regex!(r"\{\s*\\(?:pmb|bf|rm|it|sf|tt|em)\s+([^{}]+?)\s*\}"), text, unwrap)?;
        replace(regex!(r"\\(?:pmb|bf|rm|it|sf|tt|em)\s*\{\s*([^{}]+?)\s*\}"), &text, unwrap)
    })
}

/// 开头是 `{` 的一组在哪结束。这里 `\{`、`\}` 也算括号，和 Python 版一样。
fn balanced_group_end(text: &str) -> Result<usize> {
    let mut depth = 0;
    for (at, byte) in text.bytes().enumerate() {
        match byte {
            b'{' => depth += 1,
            b'}' if depth == 1 => return Ok(at + 1),
            b'}' => depth -= 1,
            _ => {}
        }
    }
    Err(Error::value("unbalanced braces"))
}

/// `\mbox{x}` 换成整理过的 x。
fn unwrap_named_macros(text: &str, names: &[&str], depth: usize) -> Result<String> {
    let mut out = String::with_capacity(text.len());
    let mut rest = text;
    while let Some(at) = rest.find('\\') {
        out.push_str(&rest[..at]);
        rest = &rest[at + 1..];
        let after = rest.trim_start_matches(is_alpha);
        let body = after.trim_start_matches(is_space);
        if body.starts_with('{') && names.contains(&&rest[..rest.len() - after.len()]) {
            let end = balanced_group_end(body)?;
            out.push_str(&normalize(&body[1..end - 1], depth + 1)?);
            rest = &body[end..];
        } else {
            out.push('\\');
        }
    }
    Ok(out + rest)
}

fn compact_script_groups(text: String) -> Result<String> {
    until_stable(text, |text| {
        let inner = |found: &Match| compact_script_groups(strip(group(found, 1)).to_owned());
        let text = replace(regex!(r"_\s*\{\s*([^{}]+?)\s*\}"), text, |found| Ok(format!("_{{{}}}", inner(found)?)))?;
        let mut text = replace(regex!(r"\^\s*\{\s*([^{}]+?)\s*\}"), &text, |found| Ok(format!("^{{{}}}", inner(found)?)))?;
        rewrite!(text:
            r"(?<=[A-Za-z0-9\}\)\]])\s*_\s*([A-Za-z0-9*+\-]+)" => r"_\1",
            r"(?<=[A-Za-z0-9\}\)\]])\s*\^\s*([A-Za-z0-9*+\-]+)" => r"^\1",
            r"(?<=[A-Za-z0-9\}\)\]])\s*\^\s*(\\[A-Za-z]+)" => r"^\1",
            r"(\\[A-Za-z]+|[A-Za-z0-9\}\)\]])\s+(_\{[^{}]*\})" => r"\1\2",
            r"(\\[A-Za-z]+|[A-Za-z0-9\}\)\]])\s+(\^\{[^{}]*\})" => r"\1\2",
            r"\^\s+\*" => "^*",
        );
        Ok(text)
    })
}

fn compact_letter_hyphen_runs(text: String) -> Result<String> {
    until_stable(text, |text| {
        let pattern = regex!(r"((?:\\[A-Za-z]+|[A-Za-z])[A-Za-z0-9]*)\s*-\s*((?:\\[A-Za-z]+|[A-Za-z])[A-Za-z0-9]*)");
        Ok(pattern.sub(r"\1-\2", text)?)
    })
}

/// 单独一个注册商标符号的几种写法。
pub(crate) fn is_registered_mark(text: &str) -> bool {
    matches!(text, "^®" | "^{®}" | r"^\circled{R}" | r"^\textcircled{R}")
}

/// 开头是上下标的，前面补一个空底数。
fn with_base(text: String) -> String {
    if text.starts_with(['_', '^']) { format!("{{}} {text}") } else { text }
}

/// 整理一个公式（不含 `$`）。`\mbox{…}` 一类的花括号不配对时报 `ValueError`。
pub fn normalize_formula_for_latex_math(formula: &str) -> Result<String> {
    normalize(formula, 0)
}

fn normalize(formula: &str, depth: usize) -> Result<String> {
    if depth > MAX_DEPTH {
        return Err(Error::new("RecursionError", "maximum recursion depth exceeded"));
    }
    let mut text = squeeze(formula);
    if text.is_empty() {
        return Ok(text);
    }
    if is_registered_mark(&text) {
        return Ok(r"\text{®}".into());
    }
    text = tidy_commands(text)?;
    let layout = ["smash", "mbox", "hbox", "vbox", "fbox", "textnormal", "textrm", "textsf", "texttt"];
    text = unwrap_named_macros(&text, &layout, depth)?;
    text = unwrap_named_macros(&text, &["textbf", "textit", "emph", "em"], depth)?;
    tidy_spacing(text)
}

/// 拆宏之前的一半。和 [`tidy_spacing`] 一样单独成函数，宏套宏时每层才只占很少的栈。
fn tidy_commands(mut text: String) -> Result<String> {
    rewrite!(text:
        r"\\cal\s+([A-Za-z])" => r"\\mathcal{\1}",
        r"\\mathscr\b" => r"\\mathcal",
        r"\\rrangle\b" => r"\\rangle",
        r"\\llangle\b" => r"\\langle",
        r"\\langlen\b" => r"\\langle n",
        r"\\Breve\b" => r"\\breve",
        r"\\Vec\b" => r"\\vec",
        r"\\textsuperscript\s*\{\s*([^{}]+?)\s*\}" => r"^{\1}",
        r"\\circled\s*\{\s*\\times\s*\}" => r"\\otimes",
        r"\\circled\s*\{\s*\\parallel\s*\}" => r"\\circ",
        r"\\circled\s*\{\s*([^{}]+?)\s*\}" => r"\1",
        r"\\textcircled\s*\{\s*\\times\s*\}" => r"\\otimes",
        r"\\textcircled\s*\{\s*\\scriptsize\s*\{\s*\\parallel\s*\}\s*\}" => r"\\circ",
        r"\\textcircled\s*\{\s*\\parallel\s*\}" => r"\\circ",
        r"\\textcircled\s*\{\s*([^{}]+?)\s*\}" => r"\1",
        r"\\(?:scriptstyle|scriptscriptstyle|textstyle|displaystyle)\b" => "",
    );
    text = compact_mathrm_payload(&text)?;
    rewrite!(text:
        r"(?<=\d)\s*\\dot\b(?=\s*$)" => ".",
        r"(?<=\d)\s*\\dot\b(?=\s*[\)\],;])" => ".",
    );
    unwrap_style_wrappers(text)
}

/// 拆宏之后的一半。
fn tidy_spacing(mut text: String) -> Result<String> {
    rewrite!(text:
        r"\{\s*\\(?:bf|rm|it|tt|sf|pmb)\s*\}" => "",
        r"^\{\s*([^{}]+?)\s*\}$" => r"\1",
    );
    text = repair_common_ocr_formula_noise(text)?;
    text = compact_letter_hyphen_runs(compact_script_groups(text)?)?;
    rewrite!(text:
        r"\.\s+([\)\],;])" => r".\1",
        r"(?<=\d)\s*\.\s*(?=\d)" => ".",
        r"(?<=\d)\s+(?=\d)" => "",
        r"\s*([=+*/<>:,;])\s*" => r" \1 ",
        r"((?:\d+|[)\]}]|\\[A-Za-z]+))\s*-\s*((?:\d+|[(\[{]|\\[A-Za-z]+))" => r"\1 - \2",
    );
    text = compact_script_groups(text)?;
    rewrite!(text:
        r"(?<=\^)\s+([*+\-])" => r"\1",
        r"\^([*+\-])\s+(?=[}\)])" => r"^\1",
    );
    text = squeeze(&text);
    rewrite!(text:
        r"\\mathrm\s*\{\s*COOH\s*\^\s*\{\s*\*\s*\}\s*\}" => r"\\mathrm{COOH^{*}}",
        r"^([_^])\{([^{}]+)\}$" => r"\1{{\2}}",
    );
    Ok(with_base(text))
}

/// 参数只剩一个的命令也拆掉、只留参数（`\frac` 这类结构命令除外）。整理过还排不出来时用。
pub fn aggressively_simplify_formula_for_latex_math(formula: &str) -> Result<String> {
    let text = normalize_formula_for_latex_math(formula)?;
    if text.is_empty() {
        return Ok(text);
    }
    let text = until_stable(text, |text| {
        replace(regex!(r"\\([A-Za-z]+)\s*(?:\[[^\]]*])?\s*\{\s*([^{}]*)\s*\}(?!\s*\{)"), text, |found| {
            Ok(match group(found, 1) {
                "begin" | "end" | "frac" | "sqrt" | "left" | "right" | "overline" | "underline" | "overset" | "underset"
                | "stackrel" | "operatorname" | "text" | "textbf" | "textit" | "boxed" | "binom" => found.as_str().into(),
                _ => strip(group(found, 2)).into(),
            })
        })
    })?;
    Ok(with_base(squeeze(&text)))
}
