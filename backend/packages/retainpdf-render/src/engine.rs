//! 起排版引擎（`backend/rendering-engine`，Node 写的）：`node <引擎>/engine/bin/rpr-fit.js --input … --out-dir …`；
//! 表格用 `rpr-table.js`，写法一样。
//!
//! 成功时引擎在输出目录留下 `overlay.pdf`、`report.json`，退出码 0；失败时标准错误最后一行是 `{"error": "…"}`。

use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};
use std::time::{Duration, Instant};

use retainpdf_json::{parse, Value};
use retainpdf_py::Py;
use retainpdf_stage_base::paths::root_dir;

/// 引擎要的最低 Node 版本。
const MIN_NODE: [u64; 3] = [22, 8, 0];
/// 引擎排版用的 npm 包：公式、字体。
const NODE_PACKAGES: [&str; 2] = ["mathjax-full", "fontkit"];
const DEFAULT_TIMEOUT: u64 = 1800;
const TABLE_TIMEOUT: u64 = 300;
/// 译文 PDF 的正文用细一号的思源宋体：阅读器的字体平滑会加粗，常规体看着比网页上粗（2026-11-28 用户看样张定的）。
const DEFAULT_WEIGHT: u32 = 300;
const REGULAR: u32 = 400;

/// 引擎用不了、没排成。`code` 是写进任务摘要的短原因。
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Failure {
    pub code: &'static str,
    pub message: String,
}

impl Failure {
    pub fn new(code: &'static str, message: impl Into<String>) -> Self {
        Self { code, message: message.into() }
    }

    /// 是这台机器的事（引擎没装齐、Node 起不来），原样再排还是一样。
    pub fn is_unavailable(&self) -> bool {
        self.code.starts_with("node_") || matches!(self.code, "engine_not_installed" | "engine_dependencies_missing" | "engine_not_runnable")
    }
}

impl std::fmt::Display for Failure {
    fn fmt(&self, out: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        out.write_str(&self.message)
    }
}

impl std::error::Error for Failure {}

/// 引擎在哪、用哪个 Node、字体在哪些目录。
#[derive(Debug, Clone)]
pub struct Engine {
    dir: PathBuf,
    node: PathBuf,
    /// Node 是 Electron 扮的。
    is_electron: bool,
    pub node_version: String,
    /// 版本号，知道上游提交的带上，如 `0.4.1+1a2b3c4d5e6f`。
    pub version: String,
    pub fonts: Vec<PathBuf>,
}

/// 排好的译文层。
#[derive(Debug)]
pub struct Run {
    pub overlay: PathBuf,
    /// 每块字排在哪，阅读页照着画。
    pub layout: PathBuf,
    pub report: Value,
    pub seconds: f64,
}

fn env(name: &str) -> Option<String> {
    std::env::var(name).ok().map(|value| value.trim().to_owned()).filter(|value| !value.is_empty())
}

fn expand_home(path: &str) -> PathBuf {
    match (path.strip_prefix("~/"), std::env::var_os("HOME")) {
        (Some(rest), Some(home)) => Path::new(&home).join(rest),
        _ => path.into(),
    }
}

impl Engine {
    /// 引擎目录看 `RETAIN_RPR_ENGINE_DIR`，没设用仓库里的；Node 看 `RETAINPDF_NODE_BIN`（桌面端指向 Electron），再看 PATH。
    pub fn find() -> Result<Self, Failure> {
        let dir = env("RETAIN_RPR_ENGINE_DIR").map_or_else(|| root_dir().join("backend/rendering-engine"), |dir| expand_home(&dir));
        let entry = script(&dir, FIT);
        if !entry.is_file() {
            return Err(Failure::new("engine_not_installed", format!("找不到排版引擎 {}（RETAIN_RPR_ENGINE_DIR 没设时用仓库里的 backend/rendering-engine）", entry.display())));
        }
        let missing: Vec<&str> = NODE_PACKAGES.into_iter().filter(|name| !dir.join("node_modules").join(name).join("package.json").is_file()).collect();
        if !missing.is_empty() {
            return Err(Failure::new("engine_dependencies_missing", format!("排版引擎缺运行时依赖 {}：在 {} 下运行 npm ci --omit=dev", missing.join(", "), dir.display())));
        }
        let (node, is_electron) = find_node()?;
        let mut engine = Self { version: version(&dir), dir, node, is_electron, node_version: String::new(), fonts: font_dirs() };
        engine.node_version = engine.ask_node_version()?;
        Ok(engine)
    }

    fn node(&self) -> Command {
        let mut command = Command::new(&self.node);
        if self.is_electron && std::env::var_os("ELECTRON_RUN_AS_NODE").is_none() {
            command.env("ELECTRON_RUN_AS_NODE", "1");
        }
        command
    }

    fn ask_node_version(&self) -> Result<String, Failure> {
        let broken = |why: String| Failure::new("node_not_runnable", format!("node 无法运行：{why}"));
        let mut command = self.node();
        command.args(["-p", "process.versions.node"]);
        let out = output(command, Duration::from_secs(30)).map_err(broken)?;
        if out.code != Some(0) {
            return Err(broken(tail(&out.stderr, 500).to_owned()));
        }
        let text = out.stdout.trim().to_owned();
        let parts: Vec<u64> = text.split('.').map_while(|part| part.parse().ok()).collect();
        if parts.len() < 3 {
            return Err(Failure::new("node_version_unknown", format!("读不出 node 版本：{text:?}")));
        }
        if parts[..3] < MIN_NODE[..] {
            return Err(Failure::new("node_too_old", format!("node {text} 太旧，排版引擎要 {} 以上", MIN_NODE.map(|part| part.to_string()).join("."))));
        }
        Ok(text)
    }

    /// 引擎自带的后备字体也算在内的字体目录。
    pub fn all_fonts(&self) -> Vec<PathBuf> {
        self.fonts.iter().cloned().chain([self.dir.join("engine/data/fonts/fallback")]).collect()
    }

    /// 正文用多粗的字：细体的字体文件、引擎里它的字宽表有一样没有，就用常规体（桌面版的字体是按需下载的）。
    fn weight(&self) -> u32 {
        let weight = env("RETAIN_RPR_PDF_FONT_WEIGHT").and_then(|raw| raw.parse().ok()).unwrap_or(DEFAULT_WEIGHT);
        let widths = self.dir.join(format!("engine/data/fonts/source-han-serif-sc-w{weight}.json"));
        let font = format!("RetainPDFSerifSC-W{weight}.otf");
        if widths.is_file() && self.fonts.iter().any(|dir| dir.join(&font).is_file()) { weight } else { REGULAR }
    }

    /// 按文件名在字体目录里找。
    pub fn font_file(&self, name: &str) -> Option<PathBuf> {
        self.all_fonts().iter().find_map(|dir| find_file(dir, name))
    }

    /// 正文用的那个字体文件。
    pub fn body_font(&self) -> Option<PathBuf> {
        let light = (self.weight() != REGULAR).then(|| format!("RetainPDFSerifSC-W{}.otf", self.weight()));
        let find = |name: &str| self.fonts.iter().find_map(|dir| find_file(dir, name));
        light.and_then(|name| find(&name)).or_else(|| find(REGULAR_FONT))
    }

    /// 排正文。
    pub fn run(&self, input: &Path, out_dir: &Path) -> Result<Run, Failure> {
        let seconds = env("RETAIN_RPR_ENGINE_TIMEOUT_SECONDS").and_then(|raw| raw.parse().ok()).unwrap_or(DEFAULT_TIMEOUT).max(1);
        self.start(FIT, &["--output", "pdf"], input, out_dir, seconds)
    }

    /// 排表格，一张表一页。
    pub fn run_tables(&self, input: &Path, out_dir: &Path) -> Result<Run, Failure> {
        self.start("rpr-table.js", &[], input, out_dir, TABLE_TIMEOUT)
    }

    fn start(&self, name: &str, options: &[&str], input: &Path, out_dir: &Path, seconds: u64) -> Result<Run, Failure> {
        let unusable = |error: std::io::Error| Failure::new("engine_not_runnable", format!("排版引擎无法启动：{error}"));
        std::fs::create_dir_all(out_dir).map_err(unusable)?;
        let mut command = self.node();
        command.arg(script(&self.dir, name)).arg("--input").arg(input).arg("--out-dir").arg(out_dir).args(options).current_dir(out_dir);
        for dir in &self.fonts {
            command.arg("--font-path").arg(dir);
        }
        match self.weight() {
            REGULAR => {}
            weight => _ = command.args(["--pdf-font-weight", &weight.to_string()]),
        }
        let started = Instant::now();
        let out = output(command, Duration::from_secs(seconds)).map_err(|why| Failure::new("engine_not_runnable", format!("排版引擎无法启动：{why}")))?;
        let elapsed = started.elapsed().as_secs_f64();
        match out.code {
            Some(0) => {}
            None if out.is_timeout => return Err(Failure::new("engine_timeout", format!("排版引擎超时（{seconds} 秒）"))),
            // 桌面版的字体是按需下载的，没下好引擎只会报一句找不到字体。
            _ if self.body_font().is_none() => {
                return Err(Failure::new("fonts_missing", "没有思源宋体，可能还没下载好：检查网络，在设置里重新下载字体后再渲染"));
            }
            code => {
                let code = code.map_or_else(|| "被中断".to_owned(), |code| format!("退出码 {code}"));
                return Err(Failure::new("engine_error", format!("排版引擎失败（{code}）：{}", reason(&out.stderr))));
            }
        }
        let overlay = out_dir.join("overlay.pdf");
        if !overlay.metadata().is_ok_and(|file| file.is_file() && file.len() > 0) {
            return Err(Failure::new("engine_output_missing", format!("排版引擎没有产出 {}", overlay.display())));
        }
        let report = std::fs::read_to_string(out_dir.join("report.json")).map_err(|error| error.to_string()).and_then(|text| parse(&text).map_err(|error| error.to_string()));
        let report = report.map_err(|why| Failure::new("engine_report_invalid", format!("排版引擎的报告读不了：{why}")))?;
        if report.as_object().is_none() {
            return Err(Failure::new("engine_report_invalid", "排版引擎的报告不是 JSON 对象"));
        }
        if !out.stderr.trim().is_empty() {
            println!("rpr engine stderr: {}", tail(&out.stderr, 2000));
        }
        Ok(Run { overlay, layout: out_dir.join("layout.json"), report, seconds: elapsed })
    }
}

/// 目录里、再到子目录里找。
fn find_file(dir: &Path, name: &str) -> Option<PathBuf> {
    let file = dir.join(name);
    if file.is_file() {
        return Some(file);
    }
    let mut inside: Vec<PathBuf> = std::fs::read_dir(dir).ok()?.flatten().filter(|entry| entry.file_type().is_ok_and(|kind| kind.is_dir())).map(|entry| entry.path()).collect();
    inside.sort();
    inside.iter().find_map(|dir| find_file(dir, name))
}

/// 思源宋体常规体。
pub const REGULAR_FONT: &str = "SourceHanSerifSC-Regular.otf";

/// 它的字体文件；不起引擎也能找。
pub fn regular_font() -> Option<PathBuf> {
    font_dirs().iter().find_map(|dir| find_file(dir, REGULAR_FONT))
}

const FIT: &str = "rpr-fit.js";

fn script(dir: &Path, name: &str) -> PathBuf {
    dir.join("engine/bin").join(name)
}

/// Node 在哪，是不是桌面端拿 Electron 顶的（那样要带 `ELECTRON_RUN_AS_NODE`）。
pub fn find_node() -> Result<(PathBuf, bool), Failure> {
    match env("RETAINPDF_NODE_BIN") {
        Some(node) if Path::new(&node).is_file() => Ok((node.into(), true)),
        Some(node) => Err(Failure::new("node_not_found", format!("RETAINPDF_NODE_BIN 指向的文件不存在：{node}"))),
        None => node_in_path().map(|node| (node, false)).ok_or_else(|| Failure::new("node_not_found", "找不到 node（要 22.8 以上）；打包环境用 RETAINPDF_NODE_BIN 指定")),
    }
}

fn node_in_path() -> Option<PathBuf> {
    let name = if cfg!(windows) { "node.exe" } else { "node" };
    std::env::split_paths(&std::env::var_os("PATH")?).map(|dir| dir.join(name)).find(|file| file.is_file())
}

fn version(dir: &Path) -> String {
    let package = std::fs::read_to_string(dir.join("engine/package.json")).ok().and_then(|text| parse(&text).ok());
    let version = package.and_then(|package| Some(package.text("version").ok()?.into_owned())).unwrap_or_default();
    let upstream = std::fs::read_to_string(dir.join("UPSTREAM")).unwrap_or_default();
    let commit = upstream.lines().filter_map(|line| line.split_once('=')).filter(|(key, _)| key.trim() == "commit").next_back();
    match commit.map(|(_, commit)| commit.trim().chars().take(12).collect::<String>()) {
        Some(commit) if !commit.is_empty() && !version.is_empty() => format!("{version}+{commit}"),
        _ => version,
    }
}

// ── 字体目录 ────────────────────────────────────────────────────────────────

/// 先是 `RETAIN_PDF_FONTS_DIR` 写的，再是安装包、仓库里带的，再是后端首次启动下好的，最后是 `RETAIN_PDF_TYPST_FONT_DIRS`。
pub fn font_dirs() -> Vec<PathBuf> {
    let listed = |name: &str| -> Vec<PathBuf> {
        let raw = env(name).unwrap_or_default();
        let is_end = |char: char| matches!(char, ',' | ';') || char == ':' && cfg!(not(windows));
        raw.split(is_end).map(str::trim).filter(|part| !part.is_empty()).map(expand_home).collect()
    };
    let root = root_dir();
    let bundled = ["resources/fonts", "fonts", "services/fonts", "infra/fonts"].map(|dir| root.join(dir)).into_iter().find(|dir| dir.is_dir());
    let mut dirs: Vec<PathBuf> = Vec::new();
    let all = listed("RETAIN_PDF_FONTS_DIR").into_iter().chain([bundled.unwrap_or_else(|| root.join("fonts"))]).chain(downloaded("fonts").map(|(dir, _)| dir)).chain(listed("RETAIN_PDF_TYPST_FONT_DIRS"));
    for dir in all {
        if !dirs.contains(&dir) {
            dirs.push(dir);
        }
    }
    dirs
}

/// 后端下好、核对过的资源（`fonts`、`typst`）在哪，和 `<数据目录>/runtime-assets/current.json` 里它那一条。
pub fn downloaded(name: &str) -> Option<(PathBuf, Value)> {
    let root = env("RETAIN_PDF_RUNTIME_ASSETS_DIR").map(|dir| expand_home(&dir)).or_else(|| {
        let data = env("RUST_API_DATA_ROOT").or_else(|| env("RETAIN_PDF_DATA_ROOT"))?;
        Some(expand_home(&data).join("runtime-assets"))
    })?;
    let current = parse(&std::fs::read_to_string(root.join("current.json")).ok()?).ok()?;
    let entry = &current["assets"][name];
    let dir = entry["dir"].as_str()?.trim();
    let is_inside = !dir.is_empty() && Path::new(dir).components().all(|part| matches!(part, std::path::Component::Normal(_) | std::path::Component::CurDir));
    let dir = Some(root.join(dir)).filter(|dir| is_inside && dir.is_dir())?;
    Some((dir, entry.clone()))
}

// ── 子进程 ──────────────────────────────────────────────────────────────────

struct Output {
    /// 被信号结束、超时被我们结束的没有。
    code: Option<i32>,
    is_timeout: bool,
    stdout: String,
    stderr: String,
}

fn output(mut command: Command, timeout: Duration) -> Result<Output, String> {
    fn read(pipe: Option<impl std::io::Read + Send + 'static>) -> std::thread::JoinHandle<String> {
        std::thread::spawn(move || {
            let mut bytes = Vec::new();
            _ = pipe.map(|mut pipe| pipe.read_to_end(&mut bytes));
            String::from_utf8_lossy(&bytes).into_owned()
        })
    }
    let mut child = command.stdin(Stdio::null()).stdout(Stdio::piped()).stderr(Stdio::piped()).spawn().map_err(|error| error.to_string())?;
    let (stdout, stderr) = (read(child.stdout.take()), read(child.stderr.take()));
    let deadline = Instant::now() + timeout;
    let mut pause = Duration::from_millis(5);
    let (code, is_timeout) = loop {
        if let Some(status) = child.try_wait().map_err(|error| error.to_string())? {
            break (status.code(), false);
        }
        if Instant::now() >= deadline {
            _ = child.kill();
            _ = child.wait();
            break (None, true);
        }
        std::thread::sleep(pause);
        pause = (pause * 2).min(Duration::from_millis(100));
    };
    Ok(Output { code, is_timeout, stdout: stdout.join().unwrap_or_default(), stderr: stderr.join().unwrap_or_default() })
}

/// 标准错误里引擎说的原因；没有就给最后一段。
fn reason(stderr: &str) -> String {
    let told = stderr.lines().rev().map(str::trim).filter(|line| line.starts_with('{')).find_map(|line| {
        let error = parse(line).ok()?.text("error").ok()?.into_owned();
        (!error.is_empty()).then_some(error)
    });
    told.unwrap_or_else(|| match tail(stderr, 500) {
        "" => "没有留下原因".to_owned(),
        text => text.to_owned(),
    })
}

fn tail(text: &str, most: usize) -> &str {
    let text = text.trim();
    text.char_indices().rev().nth(most.saturating_sub(1)).map_or(text, |(at, _)| &text[at..])
}
