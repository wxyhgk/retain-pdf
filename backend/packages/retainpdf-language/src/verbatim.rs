//! 照抄的：代码、命令、引注、转储、名单、版权行。
use retainpdf_py::{is_space, squeeze};
use retainpdf_regex::{regex, Flags, Lenient, Regex};

/// 整块照抄的是什么。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Kind {
    /// 去掉公式、数字、单位、缩写、网址以后没有词。
    NoWords,
    /// 只有引注（作者、年份、页码，或 Ibid.）。
    Citation,
    /// 代码、命令、命令语法。
    Code,
    /// 十六进制转储。
    Dump,
    /// 长长的作者、单位、致谢名单。
    NameList,
    /// 页脚的版权行。
    Notice,
}

impl Kind {
    pub const ALL: [Self; 6] = [Self::NoWords, Self::Citation, Self::Code, Self::Dump, Self::NameList, Self::Notice];

    /// 写在块上的标签。
    pub fn label(self) -> &'static str {
        match self {
            Self::NoWords => "skip_no_prose",
            Self::Citation => "skip_citation_only",
            Self::Code => "skip_code_text",
            Self::Dump => "skip_hex_dump",
            Self::NameList => "skip_name_list",
            Self::Notice => "skip_notice_line",
        }
    }
}

/// 整段都是照抄的，是哪一种。`text` 的空白已经压过。
pub(crate) fn whole(text: &str) -> Option<Kind> {
    if is_citation(text) {
        Some(Kind::Citation)
    } else if is_dump(text) {
        Some(Kind::Dump)
    } else if is_command(&squeeze(&crate::url().swap(" ", text))) {
        Some(Kind::Code)
    } else if is_name_list(text) {
        Some(Kind::NameList)
    } else if is_notice(text) {
        Some(Kind::Notice)
    } else {
        None
    }
}

fn is_citation(text: &str) -> bool {
    const PAGES: &str = r"(?:\s*,\s*(?:pp?\.\s*)?[\divxlc]+(?:\s*[–-]\s*[\divxlc]+)?(?:n\d+)?)*";
    // 作者：一个；两个（A and B）；三个以上（A, B, and C）；或 et al.
    const AUTHORS: &str = r"[A-Z][\w'’.-]+(?:(?:\s*,\s*[A-Z][\w'’.-]+)*,?\s+(?:and|&)\s+[A-Z][\w'’.-]+|\s+et\s+al\.)?";
    fn part() -> String {
        format!(r"(?:(?i:see\s+(?:also\s+)?|cf\.\s+))?(?:{AUTHORS}\s+(?:\d{{4}}[a-z]?|n\.d\.){PAGES}|(?i:ibid)\.?{PAGES})")
    }
    regex!(&format!(r"^\s*(?:\d{{1,4}}\.?\s+)?{0}(?:\s*;\s*{0})*\s*\.?\s*$", part()))
        .hits(regex!(r"\{\{fn:[^}]+\}\}").swap(" ", text).trim())
}

fn is_dump(text: &str) -> bool {
    let (mut total, mut bytes) = (0, 0);
    for token in text.split(is_space).filter(|token| !token.is_empty()) {
        total += 1;
        bytes += usize::from(token.len() == 2 && token.bytes().all(|byte| byte.is_ascii_hexdigit()));
    }
    let ratio = bytes as f64 / f64::from(total.max(1));
    total >= 24 && ((bytes >= 32 && ratio >= 0.55) || (bytes >= 128 && ratio >= 0.35))
}

fn flag() -> &'static Regex {
    regex!(r"^[\[{(]*-{1,2}[A-Za-z][\w-]*[\])},;]*$")
}

/// 一个记号是不是代码：选项、下划线命名、路径、`a.b`。
pub(crate) fn is_code(token: &str) -> bool {
    // 光是标点的不算：注释开头的 `//`、`#`，后面跟的是话
    if !token.chars().any(char::is_alphanumeric) {
        return false;
    }
    // 斜杠只在像路径时算：两个以上，或者带下划线、数字；volt/meter 不算
    let slashes = token.matches('/').count();
    flag().hits(token)
        || token.contains(|char| "_${}\\=|<>#*".contains(char))
        || slashes >= 2
        || (slashes == 1 && regex!(r"[_\d]").hits(token))
        || regex!(r"[a-z]\.[a-z_]").hits(token)
}

/// 整块是命令行、代码：代码记号占大头，虚词几乎没有。
fn is_command(text: &str) -> bool {
    if regex!(r"^```.*```$", Flags::DOTALL).hits(text) {
        return true;
    }
    if regex!(r"\$[^$]*\\[A-Za-z]+[^$]*\$|\\\(|\\\[").hits(text) {
        return false;
    }
    // 成对的 `$…$` 是公式，拿掉再看；Tcl 的 `$var` 只有一个 `$`
    let without_math = regex!(r"\$[^$]+\$").swap(" ", text);
    let mut text = text.to_owned();
    // 一行注释，里面是话
    if text.starts_with("//") || text.starts_with("# ") {
        return false;
    }
    if without_math != text {
        text = squeeze(&without_math);
        if !regex!(r"[a-z]_[a-z]|\s-[a-z]").hits(&text) {
            return false;
        }
    }
    let tokens: Vec<&str> = text.split(is_space).filter(|token| !token.is_empty()).collect();
    // 命令提示符（`SETUP>`、`%`、`$`）不算
    let start = tokens.iter().position(|token| !regex!(r"^(?:[A-Z_]*>|%|\$)$").hits(token)).unwrap_or(tokens.len());
    let tokens = &tokens[start..];
    let first = match tokens {
        [] => return false,
        [token] => {
            let single = regex!(r"^(?:[A-Za-z][\w.]*_[\w.]+|[\w./\[\]{}*$-]*[\[\]{}/$][\w./\[\]{}*$-]*)$");
            return token.chars().count() >= 6 && single.hits(token) && !retainpdf_py::unicode::is_upper(token);
        }
        [first, ..] => first,
    };
    let function = function_words(tokens);
    if function > (tokens.len() / 20).max(1) || regex!(r"[a-z][.!?]\s+[A-Z][a-z]+\s+[a-z]+").hits(&text) {
        return false;
    }
    let code = tokens.iter().filter(|token| is_code(token) || token.contains(';')).count();
    // 或者是下划线命令名开头，后面没有虚词：add_scan_chains c1 g1 si so
    code >= tokens.len().div_ceil(3).max(2)
        || (function == 0 && tokens.len() <= 40 && regex!(r"^[a-z][a-z0-9]*(?:_[a-z0-9]+)+$").hits(first))
}

/// 虚词有几个。引号里的、选项后面跟的值（`-lockup on`）不算。
fn function_words(tokens: &[&str]) -> usize {
    let text = regex!(r#""[^"]*""#).swap(" ", &tokens.join(" "));
    let (mut count, mut after_flag) = (0, false);
    for token in text.split(is_space).filter(|token| !token.is_empty()) {
        let is_word = regex!(r"^[A-Za-z]+[.,:;!?)]*$").hits(token);
        let word = token.trim_end_matches(|char| ".,:;!?)".contains(char));
        count += usize::from(is_word && !after_flag && crate::is_function(word));
        after_flag = flag().hits(token);
    }
    count
}

fn is_name_list(text: &str) -> bool {
    let words = text.split(is_space).filter(|word| !word.is_empty()).count();
    if text.chars().count() < 900 || words < 130 {
        return false;
    }
    let density = |pattern: &Regex| pattern.count(text) as f64 / words as f64;
    let commas = text.matches(',').count() as f64 / words as f64;
    let numbers = density(regex!(r"(?:^|\s)(?:\d{1,3}|[A-Z])[\.)]\s+"));
    let superscripts = density(regex!(r"\$\s*\^\s*\{?[\d,\-\s]+\}?\s*\$"));
    let names = density(regex!(r"\b[A-Z][a-zA-Z'\-]{2,}\b"));
    let heading = regex!(
        r"\b(data contributors?|contributors?|authors?|affiliations?|corresponding authors?|acknowledgements?)\b",
        Flags::IGNORECASE
    );
    let opening: String = text.chars().take(300).collect();
    (heading.hits(&opening) && (commas >= 0.12 || superscripts >= 0.08))
        || numbers >= 0.12
        || (numbers >= 0.06 && commas >= 0.04)
        || (superscripts >= 0.14 && commas >= 0.10)
        || (commas >= 0.28 && names >= 0.50)
}

/// 页脚那种短短一行的版权声明；整段的免责声明要翻，不算。
fn is_notice(text: &str) -> bool {
    const DISCLAIMERS: [&str; 5] = [
        "redistribution of this document", "accepts no liability", "written permission", "this material is distributed",
        "advised to seek independent professional advice",
    ];
    let lowered = text.to_lowercase();
    let notice = regex!(
        r"\b(?:copyright|all rights reserved|trademarks?|registered and unregistered|intellectual property rights?)\b",
        Flags::IGNORECASE
    );
    // 「© 2023 The Authors. … published by Wiley」这种出版社印在页脚的
    let is_marked = regex!(r"^\W*(?:©|\(c\))\s*(?:19|20)\d\d\b", Flags::IGNORECASE).hits(text);
    text.chars().count() <= 220
        && (is_marked || notice.hits(text))
        && regex!(r"[A-Za-z]+(?:[-'][A-Za-z]+)?").count(text) <= 32
        && !DISCLAIMERS.iter().any(|marker| lowered.contains(marker))
}

/// 人名里的小词。
pub(crate) fn is_name_particle(word: &str) -> bool {
    ["van", "der", "den", "de", "von", "la", "le", "da", "di", "du", "del", "y", "et", "al"].contains(&&*word.to_lowercase())
}

/// 一条参考文献：编号或作者打头，带年份、期刊、页码、DOI。
pub fn looks_like_reference(text: &str) -> bool {
    let text = squeeze(text);
    let year = regex!(r"\b(?:18|19|20)\d{2}[a-z]?\b", Flags::IGNORECASE).hits(&text);
    let source = regex!(
        r"\bdoi\b|10\.\d{4,9}/|https?://|\b(?:j\.|journal|chem\.|phys\.|soc\.|rev\.|lett\.|commun\.|proc\.|springer|elsevier|wiley|vol\.|pp\.|press)|\b\d{1,4}\s*[-–]\s*\d{1,5}\b",
        Flags::IGNORECASE
    );
    let author = regex!(
        r"^(?:\(?\[?\d{1,3}\]?\)?[.)]?\s+)?(?:[a-z]\)\s*)?(?:[A-Z][A-Za-z'`.-]+,\s*(?:[A-Z]\.\s*)+|(?:[A-Z]\.[\s-]*)+[A-Z][A-Za-z'`-]+\s*,|[A-Z][A-Za-z'`.-]+(?:\s+[A-Z][A-Za-z'`.-]+){0,2}\s*,\s*(?:[A-Z]\.\s*)+)"
    );
    author.hits(&text) && (year || source.hits(&text))
}
