//! 表格框里的文字层：逐字取位置和字号，拼成词、标上下标，再按行排好。
//!
//! 格子原文从这里取，不用 OCR 的（OCR 的格子文字约四成和原文对不上）。
use super::symbol_fonts::fix_symbol_char;
use crate::passes::pdf::{self, Pdf, TextSpan};
use crate::passes::support::{highest, lowest, max, middle, min, sort_by_floats, union, Bbox};
use crate::py::{self, Error, Result};
use retainpdf_json::Value;

/// 比本行主字号小这么多就算上下标。
const SCRIPT_SIZE_RATIO: f64 = 0.85;
/// 同一行里两段字之间的空隙小于主字号的这个比例，算同一个词。
const WORD_GAP_RATIO: f64 = 0.18;

#[derive(Clone, Debug, PartialEq)]
pub struct Word {
    pub bbox: Bbox,
    /// 上下标写成 `<sup>…</sup>`、`<sub>…</sub>`。
    pub text: String,
    pub size: f64,
}

impl Word {
    pub fn center(&self) -> f64 {
        (self.bbox[0] + self.bbox[2]) / 2.0
    }
}

/// 看起来的一行，词从左到右；至少有一个词。
#[derive(Clone, Debug, PartialEq)]
pub struct TextLine {
    pub words: Vec<Word>,
}

impl TextLine {
    pub fn top(&self) -> f64 {
        lowest(self.words.iter().map(|word| word.bbox[1])).unwrap_or(0.0)
    }

    pub fn bottom(&self) -> f64 {
        highest(self.words.iter().map(|word| word.bbox[3])).unwrap_or(0.0)
    }

    pub fn text(&self) -> String {
        self.words.iter().map(|word| word.text.as_str()).collect::<Vec<_>>().join(" ")
    }
}

#[derive(Clone, Copy, PartialEq)]
enum Script {
    Sup,
    Sub,
}

/// 一段中间没有空白、样子一样的字。
struct Piece {
    bbox: Bbox,
    text: String,
    size: f64,
    script: Option<Script>,
    baseline: f64,
}

impl Piece {
    fn markup(&self) -> String {
        let tag = match self.script {
            None => return self.text.clone(),
            Some(Script::Sup) => "sup",
            Some(Script::Sub) => "sub",
        };
        format!("<{tag}>{}</{tag}>", self.text)
    }
}

/// 一行里字数最多的字号（取到一位小数，一样多的取先出现的）。
fn main_size(spans: &[TextSpan]) -> f64 {
    let mut weights: Vec<(f64, usize)> = Vec::new();
    for span in spans {
        let size = py::round(span.size, 1);
        let count = span.chars.iter().filter(|char| !py::is_space(char.c)).count();
        match weights.iter_mut().find(|(own, _)| *own == size) {
            Some((_, total)) => *total += count,
            None => weights.push((size, count)),
        }
    }
    weights.into_iter().reduce(|best, next| if next.1 > best.1 { next } else { best }).map_or(0.0, |(size, _)| size)
}

/// `rect.contains(point)`：MuPDF 用单精度比，右边、下边不算在内；放不进单精度的框要报错。
fn contains(rect: &Bbox, [x, y]: [f64; 2]) -> Result<bool> {
    if let Some(at) = rect.iter().position(|value| value.is_finite() && value.abs() > f64::from(f32::MAX)) {
        return Err(Error::overflow(format!("in method 'fz_make_rect', argument {} of type 'float'", at + 1)));
    }
    // MuPDF 的框最大到这里。
    let [x0, y0, x1, y1] = rect.map(|value| value.clamp(-2_147_483_648.0, 2_147_483_520.0) as f32);
    let (x, y) = (x as f32, y as f32);
    Ok(x >= x0 && x < x1 && y >= y0 && y < y1)
}

fn read_pieces(pdf: &dyn Pdf, page: usize, rect: &Bbox) -> Result<Vec<Piece>> {
    let mut pieces = Vec::new();
    let blocks = pdf.text(page, Some(*rect))?.into_iter().filter(|block| block.kind == 0);
    for line in blocks.flat_map(|block| block.lines) {
        // 只要横排的字：斜着的水印、竖排的字会把好几行撑成一行。
        if line.dir[1].abs() > 0.1 || line.dir[0] < 0.0 {
            continue;
        }
        let main = main_size(&line.spans);
        let middle_of = |span: &TextSpan| (span.bbox[1] + span.bbox[3]) / 2.0;
        let is_small = |span: &TextSpan| span.size < main * SCRIPT_SIZE_RATIO;
        let mut middles: Vec<f64> = line.spans.iter().filter(|span| !is_small(span)).map(middle_of).collect();
        if middles.is_empty() {
            middles = line.spans.iter().map(middle_of).collect();
        }
        if middles.is_empty() {
            return Err(Error { kind: "ZeroDivisionError", message: "division by zero".into() });
        }
        let line_middle = middles.iter().fold(0.0, |sum, y| sum + y) / middles.len() as f64;
        for span in &line.spans {
            let script = (main > 0.0 && is_small(span))
                .then(|| if middle_of(span) < line_middle { Script::Sup } else { Script::Sub });
            // 有的符号字体拿控制字符当字画，那种不算空白。
            let is_gap = |char: char| py::is_space(char) && fix_symbol_char(&span.font, char) == char;
            for word in span.chars.split(|char| is_gap(char.c)) {
                let mut chars = Vec::new();
                for char in word {
                    let [x0, y0, x1, y1] = char.bbox;
                    if contains(rect, [(x0 + x1) / 2.0, (y0 + y1) / 2.0])? {
                        chars.push(char);
                    }
                }
                let Some(bbox) = union(chars.iter().map(|char| char.bbox)) else { continue };
                pieces.push(Piece {
                    bbox,
                    text: chars.iter().map(|char| fix_symbol_char(&span.font, char.c)).collect(),
                    size: if script.is_some() { main } else { span.size },
                    script,
                    baseline: chars.iter().fold(0.0, |sum, char| sum + char.origin[1]) / chars.len() as f64,
                });
            }
        }
    }
    Ok(pieces)
}

/// 同一行里挨得很近的片段（连上下标）拼成一个词。
fn join_words(row: Vec<&Piece>) -> Vec<Word> {
    let mut words: Vec<Word> = Vec::new();
    for piece in sort_by_floats(row, |piece| [piece.bbox[0]]) {
        let [x0, y0, x1, y1] = piece.bbox;
        match words.last_mut() {
            Some(last) if x0 - last.bbox[2] < max(piece.size, last.size) * WORD_GAP_RATIO => {
                last.text.push_str(&piece.markup());
                last.bbox = [last.bbox[0], min(last.bbox[1], y0), max(last.bbox[2], x1), max(last.bbox[3], y1)];
            }
            _ => words.push(Word { bbox: piece.bbox, text: piece.markup(), size: piece.size }),
        }
    }
    words
}

/// 表格框里的文字，按看起来的行从上到下排好。`bbox` 照文档里写的原样给。
pub fn table_text_lines(pdf: &dyn Pdf, page: usize, bbox: &Value) -> Result<Vec<TextLine>> {
    let rect = pdf::rect(&py::items(bbox)?)?;
    let mut pieces = read_pieces(pdf, page, &rect)?;
    let height = |piece: &Piece| piece.bbox[3] - piece.bbox[1];
    let typical = middle(pieces.iter().filter(|piece| piece.script.is_none()).map(height));
    if typical > 0.0 {
        // 高得离谱的（大号装饰字、竖排）不参与分行。
        pieces.retain(|piece| height(piece) <= typical * 3.0);
    }
    let mut rows = split_rows(&pieces);
    merge_loose_scripts(&mut rows, &mut pieces);
    attach_scripts(&mut rows, &pieces);
    let lines = rows.into_iter().map(|row| TextLine { words: join_words(row.iter().map(|at| &pieces[*at]).collect()) });
    Ok(sort_by_floats(lines.collect(), |line| [line.top()]))
}

/// 按基线分行，每行是第几个片段：基线差超过字号的 0.35 倍就是另一行。不看竖直方向有没有重叠：行距很紧的表会一行连一行。
fn split_rows(pieces: &[Piece]) -> Vec<Vec<usize>> {
    let baseline = |at: &usize| pieces[*at].baseline;
    let plain: Vec<usize> = (0..pieces.len()).filter(|at| pieces[*at].script.is_none()).collect();
    let mut rows: Vec<Vec<usize>> = Vec::new();
    for at in sort_by_floats(plain, |at| [baseline(at)]) {
        match rows.last_mut() {
            Some(row) if (baseline(&at) - middle(row.iter().map(baseline))).abs() <= max(pieces[at].size, 1.0) * 0.35 => {
                row.push(at);
            }
            _ => rows.push(vec![at]),
        }
    }
    sort_by_floats(rows, |row| [middle(row.iter().map(baseline))])
}

/// 字号没变小、只是抬高或压低的上下标会自己成一行：只有零星几个片段、紧贴在另一行上面或下面的，并进那一行当上下标。
fn merge_loose_scripts(rows: &mut Vec<Vec<usize>>, pieces: &mut [Piece]) {
    while let Some((at, neighbour, script)) = loose_script(rows, pieces) {
        for piece in &rows[at] {
            pieces[*piece].script = Some(script);
        }
        let row = rows[at].clone();
        rows[neighbour].extend(row);
        rows.remove(at);
    }
}

fn loose_script(rows: &[Vec<usize>], pieces: &[Piece]) -> Option<(usize, usize, Script)> {
    let baseline = |row: &[usize]| middle(row.iter().map(|at| pieces[*at].baseline));
    for (at, row) in rows.iter().enumerate() {
        let own = baseline(row);
        let size = highest(row.iter().map(|at| pieces[*at].size)).unwrap_or(0.0);
        for neighbour in [Some(at + 1), at.checked_sub(1)].into_iter().flatten() {
            let Some(other) = rows.get(neighbour).filter(|other| row.len() * 3 <= other.len()) else { continue };
            let distance = (baseline(other) - own).abs();
            if 0.0 < distance && distance <= size * 0.7 {
                return Some((at, neighbour, if own < baseline(other) { Script::Sup } else { Script::Sub }));
            }
        }
    }
    None
}

/// 上标挂到基线在它下面、最近的那一行，下标挂到上面最近的（挂到中心最近的行会把表头里的上标挂到上一行去）。
///
/// 上一步并进来的片段在这里又挂一次，结果里会写两遍：原来的 Python 就这样。
fn attach_scripts(rows: &mut [Vec<usize>], pieces: &[Piece]) {
    for (at, piece) in pieces.iter().enumerate() {
        let Some(script) = piece.script else { continue };
        let baselines: Vec<f64> = rows
            .iter()
            .map(|row| {
                let plain: Vec<f64> =
                    row.iter().filter(|at| pieces[**at].script.is_none()).map(|at| pieces[*at].baseline).collect();
                if plain.is_empty() {
                    middle(row.iter().map(|at| pieces[*at].baseline))
                } else {
                    middle(plain)
                }
            })
            .collect();
        let lowest = |best: usize, next: usize| if baselines[next] < baselines[best] { next } else { best };
        let highest = |best: usize, next: usize| if baselines[next] > baselines[best] { next } else { best };
        let all = 0..rows.len();
        let target = match script {
            Script::Sup => {
                let below = all.clone().filter(|row| baselines[*row] >= piece.baseline - 0.5);
                below.reduce(lowest).or_else(|| all.reduce(highest))
            }
            Script::Sub => {
                let above = all.clone().filter(|row| baselines[*row] <= piece.baseline + 0.5);
                above.reduce(highest).or_else(|| all.reduce(lowest))
            }
        };
        if let Some(target) = target {
            rows[target].push(at);
        }
    }
}
