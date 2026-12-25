//! AI 控制树的控制会话（2026-11-29）：桥每接一条连接就登记一个，绑上这次的 agent、书、对话；令牌经环境变量
//! [`CONTROL_SESSION_ENV`] 交给 agent 进程（本机 agent 交给补进 `session/new` 的 `retainpdf mcp`）。调控制树接口要带它，
//! 读哪本书、谁在调都按它定，模型参数改不了。连接断了令牌作废（[`ControlRegistration`] 丢掉时从表里删掉）；只在内存里。
//!
//! 改译文要用户确认时，路由层经 [`ControlSessions::ask`] 把确认交给这条连接的桥，桥发 ACP `session/request_permission`
//! 给浏览器（`bridge.rs` 的 `PermissionRelay`），用户点了再回来。
//! 方案 docs/ops/planning/reader-ask/20261129-AI控制树.md、20261129-用户定：AI控制树.md。

use std::collections::HashMap;
use std::future::Future;
use std::pin::Pin;
use std::sync::{Arc, Mutex};
use std::task::Poll;
use std::time::Duration;

use serde_json::{json, Value};
use tokio::sync::{mpsc, oneshot};

use super::bridge::{AgentProcess, SessionDefaults};

/// 交给 agent 进程（和 `retainpdf mcp`）的控制会话令牌。
pub const CONTROL_SESSION_ENV: &str = "RETAINPDF_CONTROL_SESSION";
/// 调控制树接口时放令牌的请求头。
pub const CONTROL_SESSION_HEADER: &str = "x-retainpdf-control-session";
/// 用户多久没点就当没同意。
pub const ASK_TIMEOUT: Duration = Duration::from_secs(10 * 60);

/// 一条控制会话绑的东西。
#[derive(Clone, Debug, Default, PartialEq, Eq)]
pub struct ControlSession {
    pub agent_id: String,
    pub job_id: Option<String>,
    pub document_id: Option<String>,
    pub conversation_id: Option<String>,
}

/// 要用户确认的一件事（现在只有改译文）。
#[derive(Debug)]
pub struct PermissionAsk {
    /// 卡片标题（「改第 12 页的译文」）。
    pub title: String,
    /// 改的是哪一块（卡片里的 diff 写它）。
    pub item_id: String,
    pub old_text: String,
    pub new_text: String,
    pub reply: oneshot::Sender<PermissionAnswer>,
    /// 用户同意以后，改成了没有（没改成带原因）。卡片等它来了才定状态（2026-12-25；以前一点「改」就画成完成，
    /// 译文没过检查也看不出来）。
    pub outcome: EditOutcome,
}

pub type EditOutcome = oneshot::Receiver<Result<(), String>>;

/// 问过用户的结果：怎么答的；同意了的，改完用 `report` 说一声成没成。
pub struct Asked {
    pub answer: PermissionAnswer,
    pub report: EditReport,
}

pub struct EditReport(Option<oneshot::Sender<Result<(), String>>>);

impl EditReport {
    pub fn done(mut self, result: Result<(), String>) {
        if let Some(sender) = self.0.take() {
            let _ = sender.send(result);
        }
    }
}

/// 同意了、还在改的几处，等哪个先有结果。`T` 是认卡片用的。
pub struct PendingEdits<T>(Vec<(EditOutcome, T)>);

impl<T> Default for PendingEdits<T> {
    fn default() -> Self {
        Self(Vec::new())
    }
}

impl<T> PendingEdits<T> {
    pub fn push(&mut self, outcome: EditOutcome, card: T) {
        self.0.push((outcome, card));
    }

    /// 没有在等的就一直不返回（放在 `select!` 里）。中途丢掉不丢结果。
    pub async fn next(&mut self) -> (T, Result<(), String>) {
        std::future::poll_fn(|cx| {
            for index in 0..self.0.len() {
                if let Poll::Ready(result) = Pin::new(&mut self.0[index].0).poll(cx) {
                    let (_, card) = self.0.swap_remove(index);
                    // 改的那一头没说结果就没了（请求断了）
                    return Poll::Ready((card, result.unwrap_or_else(|_| Err("没等到结果，看一眼这一块的译文改了没有".into()))));
                }
            }
            Poll::Pending
        })
        .await
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum PermissionAnswer {
    /// 「改」。
    AllowOnce,
    /// 「以后都不用问」：这次改，提问设置里「改译文前问我」关掉。
    AllowAlways,
    /// 「不改」，或关了窗、停下、超时、连接断了。
    Reject,
}

struct Entry {
    session: ControlSession,
    asks: mpsc::Sender<PermissionAsk>,
}

/// 所有开着的控制会话（后端进程里一份）。
#[derive(Default)]
pub struct ControlSessions {
    inner: Mutex<HashMap<String, Entry>>,
}

/// 登记的结果：令牌、给桥的确认通道；丢掉它就作废令牌。
pub struct ControlRegistration {
    pub token: String,
    pub asks: mpsc::Receiver<PermissionAsk>,
    _guard: ControlGuard,
}

struct ControlGuard {
    sessions: Arc<ControlSessions>,
    token: String,
}

/// 拿着它令牌就有效（[`ControlRegistration::split`] 分出来，跟连接一起活着）。
pub struct ControlKeep(#[allow(dead_code)] ControlGuard);

impl ControlRegistration {
    /// 分成令牌、给桥的确认通道、和管令牌有效期的那一份。
    pub fn split(self) -> (String, mpsc::Receiver<PermissionAsk>, ControlKeep) {
        (self.token, self.asks, ControlKeep(self._guard))
    }
}

impl Drop for ControlGuard {
    fn drop(&mut self) {
        self.sessions.lock().remove(&self.token);
    }
}

fn new_token() -> String {
    let mut bytes = [0u8; 24];
    if getrandom::getrandom(&mut bytes).is_err() {
        bytes.iter_mut().for_each(|byte| *byte = fastrand::u8(..));
    }
    format!("ctl-{}", bytes.iter().map(|byte| format!("{byte:02x}")).collect::<String>())
}

impl ControlSessions {
    pub fn new() -> Arc<Self> {
        Arc::new(Self::default())
    }

    fn lock(&self) -> std::sync::MutexGuard<'_, HashMap<String, Entry>> {
        self.inner.lock().unwrap_or_else(|poisoned| poisoned.into_inner())
    }

    pub fn register(self: &Arc<Self>, session: ControlSession) -> ControlRegistration {
        let token = new_token();
        let (asks, receiver) = mpsc::channel(8);
        self.lock().insert(token.clone(), Entry { session, asks });
        ControlRegistration { token: token.clone(), asks: receiver, _guard: ControlGuard { sessions: self.clone(), token } }
    }

    /// 令牌对应的会话；作废了、不认识是 None。
    pub fn get(&self, token: &str) -> Option<ControlSession> {
        self.lock().get(token.trim()).map(|entry| entry.session.clone())
    }

    pub fn len(&self) -> usize {
        self.lock().len()
    }

    pub fn is_empty(&self) -> bool {
        self.len() == 0
    }

    /// 测试用：现在唯一的那个令牌。
    #[cfg(test)]
    pub fn only_token(&self) -> String {
        let entries = self.lock();
        assert_eq!(entries.len(), 1);
        entries.keys().next().unwrap().clone()
    }

    /// 经这条连接的桥问用户；连接断了、没人回、超时都当没同意。
    pub async fn ask(&self, token: &str, title: String, item_id: String, old_text: String, new_text: String) -> Asked {
        let rejected = || Asked { answer: PermissionAnswer::Reject, report: EditReport(None) };
        let Some(sender) = self.lock().get(token.trim()).map(|entry| entry.asks.clone()) else {
            return rejected();
        };
        let (reply, answer) = oneshot::channel();
        let (report, outcome) = oneshot::channel();
        if sender.send(PermissionAsk { title, item_id, old_text, new_text, reply, outcome }).await.is_err() {
            return rejected();
        }
        match tokio::time::timeout(ASK_TIMEOUT, answer).await {
            Ok(Ok(answer)) => Asked { answer, report: EditReport(Some(report)) },
            _ => rejected(),
        }
    }
}

/// 把令牌交给 agent：进程的环境变量（自带的两个读它），和补进 `session/new` 的 `retainpdf mcp` 的 `env`（本机 agent）。
pub fn attach_control_session(process: &mut AgentProcess, defaults: &mut SessionDefaults, token: &str) {
    process.env.push((CONTROL_SESSION_ENV.into(), token.to_string()));
    if let Some(env) = defaults.mcp_server.as_mut().and_then(|server| server.get_mut("env")).and_then(Value::as_array_mut) {
        env.push(json!({"name": CONTROL_SESSION_ENV, "value": token}));
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[tokio::test]
    async fn tokens_die_with_the_registration_and_asks_reach_the_bridge() {
        let sessions = ControlSessions::new();
        let session = ControlSession { agent_id: "claude-code".into(), job_id: Some("job-1".into()), ..Default::default() };
        let mut registration = sessions.register(session.clone());
        assert!(registration.token.starts_with("ctl-") && registration.token.len() == 52);
        assert_eq!(sessions.get(&registration.token), Some(session));
        assert_eq!(sessions.get("ctl-nope"), None);

        let token = registration.token.clone();
        let asking = {
            let sessions = sessions.clone();
            tokio::spawn(async move { sessions.ask(&token, "改第 1 页的译文".into(), "p001-b0001".into(), "旧".into(), "新".into()).await })
        };
        let ask = registration.asks.recv().await.unwrap();
        assert_eq!((ask.title.as_str(), ask.item_id.as_str(), ask.new_text.as_str()), ("改第 1 页的译文", "p001-b0001", "新"));
        ask.reply.send(PermissionAnswer::AllowOnce).unwrap();
        let asked = asking.await.unwrap();
        assert_eq!(asked.answer, PermissionAnswer::AllowOnce);
        // 改完说一声成没成；没说就没了的，当没改成
        let mut edits = PendingEdits::default();
        edits.push(ask.outcome, "a");
        asked.report.done(Err("没过检查".into()));
        assert_eq!(edits.next().await, ("a", Err("没过检查".to_string())));
        let (gone, outcome) = oneshot::channel();
        edits.push(outcome, "b");
        drop(gone);
        assert!(matches!(edits.next().await, ("b", Err(_))));

        // 桥没回就断了：当没同意
        let token = registration.token.clone();
        let asking = {
            let sessions = sessions.clone();
            tokio::spawn(async move { sessions.ask(&token, "t".into(), "i".into(), "o".into(), "n".into()).await })
        };
        drop(registration.asks.recv().await.unwrap());
        assert_eq!(asking.await.unwrap().answer, PermissionAnswer::Reject);

        let token = registration.token.clone();
        drop(registration);
        assert_eq!(sessions.get(&token), None);
        assert!(sessions.is_empty());
        assert_eq!(sessions.ask(&token, "t".into(), "i".into(), "o".into(), "n".into()).await.answer, PermissionAnswer::Reject);
    }

    #[test]
    fn the_token_goes_to_the_process_and_the_mcp_server() {
        let mut process = AgentProcess { program: "/bin/true".into(), args: vec![], env: vec![], env_remove: vec![], cwd: None, scratch_dir: None };
        let mut defaults = SessionDefaults {
            mcp_server: Some(json!({"name": "retainpdf", "command": "/x/retainpdf", "args": ["mcp"], "env": [{"name": "A", "value": "1"}]})),
            ..Default::default()
        };
        attach_control_session(&mut process, &mut defaults, "ctl-abc");
        assert_eq!(process.env, vec![(CONTROL_SESSION_ENV.to_string(), "ctl-abc".to_string())]);
        assert_eq!(defaults.mcp_server.unwrap()["env"][1], json!({"name": CONTROL_SESSION_ENV, "value": "ctl-abc"}));
    }
}
