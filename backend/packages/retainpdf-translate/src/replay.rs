//! 按现在的策略重翻一块，只算不写；要写回另走 [`crate::revise()`]。
//!
//! 跨块的段落整段一起翻，结果里另带 `unit`：整段译文，和各块分到的那一份。
use retainpdf_json::{object, Value};
use retainpdf_model_client::{Client, ControlContext, Error, ExecutorRoute, Result, Settings, Timeouts};
use retainpdf_net::Http;
use retainpdf_py::{items_or_empty, len_or_zero, path_text, prefix, squeeze, str_or_empty, strip, truthy, Py};
use retainpdf_stage_base::paths::{resolve, JobDir};
use retainpdf_stage_base::secrets::resolve_credential_ref;
use retainpdf_stage_base::usage::Ledger;
use retainpdf_translation_classic::translate_item;
use retainpdf_translation_core::payload::{load_translation_manifest, load_translations};
use retainpdf_translation_core::Pages;
use retainpdf_translation_services::policy::{apply_translation_policies, PolicyConfig};
use retainpdf_translation_workflow::engine::Endpoint;
use retainpdf_translation_workflow::pages::PagePaths;
use retainpdf_translation_workflow::revision::{split_unit_translation, Failure};
use std::path::Path;
use std::sync::Arc;

use crate::Spec;

const PREVIEW_CHARS: usize = 220;

/// 策略只拿一页重算，跨页的组会被它按这一页的成员重拼，少了另一页那半段；这些照存着的来。
const UNIT_FIELDS: [&str; 11] = [
    "translation_unit_id",
    "translation_unit_kind",
    "translation_unit_member_ids",
    "translation_unit_source_text",
    "translation_unit_protected_source_text",
    "translation_unit_formula_map",
    "translation_unit_protected_map",
    "group_source_text",
    "group_protected_source_text",
    "group_formula_map",
    "group_protected_map",
];

/// 找不到这一块、任务目录不对才返回错误；模型没翻成写在结果的 `replay_error` 里。
pub fn replay(job_root: &Path, item_id: &str, http: Arc<dyn Http>) -> Result<Value> {
    let job_root = resolve(job_root);
    let spec = Spec::load(&job_root.join("specs/translate.spec.json"))?;
    let paths = load_translation_manifest(&job_root.join(JobDir::Translated.name()))?;
    let (page, items, at) = find(&paths, item_id)?;
    let saved = &items[at];

    let request = &spec.request;
    let policy = PolicyConfig::new(
        &request.mode,
        &request.math_mode,
        request.skips_titles,
        &request.rule_profile_name,
        &request.custom_rules_text,
    );
    let mut decided = items.clone();
    apply_translation_policies(&mut decided, &policy)?;
    let mut item = decided.swap_remove(at);
    let is_joined = len_or_zero(&saved["translation_unit_member_ids"])? > 1;
    if is_joined {
        for field in UNIT_FIELDS {
            if let Some(value) = saved.find(field)? {
                item.set(field, value.clone())?;
            }
        }
    }

    let (mut result, mut error) = (Value::Null, Value::Null);
    if is_translated(&item) {
        match translate(&spec, &policy, &item, item_id, http) {
            Ok(translated) => result = translated,
            Err(failure) => error = object! { "type" => failure.kind(), "message" => failure.to_string() },
        }
    }
    let unit = if is_joined { unit(&paths, item_id, &result)? } else { Value::Null };
    let folder = job_root.file_name().map(|name| name.to_string_lossy()).unwrap_or_default();
    Ok(object! {
        "job_root" => path_text(&job_root),
        "job_id" => if spec.job_id.is_empty() { folder.into_owned() } else { spec.job_id.clone() },
        "item_id" => item_id,
        "page_idx" => page,
        "page_path" => path_text(&paths[&page]),
        "source_preview" => preview(&str_or_empty(&saved["source_text"])),
        "saved_item" => saved.clone(),
        "policy_before" => snapshot(saved)?,
        "policy_after" => snapshot(&item)?,
        "replay_result" => result,
        "replay_error" => error,
        "instruction" => "",
        "unit" => unit,
    })
}

/// 在哪一页、那一页的块、第几块。
fn find(paths: &PagePaths, item_id: &str) -> Result<(i64, Vec<Value>, usize)> {
    for (page, path) in paths {
        let items = load_translations(path, true)?;
        if let Some(at) = items.iter().position(|item| str_or_empty(&item["item_id"]) == item_id) {
            return Ok((*page, items, at));
        }
    }
    Err(Error::new("RuntimeError", format!("translation item not found: {item_id}")))
}

/// 总是用普通翻译引擎，任务本来用 agent 翻的也一样。
fn translate(spec: &Spec, policy: &PolicyConfig, item: &Value, item_id: &str, http: Arc<dyn Http>) -> Result<Value> {
    let client = Client::new(http, Settings::from_env()).with_ledger(Ledger::from_env()).with_executor(ExecutorRoute::from_env()?);
    let [translator, reviewer] = spec.connections();
    client.connections.register_stage(translator, reviewer);
    let endpoint = Endpoint { api_key: api_key(spec)?, ..spec.request.translator.clone() };
    let cx = ControlContext {
        mode: policy.mode.clone(),
        domain_guidance: policy.document_domain_guidance()?,
        rule_guidance: policy.rule_guidance(),
        extra_guidance: policy.math_guidance().into(),
        glossary: spec.request.glossary.entries.clone(),
        timeouts: Timeouts::for_provider(&endpoint.base_url),
        ..Default::default()
    };
    translate_item(&client, &endpoint, &cx, item, &format!("replay {item_id}"))
}

fn api_key(spec: &Spec) -> Result<String> {
    let has_reference = !strip(&spec.credential_ref).is_empty();
    let key = resolve_credential_ref(if has_reference { &spec.credential_ref } else { "env:RETAIN_TRANSLATION_API_KEY" })?;
    if key.is_empty() && !has_reference {
        return Err(Error::new("RuntimeError", "missing translation API key"));
    }
    Ok(key)
}

/// 切法和整段写回时一样；没翻成、切不开的是 `null`。
fn unit(paths: &PagePaths, item_id: &str, result: &Value) -> Result<Value> {
    let text = str_or_empty(&result["translated_text"]);
    let (text, decision) = (strip(&text), str_or_empty(&result["decision"]));
    if text.is_empty() || !matches!(&*decision, "" | "translate") {
        return Ok(Value::Null);
    }
    let mut book = Pages::new();
    for (page, path) in paths {
        book.insert(*page, load_translations(path, true)?);
    }
    let members = match split_unit_translation(&book, item_id, text) {
        Ok(members) => members,
        Err(Failure::Refused(_)) => return Ok(Value::Null),
        Err(Failure::Failed(error)) => return Err(error.into()),
    };
    if members.len() <= 1 {
        return Ok(Value::Null);
    }
    let members = members.into_iter().map(|(id, text)| object! { "item_id" => id, "translated_text" => text });
    Ok(object! { "translated_text" => text, "members" => members.collect::<Value>() })
}

fn is_translated(item: &Value) -> bool {
    item.get("should_translate").is_none_or(truthy)
}

fn preview(text: &str) -> String {
    let text = squeeze(text);
    if text.chars().count() <= PREVIEW_CHARS {
        return text;
    }
    format!("{}…", prefix(&text, PREVIEW_CHARS - 1).trim_end())
}

/// 策略定的和翻完以后的几样，重翻前后各一份好对照。
fn snapshot(item: &Value) -> Result<Value> {
    let text = |key: &str| str_or_empty(&item[key]).into_owned();
    let diagnostics = &item["translation_diagnostics"];
    let path = items_or_empty(&diagnostics["route_path"])?;
    let path = path.iter().map(|part| strip(&str_or_empty(part)).to_owned()).filter(|part| !part.is_empty());
    Ok(object! {
        "item_id" => text("item_id"),
        "page_idx" => item["page_idx"].clone(),
        "block_idx" => item["block_idx"].clone(),
        "classification_label" => text("classification_label"),
        "should_translate" => is_translated(item),
        "skip_reason" => text("skip_reason"),
        "mixed_literal_action" => text("mixed_literal_action"),
        "mixed_literal_prefix" => text("mixed_literal_prefix"),
        "final_status" => text("final_status"),
        "route_path" => path.collect::<Value>(),
        "fallback_to" => str_or_empty(&diagnostics["fallback_to"]).into_owned(),
        "degradation_reason" => str_or_empty(&diagnostics["degradation_reason"]).into_owned(),
    })
}
