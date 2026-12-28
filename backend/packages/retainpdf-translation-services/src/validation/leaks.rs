//! 模型把不该给读者看的话写进了译文：协议外壳、向用户要原文、边想边改。
//!
//! 边想边改有三种样子。先交一版草稿，再来一句「Wait — … Correct it.」，最后才是改好的译文；拿不准时自问自答；
//! 用中文讲自己怎么译（「这段原文是 OCR 损坏严重的俄文，我需要按字面忠实翻译」）。
//! 讲怎么译的单看一个词会误伤正常译文，所以按行看：同一行里谈到两样「翻译这件事本身」的东西才算。
use retainpdf_py::{is_space, prefix, strip, Result};
use retainpdf_regex::{regex, Flags, Regex};

const I: Flags = Flags::IGNORECASE;

/// 译文是 JSON 外壳，或者在请用户提供原文。
pub fn looks_like_protocol_shell(text: &str) -> Result<bool> {
    let text = strip(text);
    let request = regex!(
        r"^(?:请\s*(?:提供|输入|给出|粘贴|发送)\s*(?:待翻译的?)?\s*(?:原文|文本|内容|source)(?:[。.!！?？\s]*)|(?:please\s+)?(?:provide|send|enter|paste)\s+(?:the\s+)?(?:source\s+)?(?:text|content)(?:\s+to\s+translate)?(?:[。.!！?？\s]*))$",
        I
    );
    if text.chars().count() <= 48 && request.fullmatch(text)?.is_some() {
        return Ok(true);
    }
    const FIELDS: &[&str] = &["\"translated_text\"", "\"translations\"", "“translated_text”", "“translations”"];
    Ok(text.starts_with('{') && FIELDS.iter().any(|field| text.contains(field)))
}

/// 段首的「打住」。
fn paragraph_start() -> &'static Regex {
    regex!(
        r"(?:^|\n)\s*(?:(?:wait|hmm+|actually|oops|correction|scratch that)\s*[—–\-,:：!！.]|(?:等等|稍等|更正|纠正|抱歉)\s*[，,:：—!！])",
        I
    )
}

/// 明说在改自己的回答、译法，或者在犹豫怎么译。不在段首也算。
fn correction_phrase() -> &'static Regex {
    regex!(
        r#"\b(?:i\s+(?:need|have|should|must)\s+to\s+(?:correct|fix|revise|redo|re-?translate)|let\s+me\s+(?:correct|fix|revise|redo|re-?translate)|correct(?:ing)?\s+(?:it|this|that|my\s+(?:reply|answer|response|translation|output))\b|(?:should|must)\s*(?:not|n't)\s+be\s+translated\s+as|the\s+correct\s+(?:output|translation|answer|reply)\s+is|my\s+(?:previous|earlier|last)\s+(?:reply|answer|response|translation|output)|(?:not|instead\s+of)\s+the\s+source\s+(?:text\s+)?repeated|i(?:'ll|’ll|\s+will)\s+(?:use|keep|go\s+with|translate|render|output|leave)\b|keep\s+(?:["“'‘][^"”'’\n]{1,60}["”'’]|it|this|that|them)\s+as[- ]is\b|(?:better|best|safer)\s+to\s+(?:keep|leave|translate|use|preserve)\b|the\s+source\s+(?:text\s+)?says\b|translate\s+(?:it\s+|this\s+)?as\s+an?\s+(?:heading|title|label)\b)"#,
        I
    )
}

/// 中文的纠正话术，只在和「译」连在一起时才算。
fn chinese_correction() -> &'static Regex {
    regex!(r"(?:不应|不该|不能)(?:被)?(?:译|翻译)(?:为|成)|(?:上面|上述|刚才)的?(?:译文|翻译|回答)(?:有误|错了|不对)")
}

fn has_chinese(text: &str) -> bool {
    text.contains(|char| ('一'..='鿿').contains(&char))
}

/// 谈「翻译这件事」的几类说法，各带一个原文里的对应说法：原文本来就在讲这件事时，这一类不算数。
fn talks_about_translating() -> [(&'static Regex, &'static Regex); 8] {
    [
        (regex!(r#"原文|原句|原词|(?:这|该|此)段(?:文字|内容|文本)|这里的[「“"]"#), regex!(r"original|source|оригинал|исходн", I)),
        (regex!(r"译文|翻译|译为|译成|译出|照译|直译|意译|音译|不译"), regex!(r"translat|перев|übersetz|tradu", I)),
        (
            regex!(r"按(?:照)?(?:规则|要求|提示|指示|忠实原则)|根据(?:规则|要求|提示|指示)|忠实原则"),
            regex!(r"rule|instruction|requir|правил|требован|указан", I),
        ),
        (
            regex!(
                r"OCR|乱码|损坏|粘连|残缺|拼写错误|保持原样|保留原样|原样保留|保留原文|不补全|不修正|无法(?:可靠)?(?:还原|辨识|辨认)"
            ),
            regex!(r"OCR|garbl|corrupt|damag|поврежд|разруш", I),
        ),
        (regex!(r"我(?:需要|要|将|会|只|先|来|输出|按|把|照常|继续)"), regex!(r"\b(?:I|my|я|мне|мы)\b", I)),
        (
            regex!(
                r"(?:只|直接|原样|保持|如下)输出|输出(?:译文|为|如下|纯译文)|如下[:：]\s*$|最终译文|正确译文|(?:译文|翻译)应为|输出的译文|(?:改正|修正|更正)(?:式|后的?)?译文|(?:译文|翻译)(?:需要|必须|应当?|要)(?:准确|忠实|完整|通顺|精确)"
            ),
            regex!(r"output|вывод|follow|below|ниже|следующ", I),
        ),
        (
            regex!(r"用户(?:轮次|消息|侧)|系统(?:提示|消息|侧)|(?:系统|用户)\s*/\s*(?:系统|用户)|工具返回|翻译任务"),
            regex!(r"\b(?:user|system|tool|prompt|task)\b", I),
        ),
        (
            regex!(r"意为|意思是|疑为|疑似|误写|笔误|之误"),
            regex!(r"mean|означа|i\.e\.|т\.\s?е\.|вероятно|probabl", I),
        ),
    ]
}

/// 这句话原文里就有。
fn is_in_source(found: &str, source: &str) -> Result<bool> {
    let spaces = regex!(r"\s+");
    let needle = strip(found).trim_matches(|char| "—–-,:：!！.，".contains(char));
    let needle = spaces.sub(" ", needle)?.to_lowercase();
    Ok(!needle.is_empty() && spaces.sub(" ", source)?.to_lowercase().contains(&needle))
}

/// 第一行用中文讲自己怎么译的行首。夹在括号里的译者注不算，译文本身能用；整行都是括号里的话照样算。
fn talking_line(source: &str, translated: &str) -> Result<Option<usize>> {
    let mut offset = 0;
    for line in translated.split('\n') {
        let outside = regex!(r"（[^（）]*）|\([^()]*\)").sub("", line)?;
        let text = if has_chinese(&outside) { &outside } else { line };
        if has_chinese(text) {
            let mut kinds = 0;
            for (word, source_word) in talks_about_translating() {
                if let Some(found) = word.search(text)? {
                    kinds += usize::from(source_word.search(source)?.is_none() && !source.contains(found.as_str()));
                }
            }
            if kinds >= 2 {
                return Ok(Some(offset + line.len() - line.trim_start_matches(is_space).len()));
            }
        }
        offset += line.len() + 1;
    }
    Ok(None)
}

/// 第一处自言自语的第一个字在哪。
fn leak_position(source: &str, translated: &str) -> Result<Option<usize>> {
    if strip(translated).is_empty() {
        return Ok(None);
    }
    let mut first = talking_line(source, translated)?;
    let mut note = |at: usize| first = Some(first.map_or(at, |first| first.min(at)));
    for found in correction_phrase().finditer(translated) {
        let found = found?;
        if !is_in_source(found.as_str(), source)? {
            note(found.start());
            break;
        }
    }
    if let Some(found) = chinese_correction().search(translated)? {
        note(found.start());
    }
    for found in paragraph_start().finditer(translated) {
        let found = found?;
        // 要落在 Wait 的 W 上，不是前面的空行。
        let start = found.end() - found.as_str().trim_start_matches(is_space).len();
        if is_in_source(found.as_str(), source)? {
            continue;
        }
        let paragraph = first_line(&translated[start..]);
        // 单独一个「等等，」可能是正常译文，要看这一段在不在说改、译。
        let is_mild = ["等等", "稍等", "抱歉"].iter().any(|word| paragraph.starts_with(word));
        if is_mild && !["译", "改正", "纠正", "更正", "修正"].iter().any(|word| paragraph.contains(word)) {
            continue;
        }
        note(start);
        break;
    }
    Ok(first)
}

fn first_line(text: &str) -> &str {
    text.split('\n').next().unwrap_or_default()
}

/// 交了一版以后另起一段「Wait — …」，说的是怎么译、留不留。
fn talks_after_a_draft(source: &str, translated: &str) -> Result<bool> {
    let pattern = regex!(r"\S\s*\n\s*\n\s*(?:wait|hmm+|actually)\s*[—–\-,:.][^\n]*\b(?:translat\w*|source|literal|rules?)\b", Flags::IGNORECASE);
    Ok(pattern.search(translated)?.is_some() && pattern.search(source)?.is_none())
}

/// 译文里混进了自言自语时，是那一行（截到 120 个字）；没有是空串。一个汉字都没有、又不是自问自答的归残留英文管。
pub fn self_correction_leak<'t>(source: &str, translated: &'t str) -> Result<&'t str> {
    // 原样留着的短块（`-Bus` 这样的开关）也会自问自答，那时整段都是英文
    if !has_chinese(translated) && !talks_after_a_draft(source, translated)? {
        return Ok("");
    }
    Ok(leak_position(source, translated)?.map_or("", |at| {
        let line_start = translated[..at].rfind('\n').map_or(0, |newline| newline + 1);
        prefix(first_line(strip(&translated[line_start..])), 120)
    }))
}

/// 纠正之后给的那一版：最后一处自言自语所在行之后的内容。之后什么都没写是空串。
/// 只管切，取出来的照样要过完整的校验。
pub fn text_after_self_correction<'t>(source: &str, translated: &'t str) -> Result<&'t str> {
    let mut rest = translated;
    for _ in 0..5 {
        let Some(at) = leak_position(source, rest)? else { return Ok(strip(rest)) };
        let Some(newline) = rest[at..].find('\n') else { return Ok("") };
        rest = &rest[at + newline + 1..];
    }
    Ok("")
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn finds_the_correction_and_cuts_it_off() {
        let source = "Two views of allene.";
        let text = "丙烯的两种视图。\n\nWait—\"allene\" should not be translated as 烯丙烷. Correct it.\n丙二烯的两种视图。";
        assert!(self_correction_leak(source, text).unwrap().starts_with("Wait—"));
        assert_eq!(text_after_self_correction(source, text).unwrap(), "丙二烯的两种视图。");
        assert_eq!(self_correction_leak("Wait, he said.", "Wait, 他说。").unwrap(), "");
        let kept = "• -Bus\n\nWait—the source is a bullet with an option name. Per the rules, keep it.\n\n• -Bus";
        assert!(self_correction_leak("• -Bus", kept).unwrap().starts_with("Wait—"));
        assert_eq!(text_after_self_correction("• -Bus", kept).unwrap(), "• -Bus");
    }

    #[test]
    fn one_word_about_translating_is_not_enough() {
        let leaked = "这段原文是OCR损坏严重的俄文工程说明，我需要按字面忠实翻译。";
        assert_eq!(self_correction_leak("План", leaked).unwrap(), leaked);
        assert_eq!(self_correction_leak("План", "注意！根据规则 14.13330 设计。").unwrap(), "");
        assert_eq!(self_correction_leak("План", "采用混凝土（原文“демона”疑为“бетона”之误，按语义译出）").unwrap(), "");
        assert_eq!(self_correction_leak("План", "苹果、香蕉\n等等，都行。").unwrap(), "");
    }

    #[test]
    fn protocol_shell() {
        assert!(looks_like_protocol_shell(" {\"translated_text\": \"x\"} ").unwrap());
        assert!(looks_like_protocol_shell("请提供待翻译的原文。").unwrap());
        assert!(!looks_like_protocol_shell("{x} 是集合。").unwrap());
    }
}
