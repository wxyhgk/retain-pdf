//! MinerU 的标签是什么意思：类别、角色、要不要翻译。
use crate::providers::common::Roles;

pub(super) const TAXONOMY_PROFILE: &str = "mineru.middle.current";

/// MinerU 现在会给的标签，此外的记成"没见过"。
const KNOWN_LABELS: [&str; 41] = [
    "image",
    "table",
    "chart",
    "image_body",
    "table_body",
    "chart_body",
    "caption",
    "image_caption",
    "table_caption",
    "chart_caption",
    "algorithm_caption",
    "footnote",
    "image_footnote",
    "table_footnote",
    "chart_footnote",
    "text",
    "title",
    "interline_equation",
    "equation",
    "equation_interline",
    "list",
    "index",
    "discarded",
    "code",
    "code_body",
    "code_caption",
    "code_footnote",
    "algorithm",
    "ref_text",
    "phonetic",
    "header",
    "footer",
    "page_number",
    "aside_text",
    "page_footnote",
    "abstract",
    "doc_title",
    "paragraph_title",
    "vertical_text",
    "header_image",
    "footer_image",
];

pub(super) fn is_known_label(label: &str) -> bool {
    KNOWN_LABELS.contains(&label) || label == "formula_number"
}

pub(in crate::providers) struct Projection {
    pub kind: &'static str,
    pub sub_type: String,
    pub roles: Roles,
    pub translate: bool,
    pub reason: String,
    pub tags: Vec<String>,
}

fn projection(
    kind: &'static str, sub_type: &str, roles: [&'static str; 3], translate: bool, reason: String, tags: &[&str],
) -> Projection {
    let [layout, semantic, structure] = roles;
    Projection {
        kind,
        sub_type: sub_type.into(),
        roles: Roles { layout, semantic, structure },
        translate,
        reason,
        tags: tags.iter().map(|tag| (*tag).to_owned()).collect(),
    }
}

/// `label` 要先转成小写、去掉两头空白；`has_text` 只影响没见过的标签。
pub(in crate::providers) fn project(label: &str, raw_sub_type: &str, has_text: bool) -> Projection {
    let label = &crate::py::strip(label).to_lowercase();
    let sub_type = &crate::py::strip(raw_sub_type).to_lowercase();
    let body = |semantic, reason: &str, tags: &[&str]| {
        projection("text", "body", ["paragraph", semantic, "body"], true, format!("provider_body_whitelist:{reason}"), tags)
    };
    let plain = |kind, sub_type: &str, reason: &str, tags: &[&str]| {
        projection(kind, sub_type, ["unknown", "unknown", ""], false, reason.into(), tags)
    };
    let metadata = |label: &str, layout| {
        let sub_type = if label == "page_number" { "page_number" } else { "metadata" };
        let reason = format!("provider_non_body:{label}");
        projection("text", sub_type, [layout, "metadata", "metadata"], false, reason, &["metadata", "skip_translation"])
    };
    let reference = || {
        projection(
            "text",
            "reference_entry",
            ["paragraph", "reference", "reference_entry"],
            false,
            "provider_non_body:reference_entry".into(),
            &["reference_entry", "reference_zone", "skip_translation"],
        )
    };
    match label.as_str() {
        "text" | "paragraph" | "vertical_text" => body("body", "text", &[]),
        "abstract" => body("abstract", "abstract", &["abstract"]),
        "title" | "paragraph_title" => projection(
            "text",
            "heading",
            ["heading", "unknown", "heading"],
            true,
            "provider_heading_candidate".into(),
            &["heading"],
        ),
        "doc_title" => projection(
            "text",
            "title",
            ["title", "unknown", "document_title"],
            true,
            "provider_title_candidate".into(),
            &["title"],
        ),
        "list" | "index" if matches!(sub_type.as_str(), "ref_text" | "reference_list") => reference(),
        "list" | "index" => {
            let mut list = body("body", "list", &["list"]);
            list.roles.layout = "list_item";
            list
        }
        "ref_text" => reference(),
        "caption" | "image_caption" | "table_caption" | "chart_caption" | "code_caption" | "algorithm_caption" => {
            let structure = match label.as_str() {
                "image_caption" | "chart_caption" => "figure_caption",
                "table_caption" => "table_caption",
                "code_caption" | "algorithm_caption" => "code_caption",
                _ => "caption",
            };
            let reason = format!("provider_caption_whitelist:{label}");
            projection("text", label, ["caption", "unknown", structure], true, reason, &["caption", label])
        }
        "image_footnote" | "table_footnote" | "chart_footnote" | "code_footnote" => {
            let reason = format!("provider_footnote_whitelist:{label}");
            projection("text", label, ["footnote", "metadata", "footnote"], true, reason, &["footnote", label])
        }
        "footnote" | "page_footnote" => {
            let tags = ["footnote", label, "skip_translation"];
            let reason = format!("provider_non_body:{label}");
            projection("text", label, ["footnote", "metadata", "footnote"], false, reason, &tags)
        }
        "header" => metadata(label, "header"),
        "footer" => metadata(label, "footer"),
        "page_number" => metadata(label, "page_number"),
        "aside_text" | "phonetic" | "formula_number" | "discarded" => metadata(label, "unknown"),
        "interline_equation" | "equation" | "equation_interline" => {
            plain("formula", "display_formula", "provider_non_text:formula", &["formula"])
        }
        "image" | "image_body" | "chart" | "chart_body" | "header_image" | "footer_image" => {
            plain("image", "figure", "provider_non_text:image", &["image", "skip_translation"])
        }
        "table" | "table_body" => {
            plain("table", "table_body", "provider_non_text:table", &["table", "skip_translation"])
        }
        _ if matches!(label.as_str(), "code" | "code_body" | "algorithm") || sub_type == "algorithm" => {
            plain("code", "code_block", "provider_non_text:code", &["code", "skip_translation"])
        }
        _ if has_text => metadata(if label.is_empty() { "unknown" } else { label }, "unknown"),
        _ => {
            let label = if label.is_empty() { "missing" } else { label };
            plain("unknown", "", &format!("provider_unknown:{label}"), &["unknown"])
        }
    }
}
