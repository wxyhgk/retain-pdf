//! 用 `retainpdf-pdf` 读原文 PDF，给 `passes` 用。
use crate::passes::pdf::{Pdf, TextBlock, TextChar, TextLine, TextSpan, TraceSpan, Word};
use crate::py::{Error, Result};
use retainpdf_image::Image;
pub use retainpdf_pdf::{Sheet, Text};
use retainpdf_pdf::{Document, Picturing, Ref};
use std::path::Path;

pub struct SourcePdf {
    document: Document,
    pages: Vec<Ref>,
}

fn error(error: impl std::fmt::Display) -> Error {
    Error::runtime(error.to_string())
}

/// PyMuPDF 的坐标都是单精度的；后面还有阶段拿着它给的页面尺寸比，这里照样。
fn single(value: f64) -> f64 {
    f64::from(value as f32)
}

fn point((x, y): (f64, f64)) -> [f64; 2] {
    [single(x), single(y)]
}

impl SourcePdf {
    pub fn open(path: &Path) -> Result<Self> {
        Self::new(Document::open(path).map_err(error)?)
    }

    pub fn new(document: Document) -> Result<Self> {
        let pages = document.page_ids().map_err(error)?;
        Ok(Self { document, pages })
    }

    pub fn document(&self) -> &Document {
        &self.document
    }

    /// 把一页画成 RGB 图；`clip` 是左上角原点的页面坐标。
    pub fn render(&self, page: usize, scale: f64, clip: Option<[f64; 4]>) -> Result<Image> {
        let options = Picturing { scale, clip, substitute: &retainpdf_standard_fonts::substitute };
        self.document.picture(self.page(page)?, &options).map_err(error)
    }

    /// 画了东西的副本，每项是第几页、画什么；字用自带的无衬线字体。
    pub fn with_notes(&self, notes: &[(usize, Sheet)]) -> Result<Self> {
        let font = retainpdf_standard_fonts::sans().ok_or_else(|| Error::runtime("no font to draw with"))?;
        let mut document = self.document.clone();
        document.draw(notes, &font).map_err(error)?;
        Self::new(document)
    }

    fn page(&self, index: usize) -> Result<Ref> {
        self.pages.get(index).copied().ok_or_else(|| Error::value("page not in document"))
    }
}

impl Pdf for SourcePdf {
    fn page_count(&self) -> usize {
        self.pages.len()
    }

    fn page_size(&self, page: usize) -> Result<[f64; 2]> {
        let (width, height) = self.document.page_size(self.page(page)?);
        Ok([width, height])
    }

    fn words(&self, page: usize) -> Result<Vec<Word>> {
        let words = self.document.text_page(self.page(page)?).map_err(error)?.words();
        Ok(words
            .into_iter()
            .map(|word| Word { bbox: word.bbox.map(single), text: word.text, block: word.block as i64, line: word.line as i64 })
            .collect())
    }

    fn text(&self, page: usize, clip: Option<[f64; 4]>) -> Result<Vec<TextBlock>> {
        let text = self.document.text_in(self.page(page)?, clip).map_err(error)?;
        let span = |span: retainpdf_pdf::Span| TextSpan {
            bbox: span.bbox.map(single),
            size: single(span.size),
            flags: i64::from(span.font.style.italic) * 2
                + i64::from(span.font.style.fixed_pitch) * 8
                + i64::from(span.font.style.bold) * 16,
            font: span.font.name.clone(),
            origin: span.chars.first().map_or([0.0; 2], |first| point(first.origin)),
            chars: span.chars.iter().map(|ch| TextChar { c: ch.c, origin: point(ch.origin), bbox: ch.bbox.map(single) }).collect(),
        };
        let line = |line: retainpdf_pdf::Line| TextLine {
            bbox: line.bbox.map(single),
            dir: point(line.direction),
            spans: line.spans.into_iter().map(span).collect(),
        };
        Ok(text
            .blocks
            .into_iter()
            .map(|block| TextBlock { kind: 0, lines: block.lines.into_iter().map(line).collect() })
            .collect())
    }

    fn trace(&self, page: usize) -> Result<Vec<TraceSpan>> {
        let runs = self.document.text_runs(self.page(page)?).map_err(error)?;
        Ok(runs
            .into_iter()
            .map(|run| TraceSpan { kind: run.mode, opacity: run.opacity, bbox: run.bbox.map(single), chars: run.text.chars().collect() })
            .collect())
    }

    fn render_gray(&self, page: usize, zoom: f64) -> Result<Image> {
        let picture = self.render(page, zoom, None)?;
        let gray = |rgb: &[u8]| {
            ((u32::from(rgb[0]) * 77 + u32::from(rgb[1]) * 150 + u32::from(rgb[2]) * 29 + 128) >> 8) as u8
        };
        let data = picture.data.chunks_exact(3).map(gray).collect();
        Ok(Image { width: picture.width, height: picture.height, channels: 1, data })
    }
}
