//! 把一段对话压成摘要：主对话太长时的压缩（`compaction`），副对话结束时的结论（`side`）。
use crate::http::Cancel;
use crate::py::{self, prefix, strip, Py};
use crate::stream::{Event, Model, Options};
use crate::text::longer;
use crate::wire::text_part;
use crate::{Error, Result};
use retainpdf_json::{array, object, Object, Value};

const DEFAULT_MAX_CHARS: i64 = 2000;
const MAX_MAX_CHARS: i64 = 8000;
/// 交给模型的对话超了从前面截；后端本来就按阈值触发，正常不会超。
const MAX_INPUT_CHARS: usize = 120_000;

/// 输入不对、模型什么都没回：报错只写原因，不写类名。
pub(crate) const INPUT_ERROR: &str = "SummarizeError";

fn refuse<T>(text: impl Into<String>) -> Result<T> {
    Err(Error::new(INPUT_ERROR, text))
}

fn place(message: &Value) -> Result<String> {
    let (title, page) = (message.trimmed("document_title")?, message.field("page")?);
    Ok(match (title.is_empty(), py::truthy(page)) {
        (false, true) => format!("（《{title}》第 {} 页）", py::str(page)),
        (false, false) => format!("（《{title}》）"),
        (true, true) => format!("（第 {} 页）", py::str(page)),
        (true, false) => String::new(),
    })
}

fn transcript(previous: &str, messages: &[Value]) -> Result<String> {
    let mut lines = Vec::new();
    for message in messages {
        let role = py::str(message.field("role")?);
        let speaker = match &*role {
            "user" => "用户",
            "assistant" => "AI",
            "side_summary" => "（副对话的结论）",
            role => role,
        };
        lines.push(format!("{speaker}{}：{}", place(message)?, message.trimmed("text")?));
    }
    let head = match strip(previous) {
        "" => "【对话】".into(),
        previous => format!("【之前的摘要】\n{previous}\n\n【之后的对话】"),
    };
    let mut body = lines.join("\n\n");
    let count = body.chars().count();
    if count > MAX_INPUT_CHARS {
        body = format!("……（更早的部分略）\n\n{}", &body[prefix(&body, count - MAX_INPUT_CHARS).len()..]);
    }
    Ok(format!("{head}\n{body}"))
}

/// 返回 `{"summary", "usage"}`。
pub(crate) fn summarize(request: &Value, model: &dyn Model) -> Result<Value> {
    let kind = request.text("kind")?;
    let system = match &*kind {
        "compaction" => include_str!("../assets/summarize_compaction.txt"),
        "side" => include_str!("../assets/summarize_side.txt"),
        _ => return refuse("kind must be one of compaction, side"),
    };
    let Some(messages) = request["messages"].as_array().filter(|messages| !messages.is_empty()) else {
        return refuse("messages must be a non-empty list");
    };
    let max_chars = if py::truthy(&request["max_chars"]) { crate::backend::int(&request["max_chars"]) } else { Some(DEFAULT_MAX_CHARS) };
    let Some(max_chars) = max_chars.filter(|count| (100..=MAX_MAX_CHARS).contains(count)) else {
        return refuse(format!("max_chars must be between 100 and {MAX_MAX_CHARS}"));
    };
    let question = transcript(request["previous_summary"].as_str().unwrap_or_default(), messages)?;
    let chat = [
        object! { "role" => "system", "content" => strip(system).replace("{max_chars}", &max_chars.to_string()) },
        object! { "role" => "user", "content" => array![text_part(question)] },
    ];
    let (mut text, mut usage) = (String::new(), Object::new());
    model.stream(&chat, &Cancel::new(), &Options::default(), &mut |event| match event {
        Event::Text(more) => text += &more,
        Event::Usage(more) => crate::wire::extend(&mut usage, &more),
        _ => {}
    })?;
    let mut summary = strip(&text).to_owned();
    if summary.is_empty() {
        return refuse("the model returned an empty summary");
    }
    // 模型偶尔超长
    let most = max_chars as usize * 2;
    if longer(&summary, most) {
        summary = format!("{}……", prefix(&summary, most).trim_end_matches(py::is_space));
    }
    Ok(object! { "summary" => summary, "usage" => usage })
}
