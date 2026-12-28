//! 思考深度换成哪些请求字段，和一个模型有哪些思考档位。
use crate::{extend, Protocol, Result};
use retainpdf_json::{object, Object, Value};
use retainpdf_net::hostname;
use retainpdf_py::{strip, Py};
use retainpdf_regex::{regex, Flags, Regex};
use std::sync::LazyLock;

const DASHSCOPE: &str = "dashscope.aliyuncs.com";
const BIGMODEL: &str = "open.bigmodel.cn";
const OPENAI: &str = "api.openai.com";

const SETTINGS: [&str; 6] = ["auto", "off", "low", "medium", "high", "max"];

/// 设置里的思考深度；认不出的是 auto。
pub fn setting(text: &str) -> &'static str {
    let text = strip(text).to_lowercase();
    SETTINGS.into_iter().find(|level| *level == text).unwrap_or("auto")
}

/// 按 token 数给预算的服务商用。
pub fn budget(level: &str) -> i64 {
    match level {
        "low" => 2048,
        "medium" => 8192,
        "high" => 16384,
        _ => 32768,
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

pub fn setting_candidates(protocol: Protocol, model: &str, base_url: &str, thinking: &str) -> Candidates {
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

pub fn is_grade(value: &str) -> bool {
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
pub fn menu_from_spec(spec: &Value, source: &str, guessed: bool) -> Result<Option<ThinkingMenu>> {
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
