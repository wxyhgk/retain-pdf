//! 起一个 agent：起进程、握手、开或接上会话、把用户选过的设置项设回去。单独一个任务跑，会话那边随时能按停止（丢掉任务，
//! 进程跟着收掉）。每一步有时限，失败带 agent 的 stderr 最后一行。

use std::path::PathBuf;
use std::sync::{Arc, Mutex};

use serde_json::{Map, Value};

use super::errors::{mask_secrets, tidy, Reason, RpcError};
use super::hub::{Launcher, SessionSpec};
use super::process::{spawn, AgentChild, Cleanup};
use super::protocol::{self, AgentCaps, CallError, Handshake, SessionPlace};
use super::store::LiveStore;
use super::view::{ConfigOption, Notice, TurnError};
use super::wire::Connection;
use super::LiveLimits;
use crate::acp::pi::PI_ERROR_FILE_ENV;
use crate::acp::{attach_control_session, AgentProcess, ControlKeep, ControlSession, ControlSessions, PermissionAsk, SessionDefaults, PI_AGENT_ID};

pub struct StartPlan {
    pub spec: SessionSpec,
    pub launcher: Arc<dyn Launcher>,
    pub control: Arc<ControlSessions>,
    pub store: Arc<dyn LiveStore>,
    pub limits: LiveLimits,
    /// agent 那边原来的会话；None 就新开。
    pub resume: Option<String>,
    /// 用户选过的设置项。
    pub config: Map<String, Value>,
    /// 进程起来以后把「怎么算收干净」放这里：任务被丢掉也有人等得到。
    pub cleanup: Arc<Mutex<Option<Cleanup>>>,
}

/// 开着的 agent 和它的会话。
pub struct LiveAgent {
    pub connection: Connection,
    pub child: AgentChild,
    pub caps: AgentCaps,
    pub session_id: String,
    /// 会话是新开的，而且 agent 不会自己取前文：第一问前面要带上。
    pub context_due: bool,
    /// 去掉选模型那一项（`retainpdf-pi`）。
    pub hide_model: bool,
    /// agent 自己不报、另写在文件里的模型报错（`retainpdf-pi`，见 [`PI_ERROR_FILE_ENV`]）。
    pub model_errors: Option<ModelErrors>,
    pub _control: ControlKeep,
}

/// 模型报错的文件：发问之前清掉，收尾时看有没有。
pub struct ModelErrors {
    path: PathBuf,
    secrets: Vec<String>,
}

impl ModelErrors {
    fn of(process: &AgentProcess, secrets: &[String]) -> Option<Self> {
        let (_, path) = process.env.iter().find(|(name, _)| name == PI_ERROR_FILE_ENV)?;
        Some(Self { path: path.into(), secrets: secrets.to_vec() })
    }

    pub async fn clear(&self) {
        let _ = tokio::fs::remove_file(&self.path).await;
    }

    /// 这一轮最后一次问模型是报错结束的：什么错。
    pub async fn last(&self) -> Option<TurnError> {
        let text = tokio::fs::read(&self.path).await.ok()?;
        let written: Value = serde_json::from_slice(&text).ok()?;
        let message = mask_secrets(written.get("message").and_then(Value::as_str).unwrap_or(""), &self.secrets);
        Some(RpcError { code: 0, message, data: Value::Null }.classify())
    }
}

pub struct Started {
    pub agent: LiveAgent,
    pub asks: tokio::sync::mpsc::Receiver<PermissionAsk>,
    /// agent 报的设置项；没报是 None。
    pub options: Option<Vec<ConfigOption>>,
    /// 会话登记之前到的更新，按到的顺序。
    pub early: Vec<Value>,
    pub notices: Vec<Notice>,
    /// 原来的会话 agent 那边没有了，这个是新开的。
    pub recreated: bool,
}

pub struct StartFailure {
    pub error: TurnError,
    /// 是 agent 自己倒下的（退出、不回应）：短时间连着几次就不再自动起。
    pub crashed: bool,
}

impl StartFailure {
    fn new(reason: Reason, message: impl Into<String>, crashed: bool) -> Self {
        Self { error: reason.error(message), crashed }
    }
}

/// 后端交给 agent 的密钥：环境变量里名字像密钥的，和补进会话的 `retainpdf mcp` 的那几个。
fn handed_secrets(process: &AgentProcess, defaults: &SessionDefaults) -> Vec<String> {
    let secret_name = |name: &str| ["KEY", "TOKEN", "SECRET", "CONTROL_SESSION", "PASSWORD"].iter().any(|part| name.to_ascii_uppercase().contains(part));
    let mcp_env = defaults.mcp_server.as_ref().and_then(|server| server.get("env")).and_then(Value::as_array).cloned().unwrap_or_default();
    let mcp = mcp_env.iter().filter_map(|entry| Some((entry.get("name")?.as_str()?.to_string(), entry.get("value")?.as_str()?.to_string())));
    let mut secrets: Vec<String> = process
        .env
        .iter()
        .cloned()
        .chain(mcp)
        .filter(|(name, value)| secret_name(name) && value.len() >= 6)
        .map(|(_, value)| value)
        .collect();
    secrets.sort_by_key(|secret| std::cmp::Reverse(secret.len()));
    secrets.dedup();
    secrets
}

pub async fn start_agent(plan: StartPlan) -> Result<Started, StartFailure> {
    let StartPlan { spec, launcher, control, store, limits, resume, config, cleanup } = plan;
    let launching = {
        let spec = spec.clone();
        tokio::task::spawn_blocking(move || launcher.launch(&spec))
    };
    let (mut process, mut defaults) = launching
        .await
        .map_err(|_| StartFailure::new(Reason::AgentStartFailed, "起 agent 的准备没做完", false))?
        .map_err(|error| StartFailure::new(Reason::AgentStartFailed, tidy(&error.to_string(), &[]), false))?;
    // AI 控制树的控制会话，跟着这个进程一起活：令牌交给 agent，进程没了作废
    let registration = control.register(ControlSession {
        agent_id: spec.agent_id.clone(),
        job_id: spec.book.as_ref().map(|book| book.job_id.clone()),
        document_id: spec.book.as_ref().and_then(|book| book.document_id.clone()),
        conversation_id: Some(spec.conversation_id.clone()),
    });
    let (token, asks, keep) = registration.split();
    attach_control_session(&mut process, &mut defaults, &token);
    let secrets = handed_secrets(&process, &defaults);
    let model_errors = ModelErrors::of(&process, &secrets);
    tracing::info!(agent = %spec.agent_id, program = %process.program.display(), resume = resume.is_some(), "ask session: starting the agent");
    let run_id = format!("run-{:016x}{:016x}", fastrand::u64(..), fastrand::u64(..));
    let spawned = spawn(process, run_id, &spec.agent_id, &spec.conversation_id, secrets.clone(), store, &limits)
        .await
        .map_err(|error| StartFailure::new(Reason::AgentStartFailed, tidy(&error, &secrets), true))?;
    let mut child = spawned.child;
    *cleanup.lock().unwrap_or_else(|poisoned| poisoned.into_inner()) = Some(child.cleanup());
    let mut connection = Connection::new(spawned.stdin, spawned.stdout, limits.max_message_bytes, secrets);
    let place = SessionPlace {
        cwd: defaults.cwd.as_deref().unwrap_or(&std::env::temp_dir()).to_string_lossy().into_owned(),
        mcp_servers: defaults.mcp_server.clone().into_iter().collect(),
    };
    let mut handshake = Handshake { connection: &mut connection, early: Vec::new(), max_early: limits.max_early_updates };
    let opened = open(&mut handshake, &place, resume, &limits).await;
    let early = std::mem::take(&mut handshake.early);
    let opened = match opened {
        Ok(opened) => opened,
        Err((step, error)) => return Err(explain(step, error, &mut child).await),
    };
    let mut options = opened.options;
    if defaults.hide_model_option {
        options.iter_mut().for_each(protocol::hide_model_option);
    }
    // 开会话前后到的设置项更新比结果里的新
    for update in &early {
        if let Some((session, protocol::AgentUpdate::Config(mut newer))) = protocol::parse_update(update) {
            if session == opened.session_id {
                if defaults.hide_model_option {
                    protocol::hide_model_option(&mut newer);
                }
                options = Some(newer);
            }
        }
    }
    let mut notices = Vec::new();
    let lost = restore_config(&mut connection, &opened.session_id, &mut options, &config, defaults.hide_model_option, &limits)
        .await
        .map_err(|gone| (Step::Config, gone));
    let lost = match lost {
        Ok(lost) => lost,
        Err((step, error)) => return Err(explain(step, error, &mut child).await),
    };
    if !lost.is_empty() {
        notices.push(Notice {
            code: "config_not_restored".into(),
            message: format!("以前选的设置没能恢复（{}），这次用 agent 自己的默认", lost.join("、")),
        });
    }
    Ok(Started {
        agent: LiveAgent {
            connection,
            child,
            context_due: opened.fresh && !opened.caps.conversation && spec.agent_id != PI_AGENT_ID,
            caps: opened.caps,
            session_id: opened.session_id,
            hide_model: defaults.hide_model_option,
            model_errors,
            _control: keep,
        },
        asks,
        options,
        early,
        notices,
        recreated: opened.recreated,
    })
}

struct Opened {
    caps: AgentCaps,
    session_id: String,
    options: Option<Vec<ConfigOption>>,
    fresh: bool,
    recreated: bool,
}

#[derive(Clone, Copy, PartialEq, Eq)]
enum Step {
    Initialize,
    New,
    Resume,
    Config,
}

/// 能接就接（`resume`），不能就载入（`load`）；agent 说没有这个会话，或者两样都不会，才新开。别的错误原样报上去。
async fn open(
    handshake: &mut Handshake<'_>,
    place: &SessionPlace,
    resume: Option<String>,
    limits: &LiveLimits,
) -> Result<Opened, (Step, CallError)> {
    let caps = handshake.initialize(limits.initialize).await.map_err(|error| (Step::Initialize, error))?;
    let mut recreated = false;
    if let Some(id) = resume.filter(|_| caps.resume || caps.load) {
        let result = if caps.resume {
            handshake.resume_session(&id, place, limits.open_session).await
        } else {
            handshake.load_session(&id, place, limits.open_session, limits.settle_quiet, limits.settle_max).await
        };
        match result {
            Ok(options) => return Ok(Opened { caps, session_id: id, options, fresh: false, recreated: false }),
            Err(CallError::Refused(error)) if error.session_missing() => {
                tracing::info!("ask session: the agent no longer has its session; opening a new one");
                recreated = true;
            }
            Err(error) => return Err((Step::Resume, error)),
        }
    }
    let (session_id, options) = handshake.new_session(place, limits.open_session).await.map_err(|error| (Step::New, error))?;
    Ok(Opened { caps, session_id, options, fresh: true, recreated })
}

/// 用户选过的设置项设回去；设不回去的（agent 不认这一项、这个值，或者报错）返回名字。
async fn restore_config(
    connection: &mut Connection,
    session_id: &str,
    options: &mut Option<Vec<ConfigOption>>,
    config: &Map<String, Value>,
    hide_model: bool,
    limits: &LiveLimits,
) -> Result<Vec<String>, CallError> {
    let mut lost = Vec::new();
    for (id, value) in config {
        let Some(option) = options.iter().flatten().find(|option| option.id == *id) else {
            lost.push(id.clone());
            continue;
        };
        if option.current_value == *value {
            continue;
        }
        if !option.accepts(value) {
            lost.push(option.name.clone());
            continue;
        }
        let name = option.name.clone();
        let mut handshake = Handshake { connection, early: Vec::new(), max_early: limits.max_early_updates };
        match handshake.set_config(session_id, id, value, limits.set_config).await {
            Ok(newer) => apply_config(options, newer, id, value, hide_model),
            Err(CallError::Refused(_) | CallError::TimedOut { .. }) => lost.push(name),
            Err(gone) => return Err(gone),
        }
    }
    Ok(lost)
}

/// 改完一项以后：agent 回了整份就用它的，没回就只换这一项的当前值。
pub fn apply_config(options: &mut Option<Vec<ConfigOption>>, newer: Option<Vec<ConfigOption>>, id: &str, value: &Value, hide_model: bool) {
    match newer {
        Some(mut newer) => {
            if hide_model {
                protocol::hide_model_option(&mut newer);
            }
            *options = Some(newer);
        }
        None => {
            if let Some(option) = options.iter_mut().flatten().find(|option| option.id == id) {
                option.current_value = value.clone();
            }
        }
    }
}

async fn explain(step: Step, error: CallError, child: &mut AgentChild) -> StartFailure {
    let what = match step {
        Step::Initialize => "握手",
        Step::New => "开会话",
        Step::Resume => "接上原来的会话",
        Step::Config => "恢复设置",
    };
    match error {
        CallError::Refused(error) => refused(step, what, &error),
        CallError::TimedOut { method, after } => {
            let tail = child.last_stderr().map(|line| format!("：{line}")).unwrap_or_default();
            StartFailure::new(Reason::AgentTimeout, format!("agent {what}（{method}）{} 秒没有回应{tail}", seconds(after)), true)
        }
        CallError::Gone { too_long: true } => StartFailure::new(Reason::MessageTooLarge, "agent 发来的一条消息太大，没法接着读", true),
        CallError::Gone { too_long: false } => StartFailure::new(Reason::AgentExited, child.exit_summary().await, true),
    }
}

fn refused(step: Step, what: &str, error: &RpcError) -> StartFailure {
    let mut classified = error.classify();
    // 分得出是登录、余额这些的照实说；分不出的，说清是哪一步
    if classified.reason == Reason::AgentError.as_str() {
        let reason = if step == Step::Resume { Reason::ResumeFailed } else { Reason::AgentStartFailed };
        classified = reason.error(format!("agent {what}失败：{}", classified.message));
    }
    StartFailure { error: classified, crashed: false }
}

fn seconds(duration: std::time::Duration) -> String {
    let seconds = duration.as_secs_f64();
    if seconds.fract() == 0.0 { format!("{seconds:.0}") } else { format!("{seconds:.1}") }
}
