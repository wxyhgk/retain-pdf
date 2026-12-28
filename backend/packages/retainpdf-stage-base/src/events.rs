//! 阶段事件：每条写进 `logs/pipeline_events.jsonl`；阶段观察和产物发布再交给 [`EventSink`]。
//!
//! 以前靠标准输出跨进程给后端，现在调用方在进程里直接收；还在子进程里跑的用 [`StdoutSink`]，写的行和 Python 版一字不差。
use crate::contracts::PIPELINE_EVENTS_FILE_NAME;
use crate::paths::resolve;
use crate::time::{micros, to_micros};
use crate::{Error, Result};
use retainpdf_json::{object, to_string, Object, Style, Value};
use retainpdf_py::{path_text, str_or_empty, strip};
use std::collections::HashMap;
use crate::io::append_line;
use std::fs::OpenOptions;
use std::io::Write;
use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex, MutexGuard, PoisonError};
use std::time::SystemTime;

pub const STAGE_OBSERVATION_SCHEMA: &str = "pipeline_stage_observation_v1";
pub(crate) const WAIT_KEY: &str = "upstream_wait";
const WAIT_TRANSITION_KEY: &str = "upstream_wait_transition";

/// 收阶段观察（`stage_transition`、`stage_progress`）和 `artifact_published` 的一方。阶段观察按 `seq` 从小到大给。
pub trait EventSink: Send + Sync {
    fn publish(&self, record: &Value) -> Result<()>;
}

impl<F: Fn(&Value) -> Result<()> + Send + Sync> EventSink for F {
    fn publish(&self, record: &Value) -> Result<()> {
        self(record)
    }
}

/// 一条一行 JSON，写到标准输出。写不出去（后端先退出、管道断了）就算了，事件文件里还有；
/// 为它停下来的话，在途的付费请求回来也会记成失败。
pub struct StdoutSink;

impl EventSink for StdoutSink {
    fn publish(&self, record: &Value) -> Result<()> {
        let mut out = std::io::stdout().lock();
        _ = out.write_all((line(record) + "\n").as_bytes()).and_then(|()| out.flush());
        Ok(())
    }
}

fn line(record: &Value) -> String {
    to_string(record, &Style::utf8(None))
}

/// 一条事件。没写的都是空。
#[derive(Clone, Debug, Default)]
pub struct Event<'a> {
    /// 空的当 `info`。
    pub level: &'a str,
    pub stage: &'a str,
    pub substage: &'a str,
    pub event_type: &'a str,
    pub message: &'a str,
    pub stage_detail: &'a str,
    /// 空的用 writer 的。
    pub provider: &'a str,
    pub provider_stage: &'a str,
    pub progress_current: Option<i64>,
    pub progress_total: Option<i64>,
    pub retry_count: Option<i64>,
    pub elapsed_ms: Option<i64>,
    pub payload: Object,
}

fn is_observation(event_type: &str) -> bool {
    matches!(event_type, "stage_transition" | "stage_progress")
}

fn semantic_event_type(event_type: &str) -> &str {
    match event_type {
        "" => "event",
        "stage_transition" | "stage_progress" => "progress",
        "artifact_published" => "artifact",
        "job_terminal" | "failure_classified" => "terminal",
        other => other,
    }
}

/// 给用户看的大阶段；认不出是空串。
pub fn user_stage_for_stage(stage: &str) -> &'static str {
    match strip(stage) {
        "ocr_upload" | "ocr_processing" | "ocr_result_ready" | "normalizing" => "ocr",
        "translation_prepare" | "translating" | "translation_batches" | "continuation_review" | "page_policies"
        | "domain_inference" | "garbled_repair" | "agent_repair" | "final_untranslated_recovery" => "translation",
        "render_prepare" | "render_preprocess" | "rendering" | "compile" | "overlay" | "saving" => "render",
        "finished" | "done" => "done",
        _ => "",
    }
}

fn normalize_user_stage(value: &str) -> &str {
    match strip(value) {
        "translate" => "translation",
        other => other,
    }
}

fn progress_unit(stage: &str, event_type: &str) -> &'static str {
    match stage {
        "translating" | "translation_batches" => "batch",
        "ocr_processing" | "continuation_review" | "page_policies" | "domain_inference" | "garbled_repair" | "rendering" => {
            "page"
        }
        "compile" | "overlay" | "saving" | "render_prepare" | "render_preprocess" | "translation_prepare" | "normalizing" => {
            "step"
        }
        _ if event_type == "stage_progress" => "step",
        _ => "none",
    }
}

/// 截掉末尾没写完的半行（写到一半被杀），返回完整的非空行数，下一条的 `seq` 接着它数。
/// 不截的话半行和下一条粘在一起，再续跑时 `seq` 会重复，后端判倒退、整本失败。
fn drop_partial_tail(path: &Path) -> Result<i64> {
    let Ok(raw) = std::fs::read(path) else { return Ok(0) };
    let count = |bytes: &[u8]| {
        let is_blank = |line: &[u8]| line.iter().all(|byte| matches!(byte, b' ' | b'\t'..=b'\r'));
        bytes.split(|byte| *byte == b'\n').filter(|line| !is_blank(line)).count() as i64
    };
    let end = raw.iter().rposition(|byte| *byte == b'\n').map_or(0, |at| at + 1);
    if end == raw.len() {
        return Ok(count(&raw));
    }
    let truncate = || {
        let file = OpenOptions::new().write(true).open(path)?;
        file.set_len(end as u64)?;
        file.sync_all()
    };
    if truncate().is_err() {
        // 截不掉就补一个换行，半行算一行：`seq` 只会多不会少。
        append_line(path, "")?;
        return Ok(count(&raw));
    }
    Ok(count(&raw[..end]))
}

#[derive(Default)]
struct State {
    seq: i64,
    /// 各大阶段最近一条主线观察，限流等待照它重发进度。
    last: HashMap<String, Value>,
    /// 各大阶段几个请求在等限流，和最近一次等待的信息。
    waits: HashMap<String, (usize, Object)>,
    /// （大阶段，子阶段，单位）→ 报过的最大进度；倒退的按它写。
    progress: HashMap<(String, String, String), i64>,
    /// 最近报的渲染页进度（第几页，共几页）。
    render_page: Option<(i64, i64)>,
}

/// 一个任务的事件 writer。`seq` 加一、写文件、交给 sink 在一把锁里。
pub struct EventWriter {
    job_id: String,
    logs_dir: PathBuf,
    provider: String,
    sink: Box<dyn EventSink>,
    state: Mutex<State>,
}

impl EventWriter {
    /// 文件里已经有事件时接着数。
    pub fn new(job_id: &str, logs_dir: &Path, provider: &str, sink: impl EventSink + 'static) -> Result<Self> {
        let seq = drop_partial_tail(&logs_dir.join(PIPELINE_EVENTS_FILE_NAME))?;
        Ok(Self {
            job_id: job_id.into(),
            logs_dir: logs_dir.into(),
            provider: provider.into(),
            sink: Box::new(sink),
            state: Mutex::new(State { seq, ..State::default() }),
        })
    }

    pub fn path(&self) -> PathBuf {
        self.logs_dir.join(PIPELINE_EVENTS_FILE_NAME)
    }

    fn lock(&self) -> MutexGuard<'_, State> {
        self.state.lock().unwrap_or_else(PoisonError::into_inner)
    }

    /// 发一条，返回写下的整条记录。
    pub fn emit(&self, event: Event) -> Result<Value> {
        self.emit_locked(&mut self.lock(), event)
    }

    fn emit_locked(&self, state: &mut State, event: Event) -> Result<Value> {
        std::fs::create_dir_all(&self.logs_dir).map_err(|error| Error::os(&error, &self.logs_dir))?;
        state.seq += 1;
        let mut payload = event.payload;
        let given = |key: &str| payload.get(key).map(str_or_empty).unwrap_or_default();
        let or = |text: &str, other: &str| if text.is_empty() { other.to_owned() } else { text.to_owned() };
        let (stage, event_type) = (strip(event.stage), strip(event.event_type));
        let user_stage = or(&given("user_stage"), user_stage_for_stage(stage));
        let user_stage = normalize_user_stage(&user_stage).to_owned();
        let substage = or(&or(event.substage, &given("substage")), event.provider_stage);
        let substage = strip(&substage).to_owned();
        let unit = or(strip(&given("progress_unit")), progress_unit(stage, event_type));
        let progress_current = event.progress_current.map(|current| {
            let key = or(&substage, stage);
            if user_stage.is_empty() || key.is_empty() || unit == "none" {
                return current;
            }
            let most = state.progress.entry((user_stage.clone(), key, unit.clone())).or_insert(current);
            *most = current.max(*most);
            *most
        });
        let is_observation = is_observation(event_type);
        let is_main = is_observation && substage != "render_prewarm";
        if let (true, Some((_, info)), false) = (is_main, state.waits.get(&user_stage), payload.contains_key(WAIT_KEY)) {
            // 等待期间别的进度也带上等待信息，免得把「等待中」盖掉。
            payload.insert(WAIT_KEY, info.clone());
        }
        let time = to_micros(micros(SystemTime::now()));
        let mut record = object! {
            "job_id" => self.job_id.as_str(),
            "seq" => state.seq,
            "ts" => time.as_str(),
            "created_at" => time.as_str(),
            "level" => or(strip(event.level), "info"),
            "user_stage" => user_stage.as_str(),
            "stage" => stage,
            "substage" => substage,
            "stage_detail" => strip(event.stage_detail),
            "provider" => strip(&or(event.provider, &self.provider)),
            "provider_stage" => strip(event.provider_stage),
            "event_type" => event_type,
            "semantic_event_type" => semantic_event_type(event_type),
            "message" => strip(event.message),
            "progress_current" => progress_current,
            "progress_total" => event.progress_total,
            "progress_unit" => unit,
            "retry_count" => event.retry_count,
            "elapsed_ms" => event.elapsed_ms,
            "payload" => payload,
        };
        if let (true, Some(fields)) = (is_observation, record.as_object_mut()) {
            fields.insert("schema", STAGE_OBSERVATION_SCHEMA);
            fields.insert("schema_version", 1);
        }
        if is_main && !user_stage.is_empty() {
            state.last.insert(user_stage, record.clone());
        }
        append_line(&self.path(), &line(&record))?;
        if is_observation {
            self.sink.publish(&record)?;
        }
        Ok(record)
    }

    /// 一个请求开始等限流。同一大阶段已经有请求在等时只更新等待信息，不另发事件。
    pub(crate) fn begin_wait(&self, user_stage: &str, info: &Object, message: &str) -> Result<()> {
        let user_stage = normalize_user_stage(user_stage);
        let state = &mut *self.lock();
        let until = |info: &Object| info.get("until").map(str_or_empty).unwrap_or_default().into_owned();
        if let Some((count, current)) = state.waits.get_mut(user_stage) {
            *count += 1;
            if until(info) >= until(current) {
                *current = info.clone();
            }
            return Ok(());
        }
        state.waits.insert(user_stage.into(), (1, info.clone()));
        self.emit_wait(state, user_stage, Some(info), message)
    }

    /// 一个请求等完了。这个大阶段所有在等的都等完，才发一条结束事件。
    pub(crate) fn end_wait(&self, user_stage: &str, message: &str) -> Result<()> {
        let user_stage = normalize_user_stage(user_stage);
        let state = &mut *self.lock();
        let Some((count, _)) = state.waits.get_mut(user_stage) else { return Ok(()) };
        *count -= 1;
        if *count > 0 {
            return Ok(());
        }
        state.waits.remove(user_stage);
        self.emit_wait(state, user_stage, None, message)
    }

    /// 照这个大阶段最近一条主线观察重发，只换说明、挂上等待信息：后端那边进度不倒退，也不算「有进展」。
    fn emit_wait(&self, state: &mut State, user_stage: &str, info: Option<&Object>, message: &str) -> Result<()> {
        let last = state.last.get(user_stage).cloned();
        let default_stage = match user_stage {
            "ocr" => "ocr_processing",
            "translation" => "translating",
            "render" => "rendering",
            other => other,
        };
        let base = last.unwrap_or_else(|| object! { "stage" => default_stage });
        let text = |key: &str| base[key].as_str().unwrap_or_default();
        let mut payload = base["payload"].as_object().cloned().unwrap_or_default();
        payload.remove(WAIT_TRANSITION_KEY);
        payload.insert("user_stage", user_stage);
        if !text("progress_unit").is_empty() {
            payload.insert("progress_unit", text("progress_unit"));
        }
        payload.insert(WAIT_KEY, info.cloned());
        payload.insert(WAIT_TRANSITION_KEY, if info.is_some() { "started" } else { "ended" });
        let detail = text("stage_detail");
        let event = Event {
            level: if info.is_some() { "warning" } else { "info" },
            stage: text("stage"),
            event_type: "stage_progress",
            substage: text("substage"),
            message,
            stage_detail: if detail.is_empty() { message } else { detail },
            provider: text("provider"),
            provider_stage: text("provider_stage"),
            progress_current: base["progress_current"].as_i64(),
            progress_total: base["progress_total"].as_i64(),
            payload,
            ..Event::default()
        };
        self.emit_locked(state, event).map(|_| ())
    }
}

/// 传给各阶段代码的句柄，随便复制，可以跨线程。[`Events::none`] 什么都不发（单测、命令行直接调）。
#[derive(Clone, Default)]
pub struct Events(Option<Arc<EventWriter>>);

impl From<EventWriter> for Events {
    fn from(writer: EventWriter) -> Self {
        Self(Some(Arc::new(writer)))
    }
}

fn payload_with(user_stage: &str, unit: &str, extra: Object) -> Object {
    let mut payload: Object = [("user_stage", user_stage), ("progress_unit", unit)].into_iter().collect();
    for (key, value) in extra {
        payload.insert(key, value);
    }
    payload
}

impl Events {
    pub fn none() -> Self {
        Self::default()
    }

    pub fn writer(&self) -> Option<&EventWriter> {
        self.0.as_deref()
    }

    pub fn emit(&self, event: Event) -> Result<()> {
        self.writer().map_or(Ok(()), |writer| writer.emit(event).map(|_| ()))
    }

    /// 换了阶段。`level`、`event_type` 不用写；没写 `stage_detail` 就用 `message`。
    pub fn stage_transition(&self, event: Event) -> Result<()> {
        self.observe("stage_transition", event)
    }

    /// 报进度，写法同上。
    pub fn stage_progress(&self, event: Event) -> Result<()> {
        self.observe("stage_progress", event)
    }

    fn observe(&self, event_type: &str, event: Event) -> Result<()> {
        let stage_detail = if event.stage_detail.is_empty() { event.message } else { event.stage_detail };
        self.emit(Event { level: "info", event_type, stage_detail, ..event })
    }

    /// 排到第几页。总页数没变、页数倒退的不发。
    pub fn render_page_progress(&self, current: i64, total: i64, message: &str, payload: Object) -> Result<()> {
        let Some(writer) = self.writer() else { return Ok(()) };
        let (current, total) = (current.max(0), total.max(0));
        {
            let last = &mut writer.lock().render_page;
            if last.is_some_and(|(page, count)| count == total && current < page) {
                return Ok(());
            }
            *last = Some((current, total));
        }
        self.render_progress("render_pages", "page", current, total, message, payload)
    }

    /// 重新从第一页排之前调，不然前几页会被当成倒退。
    pub fn reset_render_page_progress(&self) {
        if let Some(writer) = self.writer() {
            writer.lock().render_page = None;
        }
    }

    pub fn render_compile_progress(&self, current: i64, total: i64, message: &str, payload: Object) -> Result<()> {
        self.render_progress("render_compile", "step", current, total, message, payload)
    }

    /// 排第一页之前的准备。不能算在 `render_prewarm`（后台）和 `render_pages`（按页）里。
    pub fn render_prepare_progress(&self, current: i64, total: i64, message: &str, payload: Object) -> Result<()> {
        self.render_progress("render_prepare", "step", current, total, message, payload)
    }

    fn render_progress(
        &self, substage: &str, unit: &str, current: i64, total: i64, message: &str, payload: Object,
    ) -> Result<()> {
        self.stage_progress(Event {
            stage: "rendering",
            substage,
            message,
            progress_current: Some(current.max(0)),
            progress_total: Some(total.max(0)),
            payload: payload_with("render", unit, payload),
            ..Event::default()
        })
    }

    /// 产物写好了。没写 `message` 就用 `artifact published: <key>`。
    pub fn artifact_published(&self, key: &str, path: &Path, stage: &str, message: &str, extra: Object) -> Result<()> {
        let Some(writer) = self.writer() else { return Ok(()) };
        let path = path_text(&resolve(path));
        let mut payload: Object = [("artifact_key", key), ("path", &path)].into_iter().collect();
        for (key, value) in extra {
            payload.insert(key, value);
        }
        let default = format!("artifact published: {key}");
        let message = if message.is_empty() { &default } else { message };
        let event =
            Event { stage, event_type: "artifact_published", message, stage_detail: message, payload, ..Event::default() };
        let record = writer.emit(event)?;
        writer.sink.publish(&record)
    }
}
