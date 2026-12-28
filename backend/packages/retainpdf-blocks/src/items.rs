//! 从归一化文档的一页取出要翻的块：正文、标题、图注、脚注、目录，还有保留原样的行间公式。
use crate::{document, hints, Block};
use retainpdf_json::{object, Value};
use retainpdf_py::{dict, filled_lines, is_space, items, prefix, squeeze, strip, truthy, type_name, unhashable, Error, Py, Result};
use retainpdf_regex::{regex, Flags};

/// 一块要翻的内容。编号是 `p001-b002`，子块后面再接 `-i000`。
#[derive(Clone, Debug, Default, PartialEq)]
pub struct TextItem {
    pub item_id: String,
    pub page_idx: usize,
    pub block_idx: usize,
    /// `block_type` 和 `block_kind` 是同一个值。
    pub kind: String,
    /// 四个数，照文档里的写法。
    pub bbox: Vec<Value>,
    pub text: String,
    /// `{type, content}`
    pub segments: Vec<Value>,
    /// `{bbox, spans: [{type, content, bbox}]}`
    pub lines: Vec<Value>,
    pub line_texts: Vec<String>,
    pub text_flow: String,
    pub toc_entries: Vec<Value>,
    /// 对象。
    pub metadata: Value,
    pub block_class: String,
    pub layout_role: String,
    pub semantic_role: String,
    pub structure_role: String,
    pub policy_translate: Option<bool>,
    pub asset_id: String,
    pub reading_order: i64,
    pub raw_block_type: String,
    pub normalized_sub_type: String,
}

pub fn extract_text_items(data: &Value, page_idx: usize) -> Result<Vec<TextItem>> {
    let pages = document::pages(data)?;
    let page = pages.get(page_idx).ok_or_else(|| {
        Error::new("IndexError", format!("page_idx {page_idx} out of range; total pages={}", pages.len()))
    })?;
    let mut items = Vec::new();
    for (block_idx, block) in document::blocks(page)?.iter().enumerate() {
        visit(block, page_idx, block_idx, "", false, &mut items)?;
    }
    assign_structure(&mut items)?;
    items.retain(|item| {
        matches!(
            item.structure_role.as_str(),
            "body" | "abstract" | "document_title" | "title" | "heading" | "caption" | "figure_caption" | "image_caption"
                | "table_caption" | "code_caption" | "footnote" | "image_footnote" | "table_footnote" | "option_header"
                | "option_description" | "example_intro" | "example_line" | "table_of_contents"
                // 目录页、符号表按文字层拆出来的一条，和目录条目的页码小块。
                | "toc_entry" | "toc_page_label" | "symbol_entry"
        )
    });
    Ok(items)
}

fn visit(
    block: &Value, page_idx: usize, block_idx: usize, suffix: &str, inside_algorithm: bool, items: &mut Vec<TextItem>,
) -> Result<()> {
    let view = Block::of(block)?;
    let inside_algorithm = inside_algorithm || is_algorithm_container(&view)?;
    let item_id = format!("p{:03}-b{block_idx:03}{suffix}", page_idx + 1);
    if let Some(item) = extract(block, &view, item_id, inside_algorithm)? {
        items.push(TextItem { page_idx, block_idx, ..item });
    }
    for (index, child) in document::blocks(block)?.iter().enumerate() {
        visit(child, page_idx, block_idx, &format!("{suffix}-i{index:03}"), inside_algorithm, items)?;
    }
    Ok(())
}

fn extract(block: &Value, view: &Block, item_id: String, inside_algorithm: bool) -> Result<Option<TextItem>> {
    let lines = block_lines(block)?;
    let segments: Vec<Value> = lines
        .iter()
        .flat_map(|line| line["spans"].as_array().unwrap_or_default())
        .map(|span| object! { "type" => span["type"].clone(), "content" => span["content"].clone() })
        .collect();
    let text = source_text(block, &segments)?;
    if text.is_empty() {
        return Ok(None);
    }
    let policy_translate = document::policy_translate(block)?;
    // 写了明确的策略，旧标签就不算数。
    let is_skipped = policy_translate.is_none() && view.tags()?.contains("skip_translation");
    let is_wanted = !inside_algorithm
        && match policy_translate {
            Some(translate) => translate,
            None => !is_skipped && is_translatable_text(block, view)?,
        };
    // 行间公式不翻，但也收进来，译文里照原样放回去。
    if !is_wanted && !(view.class() == "formula" && !is_skipped) {
        return Ok(None);
    }
    let mut metadata = dict(block.field("metadata")?)?;
    metadata.retain(|key, _| is_passed_on(key));
    metadata.insert("continuation_hint", hints::continuation_hint(block.field("continuation_hint")?)?);
    let text_flow = document::text_flow(block)?;
    Ok(Some(TextItem {
        item_id,
        kind: document::kind(block)?,
        bbox: document::bbox(block)?,
        text,
        segments,
        lines,
        line_texts: document::line_texts(block)?,
        text_flow: if text_flow.is_empty() { "flow".into() } else { text_flow },
        toc_entries: document::toc_entries(block)?.to_vec(),
        metadata: metadata.into(),
        block_class: view.class().into(),
        layout_role: view.own_layout_role(),
        semantic_role: view.own_semantic_role(),
        structure_role: initial_structure_role(view),
        policy_translate,
        asset_id: document::asset_id(block)?,
        reading_order: document::reading_order(block)?,
        raw_block_type: document::raw_type(block)?,
        normalized_sub_type: block.text("sub_type")?.into_owned(),
        ..Default::default()
    }))
}

/// 块元数据里带进译文文件的键。
fn is_passed_on(key: &str) -> bool {
    matches!(
        key.strip_prefix("provider_").unwrap_or(key),
        "cross_column_merge_suspected" | "reading_order_unreliable" | "structure_unreliable" | "text_missing_but_bbox_present"
            | "peer_block_absorbed_text" | "body_repair_applied" | "body_repair_role" | "body_repair_strategy"
            | "continuation_suppressed" | "continuation_suppressed_reason" | "column_layout_mode" | "column_index_guess"
    ) || matches!(
        key,
        "continuation_hint" | "body_repair_peer_block_id" | "provider_suspected_peer_block_id"
            // 翻译开头定好的译文（目录 agent），见了就不再发请求。
            | "fixed_translation" | "fixed_translation_source"
    )
}

fn is_algorithm_container(block: &Block) -> Result<bool> {
    let (semantic, structure) = (block.own_semantic_role(), block.own_structure_role());
    if semantic == "algorithm" || matches!(structure.as_str(), "algorithm" | "code_block") {
        return Ok(true);
    }
    if block.has_own_class() {
        return Ok(block.own_class() == "code");
    }
    if [block.own_layout_role(), semantic, structure].iter().any(|role| !matches!(role.as_str(), "" | "unknown")) {
        return Ok(false);
    }
    Ok(block.class() == "code" || block.has_legacy_alias(&["algorithm"])?)
}

fn is_translatable_text(block: &Value, view: &Block) -> Result<bool> {
    if document::kind(block)? != "text" || !matches!(view.class(), "body" | "title" | "caption" | "footnote") {
        return Ok(false);
    }
    let (semantic, structure) = (view.own_semantic_role(), view.own_structure_role());
    Ok(matches!(semantic.as_str(), "abstract" | "table_of_contents")
        || structure == "table_of_contents"
        || (semantic == "body" && structure == "body" && matches!(view.own_layout_role().as_str(), "paragraph" | "unknown" | "")))
}

fn initial_structure_role(block: &Block) -> String {
    let own = block.own_structure_role();
    if !own.is_empty() {
        return own;
    }
    if block.own_semantic_role() == "abstract" {
        return "abstract".into();
    }
    match block.own_layout_role().as_str() {
        role @ ("title" | "heading" | "caption") => role.into(),
        "paragraph" | "list_item" => "body".into(),
        _ => String::new(),
    }
}

// ── 文字 ────────────────────────────────────────────────────────────────────

/// 有字的行，每行留有字的小段。
fn block_lines(block: &Value) -> Result<Vec<Value>> {
    let mut out = Vec::new();
    let empty = Value::Array(Vec::new());
    let list = |holder: &'_ Value, key: &str| holder.find(key).map(|value| value.unwrap_or(&empty).clone());
    for line in items(block.find("lines")?.unwrap_or(&empty))?.iter() {
        let own = line.field("spans")?;
        let spans = if truthy(own) { own } else { line.find("segments")?.unwrap_or(&empty) };
        let spans = items(spans)?;
        let mut kept = Vec::new();
        for (index, span) in spans.iter().enumerate() {
            let content = span_content(span)?;
            let Some(text) = content.as_str() else {
                if truthy(content) {
                    return Err(Error::attribute(format!("'{}' object has no attribute 'strip'", type_name(content))));
                }
                continue;
            };
            if strip(text).is_empty() {
                continue;
            }
            let next = spans.get(index + 1).map(span_content).transpose()?.and_then(Value::as_str).unwrap_or_default();
            let kind = match span.find("type")? {
                Some(kind) => Some(kind),
                None => span.find("raw_type")?,
            };
            let kind = match kind {
                Some(Value::String(kind)) if matches!(&**kind, "formula" | "inline_formula") => "inline_equation".into(),
                Some(kind @ (Value::Array(_) | Value::Object(_))) => return Err(unhashable(kind)),
                Some(kind) => kind.clone(),
                None => "text".into(),
            };
            kept.push(object! { "type" => kind, "content" => squeeze(&repair_theta(text, next)?), "bbox" => list(span, "bbox")? });
        }
        if !kept.is_empty() {
            out.push(object! { "bbox" => list(line, "bbox")?, "spans" => kept });
        }
    }
    Ok(out)
}

fn span_content(span: &Value) -> Result<&Value> {
    match span.find("content")? {
        Some(content) => Ok(content),
        None => span.field("text"),
    }
}

/// `\theta` 被写进 JSON 时丢了反斜杠，留下一个控制符：前后文像在说角度就补回来，不像就换成空格。
fn repair_theta(text: &str, next: &str) -> Result<String> {
    let is_control = |char| matches!(char, '\0'..='\x08' | '\x0b' | '\x0c' | '\x0e'..='\x1f');
    let mut out = String::with_capacity(text.len());
    for (at, char) in text.char_indices() {
        if !is_control(char) {
            out.push(char);
            continue;
        }
        let from = text[..at].char_indices().rev().nth(47).map_or(0, |(from, _)| from);
        let before = text[from..at].to_lowercase();
        let after = format!("{} {}", prefix(&text[at + 1..], 48), prefix(next, 48)).to_lowercase();
        let is_angle = regex!(r"(fixing|rotation angle|torsion angle|dihedral angle|angle|angles|function of)\s*$")
            .search(&before)?
            .is_some()
            || regex!(r"^\s*(as a dihedral angle|of the methyl group|varying|represents|=|and|or|\))").search(&after)?.is_some();
        out.push_str(if is_angle { r"\theta" } else { " " });
    }
    Ok(out)
}

/// 两行以上的保留分行，每行里的空白并成一个。
fn source_text(block: &Value, segments: &[Value]) -> Result<String> {
    let own = block.child("content")?.field("text")?;
    let own = if truthy(own) { own } else { block.field("text")? };
    let own = retainpdf_py::str_or_empty(own);
    if strip(&own).is_empty() {
        let parts: Vec<&str> = segments.iter().filter_map(|segment| segment["content"].as_str()).collect();
        return Ok(squeeze(&parts.join(" ")));
    }
    let text = repair_theta(&own, "")?;
    let lines: Vec<String> = filled_lines(&text).map(squeeze).collect();
    Ok(if lines.len() >= 2 { lines.join("\n") } else { squeeze(&text) })
}

// ── 一页里互相有关系的块 ────────────────────────────────────────────────────

/// 认出索引条目、「选项 + 说明」、「示例引子 + 示例行」，标上角色和组号。
fn assign_structure(items: &mut [TextItem]) -> Result<()> {
    for item in items.iter_mut() {
        if item.structure_role.is_empty() {
            item.structure_role = "body".into();
        }
        // 下面改了角色，这里留的仍是原来的。
        item.metadata.set("structure_role", item.structure_role.as_str())?;
        item.metadata.set("structure_group", "")?;
        item.metadata.set("pair_with", "")?;
    }
    let mut groups = 0;
    let mut new_group = |prefix: &str| {
        groups += 1;
        format!("{prefix}-{groups:03}")
    };
    let mark = |item: &mut TextItem, role: &str, group: &str| {
        item.structure_role = role.into();
        item.metadata.set("structure_group", group)
    };

    let mut start = 0;
    while start < items.len() {
        let mut end = start + 1;
        if let Some(symbol) = index_symbol(&items[start]) {
            while end < items.len()
                && index_symbol(&items[end]) == Some(symbol)
                && left_gap(&items[end], &items[start])? <= 20.0
                && gap_below(&items[end - 1], &items[end])? <= 18.0
            {
                end += 1;
            }
        }
        if end - start < 6 {
            start += 1;
            continue;
        }
        let group = new_group("index");
        items[start..end].iter_mut().try_for_each(|item| mark(item, "index_entry", &group))?;
        start = end;
    }

    for at in 1..items.len() {
        let (item, next) = (&items[at - 1], &items[at]);
        if item.structure_role == "body"
            && next.structure_role == "body"
            && is_option_header(item)?
            && regex!(r"[A-Za-z]{3,}").findall(&next.text)?.len() >= 8
            && !next.lines.is_empty()
            && left_gap(item, next)? <= 30.0
            && gap_below(item, next)? <= 24.0
        {
            let group = new_group("option");
            let ids = [next.item_id.clone(), item.item_id.clone()];
            for ((index, role), pair) in [(at - 1, "option_header"), (at, "option_description")].into_iter().zip(ids) {
                mark(&mut items[index], role, &group)?;
                items[index].metadata.set("pair_with", pair)?;
            }
        }
    }

    for at in 0..items.len() {
        if items[at].structure_role != "body" || !is_example_intro(&items[at])? {
            continue;
        }
        let mut end = at + 1;
        while end < items.len() && items[end].structure_role == "body" {
            let item = &items[end];
            let is_short = is_single_line(item) && item.text.chars().filter(|char| !is_space(*char)).count() <= 36;
            if !(is_example_line(item)? || is_short && gap_below(&items[end - 1], item)? <= 20.0) {
                break;
            }
            end += 1;
        }
        if end - at > 2 {
            let group = new_group("example");
            mark(&mut items[at], "example_intro", &group)?;
            items[at + 1..end].iter_mut().try_for_each(|item| mark(item, "example_line", &group))?;
        }
    }
    Ok(())
}

fn number(value: &Value) -> Result<f64> {
    value.as_f64().or_else(|| value.as_bool().map(|value| f64::from(u8::from(value)))).ok_or_else(|| {
        Error::type_error(format!("unsupported operand type(s) for -: '{0}' and '{0}'", type_name(value)))
    })
}

fn left_gap(a: &TextItem, b: &TextItem) -> Result<f64> {
    Ok((number(&a.bbox[0])? - number(&b.bbox[0])?).abs())
}

fn gap_below(above: &TextItem, below: &TextItem) -> Result<f64> {
    Ok(number(&below.bbox[1])? - number(&above.bbox[3])?)
}

fn is_single_line(item: &TextItem) -> bool {
    item.lines.len() <= 1
}

/// 索引条目开头的符号。
fn index_symbol(item: &TextItem) -> Option<char> {
    let symbol = item.text.chars().next().filter(|char| matches!(char, '♢' | '•' | '▪' | '◦'))?;
    (is_single_line(item) && item.text.chars().count() <= 48).then_some(symbol)
}

fn is_option_header(item: &TextItem) -> Result<bool> {
    let text = item.text.as_str();
    if text.is_empty() || !is_single_line(item) || text.chars().count() > 80 {
        return Ok(false);
    }
    Ok(text.starts_with(['%', '#', '\\'])
        || regex!(r"[A-Za-z][\w.-]*\s*=\s*[\w<>{},.-]+").fullmatch(text)?.is_some())
}

fn is_example_intro(item: &TextItem) -> Result<bool> {
    let intro = regex!(r"(input|example|following|via|look like this|as follows|by)\s*:\s*$", Flags::IGNORECASE);
    let text = item.text.as_str();
    Ok(text.ends_with(':') && text.chars().count() <= 260 && intro.search(text)?.is_some())
}

/// 坐标、参数、命令行、`名字 = 值`。
fn is_example_line(item: &TextItem) -> Result<bool> {
    let text = item.text.as_str();
    if text.is_empty() || text.chars().count() > 96 {
        return Ok(false);
    }
    for pattern in [
        regex!(r"[A-Z][a-z]?\s+-?\d+\.\d+\s+-?\d+\.\d+\s+-?\d+\.\d+"),
        regex!(r"\d+\s+\d+\s+[A-Za-z]+"),
        regex!(r"[A-Za-z][\w.-]*\s+<[^<>\n]+>"),
        regex!(r"[A-Za-z][\w.-]*(?:\s+-[\w-]+(?:\s+\S+)*)+"),
        regex!(r"[A-Z][A-Z_ ]+\s*=\s*[\w.+-]+"),
    ] {
        if pattern.fullmatch(text)?.is_some() {
            return Ok(true);
        }
    }
    Ok(false)
}
