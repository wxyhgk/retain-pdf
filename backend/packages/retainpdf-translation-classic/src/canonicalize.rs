//! 规整模型给的译文，再查能不能要。
use retainpdf_json::{object, Value};
use retainpdf_language::{is_copy, kept_reason};
use retainpdf_math::direct_typst::normalize_direct_typst_translation;
use retainpdf_model_client::payload::{normalize_decision, KEEP_ORIGIN_LABEL};
use retainpdf_model_client::structured::unwrap_translation_shell;
use retainpdf_py::{str_or_empty, strip, truthy, Py, Result};
use retainpdf_regex::{regex, Flags, Match};
use retainpdf_translation_services::validation::{
    is_direct_math, must_translate, review_placeholders, should_reject_keep_origin, unit_source_text, Issue, Reason, Rejection,
    Reviewer,
};
use std::collections::{HashMap, HashSet};

use crate::error;
use crate::placeholders::{drop_repeated, rebuilt};

pub fn has_cjk(text: &str) -> bool {
    text.chars().any(|char| ('\u{4e00}'..='\u{9fff}').contains(&char))
}

pub fn is_kept(payload: &Value) -> bool {
    normalize_decision(&str_or_empty(&payload["decision"])) == KEEP_ORIGIN_LABEL
}

/// 模型没说原因、只是把原文照抄回来时记的原因。
const COPIED: &str = "模型原样交回";
const DECLARED: &str = "模型说不用翻";

/// 模型明说了整块为什么不用翻。
pub fn is_declared(payload: &Value) -> bool {
    let reason = str_or_empty(&payload["keep_reason"]);
    is_kept(payload) && !reason.is_empty() && reason != COPIED
}

fn kept(reason: &str) -> Value {
    object! { "decision" => KEEP_ORIGIN_LABEL, "translated_text" => "", "final_status" => "kept_origin", "keep_reason" => reason }
}

pub fn canonicalize(item: &Value, payload: &Value) -> Result<Value> {
    let id = item.text("item_id")?;
    let text = payload.text("translated_text")?;
    let mut text = drop_reminders(&unwrap_translation_shell(strip(&text), &id))?;
    let is_settled = truthy(&payload["keep_reason"]) || truthy(&payload["translation_diagnostics"]);
    if is_kept(payload) && !is_settled {
        return Ok(kept(DECLARED));
    }
    if is_kept(payload) || text.is_empty() {
        return Ok(rebuilt(payload, &text));
    }
    if let Some(reason) = kept_reason(&text) {
        return Ok(kept(if reason.is_empty() { DECLARED } else { reason }));
    }
    let source = strip(unit_source_text(item)?);
    if let Some(repaired) = drop_repeated(source, &text)? {
        text = repaired;
    }
    // 给命令名加的反引号，排出来就是两个多余的符号；代码块的留着，后面要靠它认出没剥开的外壳
    if text.contains('`') && !text.contains("```") && !source.contains('`') {
        text = text.replace('`', "");
    }
    // 去重以后可能就空了，后面几步对空串都没有动作
    text = translate_leading_where(drop_echo(source, text))?;
    if is_copy(source, &text) && !must_translate(item)? {
        return Ok(kept(COPIED));
    }
    if !text.is_empty() && is_direct_math(item)? {
        text = normalize_direct_typst_translation(&text);
    }
    Ok(rebuilt(payload, &restore_bullet(source, restore_bracket_citations(source, &text)?)))
}

/// 列表项开头的圆点，模型有时漏掉。
fn restore_bullet(source: &str, translated: String) -> String {
    const BULLETS: [char; 6] = ['•', '◦', '▪', '■', '●', '○'];
    match source.chars().next().filter(|mark| BULLETS.contains(mark)) {
        // 换了一种圆点、写成横线的不动
        Some(mark) if !translated.is_empty() && !translated.starts_with(BULLETS) && !translated.starts_with(['·', '-', '–', '—', '$', '°']) => {
            format!("{mark} {translated}")
        }
        _ => translated,
    }
}

/// 接口往对话里塞的提醒，模型有时照抄进译文；没闭合的从标签起到结尾都算。
fn drop_reminders(text: &str) -> Result<String> {
    if !text.contains('<') {
        return Ok(text.into());
    }
    let reminder = regex!(r"<(ip_reminder|system[_-]reminder)>.*?(?:</\1>|\Z)", Flags::IGNORECASE | Flags::DOTALL);
    Ok(strip(&reminder.sub("", text)?).into())
}

/// 模型先把原文抄一遍再接中文译文：去掉抄的那段。
fn drop_echo(source: &str, text: String) -> String {
    if source.chars().count() < 8 {
        return text;
    }
    match text.strip_prefix(source).map(strip) {
        Some(rest) if has_cjk(rest) => rest.into(),
        _ => text,
    }
}

/// 中文译文开头留着英文 "where"（教材里公式后面接的那种）。
fn translate_leading_where(text: String) -> Result<String> {
    let Some(end) = regex!(r"^where\s+(?=\S)", Flags::IGNORECASE).match_(&text)?.map(|found| found.end()) else { return Ok(text) };
    let rest = &text[end..];
    if !has_cjk(rest) {
        return Ok(text);
    }
    Ok(format!("其中{}{rest}", if rest.starts_with('$') { " " } else { "" }))
}

macro_rules! cite {
    () => {
        r"\d{1,4}(?:\s*[,，–—\-−]\s*\d{1,4})*"
    };
}

/// 原文是行内方括号 `[n]`，译文写成了上标的就换回 `[n]`：模型只改一部分，同一篇会两种样式混排。
///
/// 原文同一组编号本来就是上标的不动；不带方括号、紧贴数字字母的是幂或单位，不动。
fn restore_bracket_citations(source: &str, translated: &str) -> Result<String> {
    if !translated.contains('$') || !source.contains('[') {
        return Ok(translated.into());
    }
    let outside = regex!(r"\$\$.*?\$\$|\$[^$]*\$|<sup>.*?</sup>|\^\s*\{[^}]*\}", Flags::DOTALL).sub(" ", source)?;
    let mut brackets: HashMap<String, &str> = HashMap::new();
    for found in regex!(concat!(r"\[\s*(", cite!(), r")\s*\]"), Flags::NONE).finditer(&outside) {
        let found = found?;
        brackets.entry(citation_key(found.group(1).unwrap_or(""))?).or_insert(found.as_str());
    }
    if brackets.is_empty() {
        return Ok(translated.into());
    }
    let superscript = regex!(
        concat!(
            r"<sup>\s*\[?\s*(", cite!(), r")\s*\]?\s*</sup>|\^\s*\{\s*\[?\s*(", cite!(), r")\s*\]?\s*\}|\^\s*(\d{1,4})"
        ),
        Flags::NONE
    );
    let mut raised = HashSet::new();
    for found in superscript.finditer(source) {
        raised.insert(citation_key(found?.groups().into_iter().flatten().next().unwrap_or(""))?);
    }
    let span = regex!(
        concat!(r"([ \t]*)\$\s*\^\s*\{\s*(\[\s*", cite!(), r"\s*\]|", cite!(), r")\s*\}\s*\$([ \t]*)"),
        Flags::NONE
    );
    let replace = |found: &Match| -> Option<String> {
        let [lead, body, trail] = [1, 2, 3].map(|group| found.group(group).unwrap_or(""));
        let key = citation_key(body.trim_matches(['[', ']', ' ', '\t'])).ok()?;
        let original = brackets.get(&key).filter(|_| !raised.contains(&key))?;
        let before = translated[..found.start()].chars().next_back().filter(char::is_ascii);
        let after = translated[found.end()..].chars().next().filter(char::is_ascii);
        if !body.starts_with('[') && lead.is_empty() && before.is_some_and(|char| char.is_ascii_alphanumeric()) {
            return None;
        }
        // 中文里 [n] 直接贴着前后文，挨着英文才留空格
        let is_word = |char: char| !retainpdf_py::is_space(char);
        let lead = if before.is_some_and(is_word) { lead } else { "" };
        let trail = if after.is_some_and(|char| is_word(char) && !".,;:!?)]".contains(char)) { trail } else { "" };
        Some(format!("{lead}{original}{trail}"))
    };
    Ok(span.sub_with(translated, 0, |found| replace(found).unwrap_or_else(|| found.as_str().into()))?)
}

/// 编号写法不同的算同一组：连字符种类、空格不计。
fn citation_key(body: &str) -> Result<String> {
    let compact = regex!(r"\s+", Flags::NONE).sub("", body)?.replace('，', ",");
    Ok(regex!(r"[–—−]", Flags::NONE).sub("-", &compact)?)
}

/// 译文不能要就报错。
pub fn validate(item: &Value, payload: &Value) -> error::Result<()> {
    let id = item.text("item_id")?;
    if is_kept(payload) {
        if should_reject_keep_origin(item, payload)? {
            let result = [(&*id, payload.clone())].into_iter().collect();
            return Err(Rejection::new(&*id, Reason::SuspiciousKeepOrigin { result }).into());
        }
        return Ok(());
    }
    let issues = Reviewer::new(&[]).review(item, payload)?;
    reject(item, &payload.text("translated_text")?, issues)
}

/// 只查占位符，明知还有英文的译文用。
pub fn validate_placeholders(item: &Value, translated: &str) -> error::Result<()> {
    reject(item, translated, review_placeholders(&item.text("item_id")?, unit_source_text(item)?, translated)?)
}

fn reject(item: &Value, translated: &str, issues: Vec<Issue>) -> error::Result<()> {
    let names = |issue: &Issue, key: &str| -> Vec<String> {
        let names = issue.details.get(key).and_then(Value::as_array).unwrap_or_default();
        names.iter().map(|name| str_or_empty(name).into_owned()).collect()
    };
    for issue in issues.iter().filter(|issue| issue.is_error()) {
        let reason = match issue.kind {
            "empty_translation" => return Err(Rejection::new(&*issue.item_id, Reason::Empty).into()),
            "math_delimiter_unbalanced" => Reason::Math { detail: String::new() },
            "math_braces_unbalanced" | "math_unrenderable" => Reason::Math { detail: issue.message.clone() },
            "protocol_shell_output" | "context_bleed" | "self_correction_leak" => Reason::Protocol,
            "english_residue" | "mixed_english_residue" => Reason::EnglishResidue,
            "truncated_translation" => {
                Reason::Truncated { ratio: issue.details.get("ratio").and_then(Value::as_f64).unwrap_or(0.0) }
            }
            "unexpected_placeholder" => Reason::UnexpectedPlaceholder { unexpected: names(issue, "unexpected") },
            "placeholder_inventory_mismatch" => Reason::PlaceholderInventory {
                source: names(issue, "source_sequence"),
                translated: names(issue, "translated_sequence"),
            },
            _ => continue,
        };
        return Err(Rejection::new(&*issue.item_id, reason).with_texts(unit_source_text(item)?, translated).into());
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn keeping_the_original_always_has_a_reason() {
        let kept = |source: &str, translated: &str| {
            let item = object! { "item_id" => "a", "block_type" => "text", "block_kind" => "text", "source_text" => source };
            let payload = canonicalize(&item, &object! { "decision" => "translate", "translated_text" => translated }).unwrap();
            (validate(&item, &payload).is_ok(), payload.text("keep_reason").unwrap().to_string())
        };
        let nmr = "1H NMR (400 MHz) 7.26 (s, 1H) Yield 85 %";
        assert_eq!(kept(nmr, "【保留原文】核磁数据"), (true, "核磁数据".into()));
        assert_eq!(kept(nmr, nmr), (true, COPIED.into()));
        let prose = "The final energy is evaluated at the end of the cycle.";
        assert!(!kept(prose, "【保留原文】专名").0, "有整句的话，说不用翻也不行");
        assert!(!kept(prose, prose).0);
    }

    #[test]
    fn stray_backticks_go_but_code_fences_stay() {
        let item = retainpdf_json::object! { "item_id" => "a", "source_text" => "Run git status first." };
        let text = |translated: &str| {
            let payload = retainpdf_json::object! { "decision" => "translate", "translated_text" => translated };
            canonicalize(&item, &payload).unwrap().text("translated_text").unwrap().to_string()
        };
        assert_eq!(text("先运行 `git status`。"), "先运行 git status。");
        let fenced = "```json\n{\"answer\": \"先运行\"}\n```";
        assert_eq!(text(fenced), fenced);
    }

    #[test]
    fn bracket_citations_come_back_but_true_superscripts_stay() {
        let turned = |source, text| restore_bracket_citations(source, text).unwrap();
        for (source, text, expected) in [
            ("strychnos alkaloids [12–17]. Considerable research [18].", "马钱子碱类 $^{[12-17]}$。大量研究 $^{[18]}$。", "马钱子碱类[12–17]。大量研究[18]。"),
            ("as reported previously [3, 5] and [7].", "如先前报道 $^{3, 5}$ 以及 $^{7}$ 所述。", "如先前报道[3, 5]以及[7]所述。"),
            ("assigned by VEDA [36] package", "通过 VEDA $^{[36]}$ package 指认", "通过 VEDA [36] package 指认"),
        ] {
            assert_eq!(turned(source, text), expected);
        }
        for (source, text) in [
            ("as shown previously<sup>117</sup>.", "如先前所示 $^{117}$。"),
            ("replaced by C–H units. ^{[1]} As early as 1963, ^{[2]}", "被 C–H 单元取代。 $^{[1]}$ 早在1963年 $^{[2]}$"),
            ("characterized by <sup>1</sup>H NMR as in [1].", "通过 $^{1}$H NMR 表征，如[1]所示。"),
            ("a rate of 10^3 per second [3].", "速率为 10$^{3}$ 每秒[3]。"),
            ("spiro[carbazole-1,2′-[1,3]dithiolane] and <sup>13</sup>C NMR", "螺[咔唑-1,2′-[1,3]二硫杂环戊烷]与 $^{13}$C NMR"),
            ("the vector $ [12] $ is", "向量 $^{12}$ 是"),
            ("as shown previously.", "如先前所示 $^{[12]}$。"),
        ] {
            assert_eq!(turned(source, text), text);
        }
    }

    #[test]
    fn a_leading_where_is_translated_only_before_chinese() {
        let turned = |text: &str| translate_leading_where(text.into()).unwrap();
        assert_eq!(turned("where $V$ 是势能算符"), "其中 $V$ 是势能算符");
        assert_eq!(turned("Where 电子的位置矢量为"), "其中电子的位置矢量为");
        assert_eq!(turned("where the energy is minimal"), "where the energy is minimal");
        assert_eq!(turned("其中 where 不在开头"), "其中 where 不在开头");
    }
}
