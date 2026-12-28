//! 提示词。文件仍在翻译包里（`backend/translation/retainpdf_translation/prompts`），编译时嵌进来，掐掉首尾空白。

macro_rules! prompts {
    ($($name:ident $file:literal)*) => {
        $(pub const $name: &str =
            include_str!(concat!("../../../translation/retainpdf_translation/prompts/", $file)).trim_ascii();)*
        /// （文件名，内容）
        pub const ALL: &[(&str, &str)] = &[$(($file, $name)),*];
    };
}

prompts! {
    TRANSLATION_SYSTEM "translation_system.txt"
    TRANSLATION_ZH_CONVENTIONS "translation_zh_conventions.txt"
    TRANSLATION_TASK "translation_task.txt"
    TRANSLATION_TASK_PLAIN_TEXT "translation_task_plain_text.txt"
    TRANSLATION_DIRECT_TYPST_GUIDANCE "translation_direct_typst_guidance.txt"
    TRANSLATION_OUTPUT_JSON "translation_output_json.txt"
    TRANSLATION_OUTPUT_PLAIN_TEXT "translation_output_plain_text.txt"
    TRANSLATION_OUTPUT_SINGLE_JSON "translation_output_single_json.txt"
    TRANSLATION_OUTPUT_TAGGED "translation_output_tagged.txt"
    TRANSLATION_SCI_DECISION "translation_sci_decision.txt"
    TRANSLATION_TYPST_REPAIR "translation_typst_repair.txt"
    CLASSIFICATION_SYSTEM "classification_system.txt"
    CONTINUATION_REVIEW_SYSTEM "continuation_review_system.txt"
    CONTINUATION_REVIEW_TASK "continuation_review_task.txt"
    DOMAIN_INFERENCE_SYSTEM "domain_inference_system.txt"
    DOMAIN_INFERENCE_TASK "domain_inference_task.txt"
    EDITORIAL_CHIEF_SYSTEM "editorial_chief_system.txt"
    EDITORIAL_REWRITE_SYSTEM "editorial_rewrite_system.txt"
    EDITORIAL_TERM_PATROL_SYSTEM "editorial_term_patrol_system.txt"
    EDITORIAL_TERM_REQUEST_SYSTEM "editorial_term_request_system.txt"
    REFINE_FIX_SYSTEM "refine_fix_system.txt"
    REFINE_REVIEW_SYSTEM "refine_review_system.txt"
    RULE_PROFILE_COMPUTATIONAL_CHEMISTRY "rule_profile_computational_chemistry.txt"
    RULE_PROFILE_GENERAL_SCI "rule_profile_general_sci.txt"
    RULE_PROFILE_SOFTWARE_MANUAL "rule_profile_software_manual.txt"
    STYLE_GUIDE_SYSTEM "style_guide_system.txt"
    STYLE_GUIDE_TASK "style_guide_task.txt"
    TERM_PRESCAN_SYSTEM "term_prescan_system.txt"
    TERM_PRESCAN_TASK "term_prescan_task.txt"
    TERM_REVIEW_SYSTEM "term_review_system.txt"
}

/// 参与译文指纹的那几份，先后也算在指纹里：改了其中一份，存下的译文不再复用。
pub(crate) const FINGERPRINTED: usize = 9;

/// 填 `{字段}`，没给的填空；`{{`、`}}` 是花括号本身。只有翻译那几份模板要填，别的提示词原样用。
pub fn render(template: &str, values: &[(&str, &str)]) -> String {
    let mut out = String::with_capacity(template.len());
    let mut rest = template;
    while let Some(at) = rest.find(['{', '}']) {
        out.push_str(&rest[..at]);
        let (brace, after) = rest[at..].split_at(1);
        rest = after;
        if let Some(after) = rest.strip_prefix(brace) {
            out.push_str(brace);
            rest = after;
        } else if let Some((name, after)) = rest.split_once('}').filter(|_| brace == "{") {
            out.push_str(values.iter().find(|(key, _)| *key == name).map_or("", |(_, value)| value));
            rest = after;
        }
    }
    out.push_str(rest);
    retainpdf_py::strip(&out).to_owned()
}
