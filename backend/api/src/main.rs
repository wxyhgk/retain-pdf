use std::process::ExitCode;
use std::time::Duration;

use retainpdf_api::config::{AppConfig, JOB_WORKER_THREAD_STACK_BYTES};
use retainpdf_api::{run_servers_with_shutdown, stop_owned_workers_after_shutdown};

/// 手建 runtime 而不是 `#[tokio::main]`,只为显式设定 worker 栈大小,
/// 以及退出时先停掉 runtime、再停 worker。
///
/// InProcess 模式下 job 就跑在这个进程的 worker 线程上,与 jobsd 是同一条
/// 调用链,所以同样需要——见 `JOB_WORKER_THREAD_STACK_BYTES`。
fn main() -> anyhow::Result<ExitCode> {
    if let Some(code) = retainpdf_worker::run_if_requested() {
        return Ok(code);
    }
    if let Some(code) = retainpdf_providers::run_ask_agent_if_requested() {
        return Ok(code);
    }
    init_tracing();
    // Windows：API 被强杀时管线、渲染这些孙进程跟着没（见 `kill_descendants_on_exit`）。失败只记日志，照常起。
    if let Err(error) = retainpdf_proc::kill_descendants_on_exit() {
        tracing::warn!("could not tie worker processes to this process's lifetime: {error}");
    }
    raise_open_file_limit();
    let config = AppConfig::from_env()?;
    let runtime = tokio::runtime::Builder::new_multi_thread()
        .enable_all()
        .thread_stack_size(JOB_WORKER_THREAD_STACK_BYTES)
        .build()?;
    let served = runtime.block_on(run_servers_with_shutdown(config.clone(), shutdown_signal()));
    // 先停 runtime：driver、读 stdout 的任务不再跑，下面被终止的 worker 不会被当成失败写进库。
    runtime.shutdown_timeout(Duration::from_secs(1));
    stop_owned_workers_after_shutdown(&config);
    // 数据库坏了时写明怎么从备份恢复（`Db::init` 已经写过的不重复）。
    served
        .map(|()| ExitCode::SUCCESS)
        .map_err(|error| retainpdf_data::db::backup::explain_damage(error, &config.data_root))
}

/// 一条连接占一个文件描述符，数据库、上传、worker 的管道也要用。macOS 从图形界面起的进程软上限默认只有 256，
/// 开着几个阅读页的进度流再来一批连接就不够了。
const OPEN_FILES_TARGET: u64 = 10_240;

/// 提高打开文件数的软上限，不超过硬上限。提不上去只记日志，照常起。
fn raise_open_file_limit() {
    match retainpdf_proc::raise_open_file_limit(OPEN_FILES_TARGET) {
        Ok(Some((from, to))) => tracing::info!("raised the open file limit from {from} to {to}"),
        Ok(None) => {}
        Err(error) => tracing::warn!("could not raise the open file limit: {error}"),
    }
}

/// 默认日志过滤。日志目标是写日志那段代码所在的 crate 名，rust_api 是 main.rs 自己。
/// 领域包、运行器里的日志都在各自的 crate 名下，拆出一个包就要在这里加一个，
/// 漏了的话它的 info 日志就看不到（2026-10-17 才补上拆出去的这些）。
const DEFAULT_LOG_FILTER: &str = "rust_api=info,tower_http=info,\
retainpdf_api=info,retainpdf_api_base=info,\
retainpdf_accounts=info,retainpdf_files=info,retainpdf_glossaries=info,\
retainpdf_ingest=info,retainpdf_jobs=info,retainpdf_library=info,retainpdf_platform=info,\
retainpdf_providers=info,\
retainpdf_config=info,retainpdf_core=info,retainpdf_data=info,retainpdf_db=info,retainpdf_runner=info,retainpdf_proc=info,retainpdf_worker=info";

/// 日志格式：`RUST_LOG_FORMAT=json` 时每行一个 JSON 对象（`timestamp`、`level`、`target`、`fields`，
/// 当前 span 在 `span`、外层的一串在 `spans`，请求编号就在 `request` span 的 `request_id` 里），给日志收集器用；
/// 没设、空白、`text` 照旧是文本。别的取值在 stderr 报一次，用文本。
fn init_tracing() {
    let filter = tracing_subscriber::EnvFilter::try_from_default_env()
        .unwrap_or_else(|_| DEFAULT_LOG_FILTER.into());
    match log_format(std::env::var("RUST_LOG_FORMAT").ok().as_deref()) {
        Ok(LogFormat::Json) => tracing_subscriber::fmt()
            .json()
            .with_current_span(true)
            .with_span_list(true)
            .with_env_filter(filter)
            .init(),
        Ok(LogFormat::Text) => tracing_subscriber::fmt().with_env_filter(filter).init(),
        Err(value) => {
            eprintln!("环境变量取值不对，先用默认值：RUST_LOG_FORMAT={value:?}（要 text 或 json）");
            tracing_subscriber::fmt().with_env_filter(filter).init();
        }
    }
}

#[derive(Debug, PartialEq, Eq)]
enum LogFormat {
    Text,
    Json,
}

fn log_format(value: Option<&str>) -> Result<LogFormat, String> {
    let Some(value) = value.map(str::trim).filter(|value| !value.is_empty()) else {
        return Ok(LogFormat::Text);
    };
    match value.to_ascii_lowercase().as_str() {
        "text" => Ok(LogFormat::Text),
        "json" => Ok(LogFormat::Json),
        _ => Err(value.to_string()),
    }
}

/// Resolve process termination to the graceful shutdown path so supervised
/// children (jobsd, ai service, workers) are terminated instead of orphaned.
/// On Windows this covers Ctrl-C / Ctrl-Break / console Close.
///
/// On Unix SIGTERM must be handled too: it is what `docker stop`, systemd and
/// Electron's `ChildProcess.kill()` send, and its default action kills the
/// process on the spot, leaving the supervised process groups orphaned.
#[cfg(unix)]
async fn shutdown_signal() {
    use tokio::signal::unix::{signal, SignalKind};

    match signal(SignalKind::terminate()) {
        Ok(mut terminate) => {
            tokio::select! {
                _ = tokio::signal::ctrl_c() => {}
                _ = terminate.recv() => tracing::info!("received SIGTERM, shutting down"),
            }
        }
        Err(error) => {
            tracing::warn!("failed to install SIGTERM handler: {error}");
            let _ = tokio::signal::ctrl_c().await;
        }
    }
}

#[cfg(not(unix))]
async fn shutdown_signal() {
    let _ = tokio::signal::ctrl_c().await;
}

#[cfg(test)]
mod tests {
    use super::{log_format, LogFormat, DEFAULT_LOG_FILTER};

    #[test]
    fn log_format_defaults_to_text() {
        assert_eq!(log_format(None), Ok(LogFormat::Text));
        assert_eq!(log_format(Some("  ")), Ok(LogFormat::Text));
        assert_eq!(log_format(Some("text")), Ok(LogFormat::Text));
        assert_eq!(log_format(Some("JSON")), Ok(LogFormat::Json));
        assert_eq!(log_format(Some("yaml")), Err("yaml".to_string()));
    }

    /// rust_api 依赖的每个 `retainpdf-*` 包都要在默认日志过滤里，否则它的 info 日志看不到。
    /// 只看 `[dev-dependencies]` 之前：只给测试用的包（比如起中转服务的 `retainpdf-relay`）不进 rust_api。
    #[test]
    fn default_log_filter_covers_every_retainpdf_dependency() {
        let manifest = include_str!("../Cargo.toml");
        let manifest = manifest.split("[dev-dependencies]").next().unwrap_or(manifest);
        let directives: Vec<&str> = DEFAULT_LOG_FILTER.split(',').collect();
        let missing: Vec<String> = manifest
            .lines()
            .filter_map(|line| line.trim().strip_prefix("retainpdf-"))
            .filter_map(|rest| rest.split_whitespace().next())
            .map(|name| format!("retainpdf_{}=info", name.replace('-', "_")))
            .filter(|directive| !directives.contains(&directive.as_str()))
            .collect();
        assert!(missing.is_empty(), "默认日志过滤缺了：{missing:?}");
    }
}
