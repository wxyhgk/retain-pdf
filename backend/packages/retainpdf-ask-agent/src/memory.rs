//! 记忆的两个工具（`remember`、`search_memories`）和开会话时的上下文，都经后端接口，库是正本。
//! 接口见 `docs/api/16-AI/02-主对话和记忆.md`。
//!
//! 「让 AI 使用记忆」关着时不发请求，回一句「用户关掉了」；看不了这个开关当它开着，请求自己会报错。
use crate::backend::{self, data, is_id, strict_int, Call};
use crate::control::ControlClient;
use crate::http::Http;
use crate::py::{self, prefix, squeeze, strip, Py};
use crate::text::{longer, urlencode};
use crate::tools::{lock, specs, ToolResult};
use crate::Result;
use retainpdf_json::{object, Object, Value};
use std::sync::{Arc, Mutex};

pub const REMEMBER_TOOL: &str = "remember";
pub const SEARCH_TOOL: &str = "search_memories";
/// 一问最多记几条、查几次。
pub const REMEMBER_PER_TURN: usize = 3;
pub const SEARCH_PER_TURN: usize = 2;
const MAX_MEMORY_CHARS: usize = 500;
const DEFAULT_SEARCH_LIMIT: i64 = 8;
const MAX_SEARCH_LIMIT: i64 = 20;
const MAX_SUMMARY_HITS: usize = 3;
const SUMMARY_HIT_CHARS: usize = 400;
const RECENT_TURNS: usize = 6;
const TIMEOUT: u64 = 10;
const CONTEXT_TIMEOUT: u64 = 3;
const CATEGORIES: [(&str, &str); 7] = [
    ("preference", "偏好"), ("background", "背景"), ("style", "回答风格"), ("progress", "进度"), ("term", "术语"),
    ("conclusion", "结论"), ("other", "其他"),
];

fn disabled(action: &str) -> ToolResult {
    ToolResult {
        summary: "用户关掉了记忆".into(),
        ..ToolResult::error(format!(
            "用户在设置里关掉了「让 AI 使用记忆」，这次没有{action}。照常回答，不用再调记忆的工具；用户要你记的话，告诉他先在设置里打开。"
        ))
    }
}

/// `- [编号] 日期 类别：内容`，和后端给模型看的写法一样。
fn memory_line(memory: &Value) -> Result<String> {
    let category = memory.text("category")?;
    let label = CATEGORIES.iter().find(|(name, _)| *name == category).map_or("其他", |(_, label)| label);
    let (id, text) = (py::str(&memory["memory_id"]), memory.trimmed("text")?);
    Ok(format!("- [{id}] {} {label}：{text}", prefix(&memory.text("updated_at")?, 10)))
}

fn summary_line(hit: &Value) -> Result<String> {
    let label = if hit.text("kind")? == "side" { "副对话的结论" } else { "以前对话的摘要" };
    let text = squeeze(&hit.text("summary")?);
    let more = if longer(&text, SUMMARY_HIT_CHARS) { "……" } else { "" };
    Ok(format!("- [{label}] {}：{}{more}", prefix(&hit.text("created_at")?, 10), prefix(&text, SUMMARY_HIT_CHARS)))
}

/// 握手带的对话、书、任务，像编号的才认。
#[derive(Clone, Debug, Default)]
pub struct Place {
    pub conversation_id: String,
    pub document_id: String,
    pub job_id: String,
}

pub struct MemoryTools {
    http: Call,
    place: Place,
    /// 这一问的出处：书层记在哪本书、出处记哪页。
    turn: Mutex<Object>,
    /// 有控制树时两个工具都转给它。
    control: Option<Arc<ControlClient>>,
}

impl MemoryTools {
    pub fn new(http: Call, place: Place) -> Self {
        let keep = |id: String| if is_id(&id) { id } else { String::new() };
        let place = Place {
            conversation_id: keep(place.conversation_id),
            document_id: keep(place.document_id),
            job_id: keep(place.job_id),
        };
        Self { http, place, turn: Mutex::default(), control: None }
    }

    /// 没有后端地址或密钥是 `None`：没有记忆、没有前文。
    pub(crate) fn connect(http: Arc<dyn Http>, base_url: &str, api_key: &str, place: Place) -> Option<Self> {
        let call = || backend::call(http, base_url, api_key, vec![("Accept", "application/json".into())]);
        (!api_key.is_empty() && backend::is_url(base_url)).then(|| Self::new(call(), place))
    }

    pub(crate) fn controlled(self, control: Arc<ControlClient>) -> Self {
        Self { control: Some(control), ..self }
    }

    pub fn has_conversation(&self) -> bool {
        !self.place.conversation_id.is_empty()
    }

    pub fn specs(&self) -> Result<Vec<Value>> {
        match &self.control {
            Some(control) => control.specs(&[REMEMBER_TOOL, SEARCH_TOOL]),
            None => Ok(specs("memory")),
        }
    }

    pub fn handles(&self, name: &str) -> bool {
        matches!(name, REMEMBER_TOOL | SEARCH_TOOL)
    }

    pub fn describe(&self, name: &str, arguments: &Value) -> Result<(String, String)> {
        Ok(if name == REMEMBER_TOOL {
            (format!("记住：{}", prefix(&arguments.trimmed("text")?, 60)), "other".into())
        } else {
            (format!("查记忆「{}」", prefix(&arguments.text("query")?, 40)), "search".into())
        })
    }

    pub fn set_turn(&self, selection: Option<&Value>) {
        let mut turn = Object::new();
        if let Some(selection) = selection {
            for key in ["document_id", "job_id"] {
                if let Some(id) = selection[key].as_str().filter(|id| is_id(id)) {
                    turn.insert(key, id);
                }
            }
            if strict_int(&selection["page"]).is_some() {
                turn.insert("page", selection["page"].clone());
            }
        }
        *lock(&self.turn) = turn;
    }

    fn turn_text(&self, key: &str, fallback: &str) -> String {
        lock(&self.turn).get(key).and_then(Value::as_str).unwrap_or(fallback).to_owned()
    }

    fn book(&self) -> String {
        self.turn_text("document_id", &self.place.document_id)
    }

    fn page(&self) -> Option<Value> {
        lock(&self.turn).get("page").cloned()
    }

    fn enabled(&self) -> Result<bool> {
        let (status, _, body) = match (self.http)("GET", "/api/v1/ai/ask-settings", None, TIMEOUT) {
            Ok(reply) => reply,
            Err(error) if error.is_os() => return Ok(true),
            Err(error) => return Err(error),
        };
        Ok(!data(status, &body)?.is_ok_and(|data| data["memory_enabled"].as_bool() == Some(false)))
    }

    pub fn run(&self, name: &str, arguments: &Value) -> Result<ToolResult> {
        if let Some(control) = &self.control {
            return control.call(name, arguments, self.page().as_ref());
        }
        match name {
            _ if self.handles(name) && !self.enabled()? => Ok(disabled(if name == REMEMBER_TOOL { "记" } else { "查" })),
            REMEMBER_TOOL => self.remember(arguments),
            SEARCH_TOOL => self.search(arguments),
            _ => Ok(ToolResult::error(format!("没有工具 {name}"))),
        }
    }

    fn remember(&self, arguments: &Value) -> Result<ToolResult> {
        let refuse = |text: &str| Ok(ToolResult::error(text));
        let text = arguments.trimmed("text")?;
        if text.is_empty() {
            return refuse("text 不能是空的：写要记的那件事。");
        }
        if longer(&text, MAX_MEMORY_CHARS) {
            return refuse(&format!("一条最多 {MAX_MEMORY_CHARS} 字：拆成几件事分别记，或者写短一点。"));
        }
        let Some(scope @ ("user" | "book")) = arguments["scope"].as_str() else { return refuse("scope 只能是 user 或 book。") };
        let category = if py::truthy(&arguments["category"]) { arguments["category"].as_str().unwrap_or("") } else { "other" };
        if !CATEGORIES.iter().any(|(name, _)| *name == category) {
            let names = CATEGORIES.map(|(name, _)| name).join(", ");
            return refuse(&format!("category 只能是 {names} 之一。"));
        }
        let mut body: Object =
            [("scope", scope), ("category", category), ("text", &text), ("origin", "agent"), ("agent_id", "retainpdf")].into_iter().collect();
        if scope == "book" {
            let book = self.book();
            if book.is_empty() {
                return refuse("现在不知道是哪本书，记不了书层的记忆；关于用户的事用 scope=user。");
            }
            body.insert("document_id", book);
        }
        if self.has_conversation() {
            body.insert("source_conversation_id", &*self.place.conversation_id);
        }
        let job_id = self.turn_text("job_id", &self.place.job_id);
        if !job_id.is_empty() {
            body.insert("source_job_id", job_id);
        }
        if let Some(page) = self.page().filter(py::truthy) {
            body.insert("source_page", page);
        }
        let replaces = strip(arguments["replaces"].as_str().unwrap_or_default());
        if !replaces.is_empty() {
            if !is_id(replaces) {
                return refuse("replaces 要写旧记忆的编号（mem-…）。");
            }
            body.insert("replaces", replaces);
        }
        let (status, _, raw) = match (self.http)("POST", "/api/v1/ai/memories", Some(&body.into()), TIMEOUT) {
            Ok(reply) => reply,
            Err(error) if error.is_os() => return refuse(&format!("连不上 RetainPDF 后端，没记上：{error}")),
            Err(error) => return Err(error),
        };
        let data = match data(status, &raw)? {
            Err(problem) if problem.contains("ask_memory_disabled") => return Ok(disabled("记")),
            Err(problem) => return refuse(&format!("没记上：{problem}")),
            Ok(data) if data["memory"].as_object().is_none() => return refuse("没记上：后端回的不对"),
            Ok(data) => data,
        };
        let (memory, replaced, created) = (&data["memory"], &data["replaced"], py::truthy(&data["created"]));
        let note = if created { "记住了" } else { "已经记过一模一样的，没有重复记" };
        let old = if py::truthy(replaced) { format!("旧的 {} 已标为被替代。", py::str(replaced)) } else { String::new() };
        let summary = format!("已记住：{}", py::str(&memory["text"]));
        let mut result = ToolResult::ok(format!("{note}（{}）。{old}", py::str(&memory["memory_id"])), prefix(&summary, 200));
        let card = object! {
            "id" => memory["memory_id"].clone(), "scope" => memory["scope"].clone(), "text" => memory["text"].clone(),
            "category" => memory["category"].clone(), "document_id" => memory["document_id"].clone(), "created" => created,
            "replaced" => replaced.clone(),
        };
        result.meta.insert("memory", card);
        Ok(result)
    }

    fn search(&self, arguments: &Value) -> Result<ToolResult> {
        let query = arguments.trimmed("query")?;
        if query.is_empty() {
            return Ok(ToolResult::error("query 不能是空的。"));
        }
        let scope = if py::truthy(&arguments["scope"]) { arguments["scope"].as_str().unwrap_or("") } else { "all" };
        let layers: &[&str] = match scope {
            "all" => &["user", "book"],
            "user" => &["user"],
            "book" => &["book"],
            _ => return Ok(ToolResult::error("scope 只能是 user、book 或 all。")),
        };
        let limit = strict_int(&arguments["limit"]).filter(|limit| (1..=MAX_SEARCH_LIMIT).contains(limit)).unwrap_or(DEFAULT_SEARCH_LIMIT);
        let book = self.book();
        let (mut found, mut summaries) = (Vec::new(), Vec::new());
        for layer in layers {
            if *layer == "book" && scope == "all" && book.is_empty() {
                continue;
            }
            let mut params = vec![("q", query.clone()), ("scope", layer.to_string())];
            if *layer == "book" && !book.is_empty() {
                params.push(("document_id", book.clone()));
            }
            params.push(("limit", limit.to_string()));
            if scope == "all" && *layer == "user" {
                // 对话摘要不分层，跟着第一次查一起要
                params.push(("include_summaries", "true".into()));
            }
            let path = format!("/api/v1/ai/memories?{}", urlencode(&params));
            let (status, _, raw) = match (self.http)("GET", &path, None, TIMEOUT) {
                Ok(reply) => reply,
                Err(error) if error.is_os() => {
                    return Ok(ToolResult::error(format!("没查成：连不上 RetainPDF 后端：{error}")));
                }
                Err(error) => return Err(error),
            };
            let data = match data(status, &raw)? {
                Ok(data) => data,
                Err(problem) => return Ok(ToolResult::error(format!("没查成：{problem}"))),
            };
            let data = py::or_empty(&data);
            let objects = |key| -> Result<Vec<Value>> {
                Ok(data.children(key)?.iter().filter(|item| item.as_object().is_some()).cloned().collect())
            };
            found.extend(objects("memories")?);
            summaries.extend(objects("summaries")?);
        }
        if found.is_empty() && summaries.is_empty() {
            return Ok(ToolResult::ok(format!("记忆里没有找到「{query}」。"), "没找到"));
        }
        let shown = found.len().min(limit as usize);
        let mut lines = Vec::new();
        for memory in &found[..shown] {
            let layer = match (memory["scope"].as_str(), memory["document_id"].as_str()) {
                (Some("user"), _) => "关于用户",
                (_, Some(id)) if id == book => "这本书",
                _ => "别的书",
            };
            lines.push(format!("{}（{layer}）", memory_line(memory)?));
        }
        for hit in summaries.iter().take(MAX_SUMMARY_HITS) {
            lines.push(summary_line(hit)?);
        }
        let mut note = format!("找到 {shown} 条");
        if !summaries.is_empty() {
            note += &format!("、{} 份对话摘要", summaries.len().min(MAX_SUMMARY_HITS));
        }
        Ok(ToolResult::ok(lines.join("\n"), note))
    }

    /// 这个对话的上下文（记忆那段、最近几轮）；没有对话、取不到是 `None`。
    pub fn context(&self) -> Option<Value> {
        if !self.has_conversation() {
            return None;
        }
        let mut params = vec![("recent_turns", RECENT_TURNS.to_string())];
        if !self.place.document_id.is_empty() {
            params.push(("document_id", self.place.document_id.clone()));
        }
        let path = format!("/api/v1/ai/ask-conversations/{}/context?{}", self.place.conversation_id, urlencode(&params));
        let (status, _, raw) = (self.http)("GET", &path, None, CONTEXT_TIMEOUT).ok()?;
        data(status, &raw).ok()?.ok().filter(|data| data.as_object().is_some())
    }
}

/// 上下文里的最近几轮 → 会话历史，只有文字：副对话先接主对话的前文；摘要卡片当用户那边的一条；同一边连着的并成一条；
/// 开头是回答的去掉，各家都要求从用户开始。生效的压缩摘要放在最前面。
pub(crate) fn context_history(context: &Value) -> Result<Vec<Value>> {
    let mut turns: Vec<(&str, String)> = Vec::new();
    let parent = if context["parent"].as_object().is_some() { context["parent"].children("messages")? } else { Default::default() };
    for message in parent.iter().chain(context.children("messages")?.iter()).filter(|message| message.as_object().is_some()) {
        let mut text = message.trimmed("text")?;
        let role = if message["role"].as_str() == Some("assistant") { "assistant" } else { "user" };
        if message["role"].as_str() == Some("side_summary") {
            text = format!("（副对话的结论）{text}");
        } else if message["role"].as_str() == Some("user") && py::is_int(&message["page"]) {
            text = format!("（第 {} 页）{text}", py::str(&message["page"]));
        }
        match turns.last_mut() {
            _ if text.is_empty() => {}
            Some((last, all)) if *last == role => *all += &format!("\n\n{text}"),
            _ => turns.push((role, text)),
        }
    }
    if turns.first().is_some_and(|(role, _)| *role == "assistant") {
        turns.remove(0);
    }
    let summary = context.trimmed("summary")?;
    if !summary.is_empty() {
        let lead = format!("【之前对话的摘要】\n{summary}");
        match turns.first_mut() {
            Some((_, first)) => *first = format!("{lead}\n\n{first}"),
            None => turns.push(("user", lead)),
        }
    }
    Ok(turns.into_iter().map(|(role, text)| object! { "role" => role, "content" => text }).collect())
}
