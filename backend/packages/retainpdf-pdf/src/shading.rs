//! 渐变：按函数、沿轴、径向，和三角、曲面网格。

use retainpdf_font::{apply, Matrix};

use crate::canvas::{invert, Canvas};
use crate::color::{Rgb, Space};
use crate::document::Document;
use crate::function::Function;
use crate::object::{Dict, Object};
use crate::raster::{Area, Point};

const MAX_VERTICES: usize = 4_000_000;
/// 曲面片每边切几份。
const PATCH: usize = 10;

pub(crate) struct Shading {
    space: Space,
    function: Option<Function>,
    pub bbox: Option<[f64; 4]>,
    background: Option<Rgb>,
    kind: Kind,
}

enum Kind {
    ByFunction { domain: [f64; 4], matrix: Matrix },
    Axial { from: [f64; 4], extend: [bool; 2], table: Vec<Rgb> },
    Radial { circles: [f64; 6], extend: [bool; 2], table: Vec<Rgb> },
    /// 三个一组的顶点，每个带颜色分量（有函数时是一个参数）。
    Triangles(Vec<(Point, Vec<f64>)>),
}

impl Shading {
    pub fn load(document: &Document, object: &Object, resources: &Dict) -> Option<Self> {
        let object = document.resolve(object);
        let dict = object.as_dict()?;
        let space = Space::load(document, dict.get("ColorSpace").or(dict.get("CS"))?, resources)?;
        let function = dict.get("Function").and_then(|function| Function::load(document, function));
        let extend = match document.lookup(dict, "Extend").as_array() {
            Some([start, end]) => [start, end].map(|flag| matches!(document.resolve(flag), Object::Bool(true))),
            _ => [false; 2],
        };
        let domain = document.numbers(document.lookup(dict, "Domain")).unwrap_or([0.0, 1.0]);
        // 沿轴的颜色先算好 256 档
        let table = || -> Vec<Rgb> {
            let color = |i: u32| {
                let t = domain[0] + f64::from(i) / 255.0 * (domain[1] - domain[0]);
                space.rgb(&function.as_ref().map_or_else(|| vec![t], |function| function.eval(&[t])))
            };
            (0..256).map(color).collect()
        };
        let kind = match document.lookup(dict, "ShadingType").as_int()? {
            1 => Kind::ByFunction {
                domain: document.numbers(document.lookup(dict, "Domain")).unwrap_or([0.0, 1.0, 0.0, 1.0]),
                matrix: document.numbers(document.lookup(dict, "Matrix")).unwrap_or([1.0, 0.0, 0.0, 1.0, 0.0, 0.0]),
            },
            2 => Kind::Axial { from: document.numbers(document.lookup(dict, "Coords"))?, extend, table: table() },
            3 => Kind::Radial { circles: document.numbers(document.lookup(dict, "Coords"))?, extend, table: table() },
            kind @ 4..=7 => {
                let channels = if function.is_some() { 1 } else { space.count() };
                Kind::Triangles(mesh(document, object, kind, channels)?)
            }
            _ => return None,
        };
        let background = document.lookup(dict, "Background").as_array();
        let background = background.map(|parts| {
            let parts: Vec<f64> = parts.iter().map(|part| document.resolve(part).as_f64().unwrap_or(0.0)).collect();
            space.rgb(&parts)
        });
        let bbox = document.numbers(document.lookup(dict, "BBox"));
        Some(Self { space, function, bbox, background, kind })
    }

    fn color(&self, parts: &[f64]) -> Rgb {
        match &self.function {
            Some(function) => self.space.rgb(&function.eval(parts)),
            None => self.space.rgb(parts),
        }
    }

    /// 画满 `area`。`background` 只在当图案用时才铺。
    pub fn draw(&self, matrix: &Matrix, area: Area, background: bool) -> Canvas {
        let mut canvas = Canvas::new(area);
        let mut put = |x: i32, y: i32, color: Rgb| {
            let at = ((y - area.y0) as usize * area.width() + (x - area.x0) as usize) * 4;
            canvas.data[at..at + 4].copy_from_slice(&[color[0], color[1], color[2], 255]);
        };
        let pixels = || (area.y0..area.y1).flat_map(|y| (area.x0..area.x1).map(move |x| (x, y)));
        if let Some(color) = self.background.filter(|_| background) {
            pixels().for_each(|(x, y)| put(x, y, color));
        }
        if let Kind::Triangles(vertices) = &self.kind {
            for corners in vertices.chunks_exact(3) {
                let points = [0, 1, 2].map(|i| apply(matrix, corners[i].0 .0, corners[i].0 .1));
                triangle(points, &area, |x, y, weights| {
                    let count = corners[0].1.len();
                    let parts: Vec<f64> = (0..count).map(|i| (0..3).map(|corner| corners[corner].1[i] * weights[corner]).sum()).collect();
                    put(x, y, self.color(&parts));
                });
            }
            return canvas;
        }
        let local = if let Kind::ByFunction { matrix: own, .. } = &self.kind { retainpdf_font::multiply(own, matrix) } else { *matrix };
        let Some(inverse) = invert(&local) else { return canvas };
        for (px, py) in pixels() {
            let (x, y) = apply(&inverse, f64::from(px) + 0.5, f64::from(py) + 0.5);
            let color = match &self.kind {
                Kind::ByFunction { domain: [x0, x1, y0, y1], .. } => {
                    ((*x0..=*x1).contains(&x) && (*y0..=*y1).contains(&y)).then(|| self.color(&[x, y]))
                }
                Kind::Axial { from: [x0, y0, x1, y1], extend, table, .. } => {
                    let (dx, dy) = (x1 - x0, y1 - y0);
                    let length = dx * dx + dy * dy;
                    let t = if length > 0.0 { ((x - x0) * dx + (y - y0) * dy) / length } else { 0.0 };
                    ((t >= 0.0 || extend[0]) && (t <= 1.0 || extend[1])).then(|| table[(t.clamp(0.0, 1.0) * 255.0 + 0.5) as usize])
                }
                Kind::Radial { circles, extend, table, .. } => {
                    radial(circles, extend, x, y).map(|t| table[(t.clamp(0.0, 1.0) * 255.0 + 0.5) as usize])
                }
                Kind::Triangles(_) => None,
            };
            if let Some(color) = color {
                put(px, py, color);
            }
        }
        canvas
    }
}

/// 点落在哪个圆上：取最大的、半径不为负的 t。
fn radial([x0, y0, r0, x1, y1, r1]: &[f64; 6], extend: &[bool; 2], x: f64, y: f64) -> Option<f64> {
    let (cx, cy, dr) = (x1 - x0, y1 - y0, r1 - r0);
    let (px, py) = (x - x0, y - y0);
    let a = cx * cx + cy * cy - dr * dr;
    let b = px * cx + py * cy + r0 * dr;
    let c = px * px + py * py - r0 * r0;
    let roots = if a.abs() < 1e-9 {
        [c / (2.0 * b), f64::NAN]
    } else {
        let root = (b * b - a * c).sqrt();
        let (one, two) = ((b + root) / a, (b - root) / a);
        [one.max(two), one.min(two)]
    };
    roots.into_iter().find(|t| t.is_finite() && r0 + t * dr >= 0.0 && (*t >= 0.0 || extend[0]) && (*t <= 1.0 || extend[1]))
}

/// 逐点扫一个三角形，给出三个角的比例。
fn triangle(points: [Point; 3], area: &Area, mut put: impl FnMut(i32, i32, [f64; 3])) {
    let [a, b, c] = points;
    let double = (b.0 - a.0) * (c.1 - a.1) - (c.0 - a.0) * (b.1 - a.1);
    if double == 0.0 || !double.is_finite() {
        return;
    }
    let low = |f: fn(&Point) -> f64| points.iter().map(f).fold(f64::INFINITY, f64::min);
    let high = |f: fn(&Point) -> f64| points.iter().map(f).fold(f64::NEG_INFINITY, f64::max);
    let area = Area::new(low(|p| p.0), low(|p| p.1), high(|p| p.0), high(|p| p.1)).intersect(area);
    for y in area.y0..area.y1 {
        for x in area.x0..area.x1 {
            let (px, py) = (f64::from(x) + 0.5, f64::from(y) + 0.5);
            let first = ((b.0 - px) * (c.1 - py) - (c.0 - px) * (b.1 - py)) / double;
            let second = ((c.0 - px) * (a.1 - py) - (a.0 - px) * (c.1 - py)) / double;
            let third = 1.0 - first - second;
            const EDGE: f64 = -1e-6;
            if first >= EDGE && second >= EDGE && third >= EDGE {
                put(x, y, [first, second, third]);
            }
        }
    }
}

struct Bits<'a> {
    data: &'a [u8],
    at: usize,
}

impl Bits<'_> {
    fn read(&mut self, count: usize) -> Option<f64> {
        if self.at + count > self.data.len() * 8 {
            return None;
        }
        let value = (self.at..self.at + count).fold(0u64, |value, bit| value << 1 | u64::from(self.data[bit / 8] >> (7 - bit % 8) & 1));
        self.at += count;
        Some(value as f64)
    }

    fn align(&mut self) {
        self.at = self.at.next_multiple_of(8);
    }
}

type Vertex = (Point, Vec<f64>);

fn mesh(document: &Document, object: &Object, kind: i64, channels: usize) -> Option<Vec<Vertex>> {
    let stream = object.as_stream()?;
    let data = document.decode(stream).ok()?.data;
    let number = |key| document.lookup(&stream.dict, key).as_int().and_then(|value| usize::try_from(value).ok());
    let (point_bits, color_bits) = (number("BitsPerCoordinate")?.clamp(1, 32), number("BitsPerComponent")?.clamp(1, 16));
    let flag_bits = if kind == 5 { 0 } else { number("BitsPerFlag")?.clamp(1, 8) };
    let decode = document.lookup(&stream.dict, "Decode").as_array()?;
    let decode: Vec<f64> = decode.iter().map(|item| document.resolve(item).as_f64().unwrap_or(0.0)).collect();
    if decode.len() < 4 + 2 * channels {
        return None;
    }
    let mut bits = Bits { data: &data, at: 0 };
    let largest = |bits: usize| ((1u64 << bits) - 1) as f64;
    let value = |bits: &mut Bits<'_>, count: usize, slot: usize| -> Option<f64> {
        let (low, high) = (decode[2 * slot], decode[2 * slot + 1]);
        Some(low + bits.read(count)? / largest(count) * (high - low))
    };
    let point = |bits: &mut Bits<'_>| -> Option<Point> { Some((value(bits, point_bits, 0)?, value(bits, point_bits, 1)?)) };
    let color = |bits: &mut Bits<'_>| -> Option<Vec<f64>> { (0..channels).map(|i| value(bits, color_bits, 2 + i)).collect() };
    let mut out: Vec<Vertex> = Vec::new();
    match kind {
        4 => {
            let mut last: Vec<Vertex> = Vec::new();
            while let Some(flag) = bits.read(flag_bits) {
                let (Some(at), Some(parts)) = (point(&mut bits), color(&mut bits)) else { break };
                bits.align();
                match flag as i64 & 3 {
                    1 if last.len() == 3 => drop(last.remove(0)),
                    2 if last.len() == 3 => drop(last.remove(1)),
                    _ if last.len() == 3 => last.clear(),
                    _ => {}
                }
                last.push((at, parts));
                if last.len() == 3 {
                    out.extend(last.iter().cloned());
                }
                if out.len() > MAX_VERTICES {
                    break;
                }
            }
        }
        5 => {
            let columns = number("VerticesPerRow")?.clamp(2, 1 << 16);
            let mut all: Vec<Vertex> = Vec::new();
            while let (Some(at), Some(parts)) = (point(&mut bits), color(&mut bits)) {
                bits.align();
                all.push((at, parts));
                if all.len() > MAX_VERTICES / 6 {
                    break;
                }
            }
            grid(&all, columns, &mut out);
        }
        _ => {
            let count = if kind == 6 { 12 } else { 16 };
            let (mut points, mut colors): (Vec<Point>, Vec<Vec<f64>>) = (Vec::new(), Vec::new());
            while let Some(flag) = bits.read(flag_bits) {
                let flag = flag as usize & 3;
                // 接着上一片的一条边
                let (mut next, mut shades) = (Vec::new(), Vec::new());
                if flag > 0 {
                    if points.len() < 12 {
                        break;
                    }
                    next = (0..4).map(|i| points[(flag * 3 + i) % 12]).collect();
                    shades = vec![colors[flag].clone(), colors[(flag + 1) % 4].clone()];
                }
                while next.len() < count {
                    let Some(at) = point(&mut bits) else { return Some(out) };
                    next.push(at);
                }
                while shades.len() < 4 {
                    let Some(parts) = color(&mut bits) else { return Some(out) };
                    shades.push(parts);
                }
                bits.align();
                (points, colors) = (next, shades);
                patch(&points, &colors, &mut out);
                if out.len() > MAX_VERTICES {
                    break;
                }
            }
        }
    }
    Some(out)
}

/// 一行一行排好的点连成三角形。
fn grid(all: &[Vertex], columns: usize, out: &mut Vec<Vertex>) {
    for row in 0..(all.len() / columns).saturating_sub(1) {
        for column in 0..columns - 1 {
            let at = |down: usize, right: usize| all[(row + down) * columns + column + right].clone();
            out.extend([at(0, 0), at(0, 1), at(1, 0), at(0, 1), at(1, 1), at(1, 0)]);
        }
    }
}

/// 一片曲面：四条贝塞尔边围起来（16 个点的另有 4 个里面的控制点）。
fn patch(points: &[Point], colors: &[Vec<f64>], out: &mut Vec<Vertex>) {
    // 边上 12 个点逆着排成 4×4 的位置：行是 u，列是 v
    const PLACES: [(usize, usize); 16] = [
        (0, 0), (0, 1), (0, 2), (0, 3), (1, 3), (2, 3), (3, 3), (3, 2), (3, 1), (3, 0), (2, 0), (1, 0), (1, 1), (1, 2), (2, 2), (2, 1),
    ];
    let mut p = [[(0.0, 0.0); 4]; 4];
    for (point, (row, column)) in points.iter().zip(PLACES) {
        p[row][column] = *point;
    }
    if points.len() == 12 {
        let inner = |a: [Point; 8]| {
            let sum = |f: fn(&Point) -> f64| {
                (-4.0 * f(&a[0]) + 6.0 * (f(&a[1]) + f(&a[2])) - 2.0 * (f(&a[3]) + f(&a[4])) + 3.0 * (f(&a[5]) + f(&a[6])) - f(&a[7])) / 9.0
            };
            (sum(|p| p.0), sum(|p| p.1))
        };
        p[1][1] = inner([p[0][0], p[0][1], p[1][0], p[0][3], p[3][0], p[3][1], p[1][3], p[3][3]]);
        p[1][2] = inner([p[0][3], p[0][2], p[1][3], p[0][0], p[3][3], p[3][2], p[1][0], p[3][0]]);
        p[2][1] = inner([p[3][0], p[3][1], p[2][0], p[3][3], p[0][0], p[0][1], p[2][3], p[0][3]]);
        p[2][2] = inner([p[3][3], p[3][2], p[2][3], p[3][0], p[0][3], p[0][2], p[2][0], p[0][0]]);
    }
    let weights = |t: f64| {
        let s = 1.0 - t;
        [s * s * s, 3.0 * s * s * t, 3.0 * s * t * t, t * t * t]
    };
    let mut all: Vec<Vertex> = Vec::with_capacity((PATCH + 1) * (PATCH + 1));
    for i in 0..=PATCH {
        for j in 0..=PATCH {
            let (u, v) = (i as f64 / PATCH as f64, j as f64 / PATCH as f64);
            let (bu, bv) = (weights(u), weights(v));
            let mut at = (0.0, 0.0);
            for row in 0..4 {
                for column in 0..4 {
                    let weight = bu[row] * bv[column];
                    at = (at.0 + p[row][column].0 * weight, at.1 + p[row][column].1 * weight);
                }
            }
            // 四个颜色依次在 (0,0) (0,1) (1,1) (1,0)
            let mix = |k: usize| {
                (1.0 - u) * ((1.0 - v) * colors[0][k] + v * colors[1][k]) + u * ((1.0 - v) * colors[3][k] + v * colors[2][k])
            };
            all.push((at, (0..colors[0].len()).map(mix).collect()));
        }
    }
    grid(&all, PATCH + 1, out);
}
