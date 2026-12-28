//! 执行页面的内容流：管图形状态、坐标、资源、嵌套的表单，把画出来的东西一样样交给 [`Device`]。

use std::collections::{HashMap, HashSet, VecDeque};
use std::sync::Arc;

use retainpdf_font::{multiply, Matrix};

use crate::cmap::utf16;
use crate::content::{Operation, Operators};
use crate::document::Document;
use crate::fonts::{Code, PdfFont};
use crate::object::{Dict, Object, Ref, Stream};
use crate::Result;

const MAX_FORM_DEPTH: usize = 24;
const MAX_STATE_DEPTH: usize = 512;
/// 一页最多执行多少个操作，防互相嵌套的表单指数级展开。
const MAX_OPERATIONS: usize = 50_000_000;

pub(crate) const IDENTITY: Matrix = [1.0, 0.0, 0.0, 1.0, 0.0, 0.0];

/// 画一个字。
pub(crate) struct ShownGlyph<'a> {
    pub font: &'a Arc<PdfFont>,
    pub code: &'a Code,
    /// 字高为 1 的坐标 → 页面坐标（左上角是原点、往下是正）。平移部分就是这个字的原点。
    pub matrix: Matrix,
    /// 走到下一个字之前，沿书写方向实际走了多少（字高为 1，不含字间距）。
    pub advance: f64,
    /// `Tr`：0 填充、1 描边、2 都有、3 不可见，加 4 是同时当裁剪。
    pub mode: i64,
    pub opacity: f64,
    /// 第几段文本：`BT`、换颜色、换图形状态、标记内容的边界都另起一段。
    pub object: usize,
}

pub(crate) trait Device {
    fn glyph(&mut self, glyph: &ShownGlyph<'_>);
}

#[derive(Clone)]
struct State {
    ctm: Matrix,
    font: Option<Arc<PdfFont>>,
    size: f64,
    char_space: f64,
    word_space: f64,
    /// 横向缩放，1 是原样。
    stretch: f64,
    leading: f64,
    rise: f64,
    mode: i64,
    fill_opacity: f64,
    stroke_opacity: f64,
}

struct Interpreter<'a> {
    document: &'a Document,
    device: &'a mut dyn Device,
    fonts: HashMap<FontKey, Arc<PdfFont>>,
    hidden_layers: HashSet<Ref>,
    operations: usize,
    /// 正在 `/ActualText` 标记里：还没分给字形的字，和标记里有没有画过字。
    actual_text: Option<(VecDeque<char>, bool)>,
    text_objects: usize,
}

#[derive(PartialEq, Eq, Hash)]
enum FontKey {
    Object(Ref),
    /// 直接写在资源里的字体：按字典的地址认。
    Inline(usize),
}

/// 页面坐标（左下角原点、可能带旋转）→ 看到的样子（左上角原点）。
pub(crate) fn page_matrix(document: &Document, page: Ref) -> (Matrix, f64, f64) {
    let [x0, y0, x1, y1] = document.visible_box(page);
    let (width, height) = (x1 - x0, y1 - y0);
    match document.rotation(page) {
        90 => ([0.0, 1.0, 1.0, 0.0, -y0, -x0], height, width),
        180 => ([-1.0, 0.0, 0.0, 1.0, x1, -y0], width, height),
        270 => ([0.0, -1.0, -1.0, 0.0, y1, x1], height, width),
        _ => ([1.0, 0.0, 0.0, -1.0, -x0, y1], width, height),
    }
}

pub(crate) fn run_page(document: &Document, page: Ref, device: &mut dyn Device) -> Result<()> {
    let empty = Dict::new();
    let resources = document.inherited(page, "Resources").as_dict().unwrap_or(&empty);
    let content = document.page_content(page);
    let mut interpreter =
        Interpreter { document, device, fonts: HashMap::new(), hidden_layers: hidden_layers(document), operations: 0, text_objects: 0, actual_text: None };
    let state = State {
        ctm: page_matrix(document, page).0,
        font: None,
        size: 0.0,
        char_space: 0.0,
        word_space: 0.0,
        stretch: 1.0,
        leading: 0.0,
        rise: 0.0,
        mode: 0,
        fill_opacity: 1.0,
        stroke_opacity: 1.0,
    };
    interpreter.run(&content, resources, state.clone(), 0);
    for annotation in document.get(page).as_dict().map(|page| document.lookup(page, "Annots")).and_then(Object::as_array).unwrap_or_default() {
        interpreter.annotation(annotation, &state);
    }
    Ok(())
}

/// 默认不显示的图层。
fn hidden_layers(document: &Document) -> HashSet<Ref> {
    let refs = |object: &Object| -> Vec<Ref> {
        let items = object.as_array().unwrap_or_default().iter();
        items.filter_map(|item| if let Object::Ref(id) = item { Some(*id) } else { None }).collect()
    };
    let Some(properties) = document.root().ok().and_then(|root| document.lookup(root, "OCProperties").as_dict()) else {
        return HashSet::new();
    };
    let Some(settings) = document.lookup(properties, "D").as_dict() else { return HashSet::new() };
    let mut hidden: HashSet<Ref> = HashSet::new();
    if document.lookup(settings, "BaseState").as_name() == Some(b"OFF") {
        hidden.extend(refs(document.lookup(properties, "OCGs")));
        for shown in refs(document.lookup(settings, "ON")) {
            hidden.remove(&shown);
        }
    }
    hidden.extend(refs(document.lookup(settings, "OFF")));
    hidden
}

impl Interpreter<'_> {
    /// `/OC` 指的图层（或图层组合）现在是不是藏着的。
    fn hidden(&self, layer: Option<&Object>) -> bool {
        if self.hidden_layers.is_empty() {
            return false;
        }
        let Some(layer) = layer else { return false };
        if let Object::Ref(id) = layer {
            if self.hidden_layers.contains(id) {
                return true;
            }
        }
        let Some(dict) = self.document.resolve(layer).as_dict() else { return false };
        if self.document.lookup(dict, "Type").as_name() != Some(b"OCMD") {
            return false;
        }
        let members: Vec<bool> = match dict.get("OCGs") {
            Some(Object::Ref(id)) if self.document.get(*id).as_array().is_none() => vec![self.hidden_layers.contains(id)],
            Some(other) => {
                let items = self.document.resolve(other).as_array().unwrap_or_default().iter();
                items.map(|item| matches!(item, Object::Ref(id) if self.hidden_layers.contains(id))).collect()
            }
            None => return false,
        };
        if members.is_empty() {
            return false;
        }
        match self.document.lookup(dict, "P").as_name() {
            Some(b"AllOn") => members.contains(&true),
            Some(b"AnyOff") => !members.contains(&true),
            Some(b"AllOff") => members.contains(&false),
            _ => !members.contains(&false),
        }
    }

    fn annotation(&mut self, annotation: &Object, state: &State) {
        let document = self.document;
        let Some(dict) = document.resolve(annotation).as_dict() else { return };
        let flags = document.lookup(dict, "F").as_int().unwrap_or(0);
        // 隐藏、不显示；弹出的便签不画
        if flags & 0b10_0010 != 0 || document.lookup(dict, "Subtype").as_name() == Some(b"Popup") || self.hidden(dict.get("OC")) {
            return;
        }
        let Some(appearance) = document.lookup(dict, "AP").as_dict() else { return };
        let form = match document.lookup(appearance, "N") {
            Object::Stream(stream) => stream,
            Object::Dict(states) => {
                let selected = document.lookup(dict, "AS").as_name().and_then(|name| std::str::from_utf8(name).ok());
                match selected.map(|name| document.lookup(states, name)) {
                    Some(Object::Stream(stream)) => stream,
                    _ => return,
                }
            }
            _ => return,
        };
        let (Some(rect), Some(bbox)) =
            (document.numbers::<4>(document.lookup(dict, "Rect")), document.numbers::<4>(document.lookup(&form.dict, "BBox")))
        else {
            return;
        };
        // 外观的框（变换以后）摆进注释的位置
        let matrix = document.numbers(document.lookup(&form.dict, "Matrix")).unwrap_or(IDENTITY);
        let corners = [(0, 1), (2, 1), (0, 3), (2, 3)].map(|(x, y)| retainpdf_font::apply(&matrix, bbox[x], bbox[y]));
        let range = |values: [f64; 4]| (values.iter().copied().fold(f64::MAX, f64::min), values.iter().copied().fold(f64::MIN, f64::max));
        let (left, right) = range(corners.map(|corner| corner.0));
        let (bottom, top) = range(corners.map(|corner| corner.1));
        let (x0, x1) = (rect[0].min(rect[2]), rect[0].max(rect[2]));
        let (y0, y1) = (rect[1].min(rect[3]), rect[1].max(rect[3]));
        let scale = |size: f64, target: f64| if size > 0.0 { target / size } else { 1.0 };
        let (sx, sy) = (scale(right - left, x1 - x0), scale(top - bottom, y1 - y0));
        let place = [sx, 0.0, 0.0, sy, x0 - left * sx, y0 - bottom * sy];
        let mut state = state.clone();
        state.ctm = multiply(&place, &state.ctm);
        self.form(form, &Dict::new(), &state, 0);
    }

    fn form(&mut self, form: &Stream, resources: &Dict, state: &State, depth: usize) {
        if depth >= MAX_FORM_DEPTH || self.hidden(form.dict.get("OC")) {
            return;
        }
        let Ok(decoded) = self.document.decode(form) else { return };
        let own = self.document.lookup(&form.dict, "Resources").as_dict().unwrap_or(resources);
        let mut state = state.clone();
        if let Some(matrix) = self.document.numbers(self.document.lookup(&form.dict, "Matrix")) {
            state.ctm = multiply(&matrix, &state.ctm);
        }
        self.run(&decoded.data, own, state, depth + 1);
    }

    fn run(&mut self, content: &[u8], resources: &Dict, state: State, depth: usize) {
        let mut state = state;
        let mut saved: Vec<State> = Vec::new();
        let (mut text, mut line) = (IDENTITY, IDENTITY);
        // 每层标记内容藏不藏；任何一层藏着就不画
        let mut marks: Vec<bool> = Vec::new();
        // `/ActualText` 是在第几层标记里开始的
        let mut actual_text_mark = usize::MAX;
        for operation in Operators::new(content) {
            self.operations += 1;
            if self.operations > MAX_OPERATIONS {
                return;
            }
            let hidden = marks.contains(&true);
            if let b"q" | b"Q" | b"cm" | b"gs" | b"g" | b"G" | b"rg" | b"RG" | b"k" | b"K" | b"cs" | b"CS" | b"sc" | b"SC" | b"scn" | b"SCN" | b"BMC" | b"BDC" | b"EMC" =
                operation.name
            {
                self.text_objects += 1;
            }
            match operation.name {
                b"q" => {
                    if saved.len() < MAX_STATE_DEPTH {
                        saved.push(state.clone());
                    }
                }
                b"Q" => {
                    if let Some(previous) = saved.pop() {
                        state = previous;
                    }
                }
                b"cm" => state.ctm = multiply(&operation.numbers(), &state.ctm),
                b"gs" => self.graphics_state(&operation, resources, &mut state),
                b"BDC" => {
                    let layer = operation.name_at(0) == Some("OC");
                    let properties = self.document.lookup(resources, "Properties").as_dict();
                    let target = operation.name_at(1).and_then(|name| properties?.get(name));
                    marks.push(layer && self.hidden(target));
                    let inline = operation.operands.get(1).filter(|operand| operand.as_dict().is_some()).or(target);
                    let dict = inline.and_then(|properties| self.document.resolve(properties).as_dict());
                    let replaced = dict.map(|dict| self.document.lookup(dict, "ActualText"));
                    if let (Some(Object::String(text)), None) = (replaced, &self.actual_text) {
                        self.actual_text = Some((text_string(text).chars().collect(), false));
                        actual_text_mark = marks.len();
                    }
                }
                b"BMC" => marks.push(false),
                b"EMC" => {
                    if marks.len() == actual_text_mark {
                        actual_text_mark = usize::MAX;
                        let (rest, used) = self.actual_text.take().unwrap_or_default();
                        let rest: String = rest.into_iter().collect();
                        if let Some(font) = state.font.clone().filter(|_| used && !rest.is_empty() && !hidden) {
                            let code = Code { text: rest, ..Code::default() };
                            self.draw(&font, &code, &state, &text);
                        }
                    }
                    marks.pop();
                }
                b"BT" => {
                    self.text_objects += 1;
                    (text, line) = (IDENTITY, IDENTITY);
                }
                b"Tc" => state.char_space = operation.number(0),
                b"Tw" => state.word_space = operation.number(0),
                b"Tz" => state.stretch = operation.number(0) / 100.0,
                b"TL" => state.leading = operation.number(0),
                b"Ts" => state.rise = operation.number(0),
                b"Tr" => state.mode = operation.number(0) as i64,
                b"Tf" => {
                    state.size = operation.number(1);
                    let found = operation.name_at(0).and_then(|name| self.font(resources, name));
                    state.font = found.or(state.font);
                }
                b"Td" => {
                    line = multiply(&[1.0, 0.0, 0.0, 1.0, operation.number(0), operation.number(1)], &line);
                    text = line;
                }
                b"TD" => {
                    state.leading = -operation.number(1);
                    line = multiply(&[1.0, 0.0, 0.0, 1.0, operation.number(0), operation.number(1)], &line);
                    text = line;
                }
                b"Tm" => {
                    line = operation.numbers();
                    text = line;
                }
                b"T*" | b"'" | b"\"" => {
                    if operation.name == b"\"" {
                        state.word_space = operation.number(0);
                        state.char_space = operation.number(1);
                    }
                    line = multiply(&[1.0, 0.0, 0.0, 1.0, 0.0, -state.leading], &line);
                    text = line;
                    if operation.name != b"T*" {
                        self.show(operation.operands.last(), &state, &mut text, hidden);
                    }
                }
                b"Tj" => self.show(operation.operands.first(), &state, &mut text, hidden),
                b"TJ" => {
                    for item in operation.operands.first().and_then(Object::as_array).unwrap_or_default() {
                        match item.as_f64() {
                            Some(shift) => {
                                let shift = -shift / 1000.0 * state.size;
                                let vertical = state.font.as_ref().is_some_and(|font| font.vertical);
                                let (x, y) = if vertical { (0.0, shift) } else { (shift * state.stretch, 0.0) };
                                text = multiply(&[1.0, 0.0, 0.0, 1.0, x, y], &text);
                            }
                            None => self.show(Some(item), &state, &mut text, hidden),
                        }
                    }
                }
                b"Do" if !hidden => {
                    let objects = self.document.lookup(resources, "XObject").as_dict();
                    let object = operation.name_at(0).and_then(|name| Some(self.document.lookup(objects?, name)));
                    if let Some(Object::Stream(stream)) = object {
                        if self.document.lookup(&stream.dict, "Subtype").as_name() == Some(b"Form") {
                            self.form(stream, resources, &state, depth);
                        }
                    }
                }
                _ => {}
            }
        }
    }

    fn graphics_state(&mut self, operation: &Operation<'_>, resources: &Dict, state: &mut State) {
        let document = self.document;
        let states = document.lookup(resources, "ExtGState").as_dict();
        let Some(dict) = operation.name_at(0).and_then(|name| document.lookup(states?, name).as_dict()) else { return };
        if let Some(opacity) = document.lookup(dict, "ca").as_f64() {
            state.fill_opacity = opacity.clamp(0.0, 1.0);
        }
        if let Some(opacity) = document.lookup(dict, "CA").as_f64() {
            state.stroke_opacity = opacity.clamp(0.0, 1.0);
        }
        if let Some([font, size]) = document.lookup(dict, "Font").as_array() {
            state.size = document.resolve(size).as_f64().unwrap_or(state.size);
            state.font = self.load_font(font).or(state.font.take());
        }
    }

    fn font(&mut self, resources: &Dict, name: &str) -> Option<Arc<PdfFont>> {
        let fonts = self.document.lookup(resources, "Font").as_dict()?;
        self.load_font(fonts.get(name)?)
    }

    fn load_font(&mut self, object: &Object) -> Option<Arc<PdfFont>> {
        let dict = self.document.resolve(object).as_dict()?;
        let key = match object {
            Object::Ref(id) => FontKey::Object(*id),
            _ => FontKey::Inline(std::ptr::from_ref(dict) as usize),
        };
        let document = self.document;
        Some(self.fonts.entry(key).or_insert_with(|| Arc::new(PdfFont::load(document, dict))).clone())
    }

    fn show(&mut self, string: Option<&Object>, state: &State, text: &mut Matrix, hidden: bool) {
        let (Some(Object::String(bytes)), Some(font)) = (string, state.font.clone()) else { return };
        for mut code in font.decode(bytes) {
            // 标记里的字按顺序分给字形，字不够的字形不出字
            let given = self.actual_text.as_mut().map(|(rest, used)| {
                *used = true;
                rest.pop_front()
            });
            if let Some(Some(c)) = given {
                code.text = c.to_string();
            }
            if !hidden && given != Some(None) {
                self.draw(&font, &code, state, text);
            }
            let mut step = code.advance * state.size + state.char_space;
            if code.length == 1 && code.code == 32 {
                step += state.word_space;
            }
            let (x, y) = if font.vertical { (0.0, step) } else { (step * state.stretch, 0.0) };
            *text = multiply(&[1.0, 0.0, 0.0, 1.0, x, y], text);
        }
    }

    fn draw(&mut self, font: &Arc<PdfFont>, code: &Code, state: &State, text: &Matrix) {
        let glyph_matrix = [state.size * state.stretch, 0.0, 0.0, state.size, 0.0, state.rise];
        let mut matrix = multiply(&multiply(&glyph_matrix, text), &state.ctm);
        if font.vertical {
            let (x, y) = code.vertical_origin;
            matrix = multiply(&[1.0, 0.0, 0.0, 1.0, -x, -y], &matrix);
        }
        let opacity = if state.mode & 3 == 1 { state.stroke_opacity } else { state.fill_opacity };
        let object = self.text_objects;
        self.device.glyph(&ShownGlyph { font, code, matrix, advance: code.advance, mode: state.mode, opacity, object });
    }
}

/// PDF 里给人看的字符串：UTF-16（带 BOM）、UTF-8（带 BOM），否则当 Latin-1。
fn text_string(bytes: &[u8]) -> String {
    match bytes {
        [0xfe, 0xff, rest @ ..] => utf16(rest),
        [0xef, 0xbb, 0xbf, rest @ ..] => String::from_utf8_lossy(rest).into_owned(),
        _ => bytes.iter().map(|byte| char::from(*byte)).collect(),
    }
}
