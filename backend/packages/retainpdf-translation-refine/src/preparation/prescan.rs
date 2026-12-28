//! 通读全书抽术语。一批一次请求，成功一批存一批（`term-prescan.checkpoint.v1.json`），中断后只补没做完的。
use super::candidate::{accept, Term};
use super::segments::{self, Segment};
use super::{event_payload, now, Book, SCHEMAS, TARGET_LANGUAGE};
use crate::ask::{in_parallel, messages, request_digest};
use retainpdf_json::{object, Object, Value};
use retainpdf_model_client::structured::parse_structured_json;
use retainpdf_model_client::{Call, Error, Result};
use retainpdf_py::{eq, read_json, str, str_or_empty, strip, Py};
use retainpdf_stage_base::events::Event;
use retainpdf_stage_base::io::{save_json_atomic, Layout};
use retainpdf_stage_base::log;
use retainpdf_translation_core::hash::sha256_json;
use retainpdf_translation_core::prompts::{TERM_PRESCAN_SYSTEM, TERM_PRESCAN_TASK};
use retainpdf_translation_core::terms::{matched_glossary_entries, Level};
use std::path::PathBuf;
use std::sync::Mutex;
use std::time::Instant;

pub const PROMPT_VERSION: &str = "term-prescan-v1";
const MAX_WORKERS: usize = 8;
const SCHEMA: &str = "term_prescan_checkpoint_v1";

pub struct Batch {
    pub id: String,
    /// `None` 是没问成；下次运行再问。
    pub terms: Option<Vec<Term>>,
    /// 上次运行就做完了的。
    pub is_reused: bool,
}

struct Job {
    id: String,
    text: String,
    messages: [Value; 2],
    digest: String,
}

/// 按批的先后返回。
pub fn run(book: &Book, batches: &[&[Segment]]) -> Result<Vec<Batch>> {
    let checkpoint = Checkpoint::open(book);
    let mut results = Vec::with_capacity(batches.len());
    let mut jobs = Vec::new();
    for (at, segments) in batches.iter().enumerate() {
        let job = job(book, at, segments)?;
        let terms = checkpoint.load(&job)?;
        results.push(Batch { id: job.id.clone(), is_reused: terms.is_some(), terms });
        if !results[at].is_reused {
            jobs.push(job);
        }
    }
    let (total, reused) = (batches.len(), batches.len() - jobs.len());
    let started = Instant::now();
    let report = |done: usize| {
        let mut payload = event_payload("term_prescan");
        payload.insert("reused_batch_count", reused);
        book.plan.shared.events.stage_progress(Event {
            stage: "translation_prepare",
            substage: "translation_prepare",
            message: &format!("译前术语预扫 {done}/{total} 批"),
            progress_current: Some(done as i64),
            progress_total: Some(total as i64),
            elapsed_ms: Some((started.elapsed().as_secs_f64() * 1000.0).round_ties_even() as i64),
            payload,
            ..Default::default()
        })
    };
    if jobs.is_empty() {
        report(reused)?;
        return Ok(results);
    }
    log!("term-prescan: batches={total} reused={reused} pending={}", jobs.len());
    let workers = book.workers(MAX_WORKERS, jobs.len());
    // 存盘和报进度一个一个来。
    let state = Mutex::new((checkpoint, reused));
    let answers = in_parallel(&jobs, workers, |_, job| -> Result<Option<Vec<Term>>> {
        let terms = request(book, job).map_err(|error| log!("term-prescan: {} failed: {}: {error}", job.id, error.kind())).ok();
        let mut state = state.lock().unwrap();
        if let Some(terms) = &terms {
            state.0.save(job, terms)?;
        }
        state.1 += 1;
        // Python 版的事件从工作线程发不出去，所以并发时这几条进度一直没有。
        if workers == 1 {
            report(state.1)?;
        }
        Ok(terms)
    }, |_, _| Ok::<_, Error>(()))?;
    for (batch, terms) in results.iter_mut().filter(|batch| !batch.is_reused).zip(answers) {
        batch.terms = terms?;
    }
    Ok(results)
}

fn job(book: &Book, at: usize, segments: &[Segment]) -> Result<Job> {
    let text = segments.iter().map(|segment| segment.text.as_str()).collect::<Vec<_>>().join("\n");
    let glossary = &book.plan.request.glossary.entries;
    let locked = matched_glossary_entries(glossary, &text, &[Level::Preserve, Level::Canonical, Level::Preferred])?;
    let locked = locked.iter().map(|entry| object! { "source" => entry.source.as_str(), "target" => entry.expected() });
    let segments = segments.iter().map(|segment| object! { "id" => segment.id.as_str(), "text" => segment.text.as_str() });
    let user = object! {
        "task" => TERM_PRESCAN_TASK,
        "domain" => book.domain.as_str(),
        "locked_terms" => locked.collect::<Vec<_>>(),
        "segments" => segments.collect::<Vec<_>>(),
    };
    let messages = messages(&TERM_PRESCAN_SYSTEM.replace("<<TARGET_LANGUAGE>>", TARGET_LANGUAGE), &user);
    Ok(Job { id: format!("b{at:05}"), digest: request_digest(PROMPT_VERSION, book.model(), &messages), text, messages })
}

fn request(book: &Book, job: &Job) -> Result<Vec<Term>> {
    let call = Call {
        messages: &job.messages,
        temperature: 0.0,
        format: Some(&SCHEMAS["term_prescan"]),
        timeout_s: 60,
        label: &format!("term-prescan {}", job.id),
        max_attempts: Some(2),
        ..Default::default()
    };
    let retrying = |error: &dyn std::fmt::Display| log!("term-prescan: {} unparsable reply, retrying: {error}", job.id);
    let answer = book.ask_twice("term_prescan", &job.digest, call, retrying, parse_structured_json)?;
    let terms = answer.get("terms").and_then(Value::as_array).unwrap_or_default();
    let terms: Vec<_> = terms.iter().filter(|term| term.as_object().is_some()).cloned().collect();
    Ok(accept(&terms, &job.text)?)
}

/// 做完的批。切法、模型、文档有一样变了就整份作废；术语表、领域变了只影响请求内容跟着变的那几批。
struct Checkpoint {
    path: PathBuf,
    payload: Value,
}

impl Checkpoint {
    fn open(book: &Book) -> Self {
        let path = book.plan.request.output_dir.join("term-prescan.checkpoint.v1.json");
        let fingerprint = sha256_json(&object! {
            "segmentation_version" => segments::VERSION,
            "prompt_version" => PROMPT_VERSION,
            "model" => strip(book.model()),
            "base_url" => book.base_url(),
            "normalized_document_sha256" => book.document_hash.as_str(),
            "page_indices" => book.page_list(),
        });
        // 它只是缓存，坏了就重来，不能让翻译跟着失败。
        let saved = read_json(&path).ok().filter(|saved| {
            saved["schema"].as_str() == Some(SCHEMA)
                && eq(&saved["schema_version"], &1.into())
                && saved["fingerprint"].as_str() == Some(&fingerprint)
                && saved["batches"].as_object().is_some()
        });
        let payload = saved.unwrap_or_else(|| {
            let now = now();
            object! {
                "schema" => SCHEMA,
                "schema_version" => 1,
                "fingerprint" => fingerprint,
                "created_at" => now.as_str(),
                "updated_at" => now.as_str(),
                "batches" => Object::new(),
            }
        });
        Self { path, payload }
    }

    fn load(&self, job: &Job) -> Result<Option<Vec<Term>>> {
        let batch = &self.payload["batches"][job.id.as_str()];
        let Some(terms) = batch["terms"].as_array().filter(|_| batch["request_sha256"].as_str() == Some(&job.digest)) else {
            return Ok(None);
        };
        let text = |term: &Value, key: &str| Ok::<_, retainpdf_py::Error>(term.find(key)?.map(|text| str(text).into_owned()).unwrap_or_default());
        let mut out = Vec::new();
        for term in terms.iter().filter(|term| term.as_object().is_some()) {
            let kind = str_or_empty(&term["kind"]);
            let kind = if kind.is_empty() { "domain_term".into() } else { kind.into_owned() };
            out.push(Term { source: text(term, "source")?, target: text(term, "target")?, kind });
        }
        Ok(Some(out))
    }

    fn save(&mut self, job: &Job, terms: &[Term]) -> Result<()> {
        let terms = terms.iter().map(|term| {
            object! { "source" => term.source.as_str(), "target" => term.target.as_str(), "kind" => term.kind.as_str() }
        });
        let batch = object! {
            "request_sha256" => job.digest.as_str(),
            "completed_at" => now(),
            "terms" => terms.collect::<Vec<_>>(),
        };
        if let Some(batches) = self.payload.get_mut("batches") {
            batches.set(&job.id, batch)?;
        }
        self.payload.set("updated_at", now())?;
        Ok(save_json_atomic(&self.path, &self.payload, Layout::Indent(2), true)?)
    }
}
