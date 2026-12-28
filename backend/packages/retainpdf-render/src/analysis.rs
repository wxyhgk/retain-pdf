//! 一页是哪种页：能直接改的文字页、扫描件，还是画满线条的。后面怎么擦原文、怎么垫底色都看它。

use retainpdf_pdf::{Document, Ref, Shape, ShapeKind};

use crate::rect::Rect;

/// 图盖住这么多页面就算背景图。
const BACKGROUND_COVERAGE: f64 = 0.75;
/// 背景切成一条条的：至少几条、每条多宽、合起来盖住多少。
const TILES: (usize, f64, f64) = (8, 0.6, 0.65);
/// 路径多到这个数，改内容流太慢也不可靠。
const VECTOR_HEAVY: usize = 2000;
/// 认不出可见的字时，有这么多词也算有文字层。
const EDITABLE_WORDS: usize = 20;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum PageKind {
    EditableText,
    /// 扫描图后面藏着文字层。
    PseudoEditableScan,
    ScanImage,
    VectorHeavy,
}

impl PageKind {
    pub fn name(self) -> &'static str {
        match self {
            Self::EditableText => "editable_text",
            Self::PseudoEditableScan => "pseudo_editable_scan",
            Self::ScanImage => "scan_image",
            Self::VectorHeavy => "vector_heavy",
        }
    }

    pub fn from_name(name: &str) -> Option<Self> {
        [Self::EditableText, Self::PseudoEditableScan, Self::ScanImage, Self::VectorHeavy].into_iter().find(|kind| kind.name() == name)
    }

    /// 能从内容流里删字；不能的页只好垫底色盖住。
    pub fn strips_text(self) -> bool {
        self == Self::EditableText
    }

    pub fn has_hidden_text(self) -> bool {
        self == Self::PseudoEditableScan
    }
}

#[derive(Debug, Clone, PartialEq)]
pub struct PageAnalysis {
    pub kind: PageKind,
    /// 最大的一张图盖住页面多少。
    pub coverage: f64,
    pub visible_text: bool,
    pub hidden_text: bool,
    pub drawings: usize,
}

/// 页面看到的样子有多大。
pub(crate) fn page_rect(document: &Document, page: Ref) -> Rect {
    let [x0, y0, x1, y1] = document.visible_box(page);
    let (width, height) = if document.rotation(page) % 180 == 0 { (x1 - x0, y1 - y0) } else { (y1 - y0, x1 - x0) };
    Rect::new(0.0, 0.0, width, height)
}

pub(crate) fn shape_rect(shape: &Shape) -> Rect {
    let [x0, y0, x1, y1] = shape.bbox;
    Rect::new(x0, y0, x1, y1)
}

/// 最大的一张图盖住页面的多少。
fn coverage(images: &[Rect], page: &Rect) -> f64 {
    images.iter().map(|image| image.intersect(page).area() / page.area().max(1.0)).fold(0.0, f64::max)
}

/// 整页是一张图，或者由一条条的图拼成。
pub(crate) fn has_background_image(images: &[Rect], page: &Rect) -> bool {
    if coverage(images, page) >= BACKGROUND_COVERAGE {
        return true;
    }
    let (count, width, covered) = TILES;
    let wide = |image: &Rect| !image.is_empty() && image.width() / page.width().max(1.0) >= width;
    let mut tiles: Vec<Rect> = images.iter().map(|image| image.intersect(page)).filter(wide).collect();
    if tiles.len() < count {
        return false;
    }
    tiles.sort_by(|a, b| (a.y0, a.x0).partial_cmp(&(b.y0, b.x0)).unwrap_or(std::cmp::Ordering::Equal));
    let mut bands: Vec<Rect> = Vec::new();
    for tile in tiles {
        match bands.last_mut() {
            Some(band) if tile.y0 <= band.y1 + 1.0 => *band = band.union(&tile),
            _ => bands.push(tile),
        }
    }
    bands.iter().map(Rect::area).sum::<f64>() / page.area().max(1.0) >= covered
}

/// 几条路径；同一条又填又描的只算一次。
fn count_drawings(shapes: &[Shape]) -> usize {
    let is_path = |shape: &&Shape| matches!(shape.kind, ShapeKind::Fill | ShapeKind::Stroke);
    let both = |pair: &&[Shape]| {
        let (fill, stroke) = (shape_rect(&pair[0]), shape_rect(&pair[1]));
        let reach = fill.x0 - stroke.x0;
        let same = |a: f64, b: f64| (a - b).abs() < 0.01;
        pair[0].kind == ShapeKind::Fill
            && pair[1].kind == ShapeKind::Stroke
            && same(fill.y0 - stroke.y0, reach)
            && same(stroke.x1 - fill.x1, reach)
            && same(stroke.y1 - fill.y1, reach)
    };
    shapes.iter().filter(is_path).count() - shapes.windows(2).filter(both).count()
}

fn images(shapes: &[Shape]) -> Vec<Rect> {
    let is_image = |shape: &&Shape| matches!(shape.kind, ShapeKind::Image | ShapeKind::ImageMask);
    shapes.iter().filter(is_image).map(shape_rect).filter(|rect| !rect.is_empty()).collect()
}

fn has_many_words(document: &Document, page: Ref) -> bool {
    document.text_page(page).is_ok_and(|text| text.words().len() >= EDITABLE_WORDS)
}

pub fn analyze(document: &Document, page: Ref) -> PageAnalysis {
    let shapes = document.shapes(page).unwrap_or_default();
    let runs = document.text_runs(page).unwrap_or_default();
    let hidden = runs.iter().filter(|run| run.mode == 3 || run.opacity <= 0.0).count();
    let visible_text = runs.len() > hidden || has_many_words(document, page);
    let coverage = coverage(&images(&shapes), &page_rect(document, page));
    let drawings = count_drawings(&shapes);
    let kind = if coverage >= BACKGROUND_COVERAGE {
        if visible_text || hidden > 0 { PageKind::PseudoEditableScan } else { PageKind::ScanImage }
    } else if drawings >= VECTOR_HEAVY {
        PageKind::VectorHeavy
    } else {
        PageKind::EditableText
    };
    PageAnalysis { kind, coverage, visible_text, hidden_text: hidden > 0, drawings }
}

/// 去掉扫描页后面藏着的文字层。返回改了几页。
pub fn strip_hidden_layers(document: &mut Document, pages: &[Ref]) -> usize {
    let is_scan = |document: &Document, page: Ref| {
        let shapes = document.shapes(page).unwrap_or_default();
        has_background_image(&images(&shapes), &page_rect(document, page))
            && (shapes.iter().any(|shape| shape.kind == ShapeKind::Text) || has_many_words(document, page))
    };
    pages.iter().filter(|page| is_scan(document, **page) && document.strip_hidden_text(**page) > 0).count()
}
