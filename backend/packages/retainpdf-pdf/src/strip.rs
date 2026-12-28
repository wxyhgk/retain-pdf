//! 删掉一页上某些区域里的字：改写内容流，删「画字」的操作，别的操作照抄原来的字节。
//!
//! 字占多大地方是估的（每个字按半个字高宽），不看字体：区域是整段的框，差一点不影响，换来不依赖字体能不能读。
//! 有的文件把字画成填色的小路径，落在区域里的也删。表单（`Do`）里的字在它的副本里删，别处还在用原来那个。
//! 区域是 PDF 自己的坐标（左下角是原点）。
//!
//! 要一个字一个字地删（同一行里标题删掉、点线和页码留着）用 [`Erase`]：按字体算每个字在哪，慢一点。

use std::collections::HashMap;
use std::ops::Range;
use std::sync::Arc;

use retainpdf_font::{apply, multiply, Matrix};

use crate::content::{Operation, Operators};
use crate::document::Document;
use crate::fonts::{Code, PdfFont};
use crate::interpret::{page_matrix, IDENTITY};
use crate::object::{Dict, Object, Ref, Stream};
use crate::text::char_box;
use crate::write::{number, write_name, write_object};

type Rect = [f64; 4];

/// 一页最多走多少个操作，防互相嵌套的表单指数级展开。用完就不再往表单里走。
const MAX_OPERATIONS: usize = 5_000_000;
/// 压住多少才算压住：平方点、占字的面积、占字的高度。
const MIN_OVERLAP: [f64; 3] = [1.0, 0.15, 0.2];
/// 填色路径多大还可能是字：高度、面积。
const MAX_GLYPH_PATH: [f64; 2] = [32.0, 3500.0];

/// 删哪里、哪里不许动。
pub struct StripAreas {
    pub remove: Vec<Rect>,
    /// 公式、保留原文的块：和 `remove` 重叠时听它的。
    pub keep: Vec<Rect>,
}

/// 一个字一个字地删。坐标是看到的样子，左上角是原点。
#[derive(Debug, Default, Clone)]
pub struct Erase {
    /// 中心落在里面的字。
    pub chars: Vec<Rect>,
    /// 整条落在里面的线条、色块。
    pub lines: Vec<Rect>,
}

enum Rule<'a> {
    Areas(&'a StripAreas),
    Erase(&'a Erase),
}

#[derive(Debug, Default, Clone, Copy, PartialEq, Eq)]
pub struct Stripped {
    /// 删了几个操作。
    pub removed: usize,
    /// 换成副本的表单有几个。
    pub forms: usize,
}

/// 一段内容流改完的样子；表单的副本等全部算完再放进文档。
struct Rewritten {
    content: Vec<u8>,
    forms: Vec<(String, Ref, Rewritten)>,
    removed: usize,
}

impl Rewritten {
    fn form_count(&self) -> usize {
        self.forms.iter().map(|(_, _, form)| 1 + form.form_count()).sum()
    }
}

fn contains(rect: &Rect, (x, y): (f64, f64)) -> bool {
    rect[0] <= x && x <= rect[2] && rect[1] <= y && y <= rect[3]
}

fn crosses(a: &Rect, b: &Rect) -> bool {
    a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1]
}

/// 字的原点在区域里，或者字被压住了一块。
fn covers_text(rect: &Rect, origin: (f64, f64), text: &Rect) -> bool {
    if contains(rect, origin) {
        return true;
    }
    let width = text[2].min(rect[2]) - text[0].max(rect[0]);
    let height = text[3].min(rect[3]) - text[1].max(rect[1]);
    if width <= 0.0 || height <= 0.0 {
        return false;
    }
    let text_height = (text[3] - text[1]).max(0.001);
    let text_area = ((text[2] - text[0]) * (text[3] - text[1])).max(0.001);
    let [area, share, tall] = MIN_OVERLAP;
    width * height >= area && width * height / text_area >= share && height / text_height >= tall
}

#[derive(Clone)]
struct TextState {
    size: f64,
    char_space: f64,
    word_space: f64,
    stretch: f64,
    rise: f64,
    /// 只有一个字一个字地删才要。
    face: Option<Arc<PdfFont>>,
}

/// 一次画字有几个字、几个空格、`TJ` 里的位移加起来多少。
#[derive(Default)]
struct Shown {
    chars: usize,
    spaces: usize,
    shift: f64,
}

impl Shown {
    fn add(&mut self, bytes: &[u8]) {
        match bytes {
            // 有的文件往双字节字符串前面加字节序标记：两个字节算一个字
            [0xFE, 0xFF, rest @ ..] => {
                self.chars += rest.len() / 2;
                self.spaces += rest.chunks_exact(2).filter(|pair| pair == &[0, b' ']).count();
            }
            _ => {
                self.chars += bytes.len();
                self.spaces += bytes.iter().filter(|b| **b == b' ').count();
            }
        }
    }

    fn of(operands: &[Object]) -> Self {
        let mut shown = Self::default();
        match operands.last() {
            Some(Object::String(bytes)) => shown.add(bytes),
            Some(Object::Array(items)) => items.iter().for_each(|item| match item {
                Object::String(bytes) => shown.add(bytes),
                other => shown.shift += other.as_f64().unwrap_or(0.0),
            }),
            Some(_) => shown.chars = 1,
            None => {}
        }
        shown
    }
}

struct State {
    ctm: Matrix,
    text: Matrix,
    line: Matrix,
    leading: f64,
    font: TextState,
    line_width: f64,
    saved: Vec<(Matrix, TextState, f64)>,
}

impl State {
    fn new(ctm: Matrix) -> Self {
        let font = TextState { size: 12.0, char_space: 0.0, word_space: 0.0, stretch: 1.0, rise: 0.0, face: None };
        Self { ctm, text: IDENTITY, line: IDENTITY, leading: 0.0, font, line_width: 1.0, saved: Vec::new() }
    }

    fn move_line(&mut self, x: f64, y: f64) {
        self.line = multiply(&[1.0, 0.0, 0.0, 1.0, x, y], &self.line);
        self.text = self.line;
    }

    /// 只改状态、不画东西的操作。操作数不够的不理。
    fn apply(&mut self, op: &Operation<'_>) -> bool {
        let count = op.operands.len();
        match op.name {
            b"q" => self.saved.push((self.ctm, self.font.clone(), self.line_width)),
            // 多出来的 `Q` 不理：退回最初的坐标会让后面全部对不上
            b"Q" => {
                if let Some(saved) = self.saved.pop() {
                    (self.ctm, self.font, self.line_width) = saved;
                }
            }
            b"cm" if count >= 6 => self.ctm = multiply(&op.numbers(), &self.ctm),
            b"BT" => (self.text, self.line) = (IDENTITY, IDENTITY),
            b"Tm" if count >= 6 => {
                self.text = op.numbers();
                self.line = self.text;
            }
            b"Td" if count >= 2 => self.move_line(op.number(0), op.number(1)),
            b"TD" if count >= 2 => {
                self.leading = -op.number(1);
                self.move_line(op.number(0), op.number(1));
            }
            b"T*" => self.move_line(0.0, -self.leading),
            b"TL" if count >= 1 => self.leading = op.number(0),
            b"Tf" if count >= 2 => self.font.size = op.number(1),
            b"Tc" if count >= 1 => self.font.char_space = op.number(0),
            b"Tw" if count >= 1 => self.font.word_space = op.number(0),
            b"Tz" if count >= 1 => self.font.stretch = (op.number(0) / 100.0).max(0.01),
            b"Ts" if count >= 1 => self.font.rise = op.number(0),
            b"w" if count >= 1 => self.line_width = op.number(0),
            b"w" | b"cm" | b"Tm" | b"Td" | b"TD" | b"TL" | b"Tf" | b"Tc" | b"Tw" | b"Tz" | b"Ts" | b"Tr" => {}
            _ => return false,
        }
        true
    }

    /// 这次画的字从哪里起、大概占哪一块（页面坐标）；然后走到它后面。
    fn show(&mut self, shown: &Shown) -> ((f64, f64), Rect) {
        let TextState { size, char_space, word_space, stretch, rise, .. } = self.font;
        let size = size.max(0.1);
        let glyph = multiply(&[size * stretch, 0.0, 0.0, size, 0.0, rise], &multiply(&self.text, &self.ctm));
        let (x, y) = (glyph[4], glyph[5]);
        let height = glyph[3].abs().max(glyph[1].abs()).max(size).max(2.0);
        let width = (size * stretch * 0.5).max(1.0) * shown.chars.max(1) as f64;
        let advance = shown.chars as f64 * (size * 0.5 + char_space) + shown.spaces as f64 * word_space - shown.shift * size / 1000.0;
        self.text = multiply(&[1.0, 0.0, 0.0, 1.0, (advance * stretch).max(1.0), 0.0], &self.text);
        ((x, y), [x, y - height * 0.35, x + width, y + height * 1.05])
    }
}

impl TextState {
    /// 画完这个字往前走多少（没乘横向拉伸）。
    fn step(&self, code: &Code) -> f64 {
        let word_space = if code.length == 1 && code.code == 32 { self.word_space } else { 0.0 };
        code.advance * self.size + self.char_space + word_space
    }
}

impl State {
    fn forward(&mut self, step: f64, font: &PdfFont) {
        let (x, y) = if font.vertical { (0.0, step) } else { (step * self.font.stretch, 0.0) };
        self.text = multiply(&[1.0, 0.0, 0.0, 1.0, x, y], &self.text);
    }

    /// 这个字的中心（页面坐标）。
    fn center(&self, code: &Code, font: &PdfFont) -> (f64, f64) {
        let TextState { size, stretch, rise, .. } = self.font;
        let mut matrix = multiply(&multiply(&[size * stretch, 0.0, 0.0, size, 0.0, rise], &self.text), &self.ctm);
        if font.vertical {
            matrix = multiply(&[1.0, 0.0, 0.0, 1.0, -code.vertical_origin.0, -code.vertical_origin.1], &matrix);
        }
        let size = (matrix[0] * matrix[3] - matrix[1] * matrix[2]).abs().sqrt();
        let bbox = char_box(&matrix, font, size, code.advance);
        ((bbox[0] + bbox[2]) / 2.0, (bbox[1] + bbox[3]) / 2.0)
    }

    /// 画这一串，`chars` 里的字不画、换成一样长的位移。没有要删的回 `None`；不管删不删都走到它后面。
    fn show_without(&mut self, operands: &[Object], chars: &[Rect]) -> Option<Vec<u8>> {
        let font = self.font.face.clone()?;
        let single;
        let items = match operands.last()? {
            Object::Array(items) => items,
            string => {
                single = [string.clone()];
                &single[..]
            }
        };
        let mut kept: Vec<Object> = Vec::new();
        let mut shift = 0.0;
        let mut removed = false;
        let flush = |kept: &mut Vec<Object>, shift: &mut f64| {
            if *shift != 0.0 {
                kept.push(Object::Real((std::mem::take(shift) * 1e3).round() / 1e3));
            }
        };
        for item in items {
            let Object::String(bytes) = item else {
                let moved = item.as_f64().unwrap_or(0.0);
                shift += moved;
                self.forward(-moved * self.font.size / 1000.0, &font);
                continue;
            };
            let (mut at, mut run) = (0, 0..0);
            for code in font.decode(bytes) {
                let next = (at + code.length).min(bytes.len());
                let center = self.center(&code, &font);
                let step = self.font.step(&code);
                self.forward(step, &font);
                if self.font.size != 0.0 && chars.iter().any(|area| contains(area, center)) {
                    if !run.is_empty() {
                        kept.push(Object::String(bytes[run].to_vec()));
                    }
                    run = next..next;
                    shift -= step * 1000.0 / self.font.size;
                    removed = true;
                } else {
                    flush(&mut kept, &mut shift);
                    run = if run.is_empty() { at..next } else { run.start..next };
                }
                at = next;
            }
            if !run.is_empty() {
                kept.push(Object::String(bytes[run].to_vec()));
            }
        }
        flush(&mut kept, &mut shift);
        removed.then(|| {
            let mut out = Vec::new();
            write_object(&mut out, &Object::Array(kept));
            out.extend_from_slice(b" TJ\n");
            out
        })
    }
}

/// 攒着还没画的路径：碰到画它的操作才知道删不删。
#[derive(Default)]
struct Path {
    parts: Vec<Range<usize>>,
    points: Vec<(f64, f64)>,
    clips: bool,
}

impl Path {
    fn record(&mut self, op: &Operation<'_>, ctm: &Matrix) {
        let mut add = |x: f64, y: f64| self.points.push(apply(ctm, x, y));
        let count = op.operands.len();
        match op.name {
            b"re" if count >= 4 => {
                let [x, y, width, height] = op.numbers();
                [(x, y), (x + width, y), (x + width, y + height), (x, y + height)].into_iter().for_each(|(x, y)| add(x, y));
            }
            b"m" | b"l" if count >= 2 => add(op.number(0), op.number(1)),
            b"c" if count >= 6 => (0..3).for_each(|i| add(op.number(i * 2), op.number(i * 2 + 1))),
            b"v" | b"y" if count >= 4 => (0..2).for_each(|i| add(op.number(i * 2), op.number(i * 2 + 1))),
            _ => {}
        }
    }

    fn rect(&self) -> Option<Rect> {
        let first = *self.points.first()?;
        let start = [first.0, first.1, first.0, first.1];
        Some(self.points.iter().fold(start, |r, p| [r[0].min(p.0), r[1].min(p.1), r[2].max(p.0), r[3].max(p.1)]))
    }

    /// 可能是一个字的大小才回它的范围。
    fn glyph_rect(&self) -> Option<Rect> {
        let rect = self.rect()?;
        let (width, height) = (rect[2] - rect[0], rect[3] - rect[1]);
        (width > 0.0 && height > 0.0 && height <= MAX_GLYPH_PATH[0] && width * height <= MAX_GLYPH_PATH[1]).then_some(rect)
    }
}

struct Stripper<'a> {
    document: &'a Document,
    rule: Rule<'a>,
    forms: bool,
    fonts: HashMap<Ref, Arc<PdfFont>>,
    /// 正在里面的表单，防自己套自己。
    active: Vec<Ref>,
    operations: usize,
}

impl Stripper<'_> {
    fn hits(&self, is_hit: impl Fn(&Rect) -> bool) -> bool {
        matches!(self.rule, Rule::Areas(areas) if areas.remove.iter().any(&is_hit) && !areas.keep.iter().any(&is_hit))
    }

    /// 这条路径不画了。
    fn drops_path(&self, path: &Path, operator: &[u8], state: &State) -> bool {
        match self.rule {
            Rule::Areas(_) => matches!(operator, b"f" | b"F" | b"f*") && path.glyph_rect().is_some_and(|rect| self.hits(|area| crosses(&rect, area))),
            Rule::Erase(erase) => {
                // 很粗的线常拿来当底色，粗的那一半也要在里面才算
                let [a, b, c, d, ..] = state.ctm;
                let is_stroked = matches!(operator, b"S" | b"s" | b"B" | b"B*" | b"b" | b"b*");
                let reach = if is_stroked { state.line_width * (a * d - b * c).abs().sqrt() / 2.0 } else { 0.0 };
                let inside = |rect: Rect| {
                    let (low, high) = ((rect[0] - reach, rect[1] - reach), (rect[2] + reach, rect[3] + reach));
                    erase.lines.iter().any(|area| contains(area, low) && contains(area, high))
                };
                operator != b"n" && path.rect().is_some_and(inside)
            }
        }
    }

    /// 走过一次画字：不删回 `None`，删了回换成什么。
    fn show(&self, op: &Operation<'_>, state: &mut State) -> Option<Vec<u8>> {
        match self.rule {
            Rule::Erase(erase) => state.show_without(&op.operands, &erase.chars),
            Rule::Areas(_) => {
                let (origin, rect) = state.show(&Shown::of(&op.operands));
                self.hits(|area| covers_text(area, origin, &rect)).then(Vec::new)
            }
        }
    }

    fn face(&mut self, op: &Operation<'_>, resources: &Object) -> Option<Arc<PdfFont>> {
        let document = self.document;
        let object = document.lookup(resources.as_dict()?, "Font").as_dict()?.get(op.name_at(0)?)?;
        let load = || Some(Arc::new(PdfFont::load(document, document.resolve(object).as_dict()?)));
        let Object::Ref(id) = object else { return load() };
        if !self.fonts.contains_key(id) {
            self.fonts.insert(*id, load()?);
        }
        self.fonts.get(id).cloned()
    }

    fn rewrite(&mut self, data: &[u8], resources: &Object, ctm: Matrix) -> Rewritten {
        let mut out = Rewritten { content: Vec::with_capacity(data.len()), forms: Vec::new(), removed: 0 };
        let mut state = State::new(ctm);
        let mut path = Path::default();
        let mut operators = Operators::new(data);
        let xobjects = resources.as_dict().and_then(|dict| self.document.lookup(dict, "XObject").as_dict());
        loop {
            let start = operators.position();
            let Some(op) = operators.next() else { break };
            let part = start..operators.position();
            self.operations += 1;
            let keep = |out: &mut Rewritten, part: Range<usize>| {
                out.content.extend_from_slice(data[part].trim_ascii_start());
                out.content.push(b'\n');
            };
            if state.apply(&op) {
                if op.name == b"Tf" && matches!(self.rule, Rule::Erase(_)) {
                    state.font.face = self.face(&op, resources);
                }
                keep(&mut out, part);
                continue;
            }
            match op.name {
                b"Do" => match xobjects.and_then(|xobjects| self.form(&op, xobjects, &state.ctm)) {
                    Some((id, form)) => {
                        out.removed += form.removed;
                        let base = op.name_at(0).unwrap_or_default();
                        let taken = |name: &str| xobjects.is_some_and(|x| x.contains(name)) || out.forms.iter().any(|(used, ..)| used == name);
                        let name = (1..).map(|i| format!("{base}_sc{i}")).find(|name| !taken(name)).unwrap_or_default();
                        write_name(&mut out.content, name.as_bytes());
                        out.content.extend_from_slice(b" Do\n");
                        out.forms.push((name, id, form));
                    }
                    None => keep(&mut out, part),
                },
                b"Tj" | b"TJ" | b"'" | b"\"" => {
                    let quoted = op.name == b"\"" && op.operands.len() >= 3;
                    if quoted {
                        (state.font.word_space, state.font.char_space) = (op.number(0), op.number(1));
                    }
                    let next_line = matches!(op.name, b"'" | b"\"");
                    if next_line {
                        state.move_line(0.0, -state.leading);
                    }
                    let Some(rest) = self.show(&op, &mut state) else {
                        keep(&mut out, part);
                        continue;
                    };
                    out.removed += 1;
                    // 字删了，换行、字距的改动要留下，后面的字才不会错位
                    if quoted {
                        out.content.extend(format!("{} Tw {} Tc\n", number(op.number(0)), number(op.number(1))).bytes());
                    }
                    if next_line {
                        out.content.extend_from_slice(b"T*\n");
                    }
                    out.content.extend_from_slice(&rest);
                }
                b"m" | b"l" | b"c" | b"v" | b"y" | b"h" | b"re" => {
                    path.record(&op, &state.ctm);
                    path.parts.push(part);
                }
                b"W" | b"W*" if !path.parts.is_empty() => {
                    path.clips = true;
                    path.parts.push(part);
                }
                b"f" | b"F" | b"f*" | b"B" | b"B*" | b"b" | b"b*" | b"S" | b"s" | b"n" if !path.parts.is_empty() => {
                    let path = std::mem::take(&mut path);
                    let remove = self.drops_path(&path, op.name, &state);
                    out.removed += usize::from(remove);
                    if !remove || path.clips {
                        path.parts.into_iter().for_each(|part| keep(&mut out, part));
                    }
                    match remove {
                        false => keep(&mut out, part),
                        // 只不画，裁剪照旧
                        true if path.clips => out.content.extend_from_slice(b"n\n"),
                        true => {}
                    }
                }
                _ => keep(&mut out, part),
            }
        }
        for part in path.parts {
            out.content.extend_from_slice(data[part].trim_ascii_start());
            out.content.push(b'\n');
        }
        out
    }

    /// `Do` 画的是表单、里面有要删的字，才回改完的内容。
    fn form(&mut self, op: &Operation<'_>, xobjects: &Dict, ctm: &Matrix) -> Option<(Ref, Rewritten)> {
        let Some(Object::Ref(id)) = xobjects.get(op.name_at(0)?).cloned() else { return None };
        let document = self.document;
        let form = document.get(id).as_stream()?;
        let is_form = document.lookup(&form.dict, "Subtype").as_name() == Some(b"Form");
        if !is_form || !self.forms || self.active.contains(&id) || self.operations > MAX_OPERATIONS {
            return None;
        }
        let content = document.decode(form).ok()?;
        let matrix = document.numbers::<6>(document.lookup(&form.dict, "Matrix")).unwrap_or(IDENTITY);
        self.active.push(id);
        let rewritten = self.rewrite(&content.data, document.lookup(&form.dict, "Resources"), multiply(&matrix, ctm));
        self.active.pop();
        (rewritten.removed > 0).then_some((id, rewritten))
    }
}

impl Document {
    /// 页面用到的资源里有没有表单。
    pub fn has_forms(&self, page: Ref) -> bool {
        let xobjects = self.inherited(page, "Resources").as_dict().and_then(|dict| self.lookup(dict, "XObject").as_dict());
        xobjects.is_some_and(|xobjects| {
            xobjects.iter().any(|(_, object)| {
                self.resolve(object).as_stream().is_some_and(|stream| self.lookup(&stream.dict, "Subtype").as_name() == Some(b"Form"))
            })
        })
    }

    /// 删掉这一页 `areas` 里的字。`forms`：要不要连表单里的一起删。什么都没删就一个字节也不动。
    pub fn strip_text(&mut self, page: Ref, areas: &StripAreas, forms: bool) -> Stripped {
        self.rewrite_page(page, Rule::Areas(areas), forms, IDENTITY)
    }

    /// 一个字一个字地删；同一次画字里没点到的留在原处。
    pub fn erase(&mut self, page: Ref, erase: &Erase) -> Stripped {
        let view = page_matrix(self, page).0;
        self.rewrite_page(page, Rule::Erase(erase), true, view)
    }

    fn rewrite_page(&mut self, page: Ref, rule: Rule<'_>, forms: bool, view: Matrix) -> Stripped {
        let resources = self.inherited(page, "Resources").clone();
        let content = self.page_content(page);
        let mut stripper = Stripper { document: self, rule, forms, fonts: HashMap::new(), active: Vec::new(), operations: 0 };
        let rewritten = stripper.rewrite(&content, &resources, view);
        let done = Stripped { removed: rewritten.removed, forms: rewritten.form_count() };
        if done.removed > 0 {
            let resources = self.with_forms(resources, rewritten.forms);
            let content = self.add(Object::Stream(Stream { dict: Dict::new(), data: rewritten.content.into() }));
            if let Some(dict) = self.get_mut(page).and_then(Object::as_dict_mut) {
                dict.set("Contents", Object::Ref(content));
                if let Some(resources) = resources {
                    dict.set("Resources", resources);
                }
            }
        }
        done
    }

    /// 把表单的副本放进文档，回一份指着副本的资源；没有副本就不用换资源。
    fn with_forms(&mut self, resources: Object, forms: Vec<(String, Ref, Rewritten)>) -> Option<Object> {
        if forms.is_empty() {
            return None;
        }
        let mut resources = resources.as_dict().cloned().unwrap_or_default();
        let mut xobjects = self.lookup(&resources, "XObject").as_dict().cloned().unwrap_or_default();
        for (name, id, form) in forms {
            let Some(original) = self.get(id).as_stream() else { continue };
            let mut dict = original.dict.clone();
            ["Length", "Filter", "DecodeParms"].into_iter().for_each(|key| dict.remove(key));
            let own = self.lookup(&dict, "Resources").clone();
            if let Some(own) = self.with_forms(own, form.forms) {
                dict.set("Resources", own);
            }
            let copy = self.add(Object::Stream(Stream { dict, data: form.content.into() }));
            xobjects.set(&name, Object::Ref(copy));
        }
        resources.set("XObject", Object::Dict(xobjects));
        Some(Object::Dict(resources))
    }
}
