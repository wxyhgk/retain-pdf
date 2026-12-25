//! ACP 桥：一个 WebSocket 连接对一个 agent 子进程（stdio，每行一条 JSON-RPC 2.0）。
//!
//! 两头原样转，只改一处：客户端发的 `session/new`、`session/load`，`cwd` 空着就填默认的（书文件夹），
//! `mcpServers` 里没有 `retainpdf` 就补上（`retainpdf mcp`，带 AI 专用密钥）。
//! `retainpdf-pi` 另有一处（[`ConfigFilter`]）：pi-acp 报的会话设置（ACP session config options）去掉选模型那一项。
//! 连接断了结束 agent；agent 退出了关连接（1011，原因写退出码和 stderr 最后一行，密钥遮掉）。
//!
//! 和 WebSocket 之间用两个通道：`incoming` 是客户端发来的文字消息，`outgoing` 是要发给客户端的（测试里直接接通道）。
use std::collections::{HashMap, VecDeque};
use std::path::{Path, PathBuf};
use std::process::Stdio;
use std::sync::{Arc, Mutex};

use retainpdf_core::models::{redact_key_patterns, redact_text};
use serde_json::{json, Value};
use tokio::io::{AsyncBufReadExt, AsyncWriteExt, BufReader};
use tokio::process::Command;
use tokio::sync::mpsc;

use super::control::{EditOutcome, PendingEdits, PermissionAnswer, PermissionAsk};
use super::tool_titles::ToolTitles;

pub const MCP_SERVER_NAME: &str = "retainpdf";
const AGENT_KEY_ENV: &str = "RETAINPDF_AGENT_KEY";
/// WebSocket 关闭原因最多 123 字节。
const MAX_CLOSE_REASON_BYTES: usize = 123;
const STDERR_TAIL_LINES: usize = 20;
/// 关闭码：agent 退出、起不来。
pub const CLOSE_AGENT_ENDED: u16 = 1011;

#[derive(Clone, Debug, PartialEq, Eq)]
pub enum BridgeOut {
    Text(String),
    Close { code: u16, reason: String },
}

#[derive(Clone, Debug)]
pub struct AgentProcess {
    pub program: PathBuf,
    pub args: Vec<String>,
    /// 加在继承来的环境变量上（本机 agent 要 PATH、HOME 和它自己的登录状态）。
    pub env: Vec<(String, String)>,
    /// 不让它继承的环境变量（先去掉再加 `env`）。OpenCode 去掉 `CLOUDFLARE_*`，见 [`super::hidden_env_for`]。
    pub env_remove: Vec<String>,
    pub cwd: Option<PathBuf>,
    /// 这次连接专用的临时目录（`retainpdf-pi` 的私有 pi 配置目录）：连接结束时删掉。
    pub scratch_dir: Option<PathBuf>,
}

/// 连接结束（不管怎么结束的）时删掉这次连接的临时目录。
struct ScratchDir(Option<PathBuf>);

impl Drop for ScratchDir {
    fn drop(&mut self) {
        if let Some(dir) = self.0.take() {
            let _ = std::fs::remove_dir_all(dir);
        }
    }
}

#[derive(Clone, Debug, Default)]
pub struct SessionDefaults {
    /// `session/new`、`session/load` 的 `cwd` 空着时填它（绝对路径）。
    pub cwd: Option<PathBuf>,
    /// 补进 `mcpServers` 的那一项（[`retainpdf_mcp_server`]）；None 就不补。
    pub mcp_server: Option<Value>,
    /// `retainpdf-pi`：去掉 pi-acp 报的选模型那一项，查思考档位（[`ConfigFilter`]）。
    pub hide_model_option: bool,
}

/// ACP session config option 里思考强度、模型那两项的 id（pi-acp 0.0.35 就用这两个，category 同名）。
const THOUGHT_LEVEL: &str = "thought_level";
const MODEL_OPTION: &str = "model";
/// JSON-RPC：参数不对。
const INVALID_PARAMS: i64 = -32602;

/// `retainpdf-pi` 的会话设置过滤（2026-11-26）。pi-acp 0.0.35 在 `session/new`、`session/load`、`session/set_config_option` 的结果和
/// `config_option_update` 通知里报两项：`category = "model"`（pi 看得到的模型）和 `category = "thought_level"`（pi 的思考档位）。
/// 自带 agent 的模型是用户在设置里存的连接，换模型是前端带新的握手参数重开会话；这里报了模型，前端就会改用这份，所以：
///
/// - 去掉 `category`（或 `id`）是 `model` 的那一项，以及结果里 ACP 的旧写法 `models`（unstable 的选模型）；
/// - 思考档位的显示名去掉 pi-acp 加的 `Thinking: ` 前缀，只留档位名（和 `retainpdf` 一样用原名）；
/// - 记下每个会话报过的思考档位：客户端改成不在里面的值、改模型（`session/set_config_option` 的 `model`、`session/set_model`），
///   桥直接回 -32602，不转给 pi-acp（pi 会把不认识的档位悄悄夹到最近的一档，改模型能换到 pi 别处登记的模型）。
#[derive(Debug, Default)]
pub struct ConfigFilter {
    /// 会话 → 报过的思考档位。
    levels: HashMap<String, Vec<String>>,
    /// 还没回的请求（编号的 JSON 写法）→ 会话：`session/load`、`session/set_config_option` 的结果里没有 sessionId。
    pending: HashMap<String, String>,
}

impl ConfigFilter {
    /// 客户端发来的一条：要拦下就返回给客户端的错误回复（一行 JSON），否则记下要跟踪的请求、返回 None（照常转给 agent）。
    pub fn check_client(&mut self, text: &str) -> Option<String> {
        let message: Value = serde_json::from_str(text).ok()?;
        let method = message.get("method").and_then(Value::as_str)?;
        let id = message.get("id")?.clone();
        let params = message.get("params").cloned().unwrap_or(Value::Null);
        let session = params.get("sessionId").and_then(Value::as_str).unwrap_or("").to_string();
        let reject = |text: String| Some(json!({"jsonrpc": "2.0", "id": id, "error": {"code": INVALID_PARAMS, "message": text}}).to_string());
        match method {
            "session/set_model" | "session/unstable_set_model" => {
                return reject("the model is the connection chosen in RetainPDF settings; reconnect to change it".into());
            }
            "session/set_config_option" => {
                let config_id = params.get("configId").and_then(Value::as_str).unwrap_or("");
                if config_id == MODEL_OPTION {
                    return reject("the model is the connection chosen in RetainPDF settings; reconnect to change it".into());
                }
                if config_id == THOUGHT_LEVEL {
                    if let Some(levels) = self.levels.get(&session) {
                        let value = params.get("value").and_then(Value::as_str);
                        if !value.is_some_and(|value| levels.iter().any(|level| level == value)) {
                            return reject(format!("{THOUGHT_LEVEL} must be one of {}", levels.join(", ")));
                        }
                    }
                }
                self.pending.insert(id.to_string(), session);
            }
            "session/load" => {
                self.pending.insert(id.to_string(), session);
            }
            _ => {}
        }
        None
    }

    /// agent 发来的一行：改过就返回新的一行，不用改返回 None（原样转）。
    pub fn filter_agent(&mut self, line: &str) -> Option<String> {
        let mut message: Value = serde_json::from_str(line).ok()?;
        let session = if message.get("method").and_then(Value::as_str) == Some("session/update") {
            let update = message.pointer("/params/update")?;
            if update.get("sessionUpdate").and_then(Value::as_str) != Some("config_option_update") {
                return None;
            }
            message.pointer("/params/sessionId").and_then(Value::as_str).unwrap_or("").to_string()
        } else {
            let id = message.get("id")?.to_string();
            let pending = self.pending.remove(&id);
            let result = message.get("result")?;
            if result.get("configOptions").is_none() && result.get("models").is_none() {
                return None;
            }
            result.get("sessionId").and_then(Value::as_str).map(str::to_string).or(pending).unwrap_or_default()
        };
        let target = if message.get("method").is_some() { message.pointer_mut("/params/update")? } else { message.get_mut("result")? };
        let object = target.as_object_mut()?;
        object.remove("models");
        if let Some(options) = object.get_mut("configOptions").and_then(Value::as_array_mut) {
            options.retain(|option| {
                let is = |key: &str| option.get(key).and_then(Value::as_str) == Some(MODEL_OPTION);
                !is("category") && !is("id")
            });
            for option in options.iter_mut() {
                let thought = option.get("category").and_then(Value::as_str) == Some(THOUGHT_LEVEL)
                    || option.get("id").and_then(Value::as_str) == Some(THOUGHT_LEVEL);
                if !thought {
                    continue;
                }
                let mut values = Vec::new();
                for choice in option.get_mut("options").and_then(Value::as_array_mut).into_iter().flatten() {
                    let Some(value) = choice.get("value").and_then(Value::as_str).map(str::to_string) else { continue };
                    let bare = choice.get("name").and_then(Value::as_str).map(|name| name.strip_prefix("Thinking: ").unwrap_or(name).to_string());
                    if let Some(bare) = bare {
                        choice["name"] = Value::String(bare);
                    }
                    values.push(value);
                }
                if !session.is_empty() {
                    self.levels.insert(session.clone(), values);
                }
            }
        }
        Some(message.to_string())
    }
}

/// `retainpdf mcp` 的 ACP 写法（stdio MCP 服务：绝对路径、不经 shell，环境变量是 `{name, value}` 数组）。
/// `extra_env` 是互动块的说明文件、检查器的位置（`openui::openui_env`），有了 MCP 就多 L0 和两个工具。
pub fn retainpdf_mcp_server(cli: &Path, agent_key: Option<&str>, extra_env: &[(String, String)]) -> Value {
    let env: Vec<Value> = agent_key
        .filter(|key| !key.is_empty())
        .map(|key| json!({"name": AGENT_KEY_ENV, "value": key}))
        .into_iter()
        .chain(extra_env.iter().map(|(name, value)| json!({"name": name, "value": value})))
        .collect();
    json!({"name": MCP_SERVER_NAME, "command": cli.to_string_lossy(), "args": ["mcp"], "env": env})
}

/// 找 `retainpdf` 命令行：先找和后端可执行文件同目录的，再找 PATH。
pub fn find_retainpdf_cli(current_exe: Option<&Path>, path_var: Option<&std::ffi::OsStr>) -> Option<PathBuf> {
    let name = if cfg!(windows) { "retainpdf.exe" } else { "retainpdf" };
    current_exe
        .and_then(Path::parent)
        .map(|dir| dir.join(name))
        .filter(|candidate| candidate.is_file())
        .or_else(|| super::registry::find_in_path(name, path_var))
}

/// 客户端发来的一条消息 → 写给 agent 的一行（不带换行）。
pub fn prepare_client_message(text: &str, defaults: &SessionDefaults) -> String {
    let Ok(mut message) = serde_json::from_str::<Value>(text) else {
        // 不是 JSON 也照转（agent 会回解析错误），只是不能让它跨行
        return text.replace(['\n', '\r'], " ");
    };
    let method = message.get("method").and_then(Value::as_str).unwrap_or("");
    if matches!(method, "session/new" | "session/load") {
        if let Some(params) = message.get_mut("params").and_then(Value::as_object_mut) {
            let cwd_missing = params.get("cwd").and_then(Value::as_str).is_none_or(|cwd| cwd.trim().is_empty());
            if cwd_missing {
                if let Some(cwd) = &defaults.cwd {
                    params.insert("cwd".into(), Value::String(cwd.to_string_lossy().into_owned()));
                }
            }
            if let Some(server) = &defaults.mcp_server {
                let servers = params.entry("mcpServers").or_insert_with(|| Value::Array(Vec::new()));
                if let Some(list) = servers.as_array_mut() {
                    if !list.iter().any(|item| item.get("name").and_then(Value::as_str) == Some(MCP_SERVER_NAME)) {
                        list.push(server.clone());
                    }
                }
            }
        }
    }
    message.to_string()
}

fn close_reason(text: &str) -> String {
    let mut reason = String::new();
    for ch in text.chars() {
        if reason.len() + ch.len_utf8() > MAX_CLOSE_REASON_BYTES {
            break;
        }
        reason.push(ch);
    }
    reason
}

/// agent 输出的一行。按字节读、不合法的 UTF-8 换成 `�`：`lines()` 遇到一行不是 UTF-8 就报错，以前 stdout 那边会当成
/// agent 结束了，stderr 那边从此不再读、管道关掉，agent 再往里写就出错。
fn line_text(mut line: Vec<u8>) -> String {
    if line.last() == Some(&b'\r') {
        line.pop();
    }
    String::from_utf8(line).unwrap_or_else(|error| String::from_utf8_lossy(error.as_bytes()).into_owned())
}

/// agent 用我们的读书工具时，标题换成人话（[`ToolTitles`]）；不用改返回 None。
fn friendly_titles(titles: &mut ToolTitles, line: &str) -> Option<String> {
    if !line.contains("\"tool_call") {
        return None;
    }
    let mut message: Value = serde_json::from_str(line).ok()?;
    titles.rewrite(message.pointer_mut("/params/update")?).then(|| message.to_string())
}

/// 这次交给 agent 的环境变量里的密钥原文（按名字认）。
fn env_secrets(env: &[(String, String)]) -> Vec<String> {
    env.iter()
        .filter(|(name, value)| {
            let name = name.to_ascii_uppercase();
            value.len() >= 8 && ["KEY", "TOKEN", "SECRET", "PASSWORD"].iter().any(|word| name.contains(word))
        })
        .map(|(_, value)| value.clone())
        .collect()
}

async fn send_close(outgoing: &mpsc::Sender<BridgeOut>, code: u16, reason: &str) {
    let _ = outgoing.send(BridgeOut::Close { code, reason: close_reason(reason) }).await;
}

/// 控制会话的确认通道：没有就永远等不到（`select!` 里这一支不会醒）。
async fn next_ask(asks: &mut Option<mpsc::Receiver<PermissionAsk>>) -> Option<PermissionAsk> {
    match asks {
        Some(asks) => asks.recv().await,
        None => std::future::pending().await,
    }
}

/// 桥替控制树向浏览器要的确认（2026-11-29）：先发一条 `tool_call`（编辑卡片，旧译文 → 新译文），再发 `session/request_permission`
/// 问这张卡片（改 / 以后都不用问 / 不改）。编号是桥自己的（`retainpdf-control-N`），浏览器的回答按编号认出来、不转给 agent；
/// 不同意补一条 `failed`；同意先是 `in_progress`，真改完了才 `completed`，没改成（没过检查……）是 `failed` 带原因。客户端 `session/cancel` 了、连接断了，没回的都当没同意。
#[derive(Default)]
pub struct PermissionRelay {
    /// 最近一次看到的 ACP 会话（客户端发的 `sessionId`、agent 回 `session/new` 的结果）：卡片发到它。
    session_id: Option<String>,
    next: u64,
    /// 编号 → 等用户答的。
    pending: HashMap<String, PendingAsk>,
    /// 用户同意了、还在改的。
    edits: PendingEdits<EditCard>,
}

struct PendingAsk {
    reply: tokio::sync::oneshot::Sender<PermissionAnswer>,
    outcome: EditOutcome,
    card: EditCard,
}

/// 一张改译文的卡片：在哪个会话、画的什么。
struct EditCard {
    session: String,
    tool_call_id: String,
    diff: Value,
}

/// 客户端发来的一条：是桥要的确认的回答（不转给 agent，回这几行给客户端），还是照常转（先给客户端这几行，可能是空的）。
pub enum ClientMessage {
    Answered(Vec<String>),
    Forward(Vec<String>),
}

pub const CONTROL_REQUEST_PREFIX: &str = "retainpdf-control-";

impl PermissionRelay {
    fn card_update(card: &EditCard, status: &str, problem: Option<&str>) -> String {
        let mut update = json!({"sessionUpdate": "tool_call_update", "toolCallId": card.tool_call_id, "status": status});
        if let Some(problem) = problem {
            // `content` 是整个换掉的：把「旧 → 新」一起带上
            update["content"] = json!([card.diff, {"type": "content", "content": {"type": "text", "text": problem}}]);
        }
        json!({"jsonrpc": "2.0", "method": "session/update", "params": {"sessionId": card.session, "update": update}}).to_string()
    }

    /// 等哪一处改完了：要发给客户端的一行。没有在改的就一直等着。
    async fn next_finished(&mut self) -> String {
        let (card, result) = self.edits.next().await;
        match result {
            Ok(()) => Self::card_update(&card, "completed", None),
            Err(problem) => Self::card_update(&card, "failed", Some(&format!("没改成：{problem}"))),
        }
    }

    /// 要发给客户端的几行；没有会话可问就直接当没同意。
    pub fn ask(&mut self, ask: PermissionAsk) -> Vec<String> {
        let Some(session) = self.session_id.clone() else {
            let _ = ask.reply.send(PermissionAnswer::Reject);
            return Vec::new();
        };
        self.next += 1;
        let id = format!("{CONTROL_REQUEST_PREFIX}{}", self.next);
        let diff = json!({"type": "diff", "path": ask.item_id, "oldText": ask.old_text, "newText": ask.new_text});
        let tool_call = json!({
            "toolCallId": id, "title": ask.title, "kind": "edit", "status": "pending", "content": [diff],
        });
        let announce = json!({"jsonrpc": "2.0", "method": "session/update", "params": {"sessionId": session, "update": {
            "sessionUpdate": "tool_call",
            "toolCallId": tool_call["toolCallId"], "title": tool_call["title"], "kind": "edit", "status": "pending",
            "content": tool_call["content"],
        }}});
        let request = json!({"jsonrpc": "2.0", "id": id, "method": "session/request_permission", "params": {
            "sessionId": session,
            "toolCall": tool_call,
            "options": [
                {"optionId": "allow_once", "name": "改", "kind": "allow_once"},
                {"optionId": "allow_always", "name": "以后都不用问", "kind": "allow_always"},
                {"optionId": "reject_once", "name": "不改", "kind": "reject_once"},
            ],
        }});
        let card = EditCard { session, tool_call_id: id.clone(), diff };
        self.pending.insert(id, PendingAsk { reply: ask.reply, outcome: ask.outcome, card });
        vec![announce.to_string(), request.to_string()]
    }

    /// agent 发来的一行：记下 `session/new` 结果里的会话。
    pub fn agent(&mut self, line: &str) {
        if !line.contains("sessionId") {
            return;
        }
        if let Ok(message) = serde_json::from_str::<Value>(line) {
            if let Some(session) = message.pointer("/result/sessionId").and_then(Value::as_str) {
                self.session_id = Some(session.to_string());
            }
        }
    }

    pub fn client(&mut self, text: &str) -> ClientMessage {
        let Ok(message) = serde_json::from_str::<Value>(text) else { return ClientMessage::Forward(Vec::new()) };
        if let Some(session) = message.pointer("/params/sessionId").and_then(Value::as_str) {
            self.session_id = Some(session.to_string());
        }
        let method = message.get("method").and_then(Value::as_str);
        if method.is_none() {
            if let Some(id) = message.get("id").and_then(Value::as_str).filter(|id| id.starts_with(CONTROL_REQUEST_PREFIX)) {
                let Some(PendingAsk { reply, outcome, card }) = self.pending.remove(id) else { return ClientMessage::Answered(Vec::new()) };
                let answer = match message.pointer("/result/outcome/optionId").and_then(Value::as_str) {
                    Some("allow_once") if message.pointer("/result/outcome/outcome").and_then(Value::as_str) == Some("selected") => {
                        PermissionAnswer::AllowOnce
                    }
                    Some("allow_always") if message.pointer("/result/outcome/outcome").and_then(Value::as_str) == Some("selected") => {
                        PermissionAnswer::AllowAlways
                    }
                    _ => PermissionAnswer::Reject,
                };
                let _ = reply.send(answer);
                let status = if answer == PermissionAnswer::Reject { "failed" } else { "in_progress" };
                let line = Self::card_update(&card, status, None);
                if answer != PermissionAnswer::Reject {
                    self.edits.push(outcome, card);
                }
                return ClientMessage::Answered(vec![line]);
            }
            return ClientMessage::Forward(Vec::new());
        }
        if method == Some("session/cancel") {
            let session = message.pointer("/params/sessionId").and_then(Value::as_str).unwrap_or("").to_string();
            let ids: Vec<String> = self.pending.iter().filter(|(_, ask)| ask.card.session == session).map(|(id, _)| id.clone()).collect();
            let mut lines = Vec::new();
            for id in ids {
                if let Some(PendingAsk { reply, card, .. }) = self.pending.remove(&id) {
                    let _ = reply.send(PermissionAnswer::Reject);
                    lines.push(Self::card_update(&card, "failed", None));
                }
            }
            return ClientMessage::Forward(lines);
        }
        ClientMessage::Forward(Vec::new())
    }
}

/// 跑一个连接，直到客户端断开或 agent 退出。
pub async fn run_bridge(
    process: AgentProcess,
    defaults: SessionDefaults,
    incoming: mpsc::Receiver<String>,
    outgoing: mpsc::Sender<BridgeOut>,
) {
    run_bridge_with_asks(process, defaults, incoming, outgoing, None).await
}

/// 同 [`run_bridge`]，另外接这条连接的控制会话的确认通道（`asks`，见 `control.rs`）：控制树要用户确认时，
/// 桥给浏览器发 ACP `session/request_permission`（[`PermissionRelay`]），用户点的回答不转给 agent。
pub async fn run_bridge_with_asks(
    process: AgentProcess,
    defaults: SessionDefaults,
    mut incoming: mpsc::Receiver<String>,
    outgoing: mpsc::Sender<BridgeOut>,
    mut asks: Option<mpsc::Receiver<PermissionAsk>>,
) {
    let _scratch = ScratchDir(process.scratch_dir.clone());
    let mut command = Command::new(&process.program);
    for key in &process.env_remove {
        command.env_remove(key);
    }
    command
        .args(&process.args)
        .envs(process.env.iter().map(|(key, value)| (key.as_str(), value.as_str())))
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .kill_on_drop(true);
    if let Some(cwd) = &process.cwd {
        command.current_dir(cwd);
    }
    let mut child = match command.spawn() {
        Ok(child) => child,
        Err(error) => {
            let name = process.program.file_name().map(|name| name.to_string_lossy().into_owned()).unwrap_or_default();
            send_close(&outgoing, CLOSE_AGENT_ENDED, &format!("agent 起不来（{name}）：{error}")).await;
            return;
        }
    };
    let (Some(mut stdin), Some(stdout), Some(stderr)) = (child.stdin.take(), child.stdout.take(), child.stderr.take()) else {
        send_close(&outgoing, CLOSE_AGENT_ENDED, "agent 的输入输出接不上").await;
        return;
    };

    let tail: Arc<Mutex<VecDeque<String>>> = Arc::new(Mutex::new(VecDeque::new()));
    let tail_writer = tail.clone();
    let secrets = env_secrets(&process.env);
    let stderr_task = tokio::spawn(async move {
        let mut lines = BufReader::new(stderr).split(b'\n');
        while let Ok(Some(line)) = lines.next_segment().await {
            // 最后一行会写进关闭原因、发给浏览器：先遮掉密钥（截短之前遮，免得只剩半截认不出来）。
            let line = redact_key_patterns(&redact_text(&line_text(line), &secrets));
            tracing::debug!(target: "acp_bridge", "agent stderr: {line}");
            let mut tail = tail_writer.lock().unwrap_or_else(|poisoned| poisoned.into_inner());
            if !line.trim().is_empty() {
                tail.push_back(line.chars().take(300).collect());
                while tail.len() > STDERR_TAIL_LINES {
                    tail.pop_front();
                }
            }
        }
    });

    let mut stdout_lines = BufReader::new(stdout).split(b'\n');
    let mut client_gone = false;
    let mut filter = defaults.hide_model_option.then(ConfigFilter::default);
    let mut relay = PermissionRelay::default();
    let mut titles = ToolTitles::default();
    loop {
        tokio::select! {
            ask = next_ask(&mut asks) => match ask {
                Some(ask) => {
                    for line in relay.ask(ask) {
                        if outgoing.send(BridgeOut::Text(line)).await.is_err() {
                            client_gone = true;
                            break;
                        }
                    }
                    if client_gone {
                        break;
                    }
                }
                None => asks = None,
            },
            line = relay.next_finished() => {
                if outgoing.send(BridgeOut::Text(line)).await.is_err() {
                    client_gone = true;
                    break;
                }
            }
            message = incoming.recv() => match message {
                Some(text) => {
                    match relay.client(&text) {
                        ClientMessage::Answered(lines) => {
                            for line in lines {
                                if outgoing.send(BridgeOut::Text(line)).await.is_err() {
                                    client_gone = true;
                                }
                            }
                            if client_gone {
                                break;
                            }
                            continue;
                        }
                        ClientMessage::Forward(lines) => {
                            for line in lines {
                                if outgoing.send(BridgeOut::Text(line)).await.is_err() {
                                    client_gone = true;
                                }
                            }
                            if client_gone {
                                break;
                            }
                        }
                    }
                    if let Some(reply) = filter.as_mut().and_then(|filter| filter.check_client(&text)) {
                        if outgoing.send(BridgeOut::Text(reply)).await.is_err() {
                            client_gone = true;
                            break;
                        }
                        continue;
                    }
                    let line = prepare_client_message(&text, &defaults);
                    if stdin.write_all(line.as_bytes()).await.is_err()
                        || stdin.write_all(b"\n").await.is_err()
                        || stdin.flush().await.is_err()
                    {
                        break;
                    }
                }
                None => {
                    client_gone = true;
                    break;
                }
            },
            line = stdout_lines.next_segment() => match line {
                Ok(Some(line)) => {
                    let line = line_text(line);
                    if line.trim().is_empty() {
                        continue;
                    }
                    let line = filter.as_mut().and_then(|filter| filter.filter_agent(&line)).unwrap_or(line);
                    let line = friendly_titles(&mut titles, &line).unwrap_or(line);
                    relay.agent(&line);
                    if outgoing.send(BridgeOut::Text(line)).await.is_err() {
                        client_gone = true;
                        break;
                    }
                }
                _ => break,
            },
        }
    }

    if client_gone {
        drop(stdin);
        let _ = child.start_kill();
        let _ = child.wait().await;
        stderr_task.abort();
        return;
    }
    // agent 不再输出：给它一点时间退出，再关连接
    drop(stdin);
    let status = match tokio::time::timeout(std::time::Duration::from_secs(2), child.wait()).await {
        Ok(Ok(status)) => status.code().map(|code| format!("退出码 {code}")).unwrap_or_else(|| "被信号结束".into()),
        _ => {
            let _ = child.start_kill();
            let _ = child.wait().await;
            "不再输出，已结束".into()
        }
    };
    let _ = tokio::time::timeout(std::time::Duration::from_millis(500), stderr_task).await;
    let last = tail.lock().unwrap_or_else(|poisoned| poisoned.into_inner()).back().cloned().unwrap_or_default();
    let reason = if last.is_empty() { format!("agent 结束了（{status}）") } else { format!("agent 结束了（{status}）：{last}") };
    send_close(&outgoing, CLOSE_AGENT_ENDED, &reason).await;
}

#[cfg(test)]
mod tests {
    use super::*;

    fn defaults() -> SessionDefaults {
        SessionDefaults {
            cwd: Some(PathBuf::from("/data/books")),
            mcp_server: Some(retainpdf_mcp_server(Path::new("/opt/retainpdf/retainpdf"), Some("agent-key"), &[])),
            hide_model_option: false,
        }
    }

    #[test]
    fn session_new_gets_cwd_and_the_retainpdf_mcp_server() {
        let line = prepare_client_message(
            "{\n \"jsonrpc\": \"2.0\", \"id\": 1, \"method\": \"session/new\", \"params\": {\"cwd\": \"\", \"mcpServers\": []}\n}",
            &defaults(),
        );
        assert!(!line.contains('\n'));
        let message: Value = serde_json::from_str(&line).unwrap();
        assert_eq!(message["params"]["cwd"], "/data/books");
        assert_eq!(
            message["params"]["mcpServers"],
            json!([{"name": "retainpdf", "command": "/opt/retainpdf/retainpdf", "args": ["mcp"],
                    "env": [{"name": "RETAINPDF_AGENT_KEY", "value": "agent-key"}]}])
        );
    }

    #[test]
    fn existing_cwd_and_retainpdf_entry_are_kept_and_other_messages_pass_through() {
        let original = json!({"jsonrpc": "2.0", "id": 2, "method": "session/load", "params": {
            "sessionId": "s", "cwd": "/home/me/notes",
            "mcpServers": [{"name": "retainpdf", "command": "/x/retainpdf", "args": ["mcp"], "env": []}]}});
        let line = prepare_client_message(&original.to_string(), &defaults());
        assert_eq!(serde_json::from_str::<Value>(&line).unwrap(), original);
        // 别的 MCP 服务留着，retainpdf 补在后面；mcpServers 没给就新建
        let line = prepare_client_message(r#"{"jsonrpc":"2.0","id":3,"method":"session/new","params":{"cwd":"/a","mcpServers":[{"name":"other","command":"/o","args":[],"env":[]}]}}"#, &defaults());
        let servers = serde_json::from_str::<Value>(&line).unwrap()["params"]["mcpServers"].clone();
        assert_eq!(servers.as_array().unwrap().len(), 2);
        let line = prepare_client_message(r#"{"jsonrpc":"2.0","id":4,"method":"session/new","params":{"cwd":"/a"}}"#, &defaults());
        assert_eq!(serde_json::from_str::<Value>(&line).unwrap()["params"]["mcpServers"][0]["name"], "retainpdf");
        let prompt = r#"{"jsonrpc":"2.0","id":5,"method":"session/prompt","params":{"sessionId":"s","prompt":[{"type":"text","text":"hi"}]}}"#;
        assert_eq!(serde_json::from_str::<Value>(&prepare_client_message(prompt, &defaults())).unwrap(), serde_json::from_str::<Value>(prompt).unwrap());
        assert_eq!(prepare_client_message("not json\nline", &defaults()), "not json line");
        // 没有 AI 专用密钥时不带 env
        assert_eq!(retainpdf_mcp_server(Path::new("/r"), None, &[])["env"], json!([]));
        let with_openui = retainpdf_mcp_server(Path::new("/r"), Some("k"), &[("RETAIN_OPENUI_PROMPT".into(), "/c/p.json".into())]);
        assert_eq!(
            with_openui["env"],
            json!([{"name": AGENT_KEY_ENV, "value": "k"}, {"name": "RETAIN_OPENUI_PROMPT", "value": "/c/p.json"}])
        );
    }

    /// pi-acp 0.0.35 报的样子（2026-11-26 真机抓的，换成短的）。
    fn pi_config_options(current: &str) -> Value {
        json!([
            {"type": "select", "id": "model", "category": "model", "name": "Model", "currentValue": "retainpdf/m",
             "options": [{"value": "retainpdf/m", "name": "retainpdf/m", "description": null}]},
            {"type": "select", "id": "thought_level", "category": "thought_level", "name": "Thinking", "currentValue": current,
             "options": [{"value": "off", "name": "Thinking: off", "description": null}, {"value": "high", "name": "Thinking: high", "description": null}]}
        ])
    }

    #[test]
    fn pi_config_options_drop_the_model_and_bad_levels_are_refused() {
        let mut filter = ConfigFilter::default();
        assert!(filter.check_client(r#"{"jsonrpc":"2.0","id":1,"method":"session/new","params":{"cwd":"/a"}}"#).is_none());
        let new = json!({"jsonrpc": "2.0", "id": 1, "result": {"sessionId": "s1", "configOptions": pi_config_options("off"),
                         "models": {"availableModels": [], "currentModelId": "retainpdf/m"}, "modes": {"currentModeId": "off"}}});
        let out: Value = serde_json::from_str(&filter.filter_agent(&new.to_string()).unwrap()).unwrap();
        let options = out["result"]["configOptions"].as_array().unwrap();
        assert_eq!(options.len(), 1);
        assert_eq!(options[0]["category"], "thought_level");
        assert_eq!(options[0]["options"], json!([{"value": "off", "name": "off", "description": null}, {"value": "high", "name": "high", "description": null}]));
        assert!(out["result"].get("models").is_none() && out["result"]["modes"]["currentModeId"] == "off");

        // 不在档位里的值、改模型：桥直接回 -32602，不转给 pi-acp
        let bad = filter.check_client(r#"{"jsonrpc":"2.0","id":2,"method":"session/set_config_option","params":{"sessionId":"s1","configId":"thought_level","value":"max"}}"#);
        let bad: Value = serde_json::from_str(&bad.unwrap()).unwrap();
        assert_eq!((bad["id"].clone(), bad["error"]["code"].clone()), (json!(2), json!(INVALID_PARAMS)));
        assert!(bad["error"]["message"].as_str().unwrap().contains("off, high"));
        for model in [
            r#"{"jsonrpc":"2.0","id":3,"method":"session/set_config_option","params":{"sessionId":"s1","configId":"model","value":"x/y"}}"#,
            r#"{"jsonrpc":"2.0","id":4,"method":"session/set_model","params":{"sessionId":"s1","modelId":"x/y"}}"#,
        ] {
            assert!(filter.check_client(model).is_some());
        }
        // 在档位里的照转；结果（没有 sessionId）和通知里的模型那项也去掉
        assert!(filter.check_client(r#"{"jsonrpc":"2.0","id":"5","method":"session/set_config_option","params":{"sessionId":"s1","configId":"thought_level","value":"high"}}"#).is_none());
        let notify = json!({"jsonrpc": "2.0", "method": "session/update", "params": {"sessionId": "s1",
                            "update": {"sessionUpdate": "config_option_update", "configOptions": pi_config_options("high")}}});
        let out: Value = serde_json::from_str(&filter.filter_agent(&notify.to_string()).unwrap()).unwrap();
        assert_eq!(out["params"]["update"]["configOptions"].as_array().unwrap().len(), 1);
        let result = json!({"jsonrpc": "2.0", "id": "5", "result": {"configOptions": pi_config_options("high")}});
        let out: Value = serde_json::from_str(&filter.filter_agent(&result.to_string()).unwrap()).unwrap();
        assert_eq!(out["result"]["configOptions"][0]["currentValue"], "high");
        // 别的消息不动
        let chunk = r#"{"jsonrpc":"2.0","method":"session/update","params":{"sessionId":"s1","update":{"sessionUpdate":"agent_message_chunk","content":{"type":"text","text":"hi"}}}}"#;
        assert!(filter.filter_agent(chunk).is_none());
        assert!(filter.check_client("not json").is_none());
        // 没见过档位的会话不拦（交给 agent 自己判断）
        assert!(filter.check_client(r#"{"jsonrpc":"2.0","id":6,"method":"session/set_config_option","params":{"sessionId":"other","configId":"thought_level","value":"max"}}"#).is_none());
    }

    #[cfg(unix)]
    #[tokio::test]
    async fn the_pi_filter_answers_refused_requests_itself() {
        let (to_bridge, incoming) = mpsc::channel(8);
        let (outgoing, mut from_bridge) = mpsc::channel(8);
        let process = AgentProcess { program: "/bin/cat".into(), args: vec![], env: vec![], env_remove: vec![], cwd: None, scratch_dir: None };
        let defaults = SessionDefaults { hide_model_option: true, ..SessionDefaults::default() };
        let task = tokio::spawn(run_bridge(process, defaults, incoming, outgoing));
        // cat 把改模型的请求原样回来就说明转过去了；桥自己回的是错误
        to_bridge.send(r#"{"jsonrpc":"2.0","id":7,"method":"session/set_config_option","params":{"sessionId":"s","configId":"model","value":"x"}}"#.into()).await.unwrap();
        let BridgeOut::Text(reply) = from_bridge.recv().await.unwrap() else { panic!("expected text") };
        assert_eq!(serde_json::from_str::<Value>(&reply).unwrap()["error"]["code"], INVALID_PARAMS);
        drop(to_bridge);
        tokio::time::timeout(std::time::Duration::from_secs(5), task).await.unwrap().unwrap();
    }

    fn ask(title: &str) -> (PermissionAsk, tokio::sync::oneshot::Receiver<PermissionAnswer>) {
        let (reply, answer) = tokio::sync::oneshot::channel();
        (PermissionAsk { title: title.into(), item_id: "p012-b0003".into(), old_text: "旧".into(), new_text: "新".into(), reply, outcome: tokio::sync::oneshot::channel().1 }, answer)
    }

    /// 同意以后真改成了才算完成；没过检查的是失败，带原因，「旧 → 新」还在。
    #[tokio::test]
    async fn an_approved_edit_settles_when_it_is_really_done() {
        let mut relay = PermissionRelay::default();
        relay.agent(r#"{"jsonrpc":"2.0","id":1,"result":{"sessionId":"s1"}}"#);
        for (index, result) in [Ok(()), Err("公式丢了".to_string())].into_iter().enumerate() {
            let (reply, _answer) = tokio::sync::oneshot::channel();
            let (report, outcome) = tokio::sync::oneshot::channel();
            relay.ask(PermissionAsk { title: "t".into(), item_id: "p1".into(), old_text: "旧".into(), new_text: "新".into(), reply, outcome });
            let id = format!("retainpdf-control-{}", index + 1);
            relay.client(&json!({"jsonrpc": "2.0", "id": id, "result": {"outcome": {"outcome": "selected", "optionId": "allow_once"}}}).to_string());
            let failed = result.is_err();
            report.send(result).unwrap();
            let line: Value = serde_json::from_str(&relay.next_finished().await).unwrap();
            let update = &line["params"]["update"];
            assert_eq!(update["toolCallId"], id);
            assert_eq!(update["status"], if failed { "failed" } else { "completed" });
            if failed {
                assert_eq!(update["content"][0]["newText"], "新");
                assert!(update["content"][1]["content"]["text"].as_str().unwrap().contains("公式丢了"));
            }
        }
    }

    #[test]
    fn our_tools_get_readable_titles_on_the_way_through() {
        let mut titles = ToolTitles::default();
        let line = json!({"jsonrpc": "2.0", "method": "session/update", "params": {"sessionId": "s", "update": {
            "sessionUpdate": "tool_call", "toolCallId": "t", "title": "execute", "kind": "execute",
            "rawInput": {"code": "tools.retainpdf.read_pages({pages:[12]})"}}}}).to_string();
        let changed: Value = serde_json::from_str(&friendly_titles(&mut titles, &line).unwrap()).unwrap();
        assert_eq!(changed["params"]["update"]["title"], "读第 12 页");
        assert_eq!(friendly_titles(&mut titles, r#"{"jsonrpc":"2.0","method":"session/update","params":{"update":{"sessionUpdate":"agent_message_chunk"}}}"#), None);
        assert_eq!(friendly_titles(&mut titles, r#"{"broken "tool_call"#), None);
    }

    #[test]
    fn the_relay_asks_the_browser_and_keeps_the_answer_from_the_agent() {
        let mut relay = PermissionRelay::default();
        // 还不知道是哪个会话：没法问，当没同意
        let (first, mut answer) = ask("改第 12 页的译文");
        assert!(relay.ask(first).is_empty());
        assert_eq!(answer.try_recv().unwrap(), PermissionAnswer::Reject);

        relay.agent(r#"{"jsonrpc":"2.0","id":1,"result":{"sessionId":"s1"}}"#);
        let (second, mut answer) = ask("改第 12 页的译文");
        let lines = relay.ask(second);
        let card: Value = serde_json::from_str(&lines[0]).unwrap();
        let request: Value = serde_json::from_str(&lines[1]).unwrap();
        assert_eq!(card["params"]["update"]["sessionUpdate"], "tool_call");
        assert_eq!(card["params"]["update"]["content"][0], json!({"type": "diff", "path": "p012-b0003", "oldText": "旧", "newText": "新"}));
        assert_eq!((request["method"].as_str(), request["id"].as_str()), (Some("session/request_permission"), Some("retainpdf-control-1")));
        assert_eq!(request["params"]["toolCall"]["toolCallId"], card["params"]["update"]["toolCallId"]);
        assert_eq!(request["params"]["options"].as_array().unwrap().len(), 3);

        // 浏览器的回答：不转给 agent，补一条卡片状态
        let reply = r#"{"jsonrpc":"2.0","id":"retainpdf-control-1","result":{"outcome":{"outcome":"selected","optionId":"allow_always"}}}"#;
        let ClientMessage::Answered(lines) = relay.client(reply) else { panic!("should not reach the agent") };
        assert_eq!(serde_json::from_str::<Value>(&lines[0]).unwrap()["params"]["update"]["status"], "in_progress");
        assert_eq!(answer.try_recv().unwrap(), PermissionAnswer::AllowAlways);

        // 停下：没回的都当没同意
        let (third, mut answer) = ask("t");
        relay.ask(third);
        let ClientMessage::Forward(lines) = relay.client(r#"{"jsonrpc":"2.0","method":"session/cancel","params":{"sessionId":"s1"}}"#) else {
            panic!("cancel goes on to the agent")
        };
        assert_eq!(serde_json::from_str::<Value>(&lines[0]).unwrap()["params"]["update"]["status"], "failed");
        assert_eq!(answer.try_recv().unwrap(), PermissionAnswer::Reject);
        // 取消的回答也算没同意；agent 自己的请求的回答照转
        let (fourth, mut answer) = ask("t");
        relay.ask(fourth);
        assert!(matches!(relay.client(r#"{"jsonrpc":"2.0","id":"retainpdf-control-3","result":{"outcome":{"outcome":"cancelled"}}}"#), ClientMessage::Answered(_)));
        assert_eq!(answer.try_recv().unwrap(), PermissionAnswer::Reject);
        assert!(matches!(relay.client(r#"{"jsonrpc":"2.0","id":5,"result":{"outcome":{"outcome":"selected","optionId":"x"}}}"#), ClientMessage::Forward(ref lines) if lines.is_empty()));
    }

    #[cfg(unix)]
    #[tokio::test]
    async fn the_bridge_sends_the_ask_to_the_client_and_drops_pending_asks_when_it_ends() {
        let (to_bridge, incoming) = mpsc::channel(8);
        let (outgoing, mut from_bridge) = mpsc::channel(8);
        let (asks_tx, asks) = mpsc::channel(8);
        let process = AgentProcess { program: "/bin/cat".into(), args: vec![], env: vec![], env_remove: vec![], cwd: None, scratch_dir: None };
        let task = tokio::spawn(run_bridge_with_asks(process, SessionDefaults::default(), incoming, outgoing, Some(asks)));
        to_bridge.send(r#"{"jsonrpc":"2.0","id":2,"method":"session/prompt","params":{"sessionId":"s9","prompt":[]}}"#.into()).await.unwrap();
        let BridgeOut::Text(_echo) = from_bridge.recv().await.unwrap() else { panic!("expected text") };
        let (pending, answer) = ask("改第 1 页的译文");
        asks_tx.send(pending).await.unwrap();
        let BridgeOut::Text(card) = from_bridge.recv().await.unwrap() else { panic!("expected text") };
        assert_eq!(serde_json::from_str::<Value>(&card).unwrap()["params"]["sessionId"], "s9");
        let BridgeOut::Text(request) = from_bridge.recv().await.unwrap() else { panic!("expected text") };
        assert_eq!(serde_json::from_str::<Value>(&request).unwrap()["method"], "session/request_permission");
        drop(to_bridge);
        tokio::time::timeout(std::time::Duration::from_secs(5), task).await.unwrap().unwrap();
        // 连接断了：等着的确认当没同意（通道丢了）
        assert!(answer.await.is_err());
    }

    #[test]
    fn close_reasons_fit_the_websocket_limit() {
        let reason = close_reason(&"中".repeat(100));
        assert!(reason.len() <= MAX_CLOSE_REASON_BYTES && reason.chars().all(|c| c == '中'));
    }

    #[cfg(unix)]
    #[tokio::test]
    async fn relays_both_ways_and_rewrites_session_new() {
        // cat 当回声 agent：发进去什么就原样回来，正好看到桥改过的 session/new
        let (to_bridge, incoming) = mpsc::channel(8);
        let (outgoing, mut from_bridge) = mpsc::channel(8);
        let process = AgentProcess { program: "/bin/cat".into(), args: vec![], env: vec![], env_remove: vec![], cwd: None, scratch_dir: None };
        let task = tokio::spawn(run_bridge(process, defaults(), incoming, outgoing));
        to_bridge.send(r#"{"jsonrpc":"2.0","id":1,"method":"session/new","params":{"cwd":"","mcpServers":[]}}"#.into()).await.unwrap();
        let BridgeOut::Text(echo) = from_bridge.recv().await.unwrap() else { panic!("expected text") };
        let echo: Value = serde_json::from_str(&echo).unwrap();
        assert_eq!(echo["params"]["cwd"], "/data/books");
        assert_eq!(echo["params"]["mcpServers"][0]["name"], "retainpdf");
        // 客户端断开：桥结束 agent，自己也结束
        drop(to_bridge);
        tokio::time::timeout(std::time::Duration::from_secs(5), task).await.unwrap().unwrap();
    }

    #[cfg(unix)]
    #[tokio::test]
    async fn agent_exit_closes_the_connection_with_the_last_stderr_line() {
        let (_to_bridge, incoming) = mpsc::channel(8);
        let (outgoing, mut from_bridge) = mpsc::channel(8);
        let process = AgentProcess {
            program: "/bin/sh".into(),
            args: vec!["-c".into(), "echo '{\"jsonrpc\":\"2.0\",\"method\":\"hello\"}'; echo 'No module named retainpdf_ask_agent' >&2; exit 3".into()],
            env: vec![],
            env_remove: vec![],
            cwd: None,
            scratch_dir: None,
        };
        let task = tokio::spawn(run_bridge(process, SessionDefaults::default(), incoming, outgoing));
        assert_eq!(from_bridge.recv().await.unwrap(), BridgeOut::Text(r#"{"jsonrpc":"2.0","method":"hello"}"#.into()));
        let BridgeOut::Close { code, reason } = from_bridge.recv().await.unwrap() else { panic!("expected close") };
        assert_eq!(code, CLOSE_AGENT_ENDED);
        assert!(reason.contains("退出码 3") && reason.contains("No module named"), "{reason}");
        tokio::time::timeout(std::time::Duration::from_secs(5), task).await.unwrap().unwrap();
    }

    /// 起一个 `/bin/sh -c <script>` 当 agent，收到关闭为止：发来的文字、关闭原因。
    #[cfg(unix)]
    async fn run_shell_agent(script: &str) -> (Vec<String>, String) {
        let (_to_bridge, incoming) = mpsc::channel(8);
        let (outgoing, mut from_bridge) = mpsc::channel(8);
        let process = AgentProcess {
            program: "/bin/sh".into(),
            args: vec!["-c".into(), script.into()],
            env: vec![("SOME_API_KEY".into(), "plain-value-from-env".into())],
            env_remove: vec![],
            cwd: None,
            scratch_dir: None,
        };
        let task = tokio::spawn(run_bridge(process, SessionDefaults::default(), incoming, outgoing));
        let mut texts = Vec::new();
        let reason = loop {
            match from_bridge.recv().await.expect("close message") {
                BridgeOut::Text(text) => texts.push(text),
                BridgeOut::Close { reason, .. } => break reason,
            }
        };
        tokio::time::timeout(std::time::Duration::from_secs(30), task).await.unwrap().unwrap();
        (texts, reason)
    }

    /// 关闭原因会到浏览器里：agent 的 stderr 最后一行带着密钥时要遮掉（按样子遮，也遮这次给 agent 的环境变量里的）。
    #[cfg(unix)]
    #[tokio::test]
    async fn the_close_reason_does_not_carry_keys() {
        for (line, secret) in [
            ("401 invalid key sk-fake-0123456789abcdef", "0123456789abcdef"),
            ("Authorization: Bearer fakefakefake0123", "fakefakefake0123"),
            ("GET /v1?api_key=fakevalue987654 failed", "fakevalue987654"),
            ("key plain-value-from-env refused", "plain-value-from-env"),
        ] {
            let (_, reason) = run_shell_agent(&format!("echo '{line}' >&2; exit 3")).await;
            assert!(reason.contains("退出码 3"), "{reason}");
            assert!(!reason.contains(secret), "{reason}");
            assert!(reason.contains("[REDACTED]"), "{reason}");
        }
    }

    /// 一行不是 UTF-8 不算 agent 结束：以前 stdout 那边直接当成结束，stderr 那边不再读、管道关掉，agent 再写就出错。
    #[cfg(unix)]
    #[tokio::test]
    async fn lines_that_are_not_utf8_do_not_end_the_connection() {
        let (texts, reason) = run_shell_agent(
            r#"printf '\377 bad stderr\n' >&2; sleep 0.3; echo 'still here' >&2 || exit 9
               printf '\377 bad stdout\n'; echo '{"jsonrpc":"2.0","method":"after"}'; exit 3"#,
        )
        .await;
        assert_eq!(texts.last().map(String::as_str), Some(r#"{"jsonrpc":"2.0","method":"after"}"#), "{texts:?}");
        assert!(reason.contains("退出码 3") && reason.contains("still here"), "{reason}");
    }

    #[cfg(unix)]
    #[tokio::test]
    async fn env_remove_keeps_variables_from_the_agent() {
        // 后端自己的环境里有 HOME：去掉以后 agent 看不到（sh 会自己补 PATH，所以不拿它试）；env 里加的照样到
        let (_to_bridge, incoming) = mpsc::channel(8);
        let (outgoing, mut from_bridge) = mpsc::channel(8);
        let process = AgentProcess {
            program: "/bin/sh".into(),
            args: vec!["-c".into(), "echo \"{\\\"home\\\":\\\"${HOME:-none}\\\",\\\"added\\\":\\\"$ADDED\\\"}\"".into()],
            env: vec![("ADDED".into(), "yes".into())],
            env_remove: vec!["HOME".into()],
            cwd: None,
            scratch_dir: None,
        };
        let task = tokio::spawn(run_bridge(process, SessionDefaults::default(), incoming, outgoing));
        let BridgeOut::Text(line) = from_bridge.recv().await.unwrap() else { panic!("expected text") };
        let seen: Value = serde_json::from_str(&line).unwrap();
        assert_eq!((seen["home"].as_str(), seen["added"].as_str()), (Some("none"), Some("yes")));
        tokio::time::timeout(std::time::Duration::from_secs(5), task).await.unwrap().unwrap();
    }

    #[tokio::test]
    async fn the_scratch_dir_is_removed_when_the_connection_ends() {
        let dir = std::env::temp_dir().join(format!("retainpdf-acp-scratch-{}-{}", std::process::id(), fastrand::u64(..)));
        std::fs::create_dir_all(dir.join("agent")).unwrap();
        std::fs::write(dir.join("agent").join("models.json"), "{}").unwrap();
        let (_to_bridge, incoming) = mpsc::channel(8);
        let (outgoing, mut from_bridge) = mpsc::channel(8);
        let process = AgentProcess { program: "/nonexistent/agent".into(), args: vec![], env: vec![], env_remove: vec![], cwd: None, scratch_dir: Some(dir.clone()) };
        run_bridge(process, SessionDefaults::default(), incoming, outgoing).await;
        assert!(matches!(from_bridge.recv().await.unwrap(), BridgeOut::Close { .. }));
        assert!(!dir.exists());
    }

    #[tokio::test]
    async fn missing_program_closes_right_away() {
        let (_to_bridge, incoming) = mpsc::channel(8);
        let (outgoing, mut from_bridge) = mpsc::channel(8);
        let process = AgentProcess { program: "/nonexistent/agent".into(), args: vec![], env: vec![], env_remove: vec![], cwd: None, scratch_dir: None };
        run_bridge(process, SessionDefaults::default(), incoming, outgoing).await;
        assert!(matches!(from_bridge.recv().await.unwrap(), BridgeOut::Close { code: CLOSE_AGENT_ENDED, reason } if reason.contains("起不来")));
    }
}
