//! 把页面画成像素。[`Painter`] 是解释器的画笔：管图层、字形轮廓，把路径、图片、图案盖到画布上。

use std::collections::HashMap;
use std::sync::Arc;

use retainpdf_font::{multiply, Font, Matrix, Outline, Segment};
use retainpdf_image::Image;

use crate::canvas::{Blend, Canvas, Style};
use crate::color::{Rgb, Space};
use crate::document::Document;
use crate::fonts::PdfFont;
use crate::interpret::{page_matrix, run_page, Device, ShownGlyph};
use crate::object::{Dict, Ref, Stream};
use crate::picture::Picture;
use crate::raster::{fill, flatten, stroke, Area, Line, Mask, Pen};
use crate::shading::Shading;
use crate::{Error, Result};

/// 一张图最多这么多像素。
const MAX_PIXELS: f64 = 400e6;

/// 用什么填。
#[derive(Clone)]
pub(crate) struct Paint {
    pub space: Arc<Space>,
    pub color: Rgb,
    pub pattern: Option<Arc<Pattern>>,
}

impl Default for Paint {
    fn default() -> Self {
        Self { space: Arc::new(Space::Gray), color: [0; 3], pattern: None }
    }
}

pub(crate) enum Pattern {
    /// 渐变，和图案坐标到像素的变换。
    Shading(Shading, Matrix),
    /// 一格一格重复的内容流。
    Tiles { stream: Stream, resources: Dict, matrix: Matrix, colored: bool },
}

/// 图形状态里只有画像素才用得上的那部分。
#[derive(Clone, Default)]
pub(crate) struct Look {
    pub fill: Paint,
    pub stroke: Paint,
    pub pen: Pen,
    pub blend: Blend,
    pub clip: Option<Arc<Mask>>,
    pub soft_mask: Option<Arc<Mask>>,
}

impl Look {
    pub fn style(&self, opacity: f64) -> Style<'_> {
        Style { opacity, blend: self.blend, clips: [self.clip.as_deref(), self.soft_mask.as_deref()] }
    }
}

/// 没有内嵌的字体用什么代替。
pub type Substitute<'a> = &'a dyn Fn(&PdfFont) -> Option<Arc<Font>>;

pub(crate) struct Painter<'a> {
    pub canvas: Canvas,
    outlines: HashMap<(*const Font, u16), Option<Arc<Outline>>>,
    substitutes: HashMap<*const PdfFont, Option<Arc<Font>>>,
    substitute: Substitute<'a>,
}

impl<'a> Painter<'a> {
    fn new(canvas: Canvas, substitute: Substitute<'a>) -> Self {
        Self { canvas, outlines: HashMap::new(), substitutes: HashMap::new(), substitute }
    }

    /// 裁剪以后还看得见的范围。
    pub fn visible(&self, look: &Look) -> Area {
        look.clip.as_ref().map_or(self.canvas.area, |clip| clip.area.intersect(&self.canvas.area))
    }

    pub fn fill_mask(&self, path: &[Segment], matrix: &Matrix, even_odd: bool, look: &Look) -> Mask {
        let mut lines = flatten(path, matrix, 1.0);
        thicken(&mut lines);
        fill(&lines, even_odd, &self.visible(look))
    }

    /// 裁剪用的覆盖率。横平竖直的方框对齐到整像素，边上不留半透明的一圈。
    pub fn clip_mask(&self, path: &[Segment], matrix: &Matrix, even_odd: bool, look: &Look) -> Mask {
        let lines = flatten(path, matrix, 1.0);
        let area = self.visible(look);
        match upright_box(&lines) {
            Some([x0, y0, x1, y1]) => Mask::full(Area::new(x0 + 1e-3, y0 + 1e-3, x1 - 1e-3, y1 - 1e-3).intersect(&area)),
            None => fill(&lines, even_odd, &area),
        }
    }

    pub fn stroke_mask(&self, path: &[Segment], matrix: &Matrix, look: &Look) -> Mask {
        fill(&stroke(path, &look.pen, matrix), false, &self.visible(look))
    }

    /// 一个字的轮廓，和轮廓到像素的变换。
    pub fn outline(&mut self, glyph: &ShownGlyph<'_>) -> Option<(Arc<Outline>, Matrix)> {
        let own = glyph.font.program.clone().zip(glyph.code.glyph);
        let (program, index) = match own {
            Some(found) => found,
            None if glyph.font.program.is_none() => {
                let substitute = self.substitute;
                let key = Arc::as_ptr(glyph.font);
                let program = self.substitutes.entry(key).or_insert_with(|| substitute(glyph.font)).clone()?;
                let index = program.glyph_for_char(glyph.code.text.chars().next()?)?;
                (program, index)
            }
            None => (glyph.font.program.clone()?, 0),
        };
        let mut matrix = multiply(&program.font_matrix(index), &glyph.matrix);
        if glyph.font.program.is_none() {
            // 代替的字体宽度不一样：横着压一压
            let width = program.advance(index).unwrap_or(0.0) * program.font_matrix(index)[0];
            if width > glyph.advance && glyph.advance > 0.0 && !glyph.font.vertical {
                matrix = multiply(&[glyph.advance / width, 0.0, 0.0, 1.0, 0.0, 0.0], &matrix);
            }
        }
        let outline = self.outlines.entry((Arc::as_ptr(&program), index)).or_insert_with(|| program.outline(index).map(Arc::new));
        Some((outline.clone()?, matrix))
    }

    pub fn picture(&mut self, picture: &Picture, matrix: &Matrix, color: Rgb, style: &Style<'_>) {
        self.canvas.picture(picture, matrix, color, style);
    }
}

/// 路径只是一个横平竖直的方框时，它的四边。
fn upright_box(lines: &[Line]) -> Option<[f64; 4]> {
    let [line] = lines else { return None };
    let points = &line.points;
    if !(points.len() == 4 || points.len() == 5 && points[0] == points[4]) {
        return None;
    }
    let level = |a: usize, b: usize| (points[a].1 - points[b].1).abs() < 1e-6;
    let upright = |a: usize, b: usize| (points[a].0 - points[b].0).abs() < 1e-6;
    let is_box = level(0, 1) && upright(1, 2) && level(2, 3) && upright(3, 0) || upright(0, 1) && level(1, 2) && upright(2, 3) && level(3, 0);
    let (a, c) = (points[0], points[2]);
    is_box.then(|| [a.0.min(c.0), a.1.min(c.1), a.0.max(c.0), a.1.max(c.1)])
}

/// 没有厚度的横竖方块（有的表格线这么画）：给它一条取样线那么厚，不至于完全消失。
fn thicken(lines: &mut [Line]) {
    let [line] = lines else { return };
    let points = &mut line.points;
    if !(4..=5).contains(&points.len()) {
        return;
    }
    let same = |pick: fn(&(f64, f64)) -> f64| points.iter().all(|point| pick(point) == pick(&points[0]));
    match (same(|point| point.0), same(|point| point.1)) {
        (true, false) => (points[1].0, points[2].0) = (points[1].0 + 1.0 / 17.0, points[2].0 + 1.0 / 17.0),
        (false, true) => (points[2].1, points[3].1) = (points[2].1 + 1.0 / 15.0, points[3].1 + 1.0 / 15.0),
        _ => {}
    }
}

struct Page<'a, 'b> {
    painter: &'b mut Painter<'a>,
}

impl<'a> Device<'a> for Page<'a, '_> {
    fn glyph(&mut self, _: &ShownGlyph<'_>) {}

    fn painter(&mut self) -> Option<&mut Painter<'a>> {
        Some(self.painter)
    }
}

/// 画一页要的参数。
pub struct Picturing<'a> {
    /// 一点画成几个像素。
    pub scale: f64,
    /// 只画这一块（左上角原点的页面坐标）。
    pub clip: Option<[f64; 4]>,
    pub substitute: Substitute<'a>,
}

impl Default for Picturing<'_> {
    fn default() -> Self {
        Self { scale: 1.0, clip: None, substitute: &|_| None }
    }
}

impl Document {
    /// 把一页画成 RGB 图，白底。
    pub fn picture(&self, page: Ref, options: &Picturing<'_>) -> Result<Image> {
        let (_, width, height) = page_matrix(self, page);
        let whole = [0.0, 0.0, width, height];
        let shown = options.clip.map_or(whole, |clip| {
            [clip[0].max(0.0), clip[1].max(0.0), clip[2].min(width), clip[3].min(height)]
        });
        let [x0, y0, x1, y1] = shown.map(|side| side * options.scale);
        // 差一点点到整像素的不多占一格
        let area = Area::new(x0 + 1e-3, y0 + 1e-3, x1 - 1e-3, y1 - 1e-3);
        if area.is_empty() || area.width() as f64 * area.height() as f64 > MAX_PIXELS {
            return Err(Error::new("页面画出来的尺寸不对"));
        }
        // 先画在透明的底上，最后才垫白纸：混合模式不和白纸混
        let mut painter = Painter::new(Canvas::new(area), options.substitute);
        run_page(self, page, &[options.scale, 0.0, 0.0, options.scale, 0.0, 0.0], &mut Page { painter: &mut painter })?;
        Ok(Image { width: area.width(), height: area.height(), channels: 3, data: painter.canvas.into_rgb() })
    }
}
