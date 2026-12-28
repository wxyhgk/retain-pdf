//! 不经 `build_state` 的 `AppState` 装配。
//!
//! 服务层单测（glossaries、jobs/creation）要的是「一个字段齐全的 AppState」，
//! 不想要 `build_state` 附带的建库、旧 workflow 清理、启动对账与远端 jobsd 判定；
//! AI 网关的健康探针也固定报 0，避免碰真实的 AI 服务状态。两处原本各抄一份，
//! 收在这里后 `AppState` 加字段只需改一处。

use std::collections::HashSet;
use std::sync::Arc;

use tokio::sync::{RwLock, Semaphore};

use crate::config::AppConfig;
use crate::db::Db;
use crate::AppState;

/// 按 `config` 装配：库不初始化（需要的测试自己 `state.db.init()`），
/// 任务运行时固定 in-process，并发槽固定 1。
pub(crate) fn assemble_app_state(config: Arc<AppConfig>) -> AppState {
    let db = Arc::new(Db::new(
        config.jobs_db_path.clone(),
        config.data_root.clone(),
    ));
    let sync = Arc::new(crate::services::platform::SyncService::new(
        db.clone(),
        config.data_root.clone(),
    ));
    let control_sessions = crate::services::providers::ControlSessions::new();
    let issued_agent_key = Arc::new(crate::config::IssuedAgentKey::disabled());
    AppState {
        ask_sessions: crate::app::build_ask_sessions(&config, &db, &issued_agent_key, &control_sessions),
        accounts: Arc::new(crate::services::accounts::AccountsService::new(
            db.clone(),
            config.accounts.clone(),
        )),
        uploads: Arc::new(crate::services::ingest::UploadService::new(
            db.clone(),
            crate::services::ingest::UploadServiceConfig {
                uploads_dir: config.uploads_dir.clone(),
                worker_command: config.worker_command.clone(),
                upload_max_bytes: config.upload_max_bytes,
                upload_max_pages: config.upload_max_pages,
                min_free_disk_bytes: config.min_free_disk_bytes,
                processing: config.upload_processing.clone(),
            },
        )),
        model_executor: None,
        sync: sync.clone(),
        backup: Arc::new(crate::services::platform::BackupService::new(db.clone(), sync)),
        config,
        db,
        download_generation: Arc::default(),
        reader_layout_backfill: Arc::default(),
        control_sessions,
        issued_agent_key,
        // 测试不读开发者自己的 ~/.retainpdf
        agent_limits: crate::app::AgentLimits::Fixed {
            daily_pages: crate::app::DEFAULT_AGENT_DAILY_PAGES,
            job_max_pages: crate::app::DEFAULT_AGENT_JOB_MAX_PAGES,
        },
        query_execution: Arc::default(),
        canceled_jobs: Arc::new(RwLock::new(HashSet::new())),
        job_slots: Arc::new(Semaphore::new(1)),
        job_drivers: Arc::default(),
        job_runtime: Arc::new(crate::services::jobs::JobRuntime::in_process(
            Arc::new(RwLock::new(HashSet::new())),
        )),
    }
}
