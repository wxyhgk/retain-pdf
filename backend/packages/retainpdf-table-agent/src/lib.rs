//! 表格 agent 的核心，和 Python 包 `retainpdf_table_agent` 行为一样：发的请求、收不收模型的回答、缓存键、结果的 JSON 逐字节相同。
//!
//! - [`fix_structure`]：表格模型标了结构不可信的表，模型看截图、用结构工具改，每改一条都按文字层核对；
//! - [`translate_table`]：逐格翻，不过检查的退回重交；到上限还有没定的，整表保留原文，不半翻；
//! - [`TermMemory`]：术语表、正文、前面的表定下的译法，后翻的表查得到；
//! - [`translated_table_html`]：翻好的整张表。
//!
//! 表格模型是流水线给的 table.v1 字典。模型请求失败的错误照样往外抛，由调用方决定停不停。
#![forbid(unsafe_code)]

mod cells;
mod check;
mod memory;
mod structure;
#[cfg(test)]
mod tests;
mod translate;

pub use memory::{Origin, TermMemory};
pub use structure::{fix_structure, needs_structure_fix, structure_fingerprint, StructureResult, StructureSource, STRUCTURE_PROMPT_VERSION};
pub use translate::{cache_key, translate_table, translated_table_html, Status, TableContext, TableResult, PROMPT_VERSION};

use retainpdf_json::{object, Object, Value};
use retainpdf_py as py;
use retainpdf_regex::{regex, Lenient};
use std::borrow::Cow;

/// 调一次模型：收 OpenAI Chat 写法的消息列表和用途（`table_translate`、`table_structure`），交回正文。
/// 回答的格式都是 [`response_format`]。
pub type Chat<'a> = dyn Fn(&Value, &str) -> py::Result<String> + 'a;

pub fn response_format() -> Value {
    object! { "type" => "json_object" }
}

/// 表格模型标出这些问题时结构不可信（多半是 OCR 并行、漏行、并列），先不翻。按字母排。
const BLOCKING: [&str; 4] = ["columns_not_found", "no_text_layer", "ocr_html_missing", "row_swallows_rows"];

fn blocking(model: &Value) -> Vec<&'static str> {
    BLOCKING.into_iter().filter(|issue| has_issue(model, issue)).collect()
}

fn has_issue(model: &Value, issue: &str) -> bool {
    list(&model["issues"]).iter().any(|one| one.as_str() == Some(issue))
}

fn list(value: &Value) -> &[Value] {
    value.as_array().unwrap_or_default()
}

/// 一段对话。
struct Talk<'a> {
    chat: &'a Chat<'a>,
    purpose: &'static str,
    messages: Value,
}

impl<'a> Talk<'a> {
    fn new(chat: &'a Chat<'a>, purpose: &'static str, system: &str, user: Value) -> Self {
        let mut talk = Self { chat, purpose, messages: Value::Array(Vec::new()) };
        talk.push("system", system.trim().into());
        talk.push("user", user);
        talk
    }

    fn push(&mut self, role: &str, content: Value) {
        if let Some(messages) = self.messages.as_array_mut() {
            messages.push(object! { "role" => role, "content" => content });
        }
    }

    fn say(&mut self, text: String) {
        self.push("user", text.into());
    }

    /// 问一次，交回回答里的 JSON 对象；不是的话是空的。
    fn ask(&mut self) -> py::Result<Value> {
        let reply = (self.chat)(&self.messages, self.purpose)?;
        let answer = object_in(&reply).unwrap_or_else(|| Object::new().into());
        self.push("assistant", reply.into());
        Ok(answer)
    }
}

/// 回答里最外层的 `{…}`。先原样试：合法 JSON 的字符串里本来就可能有弯引号、全角冒号；
/// 原样读不了，才当成模型用它们写了 JSON 结构，换成半角再试。
fn object_in(reply: &str) -> Option<Value> {
    let mut text = Cow::from(py::strip(reply));
    if text.starts_with("```") {
        let mut lines: Vec<&str> = py::lines(&text).skip(1).collect();
        lines.pop_if(|last| last.starts_with("```"));
        text = lines.join("\n").into();
    }
    let text = text.get(text.find('{')?..=text.rfind('}')?)?;
    if let Ok(value) = retainpdf_json::parse(text) {
        return Some(value);
    }
    // 只差 LaTeX 的反斜杠没转义（`$\beta$`）的，和 Python 一样不收，让它重交
    let latex = regex!(r#"\\(["\\/]|u[0-9a-fA-F]{4}|[bfnrt](?![a-z]))?"#);
    let escaped = latex.swap_with(text, |found| if found.group(1).is_some() { found.as_str().into() } else { r"\\".into() });
    if retainpdf_json::parse(&escaped).is_ok() {
        return None;
    }
    let plain = text.replace(['“', '”', '„', '‟', '‘', '’', '‚', '‛'], "\"").replace('：', ":");
    retainpdf_json::parse(&plain).ok()
}
