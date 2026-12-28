//! 后端入口放行的取值（retainpdf-core 的 `TRANSLATION_*`），翻译阶段个个认得。
//! 认不出的一律当默认值，所以「两个取值的结果一样」就是有一个没认出来。
use crate::stage::engine;
use crate::tests::Job;
use crate::Spec;
use retainpdf_core::models::domain::*;
use retainpdf_core::models::request::TranslationInput;
use retainpdf_core::storage_paths::{AGENT_EDITORIAL_EVENTS_RELATIVE_PATH, TABLE_TRANSLATIONS_FILE_NAME};
use retainpdf_json::{object, Object, Value};
use retainpdf_model_client::{normalize_preparation_mode, GlossaryMode};
use retainpdf_model_wire::{setting, Protocol};
use retainpdf_py::Result;
use retainpdf_translation_core::Pages;
use retainpdf_translation_services::context::{annotate_context_windows, guidance_with_memory};
use retainpdf_translation_services::memory::TranslationMemory;
use std::fmt::Debug;

fn all_told_apart<T: PartialEq + Debug>(allowed: &[&str], read: impl Fn(&str) -> T) {
    let results: Vec<T> = allowed.iter().map(|value| read(value)).collect();
    for (at, result) in results.iter().enumerate() {
        assert!(!results[..at].contains(result), "{} 没认出来：{results:?}", allowed[at]);
    }
}

struct Memory;

impl TranslationMemory for Memory {
    fn summary(&self) -> Result<String> {
        Ok("全部".into())
    }
    fn summary_for(&self, _: &[Value]) -> Result<String> {
        Ok("有关的".into())
    }
    fn learn(&self, _: &[(&[Value], &Object)]) -> Result<usize> {
        Ok(0)
    }
    fn flush(&self) -> Result<()> {
        Ok(())
    }
}

/// 三段，中间那段话没说完：`needed` 只写它的前后文。
fn windows(mode: &str) -> Vec<Value> {
    let item = |at: i64, text: &str| {
        object! { "item_id" => format!("b{at}"), "block_idx" => at, "page_idx" => 0, "block_type" => "text", "source_text" => text }
    };
    let items = vec![item(0, "A whole sentence stands here."), item(1, "and this one goes on into"), item(2, "Another whole sentence.")];
    let mut book: Pages = [(0, items)].into_iter().collect();
    annotate_context_windows(&mut book, mode).unwrap();
    book.remove(&0).unwrap()
}

#[test]
fn prompt_modes() {
    all_told_apart(TRANSLATION_GLOSSARY_MODES, GlossaryMode::parse);
    all_told_apart(TRANSLATION_CONTEXT_MODES, windows);
    all_told_apart(TRANSLATION_MEMORY_MODES, |mode| guidance_with_memory("", Some(&Memory), &[], mode).unwrap());
    for mode in TRANSLATION_PREPARATION_MODES {
        assert_eq!(normalize_preparation_mode(mode), *mode);
    }
}

#[test]
fn connection_settings() {
    for protocol in TRANSLATION_API_PROTOCOLS {
        assert_eq!(Protocol::parse(protocol).name(), *protocol);
    }
    for level in TRANSLATION_THINKING_LEVELS {
        assert_eq!(setting(level), *level);
    }
}

#[test]
fn file_names() {
    assert_eq!(crate::tables::FILE_NAME, TABLE_TRANSLATIONS_FILE_NAME);
    assert_eq!(retainpdf_translation_agent_engine::EDITORIAL_EVENTS_RELATIVE_PATH, AGENT_EDITORIAL_EVENTS_RELATIVE_PATH);
}

#[test]
fn stage_switches() {
    let job = Job::new("choices");
    for name in TRANSLATION_ENGINES {
        assert!(engine(name).is_ok(), "{name}");
    }
    assert!(engine("other").is_err());
    all_told_apart(TRANSLATION_TABLE_MODES, |mode| job.spec_with("tables", mode).translates_tables);
    all_told_apart(TRANSLATION_TOC_MODES, |mode| job.spec_with("toc", mode).translates_toc);

    // 说明里没写的，和后端替用户填的默认值一样
    let (spec, default) = (job.spec_with("mode", "fast"), TranslationInput::default());
    let with = |name, value: &str| job.spec_with(name, value);
    let read = |spec: &Spec| (spec.engine.clone(), spec.translates_tables, spec.translates_toc);
    assert_eq!(read(&spec), read(&with("engine", &default.engine)));
    assert_eq!(read(&spec), read(&with("tables", &default.tables)));
    assert_eq!(read(&spec), read(&with("toc", &default.toc)));
}
