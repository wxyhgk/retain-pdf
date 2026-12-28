//! 路径 → 覆盖率：填充（非零、奇偶）和描边。坐标是像素，y 向下。
//!
//! 每个像素竖着取 15 条线、横着分 17 格，加起来正好 255 级。

use retainpdf_font::{apply, Matrix, Segment};

const ROWS: i32 = 15;
const COLUMNS: f64 = 17.0;
/// 曲线拉直以后离原来最多差这么多像素。
const FLATNESS: f64 = 0.1;
/// 线至少画这么多像素宽。
const THINNEST: f64 = 0.2;
const MAX_STEPS: f64 = 200.0;

/// 像素矩形：左、上、右、下，右下不含。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) struct Area {
    pub x0: i32,
    pub y0: i32,
    pub x1: i32,
    pub y1: i32,
}

impl Area {
    pub fn new(x0: f64, y0: f64, x1: f64, y1: f64) -> Self {
        let whole = |value: f64| value.clamp(-1e9, 1e9) as i32;
        Self { x0: whole(x0.floor()), y0: whole(y0.floor()), x1: whole(x1.ceil()), y1: whole(y1.ceil()) }
    }

    pub fn intersect(&self, other: &Self) -> Self {
        let (x0, y0) = (self.x0.max(other.x0), self.y0.max(other.y0));
        Self { x0, y0, x1: self.x1.min(other.x1).max(x0), y1: self.y1.min(other.y1).max(y0) }
    }

    pub fn width(&self) -> usize {
        (self.x1 - self.x0).max(0) as usize
    }

    pub fn height(&self) -> usize {
        (self.y1 - self.y0).max(0) as usize
    }

    pub fn is_empty(&self) -> bool {
        self.width() == 0 || self.height() == 0
    }
}

/// 一块覆盖率。`data` 空着表示整个矩形都是满的。
#[derive(Debug, Clone)]
pub(crate) struct Mask {
    pub area: Area,
    pub data: Vec<u8>,
}

impl Mask {
    pub fn full(area: Area) -> Self {
        Self { area, data: Vec::new() }
    }

    /// 一行里 `x0..x1` 这段的覆盖率；`None` 是满的。调用方保证在范围里。
    pub fn row(&self, y: i32, x0: i32, x1: i32) -> Option<&[u8]> {
        if self.data.is_empty() {
            return None;
        }
        let start = (y - self.area.y0) as usize * self.area.width();
        Some(&self.data[start + (x0 - self.area.x0) as usize..start + (x1 - self.area.x0) as usize])
    }

    /// 两块相乘。
    pub fn intersect(&self, other: &Self) -> Self {
        let area = self.area.intersect(&other.area);
        if area.is_empty() || self.data.is_empty() && other.data.is_empty() {
            return Self::full(area);
        }
        let mut data = Vec::with_capacity(area.width() * area.height());
        for y in area.y0..area.y1 {
            match (self.row(y, area.x0, area.x1), other.row(y, area.x0, area.x1)) {
                (Some(left), Some(right)) => data.extend(left.iter().zip(right).map(|(a, b)| scale(*a, *b))),
                (Some(row), None) | (None, Some(row)) => data.extend_from_slice(row),
                (None, None) => {}
            }
        }
        Self { area, data }
    }
}

/// 两个 0..=255 的比例相乘。
pub(crate) fn scale(a: u8, b: u8) -> u8 {
    let product = u32::from(a) * u32::from(b) + 128;
    ((product + (product >> 8)) >> 8) as u8
}

pub(crate) type Point = (f64, f64);

/// 一段拉直了的子路径。
#[derive(Debug, Clone, Default)]
pub(crate) struct Line {
    pub points: Vec<Point>,
    pub closed: bool,
}

/// 变换过去并把曲线拉直；`detail` 是变换以后再放大多少倍才到像素（描边在用户坐标里算时用）。
pub(crate) fn flatten(path: &[Segment], matrix: &Matrix, detail: f64) -> Vec<Line> {
    let mut lines: Vec<Line> = Vec::new();
    let mut at = (0.0, 0.0);
    let mut start = at;
    let mut open = false;
    for segment in path {
        if let Segment::Move(x, y) = segment {
            at = apply(matrix, *x, *y);
            start = at;
            // 连着落笔的只算最后一次
            if open && lines.last().is_some_and(|line| line.points.len() == 1) {
                lines.pop();
            }
            lines.push(Line { points: vec![at], closed: false });
            open = true;
            continue;
        }
        if !open {
            lines.push(Line { points: vec![at], closed: false });
            open = true;
        }
        let line = lines.last_mut().expect("a line is open");
        match segment {
            Segment::Move(..) => {}
            Segment::Line(x, y) => {
                at = apply(matrix, *x, *y);
                line.points.push(at);
            }
            Segment::Quad([a, b, x, y]) => {
                let (control, end) = (apply(matrix, *a, *b), apply(matrix, *x, *y));
                let bend = (at.0 - 2.0 * control.0 + end.0).hypot(at.1 - 2.0 * control.1 + end.1) * detail;
                let steps = steps((bend / (4.0 * FLATNESS)).sqrt());
                for i in 1..=steps {
                    let t = f64::from(i) / f64::from(steps);
                    let s = 1.0 - t;
                    let mix = |p: f64, q: f64, r: f64| s * s * p + 2.0 * s * t * q + t * t * r;
                    line.points.push((mix(at.0, control.0, end.0), mix(at.1, control.1, end.1)));
                }
                at = end;
            }
            Segment::Cubic([a, b, c, d, x, y]) => {
                let (first, second, end) = (apply(matrix, *a, *b), apply(matrix, *c, *d), apply(matrix, *x, *y));
                let bend = |p: Point, q: Point, r: Point| (p.0 - 2.0 * q.0 + r.0).hypot(p.1 - 2.0 * q.1 + r.1);
                let bend = bend(at, first, second).max(bend(first, second, end)) * detail;
                let steps = steps((bend * 0.75 / FLATNESS).sqrt());
                for i in 1..=steps {
                    let t = f64::from(i) / f64::from(steps);
                    let s = 1.0 - t;
                    let mix = |p: f64, q: f64, r: f64, e: f64| s * s * s * p + 3.0 * s * t * (s * q + t * r) + t * t * t * e;
                    line.points.push((mix(at.0, first.0, second.0, end.0), mix(at.1, first.1, second.1, end.1)));
                }
                at = end;
            }
            Segment::Close => {
                line.closed = true;
                at = start;
                open = false;
            }
        }
    }
    lines
}

fn steps(count: f64) -> u32 {
    if count.is_finite() { count.ceil().clamp(1.0, MAX_STEPS) as u32 } else { 1 }
}

struct Edge {
    /// 从第几条取样线起，到第几条止（不含）。
    top: i32,
    bottom: i32,
    /// 在 `top` 那条线上的 x（单位是 1/17 像素），每往下一条加多少。
    x: f64,
    step: f64,
    winding: i32,
}

/// 填充。`limit` 之外的不算。
pub(crate) fn fill(lines: &[Line], even_odd: bool, limit: &Area) -> Mask {
    let mut bounds = [f64::INFINITY, f64::INFINITY, f64::NEG_INFINITY, f64::NEG_INFINITY];
    for (x, y) in lines.iter().flat_map(|line| &line.points) {
        if !x.is_finite() || !y.is_finite() {
            return Mask::full(Area { x0: 0, y0: 0, x1: 0, y1: 0 });
        }
        bounds = [bounds[0].min(*x), bounds[1].min(*y), bounds[2].max(*x), bounds[3].max(*y)];
    }
    let area = if bounds[0] > bounds[2] {
        Area { x0: 0, y0: 0, x1: 0, y1: 0 }
    } else {
        Area::new(bounds[0], bounds[1], bounds[2], bounds[3]).intersect(limit)
    };
    if area.is_empty() {
        return Mask::full(area);
    }
    let (first, last) = (area.y0 * ROWS, area.y1 * ROWS);
    let mut edges: Vec<Edge> = Vec::new();
    for line in lines {
        let next = line.points.iter().skip(1).chain(line.points.first());
        for (from, to) in line.points.iter().zip(next) {
            let (winding, from, to) = if from.1 < to.1 { (1, from, to) } else { (-1, to, from) };
            // 取样线在 (k + 0.5) / ROWS
            let sample = |y: f64| (y * f64::from(ROWS) - 0.5).ceil().clamp(f64::from(first), f64::from(last)) as i32;
            let (top, bottom) = (sample(from.1), sample(to.1));
            // 整条在右边界外的不影响看得见的部分
            if top < bottom && from.0.min(to.0) < f64::from(area.x1) {
                let slope = (to.0 - from.0) / (to.1 - from.1);
                let y = (f64::from(top) + 0.5) / f64::from(ROWS);
                let x = (from.0 + (y - from.1) * slope - f64::from(area.x0)) * COLUMNS;
                edges.push(Edge { top, bottom, x, step: slope * COLUMNS / f64::from(ROWS), winding });
            }
        }
    }
    edges.sort_by_key(|edge| edge.top);
    let width = area.width();
    let mut data = vec![0u8; width * area.height()];
    // 每个像素的增量：`cover[i]` 从这一格起一直加，`part[i]` 只加这一格
    let mut cover = vec![0i32; width + 1];
    let mut part = vec![0i32; width + 1];
    let right = width as f64 * COLUMNS;
    let mut active: Vec<Edge> = Vec::new();
    let mut waiting = edges.into_iter().peekable();
    for (row, out) in (area.y0..area.y1).zip(data.chunks_exact_mut(width)) {
        let mut touched = false;
        for sample in row * ROWS..(row + 1) * ROWS {
            active.retain(|edge| edge.bottom > sample);
            let sorted = active.len();
            while waiting.peek().is_some_and(|edge| edge.top <= sample) {
                active.extend(waiting.next());
            }
            if active.is_empty() {
                continue;
            }
            touched = true;
            if active.len() - sorted > 16 {
                active.sort_by(|left, right| left.x.total_cmp(&right.x));
            }
            // 几乎总是排好的，插入排序最快
            for i in 1..active.len() {
                let mut at = i;
                while at > 0 && active[at - 1].x > active[at].x {
                    active.swap(at - 1, at);
                    at -= 1;
                }
            }
            let (mut winding, mut from) = (0, 0.0);
            let inside = |winding: i32| if even_odd { winding & 1 != 0 } else { winding != 0 };
            for edge in &mut active {
                let before = inside(winding);
                winding += edge.winding;
                let x = edge.x.clamp(0.0, right);
                if !before && inside(winding) {
                    from = x;
                } else if before && !inside(winding) {
                    span(&mut cover, &mut part, (from + 0.5) as i32, (x + 0.5) as i32);
                }
                edge.x += edge.step;
            }
            if inside(winding) {
                span(&mut cover, &mut part, (from + 0.5) as i32, right as i32);
            }
        }
        if touched {
            let mut sum = 0;
            for ((out, cover), part) in out.iter_mut().zip(&mut cover).zip(&mut part) {
                sum += std::mem::take(cover);
                *out = (sum + std::mem::take(part)).clamp(0, 255) as u8;
            }
            cover[width] = 0;
            part[width] = 0;
        }
    }
    Mask { area, data }
}

/// 一条取样线上从 `from` 到 `to`（1/17 像素）是满的。
fn span(cover: &mut [i32], part: &mut [i32], from: i32, to: i32) {
    if from >= to {
        return;
    }
    let (first, last) = ((from / 17) as usize, (to / 17) as usize);
    if first == last {
        part[first] += to - from;
        return;
    }
    part[first] += 17 - from % 17;
    cover[first + 1] += 17;
    cover[last] -= 17;
    part[last] += to % 17;
}

#[derive(Debug, Clone)]
pub(crate) struct Pen {
    pub width: f64,
    /// 0 平头、1 圆头、2 方头。
    pub cap: i64,
    /// 0 尖角、1 圆角、2 平角。
    pub join: i64,
    pub miter: f64,
    pub dash: Vec<f64>,
    pub phase: f64,
}

impl Default for Pen {
    fn default() -> Self {
        Self { width: 1.0, cap: 0, join: 0, miter: 10.0, dash: Vec::new(), phase: 0.0 }
    }
}

const MAX_DASHES: usize = 100_000;

/// 描边变成要填充（非零）的一堆小多边形，方向都朝一边，叠在一起不会抵消。
pub(crate) fn stroke(path: &[Segment], pen: &Pen, matrix: &Matrix) -> Vec<Line> {
    let expansion = (matrix[0] * matrix[3] - matrix[1] * matrix[2]).abs().sqrt();
    if expansion == 0.0 || !expansion.is_finite() {
        return Vec::new();
    }
    let half = pen.width.max(THINNEST / expansion) / 2.0;
    const SAME: Matrix = [1.0, 0.0, 0.0, 1.0, 0.0, 0.0];
    let mut lines = flatten(path, &SAME, expansion);
    if pen.dash.iter().sum::<f64>() * expansion > 0.05 && pen.dash.iter().all(|length| *length >= 0.0) {
        lines = dashes(&lines, pen);
    }
    let mut shape = Shape { out: Vec::new(), matrix: *matrix, half, detail: expansion };
    for mut line in lines {
        line.points.dedup_by(|a, b| (a.0 - b.0).hypot(a.1 - b.1) * expansion < 1e-4);
        if line.closed && line.points.len() > 2 && line.points.first() == line.points.last() {
            line.points.pop();
        }
        let points = &line.points;
        if points.len() < 2 {
            // 一个点：圆头画圆点，方头画方块
            match pen.cap {
                1 => shape.circle(points[0]),
                2 => shape.segment((points[0].0 - half, points[0].1), (points[0].0 + half, points[0].1)),
                _ => {}
            }
            continue;
        }
        let count = points.len();
        let sides = if line.closed { count } else { count - 1 };
        for i in 0..sides {
            let (mut from, mut to) = (points[i], points[(i + 1) % count]);
            if pen.cap == 2 && !line.closed {
                let unit = direction(from, to);
                if i == 0 {
                    from = (from.0 - unit.0 * half, from.1 - unit.1 * half);
                }
                if i + 1 == sides {
                    to = (to.0 + unit.0 * half, to.1 + unit.1 * half);
                }
            }
            shape.segment(from, to);
        }
        if pen.cap == 1 && !line.closed {
            shape.circle(points[0]);
            shape.circle(points[count - 1]);
        }
        let corners = if line.closed { 0..count } else { 1..count - 1 };
        for i in corners {
            shape.join(points[(i + count - 1) % count], points[i], points[(i + 1) % count], pen);
        }
    }
    shape.out
}

fn direction(from: Point, to: Point) -> Point {
    let (dx, dy) = (to.0 - from.0, to.1 - from.1);
    let length = dx.hypot(dy);
    if length > 0.0 { (dx / length, dy / length) } else { (1.0, 0.0) }
}

struct Shape {
    out: Vec<Line>,
    matrix: Matrix,
    half: f64,
    detail: f64,
}

impl Shape {
    fn polygon(&mut self, points: &[Point]) {
        let mut points: Vec<Point> = points.iter().map(|(x, y)| apply(&self.matrix, *x, *y)).collect();
        let next = points.iter().skip(1).chain(points.first());
        let area: f64 = points.iter().zip(next).map(|(a, b)| a.0 * b.1 - b.0 * a.1).sum();
        if area < 0.0 {
            points.reverse();
        }
        self.out.push(Line { points, closed: true });
    }

    fn segment(&mut self, from: Point, to: Point) {
        let (dx, dy) = direction(from, to);
        let (nx, ny) = (-dy * self.half, dx * self.half);
        self.polygon(&[(from.0 + nx, from.1 + ny), (to.0 + nx, to.1 + ny), (to.0 - nx, to.1 - ny), (from.0 - nx, from.1 - ny)]);
    }

    fn circle(&mut self, center: Point) {
        let count = (self.half * self.detail).sqrt().mul_add(6.0, 6.0).clamp(8.0, 128.0) as u32;
        let points: Vec<Point> = (0..count)
            .map(|i| {
                let (sin, cos) = (std::f64::consts::TAU * f64::from(i) / f64::from(count)).sin_cos();
                (center.0 + cos * self.half, center.1 + sin * self.half)
            })
            .collect();
        self.polygon(&points);
    }

    fn join(&mut self, before: Point, at: Point, after: Point, pen: &Pen) {
        let (u, v) = (direction(before, at), direction(at, after));
        let cross = u.0 * v.1 - u.1 * v.0;
        let dot = u.0 * v.0 + u.1 * v.1;
        if cross.abs() < 1e-6 && dot > 0.0 {
            return;
        }
        if pen.join == 1 {
            return self.circle(at);
        }
        // 外侧那一边
        let side = if cross > 0.0 { -self.half } else { self.half };
        let first = (at.0 - u.1 * side, at.1 + u.0 * side);
        let second = (at.0 - v.1 * side, at.1 + v.0 * side);
        let mut points = vec![at, first];
        // 1 / sin(半角) 就是尖角长度和线宽的比
        let half_sine = ((1.0 + dot).max(0.0) / 2.0).sqrt();
        if pen.join == 0 && half_sine * pen.miter >= 1.0 {
            let scale = side / (1.0 + dot);
            points.push((at.0 + (-u.1 - v.1) * scale, at.1 + (u.0 + v.0) * scale));
        }
        points.push(second);
        self.polygon(&points);
    }
}

fn dashes(lines: &[Line], pen: &Pen) -> Vec<Line> {
    let total: f64 = pen.dash.iter().sum::<f64>() * if pen.dash.len() % 2 == 1 { 2.0 } else { 1.0 };
    let mut out: Vec<Line> = Vec::new();
    for line in lines {
        let mut index = 0;
        let mut left = pen.phase.rem_euclid(total);
        while left >= pen.dash[index % pen.dash.len()] {
            left -= pen.dash[index % pen.dash.len()];
            index += 1;
            if index > 2 * pen.dash.len() {
                break;
            }
        }
        let mut left = pen.dash[index % pen.dash.len()] - left;
        let closing = line.points.first().filter(|_| line.closed);
        let points: Vec<Point> = line.points.iter().chain(closing).copied().collect();
        if index % 2 == 0 {
            out.push(Line { points: vec![points[0]], closed: false });
        }
        for pair in points.windows(2) {
            let (mut from, to) = (pair[0], pair[1]);
            loop {
                let length = (to.0 - from.0).hypot(to.1 - from.1);
                if length <= left {
                    left -= length;
                    if index % 2 == 0 {
                        out.last_mut().expect("a dash is open").points.push(to);
                    }
                    break;
                }
                let unit = direction(from, to);
                from = (from.0 + unit.0 * left, from.1 + unit.1 * left);
                if index % 2 == 0 {
                    out.last_mut().expect("a dash is open").points.push(from);
                } else {
                    out.push(Line { points: vec![from], closed: false });
                }
                index += 1;
                left = pen.dash[index % pen.dash.len()];
                if out.len() > MAX_DASHES {
                    return out;
                }
            }
        }
    }
    out
}
