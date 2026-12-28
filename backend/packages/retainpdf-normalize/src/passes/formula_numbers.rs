//! 行间公式的编号挂到公式块上。四个来源按顺序补：
//!
//! 1. `layout_block`：OCR 单独给的编号块，按几何配到公式上（[`attach_formula_numbers`]，坐标还是 OCR 自己的单位）；
//! 2. `latex_tag`：没配上的，LaTeX 里正好一个 `\tag{…}` 时从里面取（同一步）；
//! 3. `pdf_text_layer`：还没有的，在原文 PDF 文字层的同一行左右找（[`attach_formula_numbers_from_pdf_text`]）；
//! 4. `ocr_crop`：扫描件截图用小模型认（`formula_number_ocr`）。
//!
//! 认出来丢了点的（`(57)`）最后按前后编号补回（[`repair_formula_number_separators`]）。
//!
//! 宁可不配也不配错：一个编号只配一个公式、一个公式最多一个编号；两个候选差不多近、中间隔着别的块、不在同一栏的都不配。
//! 公式原文不动，编号记在公式块的 `content.formula_number`，统计记在 `derived.formula_numbers`。
mod pdf_text;
mod repair;

pub use pdf_text::attach_formula_numbers_from_pdf_text;
pub(super) use pdf_text::{attach_found_number, count_numbered, page_size, pending_formulas, position_blocked, Side};
pub use repair::{repair_formula_number_separators, REPAIRABLE_SOURCES};

use super::support::{self, add, child_object, highest, max, min, width, Bbox};
use crate::py::{self, Py, Result};
use retainpdf_json::{Object, Value};
use retainpdf_regex::{regex, Regex};

pub const SOURCE_LAYOUT_BLOCK: &str = "layout_block";
pub const SOURCE_LATEX_TAG: &str = "latex_tag";
pub const SOURCE_PDF_TEXT_LAYER: &str = "pdf_text_layer";
pub const SOURCE_OCR_CROP: &str = "ocr_crop";
pub const FORMULA_NUMBER_SOURCES: [&str; 4] =
    [SOURCE_LAYOUT_BLOCK, SOURCE_LATEX_TAG, SOURCE_PDF_TEXT_LAYER, SOURCE_OCR_CROP];

/// 编号的纵向中心要落在公式上下沿各放宽「公式高度 × 这个比例」的范围里。
const VERTICAL_TOLERANCE_RATIO: f64 = 0.4;
/// 编号和公式水平方向最多隔多远（页宽的比例）。
const MAX_GAP_RATIO: f64 = 0.5;
/// 两个候选的代价差小于这个（页宽的比例）就算有歧义，不配。
const AMBIGUITY_MARGIN: f64 = 0.02;
/// 编号在公式左边的排版少见：同样近时优先右边。
const LEFT_SIDE_PENALTY: f64 = 0.03;
/// 纵向偏离的权重大：上下挨着的两个公式，编号跟和它同一行的那个，哪怕另一个横向更近。
const VERTICAL_WEIGHT: f64 = 0.5;
/// 判断「编号和公式是不是同一栏」时，看编号上下多远以内的段落（页高的比例）。
const COLUMN_EVIDENCE_RATIO: f64 = 0.1;

const OPEN: [char; 4] = ['(', '（', '[', '［'];
const CLOSE: [char; 4] = [')', '）', ']', '］'];

/// 编号块里的编号：数字编号（`2.19`、`3a`、`A.1`、`2-5`、`1'`），也认罗马数字、单个字母、星号。
fn layout_number() -> &'static Regex {
    regex!(
        r"^[\(（\[［]?\s*((?:[A-Z]{1,3}\s*[.\-]?\s*)?\d{1,4}(?:\s*[.\-–]\s*\d{1,4}){0,3}\s*[a-z]?\s*[′'*]{0,2}|[IVXLC]{1,6}|[A-Za-z]|\*{1,3})\s*[\)）\]］]?$"
    )
}

/// 页上找到的编号更严：必须带圆括号（`[4]` 是引文）、必须有数字（`(a)`、`(i)` 多半是正文里的列表）。
fn strict_number() -> &'static Regex {
    regex!(r"^[(（]\s*((?:[A-Z]{1,3}\s*[.\-]?\s*)?\d{1,4}(?:\s*[.\-–]\s*\d{1,4}){0,3}\s*[a-z]?)\s*[)）]$")
}

/// 编号：页面上的写法 `(2.19)` 和去掉括号的 `2.19`。
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Number {
    pub text: String,
    pub label: String,
}

/// 不像编号回 `None`。`strict` 用在页上找到的字，别用在服务商已经说了是编号的块。
pub fn parse_number_text(text: &str, strict: bool) -> Result<Option<Number>> {
    let raw = regex!(r"^\s*(?:\$\$?|\\\(|\\\[)\s*|\s*(?:\$\$?|\\\)|\\\])\s*$").sub("", text)?;
    let raw = py::strip(&raw);
    if raw.is_empty() || width(raw) > 24 {
        return Ok(None);
    }
    let Some(found) = if strict { strict_number() } else { layout_number() }.match_(raw)? else { return Ok(None) };
    // 括号要么成对、要么都没有
    if raw.starts_with(OPEN) != raw.ends_with(CLOSE) {
        return Ok(None);
    }
    let label: String = found.group(1).unwrap_or("").chars().filter(|char| !py::is_space(*char)).collect();
    Ok((!label.is_empty()).then(|| Number { text: raw.to_owned(), label }))
}

/// LaTeX 里的 `\tag{X}`（显示成 `(X)`）、`\tag*{X}`（原样显示）。正好一个、或几个一样的才算。
pub fn latex_tag_number(latex: &str) -> Result<Option<Number>> {
    let mut found: Vec<Number> = Vec::new();
    for tag in regex!(r"\\tag(\*?)\s*\{((?:[^{}]|\{[^{}]*\})*)\}").finditer(latex) {
        let tag = tag?;
        let inner = py::strip(tag.group(2).unwrap_or(""));
        if inner.is_empty() {
            continue;
        }
        let number = if tag.group(1) == Some("*") {
            let label = match parse_number_text(inner, false)? {
                Some(number) => number.label,
                None => py::strip(inner.trim_matches(|char| OPEN.contains(&char) || CLOSE.contains(&char))).to_owned(),
            };
            Number { text: inner.to_owned(), label }
        } else {
            Number { text: format!("({inner})"), label: inner.to_owned() }
        };
        if !number.label.is_empty() {
            found.push(number);
        }
    }
    let same = found.windows(2).all(|pair| pair[0].label == pair[1].label);
    Ok(found.into_iter().next().filter(|_| same))
}

// ── 块 ──────────────────────────────────────────────────────────────────────

/// 块的框（`geometry.bbox`，没有就 `bbox`）；不是合法的框是 `None`。
pub(super) fn block_bbox(block: &Value) -> Result<Option<Bbox>> {
    let value = match block.child("geometry")?.find("bbox")? {
        Some(value) => value,
        None => block.field("bbox")?,
    };
    Ok(support::bbox(value)?.filter(|b| b[2] > b[0] && b[3] > b[1]))
}

/// `content` 里的一项，没写就看块自己的。
fn content_text(block: &Value, key: &str, own_key: &str) -> Result<String> {
    let value = match block.child("content")?.find(key)? {
        Some(value) => value,
        None => block.field(own_key)?,
    };
    Ok(py::strip(&py::str_or_empty(value)).to_owned())
}

fn block_text(block: &Value) -> Result<String> {
    content_text(block, "text", "text")
}

fn block_kind(block: &Value) -> Result<String> {
    Ok(content_text(block, "kind", "type")?.to_lowercase())
}

pub fn is_formula_block(block: &Value) -> Result<bool> {
    Ok(block_kind(block)? == "formula")
}

/// 服务商给的编号块：Paddle、GLM 写在角色里；MinerU 归成 metadata，原始标签在 `provenance`。
pub fn is_formula_number_block(block: &Value) -> Result<bool> {
    Ok(block.label("structure_role")? == "formula_number"
        || block.label("sub_type")? == "formula_number"
        || block.child("provenance")?.label("raw_label")? == "formula_number")
}

fn has_number(block: &Value) -> Result<bool> {
    Ok(block.child("content")?.field("formula_number")?.as_object().is_some())
}

/// 多行的文字块（比编号高出一倍以上）：栏的证据。单行的短文字（公式后面的「, x > 0」）不算，不挡编号。
fn is_paragraph(block: &Value, bbox: &Bbox, number: &Bbox) -> Result<bool> {
    Ok(block_kind(block)? == "text" && bbox[3] - bbox[1] > 2.0 * (number[3] - number[1]))
}

/// 公式和编号之间，同一行上隔着别的块：多半跨了栏。
fn crosses(blockers: &[Bbox], from: f64, to: f64, y: f64, half_band: f64) -> bool {
    !(to - from <= 1e-6)
        && blockers.iter().any(|b| {
            !(b[3] <= y - half_band || b[1] >= y + half_band)
                && (min(b[2], to) - max(b[0], from) > max(1e-6, 0.1 * (to - from)) || (b[0] >= from && b[2] <= to))
        })
}

/// 编号上下附近的段落盖着编号的横坐标、却和公式横向不沾边：不在同一栏。
fn different_column(number: &Bbox, formula: &Bbox, paragraphs: &[Bbox], near: f64) -> bool {
    let center = (number[0] + number[2]) / 2.0;
    let least = 3.0 * (number[2] - number[0]);
    paragraphs.iter().filter(|b| !(b[2] - b[0] < least)).any(|b| {
        let gap = max(max(b[1] - number[3], number[1] - b[3]), 0.0);
        !(gap > near) && b[0] <= center && center <= b[2] && min(b[2], formula[2]) <= max(b[0], formula[0])
    })
}

/// 编号在公式的哪一侧、代价多大；不在同一行附近、离得太远是 `None`。
fn candidate(number: &Bbox, formula: &Bbox, page_width: f64) -> Option<(Side, f64)> {
    let [nx0, ny0, nx1, ny1] = *number;
    let [fx0, fy0, fx1, fy1] = *formula;
    let (formula_height, number_height) = (fy1 - fy0, ny1 - ny0);
    let y = (ny0 + ny1) / 2.0;
    let tolerance = max(VERTICAL_TOLERANCE_RATIO * formula_height, 0.5 * number_height);
    if !(fy0 - tolerance <= y && y <= fy1 + tolerance) {
        return None;
    }
    let slack = 0.5 * (nx1 - nx0);
    let (side, gap) = if nx0 >= fx1 - slack {
        (Side::Right, max(0.0, nx0 - fx1))
    } else if nx1 <= fx0 + slack {
        (Side::Left, max(0.0, fx0 - nx1))
    } else if (nx0 + nx1) / 2.0 >= (fx0 + fx1) / 2.0 {
        // 服务商把编号框进了公式的框：按编号在公式中线的哪边算。
        (Side::Right, 0.0)
    } else {
        (Side::Left, 0.0)
    };
    if gap > MAX_GAP_RATIO * page_width {
        return None;
    }
    let vertical = (y - (fy0 + fy1) / 2.0).abs() / max(max(formula_height, number_height), 1e-6);
    let penalty = if side == Side::Left { LEFT_SIDE_PENALTY } else { 0.0 };
    Some((side, gap / page_width + VERTICAL_WEIGHT * vertical + penalty))
}

// ── 编号块配公式 ────────────────────────────────────────────────────────────

#[derive(Default)]
struct Summary {
    formulas: i64,
    from_blocks: i64,
    from_latex: i64,
    number_blocks: usize,
    unpaired: Object,
}

impl Summary {
    fn reject(&mut self, reason: &str) -> Result<()> {
        add(&mut self.unpaired, reason, 1)
    }

    fn into_value(self) -> Value {
        let numbered = Object::from_iter(FORMULA_NUMBER_SOURCES.map(|source| match source {
            SOURCE_LAYOUT_BLOCK => (source, self.from_blocks),
            SOURCE_LATEX_TAG => (source, self.from_latex),
            _ => (source, 0),
        }));
        Object::from_iter([
            ("formula_count", Value::from(self.formulas)),
            ("numbered", numbered.into()),
            ("number_block_count", self.number_blocks.into()),
            ("unpaired_number_blocks", self.unpaired.into()),
            ("repaired", 0.into()),
        ])
        .into()
    }
}

/// 一个编号块看中了哪个公式。
struct Claim {
    number: usize,
    parsed: Number,
}

/// 一页里能配上的：（公式是第几块，编号块）。
fn pair_page(blocks: &[Value], page: &Value, summary: &mut Summary) -> Result<Vec<(usize, Claim)>> {
    // 不是 dict 的块当它不存在，序号还按原来的。
    let dicts: Vec<(usize, &Value)> = blocks.iter().enumerate().filter(|(_, block)| block.as_object().is_some()).collect();
    let (mut formulas, mut numbers) = (Vec::new(), Vec::new());
    for (index, block) in &dicts {
        if is_formula_block(block)? {
            formulas.extend(block_bbox(block)?.map(|bbox| (*index, bbox)));
        }
    }
    for (index, block) in &dicts {
        if is_formula_number_block(block)? && !is_formula_block(block)? {
            numbers.push(*index);
        }
    }
    summary.number_blocks += numbers.len();
    if numbers.is_empty() {
        return Ok(Vec::new());
    }
    let mut boxed: Vec<(usize, &Value, Bbox)> = Vec::new();
    for (index, block) in &dicts {
        boxed.extend(block_bbox(block)?.map(|bbox| (*index, *block, bbox)));
    }
    let [page_width, page_height] = size_of(page, boxed.iter().map(|(_, _, bbox)| *bbox))?;
    let mut proposals: Vec<(usize, Bbox, Vec<Claim>)> = Vec::new();
    for number in numbers {
        let parsed = parse_number_text(&block_text(&blocks[number])?, false)?;
        let own = boxed.iter().find(|(index, ..)| *index == number).map(|(.., bbox)| *bbox);
        let (Some(parsed), Some(own)) = (parsed, own) else {
            summary.reject("not_a_number")?;
            continue;
        };
        let (mut paragraphs, mut blockers) = (Vec::new(), Vec::new());
        for (index, block, bbox) in boxed.iter().filter(|(index, ..)| *index != number) {
            let paragraph = is_paragraph(block, bbox, &own)?;
            if paragraph {
                paragraphs.push(*bbox);
            }
            if paragraph
                || is_formula_block(block)?
                || is_formula_number_block(block)?
                || py::str_or_empty(block.child("content")?.field("kind")?) != "text"
            {
                blockers.push((*index, *bbox));
            }
        }
        let mut candidates: Vec<(f64, usize, Bbox)> = Vec::new();
        for (index, formula) in &formulas {
            let Some((side, cost)) = candidate(&own, formula, page_width) else { continue };
            let (from, to) = side.between(formula, &own);
            let others: Vec<Bbox> = blockers.iter().filter(|(other, _)| other != index).map(|(_, bbox)| *bbox).collect();
            let half_band = max(1e-6, (own[3] - own[1]) / 4.0);
            if !crosses(&others, from, to, (own[1] + own[3]) / 2.0, half_band)
                && !different_column(&own, formula, &paragraphs, COLUMN_EVIDENCE_RATIO * page_height)
            {
                candidates.push((cost, *index, *formula));
            }
        }
        py::sort(&mut candidates, |a, b| Ok(a.0 < b.0))?;
        let (index, formula) = match &*candidates {
            [] => {
                summary.reject("no_candidate")?;
                continue;
            }
            [first, second, ..] if second.0 - first.0 < AMBIGUITY_MARGIN => {
                summary.reject("ambiguous")?;
                continue;
            }
            [(_, index, formula), ..] => (*index, *formula),
        };
        let claim = Claim { number, parsed };
        match proposals.iter_mut().find(|(other, ..)| *other == index) {
            Some((.., claims)) => claims.push(claim),
            None => proposals.push((index, formula, vec![claim])),
        }
    }
    let mut pairs = Vec::new();
    for (index, formula, mut claims) in proposals {
        if claims.len() > 1 {
            // 几个编号都离同一个公式最近：只有一个落在公式的上下沿之间，就是它；好几个都在里面（多行公式每行一个编号），都不配。
            let count = claims.len();
            claims.retain(|claim| {
                boxed.iter().any(|(other, _, b)| {
                    let y = (b[1] + b[3]) / 2.0;
                    *other == claim.number && formula[1] <= y && y <= formula[3]
                })
            });
            let settled = claims.len() == 1;
            for _ in 0..count - usize::from(settled) {
                summary.reject("formula_contested")?;
            }
            if !settled {
                continue;
            }
        }
        pairs.extend(claims.pop().map(|claim| (index, claim)));
    }
    Ok(pairs)
}

/// 页面宽高；没写就按块的最右、最下边估。
fn size_of(page: &Value, boxes: impl Iterator<Item = Bbox> + Clone) -> Result<[f64; 2]> {
    let mut out = [0.0; 2];
    for (at, key) in ["width", "height"].into_iter().enumerate() {
        out[at] = match py::float_or_zero(page.field(key)?) {
            Ok(value) if value > 0.0 => value,
            Err(error) if !error.is_type_or_value() => return Err(error),
            _ => highest(boxes.clone().map(|bbox| bbox[at + 2])).filter(|edge| *edge != 0.0).unwrap_or(1.0),
        };
    }
    Ok(out)
}

/// 编号写到公式块上。
fn attach(formula: &mut Value, number: Number, source: &str, in_latex: bool, number_block: Option<&str>) -> Result<()> {
    let mut record = Object::from_iter([
        ("text", Value::from(number.text)),
        ("label", number.label.into()),
        ("source", source.into()),
        ("in_latex", in_latex.into()),
    ]);
    if let Some(id) = number_block.filter(|id| !id.is_empty()) {
        record.insert("block_id", id);
    }
    child_object(formula, "content")?.insert("formula_number", record);
    Ok(())
}

/// 编号块反过来记下公式块的号。
fn link_number_block(number: &mut Value, formula_id: &str) -> Result<()> {
    let content = child_object(number, "content")?;
    content.insert("number_of_block_id", formula_id);
    let mut related: Vec<String> = Vec::new();
    let old = content.get("related_block_ids").and_then(Value::as_array).unwrap_or_default();
    let old = old.iter().map(|id| py::strip(&py::str(id)).to_owned()).filter(|id| !id.is_empty());
    for id in old.chain([formula_id.to_owned()]) {
        if !related.contains(&id) {
            related.push(id);
        }
    }
    content.insert("related_block_ids", related);
    Ok(())
}

/// 编号块配公式，没配上的从 LaTeX 取。返回统计（也写进 `derived.formula_numbers`）；配过的文档原样返回，
/// 没有公式也没有编号块的一个字都不改。
pub fn attach_formula_numbers(document: &mut Value) -> Result<Value> {
    let done = document.child("derived")?.field("formula_numbers")?;
    if done.as_object().is_some() {
        return Ok(done.clone());
    }
    let mut summary = Summary::default();
    for page in support::children_mut(document, "pages")? {
        let pairs = pair_page(&page.children("blocks")?, page, &mut summary)?;
        let blocks = support::loose_children_mut(page, "blocks")?;
        for (index, claim) in pairs {
            let in_latex = latex_tag_number(&block_text(&blocks[index])?)?.is_some();
            let number_id = blocks[claim.number].trimmed("block_id")?;
            attach(&mut blocks[index], claim.parsed, SOURCE_LAYOUT_BLOCK, in_latex, Some(&number_id))?;
            let formula_id = blocks[index].trimmed("block_id")?;
            link_number_block(&mut blocks[claim.number], &formula_id)?;
            summary.from_blocks += 1;
        }
        for block in blocks.iter_mut().filter(|block| block.as_object().is_some()) {
            if !is_formula_block(block)? {
                continue;
            }
            summary.formulas += 1;
            if has_number(block)? {
                continue;
            }
            if let Some(number) = latex_tag_number(&block_text(block)?)? {
                attach(block, number, SOURCE_LATEX_TAG, true, None)?;
                summary.from_latex += 1;
            }
        }
    }
    let found = summary.formulas > 0 || summary.number_blocks > 0;
    let summary = summary.into_value();
    if found {
        child_object(document, "derived")?.insert("formula_numbers", summary.clone());
    }
    Ok(summary)
}

