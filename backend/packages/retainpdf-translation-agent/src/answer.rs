//! 交卷格式：每块一节，第一行是 `@@ ` 加块的 id，下面是译文；后面可以跟「术语」「例外」「备注」三节。
use crate::text::cell;
use retainpdf_json::{object, Value};
use retainpdf_py as py;
use retainpdf_regex::{regex, Flags, Lenient};
use std::collections::{BTreeMap, HashMap, HashSet};

const TERMS: &str = "术语";
const EXCEPTIONS: &str = "例外";
const NOTES: &str = "备注";

/// 模型交回的一份。
#[derive(Default)]
pub struct Answer {
    /// 块 id → 译文；同一块交了几次的取最后一次。
    pub translations: BTreeMap<String, String>,
    pub notes: String,
    /// 交了不止一次的块。
    pub duplicates: Vec<String>,
    pub terms: Vec<Value>,
    pub exceptions: Vec<Value>,
}

impl Answer {
    /// `is_cut`：回答写到上限被截断，最后一块可能只写了一半，当没交（走漏交重翻）。
    /// 第一个 `@@` 之前的话不要；整段包在代码块里的，去掉 ``` 那几行。
    pub fn parse(text: &str, is_cut: bool) -> Self {
        let text = regex!(r"^\s*```[A-Za-z]*\s*$", Flags::MULTILINE).swap("", text);
        let heads: Vec<_> = regex!(r"^@@[ \t]*(.+?)[ \t@]*$", Flags::MULTILINE).each(&text).collect();
        let ends = heads.iter().skip(1).map(|head| head.start()).chain([text.len()]);
        let mut sections: Vec<(&str, &str)> =
            heads.iter().zip(ends).map(|(head, end)| (py::strip(head.group(1).unwrap_or("")), py::strip(&text[head.end()..end]))).collect();
        if is_cut && sections.last().is_some_and(|(name, _)| ![TERMS, EXCEPTIONS, NOTES].contains(name)) {
            sections.pop();
        }
        let mut out = Self::default();
        for (name, body) in sections {
            match name {
                TERMS => out.terms.extend(rows(body).filter(|cells| cells.len() >= 3).map(|cells| {
                    let is_kept = cells.get(3) == Some(&"保留");
                    object! {
                        "block_id" => cells[2],
                        "source" => cells[0],
                        "target" => cells[1],
                        "category" => if is_kept { "keep" } else { "term" },
                    }
                })),
                EXCEPTIONS => out.exceptions.extend(rows(body).filter(|cells| cells.len() >= 4).map(|cells| {
                    object! { "block_id" => cells[0], "source" => cells[1], "used" => cells[2], "reason" => cells[3..].join(" | ") }
                })),
                NOTES => out.notes = body.to_owned(),
                _ => {
                    // 照老习惯写进来的断点记号去掉：接续组现在整段翻、程序切
                    let body = py::strip(&regex!(r"\s*\[\[BREAK\]\]\s*").swap("", body)).to_owned();
                    if out.translations.insert(name.to_owned(), body).is_some() {
                        out.duplicates.push(name.to_owned());
                    }
                }
            }
        }
        out
    }

    /// 块 id → 声明了例外的原文词（小写）。
    pub fn exceptions_by_block(&self) -> HashMap<String, HashSet<String>> {
        let mut out: HashMap<String, HashSet<String>> = HashMap::new();
        for item in &self.exceptions {
            out.entry(cell(item, "block_id").into_owned()).or_default().insert(cell(item, "source").to_lowercase());
        }
        out
    }
}

fn rows(body: &str) -> impl Iterator<Item = Vec<&str>> {
    let cells = |line| py::strip(line).trim_matches('|').split('|').map(py::strip).collect();
    py::lines(body).filter(|line: &&str| line.contains('|')).map(cells)
}
