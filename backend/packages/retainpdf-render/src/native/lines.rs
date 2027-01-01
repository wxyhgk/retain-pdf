//! 以西文词、汉字、公式为断行单位。按实际字形宽度试排，不分割行内公式。
use super::*;
use crate::tokens::{tokenize, Kind};
const CLOSE: &str = "，。、；：？！）》」』】〉”’,.;:?!%)、…";
const OPEN: &str = "（《「『【〈“‘(";
#[derive(Default, Clone)]
pub(super) struct Atom {
    pub text: String,
    pub chars: Vec<(char, usize, f64)>,
    pub math: Option<(Layout, String)>,
    pub width: f64,
    pub gap: f64,
    pub newline: bool,
}
impl Context<'_> {
    pub fn atoms(&mut self, text: &str, bold: bool) -> Result<Vec<Atom>, Failure> {
        let mut result = Vec::new();
        let mut prev = Kind::Space;
        for t in tokenize(text) {
            let gap = if matches!(
                (prev, t.kind),
                (Kind::Word, Kind::Han) | (Kind::Han, Kind::Word)
            ) {
                0.2
            } else {
                0.
            };
            prev = t.kind;
            let mut a = Atom {
                gap,
                text: t.text.to_owned(),
                ..Atom::default()
            };
            if t.is_math() {
                let tex = t.body();
                self.math_count += 1;
                if !self.math.contains_key(tex) {
                    self.math.insert(tex.to_owned(), resident::formula(tex, &self.fonts, self.out));
                }
                match &self.math[tex] {
                    Ok(pair) => {
                        a.width = pair.0.width;
                        a.math = Some(pair.clone())
                    }
                    Err(e) => {
                        self.failed.push(object! {"tex"=>tex,"error"=>e.as_str()});
                    }
                }
            } else if t.kind == Kind::Space && t.text.contains('\n') {
                a.newline = true
            } else {
                for c in t.text.chars() {
                    if matches!(
                        c,
                        '\u{200b}' | '\u{200d}' | '\u{feff}' | '\u{ad}' | '\u{fe0f}'
                    ) {
                        continue;
                    }
                    let c = if c.is_whitespace() { ' ' } else { c };
                    let (face, w) = self
                        .fonts
                        .lookup(c, bold, false)
                        .ok_or_else(|| fail(format!("字体缺少字符 U+{:04X}", c as u32)))?;
                    a.width += w;
                    a.chars.push((c, face, w));
                }
            }
            result.push(a);
        }
        Ok(result)
    }
}

#[derive(Clone, Debug)]
pub(super) struct Line {
    pub from: usize,
    pub to: usize,
    pub width: f64,
    pub indent: f64,
    pub a: f64,
    pub d: f64,
    pub last: bool,
}
impl Line {
    fn make(atoms: &[Atom], from: usize, to: usize, indent: f64, last: bool) -> Line {
        let mut line = Line {
            from,
            to,
            width: 0.,
            indent,
            a: 0.86,
            d: 0.14,
            last,
        };
        for (i, a) in atoms[from..to].iter().enumerate() {
            line.width += a.width + if i == 0 { 0. } else { a.gap };
            if let Some((m, _)) = &a.math {
                line.a = line.a.max(m.ascent);
                line.d = line.d.max(m.descent);
            }
        }
        line
    }
}

pub(super) fn wrap(atoms: &[Atom], width: f64, indent: f64) -> Vec<Line> {
    let mut lines = Vec::new();
    let mut from = 0;
    while from < atoms.len() {
        if atoms[from].text.trim().is_empty() {
            from += 1;
            continue;
        }
        let inset = if lines.is_empty() {
            indent.min(width * 0.4)
        } else {
            0.
        };
        let mut w = inset;
        let mut to = from;
        while to < atoms.len() && !atoms[to].newline {
            let add = atoms[to].width + if from == to { 0. } else { atoms[to].gap };
            if to > from && w + add > width + 1e-6 {
                break;
            }
            w += add;
            to += 1;
        }
        let last = to == atoms.len() || atoms[to].newline;
        if !last {
            while to > from + 1
                && (atoms[to].text.starts_with(|c: char| CLOSE.contains(c))
                    || atoms[to - 1].text.ends_with(|c: char| OPEN.contains(c)))
            {
                to -= 1
            }
        }
        let mut end = to;
        while end > from + 1 && atoms[end - 1].text.trim().is_empty() {
            end -= 1
        }
        lines.push(Line::make(atoms, from, end, inset, last));
        from = to;
    }
    lines
}

/// 行距最紧到字号的这么多倍。
pub(super) const TIGHT: f64 = 1.13;

/// 全排在一行有多宽（em）。
pub(super) fn natural_width(atoms: &[Atom]) -> f64 {
    atoms.iter().map(|atom| atom.width + atom.gap).sum()
}

pub(super) fn height(lines: &[Line], spacing: f64) -> f64 {
    let Some(first) = lines.first() else {
        return 0.;
    };
    first.a
        + lines.last().unwrap().d
        + lines
            .windows(2)
            .map(|p| spacing.max(p[0].d + p[1].a + 0.08))
            .sum::<f64>()
}

pub(super) struct StyleBox<'a> {
    pub id: &'a str,
    pub frame: Rect,
    pub size: f64,
    pub ink: Rgb,
    pub align: &'a str,
    pub spacing: f64,
    pub bold: bool,
    pub center_y: bool,
}
impl StyleBox<'_> {
    pub fn paint(&self, atoms: &[Atom], lines: &[Line], canvas: &mut Canvas, fonts: &Fonts) {
        let size = self.size;
        let frame = self.frame;
        let mut y = frame.y0;
        if self.center_y {
            y += (frame.height() - height(lines, self.spacing) * size).max(0.) * 0.5
        }
        let mut values = Vec::new();
        for (i, line) in lines.iter().enumerate() {
            y += size
                * if i == 0 {
                    line.a
                } else {
                    self.spacing.max(lines[i - 1].d + line.a + 0.08)
                };
            let slack = (frame.width() - (line.indent + line.width) * size).max(0.);
            let x = frame.x0
                + line.indent * size
                + match self.align {
                    "center" => slack / 2.,
                    "right" => slack,
                    _ => 0.,
                };
            let gap = if self.align == "justify" && !line.last && line.to > line.from + 1 {
                slack / ((line.to - line.from - 1) as f64)
            } else {
                0.
            };
            values.push(canvas.line(
                fonts,
                line,
                atoms,
                x,
                y,
                size,
                self.ink,
                if gap > size * 0.35 { 0. } else { gap },
            ));
        }
        canvas.block(self.id, size, self.bold, self.ink, values)
    }
}
