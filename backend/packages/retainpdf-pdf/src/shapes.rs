//! 一页上画了哪些东西、各在哪一块：文字、图、路径，按画的先后。不画像素，只算范围。
//!
//! 范围和 PyMuPDF 的 `get_bboxlog` 一致：文字按墨迹、描边的路径算上线宽、图按它的四个角；不管裁剪。

use std::collections::HashMap;
use std::sync::Arc;

use retainpdf_font::{apply, Matrix, Segment};

use crate::document::Document;
use crate::fonts::PdfFont;
use crate::interpret::{run_page, Device, ShownGlyph, IDENTITY};
use crate::object::Ref;
use crate::raster::Pen;
use crate::text::{char_box, join, Rect, EMPTY};
use crate::Result;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ShapeKind {
    Text,
    /// 画了但看不见的字（`3 Tr`），扫描件的文字层常这样。
    HiddenText,
    Fill,
    Stroke,
    Image,
    /// 只有形状、用当前颜色画的图。
    ImageMask,
    Shading,
}

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Shape {
    pub kind: ShapeKind,
    /// 左上角原点的页面坐标。
    pub bbox: Rect,
}

#[derive(Default)]
struct Shapes {
    shapes: Vec<Shape>,
    /// 正在攒的一段文本：第几个文本对象、怎么画、范围。
    text: Option<(usize, i64, Rect)>,
    /// 每个字形的墨迹范围（字形自己的坐标），同一个不重复算。
    ink: HashMap<(*const PdfFont, u32), Option<Rect>>,
}

pub(crate) fn transformed(bbox: &Rect, matrix: &Matrix) -> Rect {
    let mut out = EMPTY;
    for (x, y) in [(bbox[0], bbox[1]), (bbox[2], bbox[1]), (bbox[0], bbox[3]), (bbox[2], bbox[3])] {
        let (x, y) = apply(matrix, x, y);
        join(&mut out, &[x, y, x, y]);
    }
    out
}

impl Shapes {
    fn flush(&mut self) {
        let Some((_, mode, ink)) = self.text.take() else { return };
        if ink[0] > ink[2] {
            return;
        }
        // 字形放到像素上会挪一点，四边各放宽 1 点
        let bbox = [ink[0] - 1.0, ink[1] - 1.0, ink[2] + 1.0, ink[3] + 1.0];
        if mode & 3 == 3 {
            self.shapes.push(Shape { kind: ShapeKind::HiddenText, bbox });
            return;
        }
        for _ in 0..if mode & 3 == 2 { 2 } else { 1 } {
            self.shapes.push(Shape { kind: ShapeKind::Text, bbox });
        }
    }

    fn ink(&mut self, glyph: &ShownGlyph<'_>) -> Option<Rect> {
        let (Some(program), Some(index)) = (&glyph.font.program, glyph.code.glyph) else {
            let matrix = &glyph.matrix;
            let size = (matrix[0] * matrix[3] - matrix[1] * matrix[2]).abs().sqrt();
            return Some(char_box(matrix, glyph.font, size, glyph.advance));
        };
        let key = (Arc::as_ptr(glyph.font), u32::from(index));
        let ink = *self.ink.entry(key).or_insert_with(|| {
            let mut outline = program.outline(index)?;
            outline.transform(&program.font_matrix(index));
            outline.bounds()
        });
        ink.map(|ink| transformed(&ink, &glyph.matrix))
    }
}

impl Device<'_> for Shapes {
    fn glyph(&mut self, glyph: &ShownGlyph<'_>) {
        if !self.text.as_ref().is_some_and(|(object, mode, _)| (*object, *mode) == (glyph.object, glyph.mode)) {
            self.flush();
            self.text = Some((glyph.object, glyph.mode, EMPTY));
        }
        let ink = self.ink(glyph);
        if let (Some((_, _, bbox)), Some(ink)) = (&mut self.text, ink) {
            join(bbox, &ink);
        }
    }

    fn wants_shapes(&self) -> bool {
        true
    }

    fn path(&mut self, path: &[Segment], matrix: &Matrix, filled: bool, stroked: Option<&Pen>) {
        self.flush();
        let mut bbox = EMPTY;
        // 横平竖直：路径自己是，坐标也没转歪
        let mut straight = matrix[1] == 0.0 && matrix[2] == 0.0 || matrix[0] == 0.0 && matrix[3] == 0.0;
        let (mut pen, mut started) = ((0.0, 0.0), false);
        for segment in path {
            let points: &[(f64, f64)] = match *segment {
                // 起点跟着后面第一笔才算数
                Segment::Move(x, y) => {
                    (pen, started) = ((x, y), false);
                    continue;
                }
                Segment::Line(x, y) => &[(x, y)],
                Segment::Quad([x1, y1, x2, y2]) => &[(x1, y1), (x2, y2)],
                Segment::Cubic([x1, y1, x2, y2, x3, y3]) => &[(x1, y1), (x2, y2), (x3, y3)],
                Segment::Close => continue,
            };
            if !std::mem::replace(&mut started, true) {
                let (x, y) = apply(matrix, pen.0, pen.1);
                join(&mut bbox, &[x, y, x, y]);
            }
            for &(x, y) in points {
                straight &= points.len() == 1 && (x as f32 == pen.0 as f32 || y as f32 == pen.1 as f32);
                pen = (x, y);
                let (x, y) = apply(matrix, x, y);
                join(&mut bbox, &[x, y, x, y]);
            }
        }
        if bbox[0] > bbox[2] {
            return;
        }
        if filled {
            self.shapes.push(Shape { kind: ShapeKind::Fill, bbox });
        }
        if let Some(pen) = stroked {
            let scale = matrix[..4].iter().fold(0.0, |scale: f64, part| scale.max(part.abs()));
            let width = if pen.width == 0.0 { 1.0 } else { pen.width * scale };
            // 尖角能伸出去多远不细算，按上限；横平竖直的伸不出去
            let reach = if pen.join == 0 && pen.miter > 1.0 && !straight { width * pen.miter } else { width / 2.0 };
            let bbox = [bbox[0] - reach, bbox[1] - reach, bbox[2] + reach, bbox[3] + reach];
            self.shapes.push(Shape { kind: ShapeKind::Stroke, bbox });
        }
    }

    fn shape(&mut self, shape: Shape) {
        self.flush();
        self.shapes.push(shape);
    }
}

impl Document {
    /// 这一页画了什么、在哪。
    pub fn shapes(&self, page: Ref) -> Result<Vec<Shape>> {
        let mut device = Shapes::default();
        run_page(self, page, &IDENTITY, &mut device)?;
        device.flush();
        Ok(device.shapes)
    }
}
