//! 提示词从 Python 抄来，Python 删掉以前两边要一样：这里的每一行都要在 Python 源码的字符串里找得到，反过来也查。
use super::*;
use std::path::Path;

const PROMPTS: [&str; 9] = [
    include_str!("../../assets/translate_system.txt"),
    include_str!("../../assets/narrative.txt"),
    include_str!("../../assets/instructions.txt"),
    include_str!("../../assets/section_system.txt"),
    include_str!("../../assets/reader_system.txt"),
    include_str!("../../assets/review_system.txt"),
    include_str!("../../assets/review_accuracy.txt"),
    include_str!("../../assets/review_science.txt"),
    include_str!("../../assets/polish_system.txt"),
];
const TOOLS: [&str; 3] = [
    include_str!("../../assets/reader_tool.json"),
    include_str!("../../assets/review_tool.json"),
    include_str!("../../assets/polish_tool.json"),
];

/// 源码里的字符串，挨着写的几个接成一个。
fn literals(source: &str) -> Vec<String> {
    let mut out: Vec<String> = Vec::new();
    let (mut rest, mut is_adjacent) = (source, false);
    while let Some(first) = rest.chars().next() {
        let quote = ["\"\"\"", "'''", "\"", "'"].into_iter().find(|quote| rest.starts_with(quote));
        if let Some(quote) = quote {
            let mut text = String::new();
            rest = &rest[quote.len()..];
            while !rest.starts_with(quote) {
                let mut chars = rest.chars();
                match (chars.next(), rest.as_bytes().get(1)) {
                    (Some('\\'), Some(b'n')) => text.push('\n'),
                    (Some('\\'), Some(b'\n')) => {}
                    (Some('\\'), _) => text.extend(chars.clone().next()),
                    (Some(char), _) => {
                        text.push(char);
                        rest = chars.as_str();
                        continue;
                    }
                    (None, _) => return out,
                }
                chars.next();
                rest = chars.as_str();
            }
            rest = &rest[quote.len()..];
            match out.last_mut().filter(|_| is_adjacent) {
                Some(last) => last.push_str(&text),
                None => out.push(text),
            }
            is_adjacent = true;
        } else if first == '#' {
            rest = rest.find('\n').map_or("", |at| &rest[at..]);
        } else {
            is_adjacent &= first.is_whitespace() || matches!(first, 'f' | 'r');
            rest = &rest[first.len_utf8()..];
        }
    }
    out
}

fn strings<'a>(value: &'a Value, out: &mut Vec<&'a str>) {
    out.extend(value.as_str());
    value.as_array().into_iter().flatten().for_each(|item| strings(item, out));
    value.as_object().into_iter().flat_map(|object| object.iter()).for_each(|(_, item)| strings(item, out));
}

#[test]
fn prompts_and_tools_are_the_same_as_in_python() {
    let dir = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../translation-agent/retainpdf_translation_agent");
    if !dir.exists() {
        return; // 单独拿出来编译，或者 Python 已经删了
    }
    let read = |name: &str| literals(&std::fs::read_to_string(dir.join(name)).unwrap());
    let sources: Vec<(&str, Vec<String>)> =
        ["agent.py", "rules.py", "section.py", "reader.py", "review.py", "rewrite.py"].map(|name| (name, read(name))).into();
    let all = sources.iter().flat_map(|(_, texts)| texts).cloned().collect::<Vec<_>>().join("\n\n");
    // `str.format` 用的模板里花括号写两遍
    let formatted = all.replace("{{", "{").replace("}}", "}");
    let has = |line: &str| all.contains(line) || formatted.contains(line);
    let lines = |text: &'static str| text.lines().filter(|line| !line.is_empty());
    for line in PROMPTS.into_iter().flat_map(lines) {
        assert!(has(line) || line.strip_prefix("- ").is_some_and(has), "Python 里没有这一行：{line}");
    }
    for tool in TOOLS {
        let tool = retainpdf_json::parse(tool).unwrap();
        let mut texts = Vec::new();
        strings(&tool, &mut texts);
        texts.into_iter().for_each(|text| assert!(has(text), "Python 里没有：{text}"));
    }
    // 反过来：Python 的一段提示词里多出来的行。rewrite.py 的模板有几行按轮次换掉，不查
    let ours = PROMPTS.concat();
    for (name, texts) in sources.iter().filter(|(name, _)| *name != "rewrite.py") {
        for text in texts.iter().filter(|text| text.lines().filter(|line| line.len() > 60 && ours.contains(line)).count() >= 2) {
            for line in text.lines().filter(|line| !line.is_empty()) {
                assert!(ours.contains(line), "{name} 里多了一行：{line}");
            }
        }
    }
}
