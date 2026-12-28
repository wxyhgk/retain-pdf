//! 页面策略：哪些块不翻，标题、技术条目该注意什么。只看规则，不问模型。
mod command_listing;
mod config;
mod keep_origin;

pub use config::{build_book_policy, ocr_preview_text, PolicyConfig};
pub use keep_origin::keep_origin_reason;

use retainpdf_blocks::Block;
use retainpdf_json::Value;
use retainpdf_py::{dict, lines, or_empty, squeeze, str_or_empty, strip, Py, Result};
use retainpdf_regex::{regex, Flags};
use retainpdf_translation_core::payload::{
    mark_policy_skip, mark_translation_required, preserve_source_as_translation, ENGINE_KEEP_ORIGIN_LABELS, KEEP_ORIGIN_LABEL,
    RESETTABLE_LABEL_PREFIXES,
};
use retainpdf_translation_core::status::KEPT_ORIGIN;
use retainpdf_translation_core::text_rules::TITLE_STYLE_HINT;
use retainpdf_translation_core::value::text;
use std::collections::{HashMap, HashSet};

/// 给一页定策略。续跑时重复定，结果一样。
pub fn apply_translation_policies(payload: &mut [Value], config: &PolicyConfig) -> Result<()> {
    reset_policy_state(payload)?;
    for item in payload.iter_mut() {
        if Block::of(item)?.is_title_like() {
            let hint = with_style_hint(item, TITLE_STYLE_HINT)?;
            item.set("translation_style_hint", hint.as_str())?;
            if item.get("metadata").is_none() {
                item.set("metadata", Value::Object(Default::default()))?;
            }
            if let Some(metadata) = item.get_mut("metadata").and_then(Value::as_object_mut) {
                metadata.insert("translation_style_hint", hint);
            }
        }
    }
    apply_technical_hints(payload)?;
    if config.skips_titles {
        for item in payload {
            if Block::of(item)?.is_title_like() {
                let label = text(item.field("classification_label")?, "strip")?;
                let label = if label.is_empty() { "skip_title".to_owned() } else { label.into() };
                mark_policy_skip(item, &label, "skip_title")?;
                preserve_source_as_translation(item)?;
            }
        }
    }
    Ok(())
}

/// 清掉上一次定的标签，生来就不翻的块（图、表、代码、公式……）标上。
fn reset_policy_state(payload: &mut [Value]) -> Result<()> {
    for item in payload {
        let original = item.text("mixed_original_protected_source_text")?.into_owned();
        if !original.is_empty() {
            item.set("protected_source_text", original.as_str())?;
            if item.field("translation_unit_kind")?.as_str() == Some("single") {
                item.set("translation_unit_protected_source_text", original)?;
            }
        }
        item.set("mixed_literal_action", "")?;
        item.set("mixed_literal_prefix", "")?;
        if let Some(label) = born_untranslatable(item)? {
            mark_policy_skip(item, &label, &label)?;
            continue;
        }
        let label = item.text("classification_label")?;
        // 引擎已经决定保留原文的是翻译结果，不是上一次的策略，打回「要翻」续跑会报 regressed。
        // 只认这几个标签：策略自己标的（标题、参考文献区……）照旧重判。
        let is_decided = (label == KEEP_ORIGIN_LABEL || ENGINE_KEEP_ORIGIN_LABELS.contains(&&*label))
            && item.field("final_status")?.as_str() == Some(KEPT_ORIGIN)
            && item.field("should_translate")?.as_bool() == Some(false);
        if !is_decided && RESETTABLE_LABEL_PREFIXES.iter().any(|prefix| label.starts_with(prefix)) {
            mark_translation_required(item, "")?;
        }
    }
    Ok(())
}

/// 不是正文的块标什么标签；要翻的是 `None`。标签里带着 OCR 给的种类名，旧任务、统计都认它。
fn born_untranslatable(item: &Value) -> Result<Option<String>> {
    let block = Block::of(item)?;
    if block.is_algorithm_like()? {
        return Ok(Some("skip_algorithm".into()));
    }
    let raw_type = block.own_raw_type();
    if block.is_reference_entry_or_legacy()? {
        return Ok(None);
    }
    let is_text = || {
        let role = block.own_structure_role();
        let roles = ["", "body", "abstract", "heading", "title", "footnote", "image_footnote", "table_footnote"];
        block.is_textual() && (block.is_plain_bodylike() || roles.contains(&&*role))
    };
    if block.policy_translate().unwrap_or_else(is_text) {
        return Ok(None);
    }
    let by_class = match block.class() {
        "image" => "skip_image_body",
        "table" => "skip_table_body",
        "code" => "code",
        "formula" => "skip_formula",
        _ => "",
    };
    let label = match raw_type.as_str() {
        "image_body" => "skip_image_body",
        "table_body" => "skip_table_body",
        "code_body" => "code",
        raw if !by_class.is_empty() && (matches!(raw, "" | "text") || raw == block.class()) => by_class,
        "" => "skip_non_body_text",
        raw => return Ok(Some(format!("skip_{raw}"))),
    };
    Ok(Some(label.into()))
}

/// 块上已有的写法提示接上 `hint`，一样的行只留一份：续跑读回来的块已经带着上一次加的，再加一遍提示词就变了，缓存全对不上。
fn with_style_hint(item: &Value, hint: &str) -> Result<String> {
    let text = format!("{}\n{hint}", str_or_empty(item.field("translation_style_hint")?));
    let mut seen = HashSet::new();
    let unique: Vec<_> = lines(strip(&text)).filter(|line| seen.insert(*line)).collect();
    Ok(unique.join("\n"))
}

/// 技术文档里「字段: 值」的条目，提醒模型别动字段名。
fn apply_technical_hints(payload: &mut [Value]) -> Result<()> {
    const KIND: &str = "structured_technical_block";
    // 先全部看完再写：编号重复的块，都用最后一块的提示。
    let mut hints = Vec::new();
    for item in payload.iter() {
        if let Some(hint) = technical_hint(&squeeze(&item.text("source_text")?))? {
            hints.push((item.text("item_id")?.into_owned(), hint));
        }
    }
    let hints: HashMap<_, _> = hints.into_iter().filter(|(id, _)| !id.is_empty()).collect();
    if hints.is_empty() {
        return Ok(());
    }
    for item in payload {
        let Some(hint) = hints.get(&*item.text("item_id")?) else { continue };
        let hint = with_style_hint(item, hint)?;
        item.set("translation_style_hint", hint.as_str())?;
        item.set("translation_structure_kind", KIND)?;
        let mut metadata = dict(or_empty(item.field("metadata")?))?;
        metadata.insert("translation_structure_kind", KIND);
        metadata.insert("translation_style_hint", hint);
        item.set("metadata", metadata)?;
    }
    Ok(())
}

fn technical_hint(text: &str) -> Result<Option<String>> {
    if text.is_empty() || text.chars().count() > 1200 {
        return Ok(None);
    }
    let mut labels = Vec::new();
    for found in regex!(r"(?:^|\s*[•\-]\s+)([A-Za-z][A-Za-z0-9 _./-]{1,40})\s*:").finditer(text) {
        labels.extend(found?.group(1).map(squeeze).filter(|label| !label.is_empty()));
    }
    // 只有一个字段时，值得明显是个字面量才算；「Note: This option controls…」是普通的话。
    let literal = regex!(
        r#"^(?:-?\d+(?:\.\d+)?(?:[Ee][+-]?\d+)?|true|false|null|none|yes|no|<[^<>\n]{1,80}>|\"[^\"]{0,120}\"|'[^']{0,120}'|\[[^\]\n]{1,160}\])$"#,
        Flags::IGNORECASE
    );
    let value = text.split_once(':').map_or("", |(_, value)| strip(value));
    if labels.is_empty() || (labels.len() == 1 && literal.fullmatch(value)?.is_none()) {
        return Ok(None);
    }
    labels.truncate(6);
    Ok(Some(format!(
        "这是技术文档中的结构化条目（字段包括：{}）。请保持字段名、字段顺序、列表符号、分隔符和换行排版稳定；\
         字段值、类型标记、枚举、路径、命令、变量名、文件名、代码片段和尖括号内容应原样保留；\
         只翻译字段值中明显属于自然语言说明的部分。不要把结构化字段名随意改写成另一种语言。",
        labels.join("、")
    )))
}
