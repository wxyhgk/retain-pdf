//! 读一本书（AI 控制树的 `/book` 那几个节点，2026-11-29）：照搬自带 agent 的 `backend/ask-agent/retainpdf_ask_agent/tools.py`
//! （pi 的 `backend/pi-agent/extension/book.ts` 是它的拷贝）——截断上限、页码换算、给模型的字都一样。
//! 两边对同一份书出同一段字，`tests/fixtures/ai_control/book_cases.json` 钉着（Rust 和 Python 各跑一遍）。
//!
//! 书的块是 `GET /jobs/{job_id}/reader/regions` 那一份（阅读页用的同一份），按 JSON 读，和 Python 读到的一模一样。
//! 字数按字符算（Python 的 `len`）；不分大小写用 `to_lowercase`（Python 是 `casefold`，只有 ß 这类个别字母不同）。

use retainpdf_jobs::number_sentences;
use serde_json::Value;

/// 控制树读书时接在读页、搜索结果后面的一句：出处怎么写（2026-11-30，「回答精确到句的出处」）。
pub const CITE_HINT: &str = "（回答里用到书的内容时，在那句话后面写出处：[[段号#句号]]，例如 [[p012-b0003#2]]——段号照抄方括号里的，\
句号是原文里 ⟨n⟩ 的 n；连着几句写 #2-4，整段只写段号，几处并排写。只引这里读到的段，不要编号。）";

/// 页眉、页脚、页码：读页、搜索都跳过。
const SKIP_SUB_TYPES: [&str; 5] = ["header", "footer", "page_header", "page_footer", "page_number"];
const HEADING_SUB_TYPES: [&str; 2] = ["title", "heading"];
pub const MAX_PAGE_CHARS: usize = 12_000;
pub const MAX_READ_CHARS: usize = 24_000;
pub const MAX_READ_PAGES: usize = 5;
pub const MAX_SEARCH_CHARS: usize = 12_000;
pub const DEFAULT_SEARCH_LIMIT: i64 = 6;
pub const MAX_SEARCH_LIMIT: i64 = 12;
const HIT_SOURCE_CHARS: usize = 600;
const HIT_TRANSLATED_CHARS: usize = 500;
const MAX_OVERVIEW_CHARS: usize = 3_000;
const MAX_OVERVIEW_ENTRIES: usize = 60;
const MAX_ANCHOR_CHARS: usize = 4_000;
pub const PAGE_IMAGE_WIDTH: u32 = 1000;

/// 给模型的一段话：`text` 给模型，`summary` 给用户看（工具卡片），`is_error` 是参数不对、书里没有。
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct BookText {
    pub text: String,
    pub summary: String,
    pub is_error: bool,
}

impl BookText {
    fn ok(text: String, summary: String) -> Self {
        Self { text, summary, is_error: false }
    }

    pub(crate) fn error(text: impl Into<String>) -> Self {
        let text = text.into();
        let summary = take_chars(&text, 200);
        Self { text, summary, is_error: true }
    }
}

/// 页图在哪取（JPEG，宽 [`PAGE_IMAGE_WIDTH`]）：调用方（三类 agent）拿自己的密钥去取，结果和图一起给模型。
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct PageImage {
    pub label: String,
    pub path: String,
}

/// 一本书的块（`reader/regions` 的 `items`）。
pub struct Book<'a> {
    job_id: &'a str,
    document_id: Option<&'a str>,
    items: Vec<&'a Value>,
    /// 原文按句标 `⟨n⟩`、结果后面接 [`CITE_HINT`]（控制树用；和 Python 对照的那份不开）。
    sentences: bool,
    /// 原文 PDF 的页数（书的记录；控制树给）。比识别出文字的页多时，目录、状态、读页的报错都说清后面的页还没识别。
    pdf_pages: Option<i64>,
}

impl<'a> Book<'a> {
    pub fn new(job_id: &'a str, document_id: Option<&'a str>, regions: &'a Value) -> Self {
        let items = regions
            .get("items")
            .and_then(Value::as_array)
            .map(|items| items.iter().filter(|item| item.is_object()).collect())
            .unwrap_or_default();
        Self { job_id, document_id: document_id.filter(|id| !id.is_empty()), items, sentences: false, pdf_pages: None }
    }

    /// 原文 PDF 有几页（书的记录里的）。
    pub fn with_pdf_pages(mut self, pages: Option<i64>) -> Self {
        self.pdf_pages = pages.filter(|pages| *pages > 0);
        self
    }

    /// 原文 PDF 的页数比识别出文字的最后一页多时：`(PDF 页数, 识别过的页写成「1–2、5」)`。
    pub fn unrecognized_pages(&self) -> Option<(i64, String)> {
        let pdf = self.pdf_pages?;
        let mut pages: Vec<i64> = self.items.iter().map(|item| source_page(item)).filter(|page| *page >= 1).collect();
        pages.sort_unstable();
        pages.dedup();
        if pages.len() as i64 >= pdf {
            return None;
        }
        let mut ranges = Vec::new();
        let mut index = 0;
        while index < pages.len() {
            let start = pages[index];
            let mut end = start;
            while index + 1 < pages.len() && pages[index + 1] == end + 1 {
                index += 1;
                end = pages[index];
            }
            ranges.push(if start == end { start.to_string() } else { format!("{start}–{end}") });
            index += 1;
        }
        Some((pdf, if ranges.is_empty() { "没有".into() } else { ranges.join("、") }))
    }

    /// 原文按句标号，读页、搜索的结果后面教 AI 怎么写出处。
    pub fn with_sentences(mut self) -> Self {
        self.sentences = true;
        self
    }

    fn marked_source(&self, item: &Value) -> String {
        let text = source_text(item);
        if self.sentences && sentence_kind(item) {
            number_sentences(&text)
        } else {
            text
        }
    }

    pub fn page_count(&self) -> i64 {
        self.items.iter().map(|item| source_page(item)).max().unwrap_or(0).max(0)
    }

    fn check_page(&self, page: i64) -> Result<(), String> {
        let count = self.page_count();
        if let Some((pdf, recognized)) = self.unrecognized_pages() {
            if page > pdf {
                return Err(format!("没有第 {page} 页：这本书共 {pdf} 页。"));
            }
            if page > count || count == 0 {
                return Err(format!(
                    "第 {page} 页还没识别出文字：这本书共 {pdf} 页，识别过的是第 {recognized} 页。可以用 view_page 看这一页的原文图；要读文字得先翻译这一页。"
                ));
            }
            return Ok(());
        }
        if count == 0 {
            return Err("这本书还没有识别出文字（没有可读的块），可以用 view_page 看图。".into());
        }
        if page > count {
            return Err(format!("没有第 {page} 页：这本书有文字的页是 1–{count}。"));
        }
        Ok(())
    }

    fn heading_before(&self, index: usize) -> Option<(usize, &'a Value)> {
        (0..=index).rev().map(|position| (position, self.items[position])).find(|(_, item)| is_heading(item))
    }

    fn page_text(&self, page: i64, side: &str, budget: usize) -> (String, usize) {
        let blocks: Vec<&Value> = self.items.iter().copied().filter(|item| source_page(item) == page && !skipped(item)).collect();
        let mut seen = Vec::new();
        let mut lines: Vec<String> = Vec::new();
        for item in &blocks {
            lines.push(String::new());
            lines.extend(block_lines(item, &self.marked_source(item), side, &mut seen, MAX_ANCHOR_CHARS, ""));
        }
        let mut text = py_strip(&lines.join("\n")).to_string();
        if char_len(&text) > budget {
            text = format!("{}\n……（这一页后面截掉了）", take_chars(&text, budget));
        }
        (text, blocks.len())
    }

    /// 系统提示词里的「这本书」：页数和两级以内的目录。没有块是空串。
    pub fn overview(&self) -> String {
        if self.items.is_empty() {
            return String::new();
        }
        let count = self.page_count();
        let mut headings: Vec<&Value> = self.items.iter().copied().filter(|item| is_heading(item) && !source_text(item).is_empty()).collect();
        if headings.len() > MAX_OVERVIEW_ENTRIES {
            headings.retain(|item| level(item) <= 2);
        }
        if headings.len() > MAX_OVERVIEW_ENTRIES {
            let top: Vec<&Value> = headings.iter().copied().filter(|item| level(item) <= 1).collect();
            if !top.is_empty() {
                headings = top;
            }
        }
        let mut lines = vec![match self.unrecognized_pages() {
            Some((pdf, recognized)) => format!(
                "用户正在读的书共 {pdf} 页（页码是原文 PDF 的页码），识别出文字、能读的是第 {recognized} 页；其余页还没识别，\
                 没有文字也没有译文（用 view_page 能看原文图，要读文字得先翻译那几页）。不要说这本书只有这几页。"
            ),
            None => format!("用户正在读的书共 {count} 页（页码是原文 PDF 的页码）。"),
        }];
        if !headings.is_empty() {
            lines.push("目录（标题 ｜ 译文 —— 第几页）：".into());
            for item in headings {
                let source = clip(&source_text(item), 90);
                let translated = clip(&translated_text(item, &mut Vec::new()), 60);
                let indent = "  ".repeat((level(item).min(3) - 1) as usize);
                let pair = if !translated.is_empty() && translated != source { format!(" ｜ {translated}") } else { String::new() };
                lines.push(format!("{indent}- {source}{pair} —— 第 {} 页", source_page(item)));
            }
        }
        let text = lines.join("\n");
        if char_len(&text) > MAX_OVERVIEW_CHARS {
            return format!("{}\n……（目录太长，后面略）", take_chars(&text, MAX_OVERVIEW_CHARS));
        }
        text
    }

    /// `read_pages(pages, side)`：`args` 是模型给的参数（`pages`，旧写法 `page` 也认；`side`）。
    pub fn read_pages(&self, args: &Value) -> BookText {
        let pages = match parse_pages(args) {
            Ok(pages) => pages,
            Err(error) => return BookText::error(error),
        };
        let side = py_str_or(args.get("side"), "both");
        if !matches!(side.as_str(), "both" | "source" | "translated") {
            return BookText::error("side 要是 both、source 或 translated");
        }
        for page in &pages {
            if let Err(error) = self.check_page(*page) {
                return BookText::error(error);
            }
        }
        let budget = MAX_PAGE_CHARS.min(MAX_READ_CHARS / pages.len());
        let mut parts = Vec::new();
        let mut counts = Vec::new();
        for page in &pages {
            let (text, count) = self.page_text(*page, &side, budget);
            let body = if text.is_empty() { "没有文字块（可能是整页图片或空白页），要看可以用 view_page。".to_string() } else { text };
            parts.push(format!("=== 第 {page} 页（{count} 块）===\n{body}"));
            counts.push(format!("第 {page} 页 {count} 块"));
        }
        if self.sentences {
            parts.push(CITE_HINT.to_string());
        }
        BookText::ok(parts.join("\n\n"), counts.join("，"))
    }

    /// `search_book(query, limit)`。
    pub fn search(&self, args: &Value) -> BookText {
        let query = py_str_or(args.get("query"), "");
        let terms: Vec<String> = py_split(&query).into_iter().map(str::to_lowercase).collect();
        if terms.is_empty() {
            return BookText::error("query 不能是空的");
        }
        let limit = parse_limit(args.get("limit"));
        let mut hits: Vec<(usize, &Value, String, String)> = Vec::new();
        for (index, item) in self.items.iter().copied().enumerate() {
            if skipped(item) {
                continue;
            }
            let source = source_text(item);
            let own = translated_text(item, &mut Vec::new());
            let whole = py_strip(&py_str_or(item.pointer("/translated/text"), "")).to_string();
            let own_lower = own.to_lowercase();
            let translated = if terms.iter().all(|term| own_lower.contains(term.as_str())) || whole.is_empty() { own.clone() } else { whole.clone() };
            let all = format!("{source}\n{own}\n{whole}").to_lowercase();
            if terms.iter().all(|term| all.contains(term.as_str())) {
                hits.push((index, item, source, translated));
            }
        }
        if hits.is_empty() {
            return BookText::ok(
                format!("没找到「{query}」。可以换原文或译文的说法再找一次，或者照目录读那几页。"),
                format!("「{}」没找到", clip(&query, 40)),
            );
        }
        let mut pages: Vec<i64> = hits.iter().map(|(_, item, _, _)| source_page(item)).collect();
        pages.sort_unstable();
        pages.dedup();
        let more = if hits.len() as i64 > limit { format!("，列前 {limit} 处") } else { String::new() };
        let mut lines = vec![format!("「{query}」找到 {} 处（{} 页）{more}：", hits.len(), pages.len())];
        let mut size = char_len(&lines[0]);
        let mut shown = 0usize;
        for (index, item, source, translated) in hits.iter().take(limit.max(0) as usize) {
            let section = match self.heading_before(*index) {
                Some((position, heading)) if position != *index => format!("，{}", clip(&source_text(heading), 80)),
                _ => String::new(),
            };
            let mut entry = vec![format!("\n第 {} 页{section} [{}] {}", source_page(item), py_str(item.get("item_id")), kind(item))];
            if !source.is_empty() {
                let shown_source = if self.sentences { self.marked_source(item) } else { source.clone() };
                entry.push(format!("原文：{}", window(&shown_source, &terms, HIT_SOURCE_CHARS)));
            }
            if !translated.is_empty() {
                entry.push(format!("译文：{}", window(translated, &terms, HIT_TRANSLATED_CHARS)));
            }
            let block = entry.join("\n");
            if size + char_len(&block) > MAX_SEARCH_CHARS && shown > 0 {
                break;
            }
            size += char_len(&block);
            lines.push(block);
            shown += 1;
        }
        if hits.len() > shown {
            let listed: Vec<String> = pages.iter().take(80).map(i64::to_string).collect();
            lines.push(format!("\n全部命中的页：{}{}", listed.join(", "), if pages.len() > 80 { " ……" } else { "" }));
        }
        if self.sentences {
            lines.push(format!("\n{CITE_HINT}"));
        }
        BookText::ok(lines.join("\n"), format!("「{}」{} 处，{} 页", clip(&query, 40), hits.len(), pages.len()))
    }

    /// `view_page(page, side)`：取哪张图（不取图本身）。
    pub fn page_image(&self, args: &Value) -> Result<PageImage, BookText> {
        let page = parse_page(args.get("page").unwrap_or(&Value::Null)).map_err(BookText::error)?;
        let side = py_str_or(args.get("side"), "source");
        if !matches!(side.as_str(), "source" | "translated") {
            return Err(BookText::error("side 要是 source（原文页）或 translated（译文页）"));
        }
        if side == "source" {
            if let Some(document_id) = self.document_id {
                return Ok(PageImage {
                    label: format!("第 {page} 页原文"),
                    path: format!("/api/v1/documents/{document_id}/files/pages/{page}.jpg?width={PAGE_IMAGE_WIDTH}"),
                });
            }
        }
        // 译文页按任务自己的页号取（只翻了部分页的任务和原文页码不一样）。不知道书编号时原文页取不到，给译文页
        let label = if side == "source" { format!("第 {page} 页译文（这本书的原文页图取不到）") } else { format!("第 {page} 页译文") };
        Ok(PageImage {
            label,
            path: format!("/api/v1/jobs/{}/files/pages/{}.jpg?width={PAGE_IMAGE_WIDTH}", self.job_id, self.translated_page(page)),
        })
    }

    fn translated_page(&self, page: i64) -> i64 {
        self.items
            .iter()
            .find(|item| source_page(item) == page)
            .and_then(|item| item.pointer("/translated/page"))
            .and_then(py_int)
            .filter(|translated| *translated >= 1)
            .unwrap_or(page)
    }

    /// 这一块在不在这本书里（改译文前先核对，不在就不打扰用户）。
    pub fn has_item(&self, item_id: &str) -> bool {
        self.items.iter().any(|item| item.get("item_id").and_then(Value::as_str) == Some(item_id))
    }

    /// 这一块的页码（改译文的确认卡片上写「改第 N 页的译文」）。
    pub fn item_page(&self, item_id: &str) -> Option<i64> {
        self.items.iter().find(|item| item.get("item_id").and_then(Value::as_str) == Some(item_id)).map(|item| source_page(item))
    }
}

// 参数（和 tools.py 的 `_page`、`_pages` 一样）----------------------------------------------

fn parse_page(value: &Value) -> Result<i64, String> {
    let error = || "页码要是从 1 开始的整数".to_string();
    let number = match value {
        Value::String(text) if !py_strip(text).is_empty() && py_strip(text).chars().all(|ch| ch.is_ascii_digit()) => {
            py_strip(text).parse::<i64>().map_err(|_| error())?
        }
        Value::Number(_) => py_int(value).ok_or_else(error)?,
        _ => return Err(error()),
    };
    if number < 1 {
        return Err(error());
    }
    Ok(number)
}

fn parse_pages(args: &Value) -> Result<Vec<i64>, String> {
    let raw = match args.get("pages") {
        Some(value) if !value.is_null() => value.clone(),
        _ => match args.get("page") {
            Some(page) => Value::Array(vec![page.clone()]),
            None => Value::Null,
        },
    };
    // Python 的 `isinstance(raw, (int, str))`：整数、布尔、字符串包成一项；小数不算，下面报「要是页码列表」
    let raw = match raw {
        Value::Number(ref number) if number.is_i64() || number.is_u64() => Value::Array(vec![raw]),
        Value::String(_) | Value::Bool(_) => Value::Array(vec![raw]),
        other => other,
    };
    let list = raw.as_array().filter(|list| !list.is_empty()).ok_or("pages 要是页码列表，比如 [5] 或 [5, 6]")?;
    let mut pages = Vec::new();
    for value in list {
        let page = parse_page(value)?;
        if !pages.contains(&page) {
            pages.push(page);
        }
    }
    if pages.len() > MAX_READ_PAGES {
        return Err(format!("一次最多读 {MAX_READ_PAGES} 页"));
    }
    Ok(pages)
}

/// `int(limit)` 那样：整数、小数（取整）、数字字符串都认，认不出用默认。
fn parse_limit(value: Option<&Value>) -> i64 {
    let parsed = match value {
        None | Some(Value::Null) => return DEFAULT_SEARCH_LIMIT,
        Some(Value::Number(number)) => number.as_i64().or_else(|| number.as_f64().filter(|f| f.is_finite()).map(|f| f.trunc() as i64)),
        Some(Value::Bool(flag)) => Some(i64::from(*flag)),
        Some(Value::String(text)) => py_strip(text).parse::<i64>().ok(),
        _ => None,
    };
    parsed.map(|limit| limit.clamp(1, MAX_SEARCH_LIMIT)).unwrap_or(DEFAULT_SEARCH_LIMIT)
}

// 块（和 tools.py 的 `_source_page`、`_kind`、`_block_lines` 这些一样）-------------------------

fn py_int(value: &Value) -> Option<i64> {
    value.as_i64().or_else(|| value.as_u64().and_then(|number| i64::try_from(number).ok()))
}

fn source_page(item: &Value) -> i64 {
    item.pointer("/source/page").and_then(py_int).unwrap_or(0)
}

fn source_text(item: &Value) -> String {
    py_strip(&py_str_or(item.pointer("/source/text"), "")).to_string()
}

fn sub_type(item: &Value) -> &str {
    item.get("sub_type").and_then(Value::as_str).unwrap_or("")
}

fn skipped(item: &Value) -> bool {
    SKIP_SUB_TYPES.contains(&sub_type(item))
}

fn is_heading(item: &Value) -> bool {
    HEADING_SUB_TYPES.contains(&sub_type(item)) || item.get("heading_level").and_then(py_int).is_some()
}

fn level(item: &Value) -> i64 {
    match item.get("heading_level").and_then(py_int) {
        Some(level) if level >= 1 => level.min(6),
        _ if sub_type(item) == "title" => 1,
        _ => 2,
    }
}

/// 按句标号的块：正文类；公式、表格、图、代码整块引。
fn sentence_kind(item: &Value) -> bool {
    !matches!(kind(item).as_str(), "公式" | "表格" | "图" | "代码")
}

fn kind(item: &Value) -> String {
    let sub = sub_type(item);
    if HEADING_SUB_TYPES.contains(&sub) {
        return format!("标题（{} 级）", level(item));
    }
    let name = |key: &str| -> Option<&'static str> {
        Some(match key {
            "formula" | "display_formula" => "公式",
            "table" | "table_html" => "表格",
            "image" | "image_body" | "figure" => "图",
            "caption" | "figure_caption" => "图注",
            "table_caption" => "表注",
            "footnote" => "脚注",
            "list" => "列表",
            "reference_entry" => "参考文献",
            "code_block" => "代码",
            "metadata" => "书目信息",
            _ => return None,
        })
    };
    let region = item.get("region_type").and_then(Value::as_str).unwrap_or("");
    name(sub).or_else(|| name(region)).unwrap_or("正文").to_string()
}

fn block_lines(item: &Value, source: &str, side: &str, seen_groups: &mut Vec<String>, limit: usize, marker: &str) -> Vec<String> {
    let mut lines = vec![format!("{marker}[{}] {}", py_str(item.get("item_id")), kind(item))];
    if matches!(side, "both" | "source") {
        let text = clip(source, limit);
        lines.push(format!("原文：{}", if text.is_empty() { "（无文字）" } else { &text }));
    }
    if matches!(side, "both" | "translated") {
        let text = clip(&translated_text(item, seen_groups), limit);
        lines.push(format!("译文：{}", if text.is_empty() { "（没有译文）" } else { &text }));
    }
    lines
}

/// 一块的译文。跨块的段落（`continuation_group_id`）`translated.text` 是整段的，有本块那份就用本块的；没有就整段只在第一块给一次。
fn translated_text(item: &Value, seen_groups: &mut Vec<String>) -> String {
    if let Some(own) = item.get("translated_block_text").and_then(Value::as_str) {
        if !py_strip(own).is_empty() {
            return py_strip(own).to_string();
        }
    }
    let text = py_strip(&py_str_or(item.pointer("/translated/text"), "")).to_string();
    if let Some(group) = item.get("continuation_group_id").and_then(Value::as_str) {
        if !text.is_empty() && !group.is_empty() {
            if seen_groups.iter().any(|seen| seen == group) {
                return "（和上一块是同一段，译文见上）".into();
            }
            seen_groups.push(group.to_string());
        }
    }
    text
}

/// 整块不长就给整块；长的取命中处前后共 `size` 字。
fn window(text: &str, terms: &[String], size: usize) -> String {
    let flat = py_split(text).join(" ");
    let chars: Vec<char> = flat.chars().collect();
    if chars.len() <= size {
        return flat;
    }
    let lowered: Vec<char> = flat.to_lowercase().chars().collect();
    let at = terms.iter().filter_map(|term| find_chars(&lowered, term)).min().unwrap_or(0);
    let start = (at as i64 - (size / 3) as i64).min(chars.len() as i64 - size as i64).max(0) as usize;
    let end = (start + size).min(chars.len());
    let body: String = chars[start..end].iter().collect();
    format!("{}{body}{}", if start > 0 { "…" } else { "" }, if end < chars.len() { "…" } else { "" })
}

fn find_chars(haystack: &[char], needle: &str) -> Option<usize> {
    let needle: Vec<char> = needle.chars().collect();
    if needle.is_empty() {
        return Some(0);
    }
    haystack.windows(needle.len()).position(|window| window == needle.as_slice())
}

// Python 字符串的几个小工具 -------------------------------------------------------------

/// `str(value)`：字符串原样，没有是 `None`，数字照写（工具结果里块编号这么写）。
fn py_str(value: Option<&Value>) -> String {
    match value {
        None | Some(Value::Null) => "None".into(),
        Some(Value::String(text)) => text.clone(),
        Some(Value::Bool(flag)) => if *flag { "True".into() } else { "False".into() },
        Some(other) => other.to_string(),
    }
}

/// `str(value or default)`。
fn py_str_or(value: Option<&Value>, default: &str) -> String {
    match value {
        None | Some(Value::Null) => default.into(),
        Some(Value::String(text)) if text.is_empty() => default.into(),
        Some(Value::Bool(false)) => default.into(),
        Some(Value::Number(number)) if number.as_f64() == Some(0.0) => default.into(),
        Some(Value::Array(list)) if list.is_empty() => default.into(),
        Some(Value::Object(map)) if map.is_empty() => default.into(),
        Some(other) => py_str(Some(other)),
    }
}

fn py_strip(text: &str) -> &str {
    text.trim_matches(|ch: char| ch.is_whitespace() || ('\u{1c}'..='\u{1f}').contains(&ch))
}

fn py_split(text: &str) -> Vec<&str> {
    text.split(|ch: char| ch.is_whitespace() || ('\u{1c}'..='\u{1f}').contains(&ch)).filter(|part| !part.is_empty()).collect()
}

pub(crate) fn char_len(text: &str) -> usize {
    text.chars().count()
}

pub(crate) fn take_chars(text: &str, count: usize) -> String {
    text.chars().take(count).collect()
}

/// `_clip`：空白压成一个空格，超过 `limit` 截到 `limit - 1` 再加「…」。
pub(crate) fn clip(text: &str, limit: usize) -> String {
    let flat = py_split(text).join(" ");
    if char_len(&flat) <= limit {
        return flat;
    }
    format!("{}…", take_chars(&flat, limit.saturating_sub(1)))
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    fn regions() -> Value {
        json!({"items": [
            {"item_id": "p001-b0001", "sub_type": "title", "source": {"page": 1, "text": "Wave Mechanics"}, "translated": {"text": "波动力学", "page": 1}},
            {"item_id": "p001-b0002", "sub_type": "text", "source": {"page": 1, "text": "The   Schrödinger equation\nis linear."}, "translated": {"text": "薛定谔方程是线性的。", "page": 1}},
            {"item_id": "p001-b0003", "sub_type": "page_number", "source": {"page": 1, "text": "1"}, "translated": {"text": "1", "page": 1}},
            {"item_id": "p002-b0001", "sub_type": "text", "continuation_group_id": "g1", "source": {"page": 2, "text": "First half"}, "translated": {"text": "整段译文", "page": 3}},
            {"item_id": "p002-b0002", "sub_type": "text", "continuation_group_id": "g1", "source": {"page": 2, "text": "second half"}, "translated": {"text": "整段译文", "page": 3}},
        ]})
    }

    #[test]
    fn the_control_tree_numbers_sentences_and_says_how_to_cite() {
        let data = json!({"items": [
            {"item_id": "p001-b0001", "sub_type": "text", "source": {"page": 1, "text": "Waves interfere. Particles do not."}, "translated": {"text": "波会干涉。粒子不会。", "page": 1}},
            {"item_id": "p001-b0002", "sub_type": "display_formula", "source": {"page": 1, "text": "a = b. C = d."}, "translated": {"text": "", "page": 1}},
        ]});
        let plain = Book::new("job-1", None, &data).read_pages(&json!({"pages": [1]}));
        assert!(!plain.text.contains('⟨') && !plain.text.contains("[[段号"), "对照 Python 的那份不变");

        let book = Book::new("job-1", None, &data).with_sentences();
        let read = book.read_pages(&json!({"pages": [1]}));
        assert!(read.text.contains("原文：⟨1⟩Waves interfere. ⟨2⟩Particles do not."), "{}", read.text);
        assert!(read.text.contains("译文：波会干涉。粒子不会。"), "译文不标");
        assert!(read.text.contains("原文：a = b. C = d."), "公式整块引");
        assert!(read.text.ends_with(CITE_HINT));
        let found = book.search(&json!({"query": "particles"}));
        assert!(found.text.contains("⟨2⟩Particles do not.") && found.text.ends_with(CITE_HINT), "{}", found.text);
    }

    #[test]
    fn a_book_recognized_only_in_part_says_so() {
        let data = regions();
        // 原文 PDF 10 页，识别出文字的是 1–2 页
        let book = Book::new("job-1", Some("doc-1"), &data).with_pdf_pages(Some(10));
        assert_eq!(book.unrecognized_pages(), Some((10, "1–2".to_string())));
        let overview = book.overview();
        assert!(overview.starts_with("用户正在读的书共 10 页（页码是原文 PDF 的页码），识别出文字、能读的是第 1–2 页；"), "{overview}");
        assert!(overview.contains("不要说这本书只有这几页"));
        let later = book.read_pages(&json!({"pages": [7]}));
        assert!(later.is_error && later.text.contains("第 7 页还没识别出文字") && later.text.contains("view_page"), "{}", later.text);
        assert!(book.read_pages(&json!({"pages": [11]})).text.contains("没有第 11 页：这本书共 10 页"));
        assert!(!book.read_pages(&json!({"pages": [2]})).is_error);
        // 全识别了、或者不知道 PDF 几页：照旧
        assert_eq!(Book::new("job-1", None, &data).with_pdf_pages(Some(2)).unrecognized_pages(), None);
        assert!(Book::new("job-1", None, &data).overview().starts_with("用户正在读的书共 2 页（页码是原文 PDF 的页码）。"));
    }

    #[test]
    fn reads_pages_like_the_python_tools() {
        let data = regions();
        let book = Book::new("job-1", Some("doc-1"), &data);
        let result = book.read_pages(&json!({"pages": [2]}));
        assert_eq!(result.text, "=== 第 2 页（2 块）===\n[p002-b0001] 正文\n原文：First half\n译文：整段译文\n\n[p002-b0002] 正文\n原文：second half\n译文：（和上一块是同一段，译文见上）");
        assert_eq!(result.summary, "第 2 页 2 块");
        assert!(book.read_pages(&json!({"pages": [9]})).text.contains("有文字的页是 1–2"));
        assert_eq!(book.read_pages(&json!({"pages": []})).text, "pages 要是页码列表，比如 [5] 或 [5, 6]");
        assert_eq!(book.read_pages(&json!({"pages": [1, 2, 3, 4, 5, 6]})).text, "一次最多读 5 页");
        assert_eq!(book.read_pages(&json!({"page": "1", "side": "x"})).text, "side 要是 both、source 或 translated");
    }

    #[test]
    fn searches_and_clips_like_the_python_tools() {
        let data = regions();
        let book = Book::new("job-1", None, &data);
        let result = book.search(&json!({"query": "LINEAR"}));
        assert_eq!(result.text, "「LINEAR」找到 1 处（1 页）：\n\n第 1 页，Wave Mechanics [p001-b0002] 正文\n原文：The Schrödinger equation is linear.\n译文：薛定谔方程是线性的。");
        assert_eq!(result.summary, "「LINEAR」1 处，1 页");
        assert_eq!(book.search(&json!({"query": "  "})).text, "query 不能是空的");
        assert!(book.search(&json!({"query": "nothing"})).text.starts_with("没找到「nothing」"));
        assert_eq!(clip("a  b\nc", 3), "a …");
    }

    #[test]
    fn page_images_follow_the_translated_page() {
        let data = regions();
        let book = Book::new("job-1", None, &data);
        let image = book.page_image(&json!({"page": 2})).unwrap();
        assert_eq!(image.path, "/api/v1/jobs/job-1/files/pages/3.jpg?width=1000");
        assert_eq!(image.label, "第 2 页译文（这本书的原文页图取不到）");
        let with_document = Book::new("job-1", Some("doc-1"), &data);
        assert_eq!(with_document.page_image(&json!({"page": 2})).unwrap().path, "/api/v1/documents/doc-1/files/pages/2.jpg?width=1000");
        assert_eq!(book.page_image(&json!({"page": 0})).unwrap_err().text, "页码要是从 1 开始的整数");
    }

    #[test]
    fn overview_lists_the_headings() {
        let data = regions();
        let book = Book::new("job-1", None, &data);
        assert_eq!(book.overview(), "用户正在读的书共 2 页（页码是原文 PDF 的页码）。\n目录（标题 ｜ 译文 —— 第几页）：\n- Wave Mechanics ｜ 波动力学 —— 第 1 页");
    }
}
