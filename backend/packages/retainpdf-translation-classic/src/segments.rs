//! 原文被公式占位符切成几段：怎么切、怎么拼回来、值不值得按段翻。
use retainpdf_json::Value;
use retainpdf_model_client::Limits;
use retainpdf_py::{squeeze, strip, truthy, unicode, Py, Result};
use retainpdf_regex::{regex, Flags};
use retainpdf_translation_core::placeholders::strip_placeholders;
use retainpdf_translation_services::validation::unit_source_text;

use crate::placeholders::{formula_count, has_formulas, tidy};

/// 拆开的原文；要翻的段从 1 数起，按出现的先后。
pub enum Piece {
    Segment(usize),
    Formula(String),
    Literal(String),
}

pub struct Split {
    pub pieces: Vec<Piece>,
    pub segments: Vec<String>,
}

const MICRO_WORDS: &[&str] = &[
    "a", "an", "and", "as", "at", "also", "be", "been", "being", "but", "by", "can", "could", "does", "for", "from", "has", "have", "if",
    "in", "into", "is", "it", "its", "may", "might", "of", "on", "or", "per", "should", "that", "the", "their", "then", "these", "this",
    "those", "to", "via", "vs", "was", "were", "with", "which", "while", "will",
];

impl Split {
    pub fn new(source: &str) -> Result<Self> {
        let mut split = Self { pieces: Vec::new(), segments: Vec::new() };
        let mut end = 0;
        for found in regex!(r"<[ft]\d+-[0-9a-z]{3}/>|\[\[FORMULA_\d+]]", Flags::NONE).finditer(source) {
            let found = found?;
            split.push_text(&source[end..found.start()]);
            split.pieces.push(Piece::Formula(found.as_str().into()));
            end = found.end();
        }
        split.push_text(&source[end..]);
        Ok(split)
    }

    fn push_text(&mut self, text: &str) {
        if text.chars().any(unicode::is_alpha) {
            self.segments.push(strip(text).into());
            self.pieces.push(Piece::Segment(self.segments.len()));
        } else if !text.is_empty() {
            self.pieces.push(Piece::Literal(text.into()));
        }
    }

    /// 除去连接词以后有几段；全是连接词就照实数。
    pub fn meaningful(&self) -> Result<usize> {
        let mut count = 0;
        for segment in &self.segments {
            count += usize::from(!is_micro(segment)?);
        }
        Ok(if count == 0 { self.segments.len() } else { count })
    }

    pub fn outline(&self) -> Value {
        let line = |piece: &Piece| match piece {
            Piece::Segment(id) => Some(format!("segment:{id}")),
            Piece::Formula(_) => Some("formula".into()),
            Piece::Literal(text) => Some(squeeze(text)).filter(|text| !text.is_empty()).map(|text| format!("literal:{text}")),
        };
        self.pieces.iter().filter_map(line).collect()
    }

    pub fn rebuild(&self, translated: &[String]) -> Result<String> {
        let text: String = self
            .pieces
            .iter()
            .map(|piece| match piece {
                Piece::Segment(id) => strip(&translated[id - 1]),
                Piece::Formula(text) | Piece::Literal(text) => text,
            })
            .collect();
        Ok(strip(&tidy(&text)?).into())
    }

    /// 一次送几段的话要分几次。现在一次全送，这个数只写进诊断。
    fn windows(&self) -> usize {
        let limits = Limits::default();
        let (mut windows, mut count, mut chars) = (0, 0, 0);
        for segment in &self.segments {
            let size = squeeze(segment).chars().count();
            if count == 0 || count >= limits.formula_window_segments || chars + size > limits.formula_window_chars {
                windows += 1;
                (count, chars) = (0, 0);
            }
            count += 1;
            chars += size;
        }
        windows
    }

    /// 公式多不多、容不容易翻乱。
    pub fn risk(&self, source: &str) -> Result<i64> {
        const TRIGGERS: [&str; 13] = [
            "abbreviated as", "defined as", "denoted as", "is defined as", "can be defined as", "where ", "represented by",
            "expressed as", "written as", "calculated as", "corresponds to", "refers to", "stands for",
        ];
        let prose = squeeze(&strip_placeholders(source)?);
        let lowered = prose.to_lowercase();
        let count = formula_count(source)?;
        let density = count as f64 / source.chars().count().max(1) as f64;
        let texts: Vec<String> = self.segments.iter().map(|text| squeeze(text).to_lowercase()).collect();
        let size = |text: &String| text.chars().count();
        let starts = |text: &String, words: &[&str]| words.iter().any(|word| text.starts_with(word));
        let mut micro = 0;
        for text in &texts {
            micro += usize::from(is_micro(text)?);
        }
        let mut score = 0;
        let mut add = |is_hit: bool, points: i64| score += if is_hit { points } else { 0 };
        add(TRIGGERS.iter().any(|phrase| lowered.contains(phrase)), 3);
        add(texts.iter().any(|text| (1..=32).contains(&size(text))), 1);
        add(count >= 4, 2);
        add(count >= 8, 2);
        add(prose.chars().count() >= 180, 1);
        add(density >= 0.015, 1);
        add(density >= 0.03, 1);
        let is_mostly_micro = micro as i64 >= (texts.len() as i64 - 1).max(2);
        add(is_mostly_micro, -2);
        add(!is_mostly_micro && micro > 0, -1);
        add(texts.first().is_some_and(|text| starts(text, &["the ", "a ", "an "]) && size(text) <= 24), 1);
        add(texts.iter().skip(1).any(|text| starts(text, &["which ", "where ", "that ", "is ", "are ", "can "])), 1);
        add(texts.len() >= 3, 1);
        let is_formula = |piece: &Piece| matches!(piece, Piece::Formula(_));
        add(self.pieces.iter().position(is_formula).is_some_and(|first| first <= 1), 1);
        add(self.pieces.iter().rposition(is_formula).is_some_and(|last| last + 1 < self.pieces.len()), 1);
        add(source.contains(')') && ["abbreviated as", "stands for", "denoted as"].iter().any(|phrase| lowered.contains(phrase)), 1);
        Ok(score)
    }
}

/// 只有一两个连接词的碎段。
fn is_micro(text: &str) -> Result<bool> {
    let text = squeeze(text).to_lowercase();
    let size = text.chars().count();
    let words = regex!(r"[a-z]+(?:[-'][a-z]+)?", Flags::NONE).findall(&text)?;
    let is_micro = |word: &Vec<&str>| MICRO_WORDS.contains(&word[0]);
    let (Some(first), Some(last)) = (words.first(), words.last()) else { return Ok(true) };
    let all = words.iter().all(is_micro);
    Ok((words.len() <= 4 && all) || (words.len() <= 3 && size <= 24 && (is_micro(first) || is_micro(last))))
}

/// 要不要按公式切成段翻。
pub fn translates_by_segment(item: &Value) -> Result<bool> {
    if !has_formulas(item)? || truthy(item.field("continuation_group")?) {
        return Ok(false);
    }
    let source = unit_source_text(item)?;
    let split = Split::new(source)?;
    if split.segments.is_empty() {
        return Ok(false);
    }
    let (meaningful, count) = (split.meaningful()?, formula_count(source)?);
    let prose = squeeze(&strip_placeholders(source)?).chars().count();
    Ok((4..24).contains(&count) && split.risk(source)? >= 6 && meaningful <= 16 && !(meaningful >= 5 && prose >= 180))
}

pub fn window_count(item: &Value) -> Result<usize> {
    if !has_formulas(item)? {
        return Ok(0);
    }
    Ok(Split::new(unit_source_text(item)?)?.windows())
}
