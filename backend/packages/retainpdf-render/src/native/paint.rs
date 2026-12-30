//! 同一套字体度量和坐标，分别输出 PDF 的字与线、阅读页的字符位置和公式路径。
use super::*;
use retainpdf_font::{Font, Segment};
use retainpdf_pdf::{Document, Sheet, Text};
use retainpdf_py::hash::sha256_hex;
use std::fmt::Write;

struct Face {
    font: Font,
    file: String,
    key: String,
    weight: i64,
    em: f64,
}
pub(super) struct Fonts {
    faces: Vec<Face>,
    math: usize,
    bold: usize,
}

impl Fonts {
    pub fn load(engine: &Engine) -> Result<Self, Failure> {
        let mut faces = Vec::new();
        let mut add = |path: Option<PathBuf>, weight: i64| -> Option<usize> {
            let path = path?;
            let font = Font::parse(std::fs::read(&path).ok()?, 0)?;
            let em = f64::from(font.metrics().units_per_em).max(1.);
            let key = path.file_stem()?.to_string_lossy().into_owned();
            let file = path.file_name()?.to_string_lossy().into_owned();
            faces.push(Face {
                font,
                file,
                key,
                em,
                weight,
            });
            Some(faces.len() - 1)
        };
        add(engine.body_font(), engine.weight() as i64)
            .ok_or_else(|| Failure::new("fonts_missing", "无法加载思源宋体，请检查字体资源"))?;
        let bold = add(engine.font_file("SourceHanSerifSC-Bold.otf"), 700).unwrap_or(0);
        let math = add(engine.font_file("NewCMMath-Regular.otf"), 400).ok_or_else(|| {
            Failure::new(
                "engine_dependencies_missing",
                "缺少 NewCMMath-Regular.otf 后备字体",
            )
        })?;
        add(engine.font_file("LibertinusSerif-Regular.otf"), 400);
        add(engine.font_file("DejaVuSansMono.ttf"), 400);
        Ok(Self { faces, bold, math })
    }
    pub fn report(&self) -> Value {
        self.faces.iter().map(|f|object!{"key"=>f.key.as_str(),"postscript"=>f.key.as_str(),"file"=>f.file.as_str(),"weight"=>f.weight,"family"=>f.font.name(1).unwrap_or_default(),"mono"=>f.file.contains("Mono")}).collect()
    }
    pub fn lookup(&self, c: char, bold: bool, math: bool) -> Option<(usize, f64)> {
        let first = if math {
            self.math
        } else if bold {
            self.bold
        } else {
            0
        };
        std::iter::once(first)
            .chain(0..self.faces.len())
            .find_map(|i| {
                let f = &self.faces[i];
                let gid = f.font.glyph_for_char(c).filter(|g| *g != 0)?;
                Some((i, f.font.advance(gid)? / f.em))
            })
    }
    pub fn svg(&self, layout: &Layout) -> Result<String, String> {
        let mut out = format!(
            r#"<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 {} {} {}" fill="currentColor">"#,
            -layout.ascent,
            layout.width.max(0.01),
            layout.ascent + layout.descent
        );
        for g in &layout.glyphs {
            if g.ch.is_whitespace() {
                continue;
            }
            let (i, _) = self
                .lookup(g.ch, false, true)
                .ok_or_else(|| format!("missing math glyph {}", g.ch))?;
            let face = &self.faces[i];
            let shape = face
                .font
                .glyph_for_char(g.ch)
                .and_then(|id| face.font.outline(id))
                .ok_or("missing glyph outline")?;
            let k = g.size / face.em;
            let _ = write!(
                out,
                r#"<path transform="translate({:.5} {:.5}) scale({k} -{k})" d=""#,
                g.x, g.y
            );
            for seg in shape.segments {
                let _ = match seg {
                    Segment::Move(x, y) => write!(out, "M{x:.2} {y:.2}"),
                    Segment::Line(x, y) => write!(out, "L{x:.2} {y:.2}"),
                    Segment::Quad([x, y, u, v]) => write!(out, "Q{x:.2} {y:.2} {u:.2} {v:.2}"),
                    Segment::Cubic([x, y, u, v, a, b]) => {
                        write!(out, "C{x:.2} {y:.2} {u:.2} {v:.2} {a:.2} {b:.2}")
                    }
                    Segment::Close => write!(out, "Z"),
                };
            }
            out.push_str("\"/>");
        }
        for [x, y, w, h] in &layout.bars {
            let _ = write!(out, r#"<rect x="{x}" y="{y}" width="{w}" height="{h}"/>"#);
        }
        out.push_str("</svg>");
        Ok(out)
    }
}

/// 绘制队列按字面分组，让整本书共用一个字体子集。
#[derive(Default)]
pub(super) struct Canvas {
    fills: Sheet,
    ink: BTreeMap<(usize, [u8; 3]), Sheet>,
    pub covers: Vec<Value>,
    pub blocks: Vec<Value>,
}
impl Canvas {
    // 逐块移入同一页。保持原来的色块顺序、字体分组及组内字序。
    pub fn append(&mut self, block: Self) {
        self.fills.fills.extend(block.fills.fills);
        self.blocks.extend(block.blocks);
        for (key, sheet) in block.ink {
            let page = self
                .ink
                .entry(key)
                .or_insert_with(|| Sheet { ink: sheet.ink, ..Default::default() });
            page.texts.extend(sheet.texts);
        }
    }

    pub fn cover(&mut self, id: &str, r: Rect, color: Rgb) {
        let coords = [r.x0, r.y0, r.x1, r.y1];
        self.fills.fills.push((coords, color));
        self.covers
            .push(object! {"block"=>id,"rect"=>nums(coords),"fill"=>nums(color)});
    }
    fn text(&mut self, i: usize, ink: Rgb, x: f64, y: f64, size: f64, ch: char) {
        let key = (i, ink.map(|c| (c * 255.).round() as u8));
        let sheet = self.ink.entry(key).or_insert_with(|| Sheet {
            ink,
            ..Default::default()
        });
        sheet.texts.push(Text {
            x,
            baseline: y,
            size,
            text: ch.to_string(),
        });
    }
    pub fn line(
        &mut self,
        fonts: &Fonts,
        line: &Line,
        atoms: &[Atom],
        x: f64,
        baseline: f64,
        size: f64,
        ink: Rgb,
        justify: f64,
    ) -> Value {
        let mut at = x;
        let mut text = String::new();
        let mut items = Vec::new();
        for (idx, a) in atoms[line.from..line.to].iter().enumerate() {
            if idx > 0 {
                at += size * a.gap + justify
            }
            text.push_str(&a.text);
            if let Some((math, svg)) = &a.math {
                for g in &math.glyphs {
                    if let Some((face, _)) = fonts.lookup(g.ch, false, true) {
                        self.text(
                            face,
                            ink,
                            at + size * g.x,
                            baseline + size * g.y,
                            size * g.size,
                            g.ch,
                        );
                    }
                }
                for [l, t, w, h] in math.bars.iter().copied() {
                    self.fills.fills.push((
                        [
                            at + l * size,
                            baseline + t * size,
                            at + (l + w) * size,
                            baseline + (t + h) * size,
                        ],
                        ink,
                    ))
                }
                items.push(object!{"x"=>at,"tex"=>a.text.trim_matches('$'),"display"=>false,"w"=>math.width,"h"=>math.ascent+math.descent,"d"=>math.descent,"svg"=>svg.as_str()});
            } else {
                let mut pos = at;
                for &(ch, face, w) in &a.chars {
                    self.text(face, ink, pos, baseline, size, ch);
                    items.push(object!{"x"=>pos,"t"=>ch.to_string(),"font"=>fonts.faces[face].key.as_str()});
                    pos += w * size;
                }
            }
            at += a.width * size;
        }
        object! {"x"=>x,"baseline"=>baseline,"width"=>at-x,"text"=>text,"justified"=>justify>0.,"items"=>Value::Array(items)}
    }
    pub fn block(&mut self, id: &str, size: f64, bold: bool, color: Rgb, lines: Vec<Value>) {
        self.blocks.push(object!{"id"=>id,"fontSize"=>size,"weight"=>if bold{"bold"}else{"regular"},"color"=>nums(color),"lines"=>Value::Array(lines)});
    }
    pub fn finish(&mut self, index: i64, w: f64, h: f64) -> Value {
        object! {"index"=>index,"width"=>w,"height"=>h,"covers"=>Value::Array(std::mem::take(&mut self.covers)),"blocks"=>Value::Array(std::mem::take(&mut self.blocks))}
    }
}
pub(super) fn pdf(
    path: &Path,
    sizes: &[(f64, f64)],
    pages: Vec<Canvas>,
    fonts: &Fonts,
) -> Result<(), Failure> {
    let mut doc = Document::transparent_pages(sizes).map_err(fail)?;
    let mut fills = Vec::new();
    let mut texts: BTreeMap<usize, Vec<_>> = BTreeMap::new();
    for (index, page) in pages.into_iter().enumerate() {
        if !page.fills.fills.is_empty() {
            fills.push((index, page.fills))
        }
        for ((face, _), sheet) in page.ink {
            texts.entry(face).or_default().push((index, sheet));
        }
    }
    doc.draw(&fills, &fonts.faces[0].font).map_err(fail)?;
    for (i, sheets) in texts {
        doc.draw(&sheets, &fonts.faces[i].font).map_err(fail)?;
    }
    doc.save(path).map_err(fail)
}
pub(super) fn formula(
    tex: &str,
    fonts: &Fonts,
    out: Option<&Path>,
    capture: Option<&mut String>,
) -> Result<(Layout, String), String> {
    let layout = retainpdf_math::typeset::layout_measured(tex, false, &|c| {
        let Some((face, w)) = fonts.lookup(c, false, true) else {
            return (0.6, 0.74, 0.2);
        };
        let f = &fonts.faces[face];
        let bounds = f
            .font
            .glyph_for_char(c)
            .and_then(|id| f.font.outline(id))
            .and_then(|o| o.bounds());
        match bounds {
            Some([_, lo, _, hi]) if c == '√' => (w, hi / f.em, -lo / f.em),
            Some([_, lo, _, hi]) => (w, (hi / f.em).max(0.65), (-lo / f.em).max(0.12)),
            None => (w, 0.74, 0.2),
        }
    })?;
    if out.is_none() && capture.is_none() {
        return Ok((layout, String::new()));
    }
    let svg = fonts.svg(&layout)?;
    let name = format!("math/{}.svg", &sha256_hex(svg.as_bytes())[..16]);
    if let Some(out) = out {
        std::fs::write(out.join(&name), &svg).map_err(|e| e.to_string())?;
    }
    if let Some(capture) = capture {
        *capture = svg;
    }
    Ok((layout, name))
}
