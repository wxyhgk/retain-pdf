//! 矩形：左、上、右、下。坐标系由用的人说了算，这里只管算。

use retainpdf_json::Value;

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Rect {
    pub x0: f64,
    pub y0: f64,
    pub x1: f64,
    pub y1: f64,
}

impl Rect {
    pub const fn new(x0: f64, y0: f64, x1: f64, y1: f64) -> Self {
        Self { x0, y0, x1, y1 }
    }

    /// JSON 里的 `[x0, y0, x1, y1]`。
    pub fn of(value: &Value) -> Option<Self> {
        let sides: Vec<f64> = value.as_array()?.iter().map(Value::as_f64).collect::<Option<_>>()?;
        let [x0, y0, x1, y1] = sides[..] else { return None };
        Some(Self { x0, y0, x1, y1 })
    }

    pub fn width(&self) -> f64 {
        (self.x1 - self.x0).max(0.0)
    }

    pub fn height(&self) -> f64 {
        (self.y1 - self.y0).max(0.0)
    }

    pub fn area(&self) -> f64 {
        self.width() * self.height()
    }

    /// 没有面积，或者坐标是反的。
    pub fn is_empty(&self) -> bool {
        !(self.x0 < self.x1 && self.y0 < self.y1)
    }

    /// 相交的部分；不相交时得到空的。
    pub fn intersect(&self, other: &Self) -> Self {
        Self::new(self.x0.max(other.x0), self.y0.max(other.y0), self.x1.min(other.x1), self.y1.min(other.y1))
    }

    pub fn union(&self, other: &Self) -> Self {
        Self::new(self.x0.min(other.x0), self.y0.min(other.y0), self.x1.max(other.x1), self.y1.max(other.y1))
    }

    /// 左右、上下各放宽多少。
    pub fn pad(&self, x: f64, y: f64) -> Self {
        Self::new(self.x0 - x, self.y0 - y, self.x1 + x, self.y1 + y)
    }

    /// 挖掉 `hole`，剩下的最多四块：上、下、左、右；太小的不要。没碰上就原样返回。
    pub fn subtract(&self, hole: &Self, min_height: f64) -> Vec<Self> {
        let cut = self.intersect(hole);
        if cut.is_empty() {
            return vec![*self];
        }
        let pieces = [
            Self::new(self.x0, self.y0, self.x1, cut.y0),
            Self::new(self.x0, cut.y1, self.x1, self.y1),
            Self::new(self.x0, cut.y0, cut.x0, cut.y1),
            Self::new(cut.x1, cut.y0, self.x1, cut.y1),
        ];
        let usable = |piece: &Self| piece.width() >= 1.0 && piece.height() >= min_height && piece.area() >= 2.0;
        pieces.into_iter().filter(usable).collect()
    }
}

/// 去掉几乎没有面积的和重复的（差不到 0.1 点算同一个），从上到下、从左到右排好。
pub fn tidy(rects: impl IntoIterator<Item = Rect>) -> Vec<Rect> {
    let key = |rect: &Rect| [rect.x0, rect.y0, rect.x1, rect.y1].map(|value| (value * 10.0).round_ties_even() as i64);
    let mut seen = std::collections::HashSet::new();
    let mut kept: Vec<Rect> = rects.into_iter().filter(|rect| !rect.is_empty() && rect.area() > 0.5 && seen.insert(key(rect))).collect();
    let order = |rect: &Rect| [rect.y0, rect.x0, rect.y1].map(|value| retainpdf_py::round(value, 2));
    kept.sort_by(|a, b| order(a).partial_cmp(&order(b)).unwrap_or(std::cmp::Ordering::Equal));
    kept
}
