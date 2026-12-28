//! 译文里原样留着的「Fig. 3」换成「图 3」。精修用，不问模型。
use super::references::{kind_of, ref_pattern};
use super::text::{is_cjk, math};
use retainpdf_py::{is_space, strip, Result};
use retainpdf_regex::{regex, Flags};

/// 返回（原来的片段，换成什么）。
///
/// `equation_label` 是全书多数用的叫法：式、方程、公式、等式。没有汉字的块、落在公式里的、
/// 同样的片段出现不止一次的都不动，定点修改要求片段唯一。
pub fn untranslated_ref_rewrites(translation: &str, equation_label: &str) -> Result<Vec<(String, String)>> {
    let mut rewrites = Vec::new();
    if !translation.contains(is_cjk) {
        return Ok(rewrites);
    }
    let spans = math().finditer(translation).map(|found| Ok(found?.span())).collect::<Result<Vec<_>>>()?;
    for found in ref_pattern().finditer(translation) {
        let found = found?;
        // scheme 的叫法不固定（流程图、方案、路线），不换。
        let (mut before, after) = match kind_of(&found) {
            Some("figure") => ("图", ""),
            Some("table") => ("表", ""),
            Some("equation") if matches!(equation_label, "公式" | "方程" | "等式") => (equation_label, ""),
            Some("equation") => ("式", ""),
            Some("problem") => ("习题", ""),
            Some("example") => ("例", ""),
            Some("appendix") => ("附录", ""),
            Some("section") => ("第", "节"),
            Some("chapter") => ("第", "章"),
            _ => continue,
        };
        let mut old = found.as_str().trim_end_matches(is_space).to_owned();
        let is_in_math = spans.iter().any(|span| span.start < found.end() && found.start() < span.end);
        if is_in_math || translation.matches(&old).count() != 1 {
            continue;
        }
        let ahead = &translation[..found.start()];
        if after.is_empty() && ahead.trim_end_matches(is_space).ends_with(before) {
            // 「如图 Fig. 3」：只留编号。
            before = "";
        }
        let new = format!("{before} {} {after}", chinese_numbers(found.name("numbers").unwrap_or_default())?);
        // 「见 Eqs. (5)」换成「见式 (5)」，汉字后面的空格一起换掉。
        if !before.is_empty() && ahead.strip_suffix(' ').is_some_and(|ahead| ahead.ends_with(is_cjk)) {
            let spaced = format!(" {old}");
            if translation.matches(&spaced).count() == 1 {
                old = spaced;
            }
        }
        rewrites.push((old, strip(&new).to_owned()));
    }
    Ok(rewrites)
}

/// `(5) to (7), (9)` 写成「(5) 至 (7)、(9)」。
fn chinese_numbers(numbers: &str) -> Result<String> {
    let separator = regex!(r"(\s*(?:,|and|&|or|to|through)\s*)", Flags::IGNORECASE);
    let mut out = String::new();
    for part in separator.split(strip(numbers), 0)?.into_iter().flatten() {
        out += match strip(part).to_lowercase().as_str() {
            "to" | "through" => " 至 ",
            "and" | "&" => " 和 ",
            "or" => " 或 ",
            "," => "、",
            _ => strip(part),
        };
    }
    Ok(out)
}
