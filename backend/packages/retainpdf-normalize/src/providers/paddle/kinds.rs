//! 版面标签是什么：类别、角色、要不要翻译。图注、脚注要看文字和前一个块。
use super::entities::unescape;
use crate::providers::common::{derived, policy, Roles};
use crate::py::{squeeze, strip, Py, Result};
use crate::schema::defaults::default_block_derived;
use retainpdf_json::Value;
use retainpdf_regex::{regex, Flags};

pub(super) struct Kind {
    pub kind: &'static str,
    pub sub_type: &'static str,
    pub tags: &'static [&'static str],
    pub metadata: Option<(&'static str, Value)>,
}

fn kind(kind: &'static str, sub_type: &'static str, tags: &'static [&'static str]) -> Kind {
    Kind { kind, sub_type, tags, metadata: None }
}

impl Kind {
    fn with(mut self, key: &'static str, value: impl Into<Value>) -> Self {
        self.metadata = Some((key, value.into()));
        self
    }

    /// `label` 是小写的原始标签。
    pub fn roles(&self, label: &str) -> Roles {
        let (layout, semantic, structure) = match self.sub_type {
            _ if self.kind != "text" => ("unknown", "unknown", ""),
            "title" => ("title", "unknown", if label == "doc_title" { "document_title" } else { "title" }),
            "heading" => ("heading", "unknown", "heading"),
            "body" => ("paragraph", if label == "abstract" { "abstract" } else { "body" }, "body"),
            "table_of_contents" => ("toc", "table_of_contents", "table_of_contents"),
            "header" => ("header", "metadata", ""),
            "footer" => ("footer", "metadata", ""),
            "page_number" => ("page_number", "metadata", ""),
            "metadata" => ("unknown", "metadata", ""),
            "formula_number" => ("unknown", "metadata", "formula_number"),
            "reference_entry" => ("unknown", "reference", "reference_entry"),
            "figure_caption" => ("caption", "unknown", "figure_caption"),
            "table_caption" => ("caption", "unknown", "table_caption"),
            "footnote" | "image_footnote" | "table_footnote" => ("footnote", "unknown", "footnote"),
            _ => ("unknown", "unknown", ""),
        };
        Roles { layout, semantic, structure }
    }

    pub fn policy(&self, label: &str) -> Value {
        let sub_type = self.sub_type;
        match (sub_type, label) {
            _ if self.kind != "text" => policy(false, format!("provider_non_text:{}", self.kind)),
            ("footnote", "vision_footnote") => policy(true, "provider_footnote_whitelist:vision_footnote"),
            (_, "abstract") => policy(true, "provider_body_whitelist:abstract"),
            ("title" | "heading", _) => policy(true, format!("provider_{sub_type}_candidate")),
            ("body", _) => policy(true, "provider_body_whitelist:body"),
            ("table_of_contents", _) => policy(true, "provider_toc_whitelist:content"),
            ("figure_caption" | "table_caption", _) => policy(true, format!("provider_caption_whitelist:{sub_type}")),
            ("image_footnote" | "table_footnote", _) => {
                policy(true, format!("provider_footnote_whitelist:{sub_type}"))
            }
            _ => policy(false, format!("provider_non_body:{sub_type}")),
        }
    }

    pub fn derived(&self, label: &str) -> Value {
        match label {
            "doc_title" => derived("title", 0.98),
            "abstract" | "header" | "footer" | "formula_number" => derived(label, 0.98),
            "reference_content" => derived("reference_entry", 0.98),
            "figure_title" => derived(self.sub_type, 0.95),
            "number" => derived("page_number", 0.95),
            "aside_text" => derived("metadata", 0.95),
            "footnote" => derived(label, 0.9),
            "vision_footnote" => derived(self.sub_type, 0.9),
            _ => default_block_derived(),
        }
    }
}

/// 只看标签。
fn from_label(label: &str) -> Kind {
    match label {
        "doc_title" => kind("text", "title", &["title"]),
        "abstract" => kind("text", "body", &["abstract"]).with("source_text_role", "abstract"),
        "text" => kind("text", "body", &[]),
        "paragraph_title" => kind("text", "heading", &["heading"]),
        "content" => kind("text", "table_of_contents", &["table_of_contents", "toc"]),
        "reference_content" => {
            kind("text", "reference_entry", &["reference_entry", "reference_zone", "skip_translation"])
        }
        "formula_number" => kind("text", "formula_number", &["formula_number", "skip_translation"]),
        "header" => kind("text", "header", &["skip_translation"]),
        "footer" => kind("text", "footer", &["skip_translation"]),
        "footnote" => kind("text", "footnote", &["footnote", "skip_translation"]),
        "aside_text" => kind("text", "metadata", &["metadata", "skip_translation"]),
        "number" => kind("text", "page_number", &["skip_translation"]),
        "table" => kind("table", "table_html", &["table"]),
        "chart" | "header_image" | "footer_image" | "image" => {
            kind("image", "image_body", &["image", "skip_translation"])
        }
        "algorithm" => kind("code", "code_block", &["code"]),
        // `formula` 是老版本的写法。
        "display_formula" | "formula" => kind("formula", "display_formula", &["formula"]),
        _ => kind("unknown", "", &["unknown"]),
    }
}

/// 去掉标签、解开 `&…;` 的一行文字。
fn plain_text(text: &str) -> Result<String> {
    Ok(squeeze(&unescape(&regex!(r"<[^>]+>").sub(" ", text)?)?))
}

fn figure_title(text: &str) -> Result<Kind> {
    let plain = plain_text(text)?;
    let is_table = regex!(r"^(?:table\b|表(?:格)?\s*\d)", Flags::IGNORECASE).match_(&plain)?.is_some();
    Ok(if is_table {
        kind("text", "table_caption", &["caption", "table_caption"]).with("caption_target", "table")
    } else {
        kind("text", "figure_caption", &["caption", "figure_caption"]).with("caption_target", "figure")
    })
}

/// 先看开头的标记，再看前一个图、表，最后看文字里有没有整词 table、figure。
fn vision_footnote(text: &str, previous_anchor: Option<&str>) -> Result<Kind> {
    let plain = plain_text(text)?.to_lowercase();
    let table = || kind("text", "table_footnote", &["footnote", "table_footnote"]).with("footnote_target", "table");
    let image = || kind("text", "image_footnote", &["footnote", "image_footnote"]).with("footnote_target", "image");
    if plain.starts_with("表注") || regex!(r"^(?:table|tab\.)(?![a-z])").match_(&plain)?.is_some() {
        return Ok(table());
    }
    if plain.starts_with("图注") || regex!(r"^(?:figure|fig\.)(?![a-z])").match_(&plain)?.is_some() {
        return Ok(image());
    }
    match previous_anchor {
        Some("table_html") => return Ok(table()),
        Some("image_body") => return Ok(image()),
        _ => {}
    }
    if regex!(r"\btables?\b").search(&plain)?.is_some() {
        return Ok(table());
    }
    if regex!(r"\b(?:figures?|fig\.)(?![a-z])").search(&plain)?.is_some() {
        return Ok(image());
    }
    Ok(kind("text", "footnote", &["footnote"]).with("footnote_target", "unknown"))
}

/// 版权、资助、投稿日期这类。线索在开头时可以长一点，在中间时只有短句才算（正文也会顺带提到）。
fn looks_like_metadata(text: &str) -> Result<bool> {
    let compact = squeeze(text);
    let words = || -> Result<usize> {
        let mut count = 0;
        for word in regex!(r"[A-Za-z0-9]+(?:[-'][A-Za-z0-9]+)?").finditer(&compact) {
            word?;
            count += 1;
        }
        Ok(count)
    };
    let bullet = regex!(
        r"^[•▪◦]\s*(?:doi:|cite this article as:|submit your manuscript here|open access|copyright|authors declare|competing interests?|competing financial interest|funded by|received:|accepted:|published:|supporting information is available free of charge|e-mail:|orcid)",
        Flags::IGNORECASE
    );
    if bullet.search(&compact)?.is_some() && words()? <= 24 {
        return Ok(true);
    }
    let cue = regex!(
        r"(?:^doi:|^cite this article as:|submit your manuscript here|open access|copyright|authors declare|competing interests?|competing financial interest|funded by|received:|accepted:|published:|supporting information is available free of charge|e-mail:|orcid)",
        Flags::IGNORECASE
    );
    match cue.search(&compact)? {
        Some(found) => Ok(words()? <= if found.start() == 0 { 80 } else { 40 }),
        None => Ok(false),
    }
}

/// 参考文献区的标题跟条目一起留原文。
fn is_reference_heading(text: &str) -> bool {
    let headings =
        ["reference", "references", "references and notes", "bibliography", "works cited", "literature cited"];
    headings.contains(&squeeze(text).to_lowercase().as_str())
}

/// 标题、摘要后面正文从第几块开始；没有标题、摘要，或者后面没有正文，是 `None`。
///
/// `skips(是不是小标题, 文字)` 说这一块不算正文的开头。
pub(super) fn body_start(blocks: &[Value], skips: impl Fn(bool, &str) -> Result<bool>) -> Result<Option<usize>> {
    let read = |block: &Value| -> Result<(String, String)> {
        Ok((block.label("block_label")?, squeeze(&block.text("block_content")?).to_lowercase()))
    };
    let mut front_end = None;
    for (order, block) in blocks.iter().enumerate() {
        let (label, text) = read(block)?;
        if matches!(label.as_str(), "doc_title" | "abstract") || label == "paragraph_title" && text == "abstract" {
            front_end = Some(order);
        }
    }
    let Some(front_end) = front_end else { return Ok(None) };
    for (order, block) in blocks.iter().enumerate().skip(front_end + 1) {
        let (label, text) = read(block)?;
        let is_heading = label == "paragraph_title";
        if (is_heading || label == "text") && !text.is_empty() && !skips(is_heading, &text)? {
            return Ok(Some(order));
        }
    }
    Ok(None)
}

pub(super) fn classify(blocks: &[Value]) -> Result<Vec<Kind>> {
    let body_start = body_start(blocks, |is_heading, text| {
        if is_heading {
            Ok(is_reference_heading(text))
        } else {
            looks_like_metadata(text)
        }
    })?;
    let mut previous_anchor = None;
    let mut out = Vec::with_capacity(blocks.len());
    for (order, block) in blocks.iter().enumerate() {
        let label = block.label("block_label")?;
        let text = block.trimmed("block_content")?;
        // 第 0 块不算：Python 版里它的序号被 `or -1` 变成了 -1，照旧。
        let in_front = order > 0 && body_start.is_some_and(|start| order < start);
        let skipped = |cue| Ok(kind("text", "metadata", &["metadata", "skip_translation"]).with(cue, true));
        let kind = match label.as_str() {
            "text" if in_front => skipped("front_matter_text"),
            "text" if looks_like_metadata(&text)? => skipped("metadata_text_cue"),
            "paragraph_title" if is_reference_heading(&text) => skipped("reference_section_heading"),
            "figure_title" => figure_title(&text),
            "vision_footnote" => vision_footnote(&text, previous_anchor),
            label => Ok(from_label(label)),
        }?;
        if matches!(kind.kind, "image" | "table" | "code" | "formula") {
            previous_anchor = Some(kind.sub_type);
        }
        out.push(kind);
    }
    Ok(out)
}

/// `raw_label.strip().lower()`
pub(super) fn normalized(raw_label: &str) -> String {
    strip(raw_label).to_lowercase()
}
