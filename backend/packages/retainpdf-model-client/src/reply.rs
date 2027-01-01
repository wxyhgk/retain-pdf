//! 收回来的一整段或者一个流，变成回答和用量。
use crate::error::{Error, Result};
use retainpdf_model_wire::rejection::Incomplete;
use retainpdf_json::{parse, Value};
use retainpdf_model_wire::{
    anthropic_reply, anthropic_text, anthropic_usage, responses_reply, responses_text, responses_usage, Protocol,
};
use retainpdf_net::Response;
use retainpdf_py::{self as py, str_or_empty, strip, truthy, type_name, Py};

/// 正文按哪种编码读，规则和 `requests` 一样。
#[derive(Clone, Copy, PartialEq, Eq)]
enum Encoding {
    Latin1,
    Utf8,
    /// 响应头里看不出来。
    Unknown,
}

impl Encoding {
    fn of(content_type: &str) -> Self {
        let content_type = content_type.to_lowercase();
        let charset = content_type.split_once("charset=").map(|(_, rest)| rest.split(';').next().unwrap_or("").trim_matches([' ', '"', '\'']));
        match charset {
            Some("iso-8859-1" | "latin-1" | "latin1") => Self::Latin1,
            Some(_) => Self::Utf8,
            None if content_type.contains("text") => Self::Latin1,
            None if content_type.contains("application/json") => Self::Utf8,
            None => Self::Unknown,
        }
    }
}

/// `response.json()`
pub(crate) fn json(content_type: &str, body: &[u8]) -> Result<Value> {
    let mut text = retainpdf_net::decode(content_type, body);
    if Encoding::of(content_type) == Encoding::Unknown {
        text = text.trim_start_matches('\u{feff}').to_owned();
    }
    Ok(parse(&text).map_err(py::Error::from)?)
}

/// 读懂整段的回答。`record` 记用量：先记再看内容，空回答、拒答的 token 也已经花掉了。
pub(crate) fn read_whole(protocol: Protocol, reply: &Value, record: impl FnOnce(Option<&Value>) -> Result<()>) -> Result<Value> {
    let usage = match protocol {
        Protocol::Anthropic => anthropic_usage(reply)?,
        Protocol::Responses => responses_usage(reply)?,
        Protocol::OpenAi => Some(reply.field("usage")?.clone()),
    };
    record(usage.as_ref().filter(|usage| usage.as_object().is_some()))?;
    let incomplete = match protocol {
        Protocol::Anthropic => Incomplete::anthropic(reply, anthropic_text(reply)?),
        Protocol::Responses => Incomplete::responses(reply, responses_text(reply)?),
        Protocol::OpenAi => chat_incomplete(reply),
    };
    if let Some(incomplete) = incomplete {
        return Err(Error::incomplete_output(incomplete));
    }
    Ok(match protocol {
        Protocol::Anthropic => anthropic_reply(reply)?.into(),
        Protocol::Responses => responses_reply(reply)?.into(),
        Protocol::OpenAi => {
            let first = at(member(reply, "choices")?, 0)?;
            member(member(first, "message")?, "content")?.clone()
        }
    })
}

fn chat_incomplete(reply: &Value) -> Option<Incomplete> {
    let first = &reply["choices"][0];
    Incomplete::chat(&str_or_empty(&first["finish_reason"]), first["message"]["content"].as_str().unwrap_or_default().to_owned())
}

/// `value[key]`，没有时的报错和 Python 一样。
fn member<'a>(value: &'a Value, key: &str) -> Result<&'a Value> {
    Err(match value {
        Value::Object(object) => match object.get(key) {
            Some(value) => return Ok(value),
            None => py::Error::key(py::str_repr(key)),
        },
        Value::Array(_) => py::Error::type_error("list indices must be integers or slices, not str"),
        Value::String(_) => py::Error::type_error("string indices must be integers, not 'str'"),
        other => not_subscriptable(other),
    })?
}

fn at(value: &Value, index: usize) -> Result<&Value> {
    Err(match value {
        Value::Array(items) if index < items.len() => return Ok(&items[index]),
        Value::Array(_) => py::Error::new("IndexError", "list index out of range"),
        Value::Object(_) => py::Error::key(index.to_string()),
        // 取出来的是一个字，再按名字取就报这个
        Value::String(text) if !text.is_empty() => py::Error::type_error("string indices must be integers, not 'str'"),
        Value::String(_) => py::Error::new("IndexError", "string index out of range"),
        other => not_subscriptable(other),
    })?
}

fn not_subscriptable(value: &Value) -> py::Error {
    py::Error::type_error(format!("'{}' object is not subscriptable", type_name(value)))
}

/// 流式的 OpenAI Chat 回答。
#[derive(Default)]
pub(crate) struct Streamed {
    pub content: String,
    pub usage: Option<Value>,
    pub finish_reason: String,
}

impl Streamed {
    fn read_line(&mut self, line: &str) -> Result<()> {
        let Some(payload) = strip(line).strip_prefix("data:").map(strip) else { return Ok(()) };
        if payload.is_empty() || payload == "[DONE]" {
            return Ok(());
        }
        let chunk = parse(payload).map_err(py::Error::from)?;
        let choices = chunk.field("choices")?;
        for choice in choices.as_array().unwrap_or_default() {
            let delta = &choice["delta"];
            let place = if delta.as_object().is_some() { delta } else { &choice["message"] };
            self.content += place["content"].as_str().unwrap_or_default();
        }
        if chunk["usage"].as_object().is_some() {
            self.usage = Some(chunk["usage"].clone());
        }
        for choice in py::items_or_empty(choices)?.iter().filter(|choice| truthy(&choice["finish_reason"])) {
            self.finish_reason = py::str(&choice["finish_reason"]).into_owned();
        }
        Ok(())
    }
}

/// 边收边读。断线算 [`retainpdf_net::Failure`]，读不懂算 [`Error`]。
pub(crate) fn read_stream(response: &mut Response) -> std::result::Result<Result<Streamed>, retainpdf_net::Failure> {
    let encoding = Encoding::of(response.header("Content-Type"));
    let (mut out, mut line, mut rest) = (Streamed::default(), String::new(), Vec::new());
    loop {
        let chunk = response.body.next()?;
        let is_end = chunk.is_none();
        rest.extend(chunk.unwrap_or_default());
        for char in decode_some(&mut rest, encoding, is_end).chars() {
            if !is_line_end(char) {
                line.push(char);
                continue;
            }
            if let Err(error) = read_line(&mut out, encoding, &line) {
                return Ok(Err(error));
            }
            line.clear();
        }
        if is_end {
            return Ok(read_line(&mut out, encoding, &line).map(|()| out));
        }
    }
}

fn read_line(out: &mut Streamed, encoding: Encoding, line: &str) -> Result<()> {
    if encoding == Encoding::Unknown && !strip(line).is_empty() {
        // Python 那边这时一行是 bytes，拿它和文字比就报错
        return Err(Error::new("TypeError", "startswith first arg must be bytes or a tuple of bytes, not str"));
    }
    out.read_line(line)
}

/// `str.splitlines()` 认的换行。
fn is_line_end(char: char) -> bool {
    matches!(char, '\n' | '\r' | '\u{b}' | '\u{c}' | '\u{1c}'..='\u{1e}' | '\u{85}' | '\u{2028}' | '\u{2029}')
}

/// 取走 `bytes` 里能读的；末尾半个字留着等下一段。
fn decode_some(bytes: &mut Vec<u8>, encoding: Encoding, is_end: bool) -> String {
    if encoding == Encoding::Latin1 {
        return bytes.drain(..).map(char::from).collect();
    }
    let mut out = String::new();
    let mut start = 0;
    while let Err(error) = std::str::from_utf8(&bytes[start..]) {
        let end = start + error.valid_up_to();
        out += &String::from_utf8_lossy(&bytes[start..end]);
        start = end;
        match error.error_len() {
            Some(width) => start += width,
            None if is_end => start = bytes.len(),
            None => {
                bytes.drain(..start);
                return out;
            }
        }
        out.push('\u{fffd}');
    }
    out += &String::from_utf8_lossy(&bytes[start..]);
    bytes.clear();
    out
}
