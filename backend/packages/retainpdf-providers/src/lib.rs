//! 服务商：凭据库（`credentials`）、模型调用（`model_executor`、`model_requests_api`）、阅读页提问的 ACP 桥（`acp`）、
//! 服务商连通性和额度探测（`provider_probe`、`provider_api`）、模型价格（`pricing`，用量汇总估算花费）、
//! 各家错误码目录（`error_codes`，数据在包里的 `error-codes/`）、
//! 服务商报错里的业务码和「限流还是欠费」的判断（`upstream_limits`）。

mod acp;
mod credentials;
mod error_codes;
mod model_executor;
mod model_provider_headers;
mod model_requests_api;
mod pricing;
mod provider_api;
mod provider_probe;
mod subscription;
mod upstream_limits;

// 门面：领域外只能用这里导出的东西，子模块都是私有的（见 BOUNDARIES.md「Domain Facades」）。
pub use acp::{
    ask_agent_main, run_ask_agent_if_requested, AskHttp,
    agents_view, ask_job_id, attach_control_session, is_builtin_agent, loopback_base_url, prepare_agent, run_bridge,
    run_bridge_with_asks, AcpConfig, ControlKeep, ControlRegistration, ControlSession, ControlSessions, PermissionAnswer, PermissionAsk,
    CONTROL_SESSION_ENV, CONTROL_SESSION_HEADER,
    AcpConnectQuery, AgentDistribution, AgentKind, AgentProcess, AgentView, AgentsView, AskBook, BridgeOut,
    LocalAgentsView, SessionDefaults, BUILTIN_AGENT_ID, CLOSE_AGENT_ENDED, PI_AGENT_ID, install_agent,
    remove_pi_sessions, PiSessionsRemoved, summarize_ask_conversation, AskSummary,
    spawn_default_installs, AgentInstallView, InstallMethod, InstallState, AGENTS_DIR_NAME, DEFAULT_INSTALL_ENV,
    NODE_DIR_ENV, NODE_BIN_ENV, default_openui_check_dir, default_openui_dir, OPENUI_CHECK_DIR_ENV, OPENUI_DIR_ENV,
};
pub use acp::live::{
    check_agent_access, AcpLauncher, AskEventsQuery, AskSessionCancelView, AskSessionClosedView, AskSessionConfigView, AskSessionListView,
    AnswerInput as AskAnswerInput, AskFailureReason, BegunTurn, Block as AskBlock, ConfigOption as AskConfigOption,
    EventEnvelope as AskEventEnvelope, FeedItem as AskFeedItem, Launcher as AskAgentLauncher, LiveLimits as AskLiveLimits, LiveSessions, LiveStore,
    LoggedEvent as AskLoggedEvent, PromptAccepted, PromptBlock, PromptInput, PromptState, RequestResolution, ResetNotice as AskResetNotice,
    SessionEvent as AskSessionEvent, SessionHandle as AskSessionHandle, SessionSnapshot as AskSessionSnapshot, SessionSpec as AskSessionSpec,
    SessionState as AskSessionState, SessionSummary as AskSessionSummary, Subscription as AskSubscription, ToolStatus as AskToolStatus,
    TurnStatus as AskTurnStatus, TurnView as AskTurnView,
};
pub use credentials::{
    acquire_credential_usage_lock, delete_unreferenced_managed_credential,
    get_or_create_managed_credential, CredentialUsageLock,
};
pub use credentials::api::{
    create_credential, delete_credential, get_credential_metadata, list_credentials,
    update_credential, CreateCredentialInput, CredentialDeleteView, CredentialListView,
    CredentialMutationView, DeleteCredentialQuery, ListCredentialQuery, UpdateCredentialInput,
};
pub use error_codes::{
    provider_error_catalogue, FailureProducer, GapPriority, HandlingAction, HandlingStatus,
    ProviderErrorCatalogueView, ProviderErrorCategory, ProviderErrorCategoryId, ProviderErrorCodesQuery,
    ProviderErrorEntry, ProviderErrorIssue, ProviderErrorSource, ProviderErrorVendor, ProviderKind,
    RetainpdfFailureCodeRecord, RetainpdfFailureCodeView, RetainpdfHandling, PROVIDER_ERROR_CODES_SCHEMA,
};
pub use model_executor::{ModelConnectionPolicy, ModelExecutor};
pub use model_requests_api::{ModelConnection, ModelRequest, ModelRequestsApi};
pub use pricing::{
    peak_multiplier, price_sync_url, spawn_daily_price_sync, sync_price_book, CostEstimate, CNY_PER_USD, Price, PriceTierView, PriceView, PriceBasis, PriceBook, PriceSyncOutcome, TokenCounts,
};
pub use provider_api::{
    ask_translation_model, list_translation_models, query_deepseek_balance, validate_deepseek_token, validate_mineru_token, validate_paddle_token,
    AskImage, AskUsageView, DeepSeekBalanceView, DeepSeekTokenValidationRequest, MineruTokenValidationRequest,
    ProviderProbeView, TranslationModelAskRequest, TranslationModelAskView, TranslationModelListView, TranslationModelView, TranslationModelsRequest, PaddleTokenValidationRequest, ProviderApiDeps,
};
pub use provider_probe::{
    validate_deepseek_token_view, validate_mineru_token_view, validate_paddle_token_view,
    validate_provider_base_url, PrivateTargets, ProbePolicy,
};
pub use subscription::{
    activate_subscription, deactivate_subscription, subscription_relay_url_from_env, subscription_status,
    abandon_subscription_order, continuation_price, open_subscription_order, record_subscription_order, settle_subscription_orders,
    spawn_subscription_settler, ContinuationPrice, SubscriptionOrder, SubscriptionOrderMode, SubscriptionSettleRule,
    ActivateSubscriptionInput, RelayAccount, SubscriptionProblem, SubscriptionView, RELAY_URL_ENV as SUBSCRIPTION_RELAY_URL_ENV,
};
pub use upstream_limits::{classify_upstream_limit, upstream_error_code, UpstreamLimit, UpstreamLimitKind};
