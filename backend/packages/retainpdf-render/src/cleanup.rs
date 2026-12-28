//! 原文的字擦哪些地方。
//!
//! 每个条目先由别处判断好：译文会盖上去的要擦，公式和看不准的要保护，其余不动。这里只管把框换成 PDF 坐标、
//! 绕开要保护的地方，并认出整页都不该擦的情况（内容太复杂、框和字对不上、字其实是背景图）。

use retainpdf_pdf::{Document, Ref, Shape, ShapeKind, StripAreas};

use crate::rect::{tidy, Rect};

/// 内容流有这么大（解开以后）就不改写了，太慢。
const MAX_CONTENT: usize = 1_000_000;
/// 图盖住这么多页面，页面上的字多半是图里的。
const BACKGROUND_COVERAGE: f64 = 0.75;
/// 背景切成一条条的：至少几条、每条多宽、合起来盖住多少。
const TILES: (usize, f64, f64) = (8, 0.6, 0.65);
/// 填色的小路径可能是画出来的字：最大高度、面积。
const GLYPH_PATH: (f64, f64) = (32.0, 3500.0);

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Action {
    /// 译文会盖在上面，擦掉原文。
    Strip,
    /// 原文要留着，别的块擦的时候也不许碰。
    Protect,
    Leave,
}

/// 页面上的一个条目。`bbox` 是 OCR 给的框，左上角原点。
#[derive(Debug, Clone)]
pub struct Item {
    pub id: String,
    pub bbox: Rect,
    pub action: Action,
    /// 擦不干净时可以垫一块底色盖住（图注、脚注这类小块）。
    pub may_cover: bool,
}

/// 为什么整页都不擦。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Skip {
    Complex,
    NoTextOverlap,
    VisualBackground,
}

/// 一页怎么擦。坐标是 PDF 自己的（左下角原点）。
#[derive(Debug, Default, Clone, PartialEq)]
pub struct PagePlan {
    pub remove: Vec<Rect>,
    pub keep: Vec<Rect>,
    pub skip: Option<Skip>,
    /// 框里有画成线条的东西、只删字擦不干净的条目，得垫底色。
    pub cover: Vec<String>,
}

impl PagePlan {
    fn skipped(skip: Skip) -> Self {
        Self { skip: Some(skip), ..Self::default() }
    }

    pub fn areas(&self) -> StripAreas {
        let plain = |rects: &[Rect]| rects.iter().map(|rect| [rect.x0, rect.y0, rect.x1, rect.y1]).collect();
        StripAreas { remove: plain(&self.remove), keep: plain(&self.keep) }
    }
}

/// OCR 的框 → PDF 坐标。
struct Placement {
    x: f64,
    y: f64,
}

impl Placement {
    fn of(document: &Document, page: Ref) -> Self {
        let [x0, y0, _, y1] = document.visible_box(page);
        match document.rotation(page) {
            0 => Self { x: x0, y: y1 },
            // 转过的页一直只按裁剪框的高度翻，不管原点偏移
            _ => Self { x: 0.0, y: y1 - y0 },
        }
    }

    fn place(&self, rect: &Rect) -> Rect {
        let single = |value: f64| f64::from(value as f32);
        Rect::new(single(rect.x0 + self.x), single(self.y - rect.y1), single(rect.x1 + self.x), single(self.y - rect.y0))
    }
}

/// 页面上画了什么，按用处分好。坐标是看到的样子（左上角原点）。
struct Drawn {
    text: Vec<Rect>,
    images: Vec<Rect>,
    /// 删字删不掉的：线条、画成路径的字。
    vectors: Vec<Rect>,
}

impl Drawn {
    fn new(shapes: Vec<Shape>) -> Self {
        let mut drawn = Self { text: Vec::new(), images: Vec::new(), vectors: Vec::new() };
        for shape in shapes {
            let [x0, y0, x1, y1] = shape.bbox;
            let rect = Rect::new(x0, y0, x1, y1);
            if rect.is_empty() {
                continue;
            }
            match shape.kind {
                ShapeKind::Text | ShapeKind::HiddenText => drawn.text.push(rect),
                ShapeKind::Image => drawn.images.push(rect),
                ShapeKind::Stroke => drawn.vectors.push(rect),
                ShapeKind::Fill if rect.height() <= GLYPH_PATH.0 && rect.area() <= GLYPH_PATH.1 => drawn.vectors.push(rect),
                ShapeKind::Fill | ShapeKind::ImageMask | ShapeKind::Shading => {}
            }
        }
        drawn
    }

    /// 和多少段字重叠、重叠多大。
    fn overlap(&self, rects: &[Rect]) -> (usize, f64) {
        let areas = rects.iter().flat_map(|rect| self.text.iter().map(|text| text.intersect(rect).area())).filter(|area| *area > 0.0);
        areas.fold((0, 0.0), |(count, total), area| (count + 1, total + area))
    }

    fn has_background_image(&self, page: &Rect) -> bool {
        let whole = page.area().max(1.0);
        let images: Vec<Rect> = self.images.iter().map(|image| image.intersect(page)).filter(|image| !image.is_empty()).collect();
        if images.iter().any(|image| image.area() / whole >= BACKGROUND_COVERAGE) {
            return true;
        }
        let (count, width, coverage) = TILES;
        let mut tiles: Vec<Rect> = images.into_iter().filter(|image| image.width() / page.width().max(1.0) >= width).collect();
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
        bands.iter().map(Rect::area).sum::<f64>() / whole >= coverage
    }
}

/// 要擦的一块绕开公式以后剩下的几块。
fn around(rect: &Rect, guards: &[Rect]) -> Vec<Rect> {
    let mut pieces = vec![*rect];
    for guard in guards {
        pieces = pieces.iter().flat_map(|piece| piece.subtract(guard, 2.0)).collect();
    }
    // 整块的四边都放宽一点；切开的只放宽左右，免得又压到公式
    let whole = pieces[..] == [*rect];
    pieces.iter().map(|piece| piece.pad(1.0, if whole { 1.0 } else { 0.0 })).collect()
}

/// 这一页擦哪里。`protected`：译文里没有、原文要留着的块。
pub fn plan_page(document: &Document, page: Ref, items: &[Item], protected: &[Rect]) -> PagePlan {
    let strip: Vec<&Item> = items.iter().filter(|item| item.action == Action::Strip).collect();
    if strip.is_empty() {
        return PagePlan::default();
    }
    if document.content_size(page) >= MAX_CONTENT {
        return PagePlan::skipped(Skip::Complex);
    }
    let strip: Vec<&Item> = strip.into_iter().filter(|item| !item.bbox.is_empty()).collect();
    if strip.is_empty() {
        return PagePlan::default();
    }
    let placement = Placement::of(document, page);
    let drawn = Drawn::new(document.shapes(page).unwrap_or_default());
    // 有的 OCR 给的框其实是左下角原点：两种都试，看哪种压住的字多。只影响「对不对得上」，擦哪里一律按左上角算
    let raw: Vec<Rect> = strip.iter().map(|item| item.bbox).collect();
    let flipped: Vec<Rect> = raw.iter().map(|rect| placement.place(rect)).collect();
    let (count, area) = drawn.overlap(&raw);
    let (flipped_count, flipped_area) = drawn.overlap(&flipped);
    let view = if (count, area) > (flipped_count, flipped_area) { &raw } else { &flipped };
    if drawn.overlap(&tidy(view.iter().copied())).0 == 0 {
        return PagePlan::skipped(Skip::NoTextOverlap);
    }
    let [x0, y0, x1, y1] = document.visible_box(page);
    let (width, height) = if document.rotation(page) % 180 == 0 { (x1 - x0, y1 - y0) } else { (y1 - y0, x1 - x0) };
    if drawn.has_background_image(&Rect::new(0.0, 0.0, width, height)) {
        return PagePlan::skipped(Skip::VisualBackground);
    }
    let placed = |rects: &mut dyn Iterator<Item = &Rect>| -> Vec<Rect> { rects.filter(|rect| !rect.is_empty()).map(|rect| placement.place(rect)).collect() };
    let formulas = items.iter().filter(|item| item.action == Action::Protect).map(|item| &item.bbox);
    let guards: Vec<Rect> = placed(&mut formulas.into_iter()).iter().map(|formula| formula.pad(1.0, 1.0)).collect();
    let tangled = |item: &Item| {
        let probes = [item.bbox, placement.place(&item.bbox)];
        item.may_cover && !item.id.is_empty() && probes.iter().any(|probe| drawn.vectors.iter().any(|vector| vector.intersect(probe).area() > 0.5))
    };
    let mut cover: Vec<String> = strip.iter().filter(|item| tangled(item)).map(|item| item.id.clone()).collect();
    cover.sort();
    cover.dedup();
    PagePlan {
        remove: tidy(flipped.iter().flat_map(|rect| around(rect, &guards))),
        keep: tidy(guards.iter().copied().chain(placed(&mut protected.iter()))),
        skip: None,
        cover,
    }
}
