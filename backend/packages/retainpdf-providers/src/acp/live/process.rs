//! agent 子进程：起在自己的进程组里，结束时连它起的所有东西一起收掉（`retainpdf-proc` 的 [`ProcessTree`]）。
//!
//! 每个进程有一个看着它的任务（[`supervise`]），和会话分开：会话把 [`AgentChild`] 一丢，它就去收尾——先关 stdin 让 agent 自己走，
//! 再 SIGTERM，再 SIGKILL——会话不用等。起的时候把 pid 和启动时间记进库，收干净了再划掉；后端被强杀的话，下次启动照着清
//! （[`reclaim`]）。

use std::collections::VecDeque;
use std::process::{ExitStatus, Stdio};
use std::sync::{Arc, Mutex};
use std::time::Duration;

use retainpdf_data::db::AskAgentProcessRecord;
use retainpdf_proc::{configure_child_process, identity_matches, process_identity, ProcessTree};
use tokio::io::BufReader;
use tokio::process::{Child, ChildStdin, ChildStdout, Command};
use tokio::sync::{mpsc, watch};
use tokio::time::timeout;

use super::errors::mask_secrets;
use super::store::LiveStore;
use super::wire::{read_line, Line};
use super::LiveLimits;
use crate::acp::AgentProcess;

/// 起 agent 时放进环境的记号：它的子孙都继承，认得出是谁家的。
pub const RUN_ENV: &str = "RETAINPDF_ASK_AGENT_RUN";
const STDERR_TAIL_LINES: usize = 20;
const STDERR_LINE_CHARS: usize = 300;
const STDERR_LINE_BYTES: usize = 64 * 1024;

fn marker(run_id: &str) -> String {
    format!("{RUN_ENV}={run_id}")
}

#[derive(Clone, Debug, PartialEq, Eq)]
enum Progress {
    Running,
    /// 退出了（怎么退的），子孙还在收。
    Exited(String),
    /// 连子孙一起没了。
    Gone(String),
}

/// 一个开着的 agent 进程。丢掉它就开始收尾。
pub struct AgentChild {
    pid: u32,
    run_id: String,
    stop: mpsc::Sender<()>,
    progress: watch::Receiver<Progress>,
    stderr: Arc<Mutex<VecDeque<String>>>,
}

/// 等一个进程（连子孙）收干净。
pub struct Cleanup(watch::Receiver<Progress>);

impl Cleanup {
    pub fn is_finished(&self) -> bool {
        matches!(*self.0.borrow(), Progress::Gone(_))
    }

    pub async fn finished(mut self) {
        let _ = self.0.wait_for(|progress| matches!(progress, Progress::Gone(_))).await;
    }
}

impl AgentChild {
    pub fn cleanup(&self) -> Cleanup {
        Cleanup(self.progress.clone())
    }

    /// stderr 最后几行（遮过密钥）里的最后一行。
    pub fn last_stderr(&self) -> Option<String> {
        self.stderr.lock().unwrap_or_else(|poisoned| poisoned.into_inner()).back().cloned()
    }

    /// 按了停止、agent 还在跑命令：`since`（Unix 秒）起才起来的进程，等 `patience` 还没走就结束掉。ACP 的取消只结束这一轮，
    /// 有的 agent（Codex）起的命令会一直跑到自己完。agent 自己和它早就起着的东西（MCP 服务……）不碰。
    pub fn end_commands_since(&self, since: f64, patience: Duration, grace: Duration) {
        let (pid, marker) = (self.pid, marker(&self.run_id));
        tokio::spawn(async move {
            // 现在就认清是哪几个：等完了再认，会把下一问起的命令也算进来
            let found = tokio::task::spawn_blocking(move || ProcessTree::new(pid, Some(marker), true).started_since(since)).await;
            let Ok(mut commands) = found else { return };
            if commands.alive().is_empty() {
                return;
            }
            tokio::time::sleep(patience).await;
            let ended = tokio::task::spawn_blocking(move || {
                let left = commands.alive();
                if !left.is_empty() {
                    commands.terminate_blocking(grace);
                }
                left
            });
            if let Ok(left) = ended.await {
                if !left.is_empty() {
                    tracing::info!("ended {} process(es) an ask agent left running after the user pressed stop", left.len());
                }
            }
        });
    }

    /// 退出了没有、怎么退的；还没退就等一小会儿（stdout 先关、进程后没是常事）。
    pub async fn exit_summary(&mut self) -> String {
        let exited = async {
            match self.progress.wait_for(|progress| *progress != Progress::Running).await.map(|progress| progress.clone()) {
                Ok(Progress::Exited(how) | Progress::Gone(how)) => how,
                _ => "没了".into(),
            }
        };
        let how = timeout(Duration::from_secs(1), exited).await.unwrap_or_else(|_| "不再输出".into());
        match self.last_stderr() {
            Some(line) => format!("agent 结束了（{how}）：{line}"),
            None => format!("agent 结束了（{how}）"),
        }
    }
}

impl Drop for AgentChild {
    fn drop(&mut self) {
        // 通道里已经有一个也行；看着它的任务看到发送端没了同样收尾
        let _ = self.stop.try_send(());
    }
}

pub struct Spawned {
    pub child: AgentChild,
    pub stdin: ChildStdin,
    pub stdout: ChildStdout,
}

fn exit_text(status: std::io::Result<ExitStatus>) -> String {
    match status {
        Ok(status) => status.code().map(|code| format!("退出码 {code}")).unwrap_or_else(|| "被信号结束".into()),
        Err(error) => format!("等不到退出状态：{error}"),
    }
}

/// 起一个 agent。`run_id` 要每次不同。
pub async fn spawn(
    process: AgentProcess,
    run_id: String,
    agent_id: &str,
    conversation_id: &str,
    secrets: Vec<String>,
    store: Arc<dyn LiveStore>,
    limits: &LiveLimits,
) -> Result<Spawned, String> {
    let scratch = Scratch(process.scratch_dir.clone());
    let mut command = Command::new(&process.program);
    for key in &process.env_remove {
        command.env_remove(key);
    }
    command
        .args(&process.args)
        .envs(process.env.iter().map(|(key, value)| (key.as_str(), value.as_str())))
        .env(RUN_ENV, &run_id)
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .kill_on_drop(true);
    if let Some(cwd) = &process.cwd {
        command.current_dir(cwd);
    }
    configure_child_process(&mut command);
    let mut child = command.spawn().map_err(|error| {
        let name = process.program.file_name().map(|name| name.to_string_lossy().into_owned()).unwrap_or_default();
        format!("agent 起不来（{name}）：{error}")
    })?;
    let (Some(stdin), Some(stdout), Some(errors), Some(pid)) = (child.stdin.take(), child.stdout.take(), child.stderr.take(), child.id()) else {
        return Err("agent 的输入输出接不上".into());
    };
    let tree = ProcessTree::new(pid, Some(marker(&run_id)), true);
    let stderr: Arc<Mutex<VecDeque<String>>> = Arc::default();
    let tail = stderr.clone();
    let stderr_task = tokio::spawn(async move {
        let mut reader = BufReader::new(errors);
        loop {
            match read_line(&mut reader, STDERR_LINE_BYTES).await {
                Line::Text(line) if line.trim().is_empty() => {}
                Line::Text(line) => {
                    let line = mask_secrets(&line.trim().chars().take(STDERR_LINE_CHARS).collect::<String>(), &secrets);
                    tracing::debug!("ask agent stderr: {line}");
                    let mut tail = tail.lock().unwrap_or_else(|poisoned| poisoned.into_inner());
                    tail.push_back(line);
                    if tail.len() > STDERR_TAIL_LINES {
                        tail.pop_front();
                    }
                }
                // 一行太长：前面的扔掉接着读，stderr 堵住会把 agent 也堵住
                Line::TooLong => {
                    use tokio::io::AsyncBufReadExt;
                    let filled = reader.buffer().len();
                    reader.consume(filled);
                }
                Line::End => break,
            }
        }
    });
    let marked = run_id.clone();
    let (stop, stopping) = mpsc::channel(1);
    let (progress, watching) = watch::channel(Progress::Running);
    let record = AskAgentProcessRecord {
        run_id,
        pid,
        identity: process_identity(pid),
        agent_id: agent_id.to_string(),
        conversation_id: conversation_id.to_string(),
    };
    // 看着它的任务先跑起来，再去记库：中途被取消也有人收
    let recorded = {
        let (store, record) = (store.clone(), record.clone());
        tokio::task::spawn_blocking(move || {
            if let Err(error) = store.record_process(&record) {
                tracing::warn!("could not record the ask agent process; it will not be reclaimed after a crash: {error}");
            }
        })
    };
    let graces = (limits.stdin_grace, limits.term_grace);
    tokio::spawn(supervise(child, tree, stopping, progress, stderr_task, scratch, store, record.run_id, graces, recorded));
    Ok(Spawned { child: AgentChild { pid, run_id: marked, stop, progress: watching, stderr }, stdin, stdout })
}

struct Scratch(Option<std::path::PathBuf>);

impl Drop for Scratch {
    fn drop(&mut self) {
        if let Some(dir) = self.0.take() {
            let _ = std::fs::remove_dir_all(dir);
        }
    }
}

#[allow(clippy::too_many_arguments)]
async fn supervise(
    mut child: Child,
    mut tree: ProcessTree,
    mut stopping: mpsc::Receiver<()>,
    progress: watch::Sender<Progress>,
    stderr_task: tokio::task::JoinHandle<()>,
    scratch: Scratch,
    store: Arc<dyn LiveStore>,
    run_id: String,
    (stdin_grace, term_grace): (Duration, Duration),
    recorded: tokio::task::JoinHandle<()>,
) {
    let asked = tokio::select! {
        status = child.wait() => {
            // 自己退了：等 stderr 读完再说（最后一行常是原因），不过它的子孙可能还拿着管道，不能一直等
            let stderr = stderr_task.abort_handle();
            let _ = timeout(Duration::from_millis(300), stderr_task).await;
            let _ = progress.send(Progress::Exited(exit_text(status)));
            stderr.abort();
            false
        }
        _ = stopping.recv() => {
            // 趁父子关系还在，先认清都有谁
            tree = refreshed(tree).await;
            // stdin 已经跟着连接关了：正常的 agent 自己就走。Windows 上父进程一走就找不到子孙，不等
            if !cfg!(windows) {
                let _ = timeout(stdin_grace, child.wait()).await;
            }
            true
        }
    };
    let survivors = tokio::task::spawn_blocking(move || tree.terminate_blocking(term_grace)).await.unwrap_or_default();
    if !survivors.is_empty() {
        tracing::warn!("ask agent processes survived SIGKILL: {survivors:?}");
    }
    let how = if asked {
        let _ = child.start_kill();
        timeout(Duration::from_secs(5), child.wait()).await.map(exit_text).unwrap_or_else(|_| "收不回来".into())
    } else {
        exit_text(child.wait().await)
    };
    drop(scratch);
    let _ = recorded.await;
    if survivors.is_empty() {
        let _ = tokio::task::spawn_blocking(move || {
            if let Err(error) = store.forget_process(&run_id) {
                tracing::warn!("could not forget a finished ask agent process: {error}");
            }
        })
        .await;
    }
    let _ = progress.send(Progress::Gone(how));
}

async fn refreshed(mut tree: ProcessTree) -> ProcessTree {
    tokio::task::spawn_blocking(move || {
        tree.refresh();
        tree
    })
    .await
    .expect("listing processes does not panic")
}

/// 后端刚起来时：上次记下的进程还在的都结束掉。pid 的启动时间对不上就是号被别人用了，不碰它，只按环境里的记号找剩下的子孙。
pub fn reclaim(store: &dyn LiveStore, grace: Duration) {
    let records = match store.recorded_processes() {
        Ok(records) => records,
        Err(error) => {
            tracing::warn!("could not read leftover ask agent processes: {error}");
            return;
        }
    };
    for record in records {
        let ours = record.identity.as_deref().and_then(|identity| identity_matches(record.pid, identity)).unwrap_or(false);
        let mut tree = ProcessTree::new(record.pid, Some(marker(&record.run_id)), ours);
        tree.refresh();
        let found = tree.alive();
        if !found.is_empty() {
            tracing::warn!("ending {} leftover process(es) of ask agent {} from the previous run", found.len(), record.agent_id);
            let survivors = tree.terminate_blocking(grace);
            if !survivors.is_empty() {
                tracing::warn!("leftover ask agent processes survived SIGKILL: {survivors:?}");
                continue;
            }
        }
        if let Err(error) = store.forget_process(&record.run_id) {
            tracing::warn!("could not forget a leftover ask agent process: {error}");
        }
    }
}
