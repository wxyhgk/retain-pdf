//! 取文字：把一个个字按位置拼成行和块。坐标是看到的页面（左上角原点，点）。
//!
//! 按内容流里的先后走：和上一个字在同一条基线上、离得不远的接着写；往下挪了一两行的另起一行；更远的另起一块。
//! 字和字之间空得多、又没有空格的，补一个空格。

use std::sync::Arc;

use retainpdf_font::{apply, multiply, Matrix};

use crate::document::Document;
use crate::fonts::PdfFont;
use crate::interpret::{IDENTITY, page_matrix, run_page, Device, ShownGlyph};
use crate::object::Ref;
use crate::Result;

/// 都以字号为 1。
const SAME_PLACE: f64 = 0.1;
const SPACE: f64 = 0.15;
const LONGEST_GAP: f64 = 0.8;
const BASELINE: f64 = 0.8;
const NEXT_LINE: f64 = 1.5;
/// 起笔的位置比上一行行首靠右不到这么多点，算没有缩进。
const ALIGNED: f64 = 0.5;

pub type Rect = [f64; 4];

#[derive(Debug, Clone)]
pub struct Char {
    pub c: char,
    /// 内容流里的字符码。
    pub code: u32,
    pub origin: (f64, f64),
    pub bbox: Rect,
    /// 不可见的字（扫描件上的识别层，或完全透明）。
    pub invisible: bool,
}

#[derive(Debug, Clone)]
pub struct Span {
    pub font: Arc<PdfFont>,
    pub size: f64,
    pub bbox: Rect,
    pub chars: Vec<Char>,
}

#[derive(Debug, Clone)]
pub struct Line {
    pub bbox: Rect,
    /// 书写方向的单位向量。
    pub direction: (f64, f64),
    pub vertical: bool,
    pub spans: Vec<Span>,
}

#[derive(Debug, Clone)]
pub struct Block {
    pub bbox: Rect,
    pub lines: Vec<Line>,
}

#[derive(Debug, Clone)]
pub struct TextPage {
    pub width: f64,
    pub height: f64,
    pub blocks: Vec<Block>,
}

#[derive(Debug, Clone, PartialEq)]
pub struct Word {
    pub bbox: Rect,
    pub text: String,
    pub block: usize,
    pub line: usize,
}

pub(crate) const EMPTY: Rect = [f64::INFINITY, f64::INFINITY, f64::NEG_INFINITY, f64::NEG_INFINITY];

pub(crate) fn join(into: &mut Rect, other: &Rect) {
    *into = [into[0].min(other[0]), into[1].min(other[1]), into[2].max(other[2]), into[3].max(other[3])];
}

impl Span {
    pub fn text(&self) -> String {
        self.chars.iter().map(|ch| ch.c).collect()
    }
}

impl Document {
    /// 页面转好以后的宽、高（点）。四条边先取成单精度再相减，和 PyMuPDF 给的一样。
    pub fn page_size(&self, page: Ref) -> (f64, f64) {
        let [x0, y0, x1, y1] = self.visible_box(page).map(|side| side as f32);
        let (width, height) = (f64::from(x1 - x0), f64::from(y1 - y0));
        if self.rotation(page) % 180 == 0 { (width, height) } else { (height, width) }
    }

    /// 一页的文字。
    pub fn text_page(&self, page: Ref) -> Result<TextPage> {
        self.text_in(page, None)
    }

    /// 一页里 `clip` 碰到的字（左上角原点的页面坐标）。拼行、分块也只看这些字。
    pub fn text_in(&self, page: Ref, clip: Option<Rect>) -> Result<TextPage> {
        let (_, width, height) = page_matrix(self, page);
        let mut builder = Builder { area: clip.unwrap_or([0.0, 0.0, width, height]), blocks: Vec::new(), pen: None };
        run_page(self, page, &IDENTITY, &mut builder)?;
        let mut blocks = builder.blocks;
        for block in &mut blocks {
            block.bbox = EMPTY;
            for line in &mut block.lines {
                line.bbox = EMPTY;
                for span in &mut line.spans {
                    span.bbox = EMPTY;
                    span.chars.iter().for_each(|ch| join(&mut span.bbox, &ch.bbox));
                    join(&mut line.bbox, &span.bbox);
                }
                join(&mut block.bbox, &line.bbox);
            }
        }
        Ok(TextPage { width, height, blocks })
    }

    /// 按画的先后，一次显示一段；看得见看不见的都有，不拼行。
    pub fn text_runs(&self, page: Ref) -> Result<Vec<Run>> {
        let mut runs = Runs { runs: Vec::new(), last: None };
        run_page(self, page, &IDENTITY, &mut runs)?;
        Ok(runs.runs)
    }
}

/// 同一个文本对象里、同一种字体字号画出来的一段。
#[derive(Debug, Clone, PartialEq)]
pub struct Run {
    /// `Tr`：0 填充、1 描边、2 都有、3 不可见。
    pub mode: i64,
    pub opacity: f64,
    pub bbox: Rect,
    pub text: String,
}

struct Runs {
    runs: Vec<Run>,
    /// 上一个字的文本对象、字体、大小。
    last: Option<(usize, *const PdfFont, [f64; 4])>,
}

impl Device<'_> for Runs {
    fn glyph(&mut self, glyph: &ShownGlyph<'_>) {
        let matrix = &glyph.matrix;
        let size = (matrix[0] * matrix[3] - matrix[1] * matrix[2]).abs().sqrt();
        if size == 0.0 || !size.is_finite() {
            return;
        }
        let key = (glyph.object, Arc::as_ptr(glyph.font), [matrix[0], matrix[1], matrix[2], matrix[3]]);
        if self.last != Some(key) || self.runs.last().is_some_and(|run| (run.mode, run.opacity) != (glyph.mode & 3, glyph.opacity)) {
            self.runs.push(Run { mode: glyph.mode & 3, opacity: glyph.opacity, bbox: EMPTY, text: String::new() });
            self.last = Some(key);
        }
        if let Some(run) = self.runs.last_mut() {
            join(&mut run.bbox, &char_box(matrix, glyph.font, size, glyph.advance));
            run.text.push_str(if glyph.code.text.is_empty() { "\u{fffd}" } else { &glyph.code.text });
        }
    }
}

impl TextPage {
    /// 每行的字后面跟一个换行。
    pub fn text(&self) -> String {
        let mut out = String::new();
        for line in self.blocks.iter().flat_map(|block| &block.lines) {
            out.extend(line.spans.iter().flat_map(|span| &span.chars).map(|ch| ch.c));
            out.push('\n');
        }
        out
    }

    /// 按空白切成词，带着在第几块、第几行。
    pub fn words(&self) -> Vec<Word> {
        let mut words = Vec::new();
        for (block, lines) in self.blocks.iter().enumerate() {
            for (line, content) in lines.lines.iter().enumerate() {
                let mut word: Option<Word> = None;
                for ch in content.spans.iter().flat_map(|span| &span.chars) {
                    if ch.c <= ' ' || ch.c == '\u{a0}' {
                        words.extend(word.take());
                        continue;
                    }
                    let word = word.get_or_insert_with(|| Word { bbox: EMPTY, text: String::new(), block, line });
                    word.text.push(ch.c);
                    join(&mut word.bbox, &ch.bbox);
                }
                words.extend(word);
            }
        }
        words
    }
}

/// 上一个字写完以后的位置。
struct Pen {
    at: (f64, f64),
    start: (f64, f64),
    direction: (f64, f64),
    vertical: bool,
    c: char,
    /// 第几个文本对象。
    object: usize,
}

struct Builder {
    /// 这块以外的字不要。
    area: Rect,
    blocks: Vec<Block>,
    pen: Option<Pen>,
}

enum Step {
    Block,
    Line,
    Space,
    Same,
}

impl Builder {
    fn step(&self, start: (f64, f64), direction: (f64, f64), size: f64, vertical: bool, object: usize) -> Step {
        let Some(pen) = &self.pen else { return Step::Block };
        let along = pen.direction.0 * direction.0 + pen.direction.1 * direction.1;
        if pen.vertical != vertical || along < 0.95 {
            return Step::Block;
        }
        let (dx, dy) = (start.0 - pen.at.0, start.1 - pen.at.1);
        let gap = (dx * direction.0 + dy * direction.1) / size;
        let drop = (dy * direction.0 - dx * direction.1) / size;
        if drop.abs() < BASELINE {
            if gap.abs() < SPACE || gap < 0.0 && gap > -LONGEST_GAP {
                return Step::Same;
            }
            if gap > 0.0 && gap < LONGEST_GAP {
                return Step::Space;
            }
            return Step::Line;
        }
        if drop.abs() > NEXT_LINE {
            return Step::Block;
        }
        // 往右缩进、又是新的一段文本对象：另起一段
        let line = self.blocks.last().and_then(|block| block.lines.last());
        let first = line.and_then(|line| line.spans.first()).and_then(|span| span.chars.first());
        let indented = first.is_some_and(|first| start.0 - first.origin.0 > ALIGNED);
        if object != pen.object && !vertical && indented {
            return Step::Block;
        }
        Step::Line
    }
}

/// 这个字后面空出来的地方要不要补空格：西文要，中日韩文字和数学符号不要。
fn spaced(c: char) -> bool {
    c != ' ' && matches!(u32::from(c), 0..=0x6ff | 0x2000..=0x20cf)
}

fn normalized(x: f64, y: f64) -> (f64, f64) {
    let length = x.hypot(y);
    if length > 0.0 { (x / length, y / length) } else { (1.0, 0.0) }
}

/// 字框的上下沿：字体写得不足一个字高的，按比例撑到一个字号。
fn extent(font: &PdfFont, size: f64, matrix: &Matrix) -> (f64, f64) {
    let (ascent, descent) = (font.ascent, font.descent);
    if ascent < 1e-3 {
        return (0.9, -0.1);
    }
    if ascent - descent < 1.0 {
        let height = (ascent - descent) * matrix[2].hypot(matrix[3]) / size;
        return (ascent / height, descent / height);
    }
    (ascent, descent)
}

pub(crate) fn char_box(matrix: &Matrix, font: &PdfFont, size: f64, advance: f64) -> Rect {
    let (ascent, descent) = extent(font, size, matrix);
    let corners = if font.vertical {
        [(0.0, 0.0), (1.0, 0.0), (0.0, advance), (1.0, advance)]
    } else {
        [(0.0, descent), (advance, descent), (0.0, ascent), (advance, ascent)]
    };
    let mut bbox = EMPTY;
    for (x, y) in corners {
        let (x, y) = apply(matrix, x, y);
        join(&mut bbox, &[x, y, x, y]);
    }
    bbox
}

/// 字的墨迹碰没碰到 `area`。空格这类没有墨迹的看原点在不在里面。
fn touches(area: &Rect, bbox: &Rect, glyph: &ShownGlyph<'_>, size: f64) -> bool {
    let overlaps = |b: &Rect| b[0] < area[2] && b[2] > area[0] && b[1] < area[3] && b[3] > area[1];
    if bbox[0] >= area[0] && bbox[1] >= area[1] && bbox[2] <= area[2] && bbox[3] <= area[3] {
        return true;
    }
    // 墨迹可以伸出字框，但伸不了太远；差得远的不用看轮廓
    let reach = 4.0 * size;
    if !overlaps(&[bbox[0] - reach, bbox[1] - reach, bbox[2] + reach, bbox[3] + reach]) {
        return false;
    }
    let (Some(program), Some(index)) = (&glyph.font.program, glyph.code.glyph) else { return overlaps(bbox) };
    let Some(mut outline) = program.outline(index) else { return overlaps(bbox) };
    outline.transform(&multiply(&program.font_matrix(index), &glyph.matrix));
    match outline.bounds() {
        Some(ink) => overlaps(&ink),
        None => {
            let (x, y) = (glyph.matrix[4], glyph.matrix[5]);
            (area[0]..=area[2]).contains(&x) && (area[1]..=area[3]).contains(&y)
        }
    }
}

impl Device<'_> for Builder {
    fn glyph(&mut self, glyph: &ShownGlyph<'_>) {
        let matrix = &glyph.matrix;
        let font = glyph.font;
        let size = (matrix[0] * matrix[3] - matrix[1] * matrix[2]).abs().sqrt();
        if size == 0.0 || !size.is_finite() {
            return;
        }
        let start = (matrix[4], matrix[5]);
        let end = if font.vertical { apply(matrix, 0.0, glyph.advance) } else { apply(matrix, glyph.advance, 0.0) };
        let direction = if font.vertical { normalized(-matrix[2], -matrix[3]) } else { normalized(matrix[0], matrix[1]) };
        let bbox = char_box(matrix, font, size, glyph.advance);
        if !touches(&self.area, &bbox, glyph, size) {
            return;
        }
        let invisible = glyph.mode & 3 == 3 || glyph.opacity == 0.0;
        let text = if glyph.code.text.is_empty() { "\u{fffd}" } else { &glyph.code.text };
        for (index, c) in text.chars().enumerate() {
            // 一个字形对应几个字（连字）：宽度都算在第一个上
            let (start, bbox) = if index == 0 {
                (start, bbox)
            } else {
                (end, char_box(&[matrix[0], matrix[1], matrix[2], matrix[3], end.0, end.1], font, size, 0.0))
            };
            self.push(c, glyph.code.code, start, end, bbox, direction, size, font, invisible, glyph.object);
        }
    }
}

impl Builder {
    #[allow(clippy::too_many_arguments)]
    fn push(&mut self, c: char, code: u32, start: (f64, f64), end: (f64, f64), bbox: Rect, direction: (f64, f64), size: f64, font: &Arc<PdfFont>, invisible: bool, object: usize) {
        // 重影（同一个字稍微错开再画一遍当粗体）只留一个
        if let Some(pen) = self.pen.as_ref().filter(|pen| pen.c == c) {
            let shift = (start.0 - pen.start.0).hypot(start.1 - pen.start.1);
            if shift < SAME_PLACE * size {
                return;
            }
        }
        let step = self.step(start, direction, size, font.vertical, object);
        if matches!(step, Step::Block) {
            self.blocks.push(Block { bbox: EMPTY, lines: Vec::new() });
        }
        let block = self.blocks.last_mut().expect("a block was just added");
        if matches!(step, Step::Block | Step::Line) {
            block.lines.push(Line { bbox: EMPTY, direction, vertical: font.vertical, spans: Vec::new() });
        }
        let line = block.lines.last_mut().expect("a line was just added");
        let same = |span: &Span| Arc::ptr_eq(&span.font, font) && (span.size - size).abs() < 0.01;
        if !line.spans.last().is_some_and(same) {
            line.spans.push(Span { font: font.clone(), size, bbox: EMPTY, chars: Vec::new() });
        }
        let span = line.spans.last_mut().expect("a span was just added");
        if let (Step::Space, Some(pen)) = (&step, &self.pen) {
            if c != ' ' && spaced(pen.c) {
                let bbox = [pen.at.0.min(bbox[0]), bbox[1], pen.at.0.max(bbox[0]), bbox[3]];
                span.chars.push(Char { c: ' ', code: 32, origin: pen.at, bbox, invisible });
            }
        }
        span.chars.push(Char { c, code, origin: start, bbox, invisible });
        self.pen = Some(Pen { at: end, start, direction, vertical: font.vertical, c, object });
    }
}
