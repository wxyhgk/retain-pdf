//! 译文缓存：模型、说明、提示词、原文、前后文都一样的块不再发。换电脑、清了任务也接得上，和 Python 版共用一份。
use retainpdf_json::{object, to_string, Object, Style, Value};
use retainpdf_math::spans::has_balanced_inline_math_delimiters;
use retainpdf_model_client::structured::extract_single_translation;
use retainpdf_model_client::ControlContext;
use retainpdf_model_wire::{extend, openai_base};
use retainpdf_py::hash::sha256_hex;
use retainpdf_py::{read_json, squeeze, strip, Py};
use retainpdf_regex::{regex, Flags};
use retainpdf_stage_base::cache_ttl::{prune_expired_once, ttl_seconds};
use retainpdf_stage_base::io::{save_json_atomic, Layout};
use retainpdf_translation_core::context::build_item_context;
use retainpdf_translation_core::engine::{
    translation_engine_identity, Executor, FORMULA_SEGMENT_STRATEGY_VERSION, PLAIN_TEXT_STRATEGY_VERSION,
};
use retainpdf_translation_core::payload::with_sanitized_translation;
use retainpdf_translation_core::placeholders::strip_placeholders;
use retainpdf_translation_services::validation::unit_source_text;
use retainpdf_translation_workflow::engine::Endpoint;
use std::path::PathBuf;

use crate::error::Result;

pub struct Cache {
    dir: PathBuf,
    /// 键里一本书都不变的那些。
    fixed: Object,
}

impl Cache {
    pub fn new(dir: PathBuf, endpoint: &Endpoint, mode: &str) -> Result<Self> {
        let mode = if strip(mode).is_empty() { "fast" } else { strip(mode) };
        let mut fixed: Object = [
            ("cache_key_version", "translation-unit-cache-v2"),
            ("model", strip(&endpoint.model)),
            ("base_url", &openai_base(&endpoint.base_url)),
            ("mode", mode),
        ]
        .into_iter()
        .collect();
        extend(&mut fixed, &translation_engine_identity(mode, Executor::from_env()?.as_ref()));
        Ok(Self { dir, fixed })
    }

    fn key(&self, item: &Value, cx: &ControlContext) -> Result<String> {
        let or = |text: &str, default: &str| if strip(text).is_empty() { default } else { strip(text) }.to_owned();
        let context = build_item_context(item, 0, None)?;
        let source = unit_source_text(item)?;
        let continuation = |key: &str| -> Result<String> {
            if strip(&item.text("translation_context_mode")?).to_lowercase() == "off" {
                return Ok(String::new());
            }
            Ok(squeeze(&strip_placeholders(&item.text(key)?)?))
        };
        let strategy = if source.contains("[[FORMULA_") || source.contains("<f") {
            FORMULA_SEGMENT_STRATEGY_VERSION
        } else {
            PLAIN_TEXT_STRATEGY_VERSION
        };
        let mut key = self.fixed.clone();
        key.insert("domain_guidance", strip(&cx.merged_guidance()?));
        key.insert("target_lang", or(&cx.target_lang, "zh-CN"));
        key.insert("target_language_name", or(&cx.target_language_name, "简体中文"));
        key.insert("strategy_signature", strategy);
        key.insert("translation_style_hint", strip(&item.text("translation_style_hint")?));
        key.insert("translation_structure_kind", strip(&item.text("translation_structure_kind")?));
        key.insert("source_text", source);
        key.insert(
            "prompt_context",
            object! {
                "before" => context.context_before, "after" => context.context_after,
                "continuation_before" => continuation("continuation_prev_text")?,
                "continuation_after" => continuation("continuation_next_text")?,
            },
        );
        let text = to_string(&key.into(), &Style { sort_keys: true, ..Style::utf8(None) });
        Ok(sha256_hex(text.as_bytes()))
    }

    fn path(&self, key: &str) -> PathBuf {
        self.dir.join(&key[..2]).join(format!("{key}.json"))
    }

    pub fn load(&self, item: &Value, cx: &ControlContext) -> Result<Option<Value>> {
        let key = self.key(item, cx)?;
        let path = self.path(&key);
        if !path.exists() {
            return Ok(None);
        }
        let Ok(stored) = read_json(&path) else { return Ok(None) };
        let decision = decision(&stored)?;
        let stored = stored.text("translated_text")?;
        let (text, is_cleaned) = clean(item, &stored)?;
        let is_damaged = item.trimmed("math_mode")? == "direct_typst" && !text.is_empty() && !has_balanced_inline_math_delimiters(&text);
        // 存坏了的当没有，重翻一次盖掉
        if is_damaged || has_raw_token(&text)? {
            return Ok(None);
        }
        if is_cleaned || text != strip(&stored) {
            self.write(&key, &decision, &text)?;
        }
        Ok(Some(object! { "decision" => decision, "translated_text" => text }))
    }

    pub fn store(&self, item: &Value, payload: &Value, cx: &ControlContext) -> Result<()> {
        let decision = decision(payload)?;
        let (text, _) = clean(item, &payload.text("translated_text")?)?;
        // 宁可下次重翻，也不把坏译文存下来：存一次，后面每次都命中它
        if (text.is_empty() && decision != "keep_origin") || has_raw_token(&text)? {
            return Ok(());
        }
        let key = self.key(item, cx)?;
        prune_expired_once(&self.dir, ttl_seconds("RETAIN_TRANSLATION_UNIT_CACHE_TTL_DAYS", 90.0), "translation unit cache");
        self.write(&key, &decision, &text)
    }

    fn write(&self, key: &str, decision: &str, text: &str) -> Result<()> {
        let entry = object! { "cache_key" => key, "decision" => decision, "translated_text" => text };
        // 断电也不能丢：两次整页保存之间，已经付过钱的译文只在这里
        Ok(save_json_atomic(&self.path(key), &entry, Layout::Line, true)?)
    }
}

fn decision(payload: &Value) -> Result<String> {
    let decision = payload.trimmed("decision")?;
    Ok(if decision.is_empty() { "translate".into() } else { decision.to_string() })
}

fn clean(item: &Value, text: &str) -> Result<(String, bool)> {
    let text = extract_single_translation(strip(text), &item.text("item_id")?)?;
    let (text, note) = with_sanitized_translation(strip(&text).into(), Object::new().into())?;
    Ok((text, retainpdf_py::truthy(&note)))
}

/// 译文里还留着没还原的占位符；模型当成数学符号改写过尖括号的也算。
fn has_raw_token(text: &str) -> Result<bool> {
    let token = regex!(r"(?:<|\\langle\s*|&lt;)\s*[futnvc]\d+-[0-9a-z]{3}\s*(?:/>|\\rangle|&gt;|>)", Flags::NONE);
    Ok(token.search(text)?.is_some())
}
