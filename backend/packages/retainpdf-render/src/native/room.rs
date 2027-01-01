//! 译文按原字号放不下时，先用旁边、下面和上面的空白，再缩字。
//!
//! 识别出来的框常常贴着原文的字：一行的「and」、行末短的段落，框比这一栏窄得多；译文更长就放不下。
//! 右边最多放宽到同一栏别的文字块的右边缘，下面最多到下一样东西，上面最多一行半。都不碰别的块、线条、图片和留着不译的原文。
use super::*;
use lines::natural_width;

/// 和旁边、下面的东西至少隔这么远（pt）。
const GAP: f64 = 2.;
/// 离纸边至少这么远。
const MARGIN: f64 = 4.;
/// 左边缘差这么一点算同一栏。
const SAME_LEFT: f64 = 18.;
/// 一行译文放宽时多留的余量。
const SLACK: f64 = 1.02;

/// 一段要放进框里的文字。
pub(super) struct Fitting<'a> {
    pub atoms: &'a [Atom],
    pub frame: Rect,
    pub seed: f64,
    pub indent: f64,
    /// 原文只有一行
    pub is_single: bool,
    /// 居中的不向右放宽，不然会偏
    pub is_centered: bool,
}

impl Fitting<'_> {
    fn fits(&self, frame: Rect) -> bool {
        let lines = wrap(self.atoms, frame.width() / self.seed, self.indent);
        height(&lines, lines::TIGHT) * self.seed <= frame.height() + 0.1
            && lines.iter().all(|line| (line.width + line.indent) * self.seed <= frame.width() + 0.1)
    }

    /// 能用的框。`columns` 是同页别的文字块，`blockers` 是页上别的所有东西。原来就放得下的不动。
    pub fn room(&self, page: Rect, columns: &[Rect], blockers: &[Rect]) -> Rect {
        let mut frame = self.frame;
        if self.fits(frame) {
            return frame;
        }
        // 底色、整页的图包着这一段：不算挡住，但不能长到它外面去
        let (around, blockers): (Vec<Rect>, Vec<Rect>) = blockers.iter().partition(|other| encloses(other, &frame));
        let bounds = around.iter().fold(page.pad(-MARGIN, -MARGIN), |bounds, other| bounds.intersect(other));
        if !self.is_centered {
            frame.x1 = frame.x1.max(self.right(columns, &blockers).min(bounds.x1));
        }
        if !self.fits(frame) {
            let lines = wrap(self.atoms, frame.width() / self.seed, self.indent);
            let wanted = frame.y0 + height(&lines, lines::TIGHT) * self.seed + 0.1;
            let below = blockers.iter().filter(|other| other.y1 > frame.y1 && other.x0 < frame.x1 - 0.5 && other.x1 > frame.x0 + 0.5);
            let limit = below.map(|other| other.y0 - GAP).fold(bounds.y1, f64::min);
            frame.y1 = frame.y1.max(wanted.min(limit));
            // 下面紧挨着公式之类的，再往上借，最多一行半
            let above = blockers.iter().filter(|other| other.y0 < frame.y0 && other.x0 < frame.x1 - 0.5 && other.x1 > frame.x0 + 0.5);
            let limit = above.map(|other| other.y1 + GAP).fold(bounds.y0.max(frame.y0 - 1.5 * self.seed), f64::max);
            frame.y0 = frame.y0.min((frame.y0 - (wanted - frame.y1).max(0.)).max(limit));
        }
        frame
    }

    fn right(&self, columns: &[Rect], blockers: &[Rect]) -> f64 {
        let frame = self.frame;
        let in_column = |other: &&Rect| {
            let shared = frame.x1.min(other.x1) - frame.x0.max(other.x0);
            (frame.x0 - other.x0).abs() <= SAME_LEFT || (self.is_single && shared > 0.5 * frame.width().min(other.width()))
        };
        // 没有同栏的块就不知道这一栏多宽，不放宽
        let column = columns.iter().filter(in_column).map(|other| other.x1).fold(frame.x1, f64::max);
        let beside = blockers.iter().filter(|other| other.y0 < frame.y1 - 0.5 && other.y1 > frame.y0 + 0.5 && other.x1 > frame.x1);
        let limit = beside.map(|other| other.x0 - GAP).fold(column, f64::min);
        // 一行的只放宽到刚好一行
        let wanted = if self.is_single { frame.x0 + (natural_width(self.atoms) + self.indent) * self.seed * SLACK } else { limit };
        wanted.min(limit)
    }
}

fn encloses(outer: &Rect, inner: &Rect) -> bool {
    let outer = outer.pad(0.5, 0.5);
    outer.x0 <= inner.x0 && outer.y0 <= inner.y0 && outer.x1 >= inner.x1 && outer.y1 >= inner.y1
}

/// 页上看得见的线条、色块和图片。扫描页上原文字边的墨点不算，那些字要被盖掉。
pub(super) fn marks(sheet: &Value, replaced: &[Rect]) -> Vec<Rect> {
    let drawn = list(&sheet["drawings"]).iter().filter_map(|drawing| {
        let pad = if drawing["stroke"].is_null() { 0. } else { (num(&drawing["width"], 0.) / 2.).max(0.5) };
        let shape = Rect::of(&drawing["rect"])?.pad(pad, pad);
        let shown = Rect::of(&drawing["clip"]).map_or(shape, |clip| shape.intersect(&clip));
        let is_own_ink = is_raster_ink(drawing) && replaced.iter().any(|block| encloses(&block.pad(2., 2.), &shown));
        (!shown.is_empty() && !is_own_ink).then_some(shown)
    });
    drawn.chain(list(&sheet["images"]).iter().filter_map(Rect::of)).collect()
}

/// 扫描页、图纸页上从像素里找出来的墨迹，可能是线，也可能是字的一角。
pub(super) fn is_raster_ink(drawing: &Value) -> bool {
    matches!(text(&drawing["synthetic"]), "raster-ink" | "dense-ink")
}

/// 留在页上的原文：和要换成译文的块重叠得少。要换掉的原文不是障碍，拿它当障碍会把这一段自己的框
/// 一行一行裁掉。一个文字对象可能是几个词，也可能是整页的字，所以重叠按两边里小的那个算。
pub(super) fn kept_words(sheet: &Value, replaced: &[Rect]) -> Vec<Rect> {
    let is_kept = |word: &Rect| !replaced.iter().any(|block| block.intersect(word).area() > 0.3 * block.area().min(word.area()));
    list(&sheet["words"]).iter().filter_map(Rect::of).filter(is_kept).collect()
}

/// 识别出来的框上下压着几点时，下面那块从上面那块的底边开始；下面那块太矮就让上面那块收回来。
pub(super) fn separate(frames: &mut [Rect]) {
    for lower in 0..frames.len() {
        let frame = frames[lower];
        for upper in 0..frames.len() {
            let other = frames[upper];
            let shared = frame.x1.min(other.x1) - frame.x0.max(other.x0);
            let is_pressed = other.y0 < frame.y0 && other.y1 > frame.y0 && other.y1 < frame.y1 && shared > 0.2 * frame.width().min(other.width());
            let overlap = other.y1 - frame.y0;
            if upper == lower || !is_pressed {
            } else if overlap <= 0.3 * frame.height() {
                frames[lower].y0 = frames[lower].y0.max(other.y1);
            } else if overlap <= 0.3 * other.height() {
                frames[upper].y1 = frame.y0;
            }
        }
    }
}

/// 色块让开留着不动的公式：段落的框和旁边的公式常压着几点，整块涂下去会盖掉公式的上边。
/// 公式占了色块一大半的，是识别时把字框进了公式里，照旧整块涂。
pub(super) fn around_formulas(cover: Rect, formulas: &[Rect]) -> Vec<Rect> {
    const MOST: f64 = 0.5;
    /// 公式两旁的块和上下的块叠一点，缩放时中间才不会露出一条缝
    const SEAM: f64 = 0.5;
    let holes = formulas.iter().filter(|formula| cover.intersect(formula).area() <= MOST * cover.area());
    holes.fold(vec![cover], |pieces, hole| {
        let cut = |piece: Rect| {
            let parts = piece.subtract(hole, 0.5).into_iter();
            parts.map(move |part| if part.width() == piece.width() { part } else { part.pad(0., SEAM).intersect(&piece) })
        };
        pieces.into_iter().flat_map(cut).collect()
    })
}
