//! 看开头两页，认出文档是哪个领域、翻译时该注意什么。
use crate::client::{Call, Client};
use crate::error::Result;
use crate::schemas;
use crate::structured::parse_domain_context;
use crate::say;
use retainpdf_json::{array, object, to_string, Object, Style, Value};
use retainpdf_py::{self as py, read_json, str_or_empty, strip};
use retainpdf_regex::regex;
use retainpdf_stage_base::cache_ttl::{prune_expired_once, ttl_seconds};
use retainpdf_stage_base::events::Event;
use retainpdf_stage_base::io::{save_json_atomic, Layout};
use retainpdf_stage_base::paths::domain_context_cache_dir;
use retainpdf_translation_core::artifacts::RunDiagnostics;
use retainpdf_translation_core::hash::sha256;
use retainpdf_translation_core::prompts::{DOMAIN_INFERENCE_SYSTEM, DOMAIN_INFERENCE_TASK};
use std::path::{Path, PathBuf};
use std::sync::mpsc::{channel, RecvTimeoutError};
use std::sync::Arc;
use std::time::Duration;

const FILE_NAME: &str = "domain-context.json";
const RAW_FILE_NAME: &str = "domain-context.raw.txt";
const REQUEST_TIMEOUT: Duration = Duration::from_secs(60);

/// 用哪个模型认，结果放哪。
#[derive(Clone, Default)]
pub struct Infer {
    pub api_key: String,
    pub model: String,
    pub base_url: String,
    /// 译文目录；不给就不落盘。
    pub output_dir: Option<PathBuf>,
    pub diagnostics: Option<Arc<RunDiagnostics>>,
}

/// 认领域。`preview_text` 是开头两页的字；返回 `domain`、`summary`、`translation_guidance`、`preview_text`。
///
/// 同一份文档认过就不再问，超过总时限就按没认出来接着翻。
pub fn infer_domain_context(client: &Arc<Client>, preview_text: &str, how: &Infer) -> Result<Object> {
    let save = |context: &Object| -> Result<()> {
        let Some(dir) = &how.output_dir else { return Ok(()) };
        std::fs::create_dir_all(dir).map_err(|error| py::Error::os(&error, dir))?;
        Ok(save_json_atomic(&dir.join(FILE_NAME), &context.clone().into(), Layout::Indent(2), true)?)
    };
    let unknown = || -> Object {
        [("domain", ""), ("summary", ""), ("translation_guidance", ""), ("preview_text", preview_text)].into_iter().collect()
    };
    if preview_text.is_empty() {
        save(&unknown())?;
        return Ok(unknown());
    }
    let own = how.output_dir.as_ref().and_then(|dir| load(&dir.join(FILE_NAME)));
    if let Some(cached) = own.filter(|cached| cached.get("preview_text").and_then(Value::as_str).map(strip) == Some(strip(preview_text))) {
        say("domain-infer: cache hit");
        return Ok(cached);
    }
    let shared = shared_path(preview_text, &how.model);
    if let Some(cached) = load(&shared).filter(is_useful) {
        say("domain-infer: shared cache hit");
        save(&cached)?;
        return Ok(cached);
    }

    let started = client.clock.now();
    let elapsed = || client.clock.now().saturating_sub(started).as_secs_f64();
    let limit = client.settings.domain_timeout;
    let step = |current, message, extra: Object| {
        let mut payload: Object = [("user_stage", "translation"), ("progress_unit", "step")].into_iter().collect();
        retainpdf_model_wire::extend(&mut payload, &extra);
        Event {
            stage: "domain_inference",
            substage: "domain_inference",
            message,
            progress_current: Some(current),
            progress_total: Some(1),
            elapsed_ms: (current > 0).then(|| (elapsed() * 1000.0).round_ties_even() as i64),
            payload,
            ..Event::default()
        }
    };
    client.events.stage_transition(step(0, "开始识别文档领域", Object::new()))?;
    let Some(content) = ask(client, preview_text, how, limit)? else {
        save(&unknown())?;
        let elapsed_ms = (elapsed() * 1000.0).round_ties_even();
        say(&format!("domain-infer: total timeout after {:.2}s, skipped", elapsed_ms / 1000.0));
        let mut extra = Object::new();
        extra.insert("timed_out", true);
        extra.insert("timeout_s", limit.as_secs() as i64);
        client.events.stage_progress(step(1, "领域识别超时，使用默认翻译上下文", extra))?;
        return Ok(unknown());
    };
    let context = match parse_domain_context(&content, preview_text) {
        Ok(context) => context,
        Err(error) => {
            if let Some(dir) = &how.output_dir {
                let path = dir.join(RAW_FILE_NAME);
                std::fs::create_dir_all(dir)
                    .and_then(|()| std::fs::write(&path, &content))
                    .map_err(|error| py::Error::os(&error, &path))?;
            }
            return Err(error);
        }
    };
    save(&context)?;
    if is_useful(&context) {
        // 共用缓存写不进去就算了
        _ = save_json_atomic(&shared, &context.clone().into(), Layout::Indent(2), false);
    }
    client.events.stage_progress(step(1, "文档领域识别完成", Object::new()))?;
    Ok(context)
}

/// 问模型；超过总时限是 `None`。
fn ask(client: &Arc<Client>, preview_text: &str, how: &Infer, limit: Duration) -> Result<Option<String>> {
    let task = object! { "task" => DOMAIN_INFERENCE_TASK, "preview_text" => preview_text };
    let messages = vec![
        object! { "role" => "system", "content" => DOMAIN_INFERENCE_SYSTEM },
        object! { "role" => "user", "content" => to_string(&task, &Style::utf8(None)) },
    ];
    let request = {
        let (client, how) = (client.clone(), how.clone());
        move |unit: Option<&_>| {
            client.request(&Call {
                messages: &messages,
                api_key: &how.api_key,
                model: &how.model,
                base_url: &how.base_url,
                temperature: 0.0,
                format: Some(schemas::domain_context_response()),
                timeout_s: REQUEST_TIMEOUT.min(limit).as_secs(),
                label: "domain-infer",
                max_attempts: Some(1),
                diagnostics: how.diagnostics.as_deref(),
                unit,
                ..Call::default()
            })
        }
    };
    if client.uses_executor() {
        // 执行器那边可能还在生成，不能半路丢下
        return client.scoped("domain", array!["document-preview"], request).map(Some);
    }
    // 超时后那个请求自己跑完、照常记账，不掐断；它最多也就再等一个请求超时
    let (send, receive) = channel();
    std::thread::Builder::new()
        .name("domain-infer".into())
        .spawn(move || _ = send.send(request(None)))
        .map_err(py::Error::from)?;
    match receive.recv_timeout(limit) {
        Ok(content) => content.map(Some),
        Err(RecvTimeoutError::Timeout) => Ok(None),
        Err(RecvTimeoutError::Disconnected) => Err(py::Error::runtime("domain inference thread died").into()),
    }
}

/// 存过的结果。公式的反斜杠被旧版解坏过的不用，重新认一次。
fn load(path: &Path) -> Option<Object> {
    let saved = read_json(path).ok()?;
    saved.as_object()?;
    // 写着 null 的，Python 读出来是「None」
    let text = |key| saved.get(key).map(|value| strip(&py::str(value)).to_owned()).unwrap_or_default();
    let mut out: Object = ["domain", "summary", "translation_guidance"].into_iter().map(|key| (key, text(key))).collect();
    let is_damaged = |text: &Value| {
        let text = text.as_str().unwrap_or_default();
        regex!(r"[\x00-\x09\x0b-\x1f]|(?<=[$\{\(_^,])\n(?=[a-z])").search(text).is_ok_and(|found| found.is_some())
    };
    if out.iter().any(|(_, value)| is_damaged(value)) {
        return None;
    }
    out.insert("preview_text", &*str_or_empty(&saved["preview_text"]));
    Some(out)
}

fn is_useful(context: &Object) -> bool {
    ["summary", "translation_guidance"].iter().any(|key| context.get(key).and_then(Value::as_str).is_some_and(|text| !strip(text).is_empty()))
}

/// 各任务共用的缓存，按内容找：同一份文档换个任务重跑不用再问。
fn shared_path(preview_text: &str, model: &str) -> PathBuf {
    let dir = domain_context_cache_dir();
    prune_expired_once(&dir, ttl_seconds("RETAIN_DOMAIN_CONTEXT_CACHE_TTL_DAYS", 90.0), "domain context cache");
    dir.join(format!("{}.json", sha256(format!("{model}\n{}", strip(preview_text)))))
}
