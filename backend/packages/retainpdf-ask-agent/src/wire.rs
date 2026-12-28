//! 三种协议的地址、请求头、消息写法，和思考深度换成哪些请求字段。
//! 和翻译底座的 `model_wire.py` 同一套规则；翻译那边转 Rust 时共用这一份。
use crate::py::{self, prefix, strip, Py};
use crate::text::{hostname, random_hex};
use crate::{Error, Result};
use retainpdf_json::{object, Object, Value};
use retainpdf_regex::{regex, Flags, Regex};
use std::sync::LazyLock;

pub const DEFAULT_OPENAI_BASE_URL: &str = "https://api.deepseek.com/v1";
pub const DEFAULT_ANTHROPIC_BASE_URL: &str = "https://api.anthropic.com/v1";
/// Anthropic 必须给 `max_tokens`；开了按预算的思考再加上预算。
const ANTHROPIC_MAX_TOKENS: i64 = 16384;
const DASHSCOPE: &str = "dashscope.aliyuncs.com";
const BIGMODEL: &str = "open.bigmodel.cn";
const OPENAI: &str = "api.openai.com";

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Protocol {
    OpenAi,
    Responses,
    Anthropic,
}

impl Protocol {
    /// 认不出的按 OpenAI Chat。
    pub fn parse(text: &str) -> Self {
        match &*strip(text).to_lowercase() {
            "openai_responses" => Self::Responses,
            "anthropic" => Self::Anthropic,
            _ => Self::OpenAi,
        }
    }

    pub fn name(self) -> &'static str {
        match self {
            Self::OpenAi => "openai",
            Self::Responses => "openai_responses",
            Self::Anthropic => "anthropic",
        }
    }

    /// 没填地址时用的；认服务商和真发请求用同一个。
    pub(crate) fn base_url(self, base_url: &str) -> &str {
        match (self, base_url) {
            (Self::OpenAi | Self::Responses, "") => DEFAULT_OPENAI_BASE_URL,
            _ => base_url,
        }
    }
}

const SETTINGS: [&str; 6] = ["auto", "off", "low", "medium", "high", "max"];

/// 设置里的思考深度；认不出的是 auto。
pub(crate) fn setting(text: &str) -> &'static str {
    let text = strip(text).to_lowercase();
    SETTINGS.into_iter().find(|level| *level == text).unwrap_or("auto")
}

/// 按 token 数给预算的服务商用。
pub(crate) fn budget(level: &str) -> i64 {
    match level {
        "low" => 2048,
        "medium" => 8192,
        "high" => 16384,
        _ => 32768,
    }
}

// ── 地址和请求头 ────────────────────────────────────────────────────────────

fn openai_base(base_url: &str) -> &str {
    let base = if base_url.is_empty() { DEFAULT_OPENAI_BASE_URL } else { base_url };
    let base = strip(base).trim_end_matches('/');
    base.strip_suffix("/chat/completions").unwrap_or(base)
}

pub(crate) fn chat_url(base_url: &str) -> String {
    format!("{}/chat/completions", openai_base(base_url))
}

pub(crate) fn responses_url(base_url: &str) -> String {
    let base = strip(base_url).trim_end_matches('/');
    let base = base.strip_suffix("/responses").or_else(|| base.strip_suffix("/chat/completions")).unwrap_or(base);
    format!("{base}/responses")
}

/// 到 `/v1` 为止；不带 `/v1` 的、误填了完整 `/v1/messages` 的都认。
pub(crate) fn anthropic_base(base_url: &str) -> String {
    let base = Some(strip(base_url)).filter(|base| !base.is_empty()).unwrap_or(DEFAULT_ANTHROPIC_BASE_URL);
    let base = base.trim_end_matches('/');
    let base = base.strip_suffix("/messages").unwrap_or(base);
    if base.ends_with("/v1") { base.into() } else { format!("{base}/v1") }
}

pub(crate) type Headers = Vec<(&'static str, String)>;

pub(crate) fn openai_headers(api_key: &str, base_url: &str) -> Headers {
    static OPENCODE_SESSION: LazyLock<String> = LazyLock::new(|| format!("retainpdf-{}", crate::text::dashed(&random_hex())));
    let mut headers = vec![("Content-Type", "application/json".to_owned())];
    if hostname(openai_base(base_url)) == "opencode.ai" {
        headers.push(("User-Agent", "RetainPDF/1.0".into()));
        headers.push(("x-opencode-session", OPENCODE_SESSION.clone()));
    }
    if !strip(api_key).is_empty() {
        headers.push(("Authorization", format!("Bearer {}", strip(api_key))));
    }
    headers
}

pub(crate) fn anthropic_headers(api_key: &str) -> Headers {
    let mut headers = vec![("Content-Type", "application/json".to_owned()), ("anthropic-version", "2023-06-01".into())];
    if !strip(api_key).is_empty() {
        headers.push(("x-api-key", strip(api_key).into()));
    }
    headers
}

// ── 消息 ────────────────────────────────────────────────────────────────────

pub(crate) fn text_part(text: impl Into<Value>) -> Value {
    object! { "type" => "text", "text" => text }
}

pub(crate) fn is_type(part: &Value, kind: &str) -> bool {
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
            let source = &part["image_url"];
            let url = if source.as_object().is_some() { source.text("url")? } else { py::str_or_empty(source) };
            if !url.is_empty() {
                out.push(image(&url)?);
            }
        }
    }
    Ok(out.into())
}

pub(crate) fn responses_content(content: &Value) -> Result<Value> {
    convert(
        content,
        |text| object! { "type" => "input_text", "text" => text },
        |url| Ok(object! { "type" => "input_image", "image_url" => url }),
    )
}

pub(crate) fn anthropic_content(content: &Value) -> Result<Value> {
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
fn content_text(content: &Value) -> Result<String> {
    let Value::Array(parts) = content else {
        return Ok(if content.is_null() { String::new() } else { py::str(content).into_owned() });
    };
    let texts: py::Result<Vec<_>> = parts.iter().filter(|part| is_type(part, "text")).map(|part| part.text("text")).collect();
    Ok(texts?.join("\n\n"))
}

/// 相邻的几条 system 并成一条：有的服务商只收一条。
pub(crate) fn merge_system(messages: &[Value]) -> Vec<Value> {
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

pub(crate) fn extend(body: &mut Object, fields: &Object) {
    for (key, value) in fields.iter() {
        body.insert(key, value.clone());
    }
}

pub(crate) fn responses_body(model: &str, messages: &[Value], fields: &Object) -> Result<Object> {
    let (system, turns) = split_system(messages)?;
    let mut input = Vec::new();
    for (role, content) in turns {
        input.push(object! { "role" => role, "content" => responses_content(content)? });
    }
    if input.is_empty() {
        input.push(object! { "role" => "user", "content" => NO_QUESTION });
    }
    let mut body: Object = [("model", Value::from(model)), ("input", input.into()), ("store", false.into())].into_iter().collect();
    if !system.is_empty() {
        body.insert("instructions", system.join("\n\n"));
    }
    extend(&mut body, fields);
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
pub(crate) fn anthropic_body(model: &str, messages: &[Value], fields: &Object, cache: bool) -> Result<Object> {
    let (system, parts) = split_system(messages)?;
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
    Ok(body)
}

pub(crate) fn mark_cache(block: &mut Value) {
    if let Some(block) = block.as_object_mut() {
        block.insert("cache_control", object! { "type" => "ephemeral" });
    }
}

// ── 按设置里的思考深度换字段 ────────────────────────────────────────────────

/// 一档思考的请求字段，按偏好排；服务商回 400 就换下一种，最后一个总是空的。
pub type Candidates = Vec<Object>;

fn candidates(fields: impl IntoIterator<Item = Value>) -> Candidates {
    let object = |value| match value {
        Value::Object(object) => *object,
        _ => Object::new(),
    };
    fields.into_iter().map(object).chain([Object::new()]).collect()
}

fn effort_field(effort: &str) -> Value {
    object! { "reasoning_effort" => effort }
}

fn reasoning_field(effort: &str) -> Value {
    object! { "reasoning" => object! { "effort" => effort } }
}

fn thinking_type(kind: &str) -> Value {
    object! { "thinking" => object! { "type" => kind } }
}

fn adaptive(effort: &str) -> Value {
    object! { "thinking" => object! { "type" => "adaptive" }, "output_config" => object! { "effort" => effort } }
}

/// 实测过默认思考、又不值得思考的两个模型。
fn auto_effort(model: &str, host: &str) -> Option<&'static str> {
    match (&*strip(model).to_lowercase(), host) {
        ("qwen3.8-flash", DASHSCOPE) => Some("none"),
        ("glm-5.3-flash", BIGMODEL) => Some("low"),
        _ => None,
    }
}

fn openai_candidates(model: &str, base_url: &str, level: &str) -> Candidates {
    let host = hostname(base_url);
    let effort = |off: &'static str, max: &'static str| match level {
        "off" => off.to_owned(),
        "max" => max.to_owned(),
        _ => level.to_owned(),
    };
    if level == "auto" {
        return candidates(auto_effort(model, &host).map(|effort| match effort {
            "none" => object! { "enable_thinking" => false },
            effort => effort_field(effort),
        }));
    }
    candidates(match (&*host, level) {
        (DASHSCOPE, "off") => vec![object! { "enable_thinking" => false }],
        (DASHSCOPE, _) => vec![object! { "enable_thinking" => true, "thinking_budget" => budget(level) }],
        // 有的 GLM 关不掉，退到最低档
        (BIGMODEL, "off") => vec![thinking_type("disabled"), effort_field("low")],
        (BIGMODEL, _) => vec![effort_field(level)],
        (OPENAI, "off") => vec![effort_field("none"), effort_field("minimal")],
        (OPENAI, "max") => vec![effort_field("xhigh"), effort_field("high")],
        _ => vec![effort_field(&effort("none", "high"))],
    })
}

fn responses_candidates(model: &str, base_url: &str, level: &str) -> Candidates {
    candidates(match level {
        "auto" => auto_effort(model, &hostname(base_url)).map(reasoning_field).into_iter().collect(),
        "off" => vec![reasoning_field("none"), reasoning_field("minimal")],
        "max" => vec![reasoning_field("xhigh"), reasoning_field("high")],
        _ => vec![reasoning_field(level)],
    })
}

fn anthropic_candidates(model: &str, level: &str) -> Candidates {
    candidates(match level {
        "auto" if !model.to_lowercase().contains("claude-haiku-5-5") => vec![],
        "auto" | "off" => vec![adaptive("low")],
        _ => vec![
            adaptive(level),
            object! { "thinking" => object! { "type" => "enabled", "budget_tokens" => budget(level) } },
        ],
    })
}

pub(crate) fn setting_candidates(protocol: Protocol, model: &str, base_url: &str, thinking: &str) -> Candidates {
    let level = setting(thinking);
    match protocol {
        Protocol::Anthropic => anthropic_candidates(model, level),
        Protocol::Responses => responses_candidates(model, base_url, level),
        Protocol::OpenAi => openai_candidates(model, base_url, level),
    }
}

// ── 档位表：这个模型有哪些思考档位 ──────────────────────────────────────────

#[derive(Clone, Debug, PartialEq)]
pub struct ThinkingLevel {
    /// 模型那边的档位名。
    pub value: String,
    pub candidates: Candidates,
}

#[derive(Clone, Debug, PartialEq)]
pub struct ThinkingMenu {
    /// 从弱到强。
    pub levels: Vec<ThinkingLevel>,
    /// 设置里的六档（[`SETTINGS`] 的顺序）各换成哪一档。
    pub by_setting: [String; 6],
    /// 按名字或通用写法猜的，不知道服务认不认。
    pub guessed: bool,
    /// `code`、`table`、`api:<服务商>`
    pub source: String,
}

impl ThinkingMenu {
    pub fn values(&self) -> Vec<&str> {
        self.levels.iter().map(|level| &*level.value).collect()
    }

    pub fn level_for(&self, thinking: &str) -> &str {
        let level = setting(thinking);
        &self.by_setting[SETTINGS.iter().position(|known| *known == level).unwrap_or(0)]
    }

    pub fn candidates(&self, value: &str) -> Option<&Candidates> {
        self.levels.iter().find(|level| level.value == value).map(|level| &level.candidates)
    }

    fn new(levels: Vec<ThinkingLevel>, by_setting: impl Fn(&str) -> String) -> Self {
        Self { by_setting: SETTINGS.map(by_setting), levels, guessed: false, source: "code".into() }
    }

    /// 设置那一档的字段，第一个和某一档的首选字段对上的就是它；都对不上是服务商的默认档。
    fn matched(levels: Vec<ThinkingLevel>, fields: impl Fn(&str) -> Candidates, default: &str) -> Self {
        let find = |setting: &str| {
            let hit = |fields: &Object| levels.iter().rev().find(|level| level.candidates[0] == *fields);
            fields(setting).iter().find_map(hit).map_or(default.to_owned(), |level| level.value.clone())
        };
        let by_setting = SETTINGS.map(find);
        Self { levels, by_setting, guessed: false, source: "code".into() }
    }

    /// 只有开关的。
    fn switch(off: Vec<Value>, on: Vec<Value>, auto: &str, guessed: bool) -> Self {
        let pick = |setting: &str| match setting {
            "auto" => auto.to_owned(),
            "off" => "off".into(),
            _ => "on".into(),
        };
        Self { guessed, ..Self::new(vec![level("off", off), level("on", on)], pick) }
    }
}

fn level(value: &str, fields: impl IntoIterator<Item = Value>) -> ThinkingLevel {
    ThinkingLevel { value: value.into(), candidates: candidates(fields) }
}

fn has_any(name: &str, parts: &[&str]) -> bool {
    parts.iter().any(|part| name.contains(part))
}

fn anthropic_menu(model: &str) -> ThinkingMenu {
    let name = model.to_lowercase();
    let mut levels = Vec::new();
    // 别的 Claude 不发思考字段就不思考
    if !has_any(&name, &["claude-fable-5", "claude-mythos-5", "claude-opus-5", "claude-sonnet-5", "claude-haiku-5-5"]) {
        levels.push(level("off", []));
    }
    let graded = |effort: &str| ThinkingLevel { value: effort.into(), candidates: anthropic_candidates(model, effort) };
    levels.extend(["low", "medium", "high"].map(graded));
    let xhigh = [
        "claude-fable-5", "claude-mythos-5", "claude-opus-5", "claude-opus-4-7", "claude-opus-4-8", "claude-sonnet-5",
        "claude-haiku-5-5",
    ];
    if has_any(&name, &xhigh) {
        levels.push(level("xhigh", [adaptive("xhigh"), adaptive("high")]));
    }
    levels.push(graded("max"));
    let default = if has_any(&name, &["claude-opus-5-5", "claude-haiku-5-5"]) { "medium" } else { "high" };
    ThinkingMenu::matched(levels, |setting| anthropic_candidates(model, setting), default)
}

/// OpenAI 推理模型的档位和不传时的默认档。
fn gpt_efforts(name: &str) -> Option<(&'static [&'static str], &'static str)> {
    let found = regex!(r"(?:^|/)(?P<name>o[134](?:-|$)|gpt-5(?P<minor>\.\d+)?)").search(name).ok()??;
    Some(if found.name("name")?.starts_with('o') {
        (&["low", "medium", "high"], "medium")
    } else if found.name("minor").is_some() {
        (&["none", "low", "medium", "high", "xhigh"], "none")
    } else {
        (&["minimal", "low", "medium", "high"], "medium")
    })
}

fn top_switch(on: bool) -> Value {
    object! { "enable_thinking" => on }
}

fn template_switch(on: bool) -> Value {
    object! { "chat_template_kwargs" => object! { "enable_thinking" => on } }
}

/// 几份字段并成一份。
fn joined(fields: &[&Value]) -> Value {
    let mut out = Object::new();
    fields.iter().filter_map(|fields| fields.as_object()).for_each(|fields| extend(&mut out, fields));
    out.into()
}

/// 自己部署的 Qwen3：不认的字段一般忽略，先两种写法一起发，严格的服务回 400 再一个一个试。
fn qwen3_switch(on: bool) -> Vec<Value> {
    let (top, template) = (top_switch(on), template_switch(on));
    vec![joined(&[&top, &template]), template, top]
}

/// 认不出的模型：几种常见的开关写法一起发。
fn generic_switch(on: bool, responses: bool) -> Vec<Value> {
    let top = top_switch(on);
    let template = object! { "chat_template_kwargs" => object! { "enable_thinking" => on, "thinking" => on } };
    let none = if responses { reasoning_field("none") } else { effort_field("none") };
    let mut out = Vec::new();
    if !on {
        out.push(joined(&[&top, &template, &none]));
    }
    out.extend([joined(&[&top, &template]), template, top]);
    if !on && responses {
        out.push(none);
    }
    out
}

const GRADES: [&str; 6] = ["minimal", "low", "medium", "high", "xhigh", "max"];

pub(crate) fn is_grade(value: &str) -> bool {
    GRADES.contains(&value)
}

/// 设置里的思考深度换成写好的档位里的一档：没有同名的取最近的低一档。
fn nearest(setting: &str, values: &[&str], auto: &str) -> String {
    let rank = |value: &str| GRADES.iter().position(|grade| *grade == value);
    let last = values.last().copied().unwrap_or_default();
    let found = match setting {
        "auto" => auto,
        "off" => values.iter().find(|value| matches!(**value, "off" | "none")).unwrap_or(&values[0]),
        _ if values.contains(&"on") => "on",
        _ if values.contains(&setting) => setting,
        _ => {
            let graded = || values.iter().copied().filter(|value| is_grade(value));
            graded().rfind(|value| rank(value) <= rank(setting)).or_else(|| graded().next()).unwrap_or(last)
        }
    };
    found.to_owned()
}

/// 写好的档位（我们维护的表、问接口问到的）→ 档位表。不到两档没得选，是 `None`。
pub(crate) fn menu_from_spec(spec: &Value, source: &str, guessed: bool) -> Result<Option<ThinkingMenu>> {
    let Some(raw) = spec["levels"].as_array() else { return Ok(None) };
    let mut levels = Vec::new();
    for item in raw.iter().filter(|item| item.as_object().is_some()) {
        let value = item.trimmed("value")?;
        if !value.is_empty() {
            let fields = item.children("fields")?.into_owned();
            levels.push(level(&value, fields.into_iter().filter(|field| field.as_object().is_some_and(|field| !field.is_empty()))));
        }
    }
    if levels.len() < 2 {
        return Ok(None);
    }
    let values: Vec<&str> = levels.iter().map(|level| &*level.value).collect();
    let auto = spec.text("auto")?;
    let known = |value: &'_ str| values.iter().copied().find(|known| *known == value);
    let auto = known(&auto).or(known("on")).or(known("high")).unwrap_or(values[values.len() - 1]);
    let by_setting = SETTINGS.map(|setting| nearest(setting, &values, auto));
    Ok(Some(ThinkingMenu { by_setting, levels, guessed, source: source.into() }))
}

struct TableEntry {
    protocols: Value,
    hosts: Value,
    model: Regex,
    menu: Option<ThinkingMenu>,
}

/// 我们维护的表，从上往下第一条对上的算。
static TABLE: LazyLock<Vec<TableEntry>> = LazyLock::new(|| {
    let table = retainpdf_json::parse(include_str!("../assets/thinking_models.json")).expect("档位表不是 JSON");
    let entry = |entry: &Value| TableEntry {
        protocols: entry["match"]["protocols"].clone(),
        hosts: entry["match"]["hosts"].clone(),
        model: Regex::new(entry["match"]["model"].as_str().unwrap_or(""), Flags::IGNORECASE).expect("档位表的正则有错"),
        menu: menu_from_spec(entry, "table", strip(entry["checked"].as_str().unwrap_or("")).is_empty()).expect("档位表写错了"),
    };
    table["models"].as_array().unwrap_or_default().iter().map(entry).collect()
});

fn table_menu(protocol: Protocol, model: &str, host: &str) -> Option<Option<ThinkingMenu>> {
    let lists = |list: &Value, value: &str| {
        list.as_array().is_none_or(|list| list.is_empty() || list.iter().any(|item| item.as_str() == Some(value)))
    };
    let hit = |entry: &&TableEntry| {
        lists(&entry.protocols, protocol.name())
            && lists(&entry.hosts, host)
            && entry.model.search(strip(model)).is_ok_and(|found| found.is_some())
    };
    TABLE.iter().find(hit).map(|entry| entry.menu.clone())
}

/// 这个连接的思考档位表；认不出是 `None`。`base_url` 是真发请求用的地址。
pub fn thinking_menu(protocol: Protocol, model: &str, base_url: &str) -> Option<ThinkingMenu> {
    let host = hostname(base_url);
    if let Some(Some(menu)) = table_menu(protocol, model, &host) {
        return Some(menu);
    }
    if protocol == Protocol::Anthropic {
        return Some(anthropic_menu(model));
    }
    let name = strip(model).to_lowercase();
    let responses = protocol == Protocol::Responses;
    let by_setting = |setting: &str| setting_candidates(protocol, model, base_url, setting);
    match &*host {
        DASHSCOPE if !responses => {
            let on = |value: &str| {
                level(value, [object! { "enable_thinking" => true, "thinking_budget" => budget(value) }, top_switch(true)])
            };
            let mut levels = vec![level("off", [top_switch(false)])];
            levels.extend(["low", "medium", "high", "max"].map(on));
            return Some(ThinkingMenu::matched(levels, by_setting, "max"));
        }
        "api.deepseek.com" if !responses => {
            let auto = if name.contains("reasoner") { "on" } else { "off" };
            return Some(ThinkingMenu::switch(vec![thinking_type("disabled")], vec![thinking_type("enabled")], auto, false));
        }
        BIGMODEL if !responses => {
            let mut levels = vec![level("off", [thinking_type("disabled"), effort_field("low")])];
            levels.extend(["low", "medium", "high", "max"].map(|effort| level(effort, [effort_field(effort)])));
            return Some(ThinkingMenu::matched(levels, by_setting, "max"));
        }
        _ => {}
    }
    if !responses && name.contains("qwen3") && !has_any(&name, &["instruct", "thinking", "coder"]) {
        return Some(ThinkingMenu::switch(qwen3_switch(false), qwen3_switch(true), "on", true));
    }
    match gpt_efforts(&name) {
        Some((efforts, default)) => {
            let field = if responses { reasoning_field } else { effort_field };
            let levels = efforts.iter().map(|effort| level(effort, [field(effort)])).collect();
            Some(ThinkingMenu::matched(levels, by_setting, default))
        }
        None if host != OPENAI => {
            Some(ThinkingMenu::switch(generic_switch(false, responses), generic_switch(true, responses), "on", true))
        }
        None => None,
    }
}

/// `str(value)[:300]`
pub(crate) fn clip(value: &Value) -> String {
    prefix(&py::str(value), 300).to_owned()
}

/// `int(value or 0)`
pub(crate) fn count(value: &Value) -> Result<i64> {
    Ok(py::int_or(value, 0)?.as_i64().unwrap_or(i64::MAX))
}

/// 字符串；别的类型当场报错（Python 版是拼字符串时才报）。
pub(crate) fn expect_str(value: &Value) -> Result<&str> {
    value.as_str().ok_or_else(|| {
        Error::new("TypeError", format!("can only concatenate str (not \"{}\") to str", py::type_name(value)))
    })
}

/// 流里的图、工具结果用的 data URL。
pub(crate) fn data_url(image: &Value) -> Result<String> {
    Ok(format!("data:{};base64,{}", mime(image)?, image.text("data")?))
}

pub(crate) fn mime(image: &Value) -> Result<String> {
    let mime = image.text("mime_type")?;
    Ok(if mime.is_empty() { "image/jpeg".into() } else { mime.into_owned() })
}
