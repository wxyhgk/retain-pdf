//! `retainpdf mcp`：给 AI agent 用的 MCP 服务（stdio，每行一条 JSON-RPC 2.0 消息），由 agent 当子进程起，不开端口。
//!
//! 工具都是后端 AI 控制树的（`/ai/control/*`）：四个控制工具（list / read / invoke / write）加快捷方式，照 `GET /ai/control/tools` 列，
//! 调用全转给后端，页图按结果里的地址取来一起给。
//!
//! 用户自己在终端里配的（没有控制会话，2026-12-03 起；以前只有 `revise_translation`、`view_page` 两个工具）：列
//! `?session=none` 那套——书库（`list_books` 找书）、读书的快捷方式带 `document_id`；要确认的动作直接做，靠 agent
//! 自己调工具前问用户。后端没开时只列四个控制工具（[`fallback_tool_definitions`]），调的时候再找后端。
//!
//! 阅读页提问时（2026-11-26，`mcp_openui.rs`）：桥在 `env` 里给了互动块的说明文件和检查器，就在 `instructions` 后面接上 L0，
//! 多 `openui_spec`、`openui_check` 两个工具（不调后端）。
//!
//! 阅读页提问时（2026-11-29，AI 控制树第二期）：桥在 `env` 里给了控制会话令牌（`RETAINPDF_CONTROL_SESSION`），工具就照后端的
//! `GET /ai/control/tools` 列（四个控制工具 + 快捷方式 read_pages、search_book、view_page、remember、search_memories），调用全转给
//! `/ai/control/*`（带令牌，书由桥定）。
//!
//! 密钥：AI 专用密钥——环境变量 `RETAINPDF_AGENT_KEY`（桥传的）优先，没有就读数据目录的 `auth/agent-key`（后端自己发的，2026-12-01）；
//! 都没有（后端还没升级）才用 `backend.json` 里的主密钥。
//! 后端没开时照样启动、照样列出工具，调工具时再找后端（用户中途打开 RetainPDF 也能用上）。
//! stdout 只写协议消息；出错说明写进工具结果，日志写 stderr。

use std::io::{BufRead, Write};
use std::path::PathBuf;
use std::process::ExitCode;

use anyhow::Result;
use base64::Engine;
use serde_json::{json, Value};

use crate::context::{BackendState, Ctx};

#[path = "mcp_openui.rs"]
pub mod openui;
use openui::OpenUi;

/// 这一版按 2025-06-18 写；客户端要的是下面认识的旧版本就回它要的。
const PROTOCOL_VERSION: &str = "2025-06-18";
const KNOWN_PROTOCOL_VERSIONS: [&str; 3] = ["2025-06-18", "2025-03-26", "2024-11-05"];
/// 桥给的控制会话令牌（和 retainpdf-providers 的 `CONTROL_SESSION_ENV` 一样）。
pub const CONTROL_SESSION_ENV: &str = "RETAINPDF_CONTROL_SESSION";
/// 调控制树时放令牌的请求头（和 retainpdf-providers 的 `CONTROL_SESSION_HEADER` 一样）。
const CONTROL_SESSION_HEADER: &str = "X-RetainPDF-Control-Session";
/// 有控制会话时说明最前面加的一段（2026-11-29 用户定：书文件夹那句先留着）。
const CONTROL_INSTRUCTIONS: &str = "这次会话正在读的书由 RetainPDF 定好了，书的内容只用 RetainPDF 的读书工具读，不要去翻本机的文件和目录\
（工作目录里没有这本书）：读页用 read_pages、搜书用 search_book（页码是原文 PDF 的页码），公式、图表看不清用 view_page；\
整本书的问题（评价、总结、讲讲这篇）先用 control_read 读 /book/overview（页数和目录），再照目录用 read_pages 读要用的那几页。\
记忆用 remember、search_memories。改译文用 control_invoke 调 book.revise_translation（会先问用户，\
用户同意了才改）。别的能做什么用 control_list 看。\
回答里用到书的内容时，在那句话后面写出处 [[段号#句号]]（段号是读书结果里方括号中的块编号，句号是原文里 ⟨n⟩ 的 n；连着几句写 #2-4，\
整段写 [[段号]]），不要只写页码：阅读页会把出处画成能点开的角标。";
/// 没有控制会话（用户自己在终端里配的，2026-12-03）：书库和读书都走控制树，书由 `document_id` 定。
const TERMINAL_INSTRUCTIONS: &str = "RetainPDF 书库（本机翻译、阅读的 PDF）。先用 list_books 找书，拿到 document_id；\
读一本书用 read_pages（几页的原文和译文）、search_book（书里找字）、view_page（页面图，公式、图表看不清时用），都带 document_id；\
整本书的问题（评价、总结、讲讲这篇）先用 control_read 读 /book/overview（带 document_id，页数和目录），再照目录读要用的那几页。\
所有书的正文里找字用 control_invoke 调 library.search。别的能做什么（书的详情、标签、笔记、改书名、改译文……）先 control_list / 看。\
改东西之前先跟用户说清楚改什么、为什么。";
/// 终端里、书文件夹也导出过时加的一句。
const TERMINAL_FOLDER_NOTE: &str = "用户导出过的书也在书文件夹（<数据目录>/books/，每本书一个文件夹：library.md 是总目录，\
text/ 下按章拆的 Markdown，原文和译文并排）里，要跨几本书 grep 时可以去那里读；块前面锚点 <!-- p012-b0003 job=… page=… --> 里的 p012-b0003 就是 item_id。";
/// 书文件夹那一段（有控制会话、书文件夹也真的有时才带；后面讲 revise_translation 的那段不适用）。
const FOLDER_NOTE: &str = "用户导出过的书也在书文件夹（<数据目录>/books/，每本书一个文件夹：library.md 是总目录，\
text/ 下按章拆的 Markdown，原文和译文并排）。读这本书照样先用上面的读书工具；要跨几本书 grep 时再去那里读。";

/// 发给后端的请求。正式运行是 HTTP（`context::Backend`），测试里换成假的。
pub trait Transport {
    fn json(&self, method: &str, path: &str, body: Option<&Value>) -> Result<(u16, Value)>;
    fn bytes(&self, path: &str) -> Result<(u16, Vec<u8>)>;
    /// 调 AI 控制树（有控制会话时带令牌）。测试里的假的可以不管令牌。
    fn control(&self, method: &str, path: &str, body: Option<&Value>, _token: Option<&str>) -> Result<(u16, Value)> {
        self.json(method, path, body)
    }
}

impl Transport for crate::context::Backend {
    fn json(&self, method: &str, path: &str, body: Option<&Value>) -> Result<(u16, Value)> {
        let method = reqwest::Method::from_bytes(method.as_bytes())?;
        self.call_raw(method, path, body)
    }

    fn control(&self, method: &str, path: &str, body: Option<&Value>, token: Option<&str>) -> Result<(u16, Value)> {
        let method = reqwest::Method::from_bytes(method.as_bytes())?;
        match token {
            Some(token) => self.call_raw_with_header(method, path, body, (CONTROL_SESSION_HEADER, token)),
            None => self.call_raw(method, path, body),
        }
    }

    fn bytes(&self, path: &str) -> Result<(u16, Vec<u8>)> {
        self.get_bytes(path)
    }
}

/// 找后端：每次调工具时找一次（后端可能中途才开），找不到给一句能照做的说明。
fn connect(json: bool, data: Option<PathBuf>) -> std::result::Result<Box<dyn Transport>, String> {
    let ctx = Ctx::load(json, data).map_err(|error| format!("读不了 RetainPDF 的配置：{error:#}"))?;
    match ctx.backend {
        BackendState::Running(backend) => {
            let key = crate::context::agent_key(&ctx.data_dir).map_err(|error| format!("{error:#}"))?;
            let backend = match key {
                Some(key) => backend.with_api_key(key).map_err(|error| format!("{error:#}"))?,
                None => backend,
            };
            Ok(Box::new(backend))
        }
        BackendState::Stopped => Err("RetainPDF 没开（后端没在运行）：先打开 RetainPDF 再用这个工具。".into()),
        BackendState::Unreachable(runtime) => {
            Err(format!("RetainPDF 在运行但连不上 {}：等它启动完成再试。", runtime.api_base))
        }
    }
}

pub fn run(ctx: &Ctx, data: Option<PathBuf>) -> Result<ExitCode> {
    let json = ctx.json;
    let control = std::env::var(CONTROL_SESSION_ENV).ok().map(|token| token.trim().to_string()).filter(|token| !token.is_empty());
    let books_folder = ctx.data_dir.join("books").is_dir();
    let server = Server::new(move || connect(json, data.clone()))
        .with_openui(OpenUi::from_env())
        .with_control(control)
        .with_books_folder(books_folder);
    let stdin = std::io::stdin();
    let mut stdout = std::io::stdout().lock();
    for line in stdin.lock().lines() {
        let line = line?;
        if line.trim().is_empty() {
            continue;
        }
        if let Some(reply) = server.handle_line(&line) {
            serde_json::to_writer(&mut stdout, &reply)?;
            stdout.write_all(b"\n")?;
            stdout.flush()?;
        }
    }
    Ok(ExitCode::SUCCESS)
}

pub struct Server<F> {
    connect: F,
    /// 互动块（桥给了说明文件才有）。
    openui: Option<OpenUi>,
    /// 控制会话令牌（桥给了才有）：有就是阅读页提问那套（书由桥定），没有是终端那套。
    control: Option<String>,
    /// 后端报的控制树工具（第一次列工具时取；取不到是 None，下次再取）。
    control_tools: std::cell::RefCell<Option<Vec<Value>>>,
    /// 书文件夹（`<数据目录>/books/`）有没有：没有就不叫 agent 去那里读（2026-12-02）。
    books_folder: bool,
}

impl<F> Server<F>
where
    F: Fn() -> std::result::Result<Box<dyn Transport>, String>,
{
    pub fn new(connect: F) -> Self {
        Self { connect, openui: None, control: None, control_tools: std::cell::RefCell::new(None), books_folder: true }
    }

    pub fn with_openui(mut self, openui: Option<OpenUi>) -> Self {
        self.openui = openui;
        self
    }

    pub fn with_books_folder(mut self, exists: bool) -> Self {
        self.books_folder = exists;
        self
    }

    pub fn with_control(mut self, token: Option<String>) -> Self {
        self.control = token;
        self
    }

    /// 后端控制树的工具（`GET /ai/control/tools` 的 `tools`，没有令牌要终端那套）；取不到是 None（只列四个控制工具）。
    fn control_tools(&self) -> Option<Vec<Value>> {
        if let Some(tools) = self.control_tools.borrow().as_ref() {
            return Some(tools.clone());
        }
        let transport = (self.connect)().ok()?;
        let token = self.control.as_deref();
        let path = if token.is_some() { "/api/v1/ai/control/tools" } else { "/api/v1/ai/control/tools?session=none" };
        let (status, envelope) = transport.control("GET", path, None, token).ok()?;
        let tools = envelope["data"]["tools"].as_array().filter(|_| status == 200)?.clone();
        *self.control_tools.borrow_mut() = Some(tools.clone());
        Some(tools)
    }

    /// 一行消息进来，要回就回一条（通知不回）。
    pub fn handle_line(&self, line: &str) -> Option<Value> {
        let message: Value = match serde_json::from_str(line) {
            Ok(message) => message,
            Err(_) => return Some(error_reply(Value::Null, -32700, "parse error")),
        };
        let id = message.get("id").cloned();
        let method = message.get("method").and_then(Value::as_str);
        let (Some(id), Some(method)) = (id, method) else {
            // 通知（没有 id）、客户端回给我们的响应（没有 method）：都不用回。
            return None;
        };
        let params = message.get("params").cloned().unwrap_or(Value::Null);
        Some(match method {
            "initialize" => result_reply(id, initialize(&params, self.openui.as_ref(), self.control.is_some(), self.books_folder)),
            "ping" => result_reply(id, json!({})),
            "tools/list" => result_reply(id, json!({ "tools": self.tool_definitions() })),
            "tools/call" => match self.call_tool(&params) {
                Ok(result) => result_reply(id, result),
                Err((code, message)) => error_reply(id, code, &message),
            },
            _ => error_reply(id, -32601, &format!("method not found: {method}")),
        })
    }

    fn tool_definitions(&self) -> Value {
        let mut tools = match self.control_tools() {
            Some(control) => Value::Array(control.iter().map(control_tool_definition).collect()),
            None => fallback_tool_definitions(),
        };
        if self.openui.is_some() {
            if let Some(list) = tools.as_array_mut() {
                list.extend(OpenUi::tool_definitions());
            }
        }
        tools
    }

    fn call_tool(&self, params: &Value) -> std::result::Result<Value, (i64, String)> {
        let name = params.get("name").and_then(Value::as_str).unwrap_or_default();
        let arguments = params.get("arguments").cloned().unwrap_or_else(|| json!({}));
        if let Some(openui) = self.openui.as_ref().filter(|_| OpenUi::handles(name)) {
            // 互动块的两个工具不调后端
            return Ok(openui.call(name, &arguments));
        }
        let run = |work: &dyn Fn(&dyn Transport) -> Value| -> Value {
            match (self.connect)() {
                Ok(transport) => work(transport.as_ref()),
                Err(message) => tool_error(&message),
            }
        };
        let token = self.control.as_deref();
        let tool = match self.control_tools() {
            Some(tools) => tools.into_iter().find(|tool| tool["name"].as_str() == Some(name)),
            // 后端没开（列的是四个控制工具）：这四个照样转，调的时候再找后端
            None => ["control_list", "control_read", "control_invoke", "control_write"].contains(&name).then(|| json!({ "name": name })),
        };
        let Some(tool) = tool else {
            return Err((-32602, format!("unknown tool: {name}")));
        };
        Ok(run(&|transport| call_control(transport, token, &tool, &arguments)))
    }
}

fn initialize(params: &Value, openui: Option<&OpenUi>, control: bool, books_folder: bool) -> Value {
    let requested = params.get("protocolVersion").and_then(Value::as_str).unwrap_or(PROTOCOL_VERSION);
    let version = if KNOWN_PROTOCOL_VERSIONS.contains(&requested) { requested } else { PROTOCOL_VERSION };
    let base = match (control, books_folder) {
        (true, true) => format!("{CONTROL_INSTRUCTIONS}\n\n{FOLDER_NOTE}"),
        (true, false) => CONTROL_INSTRUCTIONS.to_string(),
        (false, true) => format!("{TERMINAL_INSTRUCTIONS}\n\n{TERMINAL_FOLDER_NOTE}"),
        (false, false) => TERMINAL_INSTRUCTIONS.to_string(),
    };
    let instructions = match openui {
        Some(openui) => format!("{base}\n\n{}", openui.intro()),
        None => base,
    };
    json!({
        "protocolVersion": version,
        "capabilities": { "tools": { "listChanged": false } },
        "serverInfo": { "name": "retainpdf", "title": "RetainPDF", "version": env!("CARGO_PKG_VERSION") },
        "instructions": instructions,
    })
}

/// 控制树的一个工具 → MCP 的工具定义。
fn control_tool_definition(tool: &Value) -> Value {
    let read_only = tool["read_only"].as_bool().unwrap_or(false);
    json!({
        "name": tool["name"],
        "description": tool["description"],
        "inputSchema": tool["input_schema"],
        "annotations": { "readOnlyHint": read_only, "openWorldHint": false },
    })
}

/// 转给控制树：四个控制工具各对一个接口，快捷方式是 `invoke` 它对的那个操作。结果的 `text` 原样给模型，有页图就取来一起给。
fn call_control(transport: &dyn Transport, token: Option<&str>, tool: &Value, arguments: &Value) -> Value {
    let name = tool["name"].as_str().unwrap_or_default();
    let (path, body) = match (name, tool["invokes"].as_str()) {
        (_, Some(op)) => ("/api/v1/ai/control/invoke", json!({ "id": op, "args": arguments })),
        ("control_list", _) => ("/api/v1/ai/control/list", json!({ "path": arguments.get("path") })),
        ("control_read", _) => {
            let mut body = json!({ "path": arguments.get("path") });
            if let Some(document_id) = arguments.get("document_id").filter(|_| token.is_none()) {
                body["document_id"] = document_id.clone();
            }
            ("/api/v1/ai/control/read", body)
        }
        ("control_write", _) => {
            ("/api/v1/ai/control/write", json!({ "path": arguments.get("path"), "value": arguments.get("value").cloned().unwrap_or(Value::Null) }))
        }
        ("control_invoke", _) => (
            "/api/v1/ai/control/invoke",
            json!({ "id": arguments.get("id"), "args": arguments.get("args").cloned().unwrap_or_else(|| json!({})) }),
        ),
        _ => return tool_error(&format!("没有工具 {name}")),
    };
    let (status, envelope) = match transport.control("POST", path, Some(&body), token) {
        Ok(reply) => reply,
        Err(error) => return tool_error(&format!("{error:#}")),
    };
    if status != 200 {
        let message = envelope["message"].as_str().unwrap_or("后端拒绝了这次调用");
        let hint = if status == 401 && token.is_some() { "（这次会话的令牌作废了：连接断过，重开提问窗）" } else { "" };
        return tool_error(&format!("{message}（HTTP {status}）{hint}"));
    }
    let data = &envelope["data"];
    let mut content = vec![json!({ "type": "text", "text": data["text"].as_str().unwrap_or("") })];
    let mut is_error = data["is_error"].as_bool().unwrap_or(false);
    if let Some(image) = data["image"]["path"].as_str() {
        match transport.bytes(image) {
            Ok((200, bytes)) => content.insert(0, json!({
                "type": "image",
                "data": base64::engine::general_purpose::STANDARD.encode(&bytes),
                "mimeType": data["image"]["mime"].as_str().unwrap_or("image/jpeg"),
            })),
            Ok((status, bytes)) => {
                let envelope: Value = serde_json::from_slice(&bytes).unwrap_or(Value::Null);
                let hint = if envelope["error"]["details"]["reason"] == "not_ready" { "（这一页还没排好，或这个任务没有译文 PDF）" } else { "" };
                content = vec![json!({ "type": "text", "text": format!("取不到这一页的图（HTTP {status}）{hint}") })];
                is_error = true;
            }
            Err(error) => {
                content = vec![json!({ "type": "text", "text": format!("取不到这一页的图：{error:#}") })];
                is_error = true;
            }
        }
    }
    json!({ "content": content, "isError": is_error })
}

fn result_reply(id: Value, result: Value) -> Value {
    json!({ "jsonrpc": "2.0", "id": id, "result": result })
}

fn error_reply(id: Value, code: i64, message: &str) -> Value {
    json!({ "jsonrpc": "2.0", "id": id, "error": { "code": code, "message": message } })
}

fn tool_error(text: &str) -> Value {
    json!({ "content": [{ "type": "text", "text": text }], "isError": true })
}

/// 后端没开、取不到控制树的工具时列的：四个控制工具（定义和后端终端那套的一样，少了快捷方式）。用它们照样什么都能做，
/// 调的时候后端还没开就回一句先打开 RetainPDF。
fn fallback_tool_definitions() -> Value {
    let path = json!({ "type": "string", "description": "控制树里的绝对路径，从 / 开始（例如 /library/books、/book/overview）" });
    json!([
        {
            "name": "control_list",
            "description": "看 RetainPDF 能做什么：列控制树里一个目录下的节点（不给 path 就是根 /）。每个节点写着是状态（用 control_read 读）\
还是动作（用 control_invoke 按操作 ID 调，带参数说明）。",
            "inputSchema": { "type": "object", "properties": { "path": path }, "additionalProperties": false },
            "annotations": { "readOnlyHint": true, "openWorldHint": false }
        },
        {
            "name": "control_read",
            "description": "读控制树里一个状态节点的当前值（路径从 control_list 来，例如 /book/overview）。",
            "inputSchema": { "type": "object", "properties": {
                "path": path,
                "document_id": { "type": "string", "description": "读 /book/... 时给：哪本书（list_books 给的 document_id）" }
            }, "required": ["path"], "additionalProperties": false },
            "annotations": { "readOnlyHint": true, "openWorldHint": false }
        },
        {
            "name": "control_invoke",
            "description": "调控制树里的一个动作：id 是 control_list 给的操作 ID（例如 library.list_books），args 照它的参数说明给；\
/book 下的动作在 args 里带 document_id。改东西的动作做之前先跟用户说清楚。",
            "inputSchema": { "type": "object", "properties": {
                "id": { "type": "string", "description": "操作 ID" },
                "args": { "type": "object", "description": "参数" }
            }, "required": ["id"], "additionalProperties": false },
            "annotations": { "readOnlyHint": false, "openWorldHint": false }
        },
        {
            "name": "control_write",
            "description": "改控制树里一个状态节点的值。现在没有 AI 能改的状态节点（设置由用户在 RetainPDF 里改），会回 not_writable。",
            "inputSchema": { "type": "object", "properties": { "path": path, "value": {} }, "required": ["path", "value"], "additionalProperties": false },
            "annotations": { "readOnlyHint": false, "openWorldHint": false }
        }
    ])
}

#[cfg(test)]
#[path = "mcp_tests.rs"]
mod tests;
