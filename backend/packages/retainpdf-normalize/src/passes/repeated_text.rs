//! 看图认字的模型偶尔停不下来，把同一句话写上几百遍：只留一遍，免得白花翻译的钱。
//!
//! 规则定得很窄：只看正文、标题、注释这类文字块，连着 10 遍以上、而且像句话的才算。先按整行找（几行一组轮着来也算），
//! 再在每一行里面找。去掉了多少记在块的 `metadata` 和文档的 `derived`。
use super::support::{child_object, shift};
use super::unicode::is_alpha;
use crate::py::{self, Py, Result};
use retainpdf_json::{object, Object, Value};
use retainpdf_regex::regex;
use std::collections::{BTreeMap, HashSet};

pub const METADATA_KEY: &str = "repeated_text_collapsed";
pub const MIN_REPEATS: usize = 10;
/// 几行一组轮着重复时，一组最多几行。
const MAX_CYCLE_LINES: usize = 8;
const EXCERPT_CHARS: usize = 80;

pub const PROSE_LABELS: [&str; 15] = [
    "abstract",
    "aside_text",
    "chart_title",
    "doc_title",
    "figure_title",
    "footer",
    "footnote",
    "header",
    "paragraph_title",
    "reference",
    "reference_content",
    "table_title",
    "text",
    "vertical_text",
    "vision_footnote",
];

/// 去掉了哪一句：开头几个字，原来连着几遍。
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Run {
    pub text: String,
    pub count: usize,
}

fn reads_like_words(unit: &str) -> Result<bool> {
    let plain = regex!(r"\\[A-Za-z]+").sub(" ", unit)?;
    let letters: Vec<char> = plain.chars().filter(|char| is_alpha(*char)).collect();
    // 一个汉字、假名顶两个字母。
    let weight: usize = letters.iter().map(|char| if *char >= '\u{2e80}' { 2 } else { 1 }).sum();
    Ok(weight >= 6 && letters.iter().collect::<HashSet<_>>().len() >= 4)
}

fn collapse_lines<'a>(lines: Vec<&'a str>, runs: &mut Vec<Run>) -> Result<Vec<&'a str>> {
    // 比较时不看空行和行首行尾空白；留下来的行原样保留。
    let (places, keys): (Vec<usize>, Vec<&str>) =
        lines.iter().enumerate().map(|(index, line)| (index, py::strip(line))).filter(|(_, key)| !key.is_empty()).unzip();
    let mut keep = vec![true; lines.len()];
    let mut start = 0;
    'next: while start < keys.len() {
        for size in 1..=MAX_CYCLE_LINES.min(keys.len() - start) {
            let unit = &keys[start..start + size];
            let count = keys[start..].chunks_exact(size).take_while(|chunk| *chunk == unit).count();
            if count >= MIN_REPEATS && reads_like_words(&unit.join(" "))? {
                runs.push(Run { text: py::prefix(&unit.join(" "), EXCERPT_CHARS).to_owned(), count });
                let end = start + size * count;
                // 去掉的几遍中间夹着的空行一起去掉。
                keep[places[start + size - 1] + 1..=places[end - 1]].fill(false);
                start = end;
                continue 'next;
            }
        }
        start += 1;
    }
    Ok(lines.into_iter().zip(keep).filter_map(|(line, keep)| keep.then_some(line)).collect())
}

/// 从 `from` 起第一处连着重复的地方：从第几个字起、一遍几个字、几遍。开头不是空白，同一处取最短的一遍。
///
/// 就是正则 `(\S.{3,199}?)\1{9,}`，自己找快得多。
fn find_repeats(chars: &[char], from: usize) -> Option<(usize, usize, usize)> {
    let mut best: Option<(usize, usize, usize)> = None;
    for unit in 4..=200 {
        // 后面每个字都和隔一遍的那个字一样，这样连着 `need` 个，就是重复够了；所以隔 `need` 个字看一眼不会漏。
        let need = unit * (MIN_REPEATS - 1);
        let same = |at: usize| chars.get(at + unit) == Some(&chars[at]);
        let mut probe = from + need - 1;
        while probe + unit < chars.len() && best.is_none_or(|(start, ..)| probe + 1 - need < start) {
            if !same(probe) {
                probe += need;
                continue;
            }
            let start = (from..probe).rev().take_while(|at| same(*at)).last().unwrap_or(probe);
            let end = (probe + 1..chars.len()).find(|at| !same(*at)).unwrap_or(chars.len());
            let found = (start..(end + 1).saturating_sub(need)).find(|at| !py::is_space(chars[*at]));
            if let Some(start) = found {
                if best.is_none_or(|(other, ..)| start < other) {
                    best = Some((start, unit, (end - start) / unit + 1));
                }
                break;
            }
            probe = end + need;
        }
    }
    best
}

fn collapse_inline(line: &str, runs: &mut Vec<Run>) -> Result<String> {
    let chars: Vec<char> = line.chars().collect();
    let (mut out, mut last, mut from) = (String::new(), 0, 0);
    while let Some((start, size, count)) = find_repeats(&chars, from) {
        let end = start + size * count;
        let unit: String = chars[start..start + size].iter().collect();
        if reads_like_words(&unit)? {
            out.extend(&chars[last..start]);
            out.push_str(&unit);
            last = end;
            runs.push(Run { text: py::prefix(py::strip(&unit), EXCERPT_CHARS).to_owned(), count });
        }
        from = end;
    }
    out.extend(&chars[last..]);
    Ok(out)
}

/// 去掉重复之后的文字，和去掉了哪些；没有重复时文字原样、列表空。
pub fn collapse_repeated_text(text: &str) -> Result<(String, Vec<Run>)> {
    let mut runs = Vec::new();
    let lines = collapse_lines(text.split('\n').collect(), &mut runs)?;
    let lines = lines.into_iter().map(|line| collapse_inline(line, &mut runs)).collect::<Result<Vec<_>>>()?;
    Ok((if runs.is_empty() { text.to_owned() } else { lines.join("\n") }, runs))
}

/// 一页 Paddle 样子的块：返回新的列表，和 `{第几块: 要并进块 metadata 的内容}`。
pub fn collapse_repeated_blocks(parsing_res_list: &Value) -> Result<(Vec<Value>, BTreeMap<usize, Object>)> {
    let mut blocks = py::items(parsing_res_list)?.into_owned();
    let mut collapsed = BTreeMap::new();
    for (order, block) in blocks.iter_mut().enumerate() {
        if block.as_object().is_none() || !PROSE_LABELS.contains(&block.label("block_label")?.as_str()) {
            continue;
        }
        let (text, runs) = collapse_repeated_text(&block.text("block_content")?)?;
        if runs.is_empty() {
            continue;
        }
        block.object_mut()?.insert("block_content", text);
        let removed: usize = runs.iter().map(|run| run.count - 1).sum();
        let runs: Value = runs.into_iter().map(|run| object! { "text" => run.text, "count" => run.count }).collect();
        let record = object! { "removed_count" => removed, "runs" => runs };
        collapsed.insert(order, Object::from_iter([(METADATA_KEY, record)]));
    }
    Ok((blocks, collapsed))
}

/// 各块的记录汇总到 `derived.repeated_text`：哪几页（从 1 数）、几个块、一共去掉几遍。没有就不写，返回空的。
pub fn record_repeated_text(document: &mut Value) -> Result<Value> {
    let (mut pages, mut block_count, mut removed_count) = (Vec::new(), 0, Value::Int(0));
    for page in document.children("pages")?.iter() {
        let mut found = 0;
        let mut removed = Vec::new();
        for block in page.children("blocks")?.iter() {
            let record = block.child("metadata")?.field(METADATA_KEY)?;
            if record.as_object().is_some() {
                found += 1;
                removed.push(record.field("removed_count")?.clone());
            }
        }
        if found > 0 {
            pages.push(shift(&py::int_or(page.field("page_index")?, 0)?, 1));
            block_count += found;
            for count in removed {
                removed_count = sum(&removed_count, &py::int_or(&count, 0)?);
            }
        }
    }
    if pages.is_empty() {
        return Ok(Object::new().into());
    }
    let summary = object! {
        "pages" => Value::Array(pages),
        "block_count" => block_count,
        "removed_count" => removed_count,
    };
    child_object(document, "derived")?.insert("repeated_text", summary.clone());
    Ok(summary)
}

fn sum(a: &Value, b: &Value) -> Value {
    match (a, b) {
        (a, Value::Int(b)) => shift(a, *b),
        (Value::Int(a), b) => shift(b, *a),
        _ => a.clone(),
    }
}
