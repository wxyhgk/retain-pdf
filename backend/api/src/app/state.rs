use std::collections::HashSet;
use std::sync::Arc;

use anyhow::Result;
use tokio::sync::{RwLock, Semaphore};
use tracing::info;

use super::jobs::{adopt_unlinked_job_documents, install_restore_recovery, reconcile_owned_runtime};
use crate::config::AppConfig;
use crate::db::Db;
use crate::services::jobs::{JobDriverRegistry, JobRuntime};
use crate::services::ingest::{UploadService, UploadServiceConfig};

#[derive(Clone)]
pub struct AppState {
    pub config: Arc<AppConfig>,
    pub db: Arc<Db>,
    pub(crate) uploads: Arc<UploadService>,
    pub download_generation: Arc<crate::services::files::DownloadGeneration>,
    pub(crate) query_execution: Arc<crate::services::jobs::QueryExecution>,
    pub canceled_jobs: Arc<RwLock<HashSet<String>>>,
    pub job_slots: Arc<Semaphore>,
    pub job_drivers: Arc<JobDriverRegistry>,
    /// 任务运行时落点（ADR-002）：进程内或远端 jobsd，装配一次此后只读。
    pub job_runtime: Arc<JobRuntime>,
    /// Staged rollout: disabled until worker pause/resume integration is enabled.
    pub model_executor: Option<Arc<crate::services::providers::ModelExecutor>>,
    /// 多设备同步(设置、后台定时同步、状态)。
    pub(crate) sync: Arc<crate::services::platform::SyncService>,
    pub(crate) backup: Arc<crate::services::platform::BackupService>,
    /// 账号、会话（多用户模式）；单机模式下只用来报告模式。
    pub(crate) accounts: Arc<crate::services::accounts::AccountsService>,
    /// 阅读页 HTML 页的旧书补排（2026-11-28）：清单接口登记、后台一次补一本（见 `reader_layout_backfill.rs`）。
    pub(crate) reader_layout_backfill: Arc<std::sync::Mutex<super::reader_layout_backfill::ReaderLayoutBackfill>>,
    /// AI 控制树的控制会话（2026-11-29）：ACP 桥按连接登记，令牌交给 agent；只在内存里，连接断了作废。
    pub(crate) control_sessions: Arc<crate::services::providers::ControlSessions>,
    /// 后端托管的问答会话（2026-12-24）：后端自己当 ACP 客户端，会话的正本在这里，网页随时能断能接。
    pub(crate) ask_sessions: Arc<crate::services::providers::LiveSessions>,
    /// 后端自己发的 AI 专用密钥（2026-12-01，数据目录 `auth/agent-key`）：单机模式启动时没有就生成，换了不用重启；多用户模式不发。
    pub issued_agent_key: Arc<crate::config::IssuedAgentKey>,
    /// AI 专用密钥交翻译的页数额度从哪读（2026-12-02）。
    pub(crate) agent_limits: AgentLimits,
}

/// AI 每天交的翻译页数合计、单个任务页数的默认上限（方案第 3 步，用户可在 `~/.retainpdf/config.toml` 的 `[agent]` 改）。
pub const DEFAULT_AGENT_DAILY_PAGES: u32 = 200;
pub const DEFAULT_AGENT_JOB_MAX_PAGES: u32 = 100;

/// AI 交翻译的页数额度从哪读：平时每次交任务时读 `~/.retainpdf/config.toml`（改了不用重启）；测试给定值。
#[derive(Clone, Debug)]
pub(crate) enum AgentLimits {
    ConfigHome,
    #[cfg_attr(not(test), allow(dead_code))]
    Fixed { daily_pages: u32, job_max_pages: u32 },
}

impl AgentLimits {
    /// AI 交翻译时用的 `~/.retainpdf` 设置（翻译服务商、密钥、OCR，2026-12-26）：每次现读，改了不用重启；读不了当没配。
    /// 测试（`Fixed`）不读用户的真配置。
    pub(crate) fn settings(&self) -> Option<retainpdf_config::Settings> {
        match self {
            Self::Fixed { .. } => None,
            Self::ConfigHome => retainpdf_config::ConfigHome::locate()
                .and_then(|home| home.settings())
                .map_err(|error| tracing::warn!("could not read ~/.retainpdf for an agent translation: {error:#}"))
                .ok(),
        }
    }

    /// 这一次提交用的额度（日期是后端本地日期）。配置读不了就用默认值。
    pub(crate) fn quota(&self) -> crate::services::jobs::AgentQuota {
        let (daily_pages, job_max_pages) = match self {
            Self::Fixed { daily_pages, job_max_pages } => (*daily_pages, *job_max_pages),
            Self::ConfigHome => {
                let settings = retainpdf_config::ConfigHome::locate().and_then(|home| home.settings());
                let pick = |value: Option<u64>, default: u32| value.map_or(default, |value| u32::try_from(value).unwrap_or(u32::MAX));
                match settings {
                    Ok(settings) => (
                        pick(settings.agent_daily_pages, DEFAULT_AGENT_DAILY_PAGES),
                        pick(settings.agent_job_max_pages, DEFAULT_AGENT_JOB_MAX_PAGES),
                    ),
                    Err(error) => {
                        tracing::warn!("could not read the agent page quota from ~/.retainpdf; using the defaults: {error:#}");
                        (DEFAULT_AGENT_DAILY_PAGES, DEFAULT_AGENT_JOB_MAX_PAGES)
                    }
                }
            }
        };
        crate::services::jobs::AgentQuota {
            daily_pages,
            job_max_pages,
            local_date: chrono::Local::now().format("%Y-%m-%d").to_string(),
        }
    }
}

/// 后端托管的问答会话：存取接到书库，起 agent 用现在的配置和密钥。
pub(crate) fn build_ask_sessions(
    config: &Arc<AppConfig>,
    db: &Arc<Db>,
    issued_agent_key: &Arc<crate::config::IssuedAgentKey>,
    control_sessions: &Arc<crate::services::providers::ControlSessions>,
) -> Arc<crate::services::providers::LiveSessions> {
    let (config, issued_agent_key) = (config.clone(), issued_agent_key.clone());
    crate::services::providers::LiveSessions::new(
        Arc::new(crate::services::library::AskLiveStore::new(db.as_ref().clone())),
        Arc::new(crate::services::providers::AcpLauncher(move || crate::routes::common::acp_config(&config, &issued_agent_key))),
        control_sessions.clone(),
        crate::services::providers::AskLiveLimits::default(),
    )
}

pub fn build_state(config: Arc<AppConfig>) -> Result<AppState> {
    let db = Arc::new(Db::new(
        config.jobs_db_path.clone(),
        config.data_root.clone(),
    ));
    db.init()?;
    reconcile_owned_runtime(config.as_ref(), db.as_ref())?;
    let adopted = adopt_unlinked_job_documents(config.as_ref(), db.as_ref())?;
    if adopted > 0 {
        info!("library: registered {adopted} job source pdf(s) as documents");
    }

    let canceled_jobs = Arc::new(RwLock::new(HashSet::new()));
    let job_runtime = Arc::new(if config.jobs_service.is_remote() {
        // 钥匙单源：下发壳自己的 key 集合首项
        let api_key = {
            let mut sorted: Vec<_> = config.api_keys.iter().cloned().collect();
            sorted.sort();
            sorted.first().cloned().unwrap_or_default()
        };
        JobRuntime::remote(&config.jobs_service, api_key)
    } else {
        JobRuntime::in_process(canceled_jobs.clone())
    });

    let model_executor = if std::env::var("RETAIN_MODEL_EXECUTOR_ENABLED").as_deref() == Ok("1") {
        Some(Arc::new(
            crate::services::providers::ModelExecutor::new(
                db.clone(),
                config.data_root.clone(),
            )?,
        ))
    } else {
        None
    };
    let sync = Arc::new(crate::services::platform::SyncService::new(
        db.clone(),
        config.data_root.clone(),
    ));
    let accounts = Arc::new(crate::services::accounts::AccountsService::new(
        db.clone(),
        config.accounts.clone(),
    ));
    if let Some(admin) = accounts.bootstrap_admin().map_err(|error| anyhow::anyhow!("{error}"))? {
        info!("multi-user mode: created the first administrator `{admin}` from RETAIN_BOOTSTRAP_ADMIN_*");
    }
    let issued_agent_key = if config.accounts.mode.is_multi() {
        crate::config::IssuedAgentKey::disabled()
    } else {
        crate::config::IssuedAgentKey::load_or_create(&config.data_root)?
    };
    let issued_agent_key = Arc::new(issued_agent_key);
    let control_sessions = crate::services::providers::ControlSessions::new();
    let ask_sessions = build_ask_sessions(&config, &db, &issued_agent_key, &control_sessions);
    // 上次没收干净的 agent 进程、没答完的回答（后端被强杀过）：和上面的任务对账一样，这时库只有我们在用
    ask_sessions.recover();
    let state = AppState {
        accounts,
        issued_agent_key,
        agent_limits: AgentLimits::ConfigHome,
        uploads: Arc::new(UploadService::new(
            db.clone(),
            UploadServiceConfig {
                uploads_dir: config.uploads_dir.clone(),
                worker_command: config.worker_command.clone(),
                upload_max_bytes: config.upload_max_bytes,
                upload_max_pages: config.upload_max_pages,
                min_free_disk_bytes: config.min_free_disk_bytes,
                processing: config.upload_processing.clone(),
            },
        )),
        model_executor,
        sync: sync.clone(),
        backup: Arc::new(crate::services::platform::BackupService::new(db.clone(), sync)),
        config: config.clone(),
        db,
        download_generation: Arc::default(),
        reader_layout_backfill: Arc::default(),
        control_sessions,
        ask_sessions,
        query_execution: Arc::default(),
        canceled_jobs,
        job_slots: Arc::new(Semaphore::new(config.max_running_jobs)),
        job_drivers: Arc::default(),
        job_runtime,
    };
    install_restore_recovery(&state);
    Ok(state)
}

#[cfg(test)]
mod tests;
