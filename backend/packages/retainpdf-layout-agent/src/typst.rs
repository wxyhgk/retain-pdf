//! 找 Typst，编译模型写的源码：一个受限的子进程。
//!
//! - `--root` 是工作目录：`read`、`image` 都出不去（Typst 自己拦），符号链接由 `Workspace::assert_no_links` 先查；
//! - 不下载包：包目录指到一个空目录，源码里直接写了 `@preview` 的编译前就报错，拼出来的由 Typst 报「下载失败」——
//!   代理指到本机一个没人听的端口，连不出去；
//! - 环境变量只给写死的几个，密钥、代理、Typst 设置都不带；
//! - 有时间、内存（macOS / Linux）、成品大小的上限，超了就杀掉、当成一次编译错误回给模型。
use std::io::Read;
use std::path::{Path, PathBuf};
use std::process::{Command, ExitStatus, Stdio};
use std::sync::mpsc::{self, RecvTimeoutError};
use std::time::{Duration, Instant};

use retainpdf_py::{path_text, prefix, str_repr, strip, Error, Result};
use retainpdf_regex::regex;

use crate::workspace::Workspace;
use crate::{os, Problem};

/// 127.0.0.1 的 discard 端口：连不上就立刻报错，请求不出这台机器。
const DEAD_PROXY: &str = "http://127.0.0.1:9";
const PROXIES: [&str; 6] = ["HTTP_PROXY", "HTTPS_PROXY", "ALL_PROXY", "http_proxy", "https_proxy", "all_proxy"];
const DIAGNOSTIC_CHARS: usize = 8_000;
const NO_PACKAGES: &str = "这里不联网，也不下载 @preview / @local 包。用 Typst 自带的功能，或者工作目录里已有的文件（README.md 里写了）。";
const POLL: Duration = Duration::from_millis(500);

fn env(name: &str) -> String {
    strip(&std::env::var(name).unwrap_or_default()).to_owned()
}

#[derive(Clone, Copy, Debug)]
pub struct Limits {
    pub seconds: u64,
    pub memory_bytes: u64,
    pub pdf_bytes: u64,
}

impl Default for Limits {
    fn default() -> Self {
        Self { seconds: 60, memory_bytes: 4_000_000_000, pdf_bytes: 200_000_000 }
    }
}

/// `error` 是空的就是编译过了；`warnings` 是 Typst 的警告（字体找不到之类）。
#[derive(Clone, Debug, Default)]
pub struct Compiled {
    pub error: String,
    pub warnings: String,
}

#[derive(Clone, Debug)]
pub struct Typst {
    pub binary: PathBuf,
    pub font_dirs: Vec<PathBuf>,
    pub limits: Limits,
}

struct Finished {
    status: ExitStatus,
    stderr: String,
    /// 超了上限被停掉的原因，没停是空串。
    stopped: String,
}

impl Typst {
    fn command(&self) -> Command {
        let mut command = Command::new(&self.binary);
        command.env_clear().envs(PROXIES.map(|name| (name, DEAD_PROXY))).stdin(Stdio::null());
        // Windows 起进程、找系统字体要
        for name in ["SYSTEMROOT", "WINDIR"] {
            command.envs(std::env::var_os(name).map(|value| (name, value)));
        }
        command
    }

    fn font_arguments(&self) -> impl Iterator<Item = &Path> {
        self.font_dirs.iter().flat_map(|dir| [Path::new("--font-path"), dir])
    }

    /// 能用的字体名（包里带的、系统的、Typst 自带的）。
    pub fn fonts(&self) -> Result<Vec<String>> {
        let done = os(self.command().arg("fonts").args(self.font_arguments()).output(), &self.binary)?;
        let text = String::from_utf8_lossy(&done.stdout);
        Ok(if done.status.success() { retainpdf_py::filled_lines(&text).map(str::to_owned).collect() } else { Vec::new() })
    }

    /// 编译工作目录里的 `source`（相对路径）到 `output`（在工作目录外面）。
    pub fn compile(&self, workspace: &Workspace, source: &str, output: &Path) -> std::result::Result<Compiled, Problem> {
        let failed = |error: String| Ok(Compiled { error, ..Compiled::default() });
        if !workspace.root.join(source).is_file() {
            return failed(format!("没有这个文件：{source}。"));
        }
        match workspace.assert_no_links() {
            Err(Problem::Told(message)) => return failed(message),
            other => other?,
        }
        for (name, data) in workspace.authored()?.iter().filter(|(name, _)| name.ends_with(".typ")) {
            let text = regex!(r"(?m)(?:^|(?<=\s))//.*$").sub("", &String::from_utf8_lossy(data))?;
            if let Some(found) = regex!(r#"(?:\bimport|\binclude)\s*\(?\s*"(@[^"\s]+)"#).search(&text)? {
                return failed(format!("{name} 里 import 了 {}。{NO_PACKAGES}", found.group(1).unwrap_or_default()));
            }
        }
        if let Some(dir) = output.parent() {
            os(std::fs::create_dir_all(dir), dir)?;
        }
        let empty = std::env::temp_dir().join(format!("retainpdf-layout-{}", retainpdf_model_wire::random_hex()));
        os(std::fs::create_dir(&empty), &empty)?;
        let mut command = self.command();
        command.current_dir(&workspace.root).args(["compile", "--root"]).arg(&workspace.root);
        command.arg("--package-path").arg(&empty).arg("--package-cache-path").arg(&empty).args(self.font_arguments());
        command.args(["--format", "pdf", &format!("./{source}")]).arg(output);
        let done = self.run(command);
        _ = std::fs::remove_dir_all(&empty);
        let Finished { status, stderr, stopped } = done?;

        let root = path_text(&workspace.root);
        let text = stderr.replace(&format!("{root}{}", std::path::MAIN_SEPARATOR), "").replace(&root, ".");
        let mut text = strip(&text).to_owned();
        if text.chars().count() > DIAGNOSTIC_CHARS {
            text = format!("{}\n……（后面还有，先改这些）", prefix(&text, DIAGNOSTIC_CHARS));
        }
        let error = if !stopped.is_empty() {
            stopped
        } else if !status.success() || !output.is_file() {
            if text.contains("failed to download package") || text.contains("package not found") {
                text = format!("{NO_PACKAGES}\n{text}");
            }
            if text.is_empty() { format!("Typst 退出码 {}，没有别的说明。", exit_code(status)) } else { text }
        } else {
            let size = os(output.metadata(), output)?.len();
            if size <= self.limits.pdf_bytes {
                return Ok(Compiled { warnings: text, ..Compiled::default() });
            }
            format!("成品 PDF 太大：{size} 字节，最多 {}。", self.limits.pdf_bytes)
        };
        _ = std::fs::remove_file(output);
        failed(error)
    }

    fn run(&self, mut command: Command) -> Result<Finished> {
        let mut child = command.stdout(Stdio::null()).stderr(Stdio::piped()).spawn().map_err(|error| {
            Error::runtime(format!("Typst 起不来（{}）：{}", self.binary.display(), Error::os(&error, &self.binary)))
        })?;
        let (send, receive) = mpsc::channel();
        let mut pipe = child.stderr.take();
        std::thread::spawn(move || {
            let mut bytes = Vec::new();
            _ = pipe.as_mut().map(|pipe| pipe.read_to_end(&mut bytes));
            _ = send.send(bytes);
        });
        let deadline = Instant::now() + Duration::from_secs(self.limits.seconds);
        let mut stopped = String::new();
        let stderr = loop {
            match receive.recv_timeout(POLL.min(deadline.saturating_duration_since(Instant::now()))) {
                Ok(stderr) => break stderr,
                Err(RecvTimeoutError::Disconnected) => break Vec::new(),
                Err(RecvTimeoutError::Timeout) => {}
            }
            if Instant::now() >= deadline {
                stopped = format!("编译超过 {} 秒，停掉了。多半有死循环，或者一次排的东西太多。", self.limits.seconds);
            } else if resident_bytes(child.id()) > self.limits.memory_bytes {
                stopped = format!("编译用的内存超过 {} 字节，停掉了。", self.limits.memory_bytes);
            } else {
                continue;
            }
            _ = child.kill();
            break receive.recv().unwrap_or_default();
        };
        Ok(Finished { status: child.wait()?, stderr: String::from_utf8_lossy(&stderr).into_owned(), stopped })
    }
}

/// 被信号结束的是负的信号编号。
fn exit_code(status: ExitStatus) -> i32 {
    #[cfg(unix)]
    let signal = std::os::unix::process::ExitStatusExt::signal(&status);
    #[cfg(not(unix))]
    let signal = None;
    status.code().or_else(|| signal.map(|signal: i32| -signal)).unwrap_or(-1)
}

/// 这个进程占的内存；问不到（Windows、刚退出）当 0。
fn resident_bytes(pid: u32) -> u64 {
    // Linux 先看 /proc：精简的容器镜像里没有 ps
    let status = std::fs::read_to_string(format!("/proc/{pid}/status")).unwrap_or_default();
    let kilobytes = match status.lines().find_map(|line| line.strip_prefix("VmRSS:")) {
        Some(line) => line.trim().trim_end_matches("kB").trim().parse(),
        None => {
            let done = Command::new("ps").args(["-o", "rss=", "-p", &pid.to_string()]).output();
            done.map(|done| String::from_utf8_lossy(&done.stdout).trim().to_owned()).unwrap_or_default().parse()
        }
    };
    kilobytes.unwrap_or(0) * 1024
}

// ── 找程序和公式包 ──────────────────────────────────────────────────────────

fn is_executable(path: &Path) -> bool {
    #[cfg(unix)]
    let allowed = |meta: std::fs::Metadata| std::os::unix::fs::PermissionsExt::mode(&meta.permissions()) & 0o111 != 0;
    #[cfg(not(unix))]
    let allowed = |_: std::fs::Metadata| true;
    path.is_file() && path.metadata().is_ok_and(allowed)
}

/// 带路径分隔符的当路径查，裸名字的在 PATH 里找。
fn find_command(command: &str) -> Option<PathBuf> {
    if command.contains(std::path::is_separator) {
        return Some(PathBuf::from(command)).filter(|path| is_executable(path));
    }
    let name = if cfg!(windows) && !command.contains('.') { format!("{command}.exe") } else { command.to_owned() };
    std::env::split_paths(&std::env::var_os("PATH")?).map(|dir| dir.join(&name)).find(|path| is_executable(path))
}

/// 先看 `TYPST_BIN`，再看 PATH，再看后端首次启动下到数据目录的那一份。
pub fn find() -> std::result::Result<PathBuf, String> {
    let explicit = env("TYPST_BIN");
    if !explicit.is_empty() {
        return find_command(&explicit).ok_or_else(|| {
            format!(
                "TYPST_BIN 指向 {}，但它不是一个可执行文件。请把它改成 typst 可执行文件的路径，或清空该变量改用 PATH 查找。",
                str_repr(&explicit)
            )
        });
    }
    let downloaded = || {
        let (dir, entry) = retainpdf_render::engine::downloaded("typst")?;
        let name = entry["bin"].as_str().filter(|name| !name.is_empty()).unwrap_or(if cfg!(windows) { "typst.exe" } else { "typst" });
        Some(dir.join(name)).filter(|path| !name.contains(['/', '\\']) && is_executable(path))
    };
    find_command("typst").or_else(downloaded).ok_or_else(|| {
        "未找到 typst 可执行文件：TYPST_BIN 未设置，PATH 里也没有 typst。桌面端和 Docker 镜像都自带 typst，\
         出现这个错误通常是在本地开发环境里——安装 typst 并加入 PATH，或把 TYPST_BIN 指向可执行文件即可。"
            .into()
    })
}

/// 本机 Typst 包目录里最新的 mitex（桌面版、Docker 都带）；没有就算了，不去下载。
pub fn find_mitex() -> Option<PathBuf> {
    let var = |name: &str| std::env::var_os(name).filter(|value| !value.is_empty()).map(PathBuf::from);
    let cache = if cfg!(target_os = "macos") {
        var("HOME").map(|home| home.join("Library/Caches"))
    } else if cfg!(windows) {
        var("LOCALAPPDATA")
    } else {
        var("XDG_CACHE_HOME").or_else(|| Some(var("HOME")?.join(".cache")))
    };
    let roots = [var("TYPST_PACKAGE_PATH"), var("TYPST_PACKAGE_CACHE_PATH"), cache.map(|cache| cache.join("typst/packages"))];
    let version = |path: &PathBuf| -> Vec<u64> {
        let name = path.file_name().unwrap_or_default().to_string_lossy().into_owned();
        name.split(|char: char| !char.is_ascii_digit()).filter_map(|part| part.parse().ok()).collect()
    };
    let found = roots.into_iter().flatten().filter_map(|root| std::fs::read_dir(root.join("preview/mitex")).ok()).flatten().flatten();
    // 一样新的取先找到的
    let newer = |best: PathBuf, path: PathBuf| if version(&path) > version(&best) { path } else { best };
    found.map(|entry| entry.path()).filter(|path| path.join("lib.typ").exists()).reduce(newer)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::tests::{temp_dir, typst};

    fn compile(source: &str, limits: Limits) -> Option<Compiled> {
        let typst = Typst { limits, ..typst()? };
        let dir = temp_dir("typst");
        std::fs::create_dir(dir.join("workspace")).unwrap();
        let mut workspace = Workspace::new(&dir.join("workspace")).unwrap();
        workspace.write(&"main.typ".into(), &source.into()).unwrap();
        let output = dir.join("run/output.pdf");
        let compiled = typst.compile(&workspace, "main.typ", &output).unwrap();
        assert_eq!(compiled.error.is_empty(), output.is_file());
        std::fs::remove_dir_all(dir).unwrap();
        Some(compiled)
    }

    #[test]
    fn compiles_without_reaching_outside() {
        let Some(good) = compile("你好", Limits::default()) else { return };
        assert_eq!(good.error, "");
        let error = |source: &str| compile(source, Limits::default()).unwrap().error;
        assert!(error("#let").contains("main.typ:1:"), "不带工作目录的绝对路径");
        assert!(error("#read(\"/../../etc/passwd\")").contains("error"));
        assert!(error("#import \"@preview/mitex:0.2.6\": mi").starts_with("main.typ 里 import 了 @preview/mitex:0.2.6。"));
        assert_eq!(error("// #import \"@preview/x:1.0.0\"\n好"), "");
        assert!(error("#let p = \"@preview/\" + \"x:1.0.0\"\n#import p: *").starts_with(NO_PACKAGES));
        assert_eq!(error("#sys.inputs.at(\"HOME\", default: 1)"), "");
    }

    #[test]
    fn a_runaway_compile_is_stopped() {
        let limits = Limits { seconds: 1, ..Limits::default() };
        // 函数调用有缓存，递归不慢；循环才慢
        let endless = "#{ let x = 0; for i in range(100000) { for j in range(100000) { x = x + 1 } }; x }";
        let Some(slow) = compile(endless, limits) else { return };
        assert_eq!(slow.error, "编译超过 1 秒，停掉了。多半有死循环，或者一次排的东西太多。");
        let big = compile("好", Limits { pdf_bytes: 10, ..Limits::default() }).unwrap();
        assert!(big.error.starts_with("成品 PDF 太大："), "{}", big.error);
    }

    #[test]
    fn a_missing_program_is_our_own_failure() {
        let dir = temp_dir("typst-missing");
        let mut workspace = Workspace::new(&dir).unwrap();
        workspace.write(&"main.typ".into(), &"x".into()).unwrap();
        let typst = Typst { binary: dir.join("nothing"), font_dirs: Vec::new(), limits: Limits::default() };
        let failed = typst.compile(&workspace, "main.typ", &dir.join("out.pdf"));
        assert!(matches!(failed, Err(Problem::Broken(error)) if error.message.starts_with("Typst 起不来（")));
        std::fs::remove_dir_all(dir).unwrap();
    }
}
