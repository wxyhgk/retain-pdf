//! 执行页面的内容流：管图形状态、坐标、资源、嵌套的表单，把画出来的东西一样样交给 [`Device`]。

use std::collections::{HashMap, HashSet, VecDeque};
use std::sync::Arc;

use retainpdf_font::{apply, multiply, Matrix, Segment};

use crate::canvas::{invert, Blend, Canvas, Style};
use crate::cmap::utf16;
use crate::color::{Rgb, Space};
use crate::content::{Operation, Operators};
use crate::document::Document;
use crate::fonts::{Code, PdfFont};
use crate::function::Function;
use crate::object::{Dict, Object, Ref, Stream};
use crate::paint::{Look, Paint, Painter, Pattern};
use crate::picture::Picture;
use crate::raster::{fill, flatten, stroke, Area, Line, Mask, Pen};
use crate::shading::Shading;
use crate::shapes::{transformed, Shape, ShapeKind};
use crate::text::{join, Rect, EMPTY};
use crate::Result;

const MAX_FORM_DEPTH: usize = 24;
const MAX_STATE_DEPTH: usize = 512;
/// 一页最多执行多少个操作，防互相嵌套的表单指数级展开。
/// 图案里套图案、软遮罩里套软遮罩。
const MAX_NESTED: usize = 8;
const MAX_TILES: f64 = 4e6;
const MAX_CELL: f64 = 64e6;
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
    /// 要颜色的（`wants_shapes`）才准，别的总是黑。
    pub color: Rgb,
    /// 第几段文本：`BT`、换颜色、换图形状态、标记内容的边界都另起一段。
    pub object: usize,
}

/// 画了一条路径：填、描，或者两样都有。
pub(crate) struct DrawnPath<'a> {
    pub path: &'a [Segment],
    pub matrix: &'a Matrix,
    pub fill: Option<&'a Paint>,
    pub stroke: Option<&'a Paint>,
    pub pen: &'a Pen,
    pub fill_opacity: f64,
    /// 裁剪范围的外框（和 `matrix` 变换后的坐标同一套）。
    pub clip: Option<Rect>,
}

pub(crate) trait Device<'p> {
    fn glyph(&mut self, glyph: &ShownGlyph<'_>);

    /// 要画像素的才有；没有的话路径、颜色、图片都跳过。
    fn painter(&mut self) -> Option<&mut Painter<'p>> {
        None
    }

    /// 不画像素，但要知道画了哪些路径、图。
    fn wants_shapes(&self) -> bool {
        false
    }

    fn path(&mut self, _path: &DrawnPath<'_>) {}

    fn shape(&mut self, _shape: Shape) {}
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
    /// 这段内容流一开始的坐标：图案按它摆。
    base: Matrix,
    look: Look,
    /// 只记画了什么时用：裁剪范围的外框。
    clip_box: Option<Rect>,
}

impl State {
    fn new(ctm: Matrix, look: Look) -> Self {
        Self {
            ctm,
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
            base: ctm,
            clip_box: None,
            look,
        }
    }
}

/// 路径变换以后的外框，曲线按控制点算。
fn path_bounds(path: &[Segment], matrix: &Matrix) -> Rect {
    let mut bbox = EMPTY;
    let mut add = |x, y| {
        let (x, y) = apply(matrix, x, y);
        join(&mut bbox, &[x, y, x, y]);
    };
    for segment in path {
        match *segment {
            Segment::Move(x, y) | Segment::Line(x, y) => add(x, y),
            Segment::Quad([x1, y1, x2, y2]) => [(x1, y1), (x2, y2)].into_iter().for_each(|(x, y)| add(x, y)),
            Segment::Cubic([x1, y1, x2, y2, x3, y3]) => [(x1, y1), (x2, y2), (x3, y3)].into_iter().for_each(|(x, y)| add(x, y)),
            Segment::Close => {}
        }
    }
    bbox
}

fn rectangle_path([x0, y0, x1, y1]: [f64; 4]) -> [Segment; 5] {
    [Segment::Move(x0, y0), Segment::Line(x1, y0), Segment::Line(x1, y1), Segment::Line(x0, y1), Segment::Close]
}

/// 图案里的图案不再往下套，只留颜色。
fn solid(paint: Paint) -> Paint {
    Paint { pattern: None, ..paint }
}

struct Interpreter<'a, 'p> {
    document: &'a Document,
    device: &'a mut dyn Device<'p>,
    /// 画像素。
    draws: bool,
    /// 只记画了什么、在哪。
    shapes: bool,
    /// 颜色空间按对象的地址记着，同一个不重复读。
    spaces: HashMap<usize, Option<Arc<Space>>>,
    /// 正在画的 Type 3 字、图案、软遮罩套了几层。
    nested: usize,
    fonts: HashMap<FontKey, Arc<PdfFont>>,
    hidden_layers: HashSet<Ref>,
    operations: usize,
    /// 正在 `/ActualText` 标记里：还没分给字形的字，和标记里有没有画过字。
    actual_text: Option<(VecDeque<char>, bool)>,
    text_objects: usize,
    /// `Tr` 4–7 的字形，到 `ET` 一起变成裁剪范围。
    text_clip: Option<Vec<Line>>,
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

pub(crate) fn run_page(document: &Document, page: Ref, view: &Matrix, device: &mut dyn Device<'_>) -> Result<()> {
    let empty = Dict::new();
    let resources = document.inherited(page, "Resources").as_dict().unwrap_or(&empty);
    let content = document.page_content(page);
    let draws = device.painter().is_some();
    let shapes = device.wants_shapes();
    let ctm = multiply(&page_matrix(document, page).0, view);
    let mut interpreter =
        Interpreter { document, device, draws, shapes, spaces: HashMap::new(), nested: 0, fonts: HashMap::new(), hidden_layers: hidden_layers(document), operations: 0, text_objects: 0, actual_text: None, text_clip: None };
    let mut state = State::new(ctm, Look::default());
    if shapes {
        // 裁剪范围出不了页面
        let (_, width, height) = page_matrix(document, page);
        state.clip_box = Some(transformed(&[0.0, 0.0, width, height], view));
    }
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

impl Interpreter<'_, '_> {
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
        state.base = state.ctm;
        if let Some(bbox) = self.document.numbers::<4>(self.document.lookup(&form.dict, "BBox")) {
            self.clip(&mut state, &rectangle_path(bbox), false);
        }
        let group = self.document.lookup(&form.dict, "Group").as_dict();
        let group = group.filter(|group| self.document.lookup(group, "S").as_name() == Some(b"Transparency"));
        let isolated = group.is_some_and(|group| matches!(self.document.lookup(group, "I"), Object::Bool(true)));
        let plain = state.fill_opacity == 1.0 && state.look.blend == Blend::Normal && state.look.soft_mask.is_none();
        if !self.draws {
            // 透明度是整组的，组里面从不透明算起
            state.fill_opacity = if group.is_some() { 1.0 } else { state.fill_opacity };
            return self.run(&decoded.data, own, state, depth + 1);
        }
        if group.is_none() || plain && !isolated {
            return self.run(&decoded.data, own, state, depth + 1);
        }
        // 透明组：先单独画一层，再整个盖上来
        let Some(area) = self.device.painter().map(|painter| painter.visible(&state.look)).filter(|area| !area.is_empty()) else { return };
        let outside = state.look.clone();
        let opacity = std::mem::replace(&mut state.fill_opacity, 1.0);
        state.stroke_opacity = 1.0;
        state.look.blend = Blend::Normal;
        state.look.soft_mask = None;
        let layer = self.layer(area, |this| this.run(&decoded.data, own, state, depth + 1));
        if let (Some(layer), Some(painter)) = (layer, self.device.painter()) {
            // 组里面已经按裁剪范围画过，边上不再乘一遍
            let style = Style { clips: [None, outside.soft_mask.as_deref()], ..outside.style(opacity) };
            painter.canvas.compose(&layer, None, &style);
        }
    }

    /// 在一张空的画布上画，画完拿走。
    fn layer(&mut self, area: Area, draw: impl FnOnce(&mut Self)) -> Option<Canvas> {
        let before = std::mem::replace(&mut self.device.painter()?.canvas, Canvas::new(area));
        draw(self);
        Some(std::mem::replace(&mut self.device.painter()?.canvas, before))
    }

    fn clip(&mut self, state: &mut State, path: &[Segment], even_odd: bool) {
        if self.shapes {
            let bbox = path_bounds(path, &state.ctm);
            let inside = |clip: Rect| [clip[0].max(bbox[0]), clip[1].max(bbox[1]), clip[2].min(bbox[2]), clip[3].min(bbox[3])];
            state.clip_box = Some(state.clip_box.map_or(bbox, inside));
        }
        let Some(painter) = self.device.painter() else { return };
        let mask = painter.clip_mask(path, &state.ctm, even_odd, &state.look);
        state.look.clip = Some(Arc::new(match &state.look.clip {
            Some(clip) => clip.intersect(&mask),
            None => mask,
        }));
    }

    /// 按覆盖率上色：纯色、渐变或者重复的图案。
    fn paint(&mut self, mask: &Mask, paint: &Paint, opacity: f64, look: &Look) {
        if mask.area.is_empty() {
            return;
        }
        let layer = match paint.pattern.as_deref() {
            None => None,
            Some(Pattern::Shading(shading, matrix)) => Some(shading.draw(matrix, mask.area, true)),
            Some(Pattern::Tiles { stream, resources, matrix, colored }) => {
                let Some(layer) = self.tiles(stream, resources, matrix, (!colored).then_some(paint), mask.area) else { return };
                Some(layer)
            }
        };
        let Some(painter) = self.device.painter() else { return };
        match layer {
            Some(layer) => painter.canvas.compose(&layer, Some(mask), &look.style(opacity)),
            None => painter.canvas.paint(mask, paint.color, &look.style(opacity)),
        }
    }

    /// 把图案铺满 `area`。没有自己颜色的图案用 `tint`。
    fn tiles(&mut self, stream: &Stream, resources: &Dict, matrix: &Matrix, tint: Option<&Paint>, area: Area) -> Option<Canvas> {
        if self.nested >= MAX_NESTED {
            return None;
        }
        let document = self.document;
        let bbox = document.numbers::<4>(document.lookup(&stream.dict, "BBox"))?;
        let bbox = [bbox[0].min(bbox[2]), bbox[1].min(bbox[3]), bbox[0].max(bbox[2]), bbox[1].max(bbox[3])];
        let step = |key, size: f64| document.lookup(&stream.dict, key).as_f64().map(f64::abs).filter(|step| *step > 0.0).unwrap_or(size);
        let (dx, dy) = (step("XStep", bbox[2] - bbox[0]), step("YStep", bbox[3] - bbox[1]));
        let content = document.decode(stream).ok()?.data;
        // 要铺的范围在图案坐标里是第几格到第几格
        let inverse = invert(matrix)?;
        let corners = [(area.x0, area.y0), (area.x1, area.y0), (area.x0, area.y1), (area.x1, area.y1)];
        let corners = corners.map(|(x, y)| apply(&inverse, f64::from(x), f64::from(y)));
        let span = |pick: fn(&(f64, f64)) -> f64, low: f64, high: f64, step: f64| {
            let from = corners.iter().map(pick).fold(f64::INFINITY, f64::min);
            let to = corners.iter().map(pick).fold(f64::NEG_INFINITY, f64::max);
            (((from - high) / step).floor() + 1.0, ((to - low) / step).ceil() - 1.0)
        };
        let (left, right) = span(|p| p.0, bbox[0], bbox[2], dx);
        let (bottom, top) = span(|p| p.1, bbox[1], bbox[3], dy);
        let count = (right - left + 1.0).max(0.0) * (top - bottom + 1.0).max(0.0);
        if !count.is_finite() || count > MAX_TILES {
            return None;
        }
        let look = Look { fill: tint.cloned().map(solid).unwrap_or_default(), stroke: tint.cloned().map(solid).unwrap_or_default(), ..Look::default() };
        let draw = |this: &mut Self, ctm: Matrix| {
            let mut state = State::new(ctm, look.clone());
            this.clip(&mut state, &rectangle_path(bbox), false);
            this.nested += 1;
            this.run(&content, resources, state, 0);
            this.nested -= 1;
        };
        let cells = || (bottom as i64..=top as i64).flat_map(|j| (left as i64..=right as i64).map(move |i| (i as f64 * dx, j as f64 * dy)));
        if count <= 4.0 {
            return self.layer(area, |this| {
                for (x, y) in cells() {
                    draw(this, multiply(&[1.0, 0.0, 0.0, 1.0, x, y], matrix));
                }
            });
        }
        // 格子多：画一格，按整像素搬到各处
        let corners = [(bbox[0], bbox[1]), (bbox[2], bbox[1]), (bbox[0], bbox[3]), (bbox[2], bbox[3])].map(|(x, y)| apply(matrix, x, y));
        let low = |pick: fn(&(f64, f64)) -> f64| corners.iter().map(pick).fold(f64::INFINITY, f64::min);
        let high = |pick: fn(&(f64, f64)) -> f64| corners.iter().map(pick).fold(f64::NEG_INFINITY, f64::max);
        let cell = Area::new(low(|p| p.0), low(|p| p.1), high(|p| p.0), high(|p| p.1));
        if cell.width() as f64 * cell.height() as f64 > MAX_CELL {
            return None;
        }
        let tile = self.layer(cell, |this| draw(this, *matrix))?;
        let mut out = Canvas::new(area);
        for (x, y) in cells() {
            let (x, y) = (matrix[0] * x + matrix[2] * y, matrix[1] * x + matrix[3] * y);
            out.stamp(&tile, x.round() as i32, y.round() as i32);
        }
        Some(out)
    }

    fn space(&mut self, object: &Object, resources: &Dict) -> Option<Arc<Space>> {
        let document = self.document;
        // 名字先换成资源里的对象；设备颜色没有对应的对象
        let named = object.as_name().and_then(|name| {
            document.lookup(resources, "ColorSpace").as_dict()?.get(std::str::from_utf8(name).ok()?)
        });
        let object = document.resolve(named.unwrap_or(object));
        if object.as_name().is_some() {
            return Space::load(document, object, resources).map(Arc::new);
        }
        let key = std::ptr::from_ref(object) as usize;
        self.spaces.entry(key).or_insert_with(|| Space::load(document, object, resources).map(Arc::new)).clone()
    }

    /// `sc`、`scn`：操作数是各个分量，图案的最后一个是名字。
    fn set_color(&mut self, operation: &Operation<'_>, resources: &Dict, base: &Matrix, paint: &mut Paint) {
        let parts: Vec<f64> = operation.operands.iter().filter_map(Object::as_f64).collect();
        if !parts.is_empty() {
            paint.color = paint.space.rgb(&parts);
        }
        paint.pattern = None;
        let Some(name) = operation.operands.last().and_then(Object::as_name).and_then(|name| std::str::from_utf8(name).ok()) else { return };
        paint.pattern = self.pattern(name, resources, base).map(Arc::new);
    }

    fn pattern(&mut self, name: &str, resources: &Dict, base: &Matrix) -> Option<Pattern> {
        let document = self.document;
        let object = document.lookup(document.lookup(resources, "Pattern").as_dict()?, name);
        let dict = object.as_dict()?;
        let matrix = document.numbers(document.lookup(dict, "Matrix")).unwrap_or(IDENTITY);
        let matrix = multiply(&matrix, base);
        if document.lookup(dict, "PatternType").as_int() == Some(2) {
            return Some(Pattern::Shading(Shading::load(document, dict.get("Shading")?, resources)?, matrix));
        }
        let stream = object.as_stream()?.clone();
        let own = document.lookup(dict, "Resources").as_dict().unwrap_or(resources).clone();
        let colored = document.lookup(dict, "PaintType").as_int() != Some(2);
        Some(Pattern::Tiles { stream, resources: own, matrix, colored })
    }

    fn shading(&mut self, name: &str, resources: &Dict, state: &State) {
        let document = self.document;
        let shadings = document.lookup(resources, "Shading").as_dict();
        let Some(shading) = shadings.and_then(|all| Shading::load(document, all.get(name)?, resources)) else { return };
        if self.shapes {
            if let Some(bbox) = shading.bbox {
                self.device.shape(Shape { kind: ShapeKind::Shading, bbox: transformed(&bbox, &state.ctm) });
            }
            return;
        }
        let Some(painter) = self.device.painter() else { return };
        let mask = match shading.bbox {
            Some(bbox) => painter.fill_mask(&rectangle_path(bbox), &state.ctm, false, &state.look),
            None => Mask::full(painter.visible(&state.look)),
        };
        let layer = shading.draw(&state.ctm, mask.area, false);
        painter.canvas.compose(&layer, Some(&mask), &state.look.style(state.fill_opacity));
    }

    fn picture(&mut self, stream: &Stream, resources: &Dict, state: &State) {
        if self.hidden(stream.dict.get("OC")) {
            return;
        }
        if self.shapes {
            let mask = matches!(self.document.lookup(&stream.dict, "ImageMask"), Object::Bool(true)) || matches!(stream.dict.get("IM"), Some(Object::Bool(true)));
            let kind = if mask { ShapeKind::ImageMask } else { ShapeKind::Image };
            return self.device.shape(Shape { kind, bbox: transformed(&[0.0, 0.0, 1.0, 1.0], &state.ctm) });
        }
        let Some(painter) = self.device.painter() else { return };
        let corners = [(0.0, 0.0), (1.0, 0.0), (0.0, 1.0), (1.0, 1.0)].map(|(x, y)| apply(&state.ctm, x, y));
        let low = |pick: fn(&(f64, f64)) -> f64| corners.iter().map(pick).fold(f64::INFINITY, f64::min);
        let high = |pick: fn(&(f64, f64)) -> f64| corners.iter().map(pick).fold(f64::NEG_INFINITY, f64::max);
        let area = Area::new(low(|p| p.0), low(|p| p.1), high(|p| p.0) + 1e-3, high(|p| p.1) + 1e-3).intersect(&painter.visible(&state.look));
        if area.is_empty() {
            return;
        }
        let Some(picture) = Picture::load(self.document, stream, resources) else { return };
        if picture.color.is_none() && state.look.fill.pattern.is_some() {
            // 印版用图案上色：先单独画出形状
            let shape = self.layer(area, |this| {
                if let Some(painter) = this.device.painter() {
                    painter.picture(&picture, &state.ctm, [0; 3], &Style { opacity: 1.0, ..Style::default() });
                }
            });
            if let Some(shape) = shape {
                let mask = Mask { area, data: shape.data.chunks_exact(4).map(|pixel| pixel[3]).collect() };
                self.paint(&mask, &state.look.fill, state.fill_opacity, &state.look);
            }
        } else if let Some(painter) = self.device.painter() {
            painter.picture(&picture, &state.ctm, state.look.fill.color, &state.look.style(state.fill_opacity));
        }
    }

    /// `ExtGState` 里的 `/SMask`：把那个表单单独画出来，变成一张遮罩。
    fn soft_mask(&mut self, dict: &Dict, state: &State) -> Option<Mask> {
        if self.nested >= MAX_NESTED {
            return None;
        }
        let document = self.document;
        let form = document.lookup(dict, "G").as_stream()?;
        let area = self.device.painter()?.canvas.area;
        let luminosity = document.lookup(dict, "S").as_name() != Some(b"Alpha");
        let mut inner = State::new(state.ctm, Look::default());
        inner.base = state.base;
        self.nested += 1;
        let mut layer = self.layer(area, |this| this.form(form, &Dict::new(), &inner, 0));
        self.nested -= 1;
        let layer = layer.take()?;
        let group = document.lookup(&form.dict, "Group").as_dict();
        let space = group.and_then(|group| group.get("CS")).and_then(|space| self.space(space, &Dict::new()));
        let backdrop = document.lookup(dict, "BC").as_array().map(|parts| {
            let parts: Vec<f64> = parts.iter().map(|part| document.resolve(part).as_f64().unwrap_or(0.0)).collect();
            space.as_deref().unwrap_or(&Space::Gray).rgb(&parts)
        });
        let backdrop = backdrop.unwrap_or([0; 3]);
        let light = |color: [f64; 3]| color[0] * 0.3 + color[1] * 0.59 + color[2] * 0.11;
        let behind = light(backdrop.map(f64::from));
        let transfer = dict.get("TR").and_then(|function| Function::load(document, function));
        let table: Vec<u8> = (0..256u32)
            .map(|value| {
                let part = f64::from(value) / 255.0;
                let part = transfer.as_ref().and_then(|function| function.eval(&[part]).first().copied()).unwrap_or(part);
                (part.clamp(0.0, 1.0) * 255.0 + 0.5) as u8
            })
            .collect();
        let value = |pixel: &[u8]| {
            let value = if luminosity {
                let color = light([0, 1, 2].map(|i| f64::from(pixel[i])));
                (color + behind * f64::from(255 - pixel[3]) / 255.0 + 0.5) as u8
            } else {
                pixel[3]
            };
            table[usize::from(value)]
        };
        Some(Mask { area, data: layer.data.chunks_exact(4).map(value).collect() })
    }

    fn paint_path(&mut self, path: &[Segment], filled: Option<bool>, stroked: bool, state: &State) {
        let Some(painter) = self.device.painter() else { return };
        let fill_mask = filled.map(|even_odd| painter.fill_mask(path, &state.ctm, even_odd, &state.look));
        let stroke_mask = stroked.then(|| painter.stroke_mask(path, &state.ctm, &state.look));
        if let Some(mask) = fill_mask {
            self.paint(&mask, &state.look.fill, state.fill_opacity, &state.look);
        }
        if let Some(mask) = stroke_mask {
            self.paint(&mask, &state.look.stroke, state.stroke_opacity, &state.look);
        }
    }

    fn paint_glyph(&mut self, glyph: &ShownGlyph<'_>, state: &State) {
        if let Some(type3) = &glyph.font.type3 {
            let Some(content) = type3.glyphs.get(&(glyph.code.code as u8)) else { return };
            if self.nested >= MAX_NESTED || glyph.mode & 3 == 3 {
                return;
            }
            let Ok(content) = self.document.decode(content) else { return };
            let mut inner = state.clone();
            inner.ctm = multiply(&type3.matrix, &glyph.matrix);
            inner.look.stroke = inner.look.fill.clone();
            inner.look.pen = Default::default();
            let empty = Dict::new();
            self.nested += 1;
            self.run(&content.data, type3.resources.as_ref().unwrap_or(&empty), inner, 0);
            self.nested -= 1;
            return;
        }
        let Some(painter) = self.device.painter() else { return };
        let Some((outline, matrix)) = painter.outline(glyph) else { return };
        let area = painter.visible(&state.look);
        let lines = flatten(&outline.segments, &matrix, 1.0);
        if matches!(glyph.mode, 0 | 2 | 4 | 6) {
            let mask = fill(&lines, false, &area);
            self.paint(&mask, &state.look.fill, state.fill_opacity, &state.look);
        }
        if matches!(glyph.mode, 1 | 2 | 5 | 6) {
            // 线宽按用户坐标算：轮廓先换到用户坐标
            if let Some(inverse) = invert(&state.ctm) {
                let mut outline = (*outline).clone();
                outline.transform(&multiply(&matrix, &inverse));
                let mask = fill(&stroke(&outline.segments, &state.look.pen, &state.ctm), false, &area);
                self.paint(&mask, &state.look.stroke, state.stroke_opacity, &state.look);
            }
        }
        if glyph.mode >= 4 {
            self.text_clip.get_or_insert_default().extend(lines);
        }
    }

    fn run(&mut self, content: &[u8], resources: &Dict, state: State, depth: usize) {
        let mut state = state;
        let mut saved: Vec<State> = Vec::new();
        let (mut text, mut line) = (IDENTITY, IDENTITY);
        // 每层标记内容藏不藏；任何一层藏着就不画
        let mut marks: Vec<bool> = Vec::new();
        // `/ActualText` 是在第几层标记里开始的
        let mut actual_text_mark = usize::MAX;
        let mut path: Vec<Segment> = Vec::new();
        let (mut at, mut start) = ((0.0, 0.0), (0.0, 0.0));
        // `W`、`W*`：下一次画路径以后才生效
        let mut clip: Option<bool> = None;
        // Type 3 的 `d1`：字形不许自己定颜色
        let mut fixed_color = false;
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
                b"d1" => fixed_color = true,
                b"g" | b"G" | b"rg" | b"RG" | b"k" | b"K" | b"cs" | b"CS" | b"sc" | b"SC" | b"scn" | b"SCN" | b"sh" if fixed_color => {}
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
                _ if (self.draws || self.shapes) && self.path_operator(&operation, &mut path, &mut at, &mut start) => {}
                b"W" | b"W*" => clip = Some(operation.name == b"W*"),
                b"f" | b"F" | b"f*" | b"S" | b"s" | b"B" | b"B*" | b"b" | b"b*" | b"n" if self.draws || self.shapes => {
                    if matches!(operation.name, b"s" | b"b" | b"b*") {
                        path.push(Segment::Close);
                    }
                    let filled = match operation.name {
                        b"f" | b"F" | b"B" | b"b" => Some(false),
                        b"f*" | b"B*" | b"b*" => Some(true),
                        _ => None,
                    };
                    let stroked = matches!(operation.name, b"S" | b"s" | b"B" | b"B*" | b"b" | b"b*");
                    if !hidden && self.shapes && (filled.is_some() || stroked) {
                        let look = &state.look;
                        self.device.path(&DrawnPath {
                            path: &path,
                            matrix: &state.ctm,
                            fill: filled.is_some().then_some(&look.fill),
                            stroke: stroked.then_some(&look.stroke),
                            pen: &look.pen,
                            fill_opacity: state.fill_opacity,
                            clip: state.clip_box,
                        });
                    }
                    if !hidden && !path.is_empty() {
                        self.paint_path(&path, filled, stroked, &state);
                    }
                    if let Some(even_odd) = clip.take() {
                        self.clip(&mut state, &path, even_odd);
                    }
                    path.clear();
                }
                b"g" | b"G" | b"rg" | b"RG" | b"k" | b"K" if self.draws || self.shapes => {
                    let space = match operation.name {
                        b"g" | b"G" => Space::Gray,
                        b"rg" | b"RG" => Space::Rgb,
                        _ => Space::Cmyk,
                    };
                    let color = space.rgb(&operation.numbers::<4>());
                    let paint = Paint { space: Arc::new(space), color, pattern: None };
                    *(if operation.name[0].is_ascii_lowercase() { &mut state.look.fill } else { &mut state.look.stroke }) = paint;
                }
                b"cs" | b"CS" if self.draws || self.shapes => {
                    if let Some(space) = operation.operands.first().and_then(|name| self.space(name, resources)) {
                        let paint = Paint { color: space.rgb(&space.initial()), space, pattern: None };
                        *(if operation.name == b"cs" { &mut state.look.fill } else { &mut state.look.stroke }) = paint;
                    }
                }
                b"sc" | b"scn" if self.draws || self.shapes => self.set_color(&operation, resources, &state.base, &mut state.look.fill),
                b"SC" | b"SCN" if self.draws || self.shapes => self.set_color(&operation, resources, &state.base, &mut state.look.stroke),
                b"w" => state.look.pen.width = operation.number(0).abs(),
                b"J" => state.look.pen.cap = operation.number(0) as i64,
                b"j" => state.look.pen.join = operation.number(0) as i64,
                b"M" => state.look.pen.miter = operation.number(0),
                b"d" => {
                    let lengths = operation.operands.first().and_then(Object::as_array).unwrap_or_default();
                    state.look.pen.dash = lengths.iter().map(|length| length.as_f64().unwrap_or(0.0)).collect();
                    state.look.pen.phase = operation.number(1);
                }
                b"sh" if (self.draws || self.shapes) && !hidden => {
                    if let Some(name) = operation.name_at(0) {
                        self.shading(name, resources, &state);
                    }
                }
                b"BI" if (self.draws || self.shapes) && !hidden => {
                    if let Some(Object::Stream(stream)) = operation.operands.last() {
                        self.picture(stream, resources, &state);
                    }
                }
                b"ET" => {
                    if let (Some(lines), Some(painter)) = (self.text_clip.take(), self.device.painter()) {
                        let mask = fill(&lines, false, &painter.visible(&state.look));
                        state.look.clip = Some(Arc::new(match &state.look.clip {
                            Some(clip) => clip.intersect(&mask),
                            None => mask,
                        }));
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
                        } else if self.draws || self.shapes {
                            self.picture(stream, resources, &state);
                        }
                    }
                }
                _ => {}
            }
        }
    }

    fn path_operator(&mut self, operation: &Operation<'_>, path: &mut Vec<Segment>, at: &mut (f64, f64), start: &mut (f64, f64)) -> bool {
        let n = operation.numbers::<6>();
        match operation.name {
            b"m" => {
                *start = (n[0], n[1]);
                *at = *start;
                path.push(Segment::Move(n[0], n[1]));
            }
            b"l" => {
                *at = (n[0], n[1]);
                path.push(if path.is_empty() { Segment::Move(n[0], n[1]) } else { Segment::Line(n[0], n[1]) });
            }
            b"c" => {
                *at = (n[4], n[5]);
                path.push(Segment::Cubic(n));
            }
            b"v" => {
                path.push(Segment::Cubic([at.0, at.1, n[0], n[1], n[2], n[3]]));
                *at = (n[2], n[3]);
            }
            b"y" => {
                *at = (n[2], n[3]);
                path.push(Segment::Cubic([n[0], n[1], n[2], n[3], n[2], n[3]]));
            }
            b"h" => {
                *at = *start;
                path.push(Segment::Close);
            }
            b"re" => {
                *start = (n[0], n[1]);
                *at = *start;
                path.extend(rectangle_path([n[0], n[1], n[0] + n[2], n[1] + n[3]]));
            }
            _ => return false,
        }
        true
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
        if self.draws {
            let pen = &mut state.look.pen;
            let number = |key| document.lookup(dict, key).as_f64();
            pen.width = number("LW").map_or(pen.width, f64::abs);
            pen.cap = number("LC").map_or(pen.cap, |cap| cap as i64);
            pen.join = number("LJ").map_or(pen.join, |join| join as i64);
            pen.miter = number("ML").unwrap_or(pen.miter);
            if let Some([lengths, phase]) = document.lookup(dict, "D").as_array() {
                let lengths = document.resolve(lengths).as_array().unwrap_or_default();
                pen.dash = lengths.iter().map(|length| document.resolve(length).as_f64().unwrap_or(0.0)).collect();
                pen.phase = document.resolve(phase).as_f64().unwrap_or(0.0);
            }
            match document.lookup(dict, "BM") {
                Object::Name(name) => state.look.blend = Blend::from_name(name).unwrap_or_default(),
                Object::Array(names) => {
                    let known = names.iter().find_map(|name| Blend::from_name(document.resolve(name).as_name()?));
                    state.look.blend = known.unwrap_or_default();
                }
                _ => {}
            }
            match document.lookup(dict, "SMask") {
                Object::Name(_) => state.look.soft_mask = None,
                Object::Dict(mask) => state.look.soft_mask = self.soft_mask(mask, state).map(Arc::new),
                _ => {}
            }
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
            if !hidden && (given != Some(None) || self.shapes) {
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
        let color = if state.mode & 3 == 1 { state.look.stroke.color } else { state.look.fill.color };
        let object = self.text_objects;
        let glyph = ShownGlyph { font, code, matrix, advance: code.advance, mode: state.mode, opacity, color, object };
        self.device.glyph(&glyph);
        if self.draws {
            self.paint_glyph(&glyph, state);
        }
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
