//! 模型用量台账：模型每返回一次，往任务目录追加一行。只追加，续跑、重试各花了多少都在；按阶段、模型汇总。
use crate::url::hostname;
use crate::{env, io, say, time, Result};
use retainpdf_json::{object, to_string, Object, Style, Value};
use retainpdf_py::{int, is_number, strip, words, Error};
use std::path::{Path, PathBuf};
use std::time::SystemTime;

pub const LEDGER_ENV: &str = "RETAIN_USAGE_LEDGER";
pub const JOB_ID_ENV: &str = "RETAIN_USAGE_JOB_ID";

/// 请求标签前缀 → 用量阶段。标签是各调用点自己起的。
const STAGE_PREFIXES: [(&str, &str); 22] = [
    ("book: ", "translation"),
    ("repair ", "translation"),
    ("final-untranslated-recovery", "translation"),
    ("mixed-split", "translation"),
    ("garbled-reconstruct", "translation"),
    ("classification page", "classification"),
    ("continuation-review", "continuation_review"),
    ("domain-infer", "domain_context"),
    ("term-prescan", "term_prescan"),
    ("term-review", "term_review"),
    ("style-guide", "style_guide"),
    ("typst-llm-repair", "typst_repair"),
    ("typst-repair", "typst_repair"),
    ("failure-ai-diagnosis", "failure_diagnosis"),
    ("agent-translate", "translation"),
    ("agent-revise", "translation"),
    ("agent-read", "agent_reader"),
    ("agent-review", "agent_review"),
    ("table-translate", "table_translation"),
    ("toc-translate", "toc_translation"),
    ("phone-layout", "phone_layout"),
    ("ocr ", "ocr"),
];

/// 请求标签 → 用量阶段；`refine-<角色>` 带上角色，认不出是 `other`，没写是 `unspecified`。
pub fn usage_stage(request_label: &str) -> String {
    let label = strip(request_label).to_lowercase();
    if let Some(role) = label.strip_prefix("refine-") {
        return words(role).next().map_or_else(|| "refine".into(), |role| format!("refine_{role}"));
    }
    let known = STAGE_PREFIXES.iter().find(|(prefix, _)| label.starts_with(prefix)).map(|(_, stage)| *stage);
    known.unwrap_or(if label.is_empty() { "unspecified" } else { "other" }).into()
}

/// OpenAI Chat 形状的 `usage` → 台账字段。缓存、思考的 `null` 是服务商没报，和报了 0 不一样。
/// 数字是 NaN、无穷大时报错，和 Python 一样。
pub fn usage_fields(usage: &Value) -> Result<Object> {
    let is_count = |place: &Value| is_number(place) && place.as_bool().is_none();
    let count = |place: &Value| if is_count(place) { int(place) } else { Ok(Value::Null) };
    let mut cache_hit = count(&usage["prompt_cache_hit_tokens"])?;
    if cache_hit.is_null() {
        cache_hit = count(&usage["prompt_tokens_details"]["cached_tokens"])?;
    }
    let (input, output) = (count(&usage["prompt_tokens"])?, count(&usage["completion_tokens"])?);
    let is_reported = !input.is_null() || !output.is_null();
    let or_zero = |count: Value| if count.is_null() { 0.into() } else { count };
    Ok([
        ("input", or_zero(input)),
        ("output", or_zero(output)),
        ("cache_hit", cache_hit),
        ("cache_write", count(&usage["prompt_cache_write_tokens"])?),
        ("reasoning", count(&usage["completion_tokens_details"]["reasoning_tokens"])?),
        ("usage_reported", is_reported.into()),
    ]
    .into_iter()
    .collect())
}

/// 一次模型请求。
#[derive(Clone, Copy, Debug, Default)]
pub struct Call<'a> {
    pub model: &'a str,
    pub base_url: &'a str,
    pub protocol: &'a str,
    pub request_label: &'a str,
}

/// 记到哪里。默认的不记。
#[derive(Clone, Debug, Default)]
pub struct Ledger {
    path: Option<PathBuf>,
    job_id: String,
}

impl Ledger {
    pub fn new(path: &Path, job_id: &str) -> Self {
        Self { path: Some(path.into()), job_id: job_id.into() }
    }

    /// 起任务的进程经环境变量给的路径；没给就不记。
    pub fn from_env() -> Self {
        let path = env(LEDGER_ENV);
        Self { path: (!path.is_empty()).then(|| path.into()), job_id: env(JOB_ID_ENV) }
    }

    pub fn build_record(&self, usage: &Value, call: &Call) -> Result<Value> {
        let mut record = object! {
            "v" => 1,
            "ts" => time::to_seconds(time::micros(SystemTime::now())),
            "source" => "pipeline",
            "job_id" => self.job_id.as_str(),
            "stage" => usage_stage(call.request_label),
            "model" => strip(call.model),
            "host" => hostname(strip(call.base_url)).unwrap_or_default(),
            "protocol" => call.protocol,
        };
        if let Some(fields) = record.as_object_mut() {
            usage_fields(usage)?.into_iter().for_each(|(key, value)| _ = fields.insert(key, value));
        }
        Ok(record)
    }

    /// 模型返回后调一次，有没有 `usage` 都调。写不进去只打一行日志。
    pub fn record(&self, usage: &Value, call: &Call) -> Result<()> {
        let Some(path) = &self.path else { return Ok(()) };
        let line = to_string(&self.build_record(usage, call)?, &Style { separators: Style::COMPACT, ..Style::utf8(None) });
        let dir = io::parent(path);
        let written = std::fs::create_dir_all(dir).map_err(|error| Error::os(&error, dir));
        if let Err(error) = written.and_then(|()| io::append_line(path, &line)) {
            say(&format!("usage-ledger: append failed: {}: {error}", error.kind));
        }
        Ok(())
    }
}
