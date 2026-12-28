//! 和 Python 的 `re` 对照用：从标准输入读用例，把各种操作的结果写成文字，由 tools/compare.py 比。
//!
//! 每行一条，制表符隔开，`\\`、`\n`、`\t`、`\r` 转义：`P 标志 模式`、`R 替换模板`、`T 文字`（用当前模式和模板）、
//! `B 次数`（用当前模式和上一段文字计时，取最快的一次）。

use retainpdf_regex::{Error, Flags, Match, Regex};
use std::fmt::Write as _;
use std::io::{BufRead, Write as _};

fn unescape(text: &str) -> String {
    let (mut out, mut chars) = (String::new(), text.chars());
    while let Some(char) = chars.next() {
        out.push(match char {
            '\\' => match chars.next() {
                Some('n') => '\n',
                Some('t') => '\t',
                Some('r') => '\r',
                _ => '\\',
            },
            char => char,
        });
    }
    out
}

fn escape(text: &str) -> String {
    text.replace('\\', "\\\\").replace('\n', "\\n").replace('\t', "\\t").replace('\r', "\\r")
}

fn error(error: &Error) -> String {
    format!("!{}@{}", escape(&error.message), error.position.map_or("-".into(), |at| at.to_string()))
}

fn spans(found: &Match<'_, '_>, groups: usize) -> String {
    let mut out = String::new();
    for group in 0..=groups {
        match found.group_span(group) {
            Some(span) => write!(out, "{}-{},", span.start, span.end).unwrap(),
            None => out.push_str("x,"),
        }
    }
    out
}

fn show<T>(result: Result<T, Error>, show: impl FnOnce(T) -> String) -> String {
    result.map_or_else(|e| error(&e), show)
}

fn results(regex: &Regex, template: &str, text: &str) -> String {
    let groups = regex.groups();
    let one = |found: Result<Option<Match<'_, '_>>, Error>| {
        show(found, |found| found.map_or("none".into(), |found| spans(&found, groups)))
    };
    let all: Result<Vec<String>, Error> = regex.finditer(text).map(|m| m.map(|m| spans(&m, groups))).collect();
    let middle = (text.len() / 2..=text.len()).find(|at| text.is_char_boundary(*at)).unwrap_or(0);
    [
        one(regex.match_(text)),
        one(regex.fullmatch(text)),
        one(regex.search(text)),
        one(regex.search_at(text, middle)),
        one(regex.match_at(text, middle)),
        show(all, |all| all.join(";")),
        show(regex.findall(text), |all| {
            all.iter()
                .map(|item| item.iter().map(|part| escape(part) + "\u{1}").collect::<String>() + "\u{2}")
                .collect()
        }),
        show(regex.split(text, 0), |all| {
            all.iter().map(|part| part.map_or("\u{3}".into(), |part| escape(part) + "\u{1}")).collect()
        }),
        show(regex.split(text, 2), |all| {
            all.iter().map(|part| part.map_or("\u{3}".into(), |part| escape(part) + "\u{1}")).collect()
        }),
        show(regex.subn(template, text, 0), |(out, count)| format!("{count}:{}", escape(&out))),
        show(regex.subn(template, text, 2), |(out, count)| format!("{count}:{}", escape(&out))),
    ]
    .join("\t")
}

fn main() {
    let mut out = std::io::BufWriter::new(std::io::stdout().lock());
    let mut regex = Regex::new("", Flags::NONE);
    let (mut template, mut text) = (String::new(), String::new());
    for line in std::io::stdin().lock().lines() {
        let line = line.unwrap();
        let mut fields = line.splitn(3, '\t');
        match fields.next() {
            Some("P") => {
                let flags = Flags(fields.next().unwrap().parse().unwrap());
                regex = Regex::new(&unescape(fields.next().unwrap()), flags);
                writeln!(out, "{}", regex.as_ref().map_or_else(error, |r| format!("ok {}", r.groups()))).unwrap();
            }
            Some("R") => template = unescape(fields.next().unwrap()),
            Some("T") => {
                text = unescape(fields.next().unwrap());
                if let Ok(regex) = &regex {
                    writeln!(out, "{}", results(regex, &template, &text)).unwrap();
                }
            }
            Some("B") => {
                let rounds: u32 = fields.next().unwrap().parse().unwrap();
                let Ok(regex) = &regex else { continue };
                let (mut count, mut best) = (0, f64::MAX);
                for _ in 0..rounds {
                    let start = std::time::Instant::now();
                    count = regex.finditer(&text).filter(Result::is_ok).count();
                    best = best.min(start.elapsed().as_secs_f64());
                }
                writeln!(out, "{count} {best}").unwrap();
            }
            _ => {}
        }
    }
}
