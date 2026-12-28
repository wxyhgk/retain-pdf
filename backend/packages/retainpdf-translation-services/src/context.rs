//! 每块的前后文，和提示词里的领域说明。
use crate::memory::TranslationMemory;
use retainpdf_blocks::Block;
use retainpdf_json::Value;
use retainpdf_py::{int, prefix, strip, Py, Result};
use retainpdf_regex::{regex, Flags};
use retainpdf_translation_core::context::sanitize_prompt_context_text;
use retainpdf_translation_core::value::{first_text, put};
use retainpdf_translation_core::Pages;

/// 前后各看几块、最多几个字。
const NEIGHBORS: usize = 2;
const TEXT_LIMIT: usize = 360;

/// 在每一块上写前后文，返回改了几处。
///
/// `mode`：`needed` 只写话没说完的、图注、接续的，完整的段落不写，免得模型把邻居也翻进来；`all` 全写；`off` 全清掉。
/// 只在连着的页里取：跟着 OCR 翻时后面的页可能先到，第 10 页的末尾不是第 21 页的上文。
pub fn annotate_context_windows(book: &mut Pages, mode: &str) -> Result<usize> {
    let mode = match strip(mode) {
        "" => "needed".to_owned(),
        mode => mode.to_lowercase(),
    };
    let mut neighbors: Vec<(i64, usize, String)> = Vec::new();
    let mut runs = Vec::new();
    let mut last_page = None;
    for (page, items) in book.iter() {
        if last_page != Some(page - 1) {
            runs.push(neighbors.len());
        }
        last_page = Some(*page);
        let mut order = Vec::new();
        for (at, item) in items.iter().enumerate() {
            let number = |value: &Value| int(value).ok().and_then(|number| number.as_i64()).unwrap_or(0);
            let block = item.find("block_idx")?.map_or_else(|| item.field("reading_order"), Ok)?;
            order.push((number(item.field("page_idx")?), number(block), at));
        }
        order.sort();
        for (_, _, at) in order {
            let source = source_of(&items[at])?;
            if !source.is_empty() && Block::of(&items[at])?.is_textual() {
                neighbors.push((*page, at, source));
            }
        }
    }
    runs.push(neighbors.len());

    let mut windows = std::collections::HashMap::new();
    for run in runs.windows(2) {
        let run = &neighbors[run[0]..run[1]];
        let text = |neighbors: &[(i64, usize, String)]| {
            shortened(&neighbors.iter().map(|(_, _, source)| source.as_str()).collect::<Vec<_>>().join(" / "))
        };
        for (index, (page, at, source)) in run.iter().enumerate() {
            if mode != "off" && (mode == "all" || needs_context(&book[page][*at], source)?) {
                let before = text(&run[index.saturating_sub(NEIGHBORS)..index]);
                let after = text(&run[index + 1..run.len().min(index + 1 + NEIGHBORS)]);
                windows.insert((*page, *at), (before, after));
            }
        }
    }
    let mut changed = 0;
    for (page, items) in book.iter_mut() {
        for (at, item) in items.iter_mut().enumerate() {
            item.set("translation_context_mode", mode.as_str())?;
            match windows.remove(&(*page, at)).filter(|_| !item.text("item_id").unwrap_or_default().is_empty()) {
                Some((before, after)) => {
                    changed += usize::from(put(item, "translation_context_before", before)?);
                    changed += usize::from(put(item, "translation_context_after", after)?);
                }
                None => {
                    item.set("translation_context_before", "")?;
                    item.set("translation_context_after", "")?;
                }
            }
        }
    }
    Ok(changed)
}

fn source_of(item: &Value) -> Result<String> {
    let keys = ["source_text", "protected_source_text", "translation_unit_protected_source_text"];
    sanitize_prompt_context_text(&first_text(item, &keys)?)
}

fn shortened(text: &str) -> String {
    if text.chars().count() <= TEXT_LIMIT {
        return text.into();
    }
    format!("{}...", prefix(text, TEXT_LIMIT - 1).trim_end_matches(retainpdf_py::is_space))
}

fn needs_context(item: &Value, source: &str) -> Result<bool> {
    for key in ["continuation_group", "continuation_candidate_prev_id", "continuation_candidate_next_id"] {
        if !item.trimmed(key)?.is_empty() {
            return Ok(true);
        }
    }
    let starts_midway = regex!(
        r"^(?:and|or|but|than|which|that|where|when|while|because|therefore|thus|hence|so|as|of|to|for|from|with|in|on|by)\b",
        Flags::IGNORECASE
    );
    if Block::of(item)?.is_caption_like() || starts_midway.match_(source)?.is_some() {
        return Ok(true);
    }
    let is_short = regex!(r"[A-Za-z]+(?:[-'][A-Za-z]+)?").findall(source)?.len() <= 8;
    Ok(is_short && regex!(r#"[.!?。！？；;:：)\]）】”’"']\s*$"#).search(source)?.is_none())
}

// ── 领域说明 ────────────────────────────────────────────────────────────────

/// 几段说明隔一空行接起来，空的不要。
pub fn merge_guidance(parts: &[&str]) -> String {
    parts.iter().map(|part| strip(part)).filter(|part| !part.is_empty()).collect::<Vec<_>>().join("\n\n")
}

/// 领域说明接上记下的术语。`memory_mode`：`matched` 只要和这一批有关的，`broad` 全要，`off` 不要。
pub fn guidance_with_memory(
    guidance: &str, memory: Option<&dyn TranslationMemory>, batch: &[Value], memory_mode: &str,
) -> Result<String> {
    let Some(memory) = memory else { return Ok(merge_guidance(&[guidance])) };
    let summary = match strip(memory_mode).to_lowercase().as_str() {
        "off" => String::new(),
        "broad" => memory.summary()?,
        _ => memory.summary_for(batch)?,
    };
    Ok(merge_guidance(&[guidance, &summary]))
}
