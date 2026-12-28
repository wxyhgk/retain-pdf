//! 风格指南 `style-guide.v1.json`：中文的通用体例（写死的）加上模型给这本书补的几条。没问成就只有通用的，不耽误翻译。
use super::{is_injected, now, Book, SCHEMAS, TARGET_LANG, TARGET_LANGUAGE};
use crate::ask::messages as chat;
use retainpdf_json::{array, object, parse, Object, Value};
use retainpdf_model_client::structured::parse_structured_json;
use retainpdf_model_client::{Call, Result};
use retainpdf_py::{prefix, squeeze, str, str_or_empty, strip, Py};
use retainpdf_stage_base::log;
use retainpdf_translation_core::prompts::{STYLE_GUIDE_SYSTEM, STYLE_GUIDE_TASK};
use std::sync::LazyLock;

pub const SCHEMA: &str = "style_guide_v1";
pub const PROMPT_VERSION: &str = "style-guide-v1";
const MAX_RULES: usize = 12;
const MAX_KEPT_WORDS: usize = 40;
const MAX_KEY_TERMS: usize = 40;
const SAMPLE_CHARS: usize = 6000;

/// `rules`：通用体例，`apply` 是 `qa` 的只给质量检查用——逐块翻译时看不出是不是首次出现，写进提示词每块都会加括注。
/// `references`：依据的标准。
static BASELINE: LazyLock<Value> = LazyLock::new(|| parse(include_str!("../../assets/style_guide.json")).expect("style_guide.json 写坏了"));

pub fn messages(book: &Book, term_base: &Value) -> Result<[Value; 2]> {
    let mut key_terms = Vec::new();
    for term in term_base["terms"].as_array().unwrap_or_default().iter().filter(|term| term.as_object().is_some()) {
        if key_terms.len() < MAX_KEY_TERMS && is_injected(term)? {
            let text = |key: &str| term.get(key).map(str).unwrap_or_default();
            key_terms.push(object! { "source" => &*text("source"), "target" => &*text("target") });
        }
    }
    let mut sample = String::new();
    let mut chars = 0;
    for segment in &book.segments {
        if chars >= SAMPLE_CHARS {
            break;
        }
        if chars > 0 {
            sample.push('\n');
        }
        sample += &segment.text;
        chars += segment.text.chars().count() + 1;
    }
    let policy = &book.plan.policy;
    let rules = BASELINE["rules"].as_array().unwrap_or_default().iter().map(|rule| rule["rule"].clone());
    let user = object! {
        "task" => STYLE_GUIDE_TASK,
        "domain" => domain(book, &["domain", "summary", "translation_guidance"]),
        "rule_profile" => object! { "name" => policy.rule_profile_name, "text" => policy.rule_guidance() },
        "baseline_rules" => rules.collect::<Vec<_>>(),
        "key_terms" => key_terms,
        "sample_text" => prefix(&sample, SAMPLE_CHARS),
    };
    Ok(chat(&STYLE_GUIDE_SYSTEM.replace("<<TARGET_LANGUAGE>>", TARGET_LANGUAGE), &user))
}

fn domain(book: &Book, keys: &[&str]) -> Object {
    let context = &book.plan.policy.domain_context;
    keys.iter().map(|key| (*key, strip(&context.get(key).map(str_or_empty).unwrap_or_default()).to_owned())).collect()
}

/// 模型给这本书补的。
pub fn request(book: &Book, messages: &[Value], digest: &str) -> Result<Value> {
    let call = Call {
        messages,
        temperature: 0.0,
        format: Some(&SCHEMAS["style_guide"]),
        timeout_s: 90,
        label: "style-guide",
        max_attempts: Some(2),
        ..Default::default()
    };
    let retrying = |error: &dyn std::fmt::Display| log!("style-guide: unparsable reply, retrying: {error}");
    book.ask_twice("style_guide", digest, call, retrying, read)
}

fn read(answer: &str) -> Result<Value> {
    let answer = Value::from(parse_structured_json(answer)?);
    let line = |value: &Value, key: &str, limit: usize| -> Result<String> { Ok(prefix(&squeeze(&value.text(key)?), limit).into()) };
    let mut rules = Vec::new();
    for raw in answer.children("rules")?.iter().filter(|raw| raw.as_object().is_some()) {
        let rule = line(raw, "rule", 400)?;
        if rule.is_empty() {
            continue;
        }
        let category = match raw.label("category")? {
            category if CATEGORIES.contains(&&*category) => category,
            _ => "other".into(),
        };
        rules.push(object! {
            "id" => format!("document_{:02}", rules.len() + 1),
            "category" => category,
            "rule" => rule,
            "example" => line(raw, "example", 200)?,
            "origin" => "document",
            "apply" => "prompt",
        });
        if rules.len() >= MAX_RULES {
            break;
        }
    }
    let mut kept: Vec<String> = Vec::new();
    for raw in answer.children("do_not_translate")?.iter() {
        let word = squeeze(&str_or_empty(raw));
        // 比的是没截断的，存的是截断的。
        if !word.is_empty() && !kept.contains(&word) {
            kept.push(prefix(&word, 80).into());
        }
        if kept.len() >= MAX_KEPT_WORDS {
            break;
        }
    }
    Ok(object! {
        "register" => line(&answer, "register", 200)?,
        "audience" => line(&answer, "audience", 200)?,
        "rules" => rules,
        "do_not_translate" => kept,
        "notes" => line(&answer, "notes", 300)?,
    })
}

const CATEGORIES: [&str; 8] =
    ["terminology", "cross_reference", "names", "numbers", "do_not_translate", "punctuation", "syntax", "other"];

pub fn payload(book: &Book, own: Option<Value>, fingerprint: String) -> Result<Value> {
    let policy = &book.plan.policy;
    let is_ok = own.is_some();
    let own = own.unwrap_or_else(|| {
        object! { "register" => "", "audience" => "", "rules" => array![], "do_not_translate" => array![], "notes" => "" }
    });
    let rules = [&BASELINE["rules"], &own["rules"]].into_iter().flat_map(|rules| rules.as_array().unwrap_or_default()).cloned();
    let mut guide = object! {
        "schema" => SCHEMA,
        "schema_version" => 1,
        "generated_at" => now(),
        "inputs_fingerprint" => fingerprint,
        "complete" => is_ok,
        "llm_status" => if is_ok { "ok" } else { "failed" },
        "model" => book.model(),
        "prompt_version" => PROMPT_VERSION,
        "target_lang" => TARGET_LANG,
        "target_language_name" => TARGET_LANGUAGE,
        "references" => BASELINE["references"].clone(),
        "domain" => domain(book, &["domain", "summary"]),
        "rule_profile" => object! { "name" => policy.rule_profile_name, "custom_rules_text" => policy.custom_rules_text.as_str() },
        "register" => own["register"].clone(),
        "audience" => own["audience"].clone(),
        "rules" => rules.collect::<Vec<_>>(),
        "do_not_translate" => own["do_not_translate"].clone(),
        "notes" => own["notes"].clone(),
    };
    guide.set("prompt_text", render(&guide)?)?;
    Ok(guide)
}

/// 写进系统提示词的那一段；同一份指南每次都一样，服务商的缓存才用得上。
pub fn render(guide: &Value) -> retainpdf_py::Result<String> {
    let mut text = String::from("Style guide (frozen for this book; follow it in every block):");
    let empty = text.len();
    for (label, key) in [("语体", "register"), ("读者", "audience")] {
        let line = guide.trimmed(key)?;
        if !line.is_empty() {
            text += &format!("\n- {label}：{line}");
        }
    }
    for rule in guide.children("rules")?.iter().filter(|rule| rule.as_object().is_some()) {
        let line = rule.find("rule")?.map(str).unwrap_or_default();
        let apply = rule.text("apply")?;
        if strip(&line).is_empty() || !matches!(&*apply, "" | "prompt") {
            continue;
        }
        text += &format!("\n- {}", strip(&line));
        let example = rule.trimmed("example")?;
        if !example.is_empty() {
            text += &format!(" 例：{example}");
        }
    }
    let kept = guide.children("do_not_translate")?;
    let kept: Vec<_> = kept.iter().map(str).map(|word| strip(&word).to_owned()).filter(|word| !word.is_empty()).collect();
    if !kept.is_empty() {
        text += &format!("\n- 本书保留原文不译：{}", kept.join("、"));
    }
    Ok(if text.len() == empty { String::new() } else { text })
}
