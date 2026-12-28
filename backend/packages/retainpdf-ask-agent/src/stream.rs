//! 模型调用：三种协议的流式请求，边收边交出 [`Event`]。
//!
//! 思考的写法按候选依次发，服务商回 400 就换下一种，最后一种什么都不加；别的错不重试，交给调用方
//! （[`Error::response`] 带状态码和内容）。叫停时当作正常收完返回。
//!
//! 消息是中性写法（OpenAI Chat 的样子）。一问之内工具来回的写法：
//! - `{"role": "assistant", "content", "tool_calls": [{"id", "name", "arguments"}], "native"}`
//! - `{"role": "tool", "tool_call_id", "name", "content", "images": [{"mime_type", "data"}], "is_error"}`
use crate::http::{Body, Cancel, Failure, Http, Request, Response};
use crate::py::{self, prefix, strip, Py};
use crate::text::{random_hex, Url};
use crate::thinking_probe;
use crate::wire::{self, count, data_url, expect_str, is_type, mark_cache, text_part, Candidates, Headers, Protocol, ThinkingMenu};
use crate::{Error, Result};
use retainpdf_json::{array, object, parse, to_string, Object, Style, Value};
use std::collections::BTreeMap;
use std::sync::Arc;
use std::time::Duration;

const CONNECT_TIMEOUT: Duration = Duration::from_secs(15);
const READ_TIMEOUT: Duration = Duration::from_secs(180);
const IMAGES_NOTE: &str = "上面工具取回的页图：";

#[derive(Clone, Debug, PartialEq)]
pub enum Event {
    Thought(String),
    Text(String),
    /// `{"id", "name", "arguments"}`；`arguments` 不是合法 JSON 时是原样的字符串。
    ToolCall(Value),
    /// 这一轮回答要原样带回去的东西，放进下一次请求那条 assistant 消息的 `native`。
    Native(Value),
    /// `input_tokens`、`output_tokens`、`cache_read_tokens`……
    Usage(Object),
    /// `end_turn`、`max_tokens`、`refusal`
    Stop(&'static str),
}

/// 一次请求可以另给的。
#[derive(Clone, Copy, Debug, Default)]
pub struct Options<'a> {
    /// 工具说明：`{"name", "description", "parameters"}`
    pub tools: &'a [Value],
    /// `auto`（空串也是）或 `none`
    pub tool_choice: &'a str,
    /// 会话里改过的思考档位；空串是没改过。
    pub thinking_level: &'a str,
}

/// 问模型。真的是 [`ModelClient`]，测试里换成假的。
pub trait Model: Send + Sync {
    fn stream(&self, messages: &[Value], cancel: &Cancel, options: &Options, emit: &mut dyn FnMut(Event)) -> Result<()>;
}

/// 模型连接，字段和用户设置里的一样；`protocol`、`thinking` 认不出的按默认。
#[derive(Clone, Default)]
pub struct Connection {
    pub model: String,
    pub base_url: String,
    pub protocol: String,
    pub thinking: String,
    pub api_key: String,
}

impl Connection {
    fn protocol(&self) -> Protocol {
        Protocol::parse(&self.protocol)
    }

    /// 查表和代码里的规则，不问接口。
    pub fn known_menu(&self) -> Option<ThinkingMenu> {
        wire::thinking_menu(self.protocol(), &self.model, self.protocol().base_url(&self.base_url))
    }

    /// 先问服务商的接口，问不到再查表和代码里的规则；接口明说不思考的是 `None`。
    /// `cache_file` 空的不缓存。
    pub fn resolve_menu(&self, http: &dyn Http, cache_file: &str) -> Option<ThinkingMenu> {
        let known = self.known_menu();
        if self.api_key.is_empty() {
            return known;
        }
        let base_url = self.protocol().base_url(&self.base_url);
        match thinking_probe::provider_menu(http, self.protocol(), base_url, &self.model, &self.api_key, cache_file) {
            thinking_probe::Answer::Unknown => known,
            thinking_probe::Answer::NoThinking => None,
            thinking_probe::Answer::Menu(mut asked) => {
                // 设置是「自动」时按代码里实测过的那档
                if let Some(auto) = known.as_ref().map(|menu| menu.level_for("auto")).filter(|auto| asked.values().contains(auto)) {
                    asked.by_setting[0] = auto.to_owned();
                }
                Some(asked)
            }
        }
    }
}

// ── 给用户看的档位 ──────────────────────────────────────────────────────────

fn label(value: &str) -> Option<(&'static str, &'static str)> {
    Some(match value {
        "off" | "none" => ("Off", "直接回答：最快、最省"),
        "on" => ("On", "先想再答：难题更准，慢一些、多花一些"),
        "minimal" => ("Minimal", "几乎不想：很快、很省"),
        "low" => ("Low", "稍微想一下：快、省"),
        "medium" => ("Medium", "想得适中：速度和准确折中"),
        "high" => ("High", "想得久一些：难题更准，慢、费"),
        "xhigh" => ("XHigh", "想得更久：更慢、更费"),
        "max" => ("Max", "想到最透：最准，也最慢、最费"),
        _ => return None,
    })
}

/// 报给前端的思考档位。
#[derive(Clone, Debug, Default, PartialEq)]
pub struct ThinkingOptions {
    /// `{"value", "name", "description"}`，从弱到强。
    pub options: Vec<Value>,
    pub current: String,
    pub description: String,
    pub guessed: bool,
    pub source: String,
    /// 不思考的那几档。
    pub no_thinking: Vec<String>,
}

/// `remembered` 是上次选的，还在档位里就当前是它，不然按设置里的思考深度。
pub fn thinking_options(menu: &ThinkingMenu, thinking: &str, remembered: &str) -> ThinkingOptions {
    let values = menu.values();
    let option = |value: &&str| match label(value) {
        Some((name, description)) => object! { "value" => *value, "name" => name, "description" => description },
        None => object! { "value" => *value, "name" => *value },
    };
    ThinkingOptions {
        options: values.iter().map(option).collect(),
        current: if values.contains(&remembered) { remembered } else { menu.level_for(thinking) }.into(),
        description: if menu.guessed {
            "这个模型认不出来，开关不一定起作用；回答完会告诉你它有没有真的思考"
        } else {
            "想得越深，难题答得越准，但越慢、越费钱"
        }
        .into(),
        guessed: menu.guessed,
        source: menu.source.clone(),
        no_thinking: values.iter().filter(|value| matches!(**value, "off" | "none")).map(|value| value.to_string()).collect(),
    }
}

// ── 请求 ────────────────────────────────────────────────────────────────────

pub struct ModelClient {
    http: Arc<dyn Http>,
    connection: Connection,
    menu: Option<ThinkingMenu>,
    initial: Candidates,
    /// 一次回答的长度上限；不给由服务商（Anthropic 按思考档位）定。
    pub max_output_tokens: Option<i64>,
    /// Anthropic 的 system 第一段打不打缓存断点。
    pub cache_system: bool,
}

impl ModelClient {
    /// `menu` 用 [`Connection::known_menu`] 或 [`Connection::resolve_menu`] 查；`remembered` 见 [`thinking_options`]。
    pub fn new(http: Arc<dyn Http>, connection: Connection, menu: Option<ThinkingMenu>, remembered: &str) -> Self {
        let from_menu = |menu: &ThinkingMenu| {
            // 代码里的规则照旧按设置换字段，和翻译一样；问到的、表里的，报的当前档和发的要一致
            let fallback = (menu.source != "code").then(|| menu.level_for(&connection.thinking));
            menu.candidates(remembered).or_else(|| menu.candidates(fallback?)).cloned()
        };
        let initial = menu.as_ref().and_then(from_menu).unwrap_or_else(|| {
            let protocol = connection.protocol();
            let base_url = protocol.base_url(&connection.base_url);
            wire::setting_candidates(protocol, &connection.model, base_url, &connection.thinking)
        });
        Self { http, connection, menu, initial, max_output_tokens: None, cache_system: true }
    }

    fn post(&self, url: &str, headers: &Headers, bodies: Vec<Object>, cancel: &Cancel) -> Result<Lines> {
        if !matches!(Url::parse(url)?.scheme.as_str(), "http" | "https") {
            let text = format!("No connection adapters were found for {}", py::str_repr(url));
            return Err(Error::new("InvalidSchema", text));
        }
        let last = bodies.len() - 1;
        for (index, body) in bodies.into_iter().enumerate() {
            let request = Request {
                method: "POST",
                url: url.into(),
                headers: headers.clone(),
                body: Some(to_string(&body.into(), &Style::default()).into_bytes()),
                connect_timeout: CONNECT_TIMEOUT,
                read_timeout: READ_TIMEOUT,
                direct: false,
            };
            let mut response = match self.http.send(&request, cancel) {
                Ok(response) => response,
                Err(Failure::Cancelled) => return Ok(Lines::ended(request, cancel)),
                Err(failure) => return Err(failure.of_model(&request, false)),
            };
            // 多半是不认这种思考写法
            if response.status == 400 && index < last {
                continue;
            }
            if response.status >= 400 {
                return match response.read_all() {
                    Ok(body) => Err(http_error(response.status, &response.content_type, body)),
                    Err(Failure::Cancelled) => Ok(Lines::ended(request, cancel)),
                    Err(failure) => Err(failure.of_model(&request, true)),
                };
            }
            return Ok(Lines { body: Some(response.body), request, cancel: cancel.clone(), buffer: Vec::new(), ready: Vec::new() });
        }
        unreachable!("候选不会是空的")
    }
}

impl Model for ModelClient {
    fn stream(&self, messages: &[Value], cancel: &Cancel, options: &Options, emit: &mut dyn FnMut(Event)) -> Result<()> {
        let changed = match &self.menu {
            Some(menu) if !options.thinking_level.is_empty() => Some(
                menu.candidates(options.thinking_level)
                    .ok_or_else(|| Error::new("KeyError", py::str_repr(options.thinking_level)))?,
            ),
            _ => None,
        };
        let candidates = changed.unwrap_or(&self.initial);
        match self.connection.protocol() {
            Protocol::OpenAi => self.chat(messages, cancel, options, candidates, emit),
            Protocol::Responses => self.responses(messages, cancel, options, candidates, emit),
            Protocol::Anthropic => self.anthropic(messages, cancel, options, candidates, emit),
        }
    }
}

/// 没写字符集的 `text/*` 按 Latin-1 读，和 `requests` 一样。
fn error_text(content_type: &str, body: &[u8]) -> String {
    let content_type = content_type.to_lowercase();
    let charset = content_type.split_once("charset=").map(|(_, rest)| rest.split(';').next().unwrap_or("").trim_matches([' ', '"', '\'']));
    match charset {
        Some("iso-8859-1" | "latin-1" | "latin1") => body.iter().copied().map(char::from).collect(),
        None if content_type.contains("text") => body.iter().copied().map(char::from).collect(),
        _ => String::from_utf8_lossy(body).into_owned(),
    }
}

fn http_error(status: u16, content_type: &str, body: Vec<u8>) -> Error {
    let text = error_text(content_type, &body);
    let detail = match parse(&text) {
        Ok(payload) => {
            let error = &payload["error"];
            let detail = if error.as_object().is_some() { &error["message"] } else { error };
            wire::clip(if py::truthy(detail) { detail } else { &payload })
        }
        Err(_) => prefix(&text, 300).to_owned(),
    };
    let mut error = Error::runtime(format!("模型服务返回 HTTP {status}：{detail}"));
    error.response = Some(Box::new((status, body)));
    error
}

fn stop_reason(raw: &Value) -> &'static str {
    match raw.as_str().unwrap_or_default() {
        "max_tokens" | "length" | "max_output_tokens" => "max_tokens",
        "refusal" | "content_filter" => "refusal",
        _ => "end_turn",
    }
}

fn reported(error: &Value) -> Error {
    Error::runtime(format!("模型服务报错：{}", wire::clip(error)))
}

/// SSE 的一行一行。
struct Lines {
    /// 收完了、叫停了是 `None`。
    body: Option<Box<dyn Body>>,
    request: Request,
    cancel: Cancel,
    buffer: Vec<u8>,
    /// 倒着放，从后面取。
    ready: Vec<String>,
}

impl Lines {
    fn ended(request: Request, cancel: &Cancel) -> Self {
        Self { body: None, request, cancel: cancel.clone(), buffer: Vec::new(), ready: Vec::new() }
    }

    /// 换行符凑齐了再解码，多字节的字断在两段之间也不会坏。
    /// 行里的 U+2028 这类也当换行，和 Python 的 `splitlines` 一样。
    fn next(&mut self) -> Result<Option<String>> {
        loop {
            if self.cancel.is_set() {
                self.body = None;
                return Ok(None);
            }
            if let Some(line) = self.ready.pop() {
                return Ok(Some(line));
            }
            let Some(body) = &mut self.body else { return Ok(None) };
            let end = match body.next() {
                Ok(Some(chunk)) => {
                    let start = self.buffer.len();
                    self.buffer.extend(chunk);
                    // 末尾的 \r 后面可能还有 \n，等下一段
                    let whole = self.buffer.len() - usize::from(self.buffer.ends_with(b"\r"));
                    let from = start.saturating_sub(1).min(whole);
                    self.buffer[from..whole].iter().rposition(|byte| matches!(byte, b'\n' | b'\r')).map(|at| from + at + 1)
                }
                Ok(None) => {
                    self.body = None;
                    Some(self.buffer.len())
                }
                Err(Failure::Cancelled) => {
                    self.body = None;
                    return Ok(None);
                }
                Err(failure) => return Err(failure.of_model(&self.request, true)),
            };
            if let Some(end) = end {
                let bytes: Vec<u8> = self.buffer.drain(..end).collect();
                self.ready = py::lines(&String::from_utf8_lossy(&bytes)).map(str::to_owned).collect();
                self.ready.reverse();
            }
        }
    }

    /// 每个 `data:` 的 JSON 对象，连同它的事件名。
    fn each(mut self, mut handle: impl FnMut(&str, &Value) -> Result<()>) -> Result<()> {
        let mut event = String::new();
        while let Some(line) = self.next()? {
            if line.is_empty() {
                event.clear();
            } else if let Some(name) = line.strip_prefix("event:") {
                event = strip(name).into();
            } else if let Some(data) = line.strip_prefix("data:") {
                if let Ok(payload @ Value::Object(_)) = parse(strip(data)) {
                    let name = if event.is_empty() { payload.text("type")? } else { event.as_str().into() };
                    handle(&name, &payload)?;
                }
            }
        }
        Ok(())
    }
}

/// 从第一条工具来回起是后半段：前面按普通消息换写法，后面各家自己换。
fn split_tool_turns(messages: &[Value]) -> (&[Value], &[Value]) {
    let is_tool_turn = |message: &Value| match message["role"].as_str() {
        Some("tool") => true,
        Some("assistant") => !message["tool_calls"].is_null(),
        _ => false,
    };
    messages.split_at(messages.iter().position(is_tool_turn).unwrap_or(messages.len()))
}

fn arguments(call: &Value) -> Value {
    if call["arguments"].as_object().is_some() { call["arguments"].clone() } else { Object::new().into() }
}

fn arguments_json(call: &Value) -> String {
    to_string(&arguments(call), &Style::utf8(None))
}

/// `json.loads(raw) if raw.strip() else {}`；不是 JSON 就把原文交出去，核心认得出参数不对。
fn parse_arguments(raw: &str) -> Value {
    if strip(raw).is_empty() {
        return Object::new().into();
    }
    parse(raw).unwrap_or_else(|_| raw.into())
}

fn tool_text(message: &Value) -> Result<String> {
    let text = message.text("content")?;
    Ok(if text.is_empty() { "（空）".into() } else { text.into_owned() })
}

fn or<'a>(text: &'a str, fallback: &'a str) -> &'a str {
    if text.is_empty() { fallback } else { text }
}

fn new_call_id() -> String {
    format!("call_{}", &random_hex()[..12])
}

fn add(block: &mut Object, key: &str, more: &str) {
    let old = block.get(key).map(|old| py::str_or_empty(old).into_owned()).unwrap_or_default();
    block.insert(key, old + more);
}

fn push_all(target: Option<&mut Value>, more: Vec<Value>) {
    if let Some(list) = target.and_then(Value::as_array_mut) {
        list.extend(more);
    }
}

// ── Anthropic Messages ──────────────────────────────────────────────────────

/// Claude 要写明 `display: summarized` 才给思考摘要：每种开思考的写法先带上它试，不认再去掉。
fn with_summaries(candidates: &Candidates) -> Candidates {
    let mut out = Vec::new();
    for fields in candidates {
        let kind = fields.get("thinking").and_then(|thinking| thinking["type"].as_str());
        if matches!(kind, Some("adaptive" | "enabled")) {
            let mut fields = fields.clone();
            if let Some(thinking) = fields.get_mut("thinking").and_then(Value::as_object_mut) {
                thinking.insert("display", "summarized");
            }
            out.push(fields);
        }
        out.push(fields.clone());
    }
    out
}

/// 思考也算在 `max_tokens` 里，档位越高留得越多，不然回答会是空的。
fn effort_floor(fields: &Object) -> i64 {
    match fields.get("output_config").and_then(|config| config["effort"].as_str()) {
        Some("medium") => 24576,
        Some("high") => 32768,
        Some("xhigh") => 49152,
        Some("max") => 64000,
        _ => 0,
    }
}

/// 倒数第 `back` 条消息的最后一块打缓存断点。
fn mark_message(body: &mut Object, back: usize) {
    let Some(turns) = body.get_mut("messages").and_then(Value::as_array_mut) else { return };
    let Some(turn) = turns.iter_mut().rev().nth(back - 1).and_then(Value::as_object_mut) else { return };
    if let Some(text) = turn.get("content").filter(|content| content.as_str().is_some()).cloned() {
        turn.insert("content", array![text_part(text)]);
    }
    if let Some(block) = turn.get_mut("content").and_then(Value::as_array_mut).and_then(|blocks| blocks.last_mut()) {
        mark_cache(block);
    }
}

fn anthropic_tool_turns(suffix: &[Value]) -> Result<Vec<Value>> {
    let mut turns: Vec<Value> = Vec::new();
    // 两边要交替：接着的用户消息、几个工具结果并成一条
    let user = |turns: &mut Vec<Value>, blocks: Vec<Value>| match turns.last_mut() {
        Some(last) if last["role"].as_str() == Some("user") => {
            push_all(last.as_object_mut().and_then(|last| last.get_mut("content")), blocks);
        }
        _ => turns.push(object! { "role" => "user", "content" => blocks }),
    };
    for message in suffix {
        match message["role"].as_str() {
            Some("assistant") => {
                let native = &message["native"];
                let blocks = if native["protocol"].as_str() == Some("anthropic") && py::truthy(&native["content"]) {
                    native["content"].clone()
                } else {
                    let mut blocks = Vec::new();
                    if py::truthy(&message["content"]) {
                        blocks.push(text_part(message["content"].clone()));
                    }
                    for call in message.children("tool_calls")?.iter() {
                        blocks.push(object! {
                            "type" => "tool_use", "id" => call["id"].clone(), "name" => call["name"].clone(), "input" => arguments(call),
                        });
                    }
                    blocks.into()
                };
                if py::truthy(&blocks) {
                    turns.push(object! { "role" => "assistant", "content" => blocks });
                }
            }
            Some("user") => match wire::anthropic_content(&message["content"])? {
                Value::Array(blocks) => user(&mut turns, blocks),
                text => user(&mut turns, vec![text_part(text)]),
            },
            Some("tool") => {
                let mut content = vec![text_part(tool_text(message)?)];
                for image in message.children("images")?.iter() {
                    let source = object! { "type" => "base64", "media_type" => wire::mime(image)?, "data" => image.text("data")?.into_owned() };
                    content.push(object! { "type" => "image", "source" => source });
                }
                let mut block = object! {
                    "type" => "tool_result", "tool_use_id" => message["tool_call_id"].clone(), "content" => content,
                };
                if py::truthy(&message["is_error"]) {
                    block.set("is_error", true)?;
                }
                user(&mut turns, vec![block]);
            }
            _ => {}
        }
    }
    Ok(turns)
}

/// 带回去的块只留请求里认的字段。
fn clean_block(block: Object) -> Value {
    let keep: &[&str] = match block.get("type").and_then(Value::as_str) {
        Some("thinking") => &["type", "thinking", "signature"],
        Some("redacted_thinking") => &["type", "data"],
        Some("text") => &["type", "text"],
        Some("tool_use") => &["type", "id", "name", "input"],
        _ => return block.into(),
    };
    let kept: Object = keep.iter().filter_map(|key| Some((*key, block.get(key)?.clone()))).collect();
    kept.into()
}

impl ModelClient {
    fn anthropic(
        &self, messages: &[Value], cancel: &Cancel, options: &Options, candidates: &Candidates, emit: &mut dyn FnMut(Event),
    ) -> Result<()> {
        let (prefix, suffix) = split_tool_turns(messages);
        let mut bodies = Vec::new();
        for fields in with_summaries(candidates) {
            let mut body = wire::anthropic_body(&self.connection.model, prefix, &fields, self.cache_system)?;
            let max_tokens = body.get("max_tokens").and_then(Value::as_i64).unwrap_or(0);
            let max_tokens = self.max_output_tokens.unwrap_or(max_tokens.max(effort_floor(&fields)));
            body.insert("max_tokens", max_tokens);
            body.insert("stream", true);
            // 上一轮的回答打断点，前面的对话接着问时按缓存读
            if body.get("messages").and_then(Value::as_array).is_some_and(|turns| turns.len() >= 3) {
                mark_message(&mut body, 2);
            }
            if !options.tools.is_empty() {
                push_all(body.get_mut("messages"), anthropic_tool_turns(suffix)?);
                let tool = |tool: &Value| {
                    object! {
                        "name" => tool["name"].clone(), "description" => tool["description"].clone(),
                        "input_schema" => tool["parameters"].clone(),
                    }
                };
                body.insert("tools", options.tools.iter().map(tool).collect::<Value>());
                body.insert("tool_choice", object! { "type" => or(options.tool_choice, "auto") });
                mark_message(&mut body, 1);
            }
            bodies.push(body);
        }
        let url = format!("{}/messages", wire::anthropic_base(&self.connection.base_url));
        let headers = wire::anthropic_headers(&self.connection.api_key);
        let mut usage = Object::new();
        let mut blocks: BTreeMap<i64, Object> = BTreeMap::new();
        let mut partial: BTreeMap<i64, String> = BTreeMap::new();
        self.post(&url, &headers, bodies, cancel)?.each(|event, data| {
            match event {
                "message_start" => {
                    let raw = data.child("message")?.child("usage")?;
                    let (read, write) = (count(raw.field("cache_read_input_tokens")?)?, count(raw.field("cache_creation_input_tokens")?)?);
                    usage.insert("input_tokens", count(raw.field("input_tokens")?)?.saturating_add(read).saturating_add(write));
                    usage.insert("cache_read_tokens", read);
                    usage.insert("cache_write_tokens", write);
                }
                "content_block_start" => {
                    if let Value::Object(block) = &data["content_block"] {
                        blocks.insert(count(&data["index"])?, (**block).clone());
                    }
                }
                "content_block_delta" => {
                    let index = count(&data["index"])?;
                    let block = blocks.entry(index).or_default();
                    let delta = data.child("delta")?;
                    match delta.field("type")?.as_str() {
                        Some("thinking_delta") if py::truthy(&delta["thinking"]) => {
                            let more = expect_str(&delta["thinking"])?;
                            add(block, "thinking", more);
                            emit(Event::Thought(more.into()));
                        }
                        Some("text_delta") if py::truthy(&delta["text"]) => {
                            let more = expect_str(&delta["text"])?;
                            add(block, "text", more);
                            emit(Event::Text(more.into()));
                        }
                        Some("signature_delta") => add(block, "signature", &delta.text("signature")?),
                        Some("input_json_delta") => partial.entry(index).or_default().push_str(&delta.text("partial_json")?),
                        _ => {}
                    }
                }
                "content_block_stop" => {
                    let index = count(&data["index"])?;
                    let Some(block) = blocks.get_mut(&index) else { return Ok(()) };
                    if block.get("type").and_then(Value::as_str) != Some("tool_use") {
                        return Ok(());
                    }
                    let raw = partial.get(&index).map_or("", String::as_str);
                    let (input, arguments) = if strip(raw).is_empty() {
                        let input = block.get("input").filter(|input| py::truthy(input)).cloned();
                        let input = input.unwrap_or_else(|| Object::new().into());
                        (input.clone(), input)
                    } else {
                        match parse(raw) {
                            Ok(input) => (input.clone(), input),
                            Err(_) => (Object::new().into(), raw.into()),
                        }
                    };
                    block.insert("input", input);
                    let field = |key: &str| block.get(key).cloned().unwrap_or(Value::Null);
                    emit(Event::ToolCall(object! { "id" => field("id"), "name" => field("name"), "arguments" => arguments }));
                }
                "message_delta" => {
                    let output = data.child("usage")?.field("output_tokens")?;
                    if !output.is_null() {
                        usage.insert("output_tokens", count(output)?);
                    }
                    let reason = data.child("delta")?.field("stop_reason")?;
                    if py::truthy(reason) {
                        emit(Event::Stop(stop_reason(reason)));
                    }
                }
                "error" => {
                    let message = data.child("error")?.field("message")?;
                    return Err(reported(if py::truthy(message) { message } else { data }));
                }
                _ => {}
            }
            Ok(())
        })?;
        if !options.tools.is_empty() && !blocks.is_empty() {
            // 空的文字块 Anthropic 不收
            let filled = |block: &Value| !is_type(block, "text") || py::truthy(&block["text"]);
            let content: Vec<Value> = blocks.into_values().map(clean_block).filter(filled).collect();
            emit(Event::Native(object! { "protocol" => "anthropic", "content" => content }));
        }
        if !usage.is_empty() {
            emit(Event::Usage(usage));
        }
        Ok(())
    }
}

// ── OpenAI Chat Completions ─────────────────────────────────────────────────

/// 工具结果只能是文字；这几个工具取回的图另起一条用户消息，跟在结果后面。
fn flush_images(out: &mut Vec<Value>, images: &mut Vec<String>, note: &str, part: impl Fn(String) -> Value) {
    if !images.is_empty() {
        let note = object! { "type" => note, "text" => IMAGES_NOTE };
        let content: Vec<Value> = [note].into_iter().chain(images.drain(..).map(part)).collect();
        out.push(object! { "role" => "user", "content" => content });
    }
}

fn data_urls(message: &Value) -> Result<Vec<String>> {
    message.children("images")?.iter().map(data_url).collect()
}

fn chat_messages(messages: &[Value]) -> Result<Vec<Value>> {
    let mut out = Vec::new();
    let mut images = Vec::new();
    let part = |url| object! { "type" => "image_url", "image_url" => object! { "url" => url } };
    for message in wire::merge_system(messages) {
        let role = message.field("role")?.as_str();
        if role == Some("tool") {
            out.push(object! { "role" => "tool", "tool_call_id" => message["tool_call_id"].clone(), "content" => tool_text(&message)? });
            images.extend(data_urls(&message)?);
            continue;
        }
        flush_images(&mut out, &mut images, "text", part);
        if role == Some("assistant") && !message["tool_calls"].is_null() {
            let mut calls = Vec::new();
            for call in message.children("tool_calls")?.iter() {
                let function = object! { "name" => call["name"].clone(), "arguments" => arguments_json(call) };
                calls.push(object! { "id" => call["id"].clone(), "type" => "function", "function" => function });
            }
            let mut turn = object! { "role" => "assistant", "content" => message.text("content")?.into_owned(), "tool_calls" => calls };
            let reasoning = &message["native"]["reasoning_content"];
            // DeepSeek 思考模式调工具时要求带回
            if py::truthy(reasoning) {
                turn.set("reasoning_content", reasoning.clone())?;
            }
            out.push(turn);
        } else if let Value::Object(mut message) = message {
            message.retain(|key, _| matches!(key, "role" | "content"));
            out.push((*message).into());
        }
    }
    flush_images(&mut out, &mut images, "text", part);
    Ok(out)
}

#[derive(Default)]
struct PartialCall {
    id: String,
    name: String,
    arguments: String,
}

impl ModelClient {
    fn chat(
        &self, messages: &[Value], cancel: &Cancel, options: &Options, candidates: &Candidates, emit: &mut dyn FnMut(Event),
    ) -> Result<()> {
        let mut base = Object::new();
        base.insert("model", &*self.connection.model);
        base.insert("messages", chat_messages(messages)?);
        base.insert("stream", true);
        base.insert("stream_options", object! { "include_usage" => true });
        if !options.tools.is_empty() {
            let tool = |tool: &Value| {
                let function = object! {
                    "name" => tool["name"].clone(), "description" => tool["description"].clone(), "parameters" => tool["parameters"].clone(),
                };
                object! { "type" => "function", "function" => function }
            };
            base.insert("tools", options.tools.iter().map(tool).collect::<Value>());
            base.insert("tool_choice", or(options.tool_choice, "auto"));
        }
        if let Some(limit) = self.max_output_tokens {
            base.insert("max_tokens", limit);
        }
        let with = |fields: &Object| {
            let mut body = base.clone();
            wire::extend(&mut body, fields);
            body
        };
        let url = wire::chat_url(&self.connection.base_url);
        let headers = wire::openai_headers(&self.connection.api_key, &self.connection.base_url);
        let mut usage = Object::new();
        let mut calls: BTreeMap<i64, PartialCall> = BTreeMap::new();
        let mut reasoning = String::new();
        self.post(&url, &headers, candidates.iter().map(with).collect(), cancel)?.each(|_, data| {
            for choice in data.children("choices")?.iter() {
                let delta = choice.child("delta")?;
                let thought = delta.field("reasoning_content")?;
                if py::truthy(thought) {
                    reasoning.push_str(expect_str(thought)?);
                    emit(Event::Thought(expect_str(thought)?.into()));
                }
                if py::truthy(&delta["content"]) {
                    emit(Event::Text(expect_str(&delta["content"])?.into()));
                }
                for fragment in delta.children("tool_calls")?.iter().filter(|fragment| fragment.as_object().is_some()) {
                    let call = calls.entry(count(&fragment["index"])?).or_default();
                    let function = fragment.child("function")?;
                    if call.id.is_empty() {
                        call.id = fragment.text("id")?.into_owned();
                    }
                    call.name.push_str(&function.text("name")?);
                    call.arguments.push_str(&function.text("arguments")?);
                }
                if py::truthy(&choice["finish_reason"]) {
                    emit(Event::Stop(stop_reason(&choice["finish_reason"])));
                }
            }
            let raw = &data["usage"];
            if raw.as_object().is_some() {
                let cached = raw.child("prompt_tokens_details")?.field("cached_tokens")?;
                let cached = if py::truthy(cached) { cached } else { &raw["prompt_cache_hit_tokens"] };
                usage = Object::new();
                usage.insert("input_tokens", count(&raw["prompt_tokens"])?);
                usage.insert("output_tokens", count(&raw["completion_tokens"])?);
                usage.insert("cache_read_tokens", count(cached)?);
                usage.insert("reasoning_tokens", count(raw.child("completion_tokens_details")?.field("reasoning_tokens")?)?);
            }
            Ok(())
        })?;
        if !cancel.is_set() && !calls.is_empty() {
            for call in calls.into_values() {
                let id = if call.id.is_empty() { new_call_id() } else { call.id };
                emit(Event::ToolCall(object! { "id" => id, "name" => call.name, "arguments" => parse_arguments(&call.arguments) }));
            }
            emit(Event::Native(object! { "protocol" => "openai", "reasoning_content" => reasoning }));
        }
        if !usage.is_empty() {
            emit(Event::Usage(usage));
        }
        Ok(())
    }
}

// ── OpenAI Responses ────────────────────────────────────────────────────────

/// 带回去时不带条目的 `id`、不带推理条目：`store: false`，服务商那边查不到。
fn responses_tool_turns(suffix: &[Value]) -> Result<Vec<Value>> {
    let mut items = Vec::new();
    let mut images = Vec::new();
    let part = |url| object! { "type" => "input_image", "image_url" => url };
    for message in suffix {
        if message["role"].as_str() == Some("tool") {
            items.push(object! {
                "type" => "function_call_output", "call_id" => message["tool_call_id"].clone(), "output" => tool_text(message)?,
            });
            images.extend(data_urls(message)?);
            continue;
        }
        flush_images(&mut items, &mut images, "input_text", part);
        if message["role"].as_str() == Some("user") {
            items.push(object! { "role" => "user", "content" => wire::responses_content(&message["content"])? });
            continue;
        }
        if py::truthy(&message["content"]) {
            items.push(object! { "role" => "assistant", "content" => message["content"].clone() });
        }
        for call in message.children("tool_calls")?.iter() {
            items.push(object! {
                "type" => "function_call", "call_id" => call["id"].clone(), "name" => call["name"].clone(), "arguments" => arguments_json(call),
            });
        }
    }
    flush_images(&mut items, &mut images, "input_text", part);
    Ok(items)
}

impl ModelClient {
    fn responses(
        &self, messages: &[Value], cancel: &Cancel, options: &Options, candidates: &Candidates, emit: &mut dyn FnMut(Event),
    ) -> Result<()> {
        let (prefix, suffix) = split_tool_turns(messages);
        let prefix = wire::merge_system(prefix);
        let mut bodies = Vec::new();
        for fields in candidates {
            let mut body = wire::responses_body(&self.connection.model, &prefix, fields)?;
            body.insert("stream", true);
            if let Some(reasoning) = body.get_mut("reasoning").and_then(Value::as_object_mut) {
                let effort = reasoning.get("effort").unwrap_or(&Value::Null);
                if !effort.is_null() && effort.as_str() != Some("none") {
                    reasoning.insert("summary", "auto");
                }
            }
            if let Some(limit) = self.max_output_tokens {
                body.insert("max_output_tokens", limit);
            }
            if !options.tools.is_empty() {
                push_all(body.get_mut("input"), responses_tool_turns(suffix)?);
                // strict 默认是真，要所有参数都必填；我们的参数有可选的
                let tool = |tool: &Value| {
                    object! {
                        "type" => "function", "name" => tool["name"].clone(), "description" => tool["description"].clone(),
                        "parameters" => tool["parameters"].clone(), "strict" => false,
                    }
                };
                body.insert("tools", options.tools.iter().map(tool).collect::<Value>());
                body.insert("tool_choice", or(options.tool_choice, "auto"));
            }
            bodies.push(body);
        }
        let url = wire::responses_url(Protocol::Responses.base_url(&self.connection.base_url));
        let headers = wire::openai_headers(&self.connection.api_key, &self.connection.base_url);
        let mut called = false;
        self.post(&url, &headers, bodies, cancel)?.each(|event, data| {
            match event {
                "response.reasoning_summary_text.delta" if py::truthy(&data["delta"]) => {
                    emit(Event::Thought(expect_str(&data["delta"])?.into()));
                }
                "response.output_text.delta" if py::truthy(&data["delta"]) => emit(Event::Text(expect_str(&data["delta"])?.into())),
                "response.output_item.done" => {
                    let item = data.child("item")?;
                    if item.field("type")?.as_str() == Some("function_call") {
                        called = true;
                        let id = if py::truthy(&item["call_id"]) { item["call_id"].clone() } else { new_call_id().into() };
                        let arguments = parse_arguments(&item.text("arguments")?);
                        emit(Event::ToolCall(object! { "id" => id, "name" => item["name"].clone(), "arguments" => arguments }));
                    }
                }
                "response.completed" | "response.incomplete" => {
                    let result = data.child("response")?;
                    let raw = result.child("usage")?;
                    let mut usage = Object::new();
                    usage.insert("input_tokens", count(raw.field("input_tokens")?)?);
                    usage.insert("output_tokens", count(raw.field("output_tokens")?)?);
                    usage.insert("cache_read_tokens", count(raw.child("input_tokens_details")?.field("cached_tokens")?)?);
                    usage.insert("reasoning_tokens", count(raw.child("output_tokens_details")?.field("reasoning_tokens")?)?);
                    emit(Event::Usage(usage));
                    let reason = result.child("incomplete_details")?.field("reason")?;
                    emit(Event::Stop(if event == "response.incomplete" { stop_reason(reason) } else { "end_turn" }));
                }
                "response.failed" | "error" => {
                    let error = data.child("response")?.field("error")?;
                    let error = if py::truthy(error) { error } else { &data["error"] };
                    return Err(reported(if py::truthy(error) { error } else { data }));
                }
                _ => {}
            }
            Ok(())
        })?;
        if called {
            emit(Event::Native(object! { "protocol" => "openai_responses" }));
        }
        Ok(())
    }
}

/// 只读一次就完的请求，像 `requests.get(url).json()`。
pub(crate) fn fetch_json(http: &dyn Http, request: &Request) -> Result<(u16, Value)> {
    let mut response: Response = http.send(request, &Cancel::new()).map_err(|failure| failure.of_model(request, false))?;
    let body = response.read_all().map_err(|failure| failure.of_model(request, true))?;
    Ok((response.status, if response.status == 200 { parse(&error_text(&response.content_type, &body))? } else { Value::Null }))
}
