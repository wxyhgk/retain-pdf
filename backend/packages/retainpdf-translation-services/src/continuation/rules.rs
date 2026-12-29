//! 两块是不是同一段话，被分栏、换页切开了：看标点、词、位置打分。
use retainpdf_blocks::Block;
use retainpdf_json::Value;
use retainpdf_language::{judge, Kind, Need};
use retainpdf_py::{float, int, prefix, squeeze, Py, Result};
use retainpdf_regex::{regex, Flags};
use retainpdf_translation_core::item::is_aggregate_geometry_member;
use retainpdf_translation_core::value::bbox;

const TERMINAL: [char; 5] = ['.', '!', '?', ':', ';'];

const START_WORDS: &[&str] = &[
    "and", "or", "but", "with", "without", "whereas", "while", "which", "that", "than", "then", "thus", "therefore", "however",
    "nevertheless", "moreover", "furthermore", "second",
];

/// 停在这些词上，话没说完。
const END_WORDS: &[&str] = &[
    "the", "a", "an", "of", "to", "for", "with", "and", "or", "but", "that", "these", "those", "this", "two", "three", "four",
    "five", "several", "many", "more", "less", "under", "only", "into", "from", "as", "at", "by", "via", "onto", "upon",
    "within", "without", "between", "among", "across", "through", "during", "before", "after", "against", "about", "over",
    "above", "below", "using", "including", "such",
];

const SUSPICIOUS_END_WORDS: &[&str] = &[
    "is", "are", "was", "were", "be", "been", "being", "have", "has", "had", "can", "could", "may", "might", "should", "would",
    "must", "will", "shall",
];

/// 判断接续要用的，一块只算一次。
#[derive(Clone, Debug)]
pub(super) struct Part {
    pub page: i64,
    /// 能不能接：普通正文，不是摘要组，不是被识别成正文的图注、版权行。
    pub is_eligible: bool,
    /// 自己的原文，空白并成一个。
    pub text: String,
    /// `left_column`、`right_column`、`full_width`、`single_column`。
    pub zone: String,
    /// 在这一栏的头还是尾：`head`、`tail`、`single`、`middle`。
    pub role: String,
    pub bbox: Option<[f64; 4]>,
}

/// 整数字段；没有、不是数的用 `default`。
pub(super) fn number(item: &Value, key: &str, default: i64) -> Result<i64> {
    let value = item.field(key)?;
    let number = if value.as_bool().is_some() { None } else { int(value).ok() };
    Ok(number.and_then(|number| number.as_i64()).unwrap_or(default))
}

impl Part {
    pub fn of(item: &Value) -> Result<Self> {
        let source = item.text("protected_source_text")?;
        let text = squeeze(&source);
        let bbox = match bbox(item)? {
            Some(bbox) => Some([float(&bbox[0])?, float(&bbox[1])?, float(&bbox[2])?, float(&bbox[3])?]),
            None => None,
        };
        let is_eligible = !text.is_empty()
            && Block::of(item)?.is_plain_bodylike()
            && !is_aggregate_geometry_member(item)?
            && regex!(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}").search(&source)?.is_none()
            && regex!(r"(?<!\\)\$").findall(&text)?.len() % 2 == 0
            && !looks_like_caption(&text)?
            // 出版社印在页脚的版权行，挨着下一页的正文
            && judge(&source) != Need::Nothing(Kind::Notice);
        Ok(Self {
            page: number(item, "page_idx", -1)?,
            is_eligible,
            text,
            zone: item.label("layout_zone")?,
            role: item.label("layout_boundary_role")?,
            bbox,
        })
    }

    fn ends_a_sentence(&self) -> bool {
        self.text.ends_with(TERMINAL)
    }

    /// 接着读会不会读到 `next`：同一页换到右边一栏，或者就在正下方。跨页的不看位置。
    fn leads_to(&self, next: &Part) -> bool {
        let (Some(a), Some(b)) = (self.bbox, next.bbox) else { return true };
        self.page != next.page
            || self.crosses_column_to(next)
            || (b[0] - a[0]).abs() <= 28.0 && b[1] - a[3] <= 40.0
    }

    /// 同一页，`next` 在右边一栏。
    fn crosses_column_to(&self, next: &Part) -> bool {
        if self.page != next.page {
            return false;
        }
        if self.zone == "left_column" && next.zone == "right_column" {
            return true;
        }
        let (Some(a), Some(b)) = (self.bbox, next.bbox) else { return false };
        // 栏间距可能只有几个点；离得太远的不是相邻的栏。
        b[0] >= a[2] - 4.0 && b[0] - a[0] >= 40.0 && (b[0] - a[2] <= 120.0 || b[0] <= a[2] + 120.0)
    }

    /// 左栏最后一块和右栏第一块。
    pub fn crosses_column_at_boundary(&self, next: &Part) -> bool {
        self.crosses_column_to(next)
            && self.zone == "left_column"
            && is_tail(&self.role)
            && next.zone == "right_column"
            && is_head(&next.role)
    }
}

pub(super) fn is_head(role: &str) -> bool {
    matches!(role, "head" | "single")
}

pub(super) fn is_tail(role: &str) -> bool {
    matches!(role, "tail" | "single")
}

/// 图、表、方案的标题。识别常把图注标成正文，只能看文字的样子；句子中间提到「Scheme 18」的不算。
pub(super) fn looks_like_caption(text: &str) -> Result<bool> {
    // 编号后面直接是小写的词：正文拿表、图开头的句子（"Table 3.17 shows the calculated …"），不是图注。
    let in_prose = regex!(
        r"^(?i:schemes?|figures?|fig\.?|tables?|algorithms?|equations?|charts?|panels?|plates?|boxes?)\.?\s+(?:S\d+|\d+(?:\.\d+)*[A-Za-z]?|[IVXLCDM]+\b)\s+[a-z]"
    );
    let caption = regex!(
        r"^(?:schemes?|figures?|fig\.?|tables?|algorithms?|equations?|charts?|panels?|plates?|boxes?)\.?\s+(?:S\d+|\d+[A-Za-z]?|[IVXLCDM]+\b)",
        Flags::IGNORECASE
    );
    let chinese = regex!(r"^(?:附?[图插表]|方案)\s*[SＳ\d\d０-９一二三四五六七八九十百千〇零]+\s*[.．、:：]?");
    Ok(in_prose.match_(text)?.is_none() && (caption.match_(text)?.is_some() || chinese.match_(text)?.is_some()))
}

fn last_word(text: &str) -> Result<String> {
    let words = regex!(r"[A-Za-z]+(?:[-'][A-Za-z]+)?").findall(text)?;
    Ok(words.last().map(|word| word[0].to_lowercase()).unwrap_or_default())
}

fn starts_like_continuation(text: &str) -> Result<bool> {
    Ok(text.starts_with(|char: char| char.is_ascii_lowercase())
        || START_WORDS.contains(&last_word(prefix(text, 32))?.as_str()))
}

fn starts_like_section_number(text: &str) -> Result<bool> {
    Ok(regex!(r"^\d+(?:\.\d+){1,}\s+[A-Z]").match_(text)?.is_some())
}

/// 像不像接着的，越大越像；不可能接的是 `None`。
pub(super) fn join_score(a: &Part, b: &Part) -> Result<Option<i64>> {
    if !(a.is_eligible && b.is_eligible && (a.page..=a.page + 1).contains(&b.page)) {
        return Ok(None);
    }
    let is_cut = a.text.ends_with('-');
    let crosses_column = a.crosses_column_to(b);
    if a.page == b.page && !crosses_column && !(a.leads_to(b) && is_cut) {
        return Ok(None);
    }
    let last = last_word(&a.text)?;
    let continues = starts_like_continuation(&b.text)?;
    let crosses_page = a.page != b.page;
    let points = [
        (continues, 3),
        (continues && a.ends_a_sentence(), 3),
        (is_cut || !a.ends_a_sentence() && END_WORDS.contains(&last.as_str()), 3),
        (is_cut, 4),
        (a.text.ends_with(','), 1),
        (SUSPICIOUS_END_WORDS.contains(&last.as_str()), 1),
        (crosses_page && !a.ends_a_sentence() || crosses_column, 2),
    ];
    Ok(Some(points.iter().filter(|(holds, _)| *holds).map(|(_, points)| points).sum()))
}

/// 像不像断开的，越大越像。
pub(super) fn break_score(a: &Part, b: &Part) -> Result<i64> {
    let continues = starts_like_continuation(&b.text)?;
    let mut score = match a.text.chars().next_back() {
        Some('.' | '!' | '?') => 4,
        Some(':' | ';') => 2,
        _ => 0,
    };
    if continues {
        score -= 3;
    }
    if starts_like_section_number(&b.text)? {
        score += 6;
    } else if regex!(r"^(?:\(?\d+(?:\.\d+)*\)?[.)]?\s+|[A-Z][A-Z\s\-]{3,}|[•\-*]\s+)").match_(&b.text)?.is_some() {
        score += 3;
    }
    if !continues && b.text.starts_with(|char: char| char.is_ascii_uppercase()) {
        score += 1;
    }
    if !a.leads_to(b) {
        score += 2;
    }
    Ok(score.max(0))
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(super) enum Decision {
    Join,
    Break,
    /// 拿不准，问模型。
    Ask,
}

pub(super) fn decide(a: &Part, b: &Part) -> Result<Decision> {
    let Some(join) = join_score(a, b)? else { return Ok(Decision::Break) };
    if starts_like_section_number(&b.text)? {
        return Ok(Decision::Break);
    }
    let apart = break_score(a, b)?;
    Ok(if join >= 4 && join >= apart + 2 {
        Decision::Join
    } else if apart >= 4 && apart > join {
        Decision::Break
    } else {
        Decision::Ask
    })
}
