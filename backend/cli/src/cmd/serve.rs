//! `retainpdf serve`：不开桌面版也能起后端（2026-11-30，方案 docs/ops/planning/ai-data-access/20261130-命令行和接口给AI用.md 第 2 步）。
//!
//! - `serve`：前台起 `rust_api`（日志打到终端，Ctrl-C 停）；`--detach` 转到后台，日志写 `<数据目录>/logs/serve.log`，等它就绪再返回。
//! - `serve status` / `stop [--force]` / `logs [-f]`。
//!
//! 后端自己写 `~/.retainpdf/run/backend.json`，命令行、桌面版都靠它找到后端。用桌面版的本机密钥和端口（41000、42000、41002），
//! 桌面版以后能直接接上它（前端的事）。同一个数据目录只许一个后端：已经有了就报出来、不起第二个。

use std::io::{BufRead, Read, Seek, SeekFrom, Write};
use std::net::{SocketAddr, TcpStream, ToSocketAddrs};
use std::path::{Path, PathBuf};
use std::process::{Command, ExitCode, Stdio};
use std::time::{Duration, Instant};

use anyhow::{bail, Context, Result};
use clap::{Args, Subcommand};
use serde_json::json;

use crate::context::{BackendState, Ctx};
use crate::launch::{self, BackendSettings, Layout, ServeOptions};
use crate::ui;

/// 第一次起要建库、跑迁移，给足时间。
const READY_TIMEOUT: Duration = Duration::from_secs(180);
const STOP_TIMEOUT: Duration = Duration::from_secs(90);

#[derive(Args)]
pub struct ServeArgs {
    #[command(subcommand)]
    action: Option<ServeCommand>,
    /// 转到后台跑，日志写到 <数据目录>/logs/serve.log；起好了就返回
    #[arg(long)]
    detach: bool,
    /// 监听地址；默认只听本机。听别的地址要用环境变量 RUST_API_KEYS 给一把自己的密钥（至少 16 个字符）
    #[arg(long, default_value = "127.0.0.1")]
    host: String,
    /// 接口端口
    #[arg(long, default_value_t = launch::DEFAULT_API_PORT)]
    port: u16,
    /// 后端目录（桌面版的 Resources/backend，或源码的 backend/）；不写从命令行自己的位置找
    #[arg(long, value_name = "目录")]
    backend_root: Option<PathBuf>,
}

#[derive(Subcommand)]
pub enum ServeCommand {
    /// 后端在不在跑、在哪、数据目录
    Status,
    /// 停掉后端；有任务在跑时不停，除非 --force
    Stop {
        #[arg(long)]
        force: bool,
    },
    /// 看后台跑的后端的日志（serve --detach 起的）
    Logs {
        /// 一直跟着看
        #[arg(long, short = 'f')]
        follow: bool,
        /// 先打出最后几行
        #[arg(long, short = 'n', default_value_t = 50)]
        lines: usize,
    },
}

fn log_path(data_dir: &Path) -> PathBuf {
    data_dir.join("logs").join("serve.log")
}

fn port_busy(host: &str, port: u16) -> bool {
    let probe = if host == "0.0.0.0" || host == "::" { "127.0.0.1" } else { host };
    let Ok(mut addrs) = (probe, port).to_socket_addrs() else { return false };
    addrs.next().is_some_and(|addr: SocketAddr| TcpStream::connect_timeout(&addr, Duration::from_millis(300)).is_ok())
}

fn is_loopback(host: &str) -> bool {
    host == "localhost" || host.parse::<std::net::IpAddr>().is_ok_and(|ip| ip.is_loopback())
}

/// 用哪把本机密钥：环境变量 `RUST_API_KEYS` 给了就用它（第一把），否则桌面版那把；听别的地址必须自己给。
fn api_key(host: &str) -> Result<String> {
    let configured = std::env::var("RUST_API_KEYS").ok().and_then(|keys| keys.split(',').map(str::trim).find(|key| !key.is_empty()).map(str::to_string));
    match configured {
        Some(key) => {
            if !is_loopback(host) && key.chars().count() < 16 {
                bail!("听 {host} 这种别的地址时，RUST_API_KEYS 至少要 16 个字符");
            }
            Ok(key)
        }
        None if is_loopback(host) => Ok(launch::DESKTOP_API_KEY.to_string()),
        None => bail!("听 {host} 这种别的地址时，要用环境变量 RUST_API_KEYS 给一把自己的密钥（至少 16 个字符），桌面版那把默认的不行"),
    }
}

fn already_running(ctx: &Ctx) -> Result<()> {
    match &ctx.backend {
        BackendState::Running(backend) => bail!(
            "这个数据目录已经有后端在跑（进程 {}，{}）。要换一个先 retainpdf serve stop，或者退出桌面版",
            backend.runtime.pid,
            backend.runtime.api_base
        ),
        BackendState::Unreachable(runtime) => {
            bail!("这个数据目录记着一个后端（进程 {}）还在但连不上：等它起好，或先 retainpdf serve stop", runtime.pid)
        }
        BackendState::Stopped => Ok(()),
    }
}

fn start(ctx: &Ctx, args: &ServeArgs) -> Result<ExitCode> {
    already_running(ctx)?;
    let exe = std::env::current_exe().context("找不到命令行自己在哪")?;
    let layout = Layout::detect(&exe, args.backend_root.as_deref())?;
    let options = ServeOptions {
        data_dir: ctx.data_dir.clone(),
        host: args.host.clone(),
        port: args.port,
        simple_port: if args.port == launch::DEFAULT_API_PORT { launch::DEFAULT_SIMPLE_PORT } else { args.port.saturating_add(1000) },
        jobs_port: if args.port == launch::DEFAULT_API_PORT { launch::DEFAULT_JOBS_PORT } else { args.port.saturating_add(2) },
        api_key: api_key(&args.host)?,
    };
    for (what, port) in [("接口", options.port), ("简易接口", options.simple_port), ("任务服务", options.jobs_port)] {
        if port_busy(&options.host, port) {
            bail!("{what}端口 {port} 被占着（桌面版开着？）：退出桌面版，或者用 --port 换一个");
        }
    }
    std::fs::create_dir_all(options.data_dir.join("rust_api"))?;
    std::fs::create_dir_all(options.data_dir.join("typst-package-cache"))?;
    let settings = ctx.settings().ok();
    let backend_settings = BackendSettings {
        max_running_jobs: settings.as_ref().and_then(|s| s.max_running_jobs),
        sync_interval_secs: settings.as_ref().and_then(|s| s.sync_interval_secs),
        backup_interval_hours: settings.as_ref().and_then(|s| s.backup_interval_hours),
    };
    let inherited: Vec<(String, String)> = std::env::vars().collect();
    let env = launch::backend_env(&layout, &options, &backend_settings, &inherited);

    let mut command = Command::new(&layout.rust_api);
    command.envs(env).current_dir(&options.data_dir).stdin(Stdio::null());
    // 源码布局的 PYTHONHOME 别被外面的带偏；安装包要的话 backend_env 给了
    if layout.python_home.is_none() {
        command.env_remove("PYTHONHOME");
    }
    let address = format!("http://{}:{}", if options.host == "0.0.0.0" { "127.0.0.1" } else { &options.host }, options.port);

    if !args.detach {
        if !ctx.json {
            eprintln!("起后端：{}（数据目录 {}），Ctrl-C 停", address, options.data_dir.display());
        }
        let status = command.status().with_context(|| format!("起不来 {}", layout.rust_api.display()))?;
        return Ok(if status.success() { ExitCode::SUCCESS } else { ExitCode::from(1) });
    }

    let log = log_path(&options.data_dir);
    std::fs::create_dir_all(log.parent().unwrap())?;
    let file = std::fs::OpenOptions::new().create(true).append(true).open(&log).with_context(|| format!("写不了 {}", log.display()))?;
    writeln!(&file, "\n==== retainpdf serve {} ====", chrono::Local::now().to_rfc3339())?;
    command.stdout(file.try_clone()?).stderr(file);
    detach(&mut command);
    let mut child = command.spawn().with_context(|| format!("起不来 {}", layout.rust_api.display()))?;
    if !ctx.json {
        eprintln!("后端在后台起了（进程 {}），等它就绪…", child.id());
    }
    let started = Instant::now();
    loop {
        if let Some(status) = child.try_wait()? {
            bail!("后端没起来就退出了（{status}）。最后几行日志：\n{}", tail(&log, 30));
        }
        if let Ok(Some(runtime)) = ctx.home.backend_runtime() {
            if runtime.pid == child.id() && health_ok(&runtime.api_base) {
                let view = json!({
                    "pid": runtime.pid, "api_base": runtime.api_base, "data_dir": runtime.data_dir, "log": log,
                    "layout": if layout.kind == launch::LayoutKind::Packaged { "packaged" } else { "source" },
                });
                if ctx.json {
                    ui::print_json(&view);
                } else {
                    ui::ok(format!("后端就绪：{}（进程 {}）", runtime.api_base, runtime.pid));
                    println!("数据目录  {}", runtime.data_dir);
                    println!("日志      {}", log.display());
                    println!("停        retainpdf serve stop");
                }
                return Ok(ExitCode::SUCCESS);
            }
        }
        if started.elapsed() > READY_TIMEOUT {
            bail!("等了 {} 秒后端还没就绪（进程 {} 还在跑）。看日志：retainpdf serve logs", READY_TIMEOUT.as_secs(), child.id());
        }
        std::thread::sleep(Duration::from_millis(500));
    }
}

/// 转到后台：自己一个进程组（关掉终端不带走它）。
fn detach(command: &mut Command) {
    #[cfg(unix)]
    {
        use std::os::unix::process::CommandExt;
        command.process_group(0);
    }
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        const DETACHED_PROCESS: u32 = 0x0000_0008;
        const CREATE_NEW_PROCESS_GROUP: u32 = 0x0000_0200;
        command.creation_flags(DETACHED_PROCESS | CREATE_NEW_PROCESS_GROUP);
    }
}

fn health_ok(api_base: &str) -> bool {
    let Ok(client) = reqwest::blocking::Client::builder().no_proxy().timeout(Duration::from_secs(2)).build() else { return false };
    client.get(format!("{}/health", api_base.trim_end_matches('/'))).send().is_ok_and(|response| response.status().is_success())
}

/// 文件最后 `lines` 行。
fn tail(path: &Path, lines: usize) -> String {
    let Ok(mut file) = std::fs::File::open(path) else { return String::new() };
    let size = file.metadata().map(|meta| meta.len()).unwrap_or(0);
    let start = size.saturating_sub(64 * 1024);
    let _ = file.seek(SeekFrom::Start(start));
    let mut text = String::new();
    let _ = file.read_to_string(&mut text);
    let all: Vec<&str> = text.lines().collect();
    all[all.len().saturating_sub(lines)..].join("\n")
}

fn status(ctx: &Ctx) -> Result<ExitCode> {
    let view = match &ctx.backend {
        BackendState::Running(backend) => json!({"state": "running", "pid": backend.runtime.pid, "api_base": backend.runtime.api_base,
            "data_dir": backend.runtime.data_dir, "started_at": backend.runtime.started_at}),
        BackendState::Unreachable(runtime) => json!({"state": "unreachable", "pid": runtime.pid, "api_base": runtime.api_base, "data_dir": runtime.data_dir}),
        BackendState::Stopped => json!({"state": "stopped", "data_dir": ctx.data_dir}),
    };
    if ctx.json {
        ui::print_json(&view);
    } else {
        match view["state"].as_str() {
            Some("running") => ui::ok(format!("后端在跑：{}（进程 {}，{} 起的）", view["api_base"].as_str().unwrap_or(""), view["pid"], view["started_at"].as_str().unwrap_or(""))),
            Some("unreachable") => ui::warn(format!("记着后端在跑（进程 {}），但连不上", view["pid"])),
            _ => ui::warn("这个数据目录没有后端在跑：retainpdf serve --detach 起一个"),
        }
        println!("数据目录  {}", view["data_dir"].as_str().unwrap_or(""));
    }
    Ok(if view["state"] == "running" { ExitCode::SUCCESS } else { ExitCode::from(crate::cmd::jobs::EXIT_NOT_FINISHED) })
}

fn send_stop(pid: u32, force: bool) -> Result<()> {
    #[cfg(unix)]
    let status = Command::new("kill").args([if force { "-KILL" } else { "-TERM" }, &pid.to_string()]).status()?;
    #[cfg(windows)]
    let status = {
        let mut command = Command::new("taskkill");
        command.args(["/PID", &pid.to_string(), "/T"]);
        if force {
            command.arg("/F");
        }
        command.status()?
    };
    if !status.success() {
        bail!("停不了进程 {pid}（{status}）");
    }
    Ok(())
}

fn stop(ctx: &Ctx, force: bool) -> Result<ExitCode> {
    let (pid, backend) = match &ctx.backend {
        BackendState::Running(backend) => (backend.runtime.pid, Some(backend)),
        BackendState::Unreachable(runtime) => (runtime.pid, None),
        BackendState::Stopped => {
            if !ctx.json {
                ui::warn("这个数据目录没有后端在跑");
            }
            return Ok(ExitCode::SUCCESS);
        }
    };
    if let (Some(backend), false) = (backend, force) {
        let running = backend.get("/api/v1/jobs?status=running&limit=1&include_live_stage=false")?;
        let queued = backend.get("/api/v1/jobs?status=queued&limit=1&include_live_stage=false")?;
        let busy = [&running, &queued].iter().any(|view| view["items"].as_array().is_some_and(|items| !items.is_empty()));
        if busy {
            bail!("有任务在跑或在排队：等它们跑完（retainpdf jobs list --status running），或者 retainpdf serve stop --force（任务会停下，之后能续跑）");
        }
    }
    send_stop(pid, false)?;
    let started = Instant::now();
    while ctx.home.backend_runtime()?.is_some_and(|runtime| runtime.pid == pid) {
        if started.elapsed() > STOP_TIMEOUT {
            if !force {
                bail!("等了 {} 秒后端还没停（进程 {pid}）；要硬停用 retainpdf serve stop --force", STOP_TIMEOUT.as_secs());
            }
            send_stop(pid, true)?;
            break;
        }
        std::thread::sleep(Duration::from_millis(500));
    }
    if ctx.json {
        ui::print_json(&json!({"stopped": true, "pid": pid}));
    } else {
        ui::ok(format!("后端停了（进程 {pid}）"));
    }
    Ok(ExitCode::SUCCESS)
}

fn logs(ctx: &Ctx, follow: bool, lines: usize) -> Result<ExitCode> {
    let path = log_path(&ctx.data_dir);
    if !path.is_file() {
        bail!("还没有日志 {}：只有 retainpdf serve --detach 起的后端写这里（桌面版的日志在桌面版的日志目录）", path.display());
    }
    println!("{}", tail(&path, lines));
    if !follow {
        return Ok(ExitCode::SUCCESS);
    }
    let mut file = std::fs::File::open(&path)?;
    file.seek(SeekFrom::End(0))?;
    let mut reader = std::io::BufReader::new(file);
    let mut line = String::new();
    loop {
        line.clear();
        if reader.read_line(&mut line)? == 0 {
            std::thread::sleep(Duration::from_millis(500));
            continue;
        }
        print!("{line}");
        std::io::stdout().flush()?;
    }
}

pub fn run(ctx: &Ctx, args: ServeArgs) -> Result<ExitCode> {
    match args.action {
        None => start(ctx, &args),
        Some(ServeCommand::Status) => status(ctx),
        Some(ServeCommand::Stop { force }) => stop(ctx, force),
        Some(ServeCommand::Logs { follow, lines }) => logs(ctx, follow, lines),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn keys_for_loopback_and_other_hosts() {
        if std::env::var_os("RUST_API_KEYS").is_none() {
            assert_eq!(api_key("127.0.0.1").unwrap(), launch::DESKTOP_API_KEY);
            assert!(api_key("0.0.0.0").unwrap_err().to_string().contains("RUST_API_KEYS"));
        }
        assert!(is_loopback("::1") && is_loopback("localhost") && !is_loopback("192.168.1.5"));
    }
}
