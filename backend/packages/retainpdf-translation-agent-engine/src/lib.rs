//! 翻译引擎 agent（`translation.engine=agent`），`retainpdf_translation_agent_engine` 的 Rust 版。
//!
//! 开翻前的几步、断点、清单和普通翻译共用（`retainpdf-translation-workflow`），逐页翻交给 `retainpdf-translation-agent`：
//!
//! - `skip`：页眉、索引、没有话要翻的块，先标成保留原文；
//! - `input`：每页的记录换成 agent 的 `PageInput`，引用角标换成脚注标记；
//! - `connection`：发请求，Anthropic 直接发，OpenAI 两种协议换算后走共用请求层；
//! - `output`：译文写回记录，翻不成的标成死信。
//!
//! 状态（断点、台账、编辑部事件）在译文目录的 `agent/` 下，换了文档、模型或引擎版本就清掉重来。请求缓存各任务共用，
//! 重试时问过的一模一样的请求不再花钱。额度用完、Key 不对、一直限流时保存进度、报错，重试从断点接着翻。
#![forbid(unsafe_code)]

mod connection;
mod input;
mod openai;
mod output;
mod skip;
#[cfg(test)]
mod tests;

pub use connection::{connect, effort, Connection};

use connection::is_anthropic;
use input::{build_pages, document_title};
use output::{mark_unanswered, write_back};
use retainpdf_json::{array, object, to_string, Object, Style, Value};
use retainpdf_model_client::{Client, Error, Result, REGION_FAILURE_SUGGESTION, REGION_FAILURE_SUMMARY};
use retainpdf_pdf::Document;
use retainpdf_py::hash::sha256_hex;
use retainpdf_py::{read_json, strip};
use retainpdf_stage_base::events::Event;
use retainpdf_stage_base::{cache_ttl, log, paths, usage};
use retainpdf_translation_agent::{self as agent, Agent, DocumentRun, Options, PageInput, RunOutcome, Stop, Structure};
use retainpdf_translation_core::payload::load_translations;
use retainpdf_translation_core::Pages;
use retainpdf_translation_services::results::save_pages;
use retainpdf_translation_workflow::checkpoint::{Changes, Phase};
use retainpdf_translation_workflow::engine::{Endpoint, Engine, Request, Run, Translated};
use retainpdf_translation_workflow::pages::page_summaries;
use std::path::Path;

/// 编辑部事件在译文目录下的位置；后端按同一个路径读（retainpdf-core 的 `AGENT_EDITORIAL_EVENTS_RELATIVE_PATH`）。
pub const EDITORIAL_EVENTS_RELATIVE_PATH: &str = "agent/run/events.jsonl";
const STATE_DIR: &str = "agent";
const RUN_DIR: &str = "run";
const SUBSTAGE: &str = "translation_batches";

pub struct AgentEngine;

impl Engine for AgentEngine {
    fn name(&self) -> &'static str {
        "agent"
    }

    fn identity(&self) -> Object {
        [
            ("agent_contract_version", agent::CONTRACT_VERSION),
            ("agent_prompt_version", agent::PROMPT_VERSION),
            ("agent_checks_version", agent::CHECKS_VERSION),
        ]
        .into_iter()
        .collect()
    }

    /// agent 收的是 `$…$` 直写的公式，不认占位符；它自己先通读，译前准备的结果用不上，跑了白花钱。
    fn adapt(&self, request: &mut Request) {
        request.math_mode = "direct_typst".into();
        request.preparation = "off".into();
    }

    fn translate(&self, run: &mut Run) -> Result<Translated> {
        translate(self, run)
    }
}

fn translate(engine: &AgentEngine, run: &mut Run) -> Result<Translated> {
    let (plan, (paths, mut book)) = (run.plan, run.prepare_book()?);
    let (request, client, events) = (plan.request, plan.shared.client, plan.shared.events);
    // 坏的、加密的 PDF 只是少了书名、页码
    let pdf = request.source_pdf.as_deref().and_then(|path| Document::open(path).ok());

    let marked = skip::mark_untranslatable(&mut book, pdf.as_ref())?;
    // 整页都保留原文的后面不再存，现在就存
    save_pages(&mut book, &paths, marked)?;
    let (pages, marks) = build_pages(&book, &plan.document, &document_title(&book, pdf.as_ref())?)?;

    let mut translator = request.translator.clone();
    if strip(&translator.model).is_empty() {
        translator.model = agent::DEFAULT_MODEL.into();
    }
    translator.model = strip(&translator.model).into();
    let reviewer = separate_reviewer(request.reviewer(), &translator);
    let instructions = strip(&plan.policy.custom_rules_text);
    let structure = structure();
    let state_dir = request.output_dir.join(STATE_DIR);
    prepare_state_dir(&state_dir, &pages, &fingerprint(&translator, reviewer.as_ref(), instructions, structure), engine)?;
    let cache_dir = paths::agent_request_cache_dir();
    cache_ttl::prune_expired_once(
        &cache_dir, cache_ttl::ttl_seconds("RETAIN_AGENT_REQUEST_CACHE_TTL_DAYS", 90.0), "agent request cache",
    );

    let connection = connect(client, &translator, reviewer.as_ref())?;
    let mut agent = Agent::new(Options {
        model: translator.model.clone(),
        reviewer_model: reviewer.as_ref().map(|reviewer| reviewer.model.clone()),
        send: Box::new(|body| connection.send(body)),
        cache_dir: Some(cache_dir),
        // 走共用请求层的，思考档位由那边换算
        effort: if is_anthropic(client, &translator) { effort(client, &translator) } else { None },
        instructions: instructions.into(),
    });
    let glossary: Vec<Value> = request.glossary.entries.iter().chain(&plan.book_terms).map(|entry| entry.to_json().into()).collect();
    let document = DocumentRun {
        state_dir: state_dir.join(RUN_DIR),
        glossary: agent::glossary_from_entries(&glossary, "book term: symbol table"),
        structure,
    };

    let (page_total, total) = (pages.len(), pages.iter().map(|page| page.to_translate().count()).sum::<usize>());
    plan.diagnostics.mark_phase_start(SUBSTAGE);
    events.stage_transition(Event {
        stage: "translating",
        substage: SUBSTAGE,
        message: "开始翻译（翻译 agent：先通读全文，再逐页翻译和审校）",
        ..Default::default()
    })?;
    log!("book: agent engine pages={page_total} blocks={total} model={}", translator.model);

    let mut usage = UsageRecorder { client, endpoints: [Some(&translator), reviewer.as_ref()], recorded: 0 };
    let (mut done, mut pages_done) = (0, 0);
    let outcome = document.run(&mut agent, pages, &mut |page| {
        let mut commit = || -> Result<()> {
            let changed = write_back(&mut book, page.results, &marks)?;
            if !changed.is_empty() {
                save_pages(&mut book, &paths, changed)?;
                run.checkpoint.update(Phase::Translating, &mut book, &paths, Changes::Detected)?;
            }
            usage.record(page.calls)?;
            done += page.page.to_translate().count();
            pages_done += 1;
            let payload: Object = [
                ("substage", Value::from(SUBSTAGE)),
                ("progress_unit", "block".into()),
                ("engine", "agent".into()),
                ("completed_page_count", pages_done.into()),
                ("page_count", page_total.into()),
                ("page_label", page.page.label.as_str().into()),
            ]
            .into_iter()
            .collect();
            Ok(events.stage_progress(Event {
                stage: "translating",
                substage: SUBSTAGE,
                message: &format!("已翻译 {done}/{total} 块，{pages_done}/{page_total} 页"),
                progress_current: Some(done as i64),
                progress_total: Some(total as i64),
                payload,
                ..Default::default()
            })?)
        };
        commit().map_err(|error| connection.keep(error))
    });
    let recorded = usage.record(&agent.calls);
    plan.diagnostics.mark_phase_end(SUBSTAGE);
    let RunOutcome { stopped, glossary, pages_done, pages_total } =
        outcome.map_err(|error| connection.restore(error))?;
    recorded?;
    if let Some((stop, detail)) = stopped {
        return Err(stopped_error(stop, &detail, pages_done, pages_total));
    }

    let changed = mark_unanswered(&mut book)?;
    save_pages(&mut book, &paths, changed)?;
    run.checkpoint.update(Phase::Validating, &mut book, &paths, Changes::Detected)?;
    let agent::Usage { requests, cached, input_tokens, output_tokens, .. } = agent.usage;
    log!(
        "book: agent engine done requests={requests} cached={cached} input_tokens={input_tokens} output_tokens={output_tokens} \
         glossary_version={}",
        glossary.version
    );
    let pages = paths.iter().map(|(page, path)| Ok((*page, load_translations(path, true)?))).collect::<Result<Pages>>()?;
    Ok(Translated { summaries: page_summaries(&pages, &paths)?, pages })
}

/// 人文社科、通俗读物默认按节翻；`RETAIN_AGENT_STRUCTURE=page` 退回逐页。
fn structure() -> Structure {
    let value = std::env::var("RETAIN_AGENT_STRUCTURE").unwrap_or_default();
    if strip(&value).eq_ignore_ascii_case("page") { Structure::Page } else { Structure::Section }
}

/// 另配了、而且能单独发请求的审校。请求按模型名分到连接上，和翻译同名（只换了地址）的分不开，照旧用翻译的。
fn separate_reviewer(reviewer: Option<Endpoint>, translator: &Endpoint) -> Option<Endpoint> {
    let reviewer = reviewer.filter(|reviewer| !reviewer.model.is_empty() && reviewer.model != translator.model)?;
    if reviewer.api_key.is_empty() {
        log!(
            "agent: reviewer {} has no API key for {}; reviewer uses the translation model",
            reviewer.model, reviewer.base_url
        );
        return None;
    }
    Some(reviewer)
}

/// 换了这里面的哪样，都从头翻，不沿用旧的页。
fn fingerprint(translator: &Endpoint, reviewer: Option<&Endpoint>, instructions: &str, structure: Structure) -> String {
    let mut out = translator.model.clone();
    if let Some(reviewer) = reviewer {
        out += &format!("+reviewer:{}", reviewer.model);
    }
    if !instructions.is_empty() {
        out += &format!("+instructions:{}", &sha256_hex(instructions.as_bytes())[..16]);
    }
    if structure == Structure::Section {
        out += "+structure:section";
    }
    out
}

/// 状态目录只给同一份文档、同一个引擎版本用，变了就清掉。
fn prepare_state_dir(dir: &Path, pages: &[PageInput], model: &str, engine: &AgentEngine) -> Result<()> {
    let mut text = String::new();
    for page in pages {
        for block in &page.blocks {
            // 字典按键名排好
            let group = block.group.as_ref().map(|group| {
                object! { "id" => group.id.as_str(), "index" => group.index, "of" => group.of }
            });
            let row = array![
                page.label.as_str(), block.id.as_str(), block.text.as_str(), block.translate, group, block.formula_before.as_str()
            ];
            text += &to_string(&row, &Style::utf8(None));
        }
    }
    let mut now: Object = [("pages", sha256_hex(text.as_bytes()).as_str()), ("model", model)].into_iter().collect();
    retainpdf_model_wire::extend(&mut now, &engine.identity());
    let now = Value::from(now);
    let path = dir.join("fingerprint.json");
    let write = || -> std::io::Result<()> {
        if dir.exists() && read_json(&path).ok().as_ref() != Some(&now) {
            std::fs::remove_dir_all(dir)?;
        }
        std::fs::create_dir_all(dir)?;
        std::fs::write(&path, to_string(&now, &Style::utf8(None)) + "\n")
    };
    Ok(write().map_err(|error| retainpdf_py::Error::os(&error, &path))?)
}

/// 停下的原因。带上失败码，后端才知道该让用户充值、换 Key，还是换网络。
fn stopped_error(stop: Stop, detail: &str, pages_done: usize, pages_total: usize) -> Error {
    let mut message = format!("translation agent stopped: reason={} pages_done={pages_done}/{pages_total}", stop.reason());
    if !strip(detail).is_empty() {
        message += &format!(" | {}", strip(detail));
    }
    let (kind, code) = match stop {
        Stop::QuotaExhausted => ("AgentQuotaExhausted", "upstream_quota_exhausted"),
        Stop::AuthFailed => ("AgentAuthFailed", "auth_failed"),
        Stop::ModelUnavailable => ("AgentModelUnavailable", "upstream_model_unavailable"),
        Stop::RegionUnsupported => ("AgentRegionUnsupported", "upstream_region_unsupported"),
        // 说明里带着原始报错，后端按它细分
        Stop::NetworkFailed => ("AgentNetworkFailed", ""),
        Stop::RateLimited => ("AgentRunStopped", ""),
    };
    let mut error = Error::new(kind, message);
    error.info.failure_code = code.into();
    if stop == Stop::RegionUnsupported {
        error.info.failure_summary = REGION_FAILURE_SUMMARY.into();
        error.info.failure_suggestion = REGION_FAILURE_SUGGESTION.into();
    }
    error
}

/// 直连 Anthropic 的请求记用量台账；走共用请求层的那边自己记。
struct UsageRecorder<'a> {
    client: &'a Client,
    endpoints: [Option<&'a Endpoint>; 2],
    /// 记到第几次请求了。
    recorded: usize,
}

impl UsageRecorder<'_> {
    fn record(&mut self, calls: &[agent::Call]) -> Result<()> {
        let from = std::mem::replace(&mut self.recorded, calls.len());
        for call in calls.get(from..).unwrap_or_default().iter().filter(|call| !call.is_cached) {
            let endpoint = self.endpoints.iter().flatten().find(|endpoint| endpoint.model == call.model);
            let Some(endpoint) = endpoint.filter(|endpoint| is_anthropic(self.client, endpoint)) else { continue };
            let label = match call.role {
                "reader" => "agent-read",
                "reviewer" => "agent-review",
                _ => "agent-translate",
            };
            let used = retainpdf_model_wire::anthropic_usage(&object! { "usage" => call.usage.clone() })?;
            self.client.ledger.record(&used.unwrap_or_default(), &usage::Call {
                model: &call.model,
                base_url: &endpoint.base_url,
                protocol: "anthropic",
                request_label: &format!("{label} {}", call.label),
            })?;
        }
        Ok(())
    }
}
