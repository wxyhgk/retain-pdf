//! 按角色写进提示词的一句话。
use retainpdf_json::Value;
use retainpdf_py::{or_empty, Py, Result};

pub const TITLE_STYLE_HINT: &str = "Title rule: translate titles as concise formal headings. Preserve numbering, \
    formula placeholders, symbols, and proper nouns; apply the document domain \
    guidance and matched terminology when choosing technical wording; do not \
    expand into body prose.";

fn style_hint(structure_role: &str) -> &'static str {
    match structure_role {
        "abstract" => "This block is an abstract sentence or paragraph. Translate it as compact academic summary prose.",
        "heading" => "This block is a section heading. Translate it as a short academic heading, not as a full sentence.",
        "title" => TITLE_STYLE_HINT,
        "figure_caption" => "This block is a figure-style caption or note. Keep caption style concise; preserve numbering, labels, and visual references.",
        "image_caption" => "This block is a figure caption. Keep caption style concise; preserve figure numbering/letters and visual references.",
        "table_caption" => "This block is a table caption. Keep caption style concise; preserve table numbering and parameter symbols.",
        "code_caption" => "This block is a code/listing caption. Keep listing identifiers and code names unchanged where appropriate.",
        "caption" => "This block is a caption. Keep it concise and caption-like rather than paragraph-like.",
        "table_footnote" => "This block is a table footnote. Keep it brief and note-like; preserve symbols, superscripts, and markers.",
        "image_footnote" => "This block is an image footnote. Keep it brief and note-like; preserve symbols, superscripts, and markers.",
        "footnote" => "This block is a footnote. Keep it brief and note-like rather than expanding it into body prose.",
        _ => "",
    }
}

/// 这块该怎么译：角色对应的一句，加上块自己写的 `translation_style_hint`。
pub fn structure_style_hint(item: &Value) -> Result<String> {
    let item = or_empty(item);
    let own = item.trimmed("translation_style_hint")?;
    let by_role = style_hint(&item.label("structure_role")?);
    Ok(match (own.is_empty(), by_role.is_empty()) {
        (false, false) => format!("{by_role}\n{own}"),
        (true, _) => by_role.into(),
        _ => own,
    })
}
