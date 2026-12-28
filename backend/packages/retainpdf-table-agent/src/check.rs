//! 模型交上来的格子译文的检查：数字、上下标原样，真翻了，原文一样的格子译法一样。
use crate::cells::{plain, Cell};
use crate::memory::key;
use retainpdf_json::{Object, Value};
use retainpdf_py as py;
use retainpdf_regex::{regex, Flags, Lenient};
use std::collections::{BTreeSet, HashMap};

/// 说不翻：`keep`，或者空的。
pub(crate) fn is_keep(value: &Value) -> bool {
    value.is_null() || matches!(&*py::unicode::casefold(py::strip(&py::str(value))), "" | "keep")
}

fn numbers(text: &str) -> Vec<String> {
    let text = plain(text);
    let mut numbers: Vec<String> = regex!(r"\d+(?:[.,]\d+)*").texts(&text).into_iter().map(str::to_owned).collect();
    numbers.sort_unstable();
    numbers
}

/// 上下标：（标签，里面的字）。
fn scripts(text: &str) -> Vec<(String, String)> {
    let scripts = regex!(r"<(sup|sub)>(.*?)</\1>", Flags::DOTALL);
    let part = |found: &retainpdf_regex::Match, group| py::squeeze(found.group(group).unwrap_or_default());
    let mut scripts: Vec<_> = scripts.each(text).map(|found| (part(&found, 1), part(&found, 2))).collect();
    scripts.sort_unstable();
    scripts
}

/// 收下的译文（`None` 是不翻），或者退回的原因。
pub(crate) fn check_cell(cell: &Cell, value: &Value) -> Result<Option<String>, String> {
    let text = match value {
        Value::Null => return Ok(None),
        Value::String(text) => py::strip(text),
        _ => return Err("译文要是字符串（或 \"keep\"）".into()),
    };
    if is_keep(value) || text == cell.text {
        return Ok(None);
    }
    let (wanted, got) = (numbers(&cell.text), numbers(text));
    if wanted != got {
        let shown = |numbers: Vec<String>| py::repr(&numbers.into_iter().collect());
        return Err(format!("数字和原文不一致（原文 {}，译文 {}）", shown(wanted), shown(got)));
    }
    if scripts(text) != scripts(&cell.text) {
        return Err("上下标（<sup>/<sub> 及里面的内容）要原样保留".into());
    }
    if !regex!("[㐀-鿿]").hits(&plain(text)) {
        return Err("译文里没有中文；不该翻就写 \"keep\"".into());
    }
    Ok(Some(text.to_owned()))
}

/// 原文一样、译法不一样的格子（都退回，让模型统一）和原因。
pub(crate) fn inconsistent<'a>(cells: &HashMap<&str, &'a Cell>, decided: &Object) -> Vec<(&'a Cell, String)> {
    let decided = || decided.iter().filter_map(|(id, text)| Some((*cells.get(id)?, text.as_str().unwrap_or("keep"))));
    let mut variants: HashMap<String, BTreeSet<&str>> = HashMap::new();
    for (cell, text) in decided() {
        variants.entry(key(&cell.text)).or_default().insert(text);
    }
    let shown = decided().filter_map(|(cell, _)| {
        let variants: Vec<&str> = variants[&key(&cell.text)].iter().copied().collect();
        let reason = || format!("原文相同的格子译法不一致（{}），统一成一种", variants.join(" / "));
        (variants.len() > 1).then(|| (cell, reason()))
    });
    shown.collect()
}
