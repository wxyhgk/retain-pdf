mod cleanup;
pub(crate) mod endpoints;
mod http_server;
mod idempotency;
mod jobs;
pub(crate) mod reader_layout_backfill;
pub(crate) mod study_auto;
mod panic_response;
mod request_log;
mod response_compression;
mod response_headers;
mod route_usage;
mod router;
mod server;
mod state;

pub use cleanup::{
    log_startup_settings, log_startup_settings_with_interval, run_cleanup_blocking, run_cleanup_once,
    spawn_periodic_cleanup, spawn_periodic_cleanup_with_interval, RetentionSettings,
};
pub use jobs::build_jobs_facade_from_state;
#[cfg(test)]
pub(crate) use jobs::build_jobs_facade_with_launcher;
pub use router::{build_app, build_simple_app};
pub(crate) use router::registered_endpoints;
#[cfg(test)]
pub(crate) use router::build_app_with;
pub(crate) use route_usage::render_prometheus as render_route_metrics;

#[cfg(test)]
pub(crate) fn log_access_for_tests(method: &str, route: Option<&str>, status: u16, latency: std::time::Duration) {
    request_log::log_access(method, route, status, latency, false, Some("req-42"));
}
pub use jobs::stop_owned_workers_after_shutdown;
pub use server::{run_servers, run_servers_with_shutdown, spawn_servers, RunningServers};
pub use state::{build_state, AppState};
#[cfg(test)]
pub(crate) use state::{build_ask_sessions, AgentLimits, DEFAULT_AGENT_DAILY_PAGES, DEFAULT_AGENT_JOB_MAX_PAGES};

pub fn build_model_requests_api_from_state(
    state: &AppState,
) -> crate::services::providers::ModelRequestsApi {
    crate::services::providers::ModelRequestsApi::new(
        state.db.clone(),
        state.model_executor.clone(),
    )
}
