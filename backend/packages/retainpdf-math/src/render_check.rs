//! 公式能不能排进 PDF：交给排版引擎同一套 MathJax（`rpr-math-check.js`）试渲染。
//!
//! 引擎是常驻的 Node 子进程，一行一个 JSON。找不到 node、引擎没装依赖、子进程崩了或超时，
//! 都只记一次警告并关掉这项检查：它不能让翻译失败。`RETAIN_MATH_RENDER_CHECK=0` 关闭。
use crate::render_prep::prepare_formula_for_render;
use crate::spans::{compact_tex, formula_spans};
use retainpdf_json::{object, to_string, Style, Value};
use retainpdf_py::{str_or_empty, truthy, Error, Py, Result};
use std::collections::{HashMap, HashSet};
use std::io::{BufRead, BufReader, Write};
use std::path::{Path, PathBuf};
use std::process::{Child, ChildStdin, Command, Stdio};
use std::sync::mpsc::{channel, Receiver, RecvTimeoutError};
use std::sync::{LazyLock, Mutex, PoisonError};
use std::time::{Duration, Instant};

const CACHE_LIMIT: usize = 20000;

/// TeX（不含 `$`）和是不是行间公式。
pub type Formula = (String, bool);

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct RenderResult {
    pub tex: String,
    pub ok: bool,
    /// 渲染器的报错。
    pub error: String,
}

/// 能试渲染公式的一方。测试、以后换成进程内的渲染器都实现它。
pub trait FormulaRenderer: Sync {
    /// 每个公式的结果，顺序对应；用不了时是 `None`，调用方当作「没查」。
    fn check(&self, formulas: &[Formula]) -> Option<Vec<RenderResult>>;
}

/// 检查服务怎么启动。
#[derive(Clone, Debug)]
pub struct CheckCommand {
    pub program: PathBuf,
    pub args: Vec<String>,
    /// 在当前环境变量之外再加的。
    pub env: Vec<(String, String)>,
}

fn env(name: &str) -> String {
    std::env::var(name).unwrap_or_default().trim().to_owned()
}

impl CheckCommand {
    /// 引擎目录看 `RETAIN_RPR_ENGINE_DIR`，没设用源码仓库里的；Node 看 `RETAINPDF_NODE_BIN`（桌面端指向 Electron），再看 PATH。
    pub fn from_env() -> Result<Self> {
        let engine = match env("RETAIN_RPR_ENGINE_DIR") {
            dir if dir.is_empty() => Path::new(env!("CARGO_MANIFEST_DIR")).join("../../rendering-engine"),
            dir => match (dir.strip_prefix("~/"), std::env::var_os("HOME")) {
                (Some(rest), Some(home)) => Path::new(&home).join(rest),
                _ => dir.into(),
            },
        };
        let script = engine.join("engine").join("bin").join("rpr-math-check.js");
        if !script.is_file() {
            return Err(Error::runtime(format!("找不到公式检查服务 {}", script.display())));
        }
        if !engine.join("node_modules").join("mathjax-full").join("package.json").is_file() {
            return Err(Error::runtime(format!(
                "引擎缺运行时依赖 mathjax-full：在 {} 下运行 npm ci --omit=dev",
                engine.display()
            )));
        }
        let mut extra = Vec::new();
        let program = match env("RETAINPDF_NODE_BIN") {
            node if node.is_empty() => node_in_path().ok_or_else(|| Error::runtime("找不到 node"))?,
            node if !Path::new(&node).is_file() => {
                return Err(Error::runtime(format!("RETAINPDF_NODE_BIN 指向的文件不存在：{node}")));
            }
            node => {
                if std::env::var_os("ELECTRON_RUN_AS_NODE").is_none() {
                    extra.push(("ELECTRON_RUN_AS_NODE".into(), "1".into()));
                }
                node.into()
            }
        };
        Ok(Self { program, args: vec![script.to_string_lossy().into_owned()], env: extra })
    }
}

fn node_in_path() -> Option<PathBuf> {
    let name = if cfg!(windows) { "node.exe" } else { "node" };
    std::env::split_paths(&std::env::var_os("PATH")?).map(|dir| dir.join(name)).find(|file| is_executable(file))
}

#[cfg(unix)]
fn is_executable(file: &Path) -> bool {
    use std::os::unix::fs::PermissionsExt;
    file.metadata().is_ok_and(|meta| meta.is_file() && meta.permissions().mode() & 0o111 != 0)
}

#[cfg(not(unix))]
fn is_executable(file: &Path) -> bool {
    file.is_file()
}

/// 起好了的检查服务。
struct Service {
    child: Child,
    input: ChildStdin,
    /// 另一个线程逐行读出来的；子进程退出后通道关闭。
    lines: Receiver<String>,
}

impl Service {
    fn start(command: &CheckCommand) -> Result<Self> {
        let mut child = Command::new(&command.program)
            .args(&command.args)
            .envs(command.env.iter().map(|(name, value)| (name, value)))
            .stdin(Stdio::piped())
            .stdout(Stdio::piped())
            .stderr(Stdio::null())
            .spawn()
            .map_err(|error| Error::os(&error, &command.program))?;
        let (Some(input), Some(output)) = (child.stdin.take(), child.stdout.take()) else {
            return Err(Error::runtime("检查服务意外退出"));
        };
        let (sender, lines) = channel();
        std::thread::spawn(move || {
            for line in BufReader::new(output).lines().map_while(std::result::Result::ok) {
                if sender.send(line).is_err() {
                    break;
                }
            }
        });
        Ok(Self { child, input, lines })
    }

    fn next(&self, timeout: Duration) -> Result<Value> {
        let line = self.lines.recv_timeout(timeout).map_err(|error| match error {
            RecvTimeoutError::Timeout => Error::runtime(format!("检查服务 {:.0}s 没有回应", timeout.as_secs_f64())),
            RecvTimeoutError::Disconnected => Error::runtime("检查服务意外退出"),
        })?;
        Ok(retainpdf_json::parse(&line)?)
    }

    /// 关掉输入让它自己退，两秒还不退就杀。
    fn stop(self) {
        let Self { mut child, input, .. } = self;
        drop(input);
        let deadline = Instant::now() + Duration::from_secs(2);
        while Instant::now() < deadline {
            if !matches!(child.try_wait(), Ok(None)) {
                return;
            }
            std::thread::sleep(Duration::from_millis(10));
        }
        _ = child.kill();
        _ = child.wait();
    }
}

#[derive(Default)]
struct State {
    service: Option<Service>,
    next_id: i64,
    /// 结果和最近一次用到是第几次。
    cache: HashMap<Formula, (RenderResult, u64)>,
    uses: u64,
    disabled: Option<String>,
}

/// 常驻的检查服务。多个线程可以共用；第一次要问的时候才起子进程。
pub struct NodeRenderer {
    /// 没给就用 [`CheckCommand::from_env`]。
    command: Option<CheckCommand>,
    pub ready_timeout: Duration,
    pub reply_timeout: Duration,
    state: Mutex<State>,
}

impl NodeRenderer {
    pub fn new(command: Option<CheckCommand>) -> Self {
        Self {
            command,
            ready_timeout: Duration::from_secs(30),
            reply_timeout: Duration::from_secs(20),
            state: Mutex::default(),
        }
    }

    /// 进程里共用的那一个。进程退出时子进程读到输入结束，自己退。
    pub fn shared() -> &'static Self {
        static SHARED: LazyLock<NodeRenderer> = LazyLock::new(|| NodeRenderer::new(None));
        &SHARED
    }

    /// 为什么关掉了；没关是 `None`。
    pub fn disabled_reason(&self) -> Option<String> {
        self.lock().disabled.clone()
    }

    fn lock(&self) -> std::sync::MutexGuard<'_, State> {
        self.state.lock().unwrap_or_else(PoisonError::into_inner)
    }

    fn ask(&self, state: &mut State, pending: Vec<Formula>) -> Result<()> {
        if state.service.as_mut().is_some_and(|service| !matches!(service.child.try_wait(), Ok(None))) {
            state.service = None;
        }
        if state.service.is_none() {
            let command = self.command.clone().map_or_else(CheckCommand::from_env, Ok)?;
            let service = state.service.insert(Service::start(&command)?);
            let ready = service.next(self.ready_timeout)?;
            if !truthy(ready.field("ready")?) {
                return Err(Error::runtime(format!("检查服务没有就绪：{}", retainpdf_py::repr(&ready))));
            }
        }
        let Some(service) = &mut state.service else { return Ok(()) };
        let first = state.next_id + 1;
        let mut request = String::new();
        for (tex, is_display) in &pending {
            state.next_id += 1;
            let line = object! { "id" => state.next_id, "tex" => tex.as_str(), "display" => *is_display };
            request += &to_string(&line, &Style::default());
            request.push('\n');
        }
        service.input.write_all(request.as_bytes())?;
        service.input.flush()?;
        for (id, formula) in (first..).zip(pending) {
            let reply = service.next(self.reply_timeout)?;
            let got = reply.field("id")?;
            if got.as_i64() != Some(id) {
                let got = retainpdf_py::str(got);
                return Err(Error::runtime(format!("检查服务回复错位：期待 {id}，收到 {got}")));
            }
            let result = RenderResult {
                tex: formula.0.clone(),
                ok: truthy(reply.field("ok")?),
                error: str_or_empty(reply.field("error")?).into_owned(),
            };
            state.cache.insert(formula, (result, 0));
        }
        Ok(())
    }
}

impl FormulaRenderer for NodeRenderer {
    fn check(&self, formulas: &[Formula]) -> Option<Vec<RenderResult>> {
        if env("RETAIN_MATH_RENDER_CHECK") == "0" {
            return None;
        }
        let state = &mut *self.lock();
        if state.disabled.is_some() {
            return None;
        }
        let mut seen = HashSet::new();
        let new = formulas.iter().filter(|formula| !state.cache.contains_key(*formula) && seen.insert(*formula));
        let pending: Vec<Formula> = new.cloned().collect();
        if !pending.is_empty() {
            if let Err(error) = self.ask(state, pending) {
                let reason = if error.message.is_empty() { error.kind.into() } else { error.message };
                eprintln!("公式渲染检查已关闭：{reason}");
                state.disabled = Some(reason);
                if let Some(service) = state.service.take() {
                    service.stop();
                }
                return None;
            }
        }
        let mut results = Vec::with_capacity(formulas.len());
        for formula in formulas {
            state.uses += 1;
            let (result, used) = state.cache.get_mut(formula)?;
            *used = state.uses;
            results.push(result.clone());
        }
        if state.cache.len() > CACHE_LIMIT {
            let mut uses: Vec<u64> = state.cache.values().map(|(_, used)| *used).collect();
            uses.sort_unstable();
            let oldest = uses[uses.len() - CACHE_LIMIT];
            state.cache.retain(|_, (_, used)| *used >= oldest);
        }
        Some(results)
    }
}

impl Drop for NodeRenderer {
    fn drop(&mut self) {
        if let Some(service) = self.lock().service.take() {
            service.stop();
        }
    }
}

/// 改写以后真正要排的公式：（原样，改写后），去掉重复的。改写成普通文字的不用问。
fn prepared(text: &str) -> Result<Vec<(&str, Formula)>> {
    let (mut out, mut seen) = (Vec::new(), HashSet::new());
    for (tex, is_display) in formula_spans(text) {
        if !seen.insert((tex, is_display)) {
            continue;
        }
        let (rendered, is_math) = prepare_formula_for_render(tex, is_display)?;
        if is_math {
            out.push((tex, (rendered, is_display)));
        }
    }
    Ok(out)
}

/// 译文里排不出来、而且不是原文带来的公式；`tex` 是模型写的原样。渲染器用不了时是 `None`。
pub fn unrenderable_formulas(
    source: &str, translated: &str, renderer: &dyn FormulaRenderer,
) -> Result<Option<Vec<RenderResult>>> {
    let translated = prepared(translated)?;
    if translated.is_empty() {
        return Ok(Some(Vec::new()));
    }
    let source = prepared(source)?;
    let mut seen = HashSet::new();
    let all = translated.iter().chain(&source).map(|(_, formula)| formula);
    let keys: Vec<Formula> = all.filter(|formula| seen.insert(*formula)).cloned().collect();
    let Some(results) = renderer.check(&keys) else { return Ok(None) };
    let errors: HashMap<&Formula, String> =
        keys.iter().zip(results).filter(|(_, result)| !result.ok).map(|(key, result)| (key, result.error)).collect();
    let known: HashSet<String> =
        source.iter().filter(|(_, key)| errors.contains_key(key)).map(|(_, key)| compact_tex(&key.0)).collect();
    let blamed = translated.iter().filter_map(|(tex, key)| {
        let error = errors.get(key).filter(|_| !known.contains(&compact_tex(&key.0)))?;
        Some(RenderResult { tex: (*tex).into(), ok: false, error: error.clone() })
    });
    Ok(Some(blamed.collect()))
}
