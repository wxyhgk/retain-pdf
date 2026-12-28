//! 不用渲染器就能判断的公式问题：花括号不配对、翻译时丢了 LaTeX 命令。
use crate::command_name;
use crate::registry::command;
use crate::spans::{compact_tex, math_spans};
use std::collections::HashSet;

fn braces_balanced(tex: &str) -> bool {
    let mut depth = 0usize;
    let mut chars = tex.chars();
    while let Some(char) = chars.next() {
        match char {
            // `\{`、`\}`、`\\` 都是转义
            '\\' => _ = chars.next(),
            '{' => depth += 1,
            '}' if depth == 0 => return false,
            '}' => depth -= 1,
            _ => {}
        }
    }
    depth == 0
}

/// 译文里花括号不配对、而原文里没有同样写法的公式。原文本来就不配对的是 OCR 带来的，重试也修不好，不算。
pub fn unbalanced_brace_math_spans<'t>(source: &str, translated: &'t str) -> Vec<&'t str> {
    let broken = |text| math_spans(text).into_iter().filter(|tex| !braces_balanced(tex));
    let known: HashSet<String> = broken(source).map(compact_tex).collect();
    math_spans(translated)
        .into_iter()
        .filter(|tex| !braces_balanced(tex) && !known.contains(&compact_tex(tex)))
        .collect()
}

/// 有语义的命令各出现几次，按第一次出现的先后；等价写法折成一个，本来就该消失的不数。
fn semantic_commands(text: &str) -> Vec<(&str, usize)> {
    let mut counts: Vec<(&str, usize)> = Vec::new();
    let mut at = 0;
    while let Some(found) = text[at..].find('\\').map(|step| at + step) {
        let name = command_name(text, found);
        at = found + 1 + name.len();
        let known = command(name);
        if name.is_empty() || known.is_some_and(|command| command.drift_expected) {
            continue;
        }
        let name = known.and_then(|command| command.equivalent_to.as_deref()).unwrap_or(name);
        match counts.iter_mut().find(|(seen, _)| *seen == name) {
            Some((_, count)) => *count += 1,
            None => counts.push((name, 1)),
        }
    }
    counts
}

/// 原文里有、译文里没了的 LaTeX 命令和丢了几个。只数有语义的，等价改写不算（规则在 `latex_commands.json`）。
pub fn dropped_latex_commands(source: &str, translated: &str) -> Vec<(String, usize)> {
    let kept = semantic_commands(translated);
    let kept = |name: &str| kept.iter().find(|(seen, _)| *seen == name).map_or(0, |(_, count)| *count);
    semantic_commands(source)
        .into_iter()
        .filter_map(|(name, count)| Some((name.to_owned(), count.checked_sub(kept(name)).filter(|lost| *lost > 0)?)))
        .collect()
}
