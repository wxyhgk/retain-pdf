//! 续跑指纹：拿上次的译文接着翻还对不对。只由输入决定：原文、页范围、模式、规则、术语表、模型、引擎。
//!
//! 模型给的东西（领域提示、目录定译）不算：它们每次都可能不同，算进去的话，识别失败过一次、后来成功，整本就要重翻。
//! 2026-11-26 以前是算进去的，那时的断点用 [`Inputs::legacy_identities`] 对账。
use retainpdf_json::{Object, Value};
use retainpdf_py::{str_or_empty, Error, Py, Result};
use retainpdf_translation_core::hash::{sha256, sha256_json};
use retainpdf_translation_core::terms::GlossaryEntry;
use retainpdf_translation_services::policy::PolicyConfig;
use std::path::Path;

const DOCUMENT_KEY: &str = "normalized_document_sha256";
const SOURCE_PDF_KEY: &str = "ocr_stream_source_pdf_sha256";

/// 一次翻译的输入。
pub struct Inputs<'a> {
    /// 归一化文档。
    pub document: &'a Path,
    pub source_pdf: Option<&'a Path>,
    /// 边 OCR 边翻。文档每来一批页都在变，改按原文 PDF 认。
    pub follows_ocr: bool,
    /// 实际翻的头一页、末一页，从 0 数。
    pub start_page: i64,
    pub end_page: i64,
    pub math_mode: &'a str,
    pub batch_size: usize,
    pub classify_batch_size: usize,
    pub skip_title_translation: bool,
    pub model: &'a str,
    pub base_url: &'a str,
    pub context_mode: &'a str,
    pub glossary_mode: &'a str,
    pub memory_mode: &'a str,
    /// `translation_engine_identity`；普通翻译以外的引擎再加上 `engine` 和它自己的几项。
    pub engine: Object,
    pub policy: &'a PolicyConfig,
    pub glossary: &'a [GlossaryEntry],
    /// 译前准备产物的指纹，没开是 `None`。
    pub preparation: Option<Object>,
    /// 目录定的译文，块号 → 译文。只有对旧断点的账才用。
    pub fixed_translations: Object,
    /// 开头两页的文字。只有对旧断点的账才用。
    pub ocr_preview_text: &'a str,
}

impl Inputs<'_> {
    pub fn identity(&self) -> Result<Object> {
        let mut policy = self.policy.to_json();
        policy.remove("domain_context");
        Ok(identity(&self.source()?, &self.parameters(policy, &Object::new())))
    }

    /// 按旧算法算的几种指纹。旧断点记下时的领域提示、定译现在不知道，会出现的几种都算一遍，对上任何一个就接得上。
    pub fn legacy_identities(&self) -> Result<Vec<Object>> {
        let source = self.source()?;
        let mut identities = Vec::new();
        for domain_context in self.legacy_domain_contexts()? {
            let mut policy = self.policy.to_json();
            policy.insert("domain_context", domain_context);
            for fixed in [&self.fixed_translations, &Object::new()] {
                let identity = identity(&source, &self.parameters(policy.clone(), fixed));
                if !identities.contains(&identity) {
                    identities.push(identity);
                }
            }
        }
        Ok(identities)
    }

    /// 领域提示：这一次的，没识别的，识别失败时写下的空结果（预览文字有几种来源）。
    fn legacy_domain_contexts(&self) -> Result<Vec<Object>> {
        let current = &self.policy.domain_context;
        let preview = str_or_empty(current.get("preview_text").unwrap_or(&Value::Null));
        let empty = |preview: &str| -> Object {
            ["domain", "summary", "translation_guidance"].map(|key| (key, "")).into_iter().chain([("preview_text", preview)]).collect()
        };
        let mut contexts = vec![current.clone(), Object::new(), empty(&preview)];
        if !self.ocr_preview_text.is_empty() {
            contexts.push(empty(self.ocr_preview_text));
        }
        contexts.push(empty(""));
        Ok(contexts)
    }

    /// 按什么认原文：（字段名，哈希）。
    fn source(&self) -> Result<(&'static str, String)> {
        match self.source_pdf.filter(|_| self.follows_ocr) {
            Some(pdf) => Ok((SOURCE_PDF_KEY, hash_file(pdf)?)),
            None => Ok((DOCUMENT_KEY, hash_file(self.document)?)),
        }
    }

    fn parameters(&self, policy: Object, fixed_translations: &Object) -> Object {
        let mut out = Object::new();
        out.insert("start_page", self.start_page);
        out.insert("end_page", self.end_page);
        out.insert("mode", self.policy.mode.as_str());
        out.insert("math_mode", self.math_mode);
        out.insert("batch_size", self.batch_size.max(1) as i64);
        out.insert("classify_batch_size", self.classify_batch_size.max(1) as i64);
        out.insert("skip_title_translation", self.skip_title_translation);
        out.insert("model", self.model);
        out.insert("base_url", self.base_url);
        out.insert("rule_profile_name", self.policy.rule_profile_name);
        out.insert("custom_rules_text", self.policy.custom_rules_text.as_str());
        out.insert("resolved_policy_sha256", sha256_json(&policy.into()));
        out.insert("context_mode", self.context_mode);
        out.insert("glossary_mode", self.glossary_mode);
        out.insert("memory_mode", self.memory_mode);
        out.insert("translation_engine", self.engine.clone());
        out.insert("glossary", self.glossary.iter().map(GlossaryEntry::to_json).collect::<Value>());
        if let Some(preparation) = &self.preparation {
            out.insert("preparation", preparation.clone());
        }
        if !fixed_translations.is_empty() {
            out.insert("fixed_translations_sha256", sha256_json(&fixed_translations.clone().into()));
        }
        out
    }
}

fn hash_file(path: &Path) -> Result<String> {
    Ok(sha256(std::fs::read(path).map_err(|error| Error::os(&error, path))?))
}

fn identity((key, hash): &(&'static str, String), parameters: &Object) -> Object {
    let mut identity = Object::new();
    identity.insert(*key, hash.as_str());
    identity.insert("parameters_sha256", sha256_json(&parameters.clone().into()));
    let fingerprint = sha256_json(&identity.clone().into());
    identity.insert("fingerprint", fingerprint);
    identity
}

/// 上次的断点能不能接着用。
pub(super) fn resumes(previous: &Value, identity: &Object, source_pdf: Option<&Path>) -> Result<bool> {
    let same = |key: &str| identity.get(key).is_some_and(|now| previous.get(key) == Some(now));
    if same("fingerprint") {
        return Ok(true);
    }
    // 上次边 OCR 边翻，指纹按原文 PDF 算；这次 OCR 早做完了，按文档算，永远对不上。参数一样、PDF 是同一份就接得上，
    // 页里每一块照旧按指纹核对。
    let streamed = previous.text(SOURCE_PDF_KEY)?;
    let Some(pdf) = source_pdf else { return Ok(false) };
    Ok(!streamed.is_empty()
        && !identity.contains_key(SOURCE_PDF_KEY)
        && same("parameters_sha256")
        && pdf.is_file()
        && hash_file(pdf)? == streamed)
}

/// 指纹哪一部分对不上，写进作废断点时的警告。
pub(super) fn mismatch_reason(previous: &Value, identity: &Object) -> &'static str {
    let differs = |key: &str| matches!((previous.get(key), identity.get(key)), (Some(old), Some(new)) if old != new);
    if differs(DOCUMENT_KEY) {
        "document_changed"
    } else if differs(SOURCE_PDF_KEY) {
        "source_pdf_changed"
    } else if previous.get("parameters_sha256") != identity.get("parameters_sha256") {
        "parameters_changed"
    } else {
        "fingerprint_changed"
    }
}
