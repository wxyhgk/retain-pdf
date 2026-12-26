use std::future::pending;
use std::net::{IpAddr, SocketAddr};
use std::sync::Arc;

use anyhow::Result;
use tokio::sync::oneshot;
use tokio::task::JoinHandle;

use super::http_server::{serve, HEADER_READ_TIMEOUT};
use super::jobs::{
    acquire_owned_runtime_lock, resume_requeued_pipeline_jobs, start_driverless_sweeper,
};
use crate::app::cleanup::{
    log_startup_settings_with_interval, run_cleanup_blocking, spawn_periodic_cleanup_with_interval,
    RetentionSettings,
};
use crate::app::{build_app, build_simple_app, build_state};
use crate::config::AppConfig;

pub struct RunningServers {
    pub base_url: String,
    pub simple_base_url: String,
    shutdown_tx: Option<oneshot::Sender<()>>,
    join_handle: JoinHandle<Result<()>>,
}

impl RunningServers {
    pub async fn shutdown(mut self) -> Result<()> {
        if let Some(tx) = self.shutdown_tx.take() {
            let _ = tx.send(());
        }
        self.join_handle.await?
    }
}

async fn serve_with_shutdown(
    config: Arc<AppConfig>,
    shutdown: impl std::future::Future<Output = ()> + Send + 'static,
) -> Result<()> {
    // 先拿运行时锁再 build_state：build_state 里的启动对账会杀掉库里 running 任务的 worker，
    // 同一个 data/ 上的第二个实例必须在这之前就退出（换了端口的话 bind 也拦不住它）。
    // 锁一直拿到服务退出。
    let _runtime_owner = acquire_owned_runtime_lock(&config)?;
    let state = build_state(config.clone())?;
    let resumed = resume_requeued_pipeline_jobs(&state)?;
    if resumed > 0 {
        tracing::warn!("startup requeued {resumed} durable pipeline job(s) for resume");
    }
    // 只在真实服务里开（和下面的清理一样），单测里的 build_state 不带后台任务。
    let _driverless_sweep_handle = start_driverless_sweeper(&state);
    // 阅读页 HTML 页的旧书补排：清单接口登记，这里一次补一本（原地重新渲染，不花钱）。单测不开，直接调 run_once。
    let _reader_layout_backfill_handle = super::reader_layout_backfill::spawn(state.clone());
    // 翻完以后自动生成学习版（不花钱）；单测不开，直接调 run_once。
    let _study_auto_handle =
        (!cfg!(test) && retainpdf_core::config::env_vars::env_bool("RUST_API_AUTO_STUDY_VERSION", true)).then(|| super::study_auto::spawn(state.clone()));

    // Retention/cleanup is operational maintenance, not startup correctness
    // (unlike `reconcile_owned_runtime` inside `build_state`), so it only runs here - once when the real
    // server actually starts serving - rather than in `build_state` itself,
    // which is also called directly by many unit tests that don't want
    // background retention sweeps touching their fixtures.
    let retention_settings = RetentionSettings::from_env();
    log_startup_settings_with_interval(&retention_settings, config.cleanup.interval);
    let data_root = state.config.data_root.clone();
    if let Err(error) =
        run_cleanup_blocking(retention_settings, state.db.clone(), data_root.clone()).await
    {
        tracing::warn!("startup retention cleanup sweep failed: {error:#}");
    }
    let _cleanup_handle = spawn_periodic_cleanup_with_interval(
        retention_settings,
        state.db.clone(),
        data_root,
        config.cleanup.interval,
    );

    // 书库的后台对账：改了译文、切换了译文版本、同步收进改动后重建全文索引；导出过书文件夹的话刷新它。
    // 只在真实服务里开（单测里的 build_state 不带后台任务），jobsd 进程不开：books/ 只有 API 进程写。
    // RUST_API_LIBRARY_REFRESH_SECS（默认 60）；0 = 关掉。
    let library_refresh_secs = retainpdf_core::config::env_vars::env_u64("RUST_API_LIBRARY_REFRESH_SECS", 60);
    let _library_refresh_handle = (library_refresh_secs > 0).then(|| {
        crate::services::library::spawn_library_refresh(
            crate::services::library::LibraryRefreshDeps {
                db: (*state.db).clone(),
                data_root: state.config.data_root.clone(),
                python_bin: state.config.python_bin.clone(),
                pipeline_command: state.config.pipeline_command.clone(),
            },
            std::time::Duration::from_secs(library_refresh_secs),
        )
    });

    // 端点使用计数:同样属于运维观测,只在真实服务启动时开,不打扰单测。
    // 计数累加式落盘,重启不清零——要的是跨天的样本。
    // 计数是进程全局的（谁先 init 归谁），单测进程里起真实服务（停机测试）时不开，
    // 否则后面所有接口测试的请求都记到那个服务的目录下。
    let _usage_handle = (!cfg!(test)).then(|| {
        super::route_usage::init(&state.config.data_root);
        spawn_periodic_route_usage_flush()
    });

    // 模型价格（用量汇总估算花费）：每天从 models.dev 同步一次。单测不开，免得测试进程连外网。
    let _price_sync_handle = (!cfg!(test))
        .then(|| crate::services::providers::spawn_daily_price_sync(state.config.data_root.clone()))
        .flatten();

    // 安装包不带字体、Typst 时（桌面端设了 RETAIN_PDF_RUNTIME_ASSETS=download），首次启动在后台下好。单测不开。
    if !cfg!(test) {
        crate::services::platform::spawn_runtime_assets_prefetch(
            state.config.data_root.clone(),
            Some(state.config.project_root.clone()),
        );
    }

    // 桌面版设了 RUST_API_ACP_DEFAULT_INSTALL=1：本机 agent 开着时在后台把默认名单（OpenCode、pi、Claude Code 的适配器）里没装的装上。单测不开。
    if !cfg!(test) {
        let flag = std::env::var(crate::services::providers::DEFAULT_INSTALL_ENV).ok();
        let _ = crate::services::providers::spawn_default_installs(
            crate::routes::common::build_acp_config(&state),
            flag.as_deref(),
        );
    }

    // RetainPDF 订阅：后台每隔一会儿把任务已经结束的单去中转结算或取消（第一遍马上跑，接上崩溃前没结的）。单测不开。
    if !cfg!(test) {
        crate::services::providers::spawn_subscription_settler(state.db.as_ref().clone(), state.config.data_root.clone());
    }

    let ask_sessions = state.ask_sessions.clone();
    let sync_service = state.sync.clone();
    let backup_service = state.backup.clone();
    let app = build_app(state.clone());
    let simple_app = build_simple_app(state);

    let bind_ip: IpAddr = config.bind_host.parse()?;
    let addr = SocketAddr::new(bind_ip, config.port);
    let simple_addr = SocketAddr::new(bind_ip, config.simple_port);
    tracing::info!(
        "rust_api auth enabled: {} keys, max running jobs: {}",
        config.api_keys.len(),
        config.max_running_jobs
    );
    tracing::info!("rust_api full api listening on {}", addr);
    tracing::info!("rust_api simple api listening on {}", simple_addr);

    let listener = tokio::net::TcpListener::bind(addr).await?;
    let simple_listener = tokio::net::TcpListener::bind(simple_addr).await?;
    let runtime_record = write_runtime_record(&config, listener.local_addr()?);

    // 停机信号用 watch 通道：两个端口的收连接循环、每个连接、长生命周期后台任务（同步、备份、jobsd 监督）都看它。
    // Notify 的一次性 notify_waiters 可能在任务未处于 await 时错过，watch 不会。
    let (shutdown_tx_watch, shutdown_rx_watch) = tokio::sync::watch::channel(false);
    tokio::spawn(async move {
        shutdown.await;
        let _ = shutdown_tx_watch.send(true);
    });

    // Phase 3（ADR-002）：RUST_API_JOBS_SUPERVISE=1 且 RUST_API_JOBS_MODE=remote 时壳监督 jobsd
    // 多设备同步:关着时每轮直接跳过,开着时定时与对端交换书库。
    let _sync_handle = sync_service.spawn_loop(shutdown_rx_watch.clone());
    // 数据库每天自动备份一份(间隔见平台包 retainpdf-platform 的 backup)。
    let _backup_handle = backup_service.spawn_loop(shutdown_rx_watch.clone());

    // 问答会话：信号一到就收（在答的标 interrupted 存好、agent 进程树结束），事件流跟着结束，不占停机的宽限。
    let mut ask_sessions_stop = shutdown_rx_watch.clone();
    let ask_sessions_handle = tokio::spawn(async move {
        if ask_sessions_stop.wait_for(|stopping| *stopping).await.is_ok() {
            ask_sessions.shutdown().await;
        }
    });

    let mut drain_rx = shutdown_rx_watch.clone();
    // 自己收连接，不用 `axum::serve`：请求头迟迟收不完的连接要到点断开（见 `http_server.rs`）。
    let full_server = serve(listener, app, HEADER_READ_TIMEOUT, shutdown_rx_watch.clone());
    let simple_server = serve(simple_listener, simple_app, HEADER_READ_TIMEOUT, shutdown_rx_watch.clone());
    let jobsd_supervisor_handle =
        crate::runtime::jobsd_supervisor::spawn_jobsd_supervisor(config.clone(), shutdown_rx_watch);
    if jobsd_supervisor_handle.is_some() {
        tracing::info!("jobsd_supervisor enabled: managing retain-jobsd lifecycle");
    }

    // 优雅停机会等每一条还开着的连接：进度流（SSE）只在客户端断开时才结束，页面开着就一直等，
    // `docker stop` 等满 10 秒直接 SIGKILL，监督的子进程来不及收尾。所以收到信号以后最多再等
    // `shutdown_grace_secs`，到点就不等了：丢掉 serve 的 future 往下收尾，剩下的连接在进程退出时断开。
    let grace = std::time::Duration::from_secs(config.shutdown_grace_secs);
    let drain_deadline = async move {
        // 发送端没了（不会再有停机信号）就一直等，不能当成收到了信号。
        if drain_rx.wait_for(|stopping| *stopping).await.is_err() {
            pending::<()>().await;
        }
        tokio::time::sleep(grace).await;
    };
    let served = tokio::select! {
        served = async { tokio::try_join!(full_server, simple_server) } => served,
        () = drain_deadline => {
            tracing::warn!(
                "shutdown: open connections did not finish within {}s (progress streams and the like); closing them",
                grace.as_secs()
            );
            Ok(((), ()))
        }
    };
    if let Some(home) = runtime_record {
        let _ = home.clear_backend_runtime(std::process::id());
    }
    // 服务出错退出时没有停机信号，那个任务不会自己结束，不等它
    if served.is_ok() {
        let _ = ask_sessions_handle.await;
    }
    served?;
    if let Some(handle) = jobsd_supervisor_handle {
        let _ = handle.await;
    }
    Ok(())
}

/// 记下正在运行的后端(`~/.retainpdf/run/backend.json`),命令行 `retainpdf` 靠它找到后端。
/// 只在 `RUST_API_WRITE_RUNTIME_FILE=1` 时写(桌面版、开发脚本打开):测试和别的部署起的后端
/// 不该改用户目录里的东西。
fn write_runtime_record(config: &AppConfig, bound: SocketAddr) -> Option<retainpdf_config::ConfigHome> {
    if std::env::var("RUST_API_WRITE_RUNTIME_FILE").as_deref() != Ok("1") {
        return None;
    }
    let home = match retainpdf_config::ConfigHome::locate() {
        Ok(home) => home,
        Err(error) => {
            tracing::warn!("runtime record skipped: {error:#}");
            return None;
        }
    };
    let host = if bound.ip().is_unspecified() { "127.0.0.1".to_string() } else { bound.ip().to_string() };
    let record = retainpdf_config::BackendRuntime {
        api_base: format!("http://{host}:{}", bound.port()),
        api_key: config.api_keys.iter().min().cloned().unwrap_or_default(),
        data_dir: config.data_root.to_string_lossy().to_string(),
        pid: std::process::id(),
        started_at: crate::models::domain::now_iso(),
    };
    match home.write_backend_runtime(&record) {
        Ok(()) => Some(home),
        Err(error) => {
            tracing::warn!("runtime record not written: {error:#}");
            None
        }
    }
}

pub async fn run_servers(config: AppConfig) -> Result<()> {
    serve_with_shutdown(Arc::new(config), pending()).await
}

pub async fn run_servers_with_shutdown(
    config: AppConfig,
    shutdown: impl std::future::Future<Output = ()> + Send + 'static,
) -> Result<()> {
    serve_with_shutdown(Arc::new(config), shutdown).await
}

pub fn spawn_servers(config: AppConfig) -> RunningServers {
    let base_url = format!("http://{}:{}", config.bind_host, config.port);
    let simple_base_url = format!("http://{}:{}", config.bind_host, config.simple_port);
    let (shutdown_tx, shutdown_rx) = oneshot::channel::<()>();
    let config = Arc::new(config);
    let join_handle = tokio::spawn(async move {
        serve_with_shutdown(config, async move {
            let _ = shutdown_rx.await;
        })
        .await
    });

    RunningServers {
        base_url,
        simple_base_url,
        shutdown_tx: Some(shutdown_tx),
        join_handle,
    }
}

/// 周期把端点计数写盘。60 秒一次:丢掉最后一分钟对「这个端点有没有人用」
/// 毫无影响,而每请求写盘纯属浪费。
fn spawn_periodic_route_usage_flush() -> tokio::task::JoinHandle<()> {
    tokio::spawn(async {
        let mut ticker = tokio::time::interval(std::time::Duration::from_secs(60));
        ticker.tick().await; // interval 的第一 tick 立即返回,跳过
        loop {
            ticker.tick().await;
            super::route_usage::flush();
        }
    })
}
