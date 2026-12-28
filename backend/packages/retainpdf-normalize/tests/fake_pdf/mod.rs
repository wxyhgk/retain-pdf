//! 测试用的假 PDF：在页上摆几串字，按 PyMuPDF 的样子给出来；和假的认字模型。
#![allow(dead_code)]
use retainpdf_image::Image;
use retainpdf_json::Value;
use retainpdf_normalize::passes::ocr_model::OcrModel;
use retainpdf_normalize::passes::pdf::{Pdf, TextBlock, TextChar, TextLine, TextSpan, TraceSpan, Word};
use retainpdf_normalize::py::Result;

type Bbox = [f64; 4];

#[derive(Clone, Default)]
pub struct FakePage {
    pub size: [f64; 2],
    lines: Vec<TextLine>,
    /// 扫描件上看得见、取不出来的字：框和内容。
    pub ink: Vec<(Bbox, String)>,
}

impl FakePage {
    pub fn new(width: f64, height: f64) -> Self {
        Self { size: [width, height], ..Self::default() }
    }

    /// 从基线起点 `(x, y)` 写一串字；每个字宽半个字号，汉字一个字号。返回右边。
    pub fn text(&mut self, x: f64, y: f64, text: &str, size: f64) -> f64 {
        let mut at = x;
        let mut chars = Vec::new();
        for c in text.chars() {
            let width = if c < '\u{2e80}' { size * 0.5 } else { size };
            chars.push(TextChar { c, origin: [at, y], bbox: [at, y - size * 1.07, at + width, y + size * 0.3] });
            at += width;
        }
        let bbox = [x, y - size * 1.07, at, y + size * 0.3];
        let span = TextSpan { bbox, size, flags: 0, font: "Helvetica".into(), origin: [x, y], chars };
        self.lines.push(TextLine { bbox, dir: [1.0, 0.0], spans: vec![span] });
        at
    }

    /// 紧跟着最后一串字写一小段上下标，算同一行；`y` 是它自己的基线。
    pub fn script(&mut self, y: f64, text: &str, size: f64) {
        let x = self.lines.last().unwrap().bbox[2] + 0.3;
        self.text(x, y, text, size);
        let script = self.lines.pop().unwrap();
        let line = self.lines.last_mut().unwrap();
        let (a, b) = (line.bbox, script.bbox);
        line.bbox = [a[0], a[1].min(b[1]), b[2], a[3].max(b[3])];
        line.spans.extend(script.spans);
    }

    pub fn texts(mut self, items: &[(f64, f64, &str, f64)]) -> Self {
        for (x, y, text, size) in items {
            self.text(*x, *y, text, *size);
        }
        self
    }

    /// 最后写的那一串改成这个字体、这个方向。
    pub fn last(&mut self, font: &str, dir: [f64; 2]) {
        let line = self.lines.last_mut().unwrap();
        line.dir = dir;
        line.spans[0].font = font.into();
    }
}

pub struct FakePdf(pub Vec<FakePage>);

impl Pdf for FakePdf {
    fn page_count(&self) -> usize {
        self.0.len()
    }

    fn page_size(&self, page: usize) -> Result<[f64; 2]> {
        Ok(self.0[page].size)
    }

    fn words(&self, page: usize) -> Result<Vec<Word>> {
        let mut words = Vec::new();
        for (block, line) in (0..).zip(&self.0[page].lines) {
            let chars: Vec<TextChar> = line.spans.iter().flat_map(|span| span.chars.clone()).collect();
            for chars in chars.split(|char| char.c == ' ').filter(|chars| !chars.is_empty()) {
                let (first, last) = (chars[0].bbox, chars[chars.len() - 1].bbox);
                let bbox = [first[0], first[1], last[2], first[3]];
                words.push(Word { bbox, text: chars.iter().map(|char| char.c).collect(), block, line: 0 });
            }
        }
        Ok(words)
    }

    fn text(&self, page: usize, clip: Option<Bbox>) -> Result<Vec<TextBlock>> {
        let mut lines = self.0[page].lines.clone();
        if let Some([x0, y0, x1, y1]) = clip {
            let inside = |bbox: &Bbox| bbox[0] < x1 && bbox[2] > x0 && bbox[1] < y1 && bbox[3] > y0;
            for line in &mut lines {
                line.spans.iter_mut().for_each(|span| span.chars.retain(|char| inside(&char.bbox)));
                line.spans.retain(|span| !span.chars.is_empty());
            }
            lines.retain(|line| !line.spans.is_empty());
        }
        Ok(lines.into_iter().map(|line| TextBlock { kind: 0, lines: vec![line] }).collect())
    }

    fn trace(&self, page: usize) -> Result<Vec<TraceSpan>> {
        let spans = self.0[page].lines.iter().flat_map(|line| &line.spans);
        let trace = |span: &TextSpan| TraceSpan {
            kind: 0,
            opacity: 1.0,
            bbox: span.bbox,
            chars: span.chars.iter().map(|char| char.c).collect(),
        };
        Ok(spans.map(trace).collect())
    }

    /// 第 n 串墨涂成灰度 n：假模型靠它认出是哪一串。左下角另有一块黑，算页上有东西。
    fn render_gray(&self, page: usize, zoom: f64) -> Result<Image> {
        let page = &self.0[page];
        let [width, height] = page.size.map(|side| (side * zoom).round() as usize);
        let mut data = vec![255; width * height];
        let mut paint = |bbox: Bbox, gray: u8| {
            let [x0, y0, x1, y1] = bbox.map(|value| (value * zoom).round() as usize);
            (y0..y1).for_each(|y| data[y * width + x0..y * width + x1].fill(gray));
        };
        if !page.ink.is_empty() {
            paint([20.0, page.size[1] - 40.0, 60.0, page.size[1] - 20.0], 100);
        }
        (0..).zip(&page.ink).for_each(|(gray, (bbox, _))| paint(*bbox, gray));
        Ok(Image { width, height, channels: 1, data })
    }
}

/// 认得 `ink` 里那几串字的假模型。
pub struct FakeModel(pub Vec<String>);

impl FakeModel {
    pub fn of(pdf: &FakePdf) -> Self {
        Self(pdf.0[0].ink.iter().map(|(_, text)| text.clone()).collect())
    }

    fn pixels(image: &Image, gray: u8) -> Vec<[f64; 2]> {
        let at = |index: usize| [(index % image.width) as f64, (index / image.width) as f64];
        (0..image.data.len()).filter(|index| image.data[*index] == gray).map(at).collect()
    }
}

impl OcrModel for FakeModel {
    fn detect(&self, image: &Image) -> std::result::Result<Vec<Vec<[f64; 2]>>, String> {
        let found = (0..self.0.len()).map(|gray| Self::pixels(image, gray as u8)).filter(|pixels| !pixels.is_empty());
        Ok(found.map(|pixels| vec![pixels[0], pixels[pixels.len() - 1]]).collect())
    }

    fn recognize(&self, image: &Image) -> std::result::Result<Vec<(String, f64)>, String> {
        let area = |gray: &usize| Self::pixels(image, *gray as u8).len();
        Ok((0..self.0.len()).max_by_key(area).map(|gray| (self.0[gray].clone(), 0.95)).into_iter().collect())
    }
}

/// `pages/0/blocks/1` 这样的位置，拿来改。
pub fn at<'a>(value: &'a mut Value, path: &str) -> &'a mut Value {
    path.split('/').fold(value, |value, step| match value {
        Value::Array(items) => &mut items[step.parse::<usize>().unwrap()],
        other => other.as_object_mut().unwrap().get_mut(step).unwrap(),
    })
}
