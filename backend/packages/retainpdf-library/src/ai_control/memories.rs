//! 记忆（AI 控制树的 `/memories` 那几个节点，2026-11-29）：照搬自带 agent 的 `backend/ask-agent/retainpdf_ask_agent/memory.py`
//! （pi 的 `backend/pi-agent/extension/memory.ts` 是它的拷贝）——参数检查、给模型的字都一样，只是不经 HTTP，直接调记忆的服务。
//!
//! 和 Python 那份的两处不同：书层记在**这次会话绑定的书**（桥握手时定的，模型改不了），不按这一问的出处换书；
//! `agent_id` 写这次会话的 agent（`claude-code`、`retainpdf`……），不是一律 `retainpdf`。

use serde_json::{json, Value};

use super::book::{char_len, take_chars, BookText};
use super::ControlCaller;
use crate::ask_memories::{create_ask_memory_view, list_ask_memories_view};
use crate::ask_views::{CreateAskMemoryInput, ListAskMemoriesQuery};
use crate::LibraryDeps;

const DISABLED_NOTE: &str = "用户在设置里关掉了「让 AI 使用记忆」，这次没有{}。照常回答，不用再调记忆的工具；用户要你记的话，告诉他先在设置里打开。";
pub const MAX_MEMORY_CHARS: usize = 500;
pub const DEFAULT_SEARCH_LIMIT: i64 = 8;
pub const MAX_SEARCH_LIMIT: i64 = 20;
const MAX_SUMMARY_HITS: usize = 3;
const SUMMARY_HIT_CHARS: usize = 400;
pub const CATEGORIES: [&str; 7] = ["preference", "background", "style", "progress", "term", "conclusion", "other"];

/// 记一条的结果多带一份 `meta`（`{"memory": {...}}`），前端画成「已记住：……（撤销）」。
pub struct MemoryText {
    pub text: BookText,
    pub meta: Option<Value>,
}

impl From<BookText> for MemoryText {
    fn from(text: BookText) -> Self {
        Self { text, meta: None }
    }
}

fn disabled(what: &str) -> MemoryText {
    BookText { text: DISABLED_NOTE.replace("{}", what), summary: "用户关掉了记忆".into(), is_error: true }.into()
}

fn category_label(category: &str) -> &'static str {
    match category {
        "preference" => "偏好",
        "background" => "背景",
        "style" => "回答风格",
        "progress" => "进度",
        "term" => "术语",
        "conclusion" => "结论",
        _ => "其他",
    }
}

fn is_id(value: &str) -> bool {
    (1..=200).contains(&value.len()) && value.chars().all(|ch| ch.is_ascii_alphanumeric() || matches!(ch, '_' | '.' | ':' | '-'))
}

/// 和后端给模型看的写法一样：`- [编号] 日期 类别：内容`。
fn memory_line(memory: &Value) -> String {
    let date = take_chars(memory.get("updated_at").and_then(Value::as_str).unwrap_or(""), 10);
    let label = category_label(memory.get("category").and_then(Value::as_str).unwrap_or(""));
    let id = match memory.get("memory_id") {
        Some(Value::String(id)) => id.clone(),
        _ => "None".into(),
    };
    format!("- [{id}] {date} {label}：{}", memory.get("text").and_then(Value::as_str).unwrap_or("").trim())
}

fn summary_line(hit: &Value) -> String {
    let date = take_chars(hit.get("created_at").and_then(Value::as_str).unwrap_or(""), 10);
    let label = match hit.get("kind").and_then(Value::as_str) {
        Some("side") => "副对话的结论",
        _ => "以前对话的摘要",
    };
    let mut text = hit.get("summary").and_then(Value::as_str).unwrap_or("").split_whitespace().collect::<Vec<_>>().join(" ");
    if char_len(&text) > SUMMARY_HIT_CHARS {
        text = format!("{}……", take_chars(&text, SUMMARY_HIT_CHARS));
    }
    format!("- [{label}] {date}：{text}")
}

fn enabled(deps: &LibraryDeps<'_>) -> bool {
    // 看不了当开着（请求自己会报错），和 Python 那份一样
    deps.db.ask_settings().map(|settings| settings.memory_enabled).unwrap_or(true)
}

/// `remember(text, scope, category?, replaces?)`。`page` 是这一问的出处页（调用方从 `_meta.retainpdf.selection` 取的，不是模型给的）。
pub fn remember(deps: &LibraryDeps<'_>, caller: &ControlCaller, args: &Value, page: Option<u32>) -> MemoryText {
    if !enabled(deps) {
        return disabled("记");
    }
    let text = args.get("text").and_then(Value::as_str).unwrap_or("").trim().to_string();
    if text.is_empty() {
        return BookText::error("text 不能是空的：写要记的那件事。").into();
    }
    if char_len(&text) > MAX_MEMORY_CHARS {
        return BookText::error(format!("一条最多 {MAX_MEMORY_CHARS} 字：拆成几件事分别记，或者写短一点。")).into();
    }
    let scope = args.get("scope").and_then(Value::as_str).unwrap_or("");
    if !matches!(scope, "user" | "book") {
        return BookText::error("scope 只能是 user 或 book。").into();
    }
    let category = args.get("category").and_then(Value::as_str).filter(|category| !category.is_empty()).unwrap_or("other");
    if !CATEGORIES.contains(&category) {
        return BookText::error(format!("category 只能是 {} 之一。", CATEGORIES.join(", "))).into();
    }
    let mut input = CreateAskMemoryInput {
        scope: scope.to_string(),
        document_id: None,
        category: Some(category.to_string()),
        text,
        origin: Some("agent".into()),
        agent_id: Some(caller.agent_id.clone()),
        source_conversation_id: caller.conversation_id.clone(),
        source_message_id: None,
        source_job_id: caller.job_id.clone(),
        source_page: page,
        replaces: None,
    };
    if scope == "book" {
        let Some(document_id) = caller.document_id.clone() else {
            return BookText::error("现在不知道是哪本书，记不了书层的记忆；关于用户的事用 scope=user。").into();
        };
        input.document_id = Some(document_id);
    }
    if let Some(replaces) = args.get("replaces").and_then(Value::as_str).map(str::trim).filter(|value| !value.is_empty()) {
        if !is_id(replaces) {
            return BookText::error("replaces 要写旧记忆的编号（mem-…）。").into();
        }
        input.replaces = Some(replaces.to_string());
    }
    let created = match create_ask_memory_view(deps, &input) {
        Ok(created) => created,
        Err(error) => {
            if super::error_reason(&error) == Some("ask_memory_disabled") {
                return disabled("记");
            }
            return BookText::error(format!("没记上：{error}")).into();
        }
    };
    let memory = serde_json::to_value(&created.memory).unwrap_or(Value::Null);
    let note = if created.created { "记住了" } else { "已经记过一模一样的，没有重复记" };
    let replaced = created.replaced.clone();
    let id = memory.get("memory_id").and_then(Value::as_str).unwrap_or("").to_string();
    let model_text = format!("{note}（{id}）。{}", replaced.as_ref().map(|old| format!("旧的 {old} 已标为被替代。")).unwrap_or_default());
    let summary = take_chars(&format!("已记住：{}", memory.get("text").and_then(Value::as_str).unwrap_or("")), 200);
    let meta = json!({"memory": {
        "id": memory.get("memory_id"),
        "scope": memory.get("scope"),
        "text": memory.get("text"),
        "category": memory.get("category"),
        "document_id": memory.get("document_id"),
        "created": created.created,
        "replaced": replaced,
    }});
    MemoryText { text: BookText { text: model_text, summary, is_error: false }, meta: Some(meta) }
}

/// `search_memories(query, scope?, limit?)`。
pub fn search(deps: &LibraryDeps<'_>, caller: &ControlCaller, args: &Value) -> MemoryText {
    if !enabled(deps) {
        return disabled("查");
    }
    let query = args.get("query").and_then(Value::as_str).unwrap_or("").trim().to_string();
    if query.is_empty() {
        return BookText::error("query 不能是空的。").into();
    }
    let scope = args.get("scope").and_then(Value::as_str).filter(|scope| !scope.is_empty()).unwrap_or("all");
    if !matches!(scope, "user" | "book" | "all") {
        return BookText::error("scope 只能是 user、book 或 all。").into();
    }
    let limit = args.get("limit").and_then(Value::as_i64).filter(|limit| (1..=MAX_SEARCH_LIMIT).contains(limit)).unwrap_or(DEFAULT_SEARCH_LIMIT);
    let book = caller.document_id.clone();
    let layers: &[&str] = if scope == "all" { &["user", "book"] } else { std::slice::from_ref(&scope) };
    let mut found: Vec<Value> = Vec::new();
    let mut summaries: Vec<Value> = Vec::new();
    for layer in layers {
        let document_id = if *layer == "book" { book.clone() } else { None };
        if *layer == "book" && scope == "all" && document_id.is_none() {
            continue;
        }
        let query = ListAskMemoriesQuery {
            scope: Some(layer.to_string()),
            document_id,
            q: Some(query.clone()),
            status: None,
            source_conversation_id: None,
            created_after: None,
            limit: Some(limit as u32),
            include_summaries: (scope == "all" && *layer == "user").then_some(true),
        };
        let view = match list_ask_memories_view(deps, &query) {
            Ok(view) => view,
            Err(error) => return BookText::error(format!("没查成：{error}")).into(),
        };
        let view = serde_json::to_value(&view).unwrap_or(Value::Null);
        found.extend(view.get("memories").and_then(Value::as_array).into_iter().flatten().filter(|item| item.is_object()).cloned());
        summaries.extend(view.get("summaries").and_then(Value::as_array).into_iter().flatten().filter(|item| item.is_object()).cloned());
    }
    if found.is_empty() && summaries.is_empty() {
        return BookText { text: format!("记忆里没有找到「{query}」。"), summary: "没找到".into(), is_error: false }.into();
    }
    let mut lines = Vec::new();
    for memory in found.iter().take(limit as usize) {
        let layer = if memory.get("scope").and_then(Value::as_str) == Some("user") {
            "关于用户"
        } else if memory.get("document_id").and_then(Value::as_str) == book.as_deref() && book.is_some() {
            "这本书"
        } else {
            "别的书"
        };
        lines.push(format!("{}（{layer}）", memory_line(memory)));
    }
    lines.extend(summaries.iter().take(MAX_SUMMARY_HITS).map(summary_line));
    let shown = found.len().min(limit as usize);
    let note = format!(
        "找到 {shown} 条{}",
        if summaries.is_empty() { String::new() } else { format!("、{} 份对话摘要", summaries.len().min(MAX_SUMMARY_HITS)) }
    );
    BookText { text: lines.join("\n"), summary: note, is_error: false }.into()
}
