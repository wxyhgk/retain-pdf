//! 后端托管的问答会话：起真的假 agent（`fake_agent.rs`，走 stdio）逐条对照方案末尾那张表。
//! 时限都调到几百毫秒；等东西一律「等到为止」（上限很宽），不靠睡够时间。

mod agent;
mod fake_agent;
mod prompts;
mod recovery;
mod watching;

use std::path::PathBuf;
use std::sync::{Arc, Mutex};
use std::time::Duration;

use retainpdf_api_base::error::AppError;
use retainpdf_data::db::{
    AskAgentProcessRecord, AskAgentSessionRecord, AskAnswerSave, AskConversationMessageRecord, AskTurnBegun, Db, NewAskConversationMessage,
};
use retainpdf_proc::test_fixtures::{is_test_program, own_group, program_stdout, test_program};
use serde_json::{Map, Value};

use super::*;
use crate::acp::{AgentProcess, ControlSessions, SessionDefaults};

/// 上层那份存取的样子（真的在书库包里），直接接数据库；前文就是「之前的对话：」加上所有定稿的消息。
struct DbStore(Db);

impl LiveStore for DbStore {
    fn check_conversation(&self, conversation_id: &str) -> Result<(), AppError> {
        self.0.get_ask_conversation(conversation_id)?.map(|_| ()).ok_or_else(|| AppError::not_found("no conversation"))
    }
    fn begin_turn(&self, conversation_id: &str, agent_id: &str, question: &NewAskConversationMessage) -> Result<BegunTurn, AppError> {
        match self.0.begin_ask_turn(conversation_id, agent_id, question, 1000)? {
            AskTurnBegun::Begun { user, answer, heard } => Ok(BegunTurn::New { user, answer, heard }),
            AskTurnBegun::Duplicate { user, answer } => Ok(BegunTurn::Asked { user, answer }),
            other => Err(AppError::conflict_because("ask_conversation_not_open", format!("{other:?}"))),
        }
    }
    fn asked(
        &self,
        conversation_id: &str,
        client_message_id: &str,
    ) -> Result<Option<(AskConversationMessageRecord, Option<AskConversationMessageRecord>)>, AppError> {
        Ok(self.0.asked_message(conversation_id, client_message_id)?)
    }
    fn save_answer(&self, message_id: &str, save: &AskAnswerSave) -> Result<bool, AppError> {
        Ok(self.0.save_ask_answer(message_id, save)?)
    }
    fn streaming_answers(&self) -> Result<Vec<AskConversationMessageRecord>, AppError> {
        Ok(self.0.streaming_ask_answers()?)
    }
    fn context_text(&self, conversation_id: &str, _document_id: Option<&str>) -> Result<String, AppError> {
        let messages = self.0.list_live_ask_conversation_messages(conversation_id, None, 100)?;
        let current = messages.iter().find(|message| message.status == "streaming").map_or(i64::MAX, |answer| answer.seq - 1);
        let lines: Vec<String> = messages.iter().filter(|m| m.seq < current && !m.text.is_empty()).map(|m| m.text.clone()).collect();
        Ok(if lines.is_empty() { String::new() } else { format!("之前的对话：{}", lines.join("｜")) })
    }
    fn compaction_due(&self, conversation_id: &str) -> Result<bool, AppError> {
        Ok(self.0.ask_message_chars_after(conversation_id, 0)? > 1000)
    }
    fn agent_session(&self, conversation_id: &str, agent_id: &str, options_key: &str) -> Result<AskAgentSessionRecord, AppError> {
        Ok(self.0.ask_agent_session(conversation_id, agent_id, options_key)?)
    }
    fn agent_session_is_current(&self, conversation_id: &str, agent_id: &str, before: &str) -> Result<bool, AppError> {
        Ok(self.0.ask_agent_session_is_current(conversation_id, agent_id, before)?)
    }
    fn remember_agent_session(&self, conversation_id: &str, agent_id: &str, session_id: Option<&str>, heard: &str) -> Result<(), AppError> {
        Ok(self.0.remember_ask_agent_session(conversation_id, agent_id, session_id, heard)?)
    }
    fn remember_config(
        &self,
        conversation_id: &str,
        agent_id: &str,
        config: &Map<String, Value>,
        options: Option<&Value>,
        options_key: &str,
    ) -> Result<(), AppError> {
        Ok(self.0.remember_ask_agent_config(conversation_id, agent_id, config, options, options_key)?)
    }
    fn record_process(&self, record: &AskAgentProcessRecord) -> Result<(), AppError> {
        Ok(self.0.record_ask_agent_process(record)?)
    }
    fn forget_process(&self, run_id: &str) -> Result<(), AppError> {
        Ok(self.0.forget_ask_agent_process(run_id)?)
    }
    fn recorded_processes(&self) -> Result<Vec<AskAgentProcessRecord>, AppError> {
        Ok(self.0.ask_agent_processes()?)
    }
}

/// 交给假 agent 的一把「密钥」：哪儿都不该看见它。
const HANDED_KEY: &str = "handed-secret-0123456789";

/// 平时什么都不做；[`FakeLauncher`] 起这个测试程序时当假 agent。
#[test]
fn agent_program() {
    if is_test_program("agent_program") {
        fake_agent::run();
    }
}

struct FakeLauncher {
    fake: Arc<Mutex<String>>,
    dir: PathBuf,
}

impl Launcher for FakeLauncher {
    fn launch(&self, _spec: &SessionSpec) -> Result<(AgentProcess, SessionDefaults), AppError> {
        let (program, args) = test_program(module_path!(), "agent_program");
        let process = AgentProcess {
            program: program.into(),
            args,
            env: vec![
                ("FAKE".into(), self.fake.lock().unwrap().clone()),
                ("FAKE_LOG".into(), self.dir.join("heard.log").to_string_lossy().into_owned()),
                ("FAKE_STATE".into(), self.dir.join("sessions").to_string_lossy().into_owned()),
                ("RETAIN_ASK_API_KEY".into(), HANDED_KEY.into()),
                (crate::acp::pi::PI_ERROR_FILE_ENV.into(), self.dir.join("model-error.json").to_string_lossy().into_owned()),
            ],
            env_remove: vec![],
            cwd: None,
            scratch_dir: None,
        };
        Ok((process, SessionDefaults { cwd: Some(self.dir.clone()), ..Default::default() }))
    }
}

struct World {
    dir: PathBuf,
    db: Db,
    fake: Arc<Mutex<String>>,
    control: Arc<ControlSessions>,
    sessions: Arc<LiveSessions>,
    conversation: String,
}

fn quick() -> LiveLimits {
    LiveLimits {
        cancel_grace: Duration::from_millis(400),
        command_grace: Duration::from_millis(100),
        save_every: Duration::from_millis(50),
        stdin_grace: Duration::from_millis(200),
        term_grace: Duration::from_millis(300),
        ..LiveLimits::default()
    }
}

fn world_with(fake: &str, limits: LiveLimits) -> World {
    let dir = std::env::temp_dir().join(format!("retainpdf-ask-live-{:016x}", fastrand::u64(..)));
    std::fs::create_dir_all(dir.join("sessions")).unwrap();
    let db = Db::new(dir.join("db.sqlite"), dir.join("data"));
    db.init().unwrap();
    let conversation = db.ensure_main_ask_conversation().unwrap().conversation_id;
    let fake = Arc::new(Mutex::new(fake.to_string()));
    let control = ControlSessions::new();
    let launcher = Arc::new(FakeLauncher { fake: fake.clone(), dir: dir.clone() });
    let sessions = LiveSessions::new(Arc::new(DbStore(db.clone())), launcher, control.clone(), limits);
    World { dir, db, fake, control, sessions, conversation }
}

fn world(fake: &str) -> World {
    world_with(fake, quick())
}

impl World {
    fn spec(&self, conversation: &str) -> SessionSpec {
        SessionSpec { conversation_id: conversation.into(), agent_id: "fake".into(), book: None, connection: Default::default() }
    }

    async fn open(&self) -> SessionHandle {
        self.sessions.open(self.spec(&self.conversation), false).await.unwrap()
    }

    /// 后端「重启」：同一个库上一套新的会话（旧的那套当没了）。
    fn restarted(&self, fake: &str) -> World {
        let launcher = Arc::new(FakeLauncher { fake: self.fake.clone(), dir: self.dir.clone() });
        *self.fake.lock().unwrap() = fake.to_string();
        World {
            dir: self.dir.clone(),
            db: self.db.clone(),
            fake: self.fake.clone(),
            control: self.control.clone(),
            sessions: LiveSessions::new(Arc::new(DbStore(self.db.clone())), launcher, self.control.clone(), quick()),
            conversation: self.conversation.clone(),
        }
    }

    fn messages(&self) -> Vec<AskConversationMessageRecord> {
        self.db.list_ask_conversation_messages(&self.conversation, None, 1000).unwrap()
    }

    /// agent 收到的每条消息。
    fn heard(&self) -> Vec<Value> {
        let log = std::fs::read_to_string(self.dir.join("heard.log")).unwrap_or_default();
        log.lines().map(|line| serde_json::from_str(line).unwrap()).collect()
    }

    fn heard_methods(&self) -> Vec<String> {
        self.heard().iter().filter_map(|message| message["method"].as_str().map(str::to_string)).collect()
    }
}

fn prompt(text: &str) -> PromptInput {
    prompt_as(&format!("c-{:08x}", fastrand::u32(..)), text)
}

fn prompt_as(client_id: &str, text: &str) -> PromptInput {
    PromptInput {
        client_message_id: client_id.into(),
        message: NewAskConversationMessage { role: "user".into(), text: text.into(), client_message_id: Some(client_id.into()), ..Default::default() },
        blocks: vec![PromptBlock::Text { text: text.into() }],
        preamble: None,
        meta: None,
    }
}

/// 等到状态满足为止。
async fn until(handle: &SessionHandle, what: &str, done: impl Fn(&SessionSnapshot) -> bool) -> SessionSnapshot {
    let deadline = tokio::time::Instant::now() + Duration::from_secs(30);
    loop {
        let snapshot = handle.snapshot();
        if done(&snapshot) {
            return snapshot;
        }
        assert!(tokio::time::Instant::now() < deadline, "never happened: {what}; {snapshot:#?}");
        tokio::time::sleep(Duration::from_millis(5)).await;
    }
}

fn finished(snapshot: &SessionSnapshot) -> bool {
    snapshot.turn.as_ref().is_some_and(|turn| turn.status != TurnStatus::Streaming)
}

/// 问一句，等它答完。
async fn ask(handle: &SessionHandle, text: &str) -> TurnView {
    let accepted = handle.prompt(prompt(text)).await.unwrap();
    let id = accepted.prompt_id.unwrap();
    until(handle, text, |state| finished(state) && state.turn.as_ref().is_some_and(|turn| turn.prompt_id == id)).await.turn.unwrap()
}

/// 等 `gone` 里的进程都没了。
async fn processes_gone(pids: &[u32]) {
    let deadline = tokio::time::Instant::now() + Duration::from_secs(20);
    while pids.iter().any(|pid| retainpdf_proc::process_start(*pid).is_some() && !is_zombie(*pid)) {
        assert!(tokio::time::Instant::now() < deadline, "still alive: {pids:?}");
        tokio::time::sleep(Duration::from_millis(20)).await;
    }
}

fn is_zombie(pid: u32) -> bool {
    let output = std::process::Command::new("ps").args(["-o", "stat=", "-p", &pid.to_string()]).output().unwrap();
    String::from_utf8_lossy(&output.stdout).trim().starts_with('Z')
}

fn reason(turn: &TurnView) -> &str {
    turn.error.as_ref().map_or("", |error| error.reason.as_str())
}

fn conflict_reason(error: &AppError) -> String {
    format!("{error:?}")
}
