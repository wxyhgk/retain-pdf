//! 几行合成一条；说明里的单位、头尾的公式留在原图上。
use super::super::support::{self, highest, Bbox};
use super::super::toc_pages::{clean, TitleLine};
use super::super::unicode::is_alpha;
use super::rows::{char_box, median, pieces, text, visible, Char, Mode, Row, RowKind};
use crate::py::{self, Error, Result};
use retainpdf_regex::regex;

pub const MATH_KEEP_REASON: &str = "math_in_description";

/// 单位：m、kg/m³、J/(kg·K)、in-lb、deg、nondimensional……上下标已经拍平成普通字。
macro_rules! unit_term {
    () => {
        concat!(
            r"\(?\s*(?:1\s*/\s*)?",
            r"(?:nondimensional|non-dimensional|dimensionless|unitless|degrees?|degs?|radians?|rad|seconds?|secs?|sec|min|hrs?|hours?|",
            r"knots?|kts|feet|ft|inch(?:es)?|in\.?|lbf|lbm|lbs?|psia|psig|psi|psf|slugs?|mph|rpm|percent|Btu|BTU|hp|dB|eV|",
            r"kcal|cal|kmol|mol|ohms?|Ω|[kMGm]?Pa|bar|atm|torr|[kMm]?J|[kMm]?W|[kM]?N|[kMm]?V|mA|A|[kMG]?Hz|K|°[CFR]|°|%|",
            r"[kmcμµn]?m|[km]?g|[mμµ]?s|m?L|g0|day|days|yr|years?)",
            r"(?:\^?\s?[-−]?\d|[⁻]?[²³¹⁰⁴⁵⁶⁷⁸⁹]+)?",
            r"\s*\)?"
        )
    };
}
macro_rules! unit {
    () => {
        concat!(unit_term!(), r"(?:\s*[/·⋅\-*×.]?\s*", unit_term!(), ")*")
    };
}

pub struct SymbolEntry {
    pub is_group: bool,
    pub mode: Mode,
    pub symbol: String,
    pub symbol_box: Option<Bbox>,
    pub separator: String,
    pub separator_box: Option<Bbox>,
    /// 要换的说明，不含单位、头尾的公式。
    pub description: String,
    pub description_lines: Vec<TitleLine>,
    pub unit: String,
    pub unit_boxes: Vec<Bbox>,
    pub formula: String,
    pub formula_boxes: Vec<Bbox>,
    /// 整条保留原文的原因，空的就是照常翻。
    pub keep_reason: &'static str,
    /// 译文最多写到哪：这一栏的右边。
    pub right_limit: f64,
    /// 用到第几行（`rows` 里的位置）。
    pub rows: Vec<usize>,
    pub source_text: String,
}

#[derive(Clone, Copy, PartialEq, Eq)]
enum Part {
    Description,
    Unit,
    Formula,
}

fn is_unit(chars: &[Char<'_>]) -> Result<bool> {
    let text = text(chars, 10.0)?;
    let text = py::strip(&text);
    Ok(!text.is_empty()
        && support::width(text) <= 24
        && regex!(concat!("^", unit!(), "$")).match_(text)?.is_some())
}

fn has_word(text: &str) -> Result<bool> {
    Ok(regex!(r"[A-Za-zÀ-ɏ]{3,}").search(text)?.is_some())
}

fn is_math(chars: &[Char<'_>]) -> Result<bool> {
    let text: String = visible(chars).map(|char| char.c).collect();
    if text.is_empty() {
        return Ok(false);
    }
    if visible(chars).any(|char| char.script || "=^_∞∂∑∏∫√±×·⋅<>≤≥≈∝∇∆Δ".contains(char.c)) {
        return Ok(true);
    }
    let slash = regex!(r"(?:^|[^A-Za-z])[A-Za-z]?\d*\s*/|/\s*\(?[A-Za-z]?\d*(?:[^A-Za-z]|$)");
    if text.contains('/') && slash.search(&text)?.is_some() {
        return Ok(true);
    }
    Ok(text.contains(|char: char| char.is_ascii_alphabetic()) && !has_word(&text)?)
}

/// 能留在原图的公式：像公式，而且（上下标以外）没有三个字母以上的词。
fn is_formula(chars: &[Char<'_>]) -> Result<bool> {
    let plain = |char: &Char<'_>| if char.is_blank() || char.script { ' ' } else { char.c };
    Ok(is_math(chars)? && !has_word(&chars.iter().map(plain).collect::<String>())?)
}

/// 按括号外的逗号、分号切段，给出每段的开头、结尾，不含逗号。
fn segments(chars: &[Char<'_>]) -> Vec<(usize, usize)> {
    let mut out = Vec::new();
    let (mut depth, mut start) = (0_usize, 0);
    for (index, char) in chars.iter().enumerate() {
        match char.c {
            '(' | '[' | '{' => depth += 1,
            ')' | ']' | '}' => depth = depth.saturating_sub(1),
            ',' | ';' if depth == 0 => {
                out.push((start, index));
                start = index + 1;
            }
            _ => {}
        }
    }
    out.push((start, chars.len()));
    out
}

/// 说明开头的公式到哪为止、行尾的单位或公式从哪开始；分开它们的逗号留在原图上。
fn kept_ends(chars: &[Char<'_>]) -> Result<(usize, usize)> {
    let segments = segments(chars);
    let segment = |index: usize| &chars[segments[index].0..segments[index].1];
    let mut last = segments.len();
    let mut tail = chars.len();
    // 行尾的括号单位：「Capsule diameter [m]」。
    let last_text = text(segment(last - 1), 10.0)?;
    let bracket = regex!(r"[(\[][^()\[\]]*[)\]]\s*$").search(&last_text)?.map(|found| py::strip(found.as_str()));
    let unit = regex!(concat!(r"^[(\[]\s*(", unit!(), r")\s*[)\]]$"));
    if bracket.map(|bracket| unit.match_(bracket)).transpose()?.flatten().is_some() {
        // 全角括号读成文字时换成了半角，这里却按原字找：Python 版一样在这里报错。
        let open = chars.iter().rposition(|char| matches!(char.c, '(' | '['));
        let open = open.ok_or_else(|| Error::value("max() arg is an empty sequence"))?;
        if chars[..open].iter().any(|char| is_alpha(char.c)) {
            tail = open;
        }
    }
    if tail == chars.len() {
        while last > 1 && (is_unit(segment(last - 1))? || is_formula(segment(last - 1))?) {
            last -= 1;
            tail = segments[last].0 - 1;
        }
    }
    let (mut first, mut head) = (0, 0);
    while last - first > 1 && is_formula(segment(first))? {
        first += 1;
        head = segments[first].0;
    }
    Ok((head, tail))
}

fn is_edge(char: &Char<'_>) -> bool {
    char.is_blank() || matches!(char.c, ',' | ';')
}

fn description_line(chars: &[Char<'_>]) -> Result<Option<TitleLine>> {
    let pieces = pieces(chars);
    if pieces.is_empty() {
        return Ok(None);
    }
    let mut line = TitleLine::new(&pieces)?;
    // Python 版想把上下标排除在外，但判断永远不成立，这里照样全算。
    line.size = py::round(median(pieces.iter().map(|piece| piece.size)).unwrap_or(line.size), 2);
    let baseline = highest(pieces.iter().map(|piece| piece.baseline)).filter(|y| *y != 0.0);
    line.baseline = py::round(baseline.unwrap_or(line.baseline), 2);
    line.text = text(chars, if line.size == 0.0 { 10.0 } else { line.size })?;
    Ok(Some(line))
}

impl SymbolEntry {
    fn new(rows: &[Row<'_>], members: Vec<usize>, mode: Mode, columns: &[(f64, f64)]) -> Result<Self> {
        let head = &rows[members[0]];
        let or = |size: f64, fallback: f64| if size == 0.0 { fallback } else { size };
        let size = or(head.size, 10.0);
        let mut source = Vec::new();
        for row in &members {
            source.push(text(&rows[*row].chars, or(rows[*row].size, size))?);
        }
        let mut entry = Self {
            is_group: head.kind == RowKind::Group,
            mode,
            symbol: String::new(),
            symbol_box: None,
            separator: String::new(),
            separator_box: None,
            description: String::new(),
            description_lines: Vec::new(),
            unit: String::new(),
            unit_boxes: Vec::new(),
            formula: String::new(),
            formula_boxes: Vec::new(),
            keep_reason: "",
            right_limit: py::round(columns[head.column].1, 2),
            rows: Vec::new(),
            source_text: source.join(" "),
        };
        if head.kind == RowKind::Entry {
            entry.symbol = text(&head.symbol, size)?;
            entry.symbol_box = Some(char_box(&head.symbol));
            if let Some(separator) = head.separator {
                entry.separator = separator.c.to_string();
                entry.separator_box = Some(char_box(&[separator]));
            }
        }
        let lines: Vec<&[Char<'_>]> = members.iter().map(|row| rows[*row].description.as_slice()).collect();
        entry.split_description(&lines)?;
        entry.rows = members;
        Ok(entry)
    }

    /// 说明的字分成要换的说明、行尾的单位或公式、开头的公式。
    fn split_description(&mut self, lines: &[&[Char<'_>]]) -> Result<()> {
        let chars = lines.concat();
        let (mut head, mut tail) = (0, chars.len());
        if !self.is_group && !chars.is_empty() {
            (head, tail) = kept_ends(&chars)?;
            let unit: Vec<Char<'_>> = chars[tail..].iter().copied().skip_while(is_edge).collect();
            self.unit = text(&unit, 10.0)?;
            let formula = &chars[..head.min(tail)];
            let end = formula.iter().rposition(|char| !is_edge(char)).map_or(0, |end| end + 1);
            self.formula = text(&formula[..end], 10.0)?;
            let rest = &chars[head.min(tail)..tail];
            if is_math(rest)? || rest.iter().filter(|char| is_alpha(char.c)).count() < 2 {
                // 中间夹着公式，或者剩不下字。
                self.keep_reason = MATH_KEEP_REASON;
            }
        }
        let part = |index: usize| match index {
            index if index >= tail => Part::Unit,
            index if index < head => Part::Formula,
            _ => Part::Description,
        };
        let mut start = 0;
        for line in lines {
            let of = |wanted: Part| {
                let own = line.iter().enumerate().filter(move |(at, _)| part(start + at) == wanted);
                own.map(|(_, char)| *char).collect::<Vec<_>>()
            };
            let mut description = of(Part::Description);
            let end = description.iter().rposition(|char| !is_edge(char)).map_or(0, |end| end + 1);
            description.truncate(end);
            let from = description.iter().position(|char| !char.is_blank()).unwrap_or(0);
            self.description_lines.extend(description_line(&description[from..])?);
            for (wanted, boxes) in [(Part::Unit, &mut self.unit_boxes), (Part::Formula, &mut self.formula_boxes)] {
                let mut kept = of(wanted);
                kept.retain(|char| !is_edge(char));
                if !kept.is_empty() {
                    boxes.push(char_box(&kept));
                }
            }
            start += line.len();
        }
        let texts: Vec<&str> = self.description_lines.iter().map(|line| line.text.as_str()).collect();
        self.description = clean(&texts.join(" "))?;
        Ok(())
    }

    /// 只框说明的字。
    pub fn bbox(&self) -> Bbox {
        support::union(self.description_lines.iter().map(|line| line.bbox)).unwrap_or_default()
    }
}

pub fn build_entries(rows: &[Row<'_>], mode: Mode, columns: &[(f64, f64)]) -> Result<Vec<SymbolEntry>> {
    let mut groups: Vec<Vec<usize>> = Vec::new();
    let mut open = false;
    for (index, row) in rows.iter().enumerate() {
        match (row.kind, groups.last_mut()) {
            (RowKind::Entry | RowKind::Group, _) => groups.push(vec![index]),
            (RowKind::Continuation, Some(group)) if open => group.push(index),
            _ => {
                open = false;
                continue;
            }
        }
        open = true;
    }
    let mut entries = Vec::new();
    for group in groups {
        let entry = SymbolEntry::new(rows, group, mode, columns)?;
        if !entry.description_lines.is_empty() {
            entries.push(entry);
        }
    }
    Ok(entries)
}
