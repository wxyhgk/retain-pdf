//! 这些加工要从原文 PDF 里读的东西，样子和 PyMuPDF 给的一样；怎么读由 PDF 那边实现。
//!
//! 坐标都是 PDF 的点，原点在页面左上角、y 往下，已经按页面的旋转转好；页码从 0 数。
use super::support::Bbox;
use crate::py::{self, Error, Result};
use retainpdf_image::Image;
use retainpdf_json::Value;

pub trait Pdf {
    fn page_count(&self) -> usize;

    /// `page.rect` 的宽、高。
    fn page_size(&self, page: usize) -> Result<[f64; 2]>;

    /// `page.get_text("words")`，顺序也一样。
    fn words(&self, page: usize) -> Result<Vec<Word>>;

    /// `page.get_text("rawdict", clip=clip)["blocks"]`。`clip` 给了就只要落在里面的字（和 PyMuPDF 同一个判断）；
    /// 图片块可以给出来（没有行），也可以不给。
    fn text(&self, page: usize, clip: Option<Bbox>) -> Result<Vec<TextBlock>>;

    /// `page.get_texttrace()`：按画的先后，看得见看不见的字都有。
    fn trace(&self, page: usize) -> Result<Vec<TraceSpan>>;

    /// `page.get_pixmap(matrix=Matrix(zoom, zoom), colorspace=csGRAY, alpha=False)`：整页画成单通道灰度图。
    fn render_gray(&self, page: usize, zoom: f64) -> Result<Image>;
}

/// 一个词，和 PyMuPDF 一样按空白断开。
#[derive(Clone, Debug, PartialEq)]
pub struct Word {
    pub bbox: Bbox,
    pub text: String,
    /// 第几个文字块、块里第几行：同一行的词这两个都一样。
    pub block: i64,
    pub line: i64,
}

#[derive(Clone, Debug, Default, PartialEq)]
pub struct TextBlock {
    /// 0 是文字，1 是图片。
    pub kind: i64,
    pub lines: Vec<TextLine>,
}

#[derive(Clone, Debug, PartialEq)]
pub struct TextLine {
    pub bbox: Bbox,
    /// 书写方向的单位向量，横排从左往右是 `[1, 0]`。
    pub dir: [f64; 2],
    pub spans: Vec<TextSpan>,
}

/// 一行里字体、字号、颜色都一样的一段。
#[derive(Clone, Debug, PartialEq)]
pub struct TextSpan {
    pub bbox: Bbox,
    pub size: f64,
    /// 1 上标，2 斜体，4 衬线，8 等宽，16 粗体，可以相加。
    pub flags: i64,
    /// PDF 里写的字体名，已经去掉子集前缀 `ABCDEF+`。
    pub font: String,
    /// 第一个字的基线起点。
    pub origin: [f64; 2],
    pub chars: Vec<TextChar>,
}

impl TextSpan {
    pub fn text(&self) -> String {
        self.chars.iter().map(|char| char.c).collect()
    }
}

#[derive(Clone, Copy, Debug, PartialEq)]
pub struct TextChar {
    /// 落单的代理字符照 `retainpdf-json` 的办法存成 U+10F800 起的私用字符。
    pub c: char,
    pub origin: [f64; 2],
    pub bbox: Bbox,
}

/// `get_texttrace` 的一段，只留用得上的。
#[derive(Clone, Debug, PartialEq)]
pub struct TraceSpan {
    /// 0 填充，1 描边，3 看不见（PDF 的绘字模式 3，扫描件上的 OCR 层）。
    pub kind: i64,
    pub opacity: f64,
    pub bbox: Bbox,
    pub chars: Vec<char>,
}

/// `fitz.Rect(*args)`：四个数、两个点，或者整个放在一个列表里；个数不对也照它的办法报错。
pub fn rect(args: &[Value]) -> Result<Bbox> {
    let bad = || Error { kind: "AssertionError", message: String::new() };
    let point = |value: &Value| match value.as_array() {
        Some([x, y]) => [x.clone(), y.clone()],
        _ => [Value::Null, Value::Null],
    };
    let flat: Vec<Value> = match args {
        [] => vec![Value::Int(0); 4],
        [only] => match only.as_array().ok_or_else(bad)? {
            [a, b] => [py::items(a)?, py::items(b)?].into_iter().flat_map(|part| part.into_owned()).collect(),
            three @ [_, _, _] => {
                three.iter().flat_map(|item| item.as_array().map_or_else(|| vec![item.clone()], <[_]>::to_vec)).collect()
            }
            items => items.to_vec(),
        },
        [a, b] => [point(a), point(b)].concat(),
        [a, b, c] => match (point(a), point(c)) {
            ([Value::Null, Value::Null], [Value::Null, Value::Null]) => {
                return Err(Error { kind: "Exception", message: "Unrecognised args".into() });
            }
            ([Value::Null, Value::Null], end) => [[a.clone(), b.clone()], end].concat(),
            (start, _) => [start, [b.clone(), c.clone()]].concat(),
        },
        [_, _, _, _] => args.to_vec(),
        _ => return Err(Error { kind: "Exception", message: "Unrecognised args".into() }),
    };
    let numbers: [Value; 4] = flat.try_into().map_err(|_| bad())?;
    let mut out = [0.0; 4];
    for (slot, number) in out.iter_mut().zip(&numbers) {
        *slot = py::float(number)?;
    }
    Ok(out)
}
