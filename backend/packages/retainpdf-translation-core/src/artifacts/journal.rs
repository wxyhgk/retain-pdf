//! 请求日志 `translation-request-journal.v1.jsonl`：请求发出去之前先落盘一行，回来再落一行，不记内容。
//! 只有发出、没有终态的，就是「结果不明」：可能已经扣了费，不能悄悄重发。
use crate::hash::sha256;
use retainpdf_json::{object, to_string, Object, Style, Value};
use retainpdf_py::{path_text, prefix, str_or_empty, Error, Py, Result};
use retainpdf_stage_base::time;
use std::collections::{HashMap, HashSet};
use std::fs::{File, OpenOptions};
use std::hash::{BuildHasher, RandomState};
use std::io::{ErrorKind, Write};
use std::path::{Path, PathBuf};
use std::sync::{Arc, Condvar, Mutex, MutexGuard, PoisonError};
use std::time::{Duration, SystemTime};

pub const TRANSLATION_REQUEST_JOURNAL_FILE_NAME: &str = "translation-request-journal.v1.jsonl";
const SCHEMA: &str = "translation_request_journal_v1";
const SCHEMA_VERSION: i64 = 1;
/// 落盘前等这么久，让同时发的请求共用一次 fsync。
const GROUP_COMMIT_WINDOW: Duration = Duration::from_millis(5);

/// 别的线程 panic 过也照用：里面的数每一步都是完整的。
pub(super) fn lock<T>(mutex: &Mutex<T>) -> MutexGuard<'_, T> {
    mutex.lock().unwrap_or_else(PoisonError::into_inner)
}

/// 一次请求怎么结束的。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Outcome {
    Succeeded,
    Rejected,
    InvalidResponse,
    /// 连接都没建成，请求没发出去。
    FailedNotSent,
    /// 结果不明。
    Ambiguous,
}

impl Outcome {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Succeeded => "succeeded",
            Self::Rejected => "rejected",
            Self::InvalidResponse => "invalid_response",
            Self::FailedNotSent => "failed_not_sent",
            Self::Ambiguous => "ambiguous",
        }
    }
}

/// 退出时用的闸门：不再放新请求出去，并数还在途的。一个进程里的几份日志共用一个。
///
/// 「在途」从发出那行落盘之前算起，到终态那行落盘为止。排空开始以后，想发新请求的线程就停住不走了：不写日志、不发请求，
/// 也不报错——报错会让调用方把块记成失败、写进断点。在途的回来以后进程自己退出，停住的线程随它一起结束。
#[derive(Default)]
pub struct DispatchGate {
    /// （在排空，在途几个）
    state: Mutex<(bool, usize)>,
    changed: Condvar,
}

impl DispatchGate {
    /// 从现在起不放新请求。返回这时还在途几个。
    pub fn begin_drain(&self) -> usize {
        let mut state = lock(&self.state);
        state.0 = true;
        state.1
    }

    pub fn inflight(&self) -> usize {
        lock(&self.state).1
    }

    /// 等在途的都写上终态，最多等 `timeout`；等到了返回 true。
    pub fn wait_idle(&self, timeout: Duration) -> bool {
        let waited = self.changed.wait_timeout_while(lock(&self.state), timeout, |state| state.1 > 0);
        waited.unwrap_or_else(PoisonError::into_inner).0 .1 == 0
    }

    fn enter(&self) {
        let waited = self.changed.wait_while(lock(&self.state), |state| state.0);
        waited.unwrap_or_else(PoisonError::into_inner).1 += 1;
    }

    fn leave(&self) {
        lock(&self.state).1 -= 1;
        self.changed.notify_all();
    }
}

/// 请求编号 → 请求键。
type Tokens = HashMap<String, String>;

#[derive(Default)]
struct State {
    written: u64,
    durable: u64,
    is_flushing: bool,
    has_failed: bool,
    /// 发出去还没有终态的，包括以前的进程留下的。
    open: Tokens,
    /// 结果不明过的键；`active` 是到现在还不明的。
    ambiguous: HashSet<String>,
    active: HashSet<String>,
    /// 本进程发出、还算在闸门里的。
    live: HashSet<String>,
}

impl State {
    /// 同一个请求键后来有了结果：以前没有下文的那几次不再算着，但记下它不明过。
    fn settle(&mut self, request_key: &str) {
        self.active.remove(request_key);
        let before = self.open.len();
        self.open.retain(|_, key| key != request_key);
        if self.open.len() < before {
            self.ambiguous.insert(request_key.into());
        }
    }

    fn mark_ambiguous(&mut self, request_key: &str) {
        self.ambiguous.insert(request_key.into());
        self.active.insert(request_key.into());
    }
}

pub struct RequestJournal {
    path: PathBuf,
    attempt_id: String,
    file: File,
    gate: Arc<DispatchGate>,
    state: Mutex<State>,
    flushed: Condvar,
    /// 打开时就有的：没有下文的、不明过的、还不明的。
    inherited: [usize; 3],
}

impl RequestJournal {
    /// 接着已有的日志写；最后一行只写了一半（上次断电）就截掉。
    pub fn open(path: &Path, attempt_id: &str, gate: Arc<DispatchGate>) -> Result<Self> {
        if let Some(dir) = path.parent() {
            std::fs::create_dir_all(dir).map_err(|error| Error::os(&error, dir))?;
        }
        let raw = match std::fs::read(path) {
            Err(error) if error.kind() == ErrorKind::NotFound => Vec::new(),
            read => read.map_err(|error| Error::os(&error, path))?,
        };
        let complete = raw.iter().rposition(|byte| *byte == b'\n').map_or(0, |at| at + 1);
        let state = replay(&raw[..complete], path)?;
        let mut options = OpenOptions::new();
        options.append(true).create(true);
        #[cfg(unix)]
        std::os::unix::fs::OpenOptionsExt::mode(&mut options, 0o600);
        let file = options.open(path).map_err(|error| Error::os(&error, path))?;
        if raw.len() != complete {
            file.set_len(complete as u64)?;
            file.sync_all()?;
        }
        #[cfg(unix)]
        {
            use std::os::unix::fs::PermissionsExt;
            _ = file.set_permissions(std::fs::Permissions::from_mode(0o600));
        }
        Ok(Self {
            path: path.into(),
            attempt_id: if attempt_id.is_empty() { "unknown" } else { attempt_id }.into(),
            file,
            gate,
            inherited: [state.open.len(), state.ambiguous.len(), state.active.len()],
            state: Mutex::new(state),
            flushed: Condvar::new(),
        })
    }

    /// 请求发出去之前调；返回这次的编号，写终态时带回来。
    pub fn record_dispatch(&self, request_key: &str, stage: &str, request_label: &str, http_attempt: u32) -> Result<String> {
        let token = new_token();
        let prior_ambiguous = lock(&self.state).ambiguous.contains(request_key);
        let mut event = self.event("dispatch", &token, request_key);
        event.insert("stage", if stage.is_empty() { "unspecified" } else { stage });
        event.insert("request_label_hash", sha256(request_label));
        event.insert("http_attempt", http_attempt.max(1));
        event.insert("prior_ambiguous", prior_ambiguous);
        self.gate.enter();
        if let Err(error) = self.append(event) {
            self.gate.leave();
            return Err(error);
        }
        let mut state = lock(&self.state);
        state.open.insert(token.clone(), request_key.into());
        state.live.insert(token.clone());
        Ok(token)
    }

    pub fn record_terminal(
        &self, token: &str, request_key: &str, outcome: Outcome, status_code: Option<u16>, error_class: &str,
    ) -> Result<()> {
        let mut event = self.event("terminal", token, request_key);
        event.insert("outcome", outcome.as_str());
        if let Some(status) = status_code {
            event.insert("status_code", u32::from(status));
        }
        if !error_class.is_empty() {
            event.insert("error_class", prefix(error_class, 120));
        }
        let written = self.append(event);
        // 没写上也不再算在途：请求已经结束，这一次就留成「结果不明」。
        let mut state = lock(&self.state);
        if state.live.remove(token) {
            self.gate.leave();
        }
        written?;
        state.open.remove(token);
        match outcome {
            Outcome::Ambiguous => state.mark_ambiguous(request_key),
            _ => state.settle(request_key),
        }
        Ok(())
    }

    pub fn summary(&self) -> Value {
        let state = lock(&self.state);
        let [unresolved, ambiguous, active] = self.inherited;
        object! {
            "schema" => SCHEMA,
            "path" => path_text(&self.path),
            "inherited_unresolved_dispatches" => unresolved,
            "inherited_ambiguous_request_keys" => ambiguous,
            "inherited_active_ambiguous_request_keys" => active,
            "current_unresolved_dispatches" => state.open.len(),
            "known_ambiguous_request_keys" => state.ambiguous.len(),
            "active_ambiguous_request_keys" => state.active.iter().chain(state.open.values()).collect::<HashSet<_>>().len(),
        }
    }

    fn event(&self, event: &str, token: &str, request_key: &str) -> Object {
        let recorded_at = time::to_micros(time::micros(SystemTime::now())).replace('Z', "+00:00");
        let mut out: Object = [
            ("schema", SCHEMA), ("event", event), ("recorded_at", &recorded_at), ("attempt_id", &self.attempt_id),
            ("request_token", token), ("request_key", request_key),
        ]
        .into_iter()
        .collect();
        out.insert("schema_version", SCHEMA_VERSION);
        out
    }

    /// 写一行，等它落盘才返回。第一个到的等一小会儿再 fsync，这期间写进来的都算上。
    fn append(&self, event: Object) -> Result<()> {
        let line = to_string(&event.into(), &Style { sort_keys: true, separators: Style::COMPACT, ..Style::default() }) + "\n";
        let mut state = lock(&self.state);
        self.check(&state)?;
        (&self.file).write_all(line.as_bytes())?;
        state.written += 1;
        let own = state.written;
        if !state.is_flushing {
            state.is_flushing = true;
            drop(state);
            std::thread::sleep(GROUP_COMMIT_WINDOW);
            state = lock(&self.state);
            match self.file.sync_all() {
                Ok(()) => state.durable = state.written,
                Err(_) => state.has_failed = true,
            }
            state.is_flushing = false;
            self.flushed.notify_all();
        }
        let waited = self.flushed.wait_while(state, |state| state.durable < own && !state.has_failed);
        self.check(&waited.unwrap_or_else(PoisonError::into_inner))
    }

    fn check(&self, state: &State) -> Result<()> {
        if state.has_failed {
            return Err(Error::runtime(format!("translation request journal durability failed: {}", path_text(&self.path))));
        }
        Ok(())
    }
}

/// 从已有的日志算出哪些没有下文。
fn replay(log: &[u8], path: &Path) -> Result<State> {
    let mut state = State::default();
    for (index, line) in log.split(|byte| *byte == b'\n').enumerate() {
        if line.trim_ascii().is_empty() {
            continue;
        }
        let wrong = |what: &str| Error::runtime(format!("{what} at line {}: {}", index + 1, path_text(path)));
        let event = retainpdf_json::parse_bytes(line).map_err(|_| wrong("invalid translation request journal"))?;
        if event["schema"].as_str() != Some(SCHEMA) || event["schema_version"].as_i64() != Some(SCHEMA_VERSION) {
            return Err(wrong("unsupported translation request journal contract"));
        }
        let (token, key) = (event.text("request_token")?, event.text("request_key")?);
        if token.is_empty() {
            continue;
        }
        match str_or_empty(&event["event"]).as_ref() {
            "dispatch" if !key.is_empty() => {
                state.open.insert(token.into(), key.into());
            }
            "terminal" => {
                state.open.remove(&*token);
                if key.is_empty() {
                } else if event["outcome"].as_str() == Some("ambiguous") {
                    state.mark_ambiguous(&key);
                } else {
                    state.settle(&key);
                }
            }
            _ => {}
        }
    }
    let State { open, ambiguous, active, .. } = &mut state;
    active.extend(open.values().cloned());
    ambiguous.extend(active.iter().cloned());
    Ok(state)
}

/// 32 位十六进制的随机编号。
fn new_token() -> String {
    let random = || RandomState::new().hash_one(SystemTime::now());
    format!("{:016x}{:016x}", random(), random())
}
