//! 二值图上找连通块、最小外接矩形、往外扩。算法和取整跟 OpenCV、Clipper 一样，框才能逐像素相同；
//! 坐标后面要截成整数，末位差一点框就差一格，所以连哪里用融合乘加都照着它（arm 上用，x86 上不用）。
use crate::tensor::mul_add;
use std::f64::consts::{PI, TAU};

pub type Point = [f32; 2];

/// 每块前景、每个洞的边缘点；顺序和 OpenCV 的 `findContours(RETR_LIST)` 一样，后扫到的在前。
pub fn contours(mask: &[bool], width: usize) -> Vec<Vec<Point>> {
    // 四周加一圈背景，邻居就不会越界。
    let step = width + 2;
    let height = mask.len().checked_div(width).unwrap_or(0);
    let mut cells = vec![false; step * (height + 2)];
    for (row, out) in mask.chunks_exact(width.max(1)).zip(cells.chunks_exact_mut(step).skip(1)) {
        out[1..=width].copy_from_slice(row);
    }
    let mut seen = vec![false; cells.len()];
    let mut found = Vec::new();
    for start in 0..cells.len() {
        if seen[start] {
            continue;
        }
        let is_ink = cells[start];
        let mut edge = Vec::new();
        let mut todo = vec![start];
        seen[start] = true;
        while let Some(at) = todo.pop() {
            let (x, y) = (at % step, at / step);
            let left = if x > 0 { 1 } else { 0 };
            let right = if x + 1 < step { 1 } else { 0 };
            let up = if y > 0 { step } else { 0 };
            let down = if at + step < cells.len() { step } else { 0 };
            // 前景八个方向相连，背景四个方向相连。
            let near = [at - left, at + right, at - up, at + down];
            let corners = [at - up - left, at - up + right, at + down - left, at + down + right];
            let point = |at: usize| [(at % step) as f32 - 1.0, (at / step) as f32 - 1.0];
            if is_ink && near.iter().any(|at| !cells[*at]) {
                edge.push(point(at));
            }
            let reach = if is_ink { &corners[..] } else { &[] };
            for next in near.into_iter().chain(reach.iter().copied()) {
                if cells[next] != is_ink {
                    if !is_ink {
                        edge.push(point(next));
                    }
                } else if !std::mem::replace(&mut seen[next], true) {
                    todo.push(next);
                }
            }
        }
        // 第一块是图外面的背景。
        if start > 0 {
            found.push(edge);
        }
    }
    found.reverse();
    found
}

/// 凸包，去掉共线的点；最上面的点排在最后，有几个一样高的取最左边（`from_right` 就取最右边）的。
fn hull(points: &[Point], from_right: bool) -> Vec<Point> {
    let mut points = points.to_vec();
    points.sort_unstable_by(|a, b| a[0].total_cmp(&b[0]).then(a[1].total_cmp(&b[1])));
    points.dedup();
    if points.len() < 3 {
        return points;
    }
    let half = |points: &mut dyn Iterator<Item = Point>| {
        let mut out: Vec<Point> = Vec::new();
        for point in points {
            while let [.., a, b] = out[..] {
                let [ax, ay, bx, by] = [b[0] - a[0], b[1] - a[1], point[0] - a[0], point[1] - a[1]].map(f64::from);
                if ax * by - ay * bx > 0.0 {
                    break;
                }
                out.pop();
            }
            out.push(point);
        }
        out.pop();
        out
    };
    let mut out = half(&mut points.iter().rev().copied());
    out.extend(half(&mut points.iter().copied()));
    let key = |point: &Point| (point[1], if from_right { -point[0] } else { point[0] });
    let top = (0..out.len()).reduce(|top, at| if key(&out[at]) < key(&out[top]) { at } else { top });
    out.rotate_left(top.map_or(0, |top| top + 1));
    out
}

/// 面积最小的外接矩形：四个角和短边长。几个一样小的取哪个，看从哪个点转起，所以要 `from_right`（见 `hull`）。
pub fn min_area_box(points: &[Point], from_right: bool) -> ([Point; 4], f32) {
    let points = hull(points, from_right);
    let (center, size, angle) = match points[..] {
        [] => return ([[0.0; 2]; 4], 0.0),
        [point] => (point, [0.0; 2], 0.0),
        [a, b] => {
            let [dx, dy] = [f64::from(b[0] - a[0]), f64::from(b[1] - a[1])];
            ([0, 1].map(|at| (a[at] + b[at]) * 0.5), [dx.hypot(dy) as f32, 0.0], dy.atan2(dx))
        }
        _ => rotate_calipers(&points),
    };
    let ([x, y], [mut width, mut height]) = (center, size);
    // OpenCV 5 的角度在 -90（含）到 0 之间；影响 45 度的框哪个角算第一个
    let mut angle = (angle * 180.0 / PI) as f32;
    while angle >= 0.0 {
        angle -= 90.0;
        (width, height) = (height, width);
    }
    let angle = f64::from(angle) * PI / 180.0;
    let (b, a) = (angle.cos() as f32 * 0.5, angle.sin() as f32 * 0.5);
    let corner = |along: f32, across: f32| {
        [x + across * a * height + along * b * width, y - across * b * height + along * a * width]
    };
    (clockwise([corner(-1.0, -1.0), corner(-1.0, 1.0), corner(1.0, 1.0), corner(1.0, -1.0)]), width.min(height))
}

/// 排成左上、右上、右下、左下。
pub fn clockwise(mut corners: [Point; 4]) -> [Point; 4] {
    corners.sort_by(|a, b| a[0].total_cmp(&b[0]));
    let [a, b, c, d] = corners;
    let (top_left, bottom_left) = if b[1] > a[1] { (a, b) } else { (b, a) };
    let (top_right, bottom_right) = if d[1] > c[1] { (c, d) } else { (d, c) };
    [top_left, top_right, bottom_right, bottom_left]
}

/// 四条边夹着凸包转一圈，每次贴住一条边。
fn rotate_calipers(points: &[Point]) -> (Point, [f32; 2], f64) {
    let count = points.len();
    let edges: Vec<Point> = (0..count)
        .map(|at| [0, 1].map(|axis| points[(at + 1) % count][axis] - points[at][axis]))
        .collect();
    // 四条边现在各碰着哪个点：下、右、上、左
    let mut touch = [0; 4];
    for (at, [x, y]) in points.iter().enumerate() {
        let is_better = [*y < points[touch[0]][1], *x > points[touch[1]][0], *y > points[touch[2]][1], *x < points[touch[3]][0]];
        touch.iter_mut().zip(is_better).filter(|(_, better)| *better).for_each(|(touch, _)| *touch = at);
    }
    let mut best = (f32::INFINITY, points[0], [0.0; 2], 0.0);
    for _ in 0..count {
        // 把四条边都转到同一个方向上比，先碰到凸包的是最靠右的那条。
        let turned = |side: usize| {
            let [x, y] = edges[touch[side]];
            [[x, y], [y, -x], [-x, -y], [-y, x]][side]
        };
        let is_right_of = |a: Point, b: Point| mul_add(a[0], b[1], -(a[1] * b[0])) > 0.0;
        let side = (1..4).fold(0, |main, side| if is_right_of(turned(side), turned(main)) { side } else { main });
        let [x, y] = turned(side);
        let shrink = (1.0 / (f64::from(x) * f64::from(x) + f64::from(y) * f64::from(y)).sqrt()) as f32;
        let (a, b) = (x * shrink, y * shrink);
        touch[side] = (touch[side] + 1) % count;
        let [bottom, right, top, left] = touch.map(|at| points[at]);
        let width = mul_add(right[0] - left[0], a, (right[1] - left[1]) * b);
        let height = mul_add(bottom[0] - top[0], b, (top[1] - bottom[1]) * a);
        if width * height <= best.0 {
            let (c1, c2) = (mul_add(a, left[0], left[1] * b), mul_add(-b, bottom[0], bottom[1] * a));
            let scale = 1.0 / mul_add(a, a, b * b);
            let corner = [mul_add(c1, a, -(c2 * b)) * scale, mul_add(a, c2, b * c1) * scale];
            let (along, across) = ([a * width, b * width], [-b * height, a * height]);
            let center = [0, 1].map(|axis| mul_add(along[axis] + across[axis], 0.5, corner[axis]));
            let length = |side: Point| f64::from(side[0]).hypot(f64::from(side[1])) as f32;
            best = (width * height, center, [length(along), length(across)], f64::from(along[1]).atan2(f64::from(along[0])));
        }
    }
    (best.1, best.2, best.3)
}

/// 四边形往外扩「面积 × `ratio` ÷ 周长」，拐角是圆的；坐标取整。
pub fn unclip(corners: &[Point; 4], ratio: f64) -> Vec<Point> {
    let exact = corners.map(|point| point.map(f64::from));
    let next = |at: usize| (at + 1) % 4;
    let area = |ring: [[f64; 2]; 4]| {
        (1..4).map(|at| (ring[at][0] - ring[0][0]) * (ring[next(at)][1] - ring[at - 1][1])).sum::<f64>() / 2.0
    };
    let side = |at: usize| (0..2).map(|axis| (exact[next(at)][axis] - exact[at][axis]).powi(2)).sum::<f64>().sqrt();
    let distance = area(exact).abs() * ratio / (0..4).map(side).sum::<f64>();
    let mut corners = exact.map(|point| point.map(f64::trunc));
    if area(corners) < 0.0 {
        corners.reverse();
    }
    let mut corners = corners.to_vec();
    corners.dedup();
    while corners.len() > 1 && corners.first() == corners.last() {
        corners.pop();
    }
    if corners.len() < 3 || distance.is_nan() || distance <= 0.0 {
        return Vec::new();
    }
    let count = corners.len();
    let normals: Vec<[f64; 2]> = (0..count)
        .map(|at| {
            let (a, b) = (corners[at], corners[(at + 1) % count]);
            let scale = 1.0 / ((b[0] - a[0]).powi(2) + (b[1] - a[1]).powi(2)).sqrt();
            [(b[1] - a[1]) * scale, -(b[0] - a[0]) * scale]
        })
        .collect();
    // 圆弧和折线最多差 0.25 像素
    let tolerance = (distance * 0.25).min(0.25);
    let steps = (PI / (1.0 - tolerance / distance).acos()).min(distance * PI);
    let (sin, cos) = (TAU / steps).sin_cos();
    let mut out = Vec::new();
    for at in 0..count {
        let (from, to) = (normals[(at + count - 1) % count], normals[at]);
        let mut push = |normal: [f64; 2]| {
            out.push([0, 1].map(|axis| (corners[at][axis] + normal[axis] * distance).round() as f32));
        };
        let turn = from[0] * to[1] - to[0] * from[1];
        let dot = from[0] * to[0] + from[1] * to[1];
        if (turn * distance).abs() < 1.0 && dot > 0.0 {
            push(from);
            continue;
        }
        let count = (steps / TAU * turn.clamp(-1.0, 1.0).atan2(dot).abs()).round().max(1.0) as usize;
        let mut normal = from;
        for _ in 0..count {
            push(normal);
            normal = [normal[0] * cos - sin * normal[1], normal[0] * sin + normal[1] * cos];
        }
        push(to);
    }
    out
}

/// 四边形盖住的格子：每行从哪列到哪列（含两头），从 `y` 等于 0 那行起。坐标都不能是负的。
pub fn fill(corners: &[[i64; 2]; 4]) -> Vec<(i64, i64)> {
    let height = corners.iter().map(|corner| corner[1]).max().unwrap_or(0) + 1;
    let mut rows = vec![(i64::MAX, i64::MIN); height as usize];
    let mut mark = |x: i64, y: i64| {
        let row = &mut rows[y as usize];
        *row = (row.0.min(x), row.1.max(x));
    };
    for at in 0..4 {
        let (mut a, mut b) = (corners[at], corners[(at + 1) % 4]);
        // 边线本身也算：从左往右，长的那个方向一格一格走
        if a[0] > b[0] {
            std::mem::swap(&mut a, &mut b);
        }
        let axis = usize::from((b[1] - a[1]).abs() > b[0] - a[0]);
        let (long, short) = (b[axis] - a[axis], b[1 - axis] - a[1 - axis]);
        for step in 0..=long.abs() {
            let moved = (2 * step * short.abs() + long.abs() - 1) / (2 * long.abs()).max(1);
            let mut point = a;
            point[axis] += step * long.signum();
            point[1 - axis] += moved * short.signum();
            mark(point[0], point[1]);
        }
    }
    rows
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn contours_come_in_opencv_order() {
        let picture = ["..........", ".#######..", ".#.....#..", ".#######.#", "........#."];
        let mask: Vec<bool> = picture.iter().flat_map(|row| row.bytes().map(|cell| cell == b'#')).collect();
        let found = contours(&mask, 10);
        // 斜着挨在一起的也算一块；洞排在前面
        let (corners, side) = min_area_box(&found[0], false);
        assert_eq!((found.len(), corners, side), (2, [[1.0, 1.0], [7.0, 1.0], [7.0, 3.0], [1.0, 3.0]], 2.0));
        assert!(found[1].contains(&[9.0, 3.0]) && found[1].contains(&[8.0, 4.0]) && found[1].contains(&[1.0, 1.0]));
        assert!(contours(&[], 0).is_empty());
    }

    #[test]
    fn tilted_box_is_tight() {
        let (corners, side) = min_area_box(&[[4.0, 0.0], [8.0, 4.0], [4.0, 8.0], [0.0, 4.0], [4.0, 4.0]], false);
        assert!((side - 32f32.sqrt()).abs() < 1e-5);
        assert!(corners.iter().zip([[0.0, 4.0], [4.0, 0.0], [8.0, 4.0], [4.0, 8.0]]).all(|(a, b): (&Point, Point)| {
            (a[0] - b[0]).abs() < 1e-5 && (a[1] - b[1]).abs() < 1e-5
        }));
        assert_eq!(min_area_box(&[], false).1, 0.0);
        assert_eq!(min_area_box(&[[3.0, 3.0]], false).1, 0.0);
    }

    #[test]
    fn unclip_grows_evenly() {
        // 面积 800、周长 120：往外扩 800 × 1.5 ÷ 120 = 10
        let grown = unclip(&[[20.0, 20.0], [60.0, 20.0], [60.0, 40.0], [20.0, 40.0]], 1.5);
        assert_eq!(min_area_box(&grown, true).0, [[10.0, 10.0], [70.0, 10.0], [70.0, 50.0], [10.0, 50.0]]);
        assert!(unclip(&[[1.0, 1.0]; 4], 1.5).is_empty());
    }

    #[test]
    fn fill_covers_the_outline() {
        // cv2.fillPoly 画出来的
        let rows = fill(&[[1, 3], [11, 0], [12, 3], [2, 7]]);
        assert_eq!(rows, [(10, 11), (7, 11), (3, 12), (1, 12), (1, 10), (1, 8), (2, 5), (2, 3)]);
    }
}
