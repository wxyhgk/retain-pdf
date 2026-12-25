//! ACP 这一层：握手、开 / 接 / 载会话、把 `session/update` 翻成自己的 [`AgentUpdate`]。
//! ACP 的字段名不出这个文件：以后某家 agent 改用它自己的接口，只换这一层和下面的读写。

use std::time::Duration;

use serde_json::{json, Map, Value};
use tokio::time::Instant;

use super::errors::RpcError;
use super::view::{ConfigChoice, ConfigOption, PlanEntry, RequestOption, ToolContent, ToolLocation, ToolStatus};
use super::wire::{Connection, Gone, Inbound};

const PROTOCOL_VERSION: u64 = 1;
/// JSON-RPC：没有这个方法。
const METHOD_NOT_FOUND: i64 = -32601;
/// 工具卡片上一段文字最多留多少字节（读整本书的工具结果没必要原样推给每个窗口）。
const MAX_TOOL_TEXT_BYTES: usize = 64 * 1024;
/// 参数、原始结果写成 JSON 超过这么大就不留（卡片上另有文字）。
const MAX_TOOL_JSON_BYTES: usize = 64 * 1024;

/// agent 声明过的能力；没声明的不调。
#[derive(Clone, Debug, Default, PartialEq, Eq)]
pub struct AgentCaps {
    pub resume: bool,
    pub load: bool,
    pub image: bool,
    /// 认 `_meta.retainpdf.selection`：不用再在问题前面写那段出处。
    pub selection: bool,
    /// 自己从后端取前文：不用把前文拼在第一问前面。
    pub conversation: bool,
}

#[derive(Clone, Debug, PartialEq)]
pub enum CallError {
    /// agent 回了错误。
    Refused(RpcError),
    TimedOut { method: &'static str, after: Duration },
    Gone { too_long: bool },
}

impl From<Gone> for CallError {
    fn from(_: Gone) -> Self {
        Self::Gone { too_long: false }
    }
}

/// 开会话阶段（还没有哪一轮在答）一问一答。等响应时到的更新按顺序留在 `early` 里，会话登记以后再处理，最多 `max_early` 条。
pub struct Handshake<'a> {
    pub connection: &'a mut Connection,
    pub early: Vec<Value>,
    pub max_early: usize,
}

impl Handshake<'_> {
    async fn call(&mut self, method: &'static str, params: Value, limit: Duration) -> Result<Value, CallError> {
        let id = self.connection.request(method, params)?;
        let deadline = Instant::now() + limit;
        loop {
            let message = tokio::time::timeout_at(deadline, self.connection.recv())
                .await
                .map_err(|_| CallError::TimedOut { method, after: limit })?;
            match message {
                Inbound::Response { id: answered, result } if answered == id => return result.map_err(CallError::Refused),
                Inbound::Response { .. } => {}
                Inbound::Notification { method, params } => self.keep(&method, params),
                Inbound::Request { id, method, .. } => refuse_request(self.connection, &id, &method)?,
                Inbound::Closed { too_long } => return Err(CallError::Gone { too_long }),
            }
        }
    }

    fn keep(&mut self, method: &str, params: Value) {
        if method != "session/update" {
            return;
        }
        if self.early.len() < self.max_early {
            self.early.push(params);
        } else if self.early.len() == self.max_early {
            tracing::warn!("ask agent sent more than {} updates before its session was open; dropping the rest", self.max_early);
            self.early.push(Value::Null);
        }
    }

    pub async fn initialize(&mut self, limit: Duration) -> Result<AgentCaps, CallError> {
        let result = self
            .call(
                "initialize",
                json!({
                    "protocolVersion": PROTOCOL_VERSION,
                    "clientInfo": {"name": "retainpdf", "title": "RetainPDF", "version": env!("CARGO_PKG_VERSION")},
                    // 不替 agent 读写文件、开终端；能答它的表单反问
                    "clientCapabilities": {"fs": {"readTextFile": false, "writeTextFile": false}, "terminal": false, "elicitation": {"form": {}}},
                }),
                limit,
            )
            .await?;
        let caps = result.get("agentCapabilities").cloned().unwrap_or(Value::Null);
        let flag = |pointer: &str| caps.pointer(pointer).and_then(Value::as_bool).unwrap_or(false);
        Ok(AgentCaps {
            // `sessionCapabilities.resume` 是个对象，在就是有
            resume: caps.pointer("/sessionCapabilities/resume").is_some_and(|resume| resume.is_object() || resume == &Value::Bool(true)),
            load: flag("/loadSession"),
            image: flag("/promptCapabilities/image"),
            selection: flag("/_meta/retainpdf/selection"),
            conversation: flag("/_meta/retainpdf/conversation"),
        })
    }

    /// 新开一个会话，返回会话编号和设置项。
    pub async fn new_session(&mut self, place: &SessionPlace, limit: Duration) -> Result<(String, Option<Vec<ConfigOption>>), CallError> {
        let result = self.call("session/new", place.params(None), limit).await?;
        match result.get("sessionId").and_then(Value::as_str).filter(|id| !id.is_empty()) {
            Some(id) => Ok((id.to_string(), config_options(&result))),
            None => Err(CallError::Refused(RpcError { code: 0, message: "agent 开会话没给会话编号".into(), data: Value::Null })),
        }
    }

    /// 接上原来的会话（不回放）。
    pub async fn resume_session(&mut self, id: &str, place: &SessionPlace, limit: Duration) -> Result<Option<Vec<ConfigOption>>, CallError> {
        self.call("session/resume", place.params(Some(id)), limit).await.map(|result| config_options(&result))
    }

    /// 改一个设置项；agent 回了整份设置项就带出来。
    pub async fn set_config(
        &mut self,
        session_id: &str,
        config_id: &str,
        value: &Value,
        limit: Duration,
    ) -> Result<Option<Vec<ConfigOption>>, CallError> {
        self.call("session/set_config_option", set_config_params(session_id, config_id, value), limit).await.map(|result| config_options(&result))
    }

    /// 载入原来的会话：agent 会把旧内容全放一遍，都在 `early` 里（没有哪一轮在答，内容不会被收下）。
    /// 有的 agent 响应以后还在放，等它安静 `quiet`（最多 `limit_quiet`）再往下走。
    pub async fn load_session(
        &mut self,
        id: &str,
        place: &SessionPlace,
        limit: Duration,
        quiet: Duration,
        limit_quiet: Duration,
    ) -> Result<Option<Vec<ConfigOption>>, CallError> {
        // 回放可以很长，不占「登记前的更新」的名额：只留设置、用量这些
        let id_request = self.connection.request("session/load", place.params(Some(id)))?;
        let deadline = Instant::now() + limit;
        let mut answered: Option<Option<Vec<ConfigOption>>> = None;
        let mut quiet_until = deadline;
        let mut stop_at = deadline;
        loop {
            let message = match tokio::time::timeout_at(quiet_until.min(stop_at), self.connection.recv()).await {
                Ok(message) => message,
                Err(_) => {
                    return answered.ok_or(CallError::TimedOut { method: "session/load", after: limit });
                }
            };
            match message {
                Inbound::Response { id, result } if id == id_request => {
                    let result = result.map_err(CallError::Refused)?;
                    answered = Some(config_options(&result));
                    stop_at = Instant::now() + limit_quiet;
                }
                Inbound::Response { .. } => {}
                Inbound::Notification { method, params } => {
                    if !is_replayed_content(&params) {
                        self.keep(&method, params);
                    }
                }
                Inbound::Request { id, method, .. } => refuse_request(self.connection, &id, &method)?,
                Inbound::Closed { too_long } => return Err(CallError::Gone { too_long }),
            }
            if answered.is_some() {
                quiet_until = Instant::now() + quiet;
            }
        }
    }
}

fn is_replayed_content(params: &Value) -> bool {
    matches!(
        params.pointer("/update/sessionUpdate").and_then(Value::as_str),
        Some("user_message_chunk" | "agent_message_chunk" | "agent_thought_chunk" | "tool_call" | "tool_call_update" | "plan")
    )
}

/// 会话开在哪儿：工作目录、MCP 服务。
#[derive(Clone, Debug)]
pub struct SessionPlace {
    pub cwd: String,
    pub mcp_servers: Vec<Value>,
}

impl SessionPlace {
    fn params(&self, session_id: Option<&str>) -> Value {
        let mut params = json!({"cwd": self.cwd, "mcpServers": self.mcp_servers});
        if let Some(id) = session_id {
            params["sessionId"] = Value::String(id.to_string());
        }
        params
    }
}

/// 用户带的一块内容 → ACP 的内容块。
pub fn image_block(mime_type: &str, data: &str) -> Value {
    json!({"type": "image", "mimeType": mime_type, "data": data})
}

/// 这时候不该来的请求：要许可、反问按「已取消」答，别的说没有这个方法。
pub fn refuse_request(connection: &Connection, id: &Value, method: &str) -> Result<(), Gone> {
    match method {
        "session/request_permission" => connection.respond(id, permission_cancelled()),
        "elicitation/create" => connection.respond(id, question_answer("cancel", None)),
        _ => {
            tracing::debug!("ask agent called {method}, which RetainPDF does not offer");
            connection.refuse(id, METHOD_NOT_FOUND, &format!("method not found: {method}"))
        }
    }
}

pub fn permission_cancelled() -> Value {
    json!({"outcome": {"outcome": "cancelled"}})
}

pub fn permission_selected(option_id: &str) -> Value {
    json!({"outcome": {"outcome": "selected", "optionId": option_id}})
}

pub fn question_answer(action: &str, content: Option<&Value>) -> Value {
    match content {
        Some(content) => json!({"action": action, "content": content}),
        None => json!({"action": action}),
    }
}

pub fn prompt_params(session_id: &str, blocks: Vec<Value>, meta: Option<&Value>) -> Value {
    let mut params = json!({"sessionId": session_id, "prompt": blocks});
    if let Some(meta) = meta {
        params["_meta"] = meta.clone();
    }
    params
}

pub fn text_block(text: &str) -> Value {
    json!({"type": "text", "text": text})
}

pub fn set_config_params(session_id: &str, config_id: &str, value: &Value) -> Value {
    let mut params = json!({"sessionId": session_id, "configId": config_id, "value": value});
    if value.is_boolean() {
        params["type"] = "boolean".into();
    }
    params
}

/// agent 发来的请求里我们答得了的。
pub enum AgentRequest {
    Permission { tool: ToolPatch, options: Vec<RequestOption> },
    Question { message: String, schema: Value, tool_call_id: Option<String> },
}

/// 认出请求；会话编号也带出来（没带的是 None）。
pub fn parse_request(method: &str, params: &Value) -> Option<(Option<String>, AgentRequest)> {
    let session = text_at(params, "sessionId");
    let request = match method {
        "session/request_permission" => {
            let options = params
                .get("options")
                .and_then(Value::as_array)
                .into_iter()
                .flatten()
                .filter_map(|option| {
                    let option_id = text_at(option, "optionId")?;
                    Some(RequestOption {
                        name: text_at(option, "name").unwrap_or_else(|| option_id.clone()),
                        kind: text_at(option, "kind").unwrap_or_default(),
                        option_id,
                    })
                })
                .collect();
            AgentRequest::Permission { tool: tool_patch(params.get("toolCall")?, false)?, options }
        }
        // 只答表单；让用户去开网址的那种不接
        "elicitation/create" if params.get("mode").and_then(Value::as_str).unwrap_or("form") == "form" => AgentRequest::Question {
            message: text_at(params, "message").unwrap_or_default(),
            schema: params.get("requestedSchema").cloned().unwrap_or(Value::Null),
            tool_call_id: text_at(params, "toolCallId"),
        },
        _ => return None,
    };
    Some((session, request))
}

/// 一条工具更新：给了的才改。
#[derive(Clone, Debug, Default, PartialEq)]
pub struct ToolPatch {
    pub id: String,
    /// `tool_call`（宣布）还是 `tool_call_update`。
    pub announced: bool,
    pub name: Option<String>,
    pub title: Option<String>,
    pub kind: Option<String>,
    pub status: Option<ToolStatus>,
    pub locations: Option<Vec<ToolLocation>>,
    pub input: Option<Value>,
    pub output: Option<Value>,
    pub content: Option<Vec<ToolContent>>,
    pub memory: Option<Value>,
}

impl ToolPatch {
    /// 除了编号、状态什么都没带。
    pub fn says_nothing(&self) -> bool {
        self.name.is_none()
            && self.title.is_none()
            && self.locations.as_ref().is_none_or(Vec::is_empty)
            && self.input.is_none()
            && self.output.is_none()
            && self.content.as_ref().is_none_or(Vec::is_empty)
            && self.memory.is_none()
    }
}

#[derive(Clone, Debug, Default, PartialEq)]
pub struct UsagePatch {
    /// 这一轮的用量（键见 [`turn_usage`]），给了的才换；各家报的都是这一轮的数，不往上加。
    pub turn: Map<String, Value>,
    pub context_used: Option<u64>,
    pub context_size: Option<u64>,
    pub cost: Option<Value>,
}

/// agent 说的一件事，和它用什么协议说的无关。
#[derive(Clone, Debug, PartialEq)]
pub enum AgentUpdate {
    Text(String),
    Thought(String),
    Tool(Box<ToolPatch>),
    Plan(Vec<PlanEntry>),
    Subagent { id: String, title: Option<String>, description: Option<String>, state: Option<String> },
    Usage(UsagePatch),
    Config(Vec<ConfigOption>),
}

/// `session/update` 的参数 → 会话编号和更新；用不着的、不认识的是 None。
pub fn parse_update(params: &Value) -> Option<(String, AgentUpdate)> {
    let session = text_at(params, "sessionId")?;
    let update = params.get("update")?;
    let kind = update.get("sessionUpdate").and_then(Value::as_str)?;
    let parsed = match kind {
        "agent_message_chunk" => AgentUpdate::Text(block_text(update.get("content")?)?),
        "agent_thought_chunk" => AgentUpdate::Thought(block_text(update.get("content")?)?),
        "tool_call" | "tool_call_update" => AgentUpdate::Tool(Box::new(tool_patch(update, kind == "tool_call")?)),
        "plan" => AgentUpdate::Plan(
            update
                .get("entries")
                .and_then(Value::as_array)
                .into_iter()
                .flatten()
                .map(|entry| PlanEntry {
                    content: text_at(entry, "content").unwrap_or_default(),
                    priority: text_at(entry, "priority").unwrap_or_else(|| "medium".into()),
                    status: text_at(entry, "status").unwrap_or_else(|| "pending".into()),
                })
                .collect(),
        ),
        "subagent_update" => AgentUpdate::Subagent {
            id: text_at(update, "sessionId")?,
            title: text_at(update, "title"),
            description: text_at(update, "description"),
            state: update.pointer("/state/state").and_then(Value::as_str).map(str::to_string),
        },
        "usage_update" => AgentUpdate::Usage(UsagePatch {
            turn: turn_usage(update.get("_meta")),
            context_used: update.get("used").and_then(Value::as_u64),
            context_size: update.get("size").and_then(Value::as_u64).filter(|size| *size > 0),
            cost: update.get("cost").filter(|cost| cost.is_object()).cloned(),
        }),
        "config_option_update" => AgentUpdate::Config(config_options(update)?),
        // 回显、回放的用户消息：问已经在库里了。斜杠命令、标题、旧写法的模式：用不着
        "user_message_chunk" | "available_commands_update" | "session_info_update" | "current_mode_update" => return None,
        other => {
            tracing::debug!("ignoring an ask agent update RetainPDF does not know: {other}");
            return None;
        }
    };
    Some((session, parsed))
}

/// 一轮结束的响应：结束原因和这一轮的用量。
pub fn parse_prompt_result(result: &Value) -> (String, Map<String, Value>) {
    let stop_reason = text_at(result, "stopReason").unwrap_or_else(|| "end_turn".into());
    let mut usage = turn_usage(result.get("_meta"));
    usage.extend(turn_usage(Some(&json!({"usage": result.get("usage")}))));
    (stop_reason, usage)
}

fn text_at(value: &Value, key: &str) -> Option<String> {
    value.get(key).and_then(Value::as_str).filter(|text| !text.is_empty()).map(str::to_string)
}

fn block_text(block: &Value) -> Option<String> {
    let text = match block.get("type").and_then(Value::as_str)? {
        "text" => text_at(block, "text"),
        "resource_link" => text_at(block, "title").or_else(|| text_at(block, "name")).or_else(|| text_at(block, "uri")),
        "resource" => block.pointer("/resource/text").and_then(Value::as_str).filter(|text| !text.is_empty()).map(str::to_string),
        _ => None,
    };
    text
}

fn capped(mut text: String) -> String {
    if text.len() > MAX_TOOL_TEXT_BYTES {
        let mut end = MAX_TOOL_TEXT_BYTES;
        while !text.is_char_boundary(end) {
            end -= 1;
        }
        text.truncate(end);
        text.push_str("…（太长，后面的没留）");
    }
    text
}

fn capped_json(value: &Value) -> Value {
    if value.to_string().len() > MAX_TOOL_JSON_BYTES { json!({"truncated": true}) } else { value.clone() }
}

fn tool_patch(update: &Value, announced: bool) -> Option<ToolPatch> {
    let status = match update.get("status").and_then(Value::as_str) {
        Some("pending") => Some(ToolStatus::Pending),
        Some("in_progress") => Some(ToolStatus::InProgress),
        Some("completed") => Some(ToolStatus::Completed),
        Some("failed") => Some(ToolStatus::Failed),
        _ => None,
    };
    let content = update.get("content").and_then(Value::as_array).map(|items| {
        items
            .iter()
            .filter_map(|item| match item.get("type").and_then(Value::as_str)? {
                "content" => block_text(item.get("content")?).map(|text| ToolContent::Text { text: capped(text) }),
                "diff" => Some(ToolContent::Diff {
                    path: text_at(item, "path").unwrap_or_default(),
                    old_text: capped(text_at(item, "oldText").unwrap_or_default()),
                    new_text: capped(text_at(item, "newText").unwrap_or_default()),
                }),
                _ => None,
            })
            .collect()
    });
    let locations = update.get("locations").and_then(Value::as_array).map(|items| {
        items
            .iter()
            .filter_map(|item| Some(ToolLocation { path: text_at(item, "path")?, line: item.get("line").and_then(Value::as_u64) }))
            .collect()
    });
    let given = |key: &str| update.get(key).filter(|value| !value.is_null()).map(capped_json);
    Some(ToolPatch {
        id: text_at(update, "toolCallId")?,
        announced,
        name: text_at(update, "name"),
        title: text_at(update, "title"),
        kind: text_at(update, "kind"),
        status,
        locations,
        input: given("rawInput"),
        output: given("rawOutput"),
        content,
        memory: update.pointer("/_meta/retainpdf/memory").filter(|memory| text_at(memory, "id").is_some()).cloned(),
    })
}

/// `_meta` 里这一轮的用量，换成消息的 `usage` 用的键（和前端一直存的一样）：自带 agent 放在 `_meta.retainpdf.usage`，
/// 别的放 `_meta.usage`，几种写法都认；Claude Code 的模型名在 `_meta["_claude/model"]`。
fn turn_usage(meta: Option<&Value>) -> Map<String, Value> {
    const NUMBERS: [(&str, &[&str]); 6] = [
        ("inputTokens", &["inputTokens", "input_tokens", "promptTokens", "prompt_tokens"]),
        ("outputTokens", &["outputTokens", "output_tokens", "completionTokens", "completion_tokens"]),
        ("cachedInputTokens", &["cachedInputTokens", "cachedReadTokens", "cache_read_tokens", "cache_read_input_tokens", "cached_tokens"]),
        ("cacheWriteTokens", &["cacheWriteTokens", "cachedWriteTokens", "cache_write_tokens", "cache_creation_input_tokens"]),
        ("reasoningTokens", &["reasoningTokens", "reasoning_tokens", "thoughtTokens"]),
        ("totalTokens", &["totalTokens", "total_tokens"]),
    ];
    let mut out = Map::new();
    let Some(meta) = meta else { return out };
    if let Some(model) = text_at(meta, "_claude/model") {
        out.insert("model".into(), model.into());
    }
    let Some(usage) = meta.pointer("/retainpdf/usage").or_else(|| meta.get("usage")).and_then(Value::as_object) else { return out };
    for (key, names) in NUMBERS {
        if let Some(value) = names.iter().filter_map(|name| usage.get(*name)).find(|value| value.is_number()) {
            out.insert(key.into(), value.clone());
        }
    }
    if let Some(model) = usage.get("model").filter(|model| model.as_str().is_some_and(|model| !model.is_empty())) {
        out.insert("model".into(), model.clone());
    }
    if let Some(thinking) = usage.get("thinking").filter(|thinking| thinking.get("thought").is_some_and(Value::is_boolean)) {
        out.insert("thinking".into(), thinking.clone());
    }
    out
}

/// 结果、通知里的 `configOptions`；没有这个键是 None（不是「一项都没有」）。
pub fn config_options(value: &Value) -> Option<Vec<ConfigOption>> {
    let choice = |entry: &Value, group: Option<&str>| {
        let value = text_at(entry, "value")?;
        Some(ConfigChoice {
            name: text_at(entry, "name").unwrap_or_else(|| value.clone()),
            description: text_at(entry, "description"),
            group: group.map(str::to_string),
            value,
        })
    };
    let options = value.get("configOptions")?.as_array()?;
    Some(
        options
            .iter()
            .filter_map(|option| {
                let id = text_at(option, "id")?;
                let boolean = option.get("type").and_then(Value::as_str) == Some("boolean");
                let mut choices = Vec::new();
                for entry in option.get("options").and_then(Value::as_array).into_iter().flatten() {
                    // 分了组的摊平，每个选项带上组名
                    match entry.get("options").and_then(Value::as_array) {
                        Some(inner) => {
                            let group = text_at(entry, "name").or_else(|| text_at(entry, "group"));
                            choices.extend(inner.iter().filter_map(|entry| choice(entry, group.as_deref())));
                        }
                        None => choices.extend(choice(entry, None)),
                    }
                }
                let current = option.get("currentValue");
                Some(ConfigOption {
                    name: text_at(option, "name").unwrap_or_else(|| id.clone()),
                    description: text_at(option, "description"),
                    category: text_at(option, "category"),
                    kind: if boolean { "boolean" } else { "select" }.into(),
                    current_value: if boolean {
                        Value::Bool(current.and_then(Value::as_bool).unwrap_or(false))
                    } else {
                        Value::String(current.and_then(Value::as_str).unwrap_or("").into())
                    },
                    options: if boolean { Vec::new() } else { choices },
                    id,
                })
            })
            .collect(),
    )
}

/// `retainpdf-pi`：选模型那一项去掉（模型是设置里存的连接），思考档位的名字去掉 pi-acp 加的前缀。和桥的 `ConfigFilter` 一个意思。
pub fn hide_model_option(options: &mut Vec<ConfigOption>) {
    options.retain(|option| option.id != "model" && option.category.as_deref() != Some("model"));
    for option in options.iter_mut().filter(|option| option.id == "thought_level" || option.category.as_deref() == Some("thought_level")) {
        for choice in &mut option.options {
            if let Some(bare) = choice.name.strip_prefix("Thinking: ") {
                choice.name = bare.to_string();
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn update(update: Value) -> Option<AgentUpdate> {
        parse_update(&json!({"sessionId": "s", "update": update})).map(|(_, update)| update)
    }

    #[test]
    fn unknown_and_echoed_updates_are_ignored() {
        for ignored in ["user_message_chunk", "available_commands_update", "brand_new_update"] {
            assert_eq!(update(json!({"sessionUpdate": ignored, "content": {"type": "text", "text": "x"}})), None);
        }
        assert_eq!(update(json!({"sessionUpdate": "agent_message_chunk", "content": {"type": "text", "text": "x"}})), Some(AgentUpdate::Text("x".into())));
    }

    /// 用量按这一轮的数取；上下文占用缺字段就是没给（不是 0）。
    #[test]
    fn usage_is_read_in_every_spelling() {
        let Some(AgentUpdate::Usage(patch)) = update(json!({"sessionUpdate": "usage_update", "used": 10, "size": 0,
            "_meta": {"retainpdf": {"usage": {"input_tokens": 7, "output_tokens": 3, "cache_read_tokens": 2, "model": "m"}}}}))
        else {
            panic!()
        };
        assert_eq!((patch.context_used, patch.context_size, patch.cost), (Some(10), None, None));
        assert_eq!(Value::Object(patch.turn), json!({"inputTokens": 7, "outputTokens": 3, "cachedInputTokens": 2, "model": "m"}));
        let (stop, usage) = parse_prompt_result(&json!({"stopReason": "max_tokens", "usage": {"inputTokens": 1, "thoughtTokens": 4}}));
        assert_eq!((stop.as_str(), Value::Object(usage)), ("max_tokens", json!({"inputTokens": 1, "reasoningTokens": 4})));
    }

    #[test]
    fn config_options_are_flattened_and_pi_loses_the_model() {
        let mut options = config_options(&json!({"configOptions": [
            {"id": "model", "type": "select", "currentValue": "a", "options": [{"group": "g", "name": "G", "options": [{"value": "a"}]}]},
            {"id": "thought_level", "name": "Thinking", "type": "select", "currentValue": "off", "options": [{"value": "off", "name": "Thinking: off"}]},
            {"id": "fast", "type": "boolean", "currentValue": true}]}))
        .unwrap();
        assert_eq!((options[0].options[0].group.as_deref(), &options[2].current_value), (Some("G"), &json!(true)));
        assert!(options[0].accepts(&json!("a")) && !options[0].accepts(&json!("b")) && options[2].accepts(&json!(false)));
        hide_model_option(&mut options);
        assert_eq!((options.len(), options[0].options[0].name.as_str()), (2, "off"));
        assert_eq!(config_options(&json!({})), None);
    }

    #[test]
    fn huge_tool_results_are_cut() {
        let Some(AgentUpdate::Tool(patch)) = update(json!({"sessionUpdate": "tool_call_update", "toolCallId": "t", "rawOutput": "x".repeat(100_000),
            "content": [{"type": "content", "content": {"type": "text", "text": "中".repeat(50_000)}}]}))
        else {
            panic!()
        };
        assert_eq!(patch.output, Some(json!({"truncated": true})));
        assert!(matches!(&patch.content.unwrap()[0], ToolContent::Text { text } if text.len() < MAX_TOOL_TEXT_BYTES + 100));
    }
}
