//! 读书：经后端的接口读正在读的那本书。
//!
//! 材料先给：带字的问题补所在的节、同页前后各一块（[`BookTools`] 的 `background`）；不带字的取提问的那一页，没有文字层就附页图
//! （`prefetch`）；系统提示词里有页数和目录（`overview`）。工具一直给，用不用由模型定。
//!
//! 书的块第一次用到时取一次、留在进程里，会话一开就在后台先取。工具出错不抛，回一段说明给模型。
use crate::backend::{self, int, is_id, json, problem, strict_int, Call};
use crate::http::Http;
use crate::py::{self, is_digits, prefix, squeeze, strip, words, Py};
use crate::selection::TEXT_MARKERS;
use crate::text::{casefold, longer};
use crate::wire::base64;
use crate::{Error, Result};
use retainpdf_json::{Object, Value};
use retainpdf_regex::{regex, Flags};
use std::collections::{BTreeSet, HashMap, HashSet};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Condvar, LazyLock, Mutex, OnceLock, PoisonError};
use std::time::Duration;

const MAX_PAGE_CHARS: usize = 12_000;
const MAX_READ_CHARS: usize = 24_000;
const MAX_READ_PAGES: usize = 5;
const MAX_SEARCH_CHARS: usize = 12_000;
const DEFAULT_SEARCH_LIMIT: i64 = 6;
const MAX_SEARCH_LIMIT: i64 = 12;
const HIT_SOURCE_CHARS: usize = 600;
const HIT_TRANSLATED_CHARS: usize = 500;
const MAX_OVERVIEW_CHARS: usize = 3_000;
const MAX_OVERVIEW_ENTRIES: usize = 60;
const NEIGHBOR_BLOCKS: usize = 3;
const MAX_NEIGHBOR_CHARS: usize = 1_200;
const MAX_ANCHOR_CHARS: usize = 4_000;
const MAX_PREFETCH_PAGE_CHARS: usize = 6_000;
const MAX_MENTIONED_PAGES: usize = 2;
const BACKGROUND_NEIGHBORS: usize = 1;
const MAX_BACKGROUND_BLOCK_CHARS: usize = 500;
const MAX_BACKGROUND_PAGE_CHARS: usize = 4_000;
/// 带字的问题：书还没取到时最多等这么久，取不到就不带背景。
const BACKGROUND_WAIT: Duration = Duration::from_millis(1500);
/// 控制模式下原文按句标 ⟨n⟩，后面接这一句；和控制树的 `CITE_HINT` 一字一样。
const CITE_HINT: &str = "（回答里用到书的内容时，在那句话后面写出处：[[段号#句号]]，例如 [[p012-b0003#2]]——段号照抄方括号里的，\
句号是原文里 ⟨n⟩ 的 n；连着几句写 #2-4，整段只写段号，几处并排写。只引这里读到的段，不要编号。）";
const PAGE_IMAGE_WIDTH: usize = 1000;
/// 一张图最多多大：Anthropic 一张 5 MB 封顶，base64 再大三分之一。
pub(crate) const MAX_IMAGE_BYTES: usize = 3_500_000;
const REGIONS_TIMEOUT: u64 = 60;
const IMAGE_TIMEOUT: u64 = 90;

/// `tools.json` 里三套工具的说明：`book`、`memory`、`openui`。
pub(crate) fn specs(name: &str) -> Vec<Value> {
    static SPECS: LazyLock<Value> =
        LazyLock::new(|| retainpdf_json::parse(include_str!("../assets/tools.json")).expect("工具说明不是 JSON"));
    SPECS[name].as_array().unwrap_or_default().to_vec()
}

/// 一次工具调用的结果。
#[derive(Clone, Debug, Default, PartialEq)]
pub struct ToolResult {
    /// 给模型的。
    pub text: String,
    /// （MIME，base64），跟着给模型看。
    pub images: Vec<(String, String)>,
    pub is_error: bool,
    /// 工具卡片上给用户看的一句；空的用 `text` 的开头。
    pub summary: String,
    /// 放进 `tool_call_update` 的 `_meta.retainpdf`。
    pub meta: Object,
    /// 工具卡片的新标题；空的不改。
    pub title: String,
}

impl ToolResult {
    pub fn ok(text: impl Into<String>, summary: impl Into<String>) -> Self {
        Self { text: text.into(), summary: summary.into(), ..Self::default() }
    }

    pub fn error(text: impl Into<String>) -> Self {
        let text = text.into();
        Self { summary: prefix(&text, 200).into(), text, is_error: true, ..Self::default() }
    }
}

/// 问模型之前代码取好的材料，放在用户消息最前面。
#[derive(Clone, Debug, Default, PartialEq)]
pub struct Prefetch {
    pub text: String,
    /// （MIME，base64）
    pub images: Vec<(String, String)>,
    /// 记进用量：取了哪些。
    pub info: Object,
}

/// 读书的一套工具；后面几个有默认的，是「材料先给」。
pub trait Tools: Send + Sync {
    fn specs(&self) -> Vec<Value>;
    /// 工具卡片的标题和种类。
    fn describe(&self, name: &str, arguments: &Value) -> Result<(String, String)>;
    fn run(&self, name: &str, arguments: &Value) -> Result<ToolResult>;

    /// 会话一开就在后台先取书。
    fn warm(&self) {}
    /// 这一问带没带字：选中的字，或前端附的那一块。只用来挑取哪种材料。
    fn carries_text(&self, _texts: &[String], _meta: &Value) -> Result<bool> {
        Ok(false)
    }
    /// 不带字的问题的材料。
    fn prefetch(&self, _texts: &[String], _meta: &Value) -> Result<Option<Prefetch>> {
        Ok(None)
    }
    /// 带字的问题补的背景。
    fn background(&self, _texts: &[String], _meta: &Value) -> Result<Option<Prefetch>> {
        Ok(None)
    }
    /// 系统提示词里的「这本书」；取不到是空串。
    fn overview(&self) -> String {
        String::new()
    }
}

pub(crate) fn lock<T>(mutex: &Mutex<T>) -> std::sync::MutexGuard<'_, T> {
    mutex.lock().unwrap_or_else(PoisonError::into_inner)
}

/// `" ".join(text.split())`，太长的截断。
fn clip(text: &str, limit: usize) -> String {
    let text = squeeze(text);
    if longer(&text, limit) { format!("{}…", prefix(&text, limit - 1)) } else { text }
}

#[derive(Default)]
struct Book {
    items: Vec<Value>,
    index: HashMap<String, usize>,
    /// 每块原文的切句位置，按字数。
    spans: HashMap<String, Value>,
}

struct Shared {
    job_id: String,
    document_id: String,
    http: Call,
    sentences: AtomicBool,
    book: OnceLock<Book>,
    loading: Mutex<()>,
    warming: AtomicBool,
    /// 先取的那一次完了没有，成不成都算完。
    warmed: (Mutex<bool>, Condvar),
    overview: OnceLock<String>,
}

/// 读一本书。克隆出来的是同一份。
#[derive(Clone)]
pub struct BookTools(Arc<Shared>);

impl BookTools {
    /// `job_id` 不像编号是 `None`。
    pub fn new(job_id: &str, document_id: &str, http: Call) -> Option<Self> {
        is_id(job_id).then(|| {
            Self(Arc::new(Shared {
                job_id: job_id.into(),
                document_id: if is_id(document_id) { document_id.into() } else { String::new() },
                http,
                sentences: AtomicBool::new(false),
                book: OnceLock::new(),
                loading: Mutex::new(()),
                warming: AtomicBool::new(false),
                warmed: Default::default(),
                overview: OnceLock::new(),
            }))
        })
    }

    /// 缺书或缺后端地址是 `None`。
    pub(crate) fn connect(http: Arc<dyn Http>, job_id: &str, document_id: &str, base_url: &str, api_key: &str) -> Option<Self> {
        let call = || backend::call(http, base_url, api_key, vec![("Accept", "*/*".into())]);
        if backend::is_url(base_url) { Self::new(job_id, document_id, call()) } else { None }
    }

    /// 控制模式：附带的原文按句标号，后面教模型写出处。
    pub fn use_sentences(&self) {
        self.0.sentences.store(true, Ordering::Relaxed);
    }

    fn sentences(&self) -> bool {
        self.0.sentences.load(Ordering::Relaxed)
    }

    fn cite_hint(&self) -> String {
        if self.sentences() { format!("\n{CITE_HINT}") } else { String::new() }
    }

    // ── 书的块 ──

    fn book(&self) -> Result<&Book> {
        let _loading = lock(&self.0.loading);
        if let Some(book) = self.0.book.get() {
            return Ok(book);
        }
        let book = self.load()?;
        Ok(self.0.book.get_or_init(|| book))
    }

    fn get(&self, path: &str) -> Result<(u16, Vec<u8>)> {
        let (status, _, body) = (self.0.http)("GET", &format!("/api/v1/jobs/{}/reader/{path}", self.0.job_id), None, REGIONS_TIMEOUT)?;
        Ok((status, body))
    }

    fn load(&self) -> Result<Book> {
        let (status, body) = self.get("regions")?;
        if status != 200 {
            return Err(Error::input(format!("读不到这本书的内容（{}）", problem(status, &body)?)));
        }
        let payload = json(&body)?;
        let items = if payload.as_object().is_some() { payload.child("data")?.children("items")?.into_owned() } else { Vec::new() };
        let items: Vec<Value> = items.into_iter().filter(|item| item.as_object().is_some()).collect();
        let index = items.iter().enumerate().map(|(index, item)| (item_id(item), index)).collect();
        let spans = if self.sentences() { self.load_spans()? } else { HashMap::new() };
        Ok(Book { items, index, spans })
    }

    /// 取不到（后端太旧、出错）就不标句号。
    fn load_spans(&self) -> Result<HashMap<String, Value>> {
        let read = || -> Result<HashMap<String, Value>> {
            let (status, body) = self.get("sentences")?;
            let payload = if status == 200 { json(&body)? } else { Value::Null };
            if payload.as_object().is_none() {
                return Ok(HashMap::new());
            }
            let items = payload.child("data")?.child("items")?;
            let items = items.as_object().ok_or_else(|| Error::new("AttributeError", "items is not a dict"))?;
            Ok(items.iter().filter(|(_, spans)| spans.as_array().is_some()).map(|(id, spans)| (id.into(), spans.clone())).collect())
        };
        read().or_else(|error| if error.is_os() || error.is_value() { Ok(HashMap::new()) } else { Err(error) })
    }

    fn page_count(&self) -> Result<i64> {
        let pages: Result<Vec<i64>> = self.book()?.items.iter().map(source_page).collect();
        Ok(pages?.into_iter().max().unwrap_or(0))
    }

    fn heading_before(&self, index: usize) -> Result<Option<&Value>> {
        Ok(self.book()?.items[..=index].iter().rev().find(|item| is_heading(item)))
    }

    /// 一页里要读的块：页眉、页脚、页码不算。
    fn page_blocks(&self, page: i64) -> Result<Vec<usize>> {
        let mut out = Vec::new();
        for (index, item) in self.book()?.items.iter().enumerate() {
            if source_page(item)? == page && !is_skipped(item) {
                out.push(index);
            }
        }
        Ok(out)
    }

    fn block_lines(&self, item: &Value, side: &str, seen: &mut HashSet<String>, limit: usize, marker: &str) -> Result<Vec<String>> {
        let kind = kind(item)?;
        let mut lines = vec![format!("{marker}[{}] {kind}", item_id(item))];
        let filled = |text: &str, empty: &str| Some(clip(text, limit)).filter(|text| !text.is_empty()).unwrap_or(empty.into());
        if side != "translated" {
            let mut source = source_text(item)?;
            // 这几种整块引，不标句号
            if let Some(spans) = self.book()?.spans.get(&item_id(item)).filter(|_| !matches!(&*kind, "公式" | "表格" | "图" | "代码")) {
                source = number_sentences(source, spans)?;
            }
            lines.push(format!("原文：{}", filled(&source, "（无文字）")));
        }
        if side != "source" {
            lines.push(format!("译文：{}", filled(&translated_text(item, seen)?, "（没有译文）")));
        }
        Ok(lines)
    }

    fn page_text(&self, page: i64, side: &str, budget: usize) -> Result<(String, usize)> {
        let items = &self.book()?.items;
        let blocks = self.page_blocks(page)?;
        let mut seen = HashSet::new();
        let mut lines = Vec::new();
        for index in &blocks {
            lines.push(String::new());
            lines.extend(self.block_lines(&items[*index], side, &mut seen, MAX_ANCHOR_CHARS, "")?);
        }
        let text = lines.join("\n");
        let text = strip(&text);
        let cut = if longer(text, budget) { "\n……（这一页后面截掉了）" } else { "" };
        Ok((format!("{}{cut}", prefix(text, budget)), blocks.len()))
    }

    /// 提问的那一块和同页前后几块，加所在的节。`whole`：连提问的那一块；不然前端已经附了，只给前后。
    fn around(&self, index: usize, info: &mut Info, whole: bool) -> Result<String> {
        let (neighbors, chars) = if whole { (NEIGHBOR_BLOCKS, MAX_NEIGHBOR_CHARS) } else { (BACKGROUND_NEIGHBORS, MAX_BACKGROUND_BLOCK_CHARS) };
        let items = &self.book()?.items;
        let page = source_page(&items[index])?;
        let same_page = self.page_blocks(page)?;
        let at = same_page.iter().position(|position| *position == index).unwrap_or(0);
        let mut window: Vec<usize> = same_page.iter().copied().skip(at.saturating_sub(neighbors)).take(at.min(neighbors) + neighbors + 1).collect();
        if window.is_empty() {
            window.push(index);
        }
        if !whole {
            window.retain(|position| *position != index);
        }
        let heading = self.heading_before(index)?;
        let mut place = format!("第 {page} 页");
        if let Some(heading) = heading {
            place += &format!("，所在的节：{}（第 {} 页）", clip(&source_text(heading)?, 120), source_page(heading)?);
        }
        if window.is_empty() {
            return Ok(if heading.is_some() { format!("{place}。") } else { String::new() });
        }
        let note = if whole { "▶ 是提问的那一块，前后是同一页的块：" } else { "提问那一块的前后（同一页）：" };
        let mut lines = vec![format!("{place}。{note}")];
        let mut seen = HashSet::new();
        for position in &window {
            let (limit, marker) = if *position == index { (MAX_ANCHOR_CHARS, "▶ ") } else { (chars, "") };
            lines.push(String::new());
            lines.extend(self.block_lines(&items[*position], "both", &mut seen, limit, marker)?);
        }
        info.pages.push(page);
        info.blocks += window.len();
        info.item_id = Some(items[index]["item_id"].clone());
        Ok(lines.join("\n"))
    }

    fn build_overview(&self) -> Result<String> {
        let items = &self.book()?.items;
        let count = self.page_count()?;
        if items.is_empty() {
            return Ok(String::new());
        }
        let mut headings = Vec::new();
        for item in items.iter().filter(|item| is_heading(item)) {
            if !source_text(item)?.is_empty() {
                headings.push(item);
            }
        }
        if headings.len() > MAX_OVERVIEW_ENTRIES {
            headings.retain(|item| level(item) <= 2);
        }
        if headings.len() > MAX_OVERVIEW_ENTRIES && headings.iter().any(|item| level(item) <= 1) {
            headings.retain(|item| level(item) <= 1);
        }
        let mut lines = vec![format!("用户正在读的书共 {count} 页（页码是原文 PDF 的页码）。")];
        if !headings.is_empty() {
            lines.push("目录（标题 ｜ 译文 —— 第几页）：".into());
        }
        for item in headings {
            let source = clip(&source_text(item)?, 90);
            let translated = clip(&translated_text(item, &mut HashSet::new())?, 60);
            let translated = if translated.is_empty() || translated == source { String::new() } else { format!(" ｜ {translated}") };
            let indent = "  ".repeat(level(item).min(3) as usize - 1);
            lines.push(format!("{indent}- {source}{translated} —— 第 {} 页", source_page(item)?));
        }
        let text = lines.join("\n");
        let cut = if longer(&text, MAX_OVERVIEW_CHARS) { "\n……（目录太长，后面略）" } else { "" };
        Ok(format!("{}{cut}", prefix(&text, MAX_OVERVIEW_CHARS)))
    }

    // ── 工具 ──

    fn read_pages(&self, pages: &[i64], side: &str) -> Result<ToolResult> {
        if !matches!(side, "both" | "source" | "translated") {
            return Err(Error::input("side 要是 both、source 或 translated"));
        }
        let count = self.page_count()?;
        for page in pages {
            if count == 0 {
                return Err(Error::input("这本书还没有识别出文字（没有可读的块），可以用 view_page 看图。"));
            }
            if *page > count {
                return Err(Error::input(format!("没有第 {page} 页：这本书有文字的页是 1–{count}。")));
            }
        }
        let budget = MAX_PAGE_CHARS.min(MAX_READ_CHARS / pages.len());
        let (mut parts, mut counts) = (Vec::new(), Vec::new());
        for page in pages {
            let (text, count) = self.page_text(*page, side, budget)?;
            let text = if text.is_empty() { "没有文字块（可能是整页图片或空白页），要看可以用 view_page。" } else { &text };
            parts.push(format!("=== 第 {page} 页（{count} 块）===\n{text}"));
            counts.push(format!("第 {page} 页 {count} 块"));
        }
        Ok(ToolResult::ok(parts.join("\n\n"), counts.join("，")))
    }

    fn search_book(&self, query: &str, limit: &Value) -> Result<ToolResult> {
        let terms: Vec<String> = words(query).map(casefold).collect();
        if terms.is_empty() {
            return Err(Error::input("query 不能是空的"));
        }
        let limit = match limit {
            Value::Null => DEFAULT_SEARCH_LIMIT,
            limit => py::int(limit).map_or(DEFAULT_SEARCH_LIMIT, |limit| match limit {
                Value::BigInt(digits) if digits.starts_with('-') => 1,
                limit => limit.as_i64().unwrap_or(i64::MAX).clamp(1, MAX_SEARCH_LIMIT),
            }),
        } as usize;
        let has_all = |text: &str| {
            let text = casefold(text);
            terms.iter().all(|term| text.contains(&**term))
        };
        let mut hits = Vec::new();
        for (index, item) in self.book()?.items.iter().enumerate().filter(|(_, item)| !is_skipped(item)) {
            let source = source_text(item)?;
            let own = translated_text(item, &mut HashSet::new())?;
            // 跨块的段落也按整段的译文找：词可能落在同段的别的块里
            let whole = item.child("translated")?.trimmed("text")?;
            if has_all(&format!("{source}\n{own}\n{whole}")) {
                let translated = if has_all(&own) || whole.is_empty() { own } else { whole };
                hits.push((index, item, source, translated));
            }
        }
        let short = clip(query, 40);
        if hits.is_empty() {
            let text = format!("没找到「{query}」。可以换原文或译文的说法再找一次，或者照目录读那几页。");
            return Ok(ToolResult::ok(text, format!("「{short}」没找到")));
        }
        let pages: BTreeSet<i64> = hits.iter().map(|(_, item, _, _)| source_page(item)).collect::<Result<_>>()?;
        let more = if hits.len() > limit { format!("，列前 {limit} 处") } else { String::new() };
        let mut lines = vec![format!("「{query}」找到 {} 处（{} 页）{more}：", hits.len(), pages.len())];
        let mut size = lines[0].chars().count();
        let mut shown = 0;
        for (index, item, source, translated) in hits.iter().take(limit) {
            let section = match self.heading_before(*index)?.filter(|heading| !std::ptr::eq(*heading, *item)) {
                Some(heading) => format!("，{}", clip(&source_text(heading)?, 80)),
                None => String::new(),
            };
            let mut block = format!("\n第 {} 页{section} [{}] {}", source_page(item)?, item_id(item), kind(item)?);
            if !source.is_empty() {
                block += &format!("\n原文：{}", window(source, &terms, HIT_SOURCE_CHARS));
            }
            if !translated.is_empty() {
                block += &format!("\n译文：{}", window(translated, &terms, HIT_TRANSLATED_CHARS));
            }
            size += block.chars().count();
            if size > MAX_SEARCH_CHARS && shown > 0 {
                break;
            }
            lines.push(block);
            shown += 1;
        }
        if hits.len() > shown {
            let first: Vec<String> = pages.iter().take(80).map(i64::to_string).collect();
            lines.push(format!("\n全部命中的页：{}{}", first.join(", "), if pages.len() > 80 { " ……" } else { "" }));
        }
        Ok(ToolResult::ok(lines.join("\n"), format!("「{short}」{} 处，{} 页", hits.len(), pages.len())))
    }

    fn view_page(&self, page: i64, side: &str) -> Result<ToolResult> {
        if !matches!(side, "source" | "translated") {
            return Err(Error::input("side 要是 source（原文页）或 translated（译文页）"));
        }
        let mut label = format!("第 {page} 页{}", if side == "translated" { "译文" } else { "原文" });
        let (owner, number) = if side == "source" && !self.0.document_id.is_empty() {
            (format!("documents/{}", self.0.document_id), page)
        } else {
            if side == "source" {
                label = format!("第 {page} 页译文（这本书的原文页图取不到）");
            }
            (format!("jobs/{}", self.0.job_id), self.translated_page(page)?)
        };
        let path = format!("/api/v1/{owner}/files/pages/{number}.jpg?width={PAGE_IMAGE_WIDTH}");
        let (status, content_type, body) = (self.0.http)("GET", &path, None, IMAGE_TIMEOUT)?;
        if status != 200 {
            return Ok(ToolResult::error(format!("取不到{label}的图：{}{}", problem(status, &body)?, not_ready(&body))));
        }
        let mime = image_mime(&content_type, "image/jpeg");
        if !mime.starts_with("image/") {
            return Ok(ToolResult::error(format!("取不到{label}的图：后端回的不是图片（{mime}）")));
        }
        let size = body.len() / 1024;
        if body.len() > MAX_IMAGE_BYTES {
            return Ok(ToolResult::error(format!("{label}的图太大（{size} KB），没有给你看；用 read_pages 读文字。")));
        }
        let mut result = ToolResult::ok(format!("{label}的图（宽 {PAGE_IMAGE_WIDTH} 像素）。"), format!("{label}的图，{size} KB"));
        result.images.push((mime, base64(&body)));
        Ok(result)
    }

    /// 译文页按任务自己的页号取：只翻了部分页的任务和原文页码不一样。
    fn translated_page(&self, page: i64) -> Result<i64> {
        let book = match self.book() {
            Ok(book) => book,
            Err(error) if error.is_os() || error.is_value() => return Ok(page),
            Err(error) => return Err(error),
        };
        for item in &book.items {
            if source_page(item)? == page {
                if let Some(number) = int(item.child("translated")?.field("page")?).filter(|number| *number >= 1) {
                    return Ok(number);
                }
            }
        }
        Ok(page)
    }

    fn dispatch(&self, name: &str, arguments: &Value) -> Result<ToolResult> {
        let side = |default: &str| -> Result<String> {
            let side = arguments.text("side")?;
            Ok(if side.is_empty() { default.into() } else { side.into_owned() })
        };
        match name {
            "read_pages" | "read_page" => self.read_pages(&wanted_pages(arguments)?, &side("both")?),
            "search_book" => self.search_book(&arguments.text("query")?, arguments.field("limit")?),
            "view_page" => self.view_page(page_number(arguments.field("page")?)?, &side("source")?),
            _ => Ok(ToolResult::error(format!("没有工具 {name}；能用的是 read_pages、search_book、view_page。"))),
        }
    }

    fn wait_warm(&self) -> bool {
        let (done, changed) = &self.0.warmed;
        let done = lock(done);
        *changed.wait_timeout_while(done, BACKGROUND_WAIT, |done| !*done).unwrap_or_else(PoisonError::into_inner).0
    }
}

#[derive(Default)]
struct Info {
    pages: Vec<i64>,
    blocks: usize,
    item_id: Option<Value>,
    image: Option<i64>,
}

impl From<Info> for Object {
    fn from(info: Info) -> Self {
        let mut out = Object::new();
        out.insert("pages", info.pages);
        out.insert("blocks", info.blocks);
        info.item_id.map(|id| out.insert("item_id", id));
        info.image.map(|page| out.insert("images", vec![page]));
        out
    }
}

impl Tools for BookTools {
    fn specs(&self) -> Vec<Value> {
        specs("book")
    }

    fn describe(&self, name: &str, arguments: &Value) -> Result<(String, String)> {
        let kind = match name {
            "read_pages" => "read",
            "search_book" => "search",
            "view_page" => "fetch",
            _ => "other",
        };
        Ok((tool_title(name, arguments)?, kind.into()))
    }

    fn run(&self, name: &str, arguments: &Value) -> Result<ToolResult> {
        self.dispatch(name, arguments).or_else(|error| match error {
            error if error.kind == "ToolInputError" => Ok(ToolResult::error(error.message)),
            error if error.is_os() => Ok(ToolResult::error(format!("连不上 RetainPDF 后端：{error}"))),
            error if error.is_value() => Ok(ToolResult::error(format!("后端回的数据读不懂：{error}"))),
            error => Err(error),
        })
    }

    fn warm(&self) {
        self.0.warming.store(true, Ordering::SeqCst);
        // 取不到就算了，用到时再报
        let _ = self.book();
        *lock(&self.0.warmed.0) = true;
        self.0.warmed.1.notify_all();
    }

    fn carries_text(&self, texts: &[String], meta: &Value) -> Result<bool> {
        if let Some(anchor) = meta_anchor(meta)? {
            for key in ["selection", "source_text", "translated_text", "sourceText", "translatedText"] {
                if !anchor.trimmed(key)?.is_empty() {
                    return Ok(true);
                }
            }
        }
        Ok(TEXT_MARKERS.iter().any(|marker| texts.iter().any(|text| text.contains(marker))))
    }

    fn background(&self, texts: &[String], meta: &Value) -> Result<Option<Prefetch>> {
        if self.0.book.get().is_none() {
            if !self.0.warming.swap(true, Ordering::SeqCst) {
                let book = self.clone();
                std::thread::spawn(move || book.warm());
            }
            if !self.wait_warm() || self.0.book.get().is_none() {
                return Ok(None);
            }
        }
        let anchor = find_anchor(texts, meta, &self.0.job_id)?;
        let (mut sections, mut info) = (Vec::new(), Info::default());
        if let Some(index) = anchor.as_ref().and_then(|anchor| self.book().ok()?.index.get(&anchor.item_id)) {
            sections.push(self.around(*index, &mut info, false)?);
        }
        for page in mentioned_pages(texts, anchor.as_ref())? {
            let (text, count) = self.page_text(page, "both", MAX_BACKGROUND_PAGE_CHARS)?;
            if count > 0 {
                sections.push(format!("第 {page} 页（问题里说到的）：\n{text}"));
                info.pages.push(page);
                info.blocks += count;
            }
        }
        sections.retain(|section| !section.is_empty());
        Ok((!sections.is_empty()).then(|| Prefetch {
            text: format!(
                "【RetainPDF 从书里取的背景（自动附上，页码是原文页码）】\n{}{}\n【背景到此为止】",
                sections.join("\n\n"),
                self.cite_hint()
            ),
            images: Vec::new(),
            info: info.into(),
        }))
    }

    fn overview(&self) -> String {
        if let Some(overview) = self.0.overview.get() {
            return overview.clone();
        }
        // 后端没开也照常回答，工具到时候报错
        match self.build_overview() {
            Ok(overview) => self.0.overview.get_or_init(|| overview).clone(),
            Err(_) => String::new(),
        }
    }

    fn prefetch(&self, texts: &[String], meta: &Value) -> Result<Option<Prefetch>> {
        let anchor = find_anchor(texts, meta, &self.0.job_id)?;
        let mentioned = mentioned_pages(texts, anchor.as_ref())?;
        if anchor.is_none() && mentioned.is_empty() {
            return Ok(None);
        }
        let book = match self.book() {
            Ok(book) => book,
            Err(error) if error.is_os() || error.is_value() => return Ok(None),
            Err(error) => return Err(error),
        };
        let (mut sections, mut info, mut images) = (Vec::new(), Info::default(), Vec::new());
        let mut empty = None;
        if let Some(anchor) = &anchor {
            if let Some(index) = book.index.get(&anchor.item_id) {
                sections.push(self.around(*index, &mut info, true)?);
            } else if anchor.page >= 1 {
                let page = anchor.page;
                let (text, count) = self.page_text(page, "both", MAX_PREFETCH_PAGE_CHARS)?;
                info.pages.push(page);
                info.blocks += count;
                if count > 0 {
                    sections.push(format!("第 {page} 页（提问的那一页）：\n{text}"));
                } else {
                    empty = Some(page);
                }
            }
        }
        let last = self.page_count()?;
        for page in mentioned {
            let (text, count) = self.page_text(page, "both", MAX_PREFETCH_PAGE_CHARS)?;
            info.pages.push(page);
            info.blocks += count;
            if count > 0 {
                sections.push(format!("第 {page} 页（问题里说到的）：\n{text}"));
            } else if page <= last || last == 0 {
                empty = empty.or(Some(page));
            }
        }
        if let Some(page) = empty {
            let result = self.view_page(page, "source")?;
            if !result.is_error {
                images = result.images;
                sections.push(format!("第 {page} 页没有文字层（扫描页、整页图），附上这一页的原文图。"));
                info.image = Some(page);
            }
        }
        sections.retain(|section| !section.is_empty());
        Ok((!sections.is_empty()).then(|| Prefetch {
            text: format!(
                "【RetainPDF 从书里取的上下文（自动附上，页码是原文页码）】\n{}{}\n【上下文到此为止】",
                sections.join("\n\n"),
                self.cite_hint()
            ),
            images,
            info: info.into(),
        }))
    }
}

/// 给用户看的工具卡片标题。
fn tool_title(name: &str, arguments: &Value) -> Result<String> {
    Ok(match name {
        "read_pages" => {
            let pages = match arguments.field("pages")? {
                Value::Array(pages) => pages.as_slice(),
                _ => std::slice::from_ref(arguments.field("page")?),
            };
            let pages: Vec<_> = pages.iter().take(MAX_READ_PAGES).map(py::str).collect();
            format!("读第 {} 页", pages.join("、"))
        }
        "search_book" => format!("在书里找「{}」", prefix(&arguments.text("query")?, 40)),
        "view_page" => {
            let side = if arguments.field("side")?.as_str() == Some("translated") { "译文" } else { "原文" };
            format!("看第 {} 页的{side}图", py::str(arguments.field("page")?))
        }
        _ => name.into(),
    })
}

pub(crate) fn not_ready(body: &[u8]) -> &'static str {
    if body.windows(9).any(|part| part == b"not_ready") { "（这一页还没排好，或这个任务没有译文 PDF）" } else { "" }
}

pub(crate) fn image_mime(content_type: &str, fallback: &str) -> String {
    let mime = strip(content_type.split(';').next().unwrap_or("")).to_lowercase();
    if mime.is_empty() { fallback.into() } else { mime }
}

// ── 参数和提问的位置 ────────────────────────────────────────────────────────

fn page_number(value: &Value) -> Result<i64> {
    let number = match value {
        Value::String(text) if is_digits(strip(text)) => strict_int(&py::int(&strip(text).into())?),
        value => strict_int(value),
    };
    number.filter(|page| *page >= 1).ok_or_else(|| Error::input("页码要是从 1 开始的整数"))
}

fn wanted_pages(arguments: &Value) -> Result<Vec<i64>> {
    let raw = match (arguments.field("pages")?, arguments.find("page")?) {
        (Value::Null, Some(page)) => std::slice::from_ref(page),
        (Value::Array(pages), _) => pages,
        (pages @ (Value::Bool(_) | Value::Int(_) | Value::BigInt(_) | Value::String(_)), _) => std::slice::from_ref(pages),
        _ => &[],
    };
    if raw.is_empty() {
        return Err(Error::input("pages 要是页码列表，比如 [5] 或 [5, 6]"));
    }
    let mut pages = Vec::new();
    for value in raw {
        let page = page_number(value)?;
        if !pages.contains(&page) {
            pages.push(page);
        }
    }
    if pages.len() > MAX_READ_PAGES {
        return Err(Error::input(format!("一次最多读 {MAX_READ_PAGES} 页")));
    }
    Ok(pages)
}

/// 提问的位置；不知道是哪一块时 `item_id` 是空串。
struct Anchor {
    page: i64,
    item_id: String,
}

fn meta_anchor(meta: &Value) -> Result<Option<&Value>> {
    if meta.as_object().is_none() {
        return Ok(None);
    }
    Ok(Some(meta.child("retainpdf")?.field("anchor")?).filter(|anchor| anchor.as_object().is_some()))
}

/// 前端写在第一问前面的出处，最后一行是「（RetainPDF 任务 <任务>，块 <块>，第 <页> 页）」。
fn marker() -> &'static retainpdf_regex::Regex {
    regex!(r"（RetainPDF 任务 ([A-Za-z0-9_.:-]+)(?:，块 ([A-Za-z0-9_.:-]+))?，第 (\d{1,5}) 页）")
}

fn number(digits: &str) -> i64 {
    py::int(&digits.into()).ok().and_then(|value| value.as_i64()).unwrap_or(0)
}

fn find_anchor(texts: &[String], meta: &Value, job_id: &str) -> Result<Option<Anchor>> {
    if let Some(anchor) = meta_anchor(meta)? {
        if let Some(page) = strict_int(&anchor["page"]).filter(|page| *page >= 1) {
            let id = if py::truthy(&anchor["item_id"]) { &anchor["item_id"] } else { &anchor["itemId"] };
            return Ok(Some(Anchor { page, item_id: id.as_str().filter(|id| is_id(id)).unwrap_or_default().into() }));
        }
    }
    for text in texts {
        if let Some(found) = marker().search(text)? {
            // 别的书的出处（换了书还在同一个会话里）：块号不认，页码照用
            let item_id = found.group(2).filter(|_| found.group(1) == Some(job_id)).unwrap_or_default().into();
            return Ok(Some(Anchor { page: number(found.group(3).unwrap_or_default()), item_id }));
        }
    }
    Ok(None)
}

/// 问题（最后一段字）里写的「第 N 页」，不算提问的那一页。
fn mentioned_pages(texts: &[String], anchor: Option<&Anchor>) -> Result<Vec<i64>> {
    let question = marker().sub("", texts.last().map_or("", String::as_str))?;
    let mut pages = Vec::new();
    for found in regex!(r"第\s*(\d{1,5})\s*页|\bpages?\s*(\d{1,5})\b|\bp\.\s*(\d{1,5})\b", Flags::IGNORECASE).finditer(&question) {
        let found = found?;
        let page = number((1..=3).find_map(|group| found.group(group)).unwrap_or_default());
        if page >= 1 && !pages.contains(&page) && anchor.is_none_or(|anchor| anchor.page != page) {
            pages.push(page);
        }
    }
    pages.truncate(MAX_MENTIONED_PAGES);
    Ok(pages)
}

// ── 一块 ────────────────────────────────────────────────────────────────────

fn item_id(item: &Value) -> String {
    py::str(&item["item_id"]).into_owned()
}

fn sub_type(item: &Value) -> &str {
    item["sub_type"].as_str().unwrap_or_default()
}

fn is_skipped(item: &Value) -> bool {
    matches!(sub_type(item), "header" | "footer" | "page_header" | "page_footer" | "page_number")
}

fn source_page(item: &Value) -> Result<i64> {
    Ok(int(item.child("source")?.field("page")?).unwrap_or(0))
}

fn source_text(item: &Value) -> Result<String> {
    Ok(item.child("source")?.trimmed("text")?)
}

fn is_heading(item: &Value) -> bool {
    matches!(sub_type(item), "title" | "heading") || py::is_int(&item["heading_level"])
}

fn level(item: &Value) -> i64 {
    match int(&item["heading_level"]) {
        Some(level) if level >= 1 => level.min(6),
        _ if sub_type(item) == "title" => 1,
        _ => 2,
    }
}

fn kind(item: &Value) -> Result<String> {
    if matches!(sub_type(item), "title" | "heading") {
        return Ok(format!("标题（{} 级）", level(item)));
    }
    let name = |kind: &str| {
        Some(match kind {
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
    Ok(name(sub_type(item)).or(name(&item.text("region_type")?)).unwrap_or("正文").into())
}

/// 两句以上时每句前面标 ⟨n⟩；位置和字对不上（书刚改过）就不标。
fn number_sentences(text: String, spans: &Value) -> Result<String> {
    let spans = spans.as_array().unwrap_or_default();
    if spans.len() < 2 {
        return Ok(text);
    }
    let mut places: Vec<usize> = text.char_indices().map(|(at, _)| at).collect();
    places.push(text.len());
    let mut out = String::with_capacity(text.len());
    let mut cursor = 0;
    for (index, span) in spans.iter().enumerate() {
        let place = |at: usize| -> Result<i64> { Ok(py::int(&py::item(span, at)?)?.as_i64().unwrap_or(i64::MAX)) };
        let (start, end) = (place(0)?, place(1)?);
        if !(cursor <= start && start <= end && end < places.len() as i64) {
            return Ok(text);
        }
        let slice = |from: i64, to: i64| &text[places[from as usize]..places[to as usize]];
        out += &format!("{}⟨{}⟩{}", slice(cursor, start), index + 1, slice(start, end));
        cursor = end;
    }
    Ok(out + &text[places[cursor as usize]..])
}

/// 跨块的段落 `translated.text` 是整段的：有本块那份就用本块的，没有就整段只在第一块给一次。
fn translated_text(item: &Value, seen: &mut HashSet<String>) -> Result<String> {
    if let Some(own) = item["translated_block_text"].as_str().map(strip).filter(|own| !own.is_empty()) {
        return Ok(own.into());
    }
    let text = item.child("translated")?.trimmed("text")?;
    if let Some(group) = item["continuation_group_id"].as_str().filter(|group| !text.is_empty() && !group.is_empty()) {
        if !seen.insert(group.into()) {
            return Ok("（和上一块是同一段，译文见上）".into());
        }
    }
    Ok(text)
}

/// 不长就给整块；长的取命中处前后共 `size` 字。
fn window(text: &str, terms: &[String], size: usize) -> String {
    let flat = squeeze(text);
    let count = flat.chars().count();
    if count <= size {
        return flat;
    }
    let lowered = casefold(&flat);
    let at = terms.iter().filter_map(|term| lowered.find(&**term)).min().map_or(0, |at| lowered[..at].chars().count());
    let start = at.saturating_sub(size / 3).min(count - size);
    let part: String = flat.chars().skip(start).take(size).collect();
    let end = start + size;
    format!("{}{part}{}", if start > 0 { "…" } else { "" }, if end < count { "…" } else { "" })
}
