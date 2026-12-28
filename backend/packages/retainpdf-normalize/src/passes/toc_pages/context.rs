//! 认上下文：给目录 agent 出规则草稿（每段字的位置、角色、归哪一条），再把它改过的草稿写回文档。
use super::super::pdf::Pdf;
use super::super::support::{self, item, middle, rounded, union, width, Bbox};
use super::super::toc_scan_lines::ScanLine;
use super::blocks::{drop_crowded_page_labels, entry_block, page_blocks, page_label_block, renumber_page_blocks};
use super::entries::{assign_levels, column_cut, parse_block, rounded_box, Role, TocEntry};
use super::lines::TitleLine;
use super::spans::{boxes, clean, contains, merge_words, LazyText, Line, PageText, Span};
use super::{is_toc_block, ENTRY_STRUCTURE_ROLE, PAGE_LABEL_STRUCTURE_ROLE, TITLE_RIGHT_GAP};
use crate::py::{self, Py, Result};
use retainpdf_json::{array, object, Object, Value};
use std::collections::BTreeMap;

/// 目录区域里这么多的字看不见，就算没有能用的文字层。
const TEXT_LAYER_INVISIBLE_SHARE: f64 = 0.5;
/// 不翻的条目，`policy.translate_reason` 写这个。
const CONTEXT_KEEP_TRANSLATE_REASON: &str = "toc_context_keep";

/// 在图上找目录行：第几页、哪一块，给出行和没有时的原因（见 `toc_scan_lines::detect_scan_lines`）。
pub type ScanLines<'a> = dyn Fn(usize, &Bbox) -> Result<(Vec<ScanLine>, String)> + 'a;

// ── 出草稿 ──────────────────────────────────────────────────────────────────

/// 草稿里的一段字。
struct Piece {
    span: Span,
    role: &'static str,
    line: usize,
    entry: Option<usize>,
}

fn to_fragment(piece: &Piece, id: &str) -> Value {
    let span = &piece.span;
    let font = span.font.to_lowercase();
    let baseline = if span.baseline == 0.0 { span.y1 } else { span.baseline };
    let text = clean(&span.text).unwrap_or_default();
    object! {
        "line" => piece.line + 1,
        "text" => text,
        "bbox" => support::value(&rounded_box(span)),
        "size" => py::round(span.size, 2),
        "baseline" => py::round(baseline, 2),
        "font" => span.font.as_str(),
        "bold" => span.flags & 16 != 0 || font.contains("bold"),
        "italic" => span.flags & 2 != 0 || font.contains("italic") || font.contains("oblique"),
        "role" => piece.role,
        "id" => id,
    }
}

/// 点线，中间夹着空格、零星短横也算；一个「…」也算。
fn is_leader_text(text: &str) -> bool {
    let compact: String = text.chars().filter(|char| !py::is_space(*char)).collect();
    !compact.is_empty()
        && compact.chars().all(|char| ".·•…‥⋯∙_・･-–—".contains(char))
        && (width(&compact) >= 2 || "…‥⋯".contains(&compact))
}

/// 一行里没归到哪一段的字（点线、落单的字），连着的拼成一段。
fn leftovers(line: &Line, taken: &[&Span]) -> Vec<Span> {
    let is_covered = |x0: f64, x1: f64| {
        let center = (x0 + x1) / 2.0;
        taken.iter().any(|span| span.x0 - 0.5 <= center && center <= span.x1 + 0.5)
    };
    let mut found = Vec::new();
    for word in merge_words(&line.spans) {
        if word.chars.is_empty() {
            let touches = |span: &&Span| support::min(word.x1, span.x1) - support::max(word.x0, span.x0) > 0.0;
            if !taken.iter().any(touches) {
                found.push(word);
            }
            continue;
        }
        let mut start = None;
        let mut at = 0;
        for (char, x0, x1) in &word.chars {
            let blank = py::is_space(*char);
            let free = blank || !is_covered(*x0, *x1);
            match start {
                None if free && !blank => start = Some(at),
                Some(from) if !free => {
                    found.extend(word.slice(from..at));
                    start = None;
                }
                _ => {}
            }
            at += char.len_utf8();
        }
        found.extend(start.and_then(|from| word.slice(from..at)));
    }
    found
}

/// 这一块目录的规则草稿：每个视觉行的片段（字、位置、字号、粗斜体、规则给的角色）、归哪一条、规则认不认。
/// `scan` 给了就按图上检测出来的行读，不读文字层。没有字是 `None`。
pub fn page_draft(text: &PageText, region: &Bbox, scan: Option<&[ScanLine]>) -> Result<Option<Value>> {
    let spans: Vec<Span> = match scan {
        None => text.within(region),
        Some(lines) => lines.iter().filter_map(scan_span).collect(),
    };
    let cut = column_cut(&spans, region)?;
    let Some(block) = parse_block(spans, region, text.size[1])? else { return Ok(None) };
    let mut entries = block.result.entries;
    let reason = super::TocPageSplit { entries: std::mem::take(&mut entries), ..Default::default() };
    let (reason, mut entries) = (reason.reject_reason()?, reason.entries);
    assign_levels(&mut entries);

    let mut pieces = Vec::new();
    for (index, (line, parsed)) in block.lines.iter().zip(&block.parsed).enumerate() {
        let mut own: Vec<Piece> = Vec::new();
        if parsed.header.is_some() {
            let header = |span| Piece { span, role: "header", line: index, entry: None };
            own.extend(merge_words(&line.spans).into_iter().map(header));
        } else {
            for (entry_index, entry) in entries.iter().enumerate() {
                for (_, role, span) in entry.fragments.iter().filter(|(line, ..)| *line == index) {
                    let role = match role {
                        Role::Number => "number",
                        Role::Label => "label",
                        Role::Title => "title",
                        Role::Page => "page",
                    };
                    own.push(Piece { span: span.clone(), role, line: index, entry: Some(entry_index) });
                }
            }
            let taken: Vec<&Span> = own.iter().map(|piece| &piece.span).collect();
            let loose = leftovers(line, &taken);
            own.extend(loose.into_iter().map(|span| {
                let role = if is_leader_text(&span.text) { "leader" } else { "other" };
                Piece { span, role, line: index, entry: None }
            }));
        }
        let mut own = support::sort_by_floats(own, |piece| [piece.span.x0]);
        // 点线归同一行里有字的、最靠前的那一条。
        let first = own.iter().filter_map(|piece| piece.entry).min();
        for piece in own.iter_mut().filter(|piece| piece.role == "leader") {
            piece.entry = first;
        }
        pieces.extend(own);
    }
    let mut members = vec![Vec::new(); entries.len()];
    let mut fragments = Vec::with_capacity(pieces.len());
    for (index, piece) in pieces.iter().enumerate() {
        let id = format!("f{}", index + 1);
        fragments.push(to_fragment(piece, &id));
        if let Some(entry) = piece.entry {
            members[entry].push(Value::from(id));
        }
    }
    let entries: Value = members
        .into_iter()
        .zip(&entries)
        .map(|(members, entry)| object! { "fragments" => members, "level" => entry.level })
        .collect();
    Ok(Some(object! {
        "region" => support::value(&rounded(region, 2)),
        "page_size" => text.size.iter().map(|side| py::round(*side, 2)).collect::<Value>(),
        "accepted" => reason.is_empty(),
        "reason" => reason,
        "fragments" => fragments,
        "entries" => entries,
        "column_cut" => cut,
        "box_source" => if scan.is_some() { "ocr_lines" } else { "text_layer" },
    }))
}

fn scan_span(line: &ScanLine) -> Option<Span> {
    let [x0, y0, x1, y1] = line.bbox;
    if py::strip(&line.text).is_empty() || !(x1 > x0 && y1 > y0) {
        return None;
    }
    let or = |value: f64, fallback: f64| if value == 0.0 { fallback } else { value };
    Some(Span {
        text: line.text.clone(),
        x0,
        y0,
        x1,
        y1,
        size: py::round(or(line.size, (y1 - y0) * 1.1), 2),
        chars: Vec::new(),
        baseline: py::round(or(line.baseline, y1 - (y1 - y0) * 0.1), 2),
        font: String::new(),
        flags: 0,
    })
}

/// `visible`；一半以上的字看不见（扫描件上的 OCR 层）是 `invisible`；一个字都没有是 `none`。
pub fn text_layer_kind(pdf: &dyn Pdf, page: usize, region: &Bbox) -> Result<&'static str> {
    let (mut visible, mut invisible) = (0, 0);
    for span in pdf.trace(page)? {
        let [x0, y0, x1, y1] = span.bbox;
        if !contains(region, [(x0 + x1) / 2.0, (y0 + y1) / 2.0], 2.0) {
            continue;
        }
        let count = span.chars.iter().filter(|char| !py::is_space(**char)).count();
        if span.kind == 3 || span.opacity == 0.0 {
            invisible += count;
        } else {
            visible += count;
        }
    }
    Ok(match visible + invisible {
        0 => "none",
        total if invisible as f64 >= total as f64 * TEXT_LAYER_INVISIBLE_SHARE => "invisible",
        _ => "visible",
    })
}

/// 已经拆开的一组条目的原目录块框；以前拆的没记，用条目和页码的框合起来。
pub fn group_region<'a>(blocks: impl Iterator<Item = &'a Value> + Clone) -> Result<Option<Bbox>> {
    for block in blocks.clone() {
        if let Some([a, b, c, d]) = block.child("metadata")?.field("toc_split_parent_bbox")?.as_array() {
            return Ok(Some([py::float(a)?, py::float(b)?, py::float(c)?, py::float(d)?]));
        }
    }
    let mut found = Vec::new();
    for block in blocks {
        found.extend(<Bbox>::try_from(support::floats(block.child("bbox")?)?).ok());
    }
    Ok(union(found).map(|[x0, y0, x1, y1]| [x0 - 2.0, y0 - 2.0, x1 + 2.0, y1 + 2.0]))
}

fn split_parent_id(block: &Value) -> Result<String> {
    Ok(block.child("metadata")?.text("toc_split_parent_block_id")?.into_owned())
}

/// 每一块目录的草稿，和跳过的块、原因。拆成条目的按原目录块重读；规则不认、还是一整块的也给出候选。
/// 扫描件用 `scan` 在图上找行，没给就跳过。
pub fn context_drafts(document: &Value, pdf: &dyn Pdf, scan: Option<&ScanLines<'_>>) -> Result<(Vec<Value>, Vec<Value>)> {
    let (mut drafts, mut skipped) = (Vec::new(), Vec::new());
    for (page_index, page) in document.children("pages")?.iter().enumerate().take(pdf.page_count()) {
        let mut groups: Vec<(String, Vec<&Value>)> = Vec::new();
        let mut targets = Vec::new();
        let blocks = page.children("blocks")?;
        for block in blocks.iter() {
            if super::SPLIT_STRUCTURE_ROLES.contains(&block.text("structure_role")?.as_ref()) {
                let parent = split_parent_id(block)?;
                match groups.iter_mut().find(|(id, _)| *id == parent) {
                    Some((_, members)) => members.push(block),
                    None => groups.push((parent, vec![block])),
                }
            } else if is_toc_block(block)? {
                let bbox = block.field("bbox")?;
                let bbox = if py::truthy(bbox) { support::floats(bbox)? } else { vec![0.0; 4] };
                targets.push((block.text("block_id")?.into_owned(), bbox, false));
            }
        }
        let mut split_targets = Vec::new();
        for (parent, members) in groups {
            split_targets.extend(group_region(members.into_iter())?.map(|region| (parent, region.to_vec(), true)));
        }
        split_targets.extend(targets);
        let text = LazyText::new(pdf, page_index);
        for (parent, region, split) in split_targets {
            let region = four_numbers(region)?;
            let kind = text_layer_kind(pdf, page_index, &region)?;
            let (draft, reason) = match (kind, scan) {
                ("visible", _) => (page_draft(text.get()?, &region, None)?, "no_text".to_owned()),
                (_, None) => (None, "scan_lines_off".to_owned()),
                (_, Some(scan)) => {
                    let (lines, reason) = scan(page_index, &region)?;
                    let draft = if lines.is_empty() { None } else { page_draft(text.get()?, &region, Some(&lines))? };
                    (draft, if reason.is_empty() { "no_lines".to_owned() } else { reason })
                }
            };
            let draft = match draft {
                // 重读的和拆的时候对不上（以前拆的、框是估的）：不动它。
                Some(draft) if split && kind == "visible" && !py::truthy(&draft["accepted"]) => Err("reread_mismatch".to_owned()),
                Some(draft) => Ok(draft),
                None => Err(reason),
            };
            match draft {
                Ok(mut draft) => {
                    let fields = draft.object_mut()?;
                    fields.insert("page_index", page_index);
                    fields.insert("parent_block_id", parent);
                    fields.insert("text_layer", kind);
                    drafts.push(draft);
                }
                Err(reason) => skipped.push(object! {
                    "page_index" => page_index,
                    "parent_block_id" => parent,
                    "text_layer" => kind,
                    "reason" => reason,
                }),
            }
        }
    }
    Ok((drafts, skipped))
}

// ── 写回 ────────────────────────────────────────────────────────────────────

fn fragment_span(fragment: &Value) -> Result<Span> {
    let [x0, y0, x1, y1] = item(fragment, "bbox").and_then(corners)?;
    let baseline = fragment.field("baseline")?;
    Ok(Span {
        text: fragment.text("text")?.into_owned(),
        x0,
        y0,
        x1,
        y1,
        size: py::float_or_zero(fragment.field("size")?)?,
        chars: Vec::new(),
        baseline: if py::truthy(baseline) { py::float(baseline)? } else { y1 },
        font: fragment.text("font")?.into_owned(),
        flags: 0,
    })
}

/// `x0, y0, x1, y1 = (float(v) for v in value)`
fn corners(value: &Value) -> Result<Bbox> {
    four_numbers(support::floats(value)?)
}

fn four_numbers(values: Vec<f64>) -> Result<Bbox> {
    let count = values.len();
    <Bbox>::try_from(values).map_err(|_| {
        py::Error::value(if count < 4 {
            format!("not enough values to unpack (expected 4, got {count})")
        } else {
            "too many values to unpack (expected 4)".into()
        })
    })
}

/// `float(value["bbox"][at])`
fn edge(value: &Value, at: usize) -> Result<f64> {
    let bbox = item(value, "bbox")?;
    if bbox.as_object().is_some() {
        return Err(py::Error::key(at.to_string()));
    }
    let bbox = py::items(bbox)?;
    let out_of_range = || py::Error { kind: "IndexError", message: "list index out of range".into() };
    py::float(bbox.get(at).ok_or_else(out_of_range)?)
}

/// `int(value.get(key) or fallback)`；大得离谱的数停在 i64 的边上。
fn whole(value: &Value, key: &str, fallback: i64) -> Result<i64> {
    Ok(match py::int_or(value.field(key)?, fallback)? {
        Value::Int(number) => number,
        Value::BigInt(digits) if digits.starts_with('-') => i64::MIN,
        _ => i64::MAX,
    })
}

fn line_number(fragment: &Value) -> Result<i64> {
    whole(fragment, "line", 0)
}

/// 改过的一条变回条目：标题的字按行分，章号、标签、页码各取第一段。没有标题的不要。
fn entry_from_draft(entry: &Value, parts: &[&Value]) -> Result<Option<TocEntry>> {
    let with_role = |role: &str| parts.iter().filter(|part| part.get("role").and_then(Value::as_str) == Some(role)).copied().collect::<Vec<_>>();
    let titles = with_role("title");
    if titles.is_empty() {
        return Ok(None);
    }
    let first = |role: &str| with_role(role).first().copied();
    let (number, label, page) = (first("number"), first("label"), first("page"));
    let mut by_line: BTreeMap<i64, Vec<Span>> = BTreeMap::new();
    for part in &titles {
        by_line.entry(line_number(part)?).or_default().push(fragment_span(part)?);
    }
    let title_lines = by_line.values().map(|spans| TitleLine::new(spans)).collect::<Result<Vec<_>>>()?;
    let mut line_boxes: BTreeMap<i64, Bbox> = BTreeMap::new();
    let mut spans = Vec::new();
    for part in label.iter().chain(&titles) {
        let span = fragment_span(part)?;
        let slot = line_boxes.entry(line_number(part)?).or_insert(span.bbox());
        *slot = union([*slot, span.bbox()]).unwrap_or(*slot);
        spans.push(span);
    }
    let mut lines = Vec::new();
    for part in parts {
        if matches!(part.get("role").and_then(Value::as_str), Some("number" | "label" | "title")) {
            lines.push(line_number(part)?);
        }
    }
    lines.sort_unstable();
    lines.dedup();
    let text = |part: Option<&Value>| match part {
        Some(part) => clean(&part.text("text")?),
        None => Ok(String::new()),
    };
    let floats = |part: Option<&Value>| part.map(|part| support::floats(item(part, "bbox")?)).transpose();
    let title_only = clean(&title_lines.iter().map(|line| line.text.as_str()).collect::<Vec<_>>().join(" "))?;
    let label_text = text(label)?;
    let level = whole(entry, "level", 1)?;
    Ok(Some(TocEntry {
        title: clean(&format!("{label_text} {title_only}"))?,
        number: text(number)?,
        page_label: text(page)?,
        level,
        bbox: boxes(&spans).unwrap_or_default(),
        font_size: middle(spans.iter().map(|span| span.size)),
        line_count: lines.len(),
        number_x0: number.map(|part| edge(part, 0)).transpose()?,
        line_boxes: line_boxes.into_values().collect(),
        page_box: floats(page)?,
        page_font_size: page.map(|page| py::float_or_zero(page.field("size")?)).transpose()?,
        number_box: floats(number)?.map(|bbox| bbox.iter().map(|value| py::round(*value, 2)).collect()),
        label: label_text,
        label_box: label.map(|label| item(label, "bbox").and_then(corners)).transpose()?.map(|bbox| rounded(&bbox, 2)),
        title_only,
        title_lines,
        fragments: Vec::new(),
    }))
}

/// 不翻：翻译不发请求，排版不擦不画，原字留着。
fn keep_policy(block: &mut Value) -> Result<()> {
    let mut policy = py::dict(block.child("policy")?)?;
    policy.insert("translate", false);
    policy.insert("translate_reason", CONTEXT_KEEP_TRANSLATE_REASON);
    block.object_mut()?.insert("policy", policy);
    Ok(())
}

/// 写进条目 metadata 的认上下文结果。
struct Context<'a> {
    source: &'a str,
    /// 保留原文的原因，空的就是照常翻。
    keep: &'a str,
    continues: bool,
    text_layer: &'a str,
    authors: Vec<Value>,
}

impl Context<'_> {
    fn write(self, block: &mut Value) -> Result<()> {
        let metadata = support::child_dict(block, "metadata", "update")?.object_mut()?;
        metadata.insert("toc_entry_context_source", self.source);
        metadata.insert("toc_entry_keep_original", !self.keep.is_empty());
        metadata.insert("toc_entry_keep_reason", self.keep);
        metadata.insert("toc_entry_continues_prev_page", self.continues);
        metadata.insert("toc_entry_text_layer", self.text_layer);
        metadata.insert("toc_entry_author_lines", self.authors);
        if !self.keep.is_empty() {
            keep_policy(block)?;
        }
        Ok(())
    }
}

/// 把目录 agent 每页的结果写回文档，返回改了几块目录。`effect` 是：
///
/// - `rebuild`：按改过的草稿重建这一块的条目和页码小块，规则不认的整块也按它拆开；
/// - `keep_page`：这一块的条目整页保留原文；
/// - 别的不动。
pub fn apply_toc_context(document: &mut Value, records: &[Value]) -> Result<usize> {
    let mut changed = 0;
    let mut touched = std::collections::BTreeSet::new();
    for record in records {
        let effect = record.text("effect")?;
        let draft = record.child("draft")?;
        if !matches!(effect.as_ref(), "rebuild" | "keep_page") {
            continue;
        }
        let page_index = match py::int(draft.find("page_index")?.unwrap_or(&Value::Int(-1)))? {
            Value::Int(index) => usize::try_from(index).ok(),
            Value::BigInt(digits) if !digits.starts_with('-') => Some(usize::MAX),
            _ => None,
        };
        let Some(page_index) = page_index else { continue };
        if page_index >= support::children_mut(document, "pages")?.len() {
            continue;
        }
        if apply_record(document, page_index, record, draft, effect == "keep_page")? {
            changed += 1;
            if effect == "rebuild" {
                touched.insert(page_index);
            }
        }
    }
    for page_index in touched {
        let blocks = page_blocks(document, page_index)?.iter_mut().map(Value::take).collect();
        let blocks = drop_crowded_page_labels(blocks)?;
        support::children_mut(document, "pages")?[page_index].object_mut()?.insert("blocks", blocks);
        renumber_page_blocks(document, page_index)?;
    }
    Ok(changed)
}

fn apply_record(document: &mut Value, page_index: usize, record: &Value, draft: &Value, keep_page: bool) -> Result<bool> {
    let parent_id = draft.text("parent_block_id")?;
    let blocks = page_blocks(document, page_index)?;
    let is_split_text = |block: &Value| {
        Ok::<_, py::Error>(super::SPLIT_STRUCTURE_ROLES.contains(&block.text("structure_role")?.as_ref()))
    };
    let mut group = Vec::new();
    for (index, block) in blocks.iter().enumerate() {
        if (is_split_text(block)? && split_parent_id(block)? == parent_id)
            || (is_toc_block(block)? && block.text("block_id")? == parent_id)
        {
            group.push(index);
        }
    }
    let Some(&first) = group.first() else { return Ok(false) };
    let or = |text: std::borrow::Cow<'_, str>, fallback: &str| {
        if text.is_empty() { fallback.to_owned() } else { text.into_owned() }
    };
    let text_layer = or(draft.text("text_layer")?, "visible");
    let status = or(record.text("status")?, "rules");
    if keep_page {
        if !is_split_text(&blocks[first])? {
            return Ok(false);
        }
        for index in group {
            let block = &mut blocks[index];
            if support::is(block, "structure_role", ENTRY_STRUCTURE_ROLE)? {
                let context = Context { source: &status, keep: &status, continues: false, text_layer: &text_layer, authors: Vec::new() };
                context.write(block)?;
            } else {
                keep_policy(block)?;
            }
        }
        return Ok(true);
    }
    // 编号一样的取后面那段。
    let mut fragments = Object::new();
    for fragment in draft.children("fragments")?.iter() {
        fragments.insert(py::str(fragment.field("id")?).as_ref(), fragment.clone());
    }
    let mut template = &blocks[first];
    for index in &group {
        if !support::is(&blocks[*index], "structure_role", PAGE_LABEL_STRUCTURE_ROLE)? {
            template = &blocks[*index];
            break;
        }
    }
    let parent = parent_block(template, draft, &parent_id)?;
    let mut built = Vec::new();
    for entry in draft.children("entries")?.iter() {
        let mut parts = Vec::new();
        for id in entry.children("fragments")?.iter() {
            if matches!(id, Value::Array(_) | Value::Object(_)) {
                return Err(py::unhashable(id));
            }
            parts.extend(id.as_str().and_then(|id| fragments.get(id)));
        }
        if let Some(toc_entry) = entry_from_draft(entry, &parts)? {
            built.push((entry.clone(), parts, toc_entry));
        }
    }
    if built.is_empty() {
        return Ok(false);
    }
    let page_x0 = support::lowest(built.iter().filter_map(|(.., entry)| entry.page_box.as_ref()?.first().copied()));
    let right_edge = match page_x0 {
        Some(x0) => x0 - TITLE_RIGHT_GAP,
        None => edge(&parent, 2)?,
    };
    let mut rebuilt = Vec::new();
    for (entry, parts, toc_entry) in &built {
        let mut block = entry_block(&parent, toc_entry, &parent_id, right_edge)?;
        let mut authors = Vec::new();
        for part in parts.iter().filter(|part| part.get("role").and_then(Value::as_str) == Some("author")) {
            authors.push(TitleLine::new(&[fragment_span(part)?])?.to_value());
        }
        let keep = entry.text("keep")?;
        let continues = py::truthy(entry.field("continues_prev_page")?);
        Context { source: &status, keep: &keep, continues, text_layer: &text_layer, authors }.write(&mut block)?;
        rebuilt.push(block);
        if let Some(mut label) = page_label_block(&parent, toc_entry, &parent_id)? {
            if py::truthy(entry.field("keep")?) {
                keep_policy(&mut label)?;
            }
            rebuilt.push(label);
        }
    }
    let mut kept = Vec::with_capacity(blocks.len() + rebuilt.len());
    for (index, block) in blocks.iter_mut().enumerate() {
        if index == first {
            kept.append(&mut rebuilt);
        }
        if !group.contains(&index) {
            kept.push(block.take());
        }
    }
    support::children_mut(document, "pages")?[page_index].object_mut()?.insert("blocks", kept);
    Ok(true)
}

/// 拆开以前的那一块目录：照条目抄一份，去掉条目自己的记录。
fn parent_block(template: &Value, draft: &Value, parent_id: &str) -> Result<Value> {
    let mut region = draft.field("region")?;
    if !py::truthy(region) {
        region = template.field("bbox")?;
    }
    let region: Value = if py::truthy(region) {
        support::floats(region)?.into_iter().collect()
    } else {
        array![0.0, 0.0, 0.0, 0.0]
    };
    let mut metadata = py::dict(template.child("metadata")?)?;
    let own = ["toc_entry_", "toc_page_label", "toc_split_", "fixed_translation"];
    metadata.retain(|key, _| !own.iter().any(|prefix| key.starts_with(prefix)));
    let mut parent = template.clone();
    let fields = parent.object_mut()?;
    fields.insert("block_id", parent_id);
    fields.insert("bbox", region);
    fields.insert("metadata", metadata);
    Ok(parent)
}
