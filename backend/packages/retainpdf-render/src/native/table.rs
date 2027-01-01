//! 一张表一个透明叠加页。先测出列宽和跨行格所需高度，再决定整张表是否可替换。
use super::*;
struct Cell<'a> {
    row: usize,
    col: usize,
    bottom: usize,
    right: usize,
    atoms: Vec<Atom>,
    align: &'a str,
    bold: bool,
}
fn offsets(start: f64, lengths: &[f64]) -> Vec<f64> {
    let mut at = start;
    std::iter::once(at)
        .chain(lengths.iter().map(|n| {
            at += n;
            at
        }))
        .collect()
}
fn count(v: &Value) -> usize {
    v.as_i64()
        .and_then(|n| usize::try_from(n).ok())
        .unwrap_or(0)
}

struct Grid {
    x: Vec<f64>,
    y: Vec<f64>,
    lines: Vec<Vec<Line>>,
    size: f64,
    spacing: f64,
    pad: f64,
    ok: bool,
}
impl Grid {
    fn measure(
        cells: &[Cell],
        r: Rect,
        rows: usize,
        cols: usize,
        pad_x: f64,
        size: f64,
        spacing: f64,
        pad: f64,
    ) -> Self {
        let mut min = vec![size + pad_x * 2.; cols];
        let mut pref = vec![0.; cols];
        for c in cells {
            let span = (c.right - c.col) as f64;
            let need = c.atoms.iter().map(|a| a.width).fold(0., f64::max) * size + pad_x * 2.;
            let width = c.atoms.iter().map(|a| a.width + a.gap).sum::<f64>() * size + pad_x * 2.;
            for i in c.col..c.right {
                min[i] = min[i].max(need / span);
                pref[i] = f64::max(pref[i], width / span);
            }
        }
        let extra = r.width() - min.iter().sum::<f64>();
        let weights: Vec<_> = pref
            .iter()
            .zip(&min)
            .map(|(p, m)| p.max(*m).sqrt())
            .collect();
        let sum = weights.iter().sum::<f64>();
        for (v, w) in min.iter_mut().zip(&weights) {
            *v += extra.max(0.) * w / sum
        }
        let x = offsets(r.x0, &min);
        let mut heights = vec![size + pad * 2.; rows];
        let mut lines = Vec::new();
        let mut ok = extra >= -0.01;
        for c in cells {
            let width = (x[c.right] - x[c.col] - pad_x * 2.) / size;
            let l = wrap(&c.atoms, width, 0.);
            ok &= l.iter().all(|line| line.width <= width + 0.01);
            let needed = height(&l, spacing) * size + pad * 2.;
            let slice = &mut heights[c.row..c.bottom];
            let add = (needed - slice.iter().sum::<f64>()).max(0.) / slice.len() as f64;
            for h in slice {
                *h += add
            }
            lines.push(l);
        }
        let y = offsets(r.y0, &heights);
        ok &= y[rows] <= r.y1 + 0.01;
        Self {
            x,
            y,
            lines,
            size,
            spacing,
            pad,
            ok,
        }
    }
    fn rules(&self, t: &Value, canvas: &mut Canvas, cells: &[Cell], ink: Rgb) {
        let rule = &t["rules"];
        let mid = num(&rule["mid"], 0.5);
        let id = text(&t["id"]);
        let rows = self.y.len() - 1;
        let cols = self.x.len() - 1;
        let x = &self.x;
        let y = &self.y;
        match text(&rule["kind"]) {
            "grid" => {
                let d = mid / 2.;
                for c in cells {
                    let (l, r, a, b) = (x[c.col], x[c.right], y[c.row], y[c.bottom]);
                    for line in [
                        Rect::new(l - d, a - d, r + d, a + d),
                        Rect::new(l - d, b - d, r + d, b + d),
                        Rect::new(l - d, a - d, l + d, b + d),
                        Rect::new(r - d, a - d, r + d, b + d),
                    ] {
                        canvas.cover(id, line, ink)
                    }
                }
            }
            "booktabs" => {
                let header = count(&t["headerRows"]);
                for (i, w) in [
                    (0, num(&rule["top"], mid)),
                    (rows, num(&rule["bottom"], mid)),
                    (header, if header > 0 && header < rows { mid } else { 0. }),
                ] {
                    if w > 0. {
                        canvas.cover(
                            id,
                            Rect::new(x[0], y[i] - w / 2., x[cols], y[i] + w / 2.),
                            ink,
                        )
                    }
                }
            }
            _ => {}
        }
    }
}
impl Context<'_> {
    fn table(&mut self, t: &Value, canvas: &mut Canvas) -> Result<(), Failure> {
        let r = Rect::of(&t["rect"])
            .filter(|r| !r.is_empty())
            .ok_or_else(|| fail("invalid table frame"))?;
        let (rows, cols) = (count(&t["nRows"]), count(&t["nCols"]));
        let failed = self.failed.len();
        let mut cells = Vec::new();
        let mut occupied = std::collections::HashSet::new();
        let mut valid = rows > 0 && cols > 0 && rows.saturating_mul(cols) <= 100_000;
        for cell in list(&t["cells"]) {
            let (row, col) = (count(&cell["row"]), count(&cell["col"]));
            let bottom = row.saturating_add(count(&cell["rowspan"]).max(1));
            let right = col.saturating_add(count(&cell["colspan"]).max(1));
            if !valid || bottom > rows || right > cols {
                valid = false;
                break;
            }
            for i in row..bottom {
                for j in col..right {
                    valid &= occupied.insert((i, j));
                }
            }
            let bold = cell["bold"].as_bool() == Some(true);
            let atoms = self.atoms(text(&cell["text"]), bold)?;
            cells.push(Cell {
                row,
                col,
                bottom,
                right,
                atoms,
                align: text(&cell["align"]),
                bold,
            });
        }
        if !valid || cells.is_empty() || self.failed.len() != failed {
            self.tables.push(
                object! {"id"=>t["id"].clone(),"fits"=>false,"reason"=>"invalid_grid_or_formula"},
            );
            return Ok(());
        }
        cells.sort_by_key(|c| c.bottom - c.row);
        let pad_x = num(&t["padding"]["x"], 2.);
        let pad = num(&t["padding"]["y"], 1.);
        let spacing = num(&t["lineHeight"], 1.2);
        let target = num(&t["fontSize"], 10.).clamp(1., 150.);
        let lower = num(&t["minFontSize"], target * 0.7).clamp(1., target);
        let measure =
            |size, spacing, pad| Grid::measure(&cells, r, rows, cols, pad_x, size, spacing, pad);
        let mut g = measure(target, spacing, pad);
        if g.ok {
            for n in 1..=10 {
                let f = n as f64 * 0.1;
                let trial = measure(
                    target,
                    spacing + f * (num(&t["fill"]["lineHeightMax"], spacing) - spacing),
                    pad + f * (num(&t["fill"]["paddingYMax"], pad) - pad),
                );
                if !trial.ok {
                    break;
                }
                g = trial;
            }
        } else {
            for n in 1..=15 {
                g = measure(target - (target - lower) * n as f64 / 15., spacing, pad);
                if g.ok {
                    break;
                }
            }
        }
        self.tables.push(object!{"id"=>t["id"].clone(),"fits"=>g.ok,"font_size"=>g.size,"height"=>g.y[rows]-r.y0,"padding_y"=>g.pad,"line_height"=>g.spacing});
        if !g.ok {
            return Ok(());
        }
        let ink = rgb(&t["color"], 0.);
        g.rules(t, canvas, &cells, ink);
        for (c, lines) in cells.iter().zip(&g.lines) {
            let frame = Rect::new(
                g.x[c.col] + pad_x,
                g.y[c.row],
                g.x[c.right] - pad_x,
                g.y[c.bottom],
            );
            let id = format!("{}-{}-{}", text(&t["id"]), c.row, c.col);
            StyleBox {
                id: &id,
                frame,
                size: g.size,
                ink,
                align: c.align,
                spacing: g.spacing,
                bold: c.bold,
                center_y: true,
            }
            .paint(&c.atoms, lines, canvas, &self.fonts);
        }
        Ok(())
    }
    pub fn tables(&mut self, input: &Value) -> Result<(), Failure> {
        for p in list(&input["pages"]) {
            let mut canvas = Canvas::default();
            for t in list(&p["tables"]) {
                self.table(t, &mut canvas)?
            }
            self.page(
                p["index"].as_i64().unwrap_or(0),
                num(&p["width"], 0.),
                num(&p["height"], 0.),
                canvas,
            )
        }
        Ok(())
    }
}
