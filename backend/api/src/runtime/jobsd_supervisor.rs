//! retain-jobsd 监督器（ADR-002 Phase 3）。
//!
//! 复用 `ai_supervisor` 模式：rust_api（壳）成为 jobsd 的唯一 supervisor。
//! 默认关闭（`RUST_API_JOBS_SUPERVISE=0`），开启后：拉起 → /healthz 就绪等待
//! → 周期探活 → 退出/连续失败阈值 → 指数退避重启 → 随壳优雅退出回收进程树。

use std::sync::atomic::{AtomicU8, Ordering};
use std::time::Duration;

use tokio::process::{Child, Command};
use tokio::sync::watch;
use tokio::task::JoinHandle;

use crate::config::AppConfig;
use crate::process::{
    configure_child_process, mark_supervised_child, terminate_child_process_tree,
};
use crate::runtime::probe_client::build_probe_client;
use retainpdf_api_base::supervisor;

pub const JOBSD_STATUS_DISABLED: u8 = supervisor::SUPERVISOR_DISABLED;
pub const JOBSD_STATUS_STARTING: u8 = supervisor::SUPERVISOR_STARTING;
pub const JOBSD_STATUS_HEALTHY: u8 = supervisor::SUPERVISOR_HEALTHY;
pub const JOBSD_STATUS_UNHEALTHY: u8 = supervisor::SUPERVISOR_UNHEALTHY;

static JOBSD_STATUS: AtomicU8 = AtomicU8::new(JOBSD_STATUS_DISABLED);

pub fn jobsd_status() -> u8 {
    JOBSD_STATUS.load(Ordering::Relaxed)
}

fn set_status(status: u8) {
    JOBSD_STATUS.store(status, Ordering::Relaxed);
}

fn resolve_command(app: &AppConfig) -> (String, Vec<String>) {
    let cfg = &app.jobs_service;
    if !cfg.command.is_empty() {
        return (cfg.command.clone(), cfg.args.clone());
    }
    // 默认：与当前可执行文件同目录下的 retain-jobsd 二进制
    if let Ok(current_exe) = std::env::current_exe() {
        if let Some(dir) = current_exe.parent() {
            let candidate = if cfg!(windows) {
                dir.join("retain-jobsd.exe")
            } else {
                dir.join("retain-jobsd")
            };
            if candidate.is_file() {
                return (candidate.to_string_lossy().to_string(), Vec::new());
            }
        }
    }
    // 开发回退：尝试 PATH 中的 retain-jobsd
    ("retain-jobsd".to_string(), Vec::new())
}

fn spawn_child(app: &AppConfig) -> std::io::Result<Child> {
    let (command, args) = resolve_command(app);
    let mut cmd = Command::new(&command);
    if !args.is_empty() {
        cmd.args(&args);
    }
    cmd.env(
        "RETAIN_OCR_PROVIDER_CONFIG",
        &app.provider_runtime.ocr_provider_config_path,
    );
    configure_child_process(&mut cmd);
    // 自成进程组后 rust_api 被 SIGKILL 时信号到不了子进程；靠它自己发现监督者没了而退出
    mark_supervised_child(&mut cmd);
    if let Some(cwd) = &app.jobs_service.cwd {
        cmd.current_dir(cwd);
    }
    // 继承壳的全部 env（已含 RUST_API_*、RETAIN_* 等），jobsd 直接复用
    cmd.kill_on_drop(true);
    cmd.spawn()
}

/// 停 jobsd 时给它多久（SIGTERM 之后，过了就 SIGKILL）。jobsd 收到 SIGTERM 要先停自己的 tokio 运行时
/// （最多 1 秒）、必要时重新拿运行时锁，再给每个 worker `worker_terminate_grace_secs` 的宽限（Python 翻译借这段
/// 把在途请求等回来，见 `shutdown_drain.py`）。只给 worker 那么长的话，jobsd 会在停 worker 的半路被 SIGKILL，
/// 不肯退的 worker 等不到 SIGKILL、又成了孤儿，所以多给 [`JOBSD_SHUTDOWN_OVERHEAD_SECS`]。
///
/// 桌面壳给 rust_api 10 秒（`frontend/desktop/src/main/graceful-stop.js`）：rust_api 等连接（最多
/// `shutdown_grace_secs` 3 秒）和停 jobsd 同时进行，之后停自己的运行时 1 秒，默认合计最多约 3 + 3 + 1 = 7 秒。
fn jobsd_stop_grace_secs(worker_terminate_grace_secs: u64) -> u64 {
    worker_terminate_grace_secs.saturating_add(JOBSD_SHUTDOWN_OVERHEAD_SECS)
}

/// 见 [`jobsd_stop_grace_secs`]：jobsd 停运行时（1 秒）、重新拿锁（最多 1 秒）再加 1 秒余量。
const JOBSD_SHUTDOWN_OVERHEAD_SECS: u64 = 3;

async fn terminate_child(child: &mut Child, grace_secs: u64) {
    if terminate_child_process_tree(child, grace_secs)
        .await
        .is_none()
    {
        let _ = child.kill().await;
    }
}

async fn probe(client: &reqwest::Client, url: &str) -> bool {
    matches!(client.get(url).send().await, Ok(resp) if resp.status().is_success())
}

async fn sleep_or_shutdown(duration: Duration, shutdown: &mut watch::Receiver<bool>) -> bool {
    if *shutdown.borrow() {
        return true;
    }
    tokio::select! {
        _ = tokio::time::sleep(duration) => false,
        _ = shutdown.changed() => true,
    }
}

enum RunOutcome {
    Shutdown,
    Restart,
}

async fn run_once(
    app: &AppConfig,
    client: &reqwest::Client,
    health_url: &str,
    shutdown: &mut watch::Receiver<bool>,
) -> RunOutcome {
    set_status(JOBSD_STATUS_STARTING);
    let grace = jobsd_stop_grace_secs(app.job_runner.worker_terminate_grace_secs);

    let mut child = match spawn_child(app) {
        Ok(child) => child,
        Err(error) => {
            tracing::warn!("jobsd_supervisor: spawn failed: {error}");
            set_status(JOBSD_STATUS_UNHEALTHY);
            return RunOutcome::Restart;
        }
    };
    tracing::info!(
        "jobsd_supervisor: spawned jobsd (pid {:?}) health_url={}",
        child.id(),
        health_url
    );

    let deadline = tokio::time::Instant::now() + app.jobs_service.startup_timeout;
    loop {
        if *shutdown.borrow() {
            terminate_child(&mut child, grace).await;
            return RunOutcome::Shutdown;
        }
        if let Ok(Some(status)) = child.try_wait() {
            tracing::warn!("jobsd_supervisor: exited during startup: {status}");
            set_status(JOBSD_STATUS_UNHEALTHY);
            return RunOutcome::Restart;
        }
        if probe(client, health_url).await {
            break;
        }
        if tokio::time::Instant::now() >= deadline {
            tracing::warn!("jobsd_supervisor: healthz not ready within startup timeout");
            set_status(JOBSD_STATUS_UNHEALTHY);
            terminate_child(&mut child, grace).await;
            return RunOutcome::Restart;
        }
        if sleep_or_shutdown(Duration::from_millis(250), shutdown).await {
            terminate_child(&mut child, grace).await;
            return RunOutcome::Shutdown;
        }
    }
    set_status(JOBSD_STATUS_HEALTHY);
    tracing::info!("jobsd_supervisor: healthy at {health_url}");

    let mut consecutive_failures: u32 = 0;
    loop {
        if sleep_or_shutdown(app.jobs_service.health_interval, shutdown).await {
            terminate_child(&mut child, grace).await;
            return RunOutcome::Shutdown;
        }
        if let Ok(Some(status)) = child.try_wait() {
            tracing::warn!("jobsd_supervisor: process exited: {status}");
            set_status(JOBSD_STATUS_UNHEALTHY);
            return RunOutcome::Restart;
        }
        if probe(client, health_url).await {
            if consecutive_failures > 0 {
                tracing::info!("jobsd_supervisor: health recovered");
            }
            consecutive_failures = 0;
            set_status(JOBSD_STATUS_HEALTHY);
            continue;
        }
        consecutive_failures += 1;
        tracing::warn!(
            "jobsd_supervisor: health probe failed ({consecutive_failures}/{})",
            app.jobs_service.health_fail_threshold
        );
        if consecutive_failures >= app.jobs_service.health_fail_threshold {
            set_status(JOBSD_STATUS_UNHEALTHY);
            terminate_child(&mut child, grace).await;
            return RunOutcome::Restart;
        }
    }
}

/// 启动监督循环。返回 None 表示未开启（Disabled）。
pub fn spawn_jobsd_supervisor(
    app: std::sync::Arc<AppConfig>,
    shutdown: watch::Receiver<bool>,
) -> Option<JoinHandle<()>> {
    if !app.jobs_service.supervise {
        return None;
    }
    // 仅在 remote 模式下监督才有意义；InProcess 时 jobsd 不应存在
    if !app.jobs_service.is_remote() {
        tracing::warn!("jobsd_supervisor: RUST_API_JOBS_SUPERVISE=1 but mode is not remote; supervisor not started");
        return None;
    }
    set_status(JOBSD_STATUS_STARTING);
    Some(tokio::spawn(async move {
        let client = build_probe_client(
            app.jobs_service.health_probe_connect_timeout,
            app.jobs_service.health_probe_timeout,
            "jobsd supervisor",
        );
        let health_url = app.jobs_service.health_url();
        let mut shutdown = shutdown;
        let mut backoff = app.jobs_service.backoff_initial;
        loop {
            let healthy_before = jobsd_status() == JOBSD_STATUS_HEALTHY;
            match run_once(&app, &client, &health_url, &mut shutdown).await {
                RunOutcome::Shutdown => break,
                RunOutcome::Restart => {
                    backoff = if healthy_before {
                        app.jobs_service.backoff_initial
                    } else {
                        (backoff * 2).min(app.jobs_service.backoff_max)
                    };
                    tracing::info!("jobsd_supervisor: restarting in {backoff:?}");
                    if sleep_or_shutdown(backoff, &mut shutdown).await {
                        break;
                    }
                }
            }
        }
        set_status(JOBSD_STATUS_DISABLED);
        tracing::info!("jobsd_supervisor: stopped");
    }))
}

#[cfg(test)]
mod grace_tests {
    /// 停 jobsd 的宽限要盖得住 jobsd 自己停 worker 的那段（运行时 1 秒 + worker 宽限），默认还要落在桌面壳的 10 秒以内。
    #[test]
    fn jobsd_gets_longer_than_its_workers_and_the_default_fits_the_desktop_budget() {
        // 默认值：`RUST_API_WORKER_TERMINATE_GRACE_SECS` 3 秒、`RUST_API_SHUTDOWN_GRACE_SECS` 3 秒，桌面壳 10 秒。
        let (worker_grace, http_drain, api_runtime_shutdown, desktop_budget) = (3, 3, 1, 10);
        let jobsd_grace = super::jobsd_stop_grace_secs(worker_grace);
        assert!(jobsd_grace >= worker_grace + 2, "{jobsd_grace}");
        assert!(
            jobsd_grace.max(http_drain) + api_runtime_shutdown < desktop_budget,
            "rust_api 停 jobsd 的总时间要留在桌面壳给的 10 秒以内"
        );
    }
}

#[cfg(all(test, unix))]
mod tests {
    use super::*;
    use retainpdf_proc::test_fixtures::{is_test_program, test_program};
    use std::io::{Read, Write};

    const ADDRESS: &str = "RETAIN_TEST_JOBSD_ADDRESS";
    const RECORD: &str = "RETAIN_TEST_JOBSD_PIDS";

    /// 平时什么都不做；下面那条起这个测试程序当 jobsd：进程号记进文件，第一次起来的答一次就退出，再起来的一直答。
    #[test]
    fn jobsd_program() {
        if !is_test_program("jobsd_program") {
            return;
        }
        let record = std::env::var(RECORD).unwrap();
        let is_first = !std::path::Path::new(&record).exists();
        let server = std::net::TcpListener::bind(std::env::var(ADDRESS).unwrap()).unwrap();
        let mut file = std::fs::File::options().append(true).create(true).open(record).unwrap();
        writeln!(file, "{}", std::process::id()).unwrap();
        for stream in server.incoming() {
            let mut stream = stream.unwrap();
            _ = stream.read(&mut [0; 4096]);
            _ = stream.write_all(b"HTTP/1.1 200 OK\r\nContent-Length: 0\r\nConnection: close\r\n\r\n");
            if is_first {
                break;
            }
        }
        std::process::exit(0);
    }


    /// Real disposable child: first healthy process exits, replacement keeps serving.
    #[tokio::test]
    async fn healthy_child_restarts_and_shutdown_releases_processes_and_port() {
        let nonce = std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .unwrap()
            .as_nanos();
        let root =
            std::env::temp_dir().join(format!("jobsd-lifecycle-{}-{nonce}", std::process::id()));
        std::fs::create_dir_all(&root).unwrap();
        struct Cleanup(std::path::PathBuf, Option<watch::Sender<bool>>);
        impl Drop for Cleanup {
            fn drop(&mut self) {
                if let Some(tx) = &self.1 {
                    let _ = tx.send(true);
                }
                let _ = std::fs::remove_dir_all(&self.0);
            }
        }
        let mut cleanup = Cleanup(root.clone(), None);
        let reservation = std::net::TcpListener::bind("127.0.0.1:0").unwrap();
        let port = reservation.local_addr().unwrap().port();
        let mut app = AppConfig::from_desktop(
            root.join("resources"),
            root.join("data"),
            0,
            1,
            "test".into(),
        )
        .unwrap();
        app.jobs_service.mode = crate::config::JobsRuntimeMode::Remote;
        let cfg = &mut app.jobs_service;
        cfg.supervise = true;
        cfg.bind_host = "127.0.0.1".into();
        cfg.port = port;
        let (program, mut args) = test_program(module_path!(), "jobsd_program");
        args[1] = format!("export {ADDRESS}=127.0.0.1:{port} {RECORD}='{}'; {}", root.join("pids").display(), args[1]);
        (cfg.command, cfg.args) = (program, args);
        cfg.startup_timeout = Duration::from_secs(5);
        cfg.health_interval = Duration::from_millis(50);
        cfg.backoff_initial = Duration::from_millis(30);
        cfg.backoff_max = Duration::from_millis(60);
        cfg.health_probe_connect_timeout = Duration::from_millis(100);
        cfg.health_probe_timeout = Duration::from_millis(200);
        let (tx, rx) = watch::channel(false);
        cleanup.1 = Some(tx.clone());
        drop(reservation);
        let handle = spawn_jobsd_supervisor(std::sync::Arc::new(app), rx).unwrap();
        let ready = tokio::time::timeout(Duration::from_secs(10), async {
            loop {
                let pids = std::fs::read_to_string(root.join("pids")).unwrap_or_default();
                if pids.lines().count() >= 2 && jobsd_status() == JOBSD_STATUS_HEALTHY {
                    break pids;
                }
                tokio::time::sleep(Duration::from_millis(25)).await;
            }
        })
        .await;
        tx.send(true).unwrap();
        tokio::time::timeout(Duration::from_secs(10), handle)
            .await
            .expect("shutdown must join")
            .expect("supervisor task");
        let pids = ready.expect("replacement child must become healthy");
        assert_eq!(jobsd_status(), JOBSD_STATUS_DISABLED);
        for pid in pids.lines() {
            let output = std::process::Command::new("kill")
                .args(["-0", pid])
                .output()
                .unwrap();
            assert!(
                !output.status.success(),
                "child {pid} still exists after shutdown"
            );
        }
        let listener = std::net::TcpListener::bind(("127.0.0.1", port));
        assert!(listener.is_ok(), "child must release its listening port");
    }
}
