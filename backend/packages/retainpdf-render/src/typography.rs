//! 中文排版的小毛病，在译文定稿之前统一处理。公式原样，没有汉字的不动。
//!
//! - 不该断开的地方换成不可断空格：引用词和编号（「图 2.7」）、数字和单位（「300 K」，没空格的补上）；
//! - 引号统一成“”‘’；括号里有汉字用全角，全是西文的引文用半角；
//! - 段首的「- 」「* 」换成「• 」；汉字之间单个的 … 换成 ……；
//! - 注释号这类纯上标公式紧贴前后的汉字。

use std::cmp::Reverse;
use std::sync::LazyLock;

use retainpdf_py::Result;
use retainpdf_regex::{escape, regex, Flags, Regex};

use crate::tokens::tokenize;

const NBSP: char = '\u{a0}';

/// 单个字母的只收 K：s、g、A、V 在化学、物理文里太容易和别的东西混（1s 轨道、3d）。
const UNITS: [&str; 51] = [
    "kJ/mol", "kcal/mol", "J/mol", "cm⁻¹", "cm-1", "kJ", "kcal", "mol", "mmol", "μmol", "µmol", "keV", "MeV", "GeV", "meV", "eV", "nm",
    "pm", "μm", "µm", "mm", "cm", "km", "Å", "GHz", "MHz", "kHz", "Hz", "GPa", "MPa", "kPa", "Pa", "bar", "atm", "Torr", "mL", "μL", "µL",
    "mg", "μg", "µg", "kg", "ms", "μs", "µs", "ns", "ps", "fs", "mV", "kV", "mA",
];
const MORE_UNITS: [&str; 7] = ["μA", "µA", "kW", "MW", "mW", "°C", "K"];

static UNIT: LazyLock<Regex> = LazyLock::new(|| {
    let mut units: Vec<&str> = UNITS.into_iter().chain(MORE_UNITS).collect();
    units.sort_by_key(|unit| Reverse(unit.chars().count()));
    let units: Vec<String> = units.into_iter().map(escape).collect();
    let pattern = format!(r"(?<![A-Za-z])([0-9](?:[0-9.,]*[0-9])?)[ \t]?({})(?![A-Za-z0-9])", units.join("|"));
    Regex::new(&pattern, Flags::NONE).expect("单位的正则")
});

fn is_han(char: char) -> bool {
    matches!(char, '\u{3400}'..='\u{9fff}' | '\u{f900}'..='\u{faff}')
}

/// 整段一起处理，引号才配得上对；公式先换成占位，最后放回去。
pub fn tidy(text: &str) -> Result<String> {
    if !text.contains(is_han) {
        return Ok(text.into());
    }
    let mut formulas = Vec::new();
    let mut held = String::with_capacity(text.len());
    for token in tokenize(text) {
        if token.is_math() {
            // 纯上标用另一种占位，好去掉它和汉字之间的空格
            let mark = if is_superscript(token.text)? { '\u{1}' } else { '\0' };
            held.push_str(&format!("{mark}{}{mark}", formulas.len()));
            formulas.push(token.text);
        } else {
            held.push_str(token.text);
        }
    }
    let text = tidy_words(&held)?;
    let text = regex!("(?<=[\u{3400}-\u{9fff}\u{f900}-\u{faff}，。、；：！？”’）])[ \\t]+(?=\\x01\\d+\\x01)").sub("", &text)?;
    let text = regex!("(\\x01\\d+\\x01)[ \\t]+(?=[\u{3400}-\u{9fff}\u{f900}-\u{faff}“‘（])").sub(r"\1", &text)?;
    let restore = |found: &retainpdf_regex::Match<'_, '_>| {
        let index = found.group(1).and_then(|index| index.parse::<usize>().ok());
        index.and_then(|index| formulas.get(index)).copied().unwrap_or(found.as_str()).to_owned()
    };
    Ok(regex!(r"[\x00\x01](\d+)[\x00\x01]").sub_with(&text, 0, restore)?)
}

/// 只有上标的行内公式：`$^{14}$`、`${}^{1,2}$`、`$^\dagger$`。
pub fn is_superscript(formula: &str) -> Result<bool> {
    let superscript = regex!(r"^\$\s*(?:\{\})?\^\s*(?:\{[0-9a-z,\-–*†‡§\\dagger\\ddagger\s]+\}|[0-9a-z*]|\\dagger|\\ddagger)\s*\$$");
    Ok(superscript.match_(formula)?.is_some())
}

fn tidy_words(text: &str) -> Result<String> {
    if !text.contains(is_han) {
        return Ok(text.into());
    }
    let group = |found: &retainpdf_regex::Match<'_, '_>, index| found.group(index).unwrap_or_default().to_owned();
    // 编号也可能是公式（「式 $(2.21)$」）
    let numbered = regex!("(参考文献|习题|例题|定理|引理|推论|定义|附录|公式|方程|图|表|式|节|章|题|例|第|页|卷|期)[ \\t]+(?=[0-9(（\\[IVX\\x00])");
    let text = numbered.sub_with(text, 0, |found| group(found, 1) + "\u{a0}")?;
    let text = regex!("([0-9])[ \\t]+(?=[章节页条款卷期部篇次版])").sub_with(&text, 0, |found| group(found, 1) + "\u{a0}")?;
    let text = UNIT.sub_with(&text, 0, |found| format!("{}{NBSP}{}", group(found, 1), group(found, 2)))?;
    let text = pair_quotes(text).replace('「', "“").replace('」', "”").replace('『', "‘").replace('』', "’");
    let text = regex!("\\(([^()（）]*[\u{3400}-\u{9fff}\u{f900}-\u{faff}][^()（）]*)\\)").sub(r"（\1）", &text)?;
    let latin = regex!("（([^（）\u{3400}-\u{9fff}\u{f900}-\u{faff}]*[A-Za-z][^（）\u{3400}-\u{9fff}\u{f900}-\u{faff}]*)）");
    let text = latin.sub_with(&text, 0, |found| {
        let inner = group(found, 1).replace('，', ", ").replace('；', "; ").replace('：', ": ");
        format!("({})", retainpdf_py::strip(&single_spaces(&inner)))
    })?;
    let text = regex!(r"(?m)^([ \t]*)[-*][ \t]+(?=\S)").sub(r"\1• ", &text)?;
    let beside_han = |char: Option<char>| char.is_some_and(|char| is_han(char) || "，。、；：！？”’）".contains(char));
    let lone = |found: &retainpdf_regex::Match<'_, '_>| {
        let (before, after) = (text[..found.start()].chars().next_back(), text[found.end()..].chars().next());
        if beside_han(before) || beside_han(after) { "……".into() } else { "…".into() }
    };
    Ok(regex!("(?<!…)…(?!…)").sub_with(&text, 0, lone)?)
}

/// 成对的英文直引号一开一合；数不成对的不动。
fn pair_quotes(text: String) -> String {
    let count = text.matches('"').count();
    if count == 0 || count % 2 == 1 {
        return text;
    }
    let mut opening = false;
    let pair = |char| match char {
        '"' => {
            opening = !opening;
            if opening { '“' } else { '”' }
        }
        other => other,
    };
    text.chars().map(pair).collect()
}

/// 连着的空格、制表符并成一个空格；单个的制表符留着。
pub fn single_spaces(text: &str) -> String {
    let mut out = String::with_capacity(text.len());
    let mut rest = text;
    while let Some(at) = rest.find([' ', '\t']) {
        out.push_str(&rest[..at]);
        let after = rest[at..].trim_start_matches([' ', '\t']);
        let blank = &rest[at..rest.len() - after.len()];
        out.push_str(if blank.len() > 1 { " " } else { blank });
        rest = after;
    }
    out + rest
}
