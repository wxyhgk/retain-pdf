//! 目录 agent 的核心，和 Python 包 `retainpdf_toc_agent` 行为一样：发的请求、收不收模型的回答、结果的 JSON 逐字节相同。
//!
//! - [`translate_toc`]、[`translate_symbols`]：目录标题、符号表说明一次翻完，逐条检查，没过的退回重交；
//! - [`context`]：每页目录给模型看截图和规则草稿，模型改片段的角色和条目的归属。
//!
//! 截图、用量台账、结果文件和缓存在接线里做。请求失败都不往外抛：写进结果，照普通翻译、照规则草稿走。
#![forbid(unsafe_code)]

pub mod context;
mod headings;
#[cfg(test)]
mod tests;
mod titles;

pub use headings::title_key;
pub use titles::{
    translate_symbols, translate_toc, GlossaryTerm, Heading, Outcome, Status, SymbolEntry, TocEntry, SYMBOL_PROMPT_VERSION, TOC_PROMPT_VERSION,
};

use retainpdf_json::{array, object, Object, Value};
use retainpdf_py as py;

/// 一次模型回复：正文和这一次的用量（拿不到就是 `None`）。
#[derive(Clone, Debug, Default)]
pub struct Reply {
    pub content: String,
    pub usage: Option<Object>,
}

/// 调一次模型：收 OpenAI Chat 写法的消息列表和用途（`toc_translate`、`symbol_translate`、`toc_context`）。
/// 回答的格式都是 [`response_format`]。
pub type Chat<'a> = dyn Fn(&Value, &str) -> py::Result<Reply> + 'a;

pub fn response_format() -> Value {
    object! { "type" => "json_object" }
}

/// 最多问几轮。
const MAX_ROUNDS: usize = 3;

/// 一段对话。
struct Talk<'a> {
    chat: &'a Chat<'a>,
    purpose: &'static str,
    messages: Vec<Value>,
}

impl<'a> Talk<'a> {
    fn new(chat: &'a Chat<'a>, purpose: &'static str, system: &str, user: Value) -> Self {
        let messages = vec![object! { "role" => "system", "content" => system.trim() }, object! { "role" => "user", "content" => user }];
        Self { chat, purpose, messages }
    }

    fn ask(&mut self, usage: &mut Object) -> py::Result<String> {
        let messages = Value::Array(std::mem::take(&mut self.messages));
        let reply = (self.chat)(&messages, self.purpose);
        if let Value::Array(messages) = messages {
            self.messages = messages;
        }
        let reply = reply?;
        for (key, value) in reply.usage.iter().flat_map(Object::iter) {
            if let Some(count) = value.as_i64() {
                let total = usage.get(key).and_then(Value::as_i64).unwrap_or(0);
                usage.insert(key, total.saturating_add(count));
            }
        }
        Ok(reply.content)
    }

    /// 把没过的退回去。
    fn send_back(&mut self, answer: String, complaint: &str, details: &Value) {
        let content = format!("{complaint}\n{}", dumps(details));
        self.messages.push(object! { "role" => "assistant", "content" => answer });
        self.messages.push(object! { "role" => "user", "content" => content });
    }
}

fn dumps(value: &Value) -> String {
    retainpdf_json::to_string(value, &retainpdf_json::Style::utf8(None))
}

/// 模型回答里 `{…}` 那一段的一项列表；不是 JSON、没有这一项是 `None`。
fn list_in(answer: &str, key: &str) -> Option<Vec<Value>> {
    let (start, end) = (answer.find('{')?, answer.rfind('}')?);
    let mut payload = retainpdf_json::parse(answer.get(start..=end)?).ok()?;
    match payload.get_mut(key)?.take() {
        Value::Array(items) => Some(items),
        _ => None,
    }
}

/// `f"{type(error).__name__}: {error}"[:500]`
fn describe(error: &py::Error) -> String {
    py::prefix(&format!("{}: {error}", error.kind), 500).to_owned()
}

fn text_part(text: &str) -> Value {
    object! { "type" => "text", "text" => text }
}

fn with_image(image: Option<Value>, text: String) -> Value {
    match image {
        Some(image) => array![image, text_part(&text)],
        None => text.into(),
    }
}
