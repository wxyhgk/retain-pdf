//! 消息的三种写法：里面一律按 OpenAI Chat 的样子传，发之前换成目标协议的。
use crate::{base64, Result};
use retainpdf_json::{object, to_string, Object, Style, Value};
use retainpdf_py::{self as py, strip, Py};
use retainpdf_regex::{regex, Flags};

/// Anthropic 必须给 `max_tokens`；开了按预算的思考再加上预算。
const ANTHROPIC_MAX_TOKENS: i64 = 16384;

pub fn text_part(text: impl Into<Value>) -> Value {
    object! { "type" => "text", "text" => text }
}

pub const IMAGE_TYPES: [&str; 4] = ["image/png", "image/jpeg", "image/webp", "image/gif"];

/// 一张图，data URL 的写法。
pub fn image_part(data: &[u8], media_type: &str) -> Result<Value> {
    let media_type = media_type.to_lowercase();
    if !IMAGE_TYPES.contains(&&*media_type) {
        let known = IMAGE_TYPES.join(", ");
        return Err(py::Error::value(format!("unsupported image type {}; use one of {known}", py::str_repr(&media_type))));
    }
    Ok(object! { "type" => "image_url", "image_url" => object! { "url" => format!("data:{media_type};base64,{}", base64(data)) } })
}

/// 片段里的图片网址，没有是空串。
pub fn image_url(part: &Value) -> Result<String> {
    let source = &part["image_url"];
    Ok(if source.as_object().is_some() { source.text("url")? } else { py::str_or_empty(source) }.into_owned())
}

pub fn is_type(part: &Value, kind: &str) -> bool {
    part["type"].as_str() == Some(kind)
}

/// 片段列表里认得的；`text`、`image` 各自换成目标协议的写法，图片给的是网址。
fn convert(content: &Value, text: impl Fn(&str) -> Value, image: impl Fn(&str) -> Result<Value>) -> Result<Value> {
    let Value::Array(parts) = content else {
        return Ok(if content.is_null() { "".into() } else { py::str(content).into_owned().into() });
    };
    let mut out = Vec::new();
    for part in parts.iter().filter(|part| part.as_object().is_some()) {
        if is_type(part, "text") {
            out.push(text(&part.text("text")?));
        } else if is_type(part, "image_url") {
            let url = image_url(part)?;
            if !url.is_empty() {
                out.push(image(&url)?);
            }
        }
    }
    Ok(out.into())
}

pub fn responses_content(content: &Value) -> Result<Value> {
    convert(
        content,
        |text| object! { "type" => "input_text", "text" => text },
        |url| Ok(object! { "type" => "input_image", "image_url" => url }),
    )
}

pub fn anthropic_content(content: &Value) -> Result<Value> {
    convert(content, |text| text_part(text), |url| {
        let found = regex!(r"^data:(?P<media>[\w./+-]+);base64,(?P<data>.*)$", Flags::DOTALL).match_(url)?;
        let source = match found.as_ref().and_then(|found| Some((found.name("media")?, found.name("data")?))) {
            Some((media, data)) => object! { "type" => "base64", "media_type" => media, "data" => data },
            None => object! { "type" => "url", "url" => url },
        };
        Ok(object! { "type" => "image", "source" => source })
    })
}

/// 消息内容里的文字，图片不算。
pub fn content_text(content: &Value) -> Result<String> {
    let Value::Array(parts) = content else {
        return Ok(if content.is_null() { String::new() } else { py::str(content).into_owned() });
    };
    let texts: Result<Vec<_>> = parts.iter().filter(|part| is_type(part, "text")).map(|part| part.text("text")).collect();
    Ok(texts?.join("\n\n"))
}

/// 相邻的几条 system 并成一条：有的服务商只收一条。
pub fn merge_system(messages: &[Value]) -> Vec<Value> {
    let mut out: Vec<Value> = Vec::new();
    for message in messages {
        let system = |message: &Value| (message["role"].as_str() == Some("system")).then(|| message["content"].as_str().map(str::to_owned))?;
        match (out.last_mut(), system(message)) {
            (Some(last), Some(text)) if system(last).is_some() => {
                let merged = format!("{}\n\n{text}", system(last).unwrap_or_default());
                if let Some(last) = last.as_object_mut() {
                    last.insert("content", merged);
                }
            }
            _ => out.push(message.clone()),
        }
    }
    out
}

/// 谁说的、内容。
type Turn<'a> = (&'static str, &'a Value);

/// system 的几段文字，和其余的消息。
fn split_system(messages: &[Value]) -> Result<(Vec<String>, Vec<Turn<'_>>)> {
    let (mut system, mut turns) = (Vec::new(), Vec::new());
    for message in messages.iter().filter(|message| message.as_object().is_some()) {
        let role = message.text("role")?;
        if role == "system" {
            let text = content_text(&message["content"])?;
            if !strip(&text).is_empty() {
                system.push(text);
            }
        } else {
            turns.push((if role == "assistant" { "assistant" } else { "user" }, &message["content"]));
        }
    }
    Ok((system, turns))
}

const NO_QUESTION: &str = "请按系统说明处理。";

pub fn extend(body: &mut Object, fields: &Object) {
    for (key, value) in fields.iter() {
        body.insert(key, value.clone());
    }
}

/// 思考字段之外的要求；都不给就是普通对话。
#[derive(Clone, Copy, Debug, Default)]
pub struct Shape<'a> {
    /// OpenAI Chat 写法的 `response_format`。
    pub format: Option<&'a Value>,
    /// 调用方原来要的格式；服务商不认 `json_schema` 退成 `json_object` 时和 `format` 不同。
    pub requested: Option<&'a Value>,
    pub temperature: Option<f64>,
}

const JSON_ONLY: &str = "只输出一个 JSON 对象，不要输出 JSON 以外的任何内容。";
/// OpenAI 只在 `input` 里找 json 这个词，没有就回 400。
const JSON_ONLY_NOTE: &str = "只输出一个 JSON 对象（json），不要输出 JSON 以外的任何内容。";

/// 要的是哪种格式（`json_object`、`json_schema`），和它的 schema。
fn wanted(format: Option<&Value>) -> Result<(String, Option<&Value>)> {
    let Some(format) = format.filter(|format| format.as_object().is_some()) else { return Ok(Default::default()) };
    let schema = Some(&format["json_schema"]["schema"]).filter(|schema| schema.as_object().is_some());
    Ok((strip(&format.text("type")?).to_lowercase(), schema))
}

/// 在提示词里要 JSON。
fn json_instruction(only: &str, format: Option<&Value>) -> Result<String> {
    Ok(match wanted(format)? {
        (kind, Some(schema)) if kind == "json_schema" => {
            format!("{only}这个对象必须符合下面的 JSON Schema：\n{}", to_string(schema, &Style::utf8(None)))
        }
        (kind, _) if kind == "json_schema" || kind == "json_object" => only.into(),
        _ => String::new(),
    })
}

/// `response_format` → Responses 的 `text.format`，`json_schema` 那层拍平。
fn text_format(format: Option<&Value>) -> Result<Option<Value>> {
    Ok(match wanted(format)? {
        (kind, Some(schema)) if kind == "json_schema" => {
            let spec = &format.unwrap_or(&Value::Null)["json_schema"];
            let name = spec.text("name")?;
            let name = if name.is_empty() { "response" } else { &name };
            let mut out: Object = [("type", Value::from("json_schema")), ("name", name.into()), ("schema", schema.clone())].into_iter().collect();
            if let Some(strict) = spec.get("strict") {
                out.insert("strict", py::truthy(strict));
            }
            Some(out.into())
        }
        (kind, _) if kind == "json_schema" || kind == "json_object" => Some(object! { "type" => "json_object" }),
        _ => None,
    })
}

pub fn responses_body(model: &str, messages: &[Value], fields: &Object, shape: Shape) -> Result<Object> {
    let (system, turns) = split_system(messages)?;
    let mut input = Vec::new();
    for (role, content) in turns {
        input.push(object! { "role" => role, "content" => responses_content(content)? });
    }
    if input.is_empty() {
        input.push(object! { "role" => "user", "content" => NO_QUESTION });
    }
    let format = text_format(shape.format)?;
    if format.as_ref().is_some_and(|format| is_type(format, "json_object")) {
        let note = json_instruction(JSON_ONLY_NOTE, shape.requested.or(shape.format))?;
        let note = if note.is_empty() { JSON_ONLY_NOTE.into() } else { note };
        input.insert(0, object! { "role" => "developer", "content" => note });
    }
    let mut body: Object = [("model", Value::from(model)), ("input", input.into()), ("store", false.into())].into_iter().collect();
    if !system.is_empty() {
        body.insert("instructions", system.join("\n\n"));
    }
    if let Some(format) = format {
        body.insert("text", object! { "format" => format });
    }
    extend(&mut body, fields);
    // 推理模型只在不思考时才接受 temperature
    let effort = fields.get("reasoning").and_then(|reasoning| reasoning["effort"].as_str()).unwrap_or("none");
    if let Some(temperature) = shape.temperature.filter(|_| effort == "none") {
        body.insert("temperature", temperature);
    }
    Ok(body)
}

fn blocks(content: Value) -> Vec<Value> {
    match content {
        Value::Array(blocks) => blocks,
        content if py::truthy(&content) => vec![text_part(content)],
        _ => Vec::new(),
    }
}

/// `cache`：第一段 system 够长就打缓存断点。
pub fn anthropic_body(model: &str, messages: &[Value], fields: &Object, shape: Shape, cache: bool) -> Result<Object> {
    let (mut system, parts) = split_system(messages)?;
    // 相邻同角色的并成一条，两边要交替、用户在前
    let mut turns: Vec<(&str, Value)> = Vec::new();
    for (role, content) in parts {
        let content = anthropic_content(content)?;
        match turns.last_mut() {
            Some((last, previous)) if *last == role => {
                *previous = match (&*previous, &content) {
                    (Value::String(a), Value::String(b)) => format!("{a}\n\n{b}").into(),
                    _ => [blocks(previous.take()), blocks(content)].concat().into(),
                };
            }
            _ => turns.push((role, content)),
        }
    }
    if turns.first().is_none_or(|(role, _)| *role != "user") {
        turns.insert(0, ("user", NO_QUESTION.into()));
    }
    // 没有结构化输出，写进 system 里要
    system.extend(Some(json_instruction(JSON_ONLY, shape.format)?).filter(|text| !text.is_empty()));
    let budget = fields.get("thinking").and_then(|thinking| thinking["budget_tokens"].as_i64()).unwrap_or(0);
    let turns: Vec<Value> = turns.into_iter().map(|(role, content)| object! { "role" => role, "content" => content }).collect();
    let mut body: Object =
        [("model", Value::from(model)), ("max_tokens", (ANTHROPIC_MAX_TOKENS + budget).into()), ("messages", turns.into())]
            .into_iter()
            .collect();
    // 太短的缓存不上，白付写入的加价
    let long = system.first().is_some_and(|text| text.chars().count() >= 800);
    if cache && long {
        let mut blocks: Vec<Value> = system.into_iter().map(text_part).collect();
        mark_cache(&mut blocks[0]);
        body.insert("system", blocks);
    } else if !system.is_empty() {
        body.insert("system", system.join("\n\n"));
    }
    extend(&mut body, fields);
    // 思考时只能用默认温度
    let thinking = !fields.is_empty() && !fields.get("thinking").is_some_and(|thinking| is_type(thinking, "disabled"));
    if let Some(temperature) = shape.temperature.filter(|_| !thinking) {
        body.insert("temperature", temperature.clamp(0.0, 1.0));
    }
    Ok(body)
}

pub fn mark_cache(block: &mut Value) {
    if let Some(block) = block.as_object_mut() {
        block.insert("cache_control", object! { "type" => "ephemeral" });
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use retainpdf_json::parse;

    fn messages() -> Vec<Value> {
        parse(r#"[{"role": "system", "content": "规则"}, {"role": "user", "content": "hi"}]"#).unwrap().as_array().unwrap().to_vec()
    }

    #[test]
    fn json_is_asked_for_in_words_when_the_service_has_no_schema() {
        let wanted = parse(r#"{"type": "json_schema", "json_schema": {"schema": {"type": "object"}}}"#).unwrap();
        let object = parse(r#"{"type": "json_object"}"#).unwrap();
        let shape = Shape { format: Some(&object), requested: Some(&wanted), temperature: Some(0.0) };
        let body = responses_body("m", &messages(), &Object::new(), shape).unwrap();
        let note = body.get("input").unwrap().as_array().unwrap()[0]["content"].as_str().unwrap().to_owned();
        assert!(note.contains("json") && note.ends_with("JSON Schema：\n{\"type\": \"object\"}"), "{note}");

        let body = anthropic_body("m", &messages(), &Object::new(), Shape { format: Some(&wanted), ..shape }, true).unwrap();
        assert!(body.get("system").unwrap().as_str().unwrap().starts_with("规则\n\n只输出一个 JSON 对象"));
    }

    #[test]
    fn no_temperature_while_thinking() {
        let shape = Shape { temperature: Some(1.5), ..Shape::default() };
        let thinking = |kind: &str| [("thinking", object! { "type" => kind })].into_iter().collect::<Object>();
        let temperature = |fields: &Object| anthropic_body("m", &messages(), fields, shape, false).unwrap().get("temperature").cloned();
        assert_eq!(temperature(&thinking("adaptive")), None);
        assert_eq!(temperature(&thinking("disabled")).unwrap().as_f64(), Some(1.0));
    }
}
