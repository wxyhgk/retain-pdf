//! 一次翻译的策略：模式、规则、领域提示。
use retainpdf_blocks::items::extract_text_items;
use retainpdf_json::{Object, Value};
use retainpdf_py::{strip, Result};
use retainpdf_stage_base::error::ErrorInfo;
use retainpdf_translation_core::user_instructions::user_instructions_text;
use retainpdf_translation_core::value::text;
use retainpdf_translation_core::{ocr::page_count, prompts};

/// 规则画像的名字；认不出的用 `general_sci`。
fn rule_profile(name: &str) -> (&'static str, &'static str) {
    match strip(name).to_lowercase().replace('-', "_").as_str() {
        "computational_chemistry" => ("computational_chemistry", prompts::RULE_PROFILE_COMPUTATIONAL_CHEMISTRY),
        "software_manual" => ("software_manual", prompts::RULE_PROFILE_SOFTWARE_MANUAL),
        _ => ("general_sci", prompts::RULE_PROFILE_GENERAL_SCI),
    }
}

#[derive(Clone, Debug)]
pub struct PolicyConfig {
    /// 任务的翻译模式，如 `sci`、`fast`。
    pub mode: String,
    pub math_mode: String,
    pub skips_titles: bool,
    /// 要先问模型这篇是什么领域。
    pub infers_domain: bool,
    /// 模型认出来的领域：`domain`、`summary`、`translation_guidance`、`preview_text`；没认就是空的。
    pub domain_context: Object,
    pub rule_profile_name: &'static str,
    pub rule_profile_text: &'static str,
    /// 用户自己写的规则。
    pub custom_rules_text: String,
}

impl PolicyConfig {
    pub fn new(mode: &str, math_mode: &str, skips_titles: bool, rule_profile_name: &str, custom_rules_text: &str) -> Self {
        let (rule_profile_name, rule_profile_text) = rule_profile(rule_profile_name);
        Self {
            mode: mode.into(),
            math_mode: Some(strip(math_mode)).filter(|mode| !mode.is_empty()).unwrap_or("direct_typst").into(),
            skips_titles,
            infers_domain: mode == "sci",
            domain_context: Object::new(),
            rule_profile_name,
            rule_profile_text,
            custom_rules_text: strip(custom_rules_text).into(),
        }
    }

    /// 领域识别给的提示。
    pub fn document_domain_guidance(&self) -> Result<String> {
        let get = |key| text(self.domain_context.get(key).unwrap_or(&Value::Null), "strip").map(strip);
        let mut parts = Vec::new();
        let summary = get("summary")?;
        if !summary.is_empty() {
            parts.push(format!("Document domain summary:\n{summary}"));
        }
        let guidance = get("translation_guidance")?;
        if !guidance.is_empty() {
            parts.push(guidance.into());
        }
        Ok(strip(&parts.join("\n\n")).into())
    }

    /// 规则画像和用户自己写的规则。
    pub fn rule_guidance(&self) -> String {
        let profile = strip(self.rule_profile_text);
        let mut parts = Vec::new();
        if !profile.is_empty() {
            parts.push(format!("Rule profile ({}):\n{profile}", self.rule_profile_name));
        }
        if !self.custom_rules_text.is_empty() {
            parts.push(user_instructions_text(&self.custom_rules_text));
        }
        strip(&parts.join("\n\n")).into()
    }

    /// 发给模型的全部提示：领域在前，规则在后。
    pub fn domain_guidance(&self) -> Result<String> {
        let parts = [self.document_domain_guidance()?, self.rule_guidance()];
        Ok(parts.iter().filter(|part| !part.is_empty()).map(String::as_str).collect::<Vec<_>>().join("\n\n"))
    }

    /// 公式怎么写。用占位符时底座的提示词里已经说了，是空的。
    pub fn math_guidance(&self) -> &'static str {
        match self.math_mode.as_str() {
            "direct_typst" => {
                "Math output mode: direct_typst.\n\
                 When the source contains formulas, output the final translated text directly with inline math preserved \
                 using `$...$` spans when needed.\n\
                 Do not emit placeholder tokens, JSON shells, labels, or explanations."
            }
            _ => "",
        }
    }

    /// 全部字段。断点的指纹按它算，所以早就不用的几项也得写上，一个都不能少。
    pub fn to_json(&self) -> Object {
        let mut out = Object::new();
        out.insert("mode", self.mode.as_str());
        out.insert("math_mode", self.math_mode.as_str());
        out.insert("enable_title_skip", self.skips_titles);
        for unused in ["reference_tail_skip", "reference_zone_skip", "narrow_body_noise_skip", "metadata_fragment_skip"] {
            out.insert(format!("enable_{unused}"), false);
        }
        out.insert("metadata_fragment_max_page_idx", if self.mode == "sci" { 8 } else { 1 });
        out.insert("enable_candidate_continuation_review", true);
        out.insert("enable_page_no_trans_classification", false);
        out.insert("page_classifier", Value::Null);
        out.insert("enable_domain_inference", self.infers_domain);
        out.insert("sci_cutoff_page_idx", Value::Null);
        out.insert("sci_cutoff_block_idx", Value::Null);
        out.insert("domain_context", self.domain_context.clone());
        out.insert("rule_profile_name", self.rule_profile_name);
        out.insert("rule_profile_text", self.rule_profile_text);
        out.insert("custom_rules_text", self.custom_rules_text.as_str());
        out
    }
}

/// 整本书的策略。`infer_domain` 拿开头两页的文字去问模型，返回领域；问不出来只打一行日志，照常翻。
/// 只有 `sci` 模式、手里有原文 PDF 时才问。
pub fn build_book_policy(
    mut config: PolicyConfig, data: &Value, has_source_pdf: bool, infer_domain: impl FnOnce(&str) -> Result<Object, Box<ErrorInfo>>,
) -> Result<PolicyConfig> {
    config.infers_domain = config.mode == "sci" && has_source_pdf;
    if config.infers_domain {
        let preview = ocr_preview_text(data)?;
        config.domain_context = infer_domain(&preview).unwrap_or_else(|error| {
            retainpdf_stage_base::log!("sci domain inference skipped: {}: {}", error.kind, error.message);
            let empty = ["domain", "summary", "translation_guidance"].map(|key| (key, ""));
            empty.into_iter().chain([("preview_text", preview.as_str())]).collect()
        });
    }
    Ok(config)
}

/// 开头两页的文字。
pub fn ocr_preview_text(data: &Value) -> Result<String> {
    let mut parts = Vec::new();
    for page in 0..page_count(data)?.min(2) {
        let items = extract_text_items(data, page)?;
        let texts: Vec<_> = items.iter().map(|item| strip(&item.text)).filter(|text| !text.is_empty()).collect();
        if !texts.is_empty() {
            parts.push(format!("[Page {}]\n{}", page + 1, texts.join("\n")));
        }
    }
    Ok(strip(&parts.join("\n\n")).into())
}
