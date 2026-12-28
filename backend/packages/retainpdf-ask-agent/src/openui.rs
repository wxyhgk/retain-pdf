//! 回答里的互动块（OpenUI）：分层提示词和两个工具。
//!
//! 说明文件由前端从组件库生成（仓库根的 `contracts/openui/`），`intro` 接在系统提示词后面，`openui_spec` 按编号取其余几段；
//! `openui_check` 起 Node 跑 `backend/openui-check`：标准输入进程序，标准输出一行 JSON。
//! 给模型的话和 pi 扩展的 `openui.ts`、命令行的 `mcp_openui.rs` 一字一样，改一处三处都改。
use crate::py::{self, prefix, strip, Py};
use crate::run::Env;
use crate::tools::{specs, ToolResult};
use crate::Result;
use retainpdf_json::{parse, Value};
use std::io::{Read, Write};
use std::path::Path;
use std::process::{Child, Command, ExitStatus, Stdio};
use std::sync::mpsc::{self, RecvTimeoutError};
use std::time::{Duration, Instant};

pub const SPEC_TOOL: &str = "openui_spec";
pub const CHECK_TOOL: &str = "openui_check";
/// 一问最多取几次说明、检查几次。
pub const SPEC_CALLS_PER_TURN: usize = 2;
pub const CHECK_CALLS_PER_TURN: usize = 3;
/// 和 openui-check 的 `lib/check.mjs` 一样。
const MAX_PROGRAM_CHARS: usize = 40_000;
const CHECK_TIMEOUT: Duration = Duration::from_secs(15);
const MAX_OUTPUT_BYTES: usize = 256 * 1024;
const UNAVAILABLE_HINT: &str = "这次没法检查：照 openui_spec 取的说明仔细写，写简单些；或者不写互动块，用文字回答。";

/// 检查器没回结果。
#[derive(Debug)]
pub enum CheckError {
    Timeout,
    /// `[Errno 2] No such file or directory: '/no/node'`
    Start(String),
}

/// 程序 → 退出码、标准输出。换成假的就能测。
pub type Runner = Box<dyn Fn(&str) -> std::result::Result<(i32, Vec<u8>), CheckError> + Send + Sync>;

pub struct OpenUiTools {
    pub intro: String,
    /// `{"id", "summary", "tokens", "text"}`
    sections: Vec<Value>,
    runner: std::result::Result<Runner, String>,
}

/// 读说明文件；读不了、不是第一版的样子是 `None`，照常回答、不开互动块。
fn load_prompt(path: &str) -> Option<(String, Vec<Value>)> {
    let payload = parse(&std::fs::read_to_string(path).ok()?).ok()?;
    if payload.as_object().is_none() || !py::eq(&payload["version"], &1.into()) {
        return None;
    }
    let intro = payload.trimmed("intro").ok()?;
    let sections = payload.children("sections").ok()?;
    let usable = |section: &&Value| section.as_object().is_some() && py::truthy(&section["id"]) && section["text"].as_str().is_some();
    let sections: Vec<Value> = sections.iter().filter(usable).cloned().collect();
    (!intro.is_empty() && !sections.is_empty()).then_some((intro, sections))
}

fn ticked<'a>(ids: impl IntoIterator<Item = &'a str>) -> String {
    let ids: Vec<String> = ids.into_iter().map(|id| format!("`{id}`")).collect();
    ids.join("、")
}

/// `shutil.which`
fn which(name: &str, path: &str) -> Option<String> {
    let names: &[&str] = if cfg!(windows) { &[".exe", ".cmd", ".bat"] } else { &[""] };
    std::env::split_paths(path)
        .flat_map(|folder| names.iter().map(move |suffix| folder.join(format!("{name}{suffix}"))))
        .find(|file| is_executable(file))
        .map(|file| file.to_string_lossy().into_owned())
}

fn is_executable(file: &Path) -> bool {
    let Ok(meta) = std::fs::metadata(file) else { return false };
    #[cfg(unix)]
    let runs = std::os::unix::fs::PermissionsExt::mode(&meta.permissions()) & 0o111 != 0;
    #[cfg(not(unix))]
    let runs = true;
    meta.is_file() && runs
}

/// 退出码；被信号杀掉的是负的信号编号。
fn exit_code(status: ExitStatus) -> i32 {
    #[cfg(unix)]
    if let Some(signal) = std::os::unix::process::ExitStatusExt::signal(&status) {
        return -signal;
    }
    status.code().unwrap_or(-1)
}

fn wait_until(child: &mut Child, deadline: Instant) -> std::io::Result<Option<ExitStatus>> {
    loop {
        match child.try_wait()? {
            None if Instant::now() < deadline => std::thread::sleep(Duration::from_millis(5)),
            status => return Ok(status),
        }
    }
}

/// `node <script> --library <library>`。环境变量用 `env`，另关掉 lang-core 的遥测；桌面版的 node 可能是 Electron 本体，
/// 要 `ELECTRON_RUN_AS_NODE` 才按 node 跑。
pub fn node_runner(node: String, script: String, library: String, env: Env, timeout: Duration) -> Runner {
    Box::new(move |program| {
        let mut child = Command::new(&node)
            .args([&script, "--library", &library])
            .env_clear()
            .envs(env.iter().filter(|(key, _)| *key != "OPENUI_RUNTIME_TELEMETRY_ENABLED"))
            .envs([("OPENUI_TELEMETRY_DISABLED", "1"), ("DO_NOT_TRACK", "1"), ("ELECTRON_RUN_AS_NODE", "1")])
            .stdin(Stdio::piped())
            .stdout(Stdio::piped())
            .stderr(Stdio::null())
            .spawn()
            .map_err(|error| CheckError::Start(format!("{}: {}", py::Error::from(error), py::str_repr(&node))))?;
        let deadline = Instant::now() + timeout;
        let (Some(mut stdin), Some(stdout)) = (child.stdin.take(), child.stdout.take()) else { return Err(CheckError::Timeout) };
        let program = program.to_owned();
        std::thread::spawn(move || stdin.write_all(program.as_bytes()));
        let (sender, receiver) = mpsc::channel();
        std::thread::spawn(move || {
            let mut output = Vec::new();
            let _ = stdout.take(MAX_OUTPUT_BYTES as u64 + 1).read_to_end(&mut output);
            let _ = sender.send(output);
        });
        let output = match receiver.recv_timeout(timeout) {
            Ok(output) if output.len() <= MAX_OUTPUT_BYTES => Some(output),
            Ok(output) => {
                let _ = child.kill();
                Some(output)
            }
            Err(RecvTimeoutError::Timeout | RecvTimeoutError::Disconnected) => None,
        };
        let status = match output {
            Some(_) => wait_until(&mut child, deadline).unwrap_or_default(),
            None => None,
        };
        match (status, output) {
            (Some(status), Some(output)) => Ok((exit_code(status), output)),
            _ => {
                let _ = child.kill();
                let _ = child.wait();
                Err(CheckError::Timeout)
            }
        }
    })
}

impl OpenUiTools {
    /// `runner` 是 `Err` 时检查器用不了，里面说为什么。说明文件读不了是 `None`。
    pub fn new(prompt_path: &str, runner: std::result::Result<Runner, String>) -> Option<Self> {
        let (intro, sections) = load_prompt(prompt_path)?;
        Some(Self { intro, sections, runner })
    }

    /// 按桥给的 `RETAIN_OPENUI_*`；没给 `RETAIN_OPENUI_NODE` 就找 PATH 上的 node。检查器缺东西时照样开，`openui_check` 回说明。
    pub fn from_env(env: &Env) -> Option<Self> {
        let get = |key: &str| strip(env.get(key).map_or("", String::as_str)).to_owned();
        let (library, script, mut node) = (get("RETAIN_OPENUI_LIBRARY"), get("RETAIN_OPENUI_CHECK"), get("RETAIN_OPENUI_NODE"));
        if node.is_empty() {
            node = which("node", env.get("PATH").map_or("", String::as_str)).unwrap_or_default();
        }
        let parts = [("组件库 ask-openui-library.v1.json", &library), ("openui-check", &script), ("Node.js", &node)];
        let missing: Vec<&str> = parts.iter().filter(|(_, path)| path.is_empty() || !Path::new(path).exists()).map(|(label, _)| *label).collect();
        let runner = if missing.is_empty() {
            Ok(node_runner(node, script, library, env.clone(), CHECK_TIMEOUT))
        } else {
            Err(format!("没找到 {}", missing.join("、")))
        };
        Self::new(&get("RETAIN_OPENUI_PROMPT"), runner)
    }

    pub fn specs(&self) -> Vec<Value> {
        specs("openui")
    }

    pub fn handles(&self, name: &str) -> bool {
        matches!(name, SPEC_TOOL | CHECK_TOOL)
    }

    pub fn describe(&self, name: &str, arguments: &Value) -> Result<(String, String)> {
        if name == CHECK_TOOL {
            return Ok(("检查互动块".into(), "other".into()));
        }
        let sections: Vec<String> = wanted_sections(arguments).iter().take(8).map(|item| py::str(item).into_owned()).collect();
        let sections = sections.join("、");
        Ok((format!("取互动块说明：{}", if sections.is_empty() { "（空）" } else { &sections }), "read".into()))
    }

    pub fn run(&self, name: &str, arguments: &Value) -> Result<ToolResult> {
        match name {
            SPEC_TOOL => self.spec(arguments),
            _ => self.check(&arguments["program"]),
        }
    }

    fn catalog(&self) -> Result<String> {
        let line = |section: &Value| -> Result<String> {
            let tokens = section.text("tokens")?;
            let tokens = if tokens.is_empty() { "?".into() } else { tokens };
            Ok(format!("- `{}`：{}（约 {tokens} token）", py::str(&section["id"]), section.text("summary")?))
        };
        Ok(self.sections.iter().map(line).collect::<Result<Vec<_>>>()?.join("\n"))
    }

    fn spec(&self, arguments: &Value) -> Result<ToolResult> {
        let raw = wanted_sections(arguments);
        if raw.is_empty() || raw.iter().any(|item| item.as_str().is_none()) {
            return Ok(ToolResult::error(format!("sections 要是段的 id 列表（字符串）。可取的段：\n{}", self.catalog()?)));
        }
        let mut wanted: Vec<&str> = Vec::new();
        for key in raw.iter().filter_map(Value::as_str).map(strip) {
            if !key.is_empty() && !wanted.contains(&key) {
                wanted.push(key);
            }
        }
        let ids: Vec<_> = self.sections.iter().map(|section| py::str(&section["id"])).collect();
        let find = |key: &str| ids.iter().rposition(|id| id == key).map(|at| &self.sections[at]);
        let (known, unknown): (Vec<&str>, Vec<&str>) = wanted.iter().partition(|key| find(key).is_some());
        if known.is_empty() {
            let unknown = if unknown.is_empty() { "（空）".into() } else { ticked(unknown) };
            let text = format!("不认识的段：{unknown}。可取的段：\n{}", self.catalog()?);
            return Ok(ToolResult { summary: "不认识的段".into(), ..ToolResult::error(text) });
        }
        let (mut texts, mut tokens) = (Vec::new(), 0);
        for section in known.iter().filter_map(|key| find(key)) {
            texts.push(strip(section["text"].as_str().unwrap_or_default()));
            tokens += crate::wire::count(&section["tokens"])?;
        }
        let mut text = texts.join("\n\n");
        if !unknown.is_empty() {
            let all = ticked(ids.iter().map(|id| &**id));
            text += &format!("\n\n（不认识的段：{}，没有取。可取的段：{all}。）", ticked(unknown));
        }
        Ok(ToolResult::ok(text, format!("{}（约 {tokens} token）", known.join("、"))))
    }

    fn check(&self, program: &Value) -> Result<ToolResult> {
        let refuse = |text: String| Ok(ToolResult::error(text));
        let Some(program) = program.as_str().filter(|program| !strip(program).is_empty()) else {
            return refuse("program 要是一段 OpenUI Lang 程序（代码块里面的，不带 ``` 围栏）。".into());
        };
        let count = program.chars().count();
        if count > MAX_PROGRAM_CHARS {
            return refuse(format!("程序太长（{count} 字符，最多 {MAX_PROGRAM_CHARS}）：互动块要小，拆小或删掉用不到的部分。"));
        }
        let runner = match &self.runner {
            Ok(runner) => runner,
            Err(reason) => return refuse(format!("检查器用不了（{reason}）。{UNAVAILABLE_HINT}")),
        };
        let (code, output) = match runner(program) {
            Ok(done) => done,
            Err(CheckError::Timeout) => return refuse(format!("检查超时（{} 秒）。{UNAVAILABLE_HINT}", CHECK_TIMEOUT.as_secs())),
            Err(CheckError::Start(error)) => {
                return refuse(format!("检查器起不来（Node.js：{error}）。{UNAVAILABLE_HINT}"));
            }
        };
        if output.len() > MAX_OUTPUT_BYTES {
            return refuse(format!("检查器的输出太大（超过 {MAX_OUTPUT_BYTES} 字节）。{UNAVAILABLE_HINT}"));
        }
        let last = std::str::from_utf8(&output).ok().and_then(|text| py::lines(strip(text)).last());
        let payload = match last.map(parse) {
            Some(Ok(payload)) => payload,
            _ => return refuse(format!("检查器没有回结果（退出码 {code}）。{UNAVAILABLE_HINT}")),
        };
        if payload.as_object().is_none() {
            return refuse(format!("检查器回的不是结果（退出码 {code}）。{UNAVAILABLE_HINT}"));
        }
        if py::truthy(&payload["fatal"]) {
            return refuse(format!("检查器用不了：{}。{UNAVAILABLE_HINT}", prefix(&py::str(&payload["fatal"]), 500)));
        }
        let ok = py::truthy(&payload["ok"]);
        let text = payload.text("text")?;
        let text = match (&*text, ok) {
            ("", true) => "没问题。",
            ("", false) => "有问题，但检查器没说是什么。",
            (text, _) => text,
        };
        if ok {
            return Ok(ToolResult::ok(text, "没问题"));
        }
        // 检查出了问题不算工具出错，问题在 text 里
        let errors = payload["errors"].as_array().unwrap_or_default();
        let mut codes: Vec<String> = Vec::new();
        for error in errors.iter().filter(|error| error.as_object().is_some()) {
            let code = py::str(&error["code"]).into_owned();
            if !codes.contains(&code) {
                codes.push(code);
            }
        }
        let summary = format!("{} 处问题：{}", errors.len(), codes.join("、"));
        Ok(ToolResult::ok(text, prefix(&summary, 200)))
    }
}

/// 只给一段时可以直接写字符串。
pub(crate) fn wanted_sections(arguments: &Value) -> &[Value] {
    match &arguments["sections"] {
        Value::Array(sections) => sections,
        section @ Value::String(_) => std::slice::from_ref(section),
        _ => &[],
    }
}
