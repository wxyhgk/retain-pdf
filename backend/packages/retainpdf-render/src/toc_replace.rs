//! 目录换标题：目录页不重排，只把每条标题的字换成译文，章号、点线、页码、页眉都留在原图上。
//! 符号表条目（`symbol_entry`）走同一套，换的是说明，符号和单位留着。
//!
//! 排版前 [`plan`] 逐页定好每条译文写在哪几行、多大字号，在这一页的副本上真擦一遍、检查有没有擦坏；擦坏的条目
//! 保留原文，整页都不行就退回重排。定好的页，目录条目在正文排版里当保留原文；正文排完，[`Plan::apply`] 在译文 PDF
//! 上照计划擦字、写字。
//!
//! 规则：译文写在原标题首字的位置、原基线上，常规体、黑色；每行只到右边留下来的字前 0.3 个字。多行标题按原来每行的
//! 宽度比例切成同样几行，译文太短就整条放在页码那一行。放不下缩字号，最多缩到 0.8 倍，还放不下保留原文。

mod pixels;
mod text;

use std::collections::{BTreeMap, BTreeSet, HashMap, HashSet};
use std::path::Path;

use retainpdf_font::Font;
use retainpdf_json::{object, Object, Value};
use retainpdf_pdf::{Document, Erase, Ref, Sheet, Text};
use retainpdf_py::{is_digits, round, str_or_empty, truthy};

use crate::item_text::translation;
use crate::page::is_kept;
use crate::parallel;
use crate::rect::Rect;
use pixels::Pixels;
use text::{description_translation, fits, has_cjk, has_markup, meaningful, place, split_by_lines, squash, title_translation, visible_count, width};

const ENTRY: &str = "toc_entry";
const PAGE_LABEL: &str = "toc_page_label";
const SYMBOL: &str = "symbol_entry";

const MIN_SCALE: f64 = 0.8;
const SCALE_STEP: f64 = 0.02;
/// 译文离右边留下来的字至少这么多个字宽。
const RIGHT_GAP: f64 = 0.3;
const TRIAL_ROUNDS: usize = 3;
/// 标题框里墨迹超过这么多算没擦干净（下划线这类细线不到 2%）。
const RESIDUAL_INK: f64 = 0.03;
/// 扫描件盖的框外沿一圈多宽、墨迹超过多少算字没盖全。
const RING: f64 = 1.2;
const RING_INK: f64 = 0.08;
/// 盖住一个字的这么多算压到它。
const COVER_HIT: f64 = 0.2;
/// 擦前擦后找同一个字，位置差这么多以内算同一个。
const SAME_PLACE: f64 = 0.3;

const RESIDUAL: &str = "kept_erase_residual";
const COLLATERAL: &str = "kept_erase_collateral";
const DOES_NOT_FIT: &str = "kept_does_not_fit";

type Failed = Vec<(String, &'static str)>;

/// 页上的一个字。
#[derive(Clone)]
struct Glyph {
    c: char,
    bbox: Rect,
    base: f64,
    size: f64,
    invisible: bool,
}

impl Glyph {
    fn center(&self) -> (f64, f64) {
        ((self.bbox.x0 + self.bbox.x1) / 2.0, (self.bbox.y0 + self.bbox.y1) / 2.0)
    }

    /// 图上大概占的地方。看不见的识别层框底就是基线，图上的字还有下伸的部分。
    fn ink_box(&self) -> Rect {
        if self.invisible && self.size > 0.0 {
            return Rect::new(self.bbox.x0, self.base - 0.95 * self.size, self.bbox.x1, self.base + 0.28 * self.size);
        }
        self.bbox
    }

    fn mark(&self) -> Mark {
        (self.c, self.bbox.x0, self.base)
    }
}

/// 哪个字、在哪。
type Mark = (char, f64, f64);

struct Marks(HashMap<char, Vec<(f64, f64)>>);

impl Marks {
    fn new(marks: impl Iterator<Item = Mark>) -> Self {
        let mut all: HashMap<char, Vec<(f64, f64)>> = HashMap::new();
        marks.for_each(|(c, x, base)| all.entry(c).or_default().push((x, base)));
        Self(all)
    }

    fn has(&self, (c, x, base): Mark) -> bool {
        self.0.get(&c).is_some_and(|places| places.iter().any(|place| (place.0 - x).abs() < SAME_PLACE && (place.1 - base).abs() < SAME_PLACE))
    }
}

/// 页上看得见内容的字（空格不要）。
fn glyphs(document: &Document, page: Ref) -> retainpdf_pdf::Result<Vec<Glyph>> {
    let text = document.text_page(page)?;
    let spans = text.blocks.iter().flat_map(|block| &block.lines).flat_map(|line| &line.spans);
    let glyphs = spans.flat_map(|span| {
        span.chars.iter().map(|char| {
            let [x0, y0, x1, y1] = char.bbox;
            Glyph { c: char.c, bbox: Rect { x0, y0, x1, y1 }, base: char.origin.1, size: span.size, invisible: char.invisible }
        })
    });
    Ok(glyphs.filter(|glyph| !glyph.c.is_whitespace()).collect())
}

fn within<'g>(glyphs: &'g [Glyph], area: &Rect) -> Vec<&'g Glyph> {
    let area = area.pad(0.5, 1.0);
    let is_inside = |(x, y): (f64, f64)| area.x0 <= x && x <= area.x1 && area.y0 <= y && y <= area.y1;
    let mut found: Vec<&Glyph> = glyphs.iter().filter(|glyph| is_inside(glyph.center())).collect();
    found.sort_by(|a, b| a.bbox.x0.total_cmp(&b.bbox.x0));
    found
}

fn median(values: impl Iterator<Item = f64>) -> Option<f64> {
    let mut values: Vec<f64> = values.collect();
    values.sort_by(f64::total_cmp);
    let half = values.len() / 2;
    match values.len() {
        0 => None,
        count if count % 2 == 1 => Some(values[half]),
        _ => Some((values[half - 1] + values[half]) / 2.0),
    }
}

/// `rect` 盖住了 `glyph` 的几成。
fn covered(glyph: &Rect, rect: &Rect) -> f64 {
    let (width, height) = (glyph.x1.min(rect.x1) - glyph.x0.max(rect.x0), glyph.y1.min(rect.y1) - glyph.y0.max(rect.y0));
    let area = ((glyph.x1 - glyph.x0) * (glyph.y1 - glyph.y0)).max(1e-6);
    if width > 0.0 && height > 0.0 { width * height / area } else { 0.0 }
}

/// 写译文的一行。
#[derive(Debug, Clone)]
pub struct Line {
    pub text: String,
    pub x: f64,
    pub baseline: f64,
    pub size: f64,
    pub width: f64,
    /// 每个字画在哪个 x 上。
    pub chars: Vec<(f64, char)>,
}

impl Line {
    fn rect(&self) -> Rect {
        Rect { x0: self.x, y0: self.baseline - 0.88 * self.size, x1: self.x + self.width, y1: self.baseline + 0.12 * self.size }
    }

    /// 拆成几段连着画的字：中间多空了一点的地方另起一段。
    fn runs(&self, font: &Font) -> Vec<Text> {
        let mut runs: Vec<Text> = Vec::new();
        let mut expected = f64::NAN;
        for (x, c) in &self.chars {
            match runs.last_mut().filter(|_| (x - expected).abs() < 0.01) {
                Some(run) => run.text.push(*c),
                None => runs.push(Text { x: *x, baseline: self.baseline, size: self.size, text: c.to_string() }),
            }
            expected = x + width(*c, font, self.size);
        }
        runs.retain(|run| !run.text.trim().is_empty());
        runs
    }
}

/// 一条目录怎么换。
#[derive(Debug, Clone, Default)]
pub struct Entry {
    pub id: String,
    /// `placed`、`shrunk` 是换了，别的都是保留原文和原因。
    pub status: &'static str,
    pub size: f64,
    pub scale: f64,
    pub lines: Vec<Line>,
    /// 原标题每一行字占的地方。
    pub titles: Vec<Rect>,
    /// 扫描件：在图上盖住原标题的框和颜色。
    pub covers: Vec<(Rect, [f64; 3])>,
    role: &'static str,
    title: String,
    source_title: String,
    source_lines: usize,
    marks: Vec<Mark>,
    erased: Vec<[f64; 4]>,
    /// 章号、标签、页码、单位：不许盖到。
    protected: Vec<Rect>,
    /// 多行标题照原文分行，还是太短、整条放一行。
    split: Split,
    gap_before: Option<f64>,
    gap_after: Option<f64>,
    layer: String,
}

#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
enum Split {
    #[default]
    Single,
    ByLines,
    TooShort,
}

impl Entry {
    fn is_replaced(&self) -> bool {
        matches!(self.status, "placed" | "shrunk")
    }

    fn keep(&mut self, status: &'static str) {
        self.status = status;
        self.lines.clear();
        self.covers.clear();
    }
}

/// 一页怎么换。
#[derive(Debug, Clone, Default)]
pub struct PagePlan {
    pub entries: Vec<Entry>,
    /// 文字层看不见，字都在图上。
    pub is_scan: bool,
    held: HashSet<String>,
}

impl PagePlan {
    fn replaced(&self) -> impl Iterator<Item = &Entry> {
        self.entries.iter().filter(|entry| entry.is_replaced())
    }
}

#[derive(Debug, Default)]
pub struct Plan {
    pub pages: BTreeMap<usize, PagePlan>,
    /// 定不了、照旧重排的页和原因。
    pub reflowed: BTreeMap<usize, String>,
    font: Option<Font>,
    font_name: String,
}

/// 在译文 PDF 上换完的一页，阅读页的版面跟着补。
#[derive(Debug)]
pub struct Placement {
    pub page: usize,
    pub entries: Vec<Entry>,
}

fn role(item: &Value) -> &'static str {
    let role = str_or_empty(&item["structure_role"]);
    [ENTRY, PAGE_LABEL, SYMBOL].into_iter().find(|known| role.trim().eq_ignore_ascii_case(known)).unwrap_or("")
}

/// 块号统一成四位：识别结果里是四位，译文文件里是三位。
fn block_id(value: &Value) -> String {
    let id = str_or_empty(value);
    let numbered = id.split_once("-b").filter(|(_, number)| is_digits(number)).and_then(|(page, number)| Some(format!("{page}-b{:04}", number.parse::<u64>().ok()?)));
    numbered.unwrap_or_else(|| id.into_owned())
}

/// 译文块在识别结果里对应的那一块：先按块号，再按它是本页第几块。
fn source_block<'v>(blocks: &'v [Value], item: &Value) -> Option<&'v Value> {
    let id = block_id(&item["item_id"]);
    let by_id = blocks.iter().rev().find(|block| !role(block).is_empty() && block_id(&block["block_id"]) == id);
    by_id.or_else(|| {
        let at = usize::try_from(item["block_idx"].as_i64()?).ok()?;
        blocks.get(at).filter(|block| !role(block).is_empty() && role(block) == role(item))
    })
}

/// 归一化时记下的条目信息，识别结果里的优先。
struct Notes<'v>([&'v Value; 2]);

impl<'v> Notes<'v> {
    fn new(item: &'v Value, block: Option<&'v Value>) -> Self {
        Self([block.map_or(&Value::Null, |block| &block["metadata"]), &item["metadata"]])
    }

    fn get(&self, key: &str) -> &'v Value {
        self.0.iter().find_map(|notes| notes.as_object()?.get(key)).unwrap_or(&Value::Null)
    }

    fn text(&self, key: &str) -> String {
        str_or_empty(self.get(key)).trim().to_owned()
    }

    fn list(&self, key: &str) -> &'v [Value] {
        self.get(key).as_array().unwrap_or_default()
    }
}

fn rect(value: &Value) -> Option<Rect> {
    let sides: Vec<f64> = value.as_array()?.iter().map(Value::as_f64).collect::<Option<_>>()?;
    let [x0, y0, x1, y1] = sides[..] else { return None };
    Some(Rect { x0, y0, x1, y1 })
}

/// 原标题（符号表是说明）的一行：框、基线、字号。
struct SourceLine {
    bbox: Rect,
    baseline: f64,
    size: f64,
}

/// 一条目录换字要用的。
struct Fields {
    lines: Vec<SourceLine>,
    source_title: String,
    protected: Vec<Rect>,
    page_box: Option<Rect>,
    /// 不翻的。
    is_kept: bool,
    layer: String,
    /// 右边没有留下来的字时写到哪。
    right: Option<f64>,
}

fn fields(is_symbol: bool, notes: &Notes<'_>) -> Fields {
    let boxes = |keys: &[&str]| keys.iter().filter_map(|key| rect(notes.get(key))).collect::<Vec<_>>();
    let positive = |value: &Value| value.as_f64().filter(|value| *value > 0.0);
    let line = |line: &Value| Some(SourceLine { bbox: rect(&line["bbox"])?, baseline: positive(&line["baseline"]).unwrap_or(0.0), size: positive(&line["size"]).unwrap_or(0.0) });
    let lines = |key: &str| notes.list(key).iter().filter_map(line).collect();
    if is_symbol {
        let mut protected = boxes(&["symbol_entry_symbol_bbox", "symbol_entry_separator_bbox"]);
        protected.extend(["symbol_entry_unit_bboxes", "symbol_entry_formula_bboxes"].iter().flat_map(|key| notes.list(key)).filter_map(rect));
        return Fields {
            lines: lines("symbol_entry_description_lines"),
            source_title: str_or_empty(notes.get("symbol_entry_description")).into_owned(),
            protected,
            page_box: None,
            is_kept: truthy(notes.get("symbol_entry_keep_original")),
            layer: String::new(),
            right: positive(notes.get("symbol_entry_right_limit")),
        };
    }
    let mut protected = boxes(&["toc_entry_number_bbox", "toc_entry_label_bbox", "toc_entry_page_bbox"]);
    // 作者行留在原图上
    protected.extend(notes.list("toc_entry_author_lines").iter().filter_map(|line| rect(if line.as_object().is_some() { &line["bbox"] } else { line })));
    Fields {
        lines: lines("toc_entry_title_lines"),
        source_title: str_or_empty(notes.get("toc_entry_title")).into_owned(),
        protected,
        page_box: rect(notes.get("toc_entry_page_bbox")),
        is_kept: truthy(notes.get("toc_entry_keep_original")),
        layer: str_or_empty(notes.get("toc_entry_text_layer")).into_owned(),
        right: None,
    }
}

/// 译文能写在哪：起点、基线、写到哪、原来的字到哪、右边留下来的字从哪开始。
struct Slot {
    x: f64,
    baseline: f64,
    limit: f64,
    end: f64,
    next: Option<f64>,
}

/// 从原字号起一点点缩，找第一个放得下的。
fn shrink<T>(try_scale: impl Fn(f64) -> Option<T>) -> Option<(T, f64)> {
    let mut scale = 1.0;
    while scale >= MIN_SCALE - 1e-9 {
        if let Some(found) = try_scale(scale) {
            return Some((found, scale));
        }
        scale = round(scale - SCALE_STEP, 4);
    }
    None
}

struct Planner<'a> {
    document: &'a Document,
    page: Ref,
    font: &'a Font,
    glyphs: Vec<Glyph>,
}

impl Planner<'_> {
    /// 定这一条，和它每行标题的字。
    fn entry(&self, item: &Value, notes: &Notes<'_>) -> Result<(Entry, Vec<Vec<&Glyph>>), String> {
        let is_symbol = role(item) == SYMBOL;
        let fields = fields(is_symbol, notes);
        let mut entry = Entry {
            id: str_or_empty(&item["item_id"]).into_owned(),
            scale: 1.0,
            role: if is_symbol { SYMBOL } else { ENTRY },
            source_title: fields.source_title,
            source_lines: fields.lines.len(),
            protected: fields.protected,
            layer: fields.layer,
            ..Entry::default()
        };
        let kept = |mut entry: Entry, status| {
            entry.status = status;
            Ok((entry, Vec::new()))
        };
        if fields.is_kept {
            return kept(entry, "kept_original");
        }
        let rows: Vec<Vec<&Glyph>> = fields.lines.iter().map(|line| within(&self.glyphs, &line.bbox)).collect();
        let Some(first) = rows.iter().find(|row| !row.is_empty()) else { return kept(entry, "kept_no_title") };

        let raw = if is_kept(item).map_err(text_of)? { String::new() } else { translation(item).map_err(text_of)? };
        let title = if is_symbol {
            description_translation(&raw, &notes.text("symbol_entry_symbol"), &notes.text("symbol_entry_separator"), &notes.text("symbol_entry_unit"), &entry.source_title)
        } else {
            title_translation(&raw, &notes.text("toc_entry_number"), &notes.text("toc_entry_label"), &notes.text("toc_entry_page_label"), &entry.source_title)
        };
        let source_text = str_or_empty(&item["source_text"]);
        let known = if entry.source_title.is_empty() { &*source_text } else { &entry.source_title };
        let plain = meaningful(&title);
        entry.status = if title.is_empty() {
            "kept_no_translation"
        } else if plain == meaningful(&entry.source_title) || plain == meaningful(&source_text) || !has_cjk(&title) && !has_cjk(known) {
            // 一个中文字都没有的（人名、代码名）换上去也还是原文
            "kept_same_as_source"
        } else if has_markup(&title) {
            "kept_markup"
        } else if title.chars().any(|c| !c.is_whitespace() && self.font.glyph_for_char(c).is_none()) {
            "kept_missing_glyph"
        } else {
            ""
        };
        if !entry.status.is_empty() {
            return Ok((entry, rows));
        }

        let size = Some(fields.lines[0].size).filter(|size| *size > 0.0).or_else(|| median(first.iter().map(|glyph| glyph.size))).unwrap_or(0.0);
        let mut slots = Vec::new();
        for (line, row) in fields.lines.iter().zip(&rows) {
            let (Some(head), Some(tail)) = (row.first(), row.last()) else { continue };
            let baseline = if line.baseline > 0.0 { line.baseline } else { median(row.iter().map(|glyph| glyph.base)).unwrap_or(0.0) };
            let end = tail.bbox.x1;
            let is_mine = |glyph: &Glyph| row.iter().any(|mine| std::ptr::eq(*mine, glyph));
            let beside = self.glyphs.iter().filter(|glyph| (glyph.base - baseline).abs() < size * 0.5 && !is_mine(glyph)).map(|glyph| glyph.bbox.x0);
            // 章号、页码的框也算留下来的字：没有文字层的扫描件只有这些框
            let boxes = entry.protected.iter().filter(|bbox| bbox.y0 < baseline && bbox.y1 > baseline - 0.7 * size).map(|bbox| bbox.x0);
            let next = beside.chain(boxes).filter(|x| *x >= end - 0.01).min_by(f64::total_cmp);
            let edge = fields.right.or_else(|| rect(&item["bbox"]).map(|bbox| bbox.x1)).unwrap_or(self.document.page_size(self.page).0);
            slots.push(Slot { x: head.bbox.x0, baseline, limit: next.map_or(edge.max(end), |next| next - RIGHT_GAP * size), end, next });
        }
        entry.size = size;
        if let Some((lines, used, scale, split)) = self.lines(&title, size, &slots, fields.page_box) {
            for (text, slot) in lines.into_iter().zip(used) {
                let (chars, width) = place(&text, self.font, size * scale);
                let chars = chars.into_iter().map(|(x, c)| (round(slot.x + x, 3), c)).collect();
                entry.lines.push(Line { text, x: slot.x, baseline: slot.baseline, size: size * scale, width, chars });
            }
            if let (Some(line), Some(slot)) = (entry.lines.last(), used.last()) {
                entry.gap_before = slot.next.map(|next| round((next - slot.end) / size, 2));
                entry.gap_after = slot.next.map(|next| round((next - line.x - line.width) / size, 2));
            }
            (entry.scale, entry.split) = (scale, split);
            entry.status = if scale > 0.999 { "placed" } else { "shrunk" };
        } else {
            entry.status = DOES_NOT_FIT;
        }
        entry.title = title;
        Ok((entry, rows))
    }

    /// 译文分成哪几行、写在哪几行、缩到几倍。
    fn lines<'s>(&self, title: &str, size: f64, slots: &'s [Slot], page_box: Option<Rect>) -> Option<(Vec<String>, &'s [Slot], f64, Split)> {
        let widths: Vec<f64> = slots.iter().map(|slot| slot.limit - slot.x).collect();
        if slots.len() > 1 && visible_count(title) >= 2 * slots.len() {
            let shares: Vec<f64> = slots.iter().map(|slot| (slot.end - slot.x).max(1.0)).collect();
            let (lines, scale) = shrink(|scale| split_by_lines(title, self.font, size * scale, &widths, &shares))?;
            return Some((lines, slots, scale, Split::ByLines));
        }
        // 页码在哪一行：框的中线离哪行近。没有就是末行
        let away = |slot: &Slot, bbox: &Rect| ((bbox.y0 + bbox.y1) / 2.0 - (slot.baseline - 0.3 * size)).abs();
        let nearest = page_box.and_then(|bbox| (0..slots.len()).min_by(|a, b| away(&slots[*a], &bbox).total_cmp(&away(&slots[*b], &bbox))));
        let at = nearest.unwrap_or(slots.len() - 1);
        let ((), scale) = shrink(|scale| fits(title, self.font, size * scale, widths[at]).then_some(()))?;
        Some((vec![title.to_owned()], &slots[at..=at], scale, if slots.len() > 1 { Split::TooShort } else { Split::Single }))
    }

    /// 擦哪些字；扫描件还要在图上盖住哪里。
    fn erase(&self, entry: &mut Entry, rows: &[Vec<&Glyph>], titles: &Marks, pixels: Option<&Pixels>) {
        for row in rows.iter().filter(|row| !row.is_empty()) {
            let whole = row.iter().skip(1).fold(row[0].bbox, |all, glyph| all.union(&glyph.bbox));
            entry.titles.push(whole);
            entry.marks.extend(row.iter().map(|glyph| glyph.mark()));
            entry.erased.extend(row.iter().map(|glyph| glyph.center()).map(|(x, y)| [x - 0.1, y - 0.1, x + 0.1, y + 0.1]));
            if let Some(pixels) = pixels {
                let cover = self.cover(row, titles, &entry.protected, pixels);
                entry.covers.push((cover, pixels.fill_around(&cover)));
            }
        }
    }

    /// 扫描件一行标题要盖的框。识别出的框常比图上的字小，所以从它起往外找连着的墨迹，不碰同一行别的字和上下行。
    fn cover(&self, row: &[&Glyph], titles: &Marks, protected: &[Rect], pixels: &Pixels) -> Rect {
        let size = median(row.iter().map(|glyph| glyph.size)).unwrap_or(0.0);
        let base = median(row.iter().map(|glyph| glyph.base)).unwrap_or(0.0);
        let first = row.iter().map(|glyph| glyph.bbox.x0).fold(f64::MAX, f64::min);
        let last = row.iter().map(|glyph| glyph.bbox.x1).fold(f64::MIN, f64::max);
        let mut limit = Rect { x0: first - 0.6 * size, y0: base - 1.1 * size, x1: last + 2.0 * size, y1: base + 0.45 * size };
        let others: Vec<Rect> = self.glyphs.iter().filter(|glyph| !titles.has(glyph.mark())).map(Glyph::ink_box).chain(protected.iter().copied()).collect();
        for bbox in others.iter().filter(|bbox| bbox.y0 < base + 0.2 * size && bbox.y1 > base - 0.7 * size) {
            if bbox.x1 <= first + 0.5 {
                limit.x0 = limit.x0.max(bbox.x1 + 0.5);
            } else if bbox.x0 >= last - 0.5 {
                limit.x1 = limit.x1.min(bbox.x0 - 0.5);
            }
        }
        for bbox in others.iter().filter(|bbox| bbox.x1 > limit.x0 && bbox.x0 < limit.x1) {
            let middle = (bbox.y0 + bbox.y1) / 2.0;
            if middle < base - 0.7 * size {
                limit.y0 = limit.y0.max(bbox.y1 + 0.3);
            } else if middle > base + 0.2 * size {
                limit.y1 = limit.y1.min(bbox.y0 - 0.3);
            }
        }
        let start = Rect { x0: limit.x0.max(first), y0: limit.y0.max(base - 0.95 * size), x1: limit.x1.min(last), y1: limit.y1.min(base + 0.28 * size) };
        let grown = pixels.grow_to_ink(&start, &limit, 0.3 * size);
        Rect { x0: round(grown.x0, 2), y0: round(grown.y0, 2), x1: round(grown.x1, 2), y1: round(grown.y1, 2) }
    }
}

fn text_of(error: impl std::fmt::Display) -> String {
    error.to_string()
}

/// 没有文字层的扫描件：按每行标题的框造一个看不见的「字」，后面照扫描件走。
fn box_glyphs(entries: &[(&Value, Notes<'_>)], glyphs: &[Glyph]) -> Vec<Glyph> {
    let rebuilt = entries.iter().filter(|(_, notes)| notes.text("toc_entry_text_layer") == "none");
    let lines = rebuilt.flat_map(|(_, notes)| notes.list("toc_entry_title_lines"));
    let made = lines.filter_map(|line| {
        let bbox = rect(&line["bbox"])?;
        let positive = |key: &str| line[key].as_f64().filter(|value| *value > 0.0);
        let (size, base) = (positive("size").unwrap_or(bbox.y1 - bbox.y0), positive("baseline").unwrap_or(bbox.y1));
        within(glyphs, &bbox).is_empty().then_some(Glyph { c: '\u{25a0}', bbox, base, size, invisible: true })
    });
    made.collect()
}

fn plan_page(document: &Document, page: Ref, entries: &[(&Value, Notes<'_>)], font: &Font, force_scan: bool) -> Result<PagePlan, String> {
    let mut found = glyphs(document, page).map_err(text_of)?;
    found.extend(box_glyphs(entries, &found));
    let planner = Planner { document, page, font, glyphs: found };
    let mut plans = entries.iter().map(|(item, notes)| planner.entry(item, notes)).collect::<Result<Vec<_>, _>>()?;
    let titles: Vec<&Glyph> = plans.iter().flat_map(|(_, rows)| rows).flatten().copied().collect();
    // 归一化时标了文字层看不看得见的按它，没标的看标题的字
    let layers: Vec<bool> = plans.iter().filter_map(|(entry, _)| match &*entry.layer {
        "visible" => Some(false),
        "invisible" | "none" => Some(true),
        _ => None,
    }).collect();
    let most = |hidden: usize, all: usize| hidden * 2 >= all && all > 0;
    let is_scan = force_scan
        || if layers.is_empty() {
            most(titles.iter().filter(|glyph| glyph.invisible).count(), titles.len())
        } else {
            layers.iter().filter(|hidden| **hidden).count() * 2 > layers.len()
        };
    let marks = Marks::new(titles.iter().map(|glyph| glyph.mark()));
    let pixels = if is_scan && plans.iter().any(|(entry, _)| entry.is_replaced()) { Some(Pixels::of(document, page).map_err(text_of)?) } else { None };
    for (entry, rows) in plans.iter_mut().filter(|(entry, _)| entry.is_replaced()) {
        planner.erase(entry, rows, &marks, pixels.as_ref());
    }
    Ok(PagePlan { entries: plans.into_iter().map(|(entry, _)| entry).collect(), is_scan, held: HashSet::new() })
}

/// 检查结果：汇总、该保留原文的条目、有没有算不到谁头上的误伤。
struct Checked {
    summary: Object,
    failed: Failed,
    has_stray_loss: bool,
}

/// 照计划擦掉第 `position` 页的标题，再看擦得对不对。
fn erase_and_check(document: &mut Document, position: usize, plan: &PagePlan, font: &Font) -> Result<Checked, String> {
    let page = document.page_ids().map_err(text_of)?[position];
    let replaced: Vec<&Entry> = plan.replaced().collect();
    let titles = Marks::new(replaced.iter().flat_map(|entry| entry.marks.iter().copied()));
    let mut others = glyphs(document, page).map_err(text_of)?;
    others.retain(|glyph| !titles.has(glyph.mark()));

    document.erase(page, &Erase { chars: replaced.iter().flat_map(|entry| entry.erased.iter().copied()).collect(), lines: Vec::new() });
    let fills: Vec<([f64; 4], [f64; 3])> = replaced.iter().flat_map(|entry| &entry.covers).map(|(rect, color)| ([rect.x0, rect.y0, rect.x1, rect.y1], *color)).collect();
    if !fills.is_empty() {
        document.draw(&[(position, Sheet { fills, texts: Vec::new() })], font).map_err(text_of)?;
    }

    let page = document.page_ids().map_err(text_of)?[position];
    let left = glyphs(document, page).map_err(text_of)?;
    let after = Marks::new(left.iter().map(Glyph::mark));
    let pixels = Pixels::of(document, page).map_err(text_of)?;
    let lost: Vec<Mark> = others.iter().map(Glyph::mark).filter(|mark| !after.has(*mark)).collect();
    let mut failed = Failed::new();
    let [mut title_left, mut inked, mut hits, mut ring, mut overlaps] = [0; 5];
    for entry in &replaced {
        let still = entry.marks.iter().filter(|mark| after.has(**mark)).count();
        title_left += still;
        let mut status = None;
        if plan.is_scan {
            let over = |bbox: &Rect| entry.covers.iter().filter(|(cover, _)| covered(bbox, cover) > COVER_HIT).count();
            let hit = others.iter().map(|glyph| over(&glyph.ink_box())).sum::<usize>() + entry.protected.iter().map(over).sum::<usize>();
            let shows = |cover: &Rect, color: &[f64; 3]| {
                let around = [
                    Rect { y0: cover.y0 - RING, y1: cover.y0, ..*cover },
                    Rect { y0: cover.y1, y1: cover.y1 + RING, ..*cover },
                    Rect { x0: cover.x0 - RING, x1: cover.x0, ..*cover },
                    Rect { x0: cover.x1, x1: cover.x1 + RING, ..*cover },
                ];
                let color = color.map(|part| round(part * 255.0, 0) as u8);
                let is_clear = |strip: &&Rect| others.iter().all(|glyph| covered(&glyph.ink_box(), strip) <= 0.0);
                around.iter().filter(is_clear).filter(|strip| pixels.ink_ratio(strip, Some(color)) > RING_INK).count()
            };
            let outside = entry.covers.iter().map(|(cover, color)| shows(cover, color)).sum::<usize>();
            hits += hit;
            ring += outside;
            status = if hit > 0 { Some(COLLATERAL) } else { (outside > 0).then_some(RESIDUAL) };
        } else {
            let dirty = entry.titles.iter().filter(|rect| pixels.ink_ratio(&rect.pad(-0.3, -0.3), None) > RESIDUAL_INK).count();
            inked += dirty;
            if dirty + still > 0 {
                status = Some(RESIDUAL);
            }
        }
        // 新写的行压没压到留下来的字
        let lines: Vec<Rect> = entry.lines.iter().map(Line::rect).collect();
        let centers = left.iter().map(Glyph::center);
        let overlap = centers.map(|(x, y)| lines.iter().filter(|line| line.x0 <= x && x <= line.x1 && line.y0 <= y && y <= line.y1).count()).sum::<usize>();
        overlaps += overlap;
        if let Some(status) = status.or((overlap > 0).then_some("kept_overlap")) {
            failed.push((entry.id.clone(), status));
        }
    }
    // 误伤算到同一行上的条目头上
    let mut stray = 0;
    for (_, _, base) in &lost {
        match replaced.iter().find(|entry| entry.titles.iter().any(|rect| rect.y0 - 1.0 <= *base && *base <= rect.y1 + 1.0)) {
            None => stray += 1,
            Some(owner) if failed.iter().any(|(id, _)| *id == owner.id) => {}
            Some(owner) => failed.push((owner.id.clone(), COLLATERAL)),
        }
    }
    let mut summary = summary(plan);
    let counts = [
        ("R1_title_chars_left", title_left), ("R1_residual_ink_lines", inked), ("R1_ring_ink_strips", ring), ("R2_other_chars_lost", lost.len()),
        ("R2_cover_hits", hits), ("R3_overlap_chars", overlaps), ("other_chars", others.len()), ("unattributed_lost", stray), ("failed", failed.len()),
    ];
    summary.insert("mode", if plan.is_scan { "scan" } else { "text" });
    counts.into_iter().for_each(|(key, count)| _ = summary.insert(key, count as i64));
    Ok(Checked { summary, failed, has_stray_loss: stray > 0 })
}

/// 各状态几条。
fn tally<'e>(entries: impl Iterator<Item = &'e Entry>) -> Object {
    let mut statuses = Object::new();
    for entry in entries {
        let count = statuses.get(entry.status).and_then(Value::as_i64).unwrap_or(0);
        statuses.insert(entry.status, count + 1);
    }
    statuses
}

fn summary(plan: &PagePlan) -> Object {
    let replaced: Vec<&Entry> = plan.replaced().collect();
    let count = |is: &dyn Fn(&Entry) -> bool| Value::from(replaced.iter().filter(|entry| is(entry)).count() as i64);
    let all = |status: &str| Value::from(plan.entries.iter().filter(|entry| entry.status == status).count() as i64);
    let is_many = |entry: &Entry| entry.source_lines > 1;
    let written = |entry: &Entry| entry.lines.iter().map(|line| squash(&line.text)).collect::<String>();
    let middle = |pick: fn(&Entry) -> Option<f64>| median(replaced.iter().filter_map(|entry| pick(entry))).map(|gap| Value::from(round(gap, 2))).unwrap_or_default();
    let empty: usize = replaced.iter().filter(|entry| is_many(entry)).map(|entry| entry.source_lines.saturating_sub(entry.lines.len())).sum();
    let least = replaced.iter().filter(|entry| entry.status == "shrunk").map(|entry| entry.scale).min_by(f64::total_cmp);
    let rows = [
        ("entries", (plan.entries.len() as i64).into()),
        ("statuses", tally(plan.entries.iter()).into()),
        ("R4_placed", all("placed")),
        ("R4_shrunk", all("shrunk")),
        ("R4_min_scale", least.map(|scale| Value::from(round(scale, 3))).unwrap_or_default()),
        ("R4_kept_does_not_fit", all(DOES_NOT_FIT)),
        ("R5_too_many_lines", count(&|entry| entry.lines.len() > entry.source_lines)),
        ("R5_multiline", count(&is_many)),
        ("R5_empty_lines", (empty as i64).into()),
        ("R6_by_lines", count(&|entry| entry.split == Split::ByLines && entry.lines.len() == entry.source_lines)),
        ("R6_fallback", count(&|entry| entry.split == Split::TooShort)),
        ("R6_lines_under_two_chars", count(&|entry| entry.split == Split::ByLines && entry.lines.iter().any(|line| visible_count(&line.text) < 2))),
        ("R7_text_mismatch", count(&|entry| written(entry) != squash(&entry.title))),
        ("R8_markup", count(&|entry| entry.lines.iter().any(|line| has_markup(&line.text)))),
        ("R9_gap_src_em", middle(|entry| entry.gap_before)),
        ("R9_gap_new_em", middle(|entry| entry.gap_after)),
    ];
    rows.into_iter().collect()
}

/// 在这一页的副本上真擦一遍。擦坏了、擦不干净的条目改成保留原文再来。
fn plan_with_trials(source: &Document, index: usize, entries: &[(&Value, Notes<'_>)], font: &Font) -> Result<PagePlan, String> {
    let sheet = source.pick_pages(&[index]).map_err(text_of)?;
    let page = sheet.page_ids().map_err(text_of)?[0];
    let mut excluded = Failed::new();
    let mut force_scan = false;
    for _ in 0..TRIAL_ROUNDS {
        let mut plan = plan_page(&sheet, page, entries, font, force_scan)?;
        for entry in &mut plan.entries {
            if let Some((_, status)) = excluded.iter().find(|(id, _)| *id == entry.id) {
                entry.keep(status);
            }
        }
        let checked = erase_and_check(&mut sheet.clone(), 0, &plan, font)?;
        let failed: Failed = checked.failed.into_iter().filter(|(id, _)| excluded.iter().all(|(known, _)| known != id)).collect();
        if failed.is_empty() {
            return Ok(plan);
        }
        if checked.has_stray_loss {
            return Err("erase_collateral".into());
        }
        let residual = failed.iter().filter(|(_, status)| *status == RESIDUAL).count();
        if !plan.is_scan && !force_scan && residual * 2 >= plan.replaced().count().max(1) {
            // 字在图上，擦文字层没用
            force_scan = true;
        } else {
            excluded.extend(failed);
        }
    }
    Err("trial_rounds_exhausted".into())
}

/// 逐页定计划，定好的页把条目和页码在 `pages` 里改成保留原文。
pub fn plan(pages: &mut BTreeMap<usize, Vec<Value>>, source: &Document, ocr: &Value, font_file: Option<&Path>) -> Result<Plan, String> {
    let is_listed = |item: &Value| matches!(role(item), ENTRY | SYMBOL);
    let wanted: Vec<(usize, &[Value])> = pages.iter().filter(|(_, items)| items.iter().any(is_listed)).map(|(index, items)| (*index, &**items)).collect();
    let mut plan = Plan::default();
    if wanted.is_empty() {
        return Ok(plan);
    }
    let Some(font) = font_file.and_then(|file| Font::parse(std::fs::read(file).ok()?, 0)) else {
        plan.reflowed = wanted.iter().map(|(index, _)| (*index, "font_missing".to_owned())).collect();
        return Ok(plan);
    };
    plan.font_name = font_file.and_then(Path::file_name).map(|name| name.to_string_lossy().into_owned()).unwrap_or_default();
    let ids = source.page_ids().map_err(text_of)?;
    let none: &[Value] = &[];
    let blocks = |index: usize| {
        let page = ocr["pages"].as_array().unwrap_or_default().iter().rev().find(|page| page["page_index"].as_i64() == Some(index as i64));
        page.and_then(|page| page["blocks"].as_array()).unwrap_or(none)
    };
    let planned = parallel::map(&wanted, |(index, items)| {
        let page = *ids.get(*index).ok_or("page_missing")?;
        if source.rotation(page) != 0 {
            return Err("page_rotated".to_owned());
        }
        let blocks = blocks(*index);
        let entries: Vec<(&Value, Notes<'_>)> = items.iter().filter(|item| is_listed(item)).map(|item| (item, Notes::new(item, source_block(blocks, item)))).collect();
        if entries.iter().all(|(item, notes)| fields(role(item) == SYMBOL, notes).lines.is_empty()) {
            return Err("no_title_lines".to_owned());
        }
        let mut page = plan_with_trials(source, *index, &entries, &font)?;
        page.held = items.iter().filter(|item| !role(item).is_empty()).map(|item| str_or_empty(&item["item_id"]).into_owned()).collect();
        Ok(page)
    });
    let numbers: Vec<usize> = wanted.iter().map(|(index, _)| *index).collect();
    for (index, planned) in numbers.into_iter().zip(planned) {
        match planned {
            Ok(page) => _ = plan.pages.insert(index, page),
            Err(why) => _ = plan.reflowed.insert(index, why),
        }
    }
    plan.font = Some(font);
    for (index, page) in &plan.pages {
        let items = pages.get_mut(index).into_iter().flatten();
        items.filter(|item| page.held.contains(&*str_or_empty(&item["item_id"]))).for_each(hold);
    }
    Ok(plan)
}

/// 这一块改成保留原文：正文排版不擦不画。
fn hold(item: &mut Value) {
    let Some(item) = item.as_object_mut() else { return };
    for key in [
        "translated_text", "protected_translated_text", "translation_unit_translated_text", "translation_unit_protected_translated_text", "group_translated_text",
        "group_protected_translated_text",
    ] {
        if item.contains_key(key) {
            item.insert(key, "");
        }
    }
    item.insert("final_status", "kept_origin");
}

/// 条目自己没有译文要排的，它的页码也不动：两样常是同一次画的字，擦页码会把标题擦掉。页码紧跟在条目后面。
pub fn hold_page_labels(items: &mut [Value]) {
    let mut redrawn: BTreeSet<i64> = BTreeSet::new();
    for item in items.iter().filter(|item| role(item) == ENTRY) {
        if let Some(at) = item["block_idx"].as_i64().filter(|_| matches!((is_kept(item), translation(item)), (Ok(false), Ok(text)) if !text.is_empty())) {
            redrawn.insert(at + 1);
        }
    }
    let is_lonely = |item: &&mut Value| role(item) == PAGE_LABEL && item["block_idx"].as_i64().is_none_or(|at| !redrawn.contains(&at));
    items.iter_mut().filter(is_lonely).for_each(hold);
}

impl Plan {
    /// 计划本身写进诊断的那几项。
    pub fn diagnostics(&self) -> Object {
        let entries = || self.pages.values().flat_map(|page| &page.entries);
        let mut roles = Object::new();
        for known in [ENTRY, SYMBOL] {
            let found = tally(entries().filter(|entry| entry.role == known));
            if !found.is_empty() {
                roles.insert(known, found);
            }
        }
        let unsure = |entry: &&Entry| matches!(entry.status, DOES_NOT_FIT | COLLATERAL | RESIDUAL);
        let needs_model = self.pages.iter().flat_map(|(index, page)| {
            page.entries.iter().filter(unsure).map(|entry| object! { "page" => *index as i64, "block_id" => &*entry.id, "reason" => entry.status })
        });
        let numbers = |is: fn(&PagePlan) -> bool| self.pages.iter().filter(|(_, page)| is(page)).map(|(index, _)| Value::from(*index as i64)).collect::<Value>();
        let rows: [(&str, Value); 8] = [
            ("mode", "replace".into()),
            ("font", (&*self.font_name).into()),
            ("pages", numbers(|_| true)),
            ("scan_pages", numbers(|page| page.is_scan)),
            ("reflow_pages", self.reflowed.iter().map(|(index, why)| (index.to_string(), Value::from(&**why))).collect::<Object>().into()),
            ("entries", tally(entries()).into()),
            ("roles", roles.into()),
            ("needs_model", needs_model.collect::<Value>()),
        ];
        rows.into_iter().collect()
    }

    /// 在译文 PDF 上照计划换字。`positions`：原件第几页在译文 PDF 的第几页。返回写进诊断的结果和换了哪些。
    pub fn apply(&self, document: &mut Document, positions: &BTreeMap<usize, usize>) -> Result<(Object, Vec<Placement>), String> {
        let mut result = self.diagnostics();
        let Some(font) = self.font.as_ref().filter(|_| !self.pages.is_empty()) else {
            result.insert("skipped", "no_pages");
            return Ok((result, Vec::new()));
        };
        let count = document.page_ids().map_err(text_of)?.len();
        let (mut checks, mut placed, mut totals) = (Object::new(), Object::new(), BTreeMap::new());
        let (mut sheets, mut placements) = (Vec::new(), Vec::new());
        let mut least: Option<f64> = None;
        for (index, page) in &self.pages {
            let Some(position) = positions.get(index).copied().filter(|position| *position < count) else {
                checks.insert(&*index.to_string(), object! { "skipped" => "page_not_rendered" });
                continue;
            };
            let Checked { mut summary, failed, .. } = erase_and_check(document, position, page, font)?;
            for key in TOTALS {
                *totals.entry(key).or_insert(0) += summary.get(key).and_then(Value::as_i64).unwrap_or(0);
            }
            if let Some(scale) = summary.get("R4_min_scale").and_then(Value::as_f64) {
                least = Some(least.map_or(scale, |least| least.min(scale)));
            }
            summary.insert("failed_entries", failed.into_iter().map(|(id, status)| (id, Value::from(status))).collect::<Object>());
            checks.insert(&*index.to_string(), summary);
            let entries: Vec<Entry> = page.replaced().cloned().collect();
            placed.insert(&*index.to_string(), entries.iter().map(|entry| Value::from(&*entry.id)).collect::<Value>());
            sheets.push((position, Sheet { fills: Vec::new(), texts: entries.iter().flat_map(|entry| &entry.lines).flat_map(|line| line.runs(font)).collect() }));
            placements.push(Placement { page: *index, entries });
        }
        document.draw(&sheets, font).map_err(text_of)?;
        let mut totals: Object = TOTALS.iter().map(|key| (*key, Value::from(totals.get(key).copied().unwrap_or(0)))).collect();
        totals.insert("R4_min_scale", least.map(Value::from).unwrap_or_default());
        result.insert("checks", checks);
        result.insert("placed_ids", placed);
        result.insert("totals", totals);
        Ok((result, placements))
    }
}

/// 各页加起来的检查项。
const TOTALS: [&str; 18] = [
    "entries", "R1_title_chars_left", "R1_residual_ink_lines", "R1_ring_ink_strips", "R2_other_chars_lost", "R2_cover_hits", "R3_overlap_chars", "R4_placed",
    "R4_shrunk", "R4_kept_does_not_fit", "R5_too_many_lines", "R5_multiline", "R5_empty_lines", "R6_by_lines", "R6_fallback", "R6_lines_under_two_chars",
    "R7_text_mismatch", "R8_markup",
];
