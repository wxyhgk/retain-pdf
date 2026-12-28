//! 入口：配置和密钥都经环境变量给（`RETAIN_ASK_*`、`RETAIN_OPENUI_*`、`RETAINPDF_CONTROL_SESSION`），和 Python 版同名。
use crate::control::{ControlBook, ControlClient};
use crate::http::Http;
use crate::memory::{MemoryTools, Place};
use crate::openui::OpenUiTools;
use crate::py::{self, strip};
use crate::server::{Agent, Setup};
use crate::stream::{thinking_options, Connection, ModelClient};
use crate::summarize::{summarize, INPUT_ERROR};
use crate::tools::{BookTools, Tools};
use crate::{thinking_choice, thinking_probe, Error, Result};
use retainpdf_json::{object, parse, to_string, Style, Value};
use std::collections::BTreeMap;
use std::io::{Read, Write};
use std::sync::Arc;

/// 环境变量，整份：起 openui 检查器时也原样传下去。
pub type Env = BTreeMap<String, String>;

fn get(env: &Env, key: &str) -> String {
    strip(env.get(key).map_or("", String::as_str)).to_owned()
}

fn connection(env: &Env) -> Result<Connection> {
    let connection = Connection {
        model: get(env, "RETAIN_ASK_MODEL"),
        base_url: get(env, "RETAIN_ASK_BASE_URL"),
        protocol: get(env, "RETAIN_ASK_API_PROTOCOL"),
        thinking: get(env, "RETAIN_ASK_THINKING"),
        api_key: get(env, "RETAIN_ASK_API_KEY"),
    };
    if connection.model.is_empty() || connection.api_key.is_empty() {
        return Err(Error::runtime("RETAIN_ASK_MODEL and RETAIN_ASK_API_KEY are required"));
    }
    Ok(connection)
}

fn cache_system(env: &Env) -> bool {
    !matches!(&*get(env, "RETAIN_TRANSLATION_PROMPT_CACHE").to_lowercase(), "0" | "off" | "false" | "no")
}

/// ACP 服务端：一直答到 `input` 关了为止。`output` 只写协议消息。
///
/// 起来时先问一次服务商有哪些思考档位（最多几秒，有缓存），再开始读。
pub fn run(input: impl Read, output: impl Write + Send + 'static, env: &Env, http: Arc<dyn Http>) -> Result<()> {
    let connection = connection(env)?;
    // 上次选的思考档位记在桥给的文件里，下次默认它
    let choice_file = get(env, "RETAIN_ASK_THINKING_FILE");
    let choice_key = thinking_choice::connection_key(&connection.protocol, &connection.base_url, &connection.model);
    let remembered = thinking_choice::load(&choice_file, &choice_key);
    let menu = connection.resolve_menu(&*http, &thinking_probe::cache_path(&choice_file));
    let thinking = menu.as_ref().map(|menu| thinking_options(menu, &connection.thinking, &remembered));

    let window = env.get("RETAIN_ASK_CONTEXT_WINDOW").map_or("", String::as_str);
    let window = if window.is_empty() { 0 } else { py::int(&window.into())?.as_i64().unwrap_or(0) };
    let context_size = match (window, &*connection.protocol) {
        (0, "anthropic") => 200_000,
        (0, _) => 128_000,
        (window, _) => window,
    };

    let (backend, key) = (get(env, "RETAIN_ASK_BACKEND_URL"), get(env, "RETAIN_ASK_BACKEND_KEY"));
    let place = Place {
        conversation_id: get(env, "RETAIN_ASK_CONVERSATION_ID"),
        document_id: get(env, "RETAIN_ASK_DOCUMENT_ID"),
        job_id: get(env, "RETAIN_ASK_JOB_ID"),
    };
    let book = BookTools::connect(http.clone(), &place.job_id, &place.document_id, &backend, &key);
    let memory = MemoryTools::connect(http.clone(), &backend, &key, place);
    let control = ControlClient::connect(http.clone(), &backend, &key, &get(env, "RETAINPDF_CONTROL_SESSION")).map(Arc::new);
    let (tools, memory) = match control {
        Some(control) => {
            let memory = memory.map(|memory| memory.controlled(control.clone()));
            (Some(Arc::new(ControlBook::new(control, book)) as Arc<dyn Tools>), memory)
        }
        None => (book.map(|book| Arc::new(book) as Arc<dyn Tools>), memory),
    };

    let model = connection.model.clone();
    let mut client = ModelClient::new(http, connection, menu, &remembered);
    client.cache_system = cache_system(env);
    let remember = move |level: &str| thinking_choice::remember(&choice_file, &choice_key, level);
    let keeps = !get(env, "RETAIN_ASK_THINKING_FILE").is_empty();
    let setup = Setup {
        model,
        context_size,
        tools,
        openui: OpenUiTools::from_env(env),
        memory,
        thinking,
        remember_thinking: keeps.then(|| Box::new(remember) as _),
    };
    Agent::new(Arc::new(client), output, setup).serve(input);
    Ok(())
}

/// `summarize` 子命令：`input` 一个 JSON，`output` 一行 JSON，`{"summary", "usage"}` 或 `{"error"}`。返回成没成。
pub fn run_summarize(mut input: impl Read, mut output: impl Write, env: &Env, http: Arc<dyn Http>) -> Result<bool> {
    let connection = connection(env)?;
    let menu = connection.known_menu();
    let mut client = ModelClient::new(http, connection, menu, "");
    client.cache_system = cache_system(env);
    let mut work = || -> Result<Value> {
        let mut text = Vec::new();
        input.read_to_end(&mut text).map_err(py::Error::from)?;
        let text = String::from_utf8_lossy(&text);
        let request = parse(if text.is_empty() { "{}" } else { &text })?;
        if request.as_object().is_none() {
            return Err(Error::new(INPUT_ERROR, "stdin must be a JSON object"));
        }
        summarize(&request, &client)
    };
    let (reply, done) = match work() {
        Ok(reply) => (reply, true),
        Err(error) if matches!(error.kind, INPUT_ERROR | "JSONDecodeError") => (object! { "error" => error.message }, false),
        Err(error) => (object! { "error" => error.full() }, false),
    };
    let line = to_string(&reply, &Style::utf8(None)) + "\n";
    output.write_all(line.as_bytes()).and_then(|()| output.flush()).map_err(py::Error::from)?;
    Ok(done)
}
