//! 两套坐标怎么换。

use retainpdf_pdf::{Document, Ref};

use crate::rect::Rect;

/// 看到的坐标（左上角原点）→ PDF 坐标（左下角原点）。
pub(crate) struct Placement {
    x: f64,
    y: f64,
}

impl Placement {
    pub fn of(document: &Document, page: Ref) -> Self {
        let [x0, y0, _, y1] = document.visible_box(page);
        match document.rotation(page) {
            0 => Self { x: x0, y: y1 },
            // 转过的页一直只按裁剪框的高度翻，不管原点偏移
            _ => Self { x: 0.0, y: y1 - y0 },
        }
    }

    pub fn place(&self, rect: &Rect) -> Rect {
        let single = |value: f64| f64::from(value as f32);
        Rect::new(single(rect.x0 + self.x), single(self.y - rect.y1), single(rect.x1 + self.x), single(self.y - rect.y0))
    }
}
