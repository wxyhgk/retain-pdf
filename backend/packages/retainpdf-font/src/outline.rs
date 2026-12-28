//! 字形轮廓：一串路径命令，坐标是字体单位、y 向上。

#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Segment {
    Move(f64, f64),
    Line(f64, f64),
    /// 控制点、终点。
    Quad([f64; 4]),
    /// 两个控制点、终点。
    Cubic([f64; 6]),
    Close,
}

#[derive(Clone, Debug, Default, PartialEq)]
pub struct Outline {
    pub segments: Vec<Segment>,
}

/// 坐标变换 `[a b c d e f]`：x' = a·x + c·y + e，y' = b·x + d·y + f。
pub type Matrix = [f64; 6];

/// 把一个点变换过去。
pub fn apply(m: &Matrix, x: f64, y: f64) -> (f64, f64) {
    (m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5])
}

/// 先 `first` 再 `second`。
pub fn multiply(first: &Matrix, second: &Matrix) -> Matrix {
    let (a, b) = apply(second, first[0], first[1]);
    let (c, d) = apply(second, first[2], first[3]);
    let (e, f) = apply(second, first[4], first[5]);
    [a - second[4], b - second[5], c - second[4], d - second[5], e, f]
}

impl Outline {
    pub fn is_empty(&self) -> bool {
        self.segments.is_empty()
    }

    pub fn transform(&mut self, m: &Matrix) {
        let pair = |x: &mut f64, y: &mut f64| (*x, *y) = apply(m, *x, *y);
        for segment in &mut self.segments {
            match segment {
                Segment::Move(x, y) | Segment::Line(x, y) => pair(x, y),
                Segment::Quad([a, b, c, d]) => {
                    pair(a, b);
                    pair(c, d);
                }
                Segment::Cubic([a, b, c, d, e, f]) => {
                    pair(a, b);
                    pair(c, d);
                    pair(e, f);
                }
                Segment::Close => {}
            }
        }
    }

    /// 准确的外框（曲线算到极值点，不是控制点的框）：左、下、右、上。空轮廓是 `None`。
    pub fn bounds(&self) -> Option<[f64; 4]> {
        let mut bounds = [f64::INFINITY, f64::INFINITY, f64::NEG_INFINITY, f64::NEG_INFINITY];
        let mut at = [0.0; 2];
        for segment in &self.segments {
            for axis in 0..2 {
                let mut add = |value: f64| {
                    bounds[axis] = bounds[axis].min(value);
                    bounds[axis + 2] = bounds[axis + 2].max(value);
                };
                let start = at[axis];
                match segment {
                    Segment::Move(x, y) | Segment::Line(x, y) => {
                        at[axis] = [*x, *y][axis];
                    }
                    Segment::Quad(p) => {
                        let (control, end) = (p[axis], p[axis + 2]);
                        let t = (start - control) / (start - 2.0 * control + end);
                        if t > 0.0 && t < 1.0 {
                            let s = 1.0 - t;
                            add(s * s * start + 2.0 * s * t * control + t * t * end);
                        }
                        at[axis] = end;
                    }
                    Segment::Cubic(p) => {
                        let (c1, c2, end) = (p[axis], p[axis + 2], p[axis + 4]);
                        // 导数的系数：a·t² + b·t + c
                        let a = end - start + 3.0 * (c1 - c2);
                        let b = 2.0 * (start - 2.0 * c1 + c2);
                        let c = c1 - start;
                        let root = (b * b - 4.0 * a * c).sqrt();
                        // 二次项太小时按一次方程解
                        let linear = a.abs() < 1e-9 * (b.abs() + c.abs());
                        let roots = if linear { [-c / b, f64::NAN] } else { [(-b + root) / (2.0 * a), (-b - root) / (2.0 * a)] };
                        for t in roots.into_iter().filter(|t| *t > 0.0 && *t < 1.0) {
                            let s = 1.0 - t;
                            add(s * s * s * start + 3.0 * s * t * (s * c1 + t * c2) + t * t * t * end);
                        }
                        at[axis] = end;
                    }
                    Segment::Close => continue,
                }
                add(at[axis]);
            }
        }
        (bounds[0] <= bounds[2]).then_some(bounds)
    }
}

/// 收路径命令。落笔（Move）等到真要画时才写，空的子路径不会留下。
#[derive(Default)]
pub(crate) struct Pen {
    pub out: Vec<Segment>,
    pub x: f64,
    pub y: f64,
    open: bool,
}

impl Pen {
    /// 挪笔，结束上一段子路径。
    pub fn shift(&mut self, dx: f64, dy: f64) {
        self.close();
        self.x += dx;
        self.y += dy;
    }

    pub fn close(&mut self) {
        if std::mem::take(&mut self.open) {
            self.out.push(Segment::Close);
        }
    }

    pub fn start(&mut self) {
        if !std::mem::replace(&mut self.open, true) {
            self.out.push(Segment::Move(self.x, self.y));
        }
    }

    pub fn line(&mut self, dx: f64, dy: f64) {
        self.start();
        self.x += dx;
        self.y += dy;
        self.out.push(Segment::Line(self.x, self.y));
    }

    /// 三对相对位移，每对相对前一点。
    pub fn curve(&mut self, d: [f64; 6]) {
        self.start();
        let (a, b) = (self.x + d[0], self.y + d[1]);
        let (c, e) = (a + d[2], b + d[3]);
        (self.x, self.y) = (c + d[4], e + d[5]);
        self.out.push(Segment::Cubic([a, b, c, e, self.x, self.y]));
    }

    /// 控制点、终点都是绝对坐标。
    pub fn curve_to(&mut self, p: [f64; 6]) {
        self.start();
        (self.x, self.y) = (p[4], p[5]);
        self.out.push(Segment::Cubic(p));
    }
}
