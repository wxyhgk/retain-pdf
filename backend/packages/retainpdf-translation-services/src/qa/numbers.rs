//! 数字对不对得上。偏保守，宁可漏掉：
//! 1,000 和 1000、3 billion 和 30 亿、7.61 × 10^{-19} 和 7.61e-19 都算一样；1960s 该写「20 世纪 60 年代」；
//! 十以内的整数译成中文数字、two 译成 2 都行。引用里的编号归 [`super::references`]，这里先抹掉。
use super::decimal::Decimal;
use super::references::{citation_numbers, remove_citations, remove_refs, source_refs};
use super::text::{excerpt, plain_dashes, strip_math};
use super::{Severity, Unit, Violation};
use retainpdf_json::{object, Value};
use retainpdf_py::{int, is_digits, strip, unicode::casefold, Error, Py, Result};
use retainpdf_regex::{is_word, regex, Flags, Match, Regex};
use std::collections::HashSet;

pub(super) const CHECK: &str = "numbers";

/// 返回一共核对了几个数。
pub(super) fn check(units: &[Unit], out: &mut Vec<Violation>) -> Result<i64> {
    let mut count = 0;
    for unit in units {
        check_unit(unit, &mut count, out)?;
    }
    Ok(count)
}

fn check_unit(unit: &Unit, count: &mut i64, out: &mut Vec<Violation>) -> Result<()> {
    let mut report = |kind, severity, message: String, evidence: Value, source: &str, translated: &str| -> Result<()> {
        let mut evidence = evidence;
        evidence.set("source_excerpt", excerpt(&unit.source, source))?;
        evidence.set("translation_excerpt", excerpt(&unit.translated, translated))?;
        out.push(Violation::of_unit(unit, CHECK, kind, severity, message, evidence));
        Ok(())
    };
    let mut source = plain_dashes(&joined(&remove_refs(&unit.source)?)?);
    // 两边的文献引用都抹掉，不然「[113,114]」会被当成千分位的 113114。
    let translation = plain_dashes(&joined(&remove_citations(&unit.translated)?)?);

    let source_sci = take_scientific(&mut source)?;
    let mut rest = translation.clone();
    let mut translated = take_scientific(&mut rest)?;
    let mut abbreviated = Vec::new();
    let pattern = regex!(r"(?<![\d.\w])(\d+(?:\.\d+)?)([KMB])\b");
    source = take(pattern, &source, |found| {
        let plain = Decimal::parse(&found[1]);
        let power = match &*found[2] {
            "K" => 3,
            "M" => 6,
            _ => 9,
        };
        abbreviated.push((plain.times_ten_to(power)?, plain, found[0].clone()));
        Ok(true)
    })?;
    let pattern = regex!(r"(?<![\d.])(\d+(?:\.\d+)?)\s*(thousand|million|billion|trillion)s?\b", Flags::IGNORECASE);
    let source_scaled = take_scaled(pattern, &mut source, |word| {
        Some(match word.to_lowercase().as_str() {
            "thousand" => 3,
            "million" => 6,
            "billion" => 9,
            "trillion" => 12,
            _ => return None,
        })
    })?;
    let pattern = regex!(r"(?<![\d.])(\d+(?:\.\d+)?)\s*(万亿|千亿|百亿|十亿|千万|百万|十万|亿|万|千)");
    translated.extend(take_scaled(pattern, &mut rest, |word| {
        Some(match word {
            "万亿" => 12,
            "千亿" => 11,
            "百亿" => 10,
            "十亿" => 9,
            "亿" => 8,
            "千万" => 7,
            "百万" => 6,
            "十万" => 5,
            "万" => 4,
            _ => 3,
        })
    })?);
    let translated_plain = plain_numbers(&rest)?;
    let mut translated_values: HashSet<Decimal> = translated.into_iter().map(|(value, _)| value).collect();
    translated_values.extend(translated_plain.iter().map(|number| Decimal::parse(number)));

    let mismatch = |value: &Decimal, raw: &str| {
        let message = format!("数值在译文中对不上：{}（应为 {}）", strip(raw), for_people(value)?);
        Ok::<_, Error>((message, object! { "expected_value" => value.to_text(), "source_token" => strip(raw) }))
    };
    for (value, plain, raw) in &abbreviated {
        *count += 1;
        if !translated_values.contains(value) && !translated_values.contains(plain) {
            let (message, evidence) = mismatch(value, raw)?;
            report("number_scale_mismatch", Severity::Major, message, evidence, raw, "")?;
        }
    }
    let sci = source_sci.iter().map(|found| (found, "sci_notation_mismatch"));
    for ((value, raw), kind) in sci.chain(source_scaled.iter().map(|found| (found, "number_scale_mismatch"))) {
        *count += 1;
        if !translated_values.contains(value) {
            let (message, evidence) = mismatch(value, raw)?;
            report(kind, Severity::Critical, message, evidence, raw, "")?;
        }
    }

    let mut translated_percents = HashSet::new();
    for found in regex!(r"(?<![\d.])(\d+(?:\.\d+)?)\s*(?:%|％|\\%)").finditer(&translation) {
        translated_percents.insert(canonical(found?.group(1).unwrap_or_default()));
    }
    let mut source_percents = Vec::new();
    let pattern = regex!(r"(?<![\d.])(\d+(?:\.\d+)?)\s*(?:%|\\%|percent\b|per cent\b)", Flags::IGNORECASE);
    for found in pattern.finditer(&source) {
        let found = found?;
        let number = canonical(found.group(1).unwrap_or_default());
        *count += 1;
        let is_kept = translated_percents.contains(&number) || translation.contains("百分之");
        if !is_kept && translated_plain.contains(&number) {
            let raw = strip(found.as_str());
            let message = format!("百分数 {raw} 在译文中丢了百分号");
            let evidence = object! { "source_token" => raw };
            report("percent_dropped", Severity::Major, message, evidence, found.as_str(), &number)?;
        }
        source_percents.push(number);
    }

    let mut decades = HashSet::new();
    let mut decade_parts = HashSet::new();
    for found in regex!(r"(?<![\d])((1[0-9]|20)(\d)0)(?:'?s)\b").finditer(&source) {
        let found = found?;
        let (raw, year) = (found.as_str(), found.group(1).unwrap_or_default());
        let century = if found.group(2) == Some("20") { 21 } else { 10 + year[1..2].parse::<i64>().unwrap_or(0) + 1 };
        let decade = format!("{}0", found.group(3).unwrap_or_default());
        *count += 1;
        decades.insert(year.to_owned());
        decade_parts.extend([century.to_string(), decade.clone()]);
        let expected = format!("{century} 世纪 {decade} 年代");
        let is_in = |pattern: String| Ok::<_, Error>(Regex::new(&pattern, Flags::NONE)?.search(&translation)?.is_some());
        if is_in(format!(r"{century}\s*世纪\s*{decade}\s*年代"))? {
            continue;
        }
        if is_in(format!(r"(?<!\d){year}(?!\d)"))? {
            let message = format!("年代 {raw} 建议写作「{expected}」");
            report("decade_style", Severity::Minor, message, object! { "expected" => expected }, raw, year)?;
        } else {
            let evidence = object! { "missing" => vec![year], "expected" => expected };
            report("number_missing", Severity::Critical, format!("年代 {raw} 在译文中缺失"), evidence, raw, "")?;
        }
    }

    let mut source_numbers = plain_numbers(&source)?;
    source_numbers.retain(|number| !decades.contains(number));
    *count += source_numbers.len() as i64;
    let mut known: HashSet<String> = translated_values.iter().map(Decimal::to_text).collect();
    known.extend(translated_plain.iter().cloned());
    let mut missing: Vec<&str> = Vec::new();
    for number in &source_numbers {
        let is_in_chinese = small(number).is_some_and(|number| unit.translated.contains(CHINESE_DIGITS[number]));
        if !known.contains(number) && !is_in_chinese && !missing.contains(&&**number) {
            missing.push(number);
        }
    }
    // 没包进 $ 的 LaTeX、拆成单个的数字，是 OCR 认坏了的公式，对不上多半是原文本身错了，降一档。
    let is_ocr_noisy = regex!(
        r"\\[A-Za-z]+\s*\{|\{\s*\d|(?<![\d.])\d \d(?![\d.])|(?<![\d.])\d \d(?: \d)+(?![\d.])|\d+\.\d+\.\d"
    )
    .search(&strip_math(&unit.source)?)?
    .is_some();
    let listed = |numbers: &[&str]| numbers.iter().take(8).copied().collect::<Vec<_>>().join("、");
    if let Some(first) = missing.first() {
        // 只丢了个位数，多半是 OCR 把 O 认成 0，或者译成了中文数词。
        let is_minor = is_ocr_noisy || missing.iter().all(|number| number.len() == 1);
        let severity = if is_minor { Severity::Major } else { Severity::Critical };
        let message = format!("原文中的数字在译文中缺失：{}", listed(&missing));
        let evidence = object! { "missing" => missing.clone(), "source_ocr_suspect" => is_ocr_noisy };
        report("number_missing", severity, message, evidence, first, "")?;
    }

    known = ref_numbers(&unit.source)?;
    known.extend(source_sci.iter().chain(&source_scaled).map(|(value, _)| value.to_text()));
    known.extend(abbreviated.iter().flat_map(|(value, plain, _)| [value.to_text(), plain.to_text()]));
    known.extend(source_percents);
    known.extend(source_numbers);
    known.extend(decade_parts);
    let month = regex!(
        r"\b(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\b\.?",
        Flags::IGNORECASE
    );
    // 「May 26」译成「5 月 26 日」，月份名换成了数字。
    let has_month = month.search(&unit.source)?.is_some() && regex!(r"\d\s*月").search(&unit.translated)?.is_some();
    let folded = casefold(&unit.source);
    let mut extra: Vec<&str> = Vec::new();
    for number in &translated_plain {
        let is_word = small(number).is_some_and(|number| has_number_word(&folded, number));
        let is_month = has_month && number.parse().is_ok_and(|number: u8| (1..=12).contains(&number));
        if !known.contains(number) && !is_word && !is_month && !extra.contains(&&**number) {
            extra.push(number);
        }
    }
    if let Some(first) = extra.first() {
        let severity = if is_ocr_noisy { Severity::Minor } else { Severity::Major };
        let message = format!("译文出现了原文没有的数字：{}", listed(&extra));
        let evidence = object! { "extra" => extra.clone(), "source_ocr_suspect" => is_ocr_noisy };
        report("number_extra", severity, message, evidence, "", first)?;
    }
    Ok(())
}

// ── 找数字 ──────────────────────────────────────────────────────────────────

fn canonical(number: &str) -> String {
    Decimal::parse(number).to_text()
}

/// 带上「万」「亿」，写给人看。
fn for_people(value: &Decimal) -> Result<String> {
    for (label, power) in [("万亿", 12), ("亿", 8), ("万", 4)] {
        if value.is_at_least_ten_to(power) {
            return Ok(format!("{} {label}", value.times_ten_to(-power)?.to_text()));
        }
    }
    Ok(value.to_text())
}

fn plain_numbers(text: &str) -> Result<Vec<String>> {
    // 前面紧挨着「数字.」才是小数的后半截；「No.112T503」里的 112 要认。
    regex!(r"(?<!\d)(?<!\d\.)\d+(?:\.\d+)?(?!\d)").finditer(text).map(|found| Ok(canonical(found?.as_str()))).collect()
}

/// 把找到的换成空格；`found` 拿到各组的文字，返回假是留着不动。
fn take(pattern: &Regex, text: &str, mut found: impl FnMut(Vec<String>) -> Result<bool>) -> Result<String> {
    let (mut out, mut last) = (String::with_capacity(text.len()), 0);
    for place in pattern.finditer(text) {
        let place = place?;
        let groups = (0..=pattern.groups()).map(|group| place.group(group).unwrap_or_default().to_owned()).collect();
        if found(groups)? {
            out += &text[last..place.start()];
            out.push(' ');
            last = place.end();
        }
    }
    Ok(out + &text[last..])
}

type Values = Vec<(Decimal, String)>;

/// `7.61 × 10^{-19}`、`7.61e-19`，从文字里拿走。
fn take_scientific(text: &mut String) -> Result<Values> {
    let mut values = Vec::new();
    let powers = regex!(r"(?<![\d.])(\d+(?:\.\d+)?)\s*(?:×|\\times|\\cdot|·|x|\*)\s*10\s*\^?\s*\{?\s*([-+]?\d+)\s*\}?");
    for pattern in [powers, regex!(r"(?<![\w.])(\d+(?:\.\d+)?)[eE]([-+]?\d+)(?![\w])")] {
        *text = take(pattern, text, |found| {
            let Ok(power) = int(&found[2].as_str().into()) else { return Ok(false) };
            let far = if found[2].starts_with('-') { i64::MIN / 2 } else { i64::MAX / 2 };
            values.push((Decimal::parse(&found[1]).times_ten_to(power.as_i64().unwrap_or(far))?, found[0].clone()));
            Ok(true)
        })?;
    }
    Ok(values)
}

/// `3 billion`、「30 亿」，从文字里拿走。
fn take_scaled(pattern: &Regex, text: &mut String, power: impl Fn(&str) -> Option<i64>) -> Result<Values> {
    let mut values = Vec::new();
    *text = take(pattern, text, |found| {
        let power = power(&found[2]).ok_or_else(|| Error::key(found[2].as_str()))?;
        values.push((Decimal::parse(&found[1]).times_ten_to(power)?, found[0].clone()));
        Ok(true)
    })?;
    Ok(values)
}

/// 千分位、OCR 拆开的数字都合起来；上下标的数字按普通数字算，译文常写成 `$^{55}$`。
fn joined(text: &str) -> Result<String> {
    let text: String = text
        .chars()
        .map(|char| match char {
            '⁰' => '0',
            '¹' => '1',
            '²' => '2',
            '³' => '3',
            '⁴'..='⁹' => char::from(b'4' + (char as u32 - '⁴' as u32) as u8),
            '₀'..='₉' => char::from(b'0' + (char as u32 - '₀' as u32) as u8),
            _ => char,
        })
        .collect();
    let without = |pattern: &Regex, text: &str, dropped: &[&str]| -> Result<String> {
        let clean = |found: &Match| dropped.iter().fold(found.as_str().to_owned(), |text, part| text.replace(part, ""));
        Ok(pattern.sub_with(text, 0, clean)?)
    };
    let text = without(regex!(r"(?<![\d.])\d{1,3}(?:(?:\\,|\{,\}|\\ )\d{3})+(?!\d)"), &text, &[r"\,", "{,}", r"\ "])?;
    // 「0 . 2 5」「1 2 4 8」：只合「一个数字、一个空格」这种，「3 and 5」「1576 (1632)」不动。
    let text = without(regex!(r"(?<![\d.])\d+(?: \d)* \. \d(?: \d)*(?![\d.])"), &text, &[" "])?;
    let text = without(regex!(r"(?<![\d.])\d(?: \d)+(?![\d.])"), &text, &[" "])?;
    let text = without(regex!(r"(?<![\d.,])\d{1,3}(?:,\d{3})+(?![\d,])"), &text, &[","])?;
    let text = without(regex!(r"(?<![\d.])\d{1,3}(?: \d{3})+(?![\d.])"), &text, &[" "])?;
    let thin = regex!(r"(?<![\d.])\d{1,3}(?:[\u2009\u202f]\d{3})+(?!\d)");
    without(thin, &text, &["\u{2009}", "\u{202f}"])
}

/// 原文引用里的编号，译文里有不算多出来。
fn ref_numbers(source: &str) -> Result<HashSet<String>> {
    let mut numbers: HashSet<String> = citation_numbers(source)?.iter().map(|number| canonical(number)).collect();
    for found in source_refs(source)? {
        let number = found.number.trim_end_matches(|char: char| char.is_ascii_lowercase());
        for part in number.split('-').chain(number.split(['-', '.'])) {
            if is_digits(&part.replacen('.', "", 1)) {
                numbers.insert(canonical(part));
            }
            // 「4.4.2」整个抹掉了，译文里的会被认成「4.4」。
            let levels: Vec<&str> = part.split('.').collect();
            if levels.len() >= 3 && levels[..2].iter().all(|level| is_digits(level)) {
                numbers.insert(canonical(&levels[..2].join(".")));
            }
        }
    }
    Ok(numbers)
}

// ── 用字写的数 ──────────────────────────────────────────────────────────────

const CHINESE_DIGITS: [&[char]; 11] = [
    &['零', '〇'],
    &['一', '壹'],
    &['二', '两', '贰', '双', '俩'],
    &['三', '叁'],
    &['四', '肆'],
    &['五', '伍'],
    &['六', '陆'],
    &['七', '柒'],
    &['八', '捌'],
    &['九', '玖'],
    &['十', '拾'],
];

/// 三个字母以内的只看开头（`tri` 认 triangle），`a`、`an` 要整个。
const ENGLISH_NUMBERS: [&[&str]; 11] = [
    &["zero", "none"],
    &["one", "first", "single", "once", "a ", "an "],
    &["two", "second", "double", "twice", "pair", "both", "binary", "di"],
    &["three", "third", "triple", "thrice", "tri"],
    &["four", "fourth", "quad"],
    &["five", "fifth"],
    &["six", "sixth"],
    &["seven", "seventh"],
    &["eight", "eighth"],
    &["nine", "ninth"],
    &["ten", "tenth"],
];

/// 0 到 10 的整数。
fn small(number: &str) -> Option<usize> {
    number.parse().ok().filter(|number| *number <= 10)
}

fn has_number_word(folded: &str, number: usize) -> bool {
    let folded = format!(" {folded} ");
    ENGLISH_NUMBERS[number].iter().any(|word| {
        if word.ends_with(' ') {
            return folded.contains(&format!(" {word}"));
        }
        folded.match_indices(word).any(|(at, _)| {
            let is_start = !folded[..at].ends_with(is_word);
            is_start && (word.len() <= 3 || !folded[at + word.len()..].starts_with(is_word))
        })
    })
}
