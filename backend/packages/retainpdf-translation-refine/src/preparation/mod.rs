//! 译前准备：全书的术语库 `term-base.v1.json` 和风格指南 `style-guide.v1.json`。
//!
//! | 档位 | 做什么 |
//! |---|---|
//! | `artifacts_only` | 两份都出，不用在翻译里 |
//! | `terms` | 只出术语库，翻译时按块注入 |
//! | `terms+style` | 两份都出，术语按块注入，风格指南写进系统提示词 |
//! | `editorial` | 同上，术语再交给术语专员审一遍 |
//!
//! 产物里记着用什么算出来的；下次一样就原样用，不再问模型。
mod base;
mod candidate;
mod prescan;
mod review;
mod segments;
mod style;

pub(crate) use candidate::is_usable_target;
pub(crate) use review::{harmonize, is_injected, treatment};
pub(crate) use style::render as render_style_guidance;
pub(crate) use base::glossary_entries as term_base_entries;

use crate::ask::ask;
use retainpdf_json::{array, object, parse, to_writer, Object, Style, Value};
use retainpdf_model_client::{Call, Result};
use retainpdf_model_wire::openai_base;
use retainpdf_py::{len, str, strip, Py};
use retainpdf_stage_base::events::Event;
use retainpdf_stage_base::io::atomic_write;
use retainpdf_stage_base::log;
use retainpdf_stage_base::time::{micros, to_micros};
use retainpdf_translation_core::hash::{sha256, sha256_json};
use retainpdf_translation_workflow::engine::{Plan, Preparation};
use segments::Segment;
use std::path::Path;
use std::sync::LazyLock;
use std::time::SystemTime;

pub const TERM_BASE_FILE_NAME: &str = "term-base.v1.json";
pub const STYLE_GUIDE_FILE_NAME: &str = "style-guide.v1.json";

pub(crate) static SCHEMAS: LazyLock<Value> = LazyLock::new(|| parse(include_str!("../../assets/schemas.json")).expect("schemas.json 写坏了"));

/// 普通引擎的 [`retainpdf_translation_workflow::engine::Engine::prepare`] 直接调它。
pub fn prepare(plan: &Plan, mode: &str) -> Result<Preparation> {
    log!("translation preparation: mode={mode}");
    let book = Book::read(plan)?;
    let dir = &plan.request.output_dir;
    let (has_style, is_injecting) = (mode != "terms", mode != "artifacts_only");
    let term_base = book.term_base(&dir.join(TERM_BASE_FILE_NAME), mode)?;
    book.announce("译前术语库已就绪", "term_base")?;
    let mut prepared = Preparation::default();
    let mut style_hash = String::new();
    if has_style {
        let path = dir.join(STYLE_GUIDE_FILE_NAME);
        let style = book.style_guide(&path, &term_base)?;
        book.announce("译前风格指南已就绪", "style_guide")?;
        style_hash = file_hash(&path);
        if is_injecting {
            prepared.style_guidance = style::render(&style)?;
        }
    }
    if is_injecting {
        prepared.term_base = base::glossary_entries(&term_base)?;
    }
    prepared.identity.insert("mode", mode);
    prepared.identity.insert("term_base_sha256", file_hash(&dir.join(TERM_BASE_FILE_NAME)));
    prepared.identity.insert("style_guide_sha256", style_hash);
    Ok(prepared)
}

/// 准备时反复用到的。
struct Book<'a> {
    plan: &'a Plan<'a>,
    segments: Vec<Segment>,
    domain: String,
    document_hash: String,
}

impl<'a> Book<'a> {
    fn read(plan: &'a Plan) -> Result<Self> {
        Ok(Self {
            plan,
            segments: segments::collect(&plan.document, plan.pages.clone())?,
            domain: plan.policy.domain_context.get("domain").map(retainpdf_py::str_or_empty).map(|text| strip(&text).to_owned()).unwrap_or_default(),
            document_hash: file_hash(&plan.request.document),
        })
    }

    fn model(&self) -> &str {
        &self.plan.request.translator.model
    }

    fn base_url(&self) -> &str {
        openai_base(&self.plan.request.translator.base_url)
    }

    fn page_list(&self) -> Vec<Value> {
        self.plan.pages.clone().map(Value::from).collect()
    }

    fn workers(&self, limit: usize, jobs: usize) -> usize {
        self.plan.request.workers.min(limit).min(jobs).max(1)
    }

    /// 一次请求，回答读不出来就再问一次。网络错误由请求层重试，不算在这里。
    fn ask_twice<T>(
        &self, kind: &str, digest: &str, call: Call, on_retry: impl Fn(&dyn std::fmt::Display), read: impl Fn(&str) -> Result<T>,
    ) -> Result<T> {
        let first = ask(self.plan, kind, vec![digest.into()], call)?;
        match read(&first) {
            Err(error) if error.is_value() => on_retry(&error),
            result => return result,
        }
        read(&ask(self.plan, kind, vec![digest.into(), "1".into()], call)?)
    }

    fn announce(&self, message: &str, phase: &str) -> Result<()> {
        Ok(self.plan.shared.events.stage_progress(Event {
            stage: "translation_prepare",
            substage: "translation_prepare",
            message,
            progress_current: Some(1),
            progress_total: Some(1),
            payload: event_payload(phase),
            ..Default::default()
        })?)
    }

    // ── 术语库 ──────────────────────────────────────────────────────────────

    fn term_base(&self, path: &Path, mode: &str) -> Result<Value> {
        let is_reviewed = mode == "editorial";
        let glossary = self.plan.request.glossary.entries.iter().map(|entry| {
            let mut entry = entry.to_json();
            entry.remove("note");
            Value::from(entry)
        });
        let mut inputs = object! {
            "schema" => base::SCHEMA,
            "segmentation_version" => segments::VERSION,
            "prompt_version" => prescan::PROMPT_VERSION,
            "batch_max_tokens" => segments::BATCH_MAX_TOKENS,
            "batch_max_segments" => segments::BATCH_MAX_SEGMENTS,
            "model" => strip(self.model()),
            "base_url" => self.base_url(),
            "normalized_document_sha256" => self.document_hash.as_str(),
            "page_indices" => self.page_list(),
            "domain" => self.domain.as_str(),
            "target_lang" => TARGET_LANG,
            "user_glossary" => glossary.collect::<Vec<_>>(),
        };
        if is_reviewed {
            // 审过的和没审的不能混用。只在要审时加这一项，别的档位以前出的术语库照样能用。
            inputs.set("term_review", review::PROMPT_VERSION)?;
        }
        let fingerprint = sha256_json(&inputs);
        if let Some(existing) = base::load(path).filter(|base| is_reusable(base, &fingerprint)) {
            log!("term-base: frozen artifact reused terms={}", len(&existing["terms"])?);
            return Ok(existing);
        }
        let batches = segments::batches(&self.segments);
        let results = prescan::run(self, &batches)?;
        let failed: Vec<Value> = results.iter().filter(|batch| batch.terms.is_none()).map(|batch| batch.id.as_str().into()).collect();
        let reused = results.iter().filter(|batch| batch.is_reused).count();
        let terms = base::vote(&results, &self.segments, &self.plan.request.glossary.entries)?;
        let (count, failed_count) = (terms.len(), failed.len());
        let pages = &self.plan.pages;
        let page_ends = if pages.is_empty() { array![] } else { array![*pages.start(), *pages.end()] };
        let mut term_base = base::payload(
            terms,
            object! {
                "schema" => base::SCHEMA,
                "schema_version" => 1,
                "generated_at" => now(),
                "preparation_mode" => mode,
                "inputs_fingerprint" => fingerprint,
                "complete" => failed_count == 0,
                "source" => object! {
                    "normalized_document_sha256" => self.document_hash.as_str(),
                    "page_indices" => page_ends,
                    "segment_count" => self.segments.len(),
                },
                "extraction" => object! {
                    "model" => self.model(),
                    "prompt_version" => prescan::PROMPT_VERSION,
                    "segmentation_version" => segments::VERSION,
                    "batch_max_tokens" => segments::BATCH_MAX_TOKENS,
                    "batch_max_segments" => segments::BATCH_MAX_SEGMENTS,
                    "batch_count" => batches.len(),
                    "reused_batch_count" => reused,
                    "failed_batch_ids" => failed,
                },
            },
        )?;
        if is_reviewed {
            self.announce("术语专员审定术语表", "term_review")?;
            review::run(self, &mut term_base)?;
            let review = &term_base["review"];
            log!(
                "term-review: status={} by_treatment={} annotate={} unreviewed={}",
                str(&review["status"]), str(&review["by_treatment"]), str(&review["annotate_count"]), str(&review["unreviewed_count"]),
            );
            if review["status"].as_str() != Some("completed") {
                // 有几批没审成：下次从预扫重来，和预扫失败一样。
                term_base.set("complete", false)?;
            }
        }
        save(path, &term_base)?;
        let conflicts = str(&term_base["summary"]["conflict_count"]);
        log!("term-base: written terms={count} conflicts={conflicts} failed_batches={failed_count}");
        Ok(term_base)
    }

    // ── 风格指南 ────────────────────────────────────────────────────────────

    fn style_guide(&self, path: &Path, term_base: &Value) -> Result<Value> {
        let messages = style::messages(self, term_base)?;
        let digest = crate::ask::request_digest(style::PROMPT_VERSION, self.model(), &messages);
        let fingerprint = sha256_json(&object! {
            "schema" => style::SCHEMA,
            "schema_version" => 1,
            "prompt_version" => style::PROMPT_VERSION,
            "base_url" => self.base_url(),
            "request_sha256" => digest.as_str(),
        });
        let existing = load_object(path).filter(|guide| guide["schema"].as_str() == Some(style::SCHEMA));
        if let Some(existing) = existing.filter(|guide| is_reusable(guide, &fingerprint)) {
            log!("style-guide: frozen artifact reused");
            return Ok(existing);
        }
        let own = style::request(self, &messages, &digest);
        if let Err(error) = &own {
            log!("style-guide: document rules skipped: {}: {error}", error.kind());
        }
        let status = if own.is_ok() { "ok" } else { "failed" };
        let guide = style::payload(self, own.ok(), fingerprint)?;
        save(path, &guide)?;
        log!("style-guide: written rules={} llm_status={status}", len(&guide["rules"])?);
        Ok(guide)
    }
}

/// 译前准备一直只按简体中文做，翻成别的语言时也是。
const TARGET_LANG: &str = "zh-CN";
const TARGET_LANGUAGE: &str = "简体中文";

fn event_payload(phase: &str) -> Object {
    [("user_stage", "translation"), ("progress_unit", "step"), ("preparation_phase", phase)].into_iter().collect()
}

fn is_reusable(payload: &Value, fingerprint: &str) -> bool {
    payload["inputs_fingerprint"].as_str() == Some(fingerprint) && payload["complete"].as_bool() == Some(true)
}

/// 读不出来、不是对象的当没有。
pub(crate) fn load_object(path: &Path) -> Option<Value> {
    retainpdf_py::read_json(path).ok().filter(|payload| payload.as_object().is_some())
}

/// 术语库文件；读不出来、版本不对的当没有。
pub(crate) fn load_term_base(dir: &Path) -> Option<Value> {
    base::load(&dir.join(TERM_BASE_FILE_NAME))
}

pub(crate) fn save(path: &Path, payload: &Value) -> Result<()> {
    Ok(atomic_write(path, true, |out| {
        to_writer(payload, &Style::utf8(Some(2)), out)?;
        Ok(out.write_all(b"\n")?)
    })?)
}

fn now() -> String {
    to_micros(micros(SystemTime::now()))
}

/// 读不到是空串。
fn file_hash(path: &Path) -> String {
    std::fs::read(path).map(sha256).unwrap_or_default()
}
