//! ACP 服务端：每行一条 JSON-RPC 2.0。
//!
//! 方法：`initialize`、`session/new`、`session/set_config_option`、`session/prompt`、`session/cancel`（通知）；别的请求回 -32601。
//! 每一问在自己的线程里答：边收边发 `session/update`，最后 `usage_update`，再回 `{stopReason}`；叫停的回 `cancelled`，不当错误。
//!
//! 材料先给、工具一直给，用不用由模型按提示词定；这里只留防失控的上限（[`Budget`]），用完了 `tool_choice` 换成 `none`，
//! 让它照已有的回答。带进下一问的历史只有问和最后的回答，工具来回不带。
//!
//! 用量写在 `_meta.retainpdf.usage`；思考档位是 ACP 的 config option `thought_level`，改了下一问起生效。
use crate::convert::{prompt_to_content, text_only};
use crate::http::Cancel;
use crate::memory::{context_history, MemoryTools, REMEMBER_PER_TURN, REMEMBER_TOOL, SEARCH_PER_TURN, SEARCH_TOOL};
use crate::openui::{wanted_sections, OpenUiTools, CHECK_CALLS_PER_TURN, CHECK_TOOL, SPEC_CALLS_PER_TURN, SPEC_TOOL};
use crate::py::{self, prefix, strip, Py};
use crate::selection::{has_preamble, selection_from_meta, selection_text, with_anchor};
use crate::stream::{Event, Model, Options, ThinkingOptions};
use crate::text::random_hex;
use crate::tools::{lock, ToolResult, Tools};
use crate::wire::{extend, is_type, text_part};
use crate::{Error, Result};
use retainpdf_json::{array, object, parse, to_string, Object, Style, Value};
use std::collections::HashMap;
use std::io::{ErrorKind, Read, Write};
use std::sync::mpsc::{self, RecvTimeoutError};
use std::sync::{Arc, Mutex};
use std::thread::JoinHandle;
use std::time::{Duration, Instant};

/// 一问最多几轮读书，一轮最多几个工具。
pub const MAX_TOOL_ROUNDS: usize = 4;
const MAX_TOOL_CALLS_PER_ROUND: usize = 4;
/// 各样工具的次数加起来，总的兜底。
pub const MAX_TOTAL_ROUNDS: usize = MAX_TOOL_ROUNDS + SPEC_CALLS_PER_TURN + CHECK_CALLS_PER_TURN + REMEMBER_PER_TURN + SEARCH_PER_TURN;
/// 不说这句，有的模型会在正文里反复想调工具。
const FINAL_ROUND_NOTE: &str = "（RetainPDF：这一问调工具的额度用完了，不能再调工具。现在直接给出最后的回答：照已有的内容回答；\
互动块没通过检查就不要放进回答，用文字讲清楚；不用跟用户提工具或额度。）";
/// 带进下一问的历史最多几条，一问一答是两条。
const MAX_HISTORY_MESSAGES: usize = 20;
const THOUGHT_LEVEL: &str = "thought_level";
const THINKING_NOT_SEEN_NOTICE: &str = "这一问没收到思考内容：这个服务可能不认思考开关，开不开都一样。";

const PARSE_ERROR: i64 = -32700;
const INTERNAL_ERROR: i64 = -32603;
const INVALID_PARAMS: i64 = -32602;
const METHOD_NOT_FOUND: i64 = -32601;
const RESOURCE_NOT_FOUND: i64 = -32002;

/// 一问之内的工具上限：读书按轮（一轮里调了读书的工具算一轮），别的按次。
struct Budget {
    book: usize,
    spec: usize,
    check: usize,
    remember: usize,
    search: usize,
}

struct Call {
    id: Value,
    name: String,
    arguments: Value,
    /// 超了上限的不执行，这句话回给模型。
    refused: Option<String>,
}

fn is_counted(name: &str) -> bool {
    matches!(name, SPEC_TOOL | CHECK_TOOL | REMEMBER_TOOL | SEARCH_TOOL)
}

impl Budget {
    fn new() -> Self {
        Self {
            book: MAX_TOOL_ROUNDS,
            spec: SPEC_CALLS_PER_TURN,
            check: CHECK_CALLS_PER_TURN,
            remember: REMEMBER_PER_TURN,
            search: SEARCH_PER_TURN,
        }
    }

    fn any_left(&self, setup: &Setup) -> bool {
        setup.tools.is_some() && self.book > 0
            || setup.openui.is_some() && self.spec + self.check > 0
            || setup.memory.is_some() && self.remember + self.search > 0
    }

    fn admit(&mut self, calls: &mut [Call]) {
        let book_left = self.book > 0;
        if calls.iter().any(|call| !is_counted(&call.name) && call.refused.is_none()) {
            self.book = self.book.saturating_sub(1);
        }
        for call in calls.iter_mut().filter(|call| call.refused.is_none()) {
            let left = match &*call.name {
                SPEC_TOOL => &mut self.spec,
                CHECK_TOOL => &mut self.check,
                REMEMBER_TOOL => &mut self.remember,
                SEARCH_TOOL => &mut self.search,
                _ if book_left => continue,
                _ => &mut 0,
            };
            if *left > 0 {
                *left -= 1;
                continue;
            }
            call.refused = Some(match &*call.name {
                SPEC_TOOL => format!(
                    "这一问已经取了 {SPEC_CALLS_PER_TURN} 次说明，这次没有执行：用已经取到的说明写，或者不写互动块、用文字回答。"
                ),
                CHECK_TOOL => format!(
                    "这一问已经检查了 {CHECK_CALLS_PER_TURN} 次，这次没有执行：还有错就把互动块改简单，或者不放互动块、用文字回答。"
                ),
                REMEMBER_TOOL => format!("这一问已经记了 {REMEMBER_PER_TURN} 条，这次没有执行：只记最要紧的。"),
                SEARCH_TOOL => format!("这一问已经查了 {SEARCH_PER_TURN} 次记忆，这次没有执行：照已有的内容回答。"),
                _ => format!("读书的工具这一问已经用了 {MAX_TOOL_ROUNDS} 轮，这次没有执行：照已有的内容回答。"),
            });
        }
    }
}

pub type Remember = Box<dyn Fn(&str) + Send + Sync>;

/// 开服务端要的东西；没有的那几样就没有对应的工具、选项。
#[derive(Default)]
pub struct Setup {
    pub model: String,
    /// 上下文窗口，`usage_update` 的 `size`。
    pub context_size: i64,
    pub tools: Option<Arc<dyn Tools>>,
    pub openui: Option<OpenUiTools>,
    pub memory: Option<MemoryTools>,
    pub thinking: Option<ThinkingOptions>,
    /// 用户改了思考档位时叫一声，记下来下次默认它。
    pub remember_thinking: Option<Remember>,
}

struct Session {
    id: String,
    /// 开会话时取的记忆那段；中途不刷新，提示词的缓存不失效。
    memory_text: String,
    state: Mutex<State>,
}

#[derive(Default)]
struct State {
    history: Vec<Value>,
    cancel: Cancel,
    busy: bool,
    /// 会话里改过的思考档位；空串是没改过。
    thinking_level: String,
}

struct Shared {
    model: Arc<dyn Model>,
    setup: Setup,
    /// 收工以后是 `None`：没等到的线程不许再写。
    output: Mutex<Option<Box<dyn Write + Send>>>,
}

pub struct Agent {
    shared: Arc<Shared>,
    sessions: HashMap<String, Arc<Session>>,
    answering: Vec<JoinHandle<()>>,
}

impl Agent {
    pub fn new(model: Arc<dyn Model>, output: impl Write + Send + 'static, setup: Setup) -> Self {
        let setup = Setup { thinking: setup.thinking.filter(|thinking| !thinking.options.is_empty()), ..setup };
        let shared = Arc::new(Shared { model, setup, output: Mutex::new(Some(Box::new(output))) });
        Self { shared, sessions: HashMap::new(), answering: Vec::new() }
    }

    /// 一直读到 `input` 关了；还在答的问题再等一会儿，等不到就叫停。
    pub fn serve(mut self, mut input: impl Read) {
        let mut buffer = Vec::new();
        let mut chunk = vec![0; 64 * 1024];
        loop {
            let count = match input.read(&mut chunk) {
                Ok(count) => count,
                Err(error) if error.kind() == ErrorKind::Interrupted => continue,
                Err(_) => 0,
            };
            for part in chunk[..count].split_inclusive(|byte| matches!(byte, b'\n' | b'\r')) {
                buffer.extend_from_slice(part);
                if part.ends_with(b"\n") || part.ends_with(b"\r") {
                    self.line(&String::from_utf8_lossy(&std::mem::take(&mut buffer)));
                }
            }
            if count == 0 {
                self.line(&String::from_utf8_lossy(&buffer));
                break;
            }
        }
        for thread in std::mem::take(&mut self.answering) {
            let deadline = Instant::now() + Duration::from_secs(5);
            while !thread.is_finished() && Instant::now() < deadline {
                std::thread::sleep(Duration::from_millis(10));
            }
        }
        lock(&self.shared.output).take();
        self.sessions.values().for_each(|session| lock(&session.state).cancel.set());
    }

    fn line(&mut self, line: &str) {
        let line = strip(line);
        if line.is_empty() {
            return;
        }
        match parse(line) {
            Ok(message @ Value::Object(_)) => self.handle(&message),
            Ok(_) => {}
            Err(_) => self.shared.error(&Value::Null, PARSE_ERROR, "parse error"),
        }
    }

    fn handle(&mut self, message: &Value) {
        let (id, params) = (&message["id"], &message["params"]);
        // 不是字符串的：客户端对请求的回复。我们不发请求，不会有
        let Some(method) = message["method"].as_str() else { return };
        let session = self.sessions.get(&*py::str_or_empty(&params["sessionId"])).cloned();
        match (method, session) {
            ("initialize", _) => self.shared.result(id, self.shared.hello()),
            ("session/new", _) => self.new_session(id),
            ("session/set_config_option" | "session/prompt", None) => self.shared.error(id, RESOURCE_NOT_FOUND, "unknown session"),
            ("session/set_config_option", Some(session)) => self.shared.set_config_option(id, &session, params),
            ("session/prompt", Some(session)) => self.prompt(id, session, params),
            ("session/cancel", Some(session)) => lock(&session.state).cancel.set(),
            ("session/cancel", None) => {}
            _ if !id.is_null() => self.shared.error(id, METHOD_NOT_FOUND, &format!("method not found: {method}")),
            _ => {}
        }
    }

    fn new_session(&mut self, request_id: &Value) {
        let shared = &self.shared;
        // 库是正本：换 agent、重开窗口都能接着聊；取不到就当没有前文
        let context = shared.setup.memory.as_ref().and_then(MemoryTools::context).unwrap_or(Value::Null);
        let mut history = if py::truthy(&context) { context_history(&context).unwrap_or_default() } else { Vec::new() };
        keep_recent(&mut history);
        let session = Arc::new(Session {
            id: format!("ask-{}", &random_hex()[..16]),
            memory_text: if context.is_null() { String::new() } else { context.trimmed("memory_text").unwrap_or_default() },
            state: Mutex::new(State { history, ..State::default() }),
        });
        let mut result = object! { "sessionId" => &*session.id };
        if let Some(options) = shared.config_options(&session) {
            extend_with(&mut result, "configOptions", options);
        }
        self.sessions.insert(session.id.clone(), session);
        self.shared.result(request_id, result);
        if let Some(tools) = self.shared.setup.tools.clone() {
            // 用户打字的时候把书取好，第一问不用等
            std::thread::spawn(move || tools.warm());
        }
    }

    fn prompt(&mut self, request_id: &Value, session: Arc<Session>, params: &Value) {
        let refuse = |text: &str| self.shared.error(request_id, INVALID_PARAMS, text);
        let parts = prompt_to_content(params["prompt"].as_array().unwrap_or_default()).unwrap_or_default();
        if parts.is_empty() {
            return refuse("prompt is empty");
        }
        {
            let mut state = lock(&session.state);
            if state.busy {
                return refuse("this session is still answering; cancel it first");
            }
            state.busy = true;
            state.cancel = Cancel::new();
        }
        let meta = if params["_meta"].as_object().is_some() { with_anchor(params["_meta"].clone()) } else { Value::Null };
        if let Some(memory) = &self.shared.setup.memory {
            memory.set_turn(selection_from_meta(&meta));
        }
        let (shared, request_id) = (self.shared.clone(), request_id.clone());
        self.answering.retain(|thread| !thread.is_finished());
        self.answering.push(std::thread::spawn(move || shared.answer(&request_id, &session, parts, &meta)));
    }
}

fn extend_with(value: &mut Value, key: &str, more: impl Into<Value>) {
    if let Some(object) = value.as_object_mut() {
        object.insert(key, more);
    }
}

fn keep_recent(history: &mut Vec<Value>) {
    history.drain(..history.len().saturating_sub(MAX_HISTORY_MESSAGES));
}

fn milliseconds(since: Instant) -> u64 {
    since.elapsed().as_millis() as u64
}

fn text_content(text: &str) -> Value {
    object! { "type" => "content", "content" => text_part(text) }
}

fn chunk(update: &str, text: &str) -> Value {
    object! { "sessionUpdate" => update, "content" => text_part(text) }
}

/// 一问答到现在。
struct Turn {
    started: Instant,
    messages: Vec<Value>,
    answer: String,
    /// 各轮加起来的用量，和最后一轮的。
    totals: Object,
    last_round: Object,
    stop_reason: &'static str,
    first_token_ms: Option<u64>,
    thought_seen: bool,
    rounds: usize,
    tool_calls: usize,
    openui: Object,
    memory: Object,
}

fn number(object: &Object, key: &str) -> i64 {
    object.get(key).and_then(Value::as_i64).unwrap_or(0)
}

/// 计数加上 `more`。
fn keep(info: &mut Object, key: &'static str, more: usize) {
    info.insert(key, number(info, key) + more as i64);
}

impl Shared {
    // ── 输出 ──

    fn send(&self, message: Value) {
        let mut line = object! { "jsonrpc" => "2.0" };
        if let (Some(line), Some(message)) = (line.as_object_mut(), message.as_object()) {
            extend(line, message);
        }
        let line = to_string(&line, &Style { separators: Style::COMPACT, ..Style::utf8(None) }) + "\n";
        if let Some(output) = lock(&self.output).as_mut() {
            // 写不出去是桥断开了，输入那头马上也会关
            let _ = output.write_all(line.as_bytes()).and_then(|()| output.flush());
        }
    }

    fn result(&self, id: &Value, result: Value) {
        self.send(object! { "id" => id.clone(), "result" => result });
    }

    fn error(&self, id: &Value, code: i64, message: &str) {
        self.send(object! { "id" => id.clone(), "error" => object! { "code" => code, "message" => message } });
    }

    fn update(&self, session: &Session, update: Value) {
        let params = object! { "sessionId" => &*session.id, "update" => update };
        self.send(object! { "method" => "session/update", "params" => params });
    }

    fn hello(&self) -> Value {
        let memory = self.setup.memory.as_ref();
        object! {
            "protocolVersion" => 1,
            "agentCapabilities" => object! {
                "loadSession" => false,
                "promptCapabilities" => object! { "image" => true, "audio" => false, "embeddedContext" => true },
                "mcpCapabilities" => object! { "http" => false, "sse" => false },
                // `selection`：前端可以不在问题前面写那段出处；`conversation`：开会话时自己从后端取前文
                "_meta" => object! { "retainpdf" => object! {
                    "selection" => true,
                    "memory" => memory.is_some(),
                    "conversation" => memory.is_some_and(MemoryTools::has_conversation),
                } },
            },
            "agentInfo" => object! { "name" => "retainpdf", "title" => "RetainPDF 自带模型", "version" => "1" },
            "authMethods" => array![],
        }
    }

    // ── 思考强度 ──

    fn thinking_level(&self, session: &Session) -> String {
        let Some(thinking) = &self.setup.thinking else { return String::new() };
        let changed = lock(&session.state).thinking_level.clone();
        if changed.is_empty() { thinking.current.clone() } else { changed }
    }

    fn config_options(&self, session: &Session) -> Option<Value> {
        let thinking = self.setup.thinking.as_ref()?;
        let mut option = object! { "id" => THOUGHT_LEVEL, "name" => "Thinking" };
        if !thinking.description.is_empty() {
            extend_with(&mut option, "description", &*thinking.description);
        }
        extend_with(&mut option, "category", THOUGHT_LEVEL);
        extend_with(&mut option, "type", "select");
        extend_with(&mut option, "currentValue", self.thinking_level(session));
        extend_with(&mut option, "options", thinking.options.clone());
        Some(array![option])
    }

    fn set_config_option(&self, request_id: &Value, session: &Session, params: &Value) {
        let refuse = |text: String| self.error(request_id, INVALID_PARAMS, &text);
        let config = &params["configId"];
        let Some(thinking) = self.setup.thinking.as_ref().filter(|_| config.as_str() == Some(THOUGHT_LEVEL)) else {
            return refuse(format!("unknown config option: {}", py::str(config)));
        };
        let allowed: Vec<&str> = thinking.options.iter().filter_map(|option| option["value"].as_str()).collect();
        let Some(value) = params["value"].as_str().filter(|value| allowed.contains(value)) else {
            return refuse(format!("{THOUGHT_LEVEL} must be one of {}", allowed.join(", ")));
        };
        // 正在答的这一问不受影响
        lock(&session.state).thinking_level = value.into();
        if let Some(remember) = &self.setup.remember_thinking {
            remember(value);
        }
        self.result(request_id, object! { "configOptions" => self.config_options(session) });
    }

    // ── 一问 ──

    /// 每个会话一样，走缓存。
    fn system_prompt(&self) -> String {
        let mut parts = vec![strip(include_str!("../assets/ask_system.txt"))];
        parts.extend(self.setup.openui.as_ref().map(|openui| &*openui.intro));
        parts.extend(self.setup.tools.as_ref().map(|_| strip(include_str!("../assets/ask_tools.txt"))));
        parts.extend(self.setup.memory.as_ref().map(|_| strip(include_str!("../assets/ask_memory.txt"))));
        parts.join("\n\n")
    }

    fn specs(&self) -> Result<Vec<Value>> {
        let mut specs = self.setup.tools.as_ref().map(|tools| tools.specs()).unwrap_or_default();
        specs.extend(self.setup.openui.as_ref().map(OpenUiTools::specs).unwrap_or_default());
        if let Some(memory) = &self.setup.memory {
            specs.extend(memory.specs()?);
        }
        Ok(specs)
    }

    /// 这一问的系统消息、用户消息（最前面是代码取好的材料）、记进用量的说明。
    /// 系统消息按多久变一次排：固定的提示词、书的目录、记忆，前面的好走缓存。
    fn plan(&self, parts: Vec<Value>, meta: &Value, session: &Session) -> Result<(Vec<Value>, Vec<Value>, Object)> {
        let texts: Vec<String> = parts.iter().filter(|part| is_type(part, "text")).filter_map(|part| Some(part["text"].as_str()?.into())).collect();
        let mut question = Vec::new();
        let mut info = Object::new();
        let mut system = vec![self.system_prompt()];
        if let Some(tools) = &self.setup.tools {
            // 带字的问题那段字已经在了，补节和前后几块；不带字的取那一页
            let background = tools.carries_text(&texts, meta)?;
            let started = Instant::now();
            // 取不到材料就照常回答
            let found = if background { tools.background(&texts, meta) } else { tools.prefetch(&texts, meta) };
            if let Some(found) = found.ok().flatten().filter(|found| !found.text.is_empty()) {
                let mut context = object! { "kind" => if background { "background" } else { "prefetch" } };
                found.info.iter().for_each(|(key, value)| extend_with(&mut context, key, value.clone()));
                extend_with(&mut context, "ms", milliseconds(started));
                info.insert("context", context);
                question.push(text_part(found.text));
                for (mime, data) in &found.images {
                    let url = object! { "url" => format!("data:{mime};base64,{data}") };
                    question.push(object! { "type" => "image_url", "image_url" => url });
                }
            }
            system.push(tools.overview());
        }
        system.push(session.memory_text.clone());
        // 前端没在问题前面写出处：代码写一段，模型照样看得到选中的字
        question.extend(selection_from_meta(meta).filter(|_| !has_preamble(&texts)).map(|selection| text_part(selection_text(selection))));
        question.extend(parts);
        let system = system.into_iter().filter(|text| !text.is_empty()).map(|text| object! { "role" => "system", "content" => text });
        Ok((system.collect(), question, info))
    }

    fn answer(self: &Arc<Self>, request_id: &Value, session: &Session, parts: Vec<Value>, meta: &Value) {
        let started = Instant::now();
        let cancel = lock(&session.state).cancel.clone();
        // 开问时定下，答的中途改档位不影响这一问
        let changed_level = lock(&session.state).thinking_level.clone();
        let level = self.thinking_level(session);
        let work = std::panic::AssertUnwindSafe(|| -> Result<_> {
            let (system, question, plan) = self.plan(parts, meta, session)?;
            let said = text_only(&question);
            let mut messages = system;
            messages.extend(lock(&session.state).history.iter().cloned());
            messages.push(object! { "role" => "user", "content" => question });
            let mut turn = Turn {
                started,
                messages,
                answer: String::new(),
                totals: Object::new(),
                last_round: Object::new(),
                stop_reason: "end_turn",
                first_token_ms: None,
                thought_seen: false,
                rounds: 0,
                tool_calls: 0,
                openui: Object::new(),
                memory: Object::new(),
            };
            let specs = self.specs()?;
            self.converse(&mut turn, session, &specs, &cancel, &changed_level)?;
            Ok((turn, said, plan, !specs.is_empty()))
        });
        let done = std::panic::catch_unwind(work).unwrap_or_else(|_| Err(Error::runtime("agent panicked")));
        let (turn, said, plan, has_tools) = match done {
            Ok(done) => done,
            // 会话照常能接着问
            Err(error) => {
                lock(&session.state).busy = false;
                return if cancel.is_set() {
                    self.result(request_id, object! { "stopReason" => "cancelled" })
                } else {
                    self.error(request_id, INTERNAL_ERROR, prefix(&error.full(), 1000))
                };
            }
        };
        let answer = strip(&turn.answer);
        {
            let history = &mut lock(&session.state).history;
            history.push(object! { "role" => "user", "content" => if said.is_empty() { "（图片）" } else { &said } });
            if !answer.is_empty() {
                history.push(object! { "role" => "assistant", "content" => answer });
            }
            keep_recent(history);
        }
        let usage = self.usage(&turn, answer, &level, plan, has_tools);
        let meta = object! { "retainpdf" => object! { "usage" => usage } };
        if !turn.totals.is_empty() {
            // 上下文占了多少：最后一轮的；各轮加起来的是花了多少，在 _meta 里
            let used = number(&turn.last_round, "input_tokens") + number(&turn.last_round, "output_tokens");
            self.update(session, object! {
                "sessionUpdate" => "usage_update", "used" => used, "size" => self.setup.context_size, "_meta" => meta.clone(),
            });
        }
        lock(&session.state).busy = false;
        self.result(request_id, object! { "stopReason" => turn.stop_reason, "_meta" => meta });
    }

    fn usage(&self, turn: &Turn, answer: &str, level: &str, plan: Object, has_tools: bool) -> Object {
        let mut usage = Object::new();
        usage.insert("model", &*self.setup.model);
        if let Some(thinking) = self.setup.thinking.as_ref().filter(|_| !level.is_empty()) {
            let thought = turn.thought_seen || number(&turn.totals, "reasoning_tokens") > 0 || answer.contains("<think>");
            let mut report = object! { "level" => level, "thought" => thought };
            // 档位是猜的、开了却没思考：提醒一句
            if thinking.guessed && !thought && turn.stop_reason == "end_turn" && !thinking.no_thinking.iter().any(|known| known == level) {
                extend_with(&mut report, "notice", THINKING_NOT_SEEN_NOTICE);
            }
            usage.insert("thinking_level", level);
            usage.insert("thinking", report);
        }
        usage.insert("elapsed_ms", milliseconds(turn.started));
        if let Some(ms) = turn.first_token_ms {
            usage.insert("first_token_ms", ms);
        }
        extend(&mut usage, &turn.totals);
        if has_tools {
            usage.insert("rounds", turn.rounds);
            usage.insert("tool_calls", turn.tool_calls);
            extend(&mut usage, &plan);
        }
        for (key, info) in [("openui", &turn.openui), ("memory", &turn.memory)] {
            if !info.is_empty() {
                usage.insert(key, info.clone());
            }
        }
        usage
    }

    /// 问模型、跑它调的工具，直到它不再调、额度用完或叫停。
    fn converse(self: &Arc<Self>, turn: &mut Turn, session: &Session, specs: &[Value], cancel: &Cancel, level: &str) -> Result<()> {
        let mut budget = Budget::new();
        while !cancel.is_set() {
            turn.rounds += 1;
            let more = !specs.is_empty() && turn.rounds <= MAX_TOTAL_ROUNDS && budget.any_left(&self.setup);
            // 工具说明照旧带着，对话里有工具来回
            let options = Options { tools: specs, tool_choice: if more { "auto" } else { "none" }, thinking_level: level };
            if let Some(last) = turn.messages.last_mut().filter(|last| !specs.is_empty() && !more && last["role"].as_str() == Some("tool")) {
                let text = format!("{}\n\n{FINAL_ROUND_NOTE}", last.text("content")?);
                extend_with(last, "content", text);
            }
            let (text, mut calls, native) = self.ask(turn, session, cancel, &options)?;
            if cancel.is_set() || calls.is_empty() || !more {
                break;
            }
            if !turn.answer.is_empty() && !turn.answer.ends_with('\n') {
                // 调工具前说的话和之后的回答之间空一行
                self.update(session, chunk("agent_message_chunk", "\n\n"));
                turn.answer += "\n\n";
            }
            for call in calls.iter_mut().skip(MAX_TOOL_CALLS_PER_ROUND) {
                call.refused = Some(format!("一轮最多调 {MAX_TOOL_CALLS_PER_ROUND} 个工具，这个没有执行；照已有的内容回答，或者下一轮再调。"));
            }
            budget.admit(&mut calls);
            let plain = |call: &Call| object! { "id" => call.id.clone(), "name" => &*call.name, "arguments" => call.arguments.clone() };
            turn.messages.push(object! {
                "role" => "assistant", "content" => text, "tool_calls" => calls.iter().map(plain).collect::<Value>(), "native" => native,
            });
            for call in &calls {
                if cancel.is_set() {
                    break;
                }
                turn.tool_calls += usize::from(call.refused.is_none());
                let result = self.run_tool(turn, session, cancel, call)?;
                note(turn, call, &result);
            }
        }
        if cancel.is_set() {
            turn.stop_reason = "cancelled";
        }
        Ok(())
    }

    /// 问一次：这一轮的正文、调的工具、要原样带回去的东西。
    fn ask(&self, turn: &mut Turn, session: &Session, cancel: &Cancel, options: &Options) -> Result<(String, Vec<Call>, Value)> {
        let (mut text, mut calls, mut native, mut usage) = (String::new(), Vec::new(), Value::Null, Object::new());
        let (started, first, seen, stop) = (turn.started, &mut turn.first_token_ms, &mut turn.thought_seen, &mut turn.stop_reason);
        let mut emit = |event: Event| {
            if cancel.is_set() {
                return;
            }
            match event {
                Event::Thought(more) | Event::Text(more) if more.is_empty() => {}
                Event::Thought(more) => {
                    first.get_or_insert_with(|| milliseconds(started));
                    *seen = true;
                    self.update(session, chunk("agent_thought_chunk", &more));
                }
                Event::Text(more) => {
                    first.get_or_insert_with(|| milliseconds(started));
                    *seen |= more.contains("<think>");
                    self.update(session, chunk("agent_message_chunk", &more));
                    text += &more;
                }
                Event::ToolCall(call) if py::truthy(&call["name"]) => calls.push(Call {
                    id: call["id"].clone(),
                    name: py::str(&call["name"]).into_owned(),
                    arguments: call["arguments"].clone(),
                    refused: None,
                }),
                Event::ToolCall(_) => {}
                Event::Native(value) => native = value,
                Event::Usage(more) => extend(&mut usage, &more),
                Event::Stop(reason) => *stop = reason,
            }
        };
        self.model.stream(&turn.messages, cancel, options, &mut emit)?;
        for (key, value) in usage.iter() {
            turn.totals.insert(key, number(&turn.totals, key) + value.as_i64().unwrap_or(0));
        }
        if !usage.is_empty() {
            turn.last_round = usage;
        }
        turn.answer += &text;
        Ok((text, calls, native))
    }

    /// 跑一个工具，前后各发一条更新，结果接进 `messages`。
    fn run_tool(self: &Arc<Self>, turn: &mut Turn, session: &Session, cancel: &Cancel, call: &Call) -> Result<ToolResult> {
        let id = match &*py::str_or_empty(&call.id) {
            "" => format!("call-{}", &random_hex()[..12]),
            id => id.to_owned(),
        };
        let name = &*call.name;
        let arguments = object_arguments(&call.arguments);
        let (title, kind) = match &arguments {
            Some(arguments) => self.describe(name, arguments)?,
            None => (name.into(), "other".into()),
        };
        self.update(session, object! {
            "sessionUpdate" => "tool_call", "toolCallId" => &*id, "title" => title, "kind" => kind, "status" => "in_progress",
            "rawInput" => arguments.clone().unwrap_or_else(|| Object::new().into()),
        });
        let result = match (&arguments, &call.refused) {
            (None, _) => Some(ToolResult {
                summary: "参数不对".into(),
                ..ToolResult::error("参数不是一个 JSON 对象，没有执行。按工具说明重新给参数。")
            }),
            (Some(_), Some(refused)) => {
                // 卡片上只写原因那半句
                let summary = refused.split(['：', '；']).next().unwrap_or_default();
                Some(ToolResult { summary: prefix(summary, 200).into(), ..ToolResult::error(&**refused) })
            }
            (Some(arguments), None) => self.call_tool(cancel, name, arguments)?,
        };
        let mut update = object! { "sessionUpdate" => "tool_call_update", "toolCallId" => &*id };
        let result = match result {
            None => {
                extend_with(&mut update, "status", "failed");
                extend_with(&mut update, "content", array![text_content("取消了")]);
                ToolResult { summary: String::new(), ..ToolResult::error("用户取消了。") }
            }
            Some(result) => {
                extend_with(&mut update, "status", if result.is_error { "failed" } else { "completed" });
                if !result.title.is_empty() {
                    extend_with(&mut update, "title", &*result.title);
                }
                let summary = if result.summary.is_empty() { prefix(&result.text, 200) } else { &result.summary };
                extend_with(&mut update, "content", array![text_content(summary)]);
                let mut meta: Object = [("round", turn.rounds)].into_iter().collect();
                extend(&mut meta, &result.meta);
                extend_with(&mut update, "_meta", object! { "retainpdf" => meta });
                result
            }
        };
        self.update(session, update);
        let images: Value = result.images.iter().map(|(mime, data)| object! { "mime_type" => &**mime, "data" => &**data }).collect();
        turn.messages.push(object! {
            "role" => "tool", "tool_call_id" => id, "name" => name, "content" => &*result.text, "images" => images, "is_error" => result.is_error,
        });
        Ok(result)
    }

    fn describe(&self, name: &str, arguments: &Value) -> Result<(String, String)> {
        match &self.setup {
            Setup { openui: Some(openui), .. } if openui.handles(name) => openui.describe(name, arguments),
            Setup { memory: Some(memory), .. } if memory.handles(name) => memory.describe(name, arguments),
            Setup { tools: Some(tools), .. } => tools.describe(name, arguments),
            _ => Ok((name.into(), "other".into())),
        }
    }

    /// 在旁边的线程里跑，叫停时不等它，是 `None`；它自己跑完就算了。
    fn call_tool(self: &Arc<Self>, cancel: &Cancel, name: &str, arguments: &Value) -> Result<Option<ToolResult>> {
        let (sender, receiver) = mpsc::channel();
        let (shared, tool, input) = (self.clone(), name.to_owned(), arguments.clone());
        std::thread::spawn(move || {
            let _ = sender.send(shared.execute(&tool, &input));
        });
        loop {
            let done = receiver.recv_timeout(Duration::from_millis(50));
            if cancel.is_set() {
                return Ok(None);
            }
            match done {
                Err(RecvTimeoutError::Timeout) => {}
                Err(RecvTimeoutError::Disconnected) => return Ok(Some(ToolResult { summary: String::new(), ..ToolResult::error("工具没有结果") })),
                Ok(Ok(result)) => return Ok(Some(result)),
                // 工具出错回给模型，不当 JSON-RPC 错误
                Ok(Err(error)) => {
                    let text = format!("工具出错：{}", error.full());
                    return Ok(Some(ToolResult { summary: "工具出错".into(), ..ToolResult::error(prefix(&text, 1000)) }));
                }
            }
        }
    }

    fn execute(&self, name: &str, arguments: &Value) -> Result<ToolResult> {
        match &self.setup {
            Setup { openui: Some(openui), .. } if openui.handles(name) => openui.run(name, arguments),
            Setup { memory: Some(memory), .. } if memory.handles(name) => memory.run(name, arguments),
            Setup { tools: Some(tools), .. } => tools.run(name, arguments),
            _ => {
                let names: Vec<String> = self.specs()?.iter().map(|spec| py::str(&spec["name"]).into_owned()).collect();
                let text = format!("没有工具 {name}；能用的是 {}。", names.join("、"));
                Ok(ToolResult { summary: prefix(&format!("没有工具 {name}"), 200).into(), ..ToolResult::error(text) })
            }
        }
    }
}

/// 参数是对象，或者写成字符串的对象。
fn object_arguments(arguments: &Value) -> Option<Value> {
    let arguments = match arguments.as_str() {
        Some("") => Object::new().into(),
        Some(text) => parse(text).ok()?,
        None => arguments.clone(),
    };
    arguments.as_object().is_some().then_some(arguments)
}

/// 互动块、记忆的工具记进用量：看模型会不会先取说明、能不能改对。
fn note(turn: &mut Turn, call: &Call, result: &ToolResult) {
    let done = usize::from(call.refused.is_none());
    let info = match &*call.name {
        SPEC_TOOL => {
            keep(&mut turn.openui, "spec_calls", done);
            if done > 0 {
                let mut sections = turn.openui.get("sections").and_then(Value::as_array).unwrap_or_default().to_vec();
                let arguments = object_arguments(&call.arguments).unwrap_or(Value::Null);
                sections.extend(wanted_sections(&arguments).iter().map(|item| Value::from(&*py::str(item))));
                turn.openui.insert("sections", sections);
            }
            &mut turn.openui
        }
        CHECK_TOOL => {
            keep(&mut turn.openui, "check_calls", done);
            if done > 0 && !result.text.starts_with("没问题") {
                keep(&mut turn.openui, "check_problems", 1);
            }
            &mut turn.openui
        }
        name @ (REMEMBER_TOOL | SEARCH_TOOL) => {
            if done > 0 {
                keep(&mut turn.memory, if name == REMEMBER_TOOL { "remember_calls" } else { "search_calls" }, 1);
                if name == REMEMBER_TOOL && !result.is_error {
                    keep(&mut turn.memory, "remembered", 1);
                }
            }
            &mut turn.memory
        }
        _ => return,
    };
    if done == 0 {
        keep(info, "refused", 1);
    }
}
