//! 排完以后查公式：译文 PDF 上看得见的 LaTeX（`\frac`、`^{`……）就是没排成公式的地方。
//!
//! 引擎报了 MathJax 失败的，按公式原文找是哪一块；根本没被认成公式的引擎不会报，要从页面上看得见的字里找。
//! 引擎给每个公式垫的隐形 LaTeX（供复制）不算。查出来的块改成保留原文重排一次，再用
//! [`retainpdf_pdf::restore_regions`] 把原件那一块盖回去：宁可这一块是原文，也不印一堆 LaTeX。

use std::collections::BTreeMap;

use retainpdf_pdf::{Document, Result};
use retainpdf_py::squeeze;

use crate::rect::Rect;

/// 交给引擎排的一块。
#[derive(Debug, Clone)]
pub struct Placed {
    pub id: String,
    /// 在译文 PDF 的第几页。
    pub page: usize,
    pub bbox: Option<Rect>,
    /// 给引擎的译文；空的没排。
    pub text: String,
}

#[derive(Debug, Clone, Default, PartialEq)]
pub struct Reasons {
    /// 引擎说这块里有公式排不出来。
    pub mathjax: bool,
    /// 页面上看得见 LaTeX。
    pub visible: bool,
}

impl Reasons {
    pub fn names(&self) -> Vec<&'static str> {
        [(self.mathjax, "mathjax_failed"), (self.visible, "visible_latex")].into_iter().filter_map(|(is, name)| is.then_some(name)).collect()
    }
}

/// 哪些块的公式没排成。`failed` 是引擎报的排不出来的公式原文。
pub fn failed(output: &Document, blocks: &[Placed], failed: &[&str]) -> Result<BTreeMap<String, Reasons>> {
    let blocks: Vec<(&Placed, String)> = blocks.iter().map(|block| (block, squash(&block.text))).filter(|(_, text)| !text.is_empty()).collect();
    let mut found: BTreeMap<String, Reasons> = BTreeMap::new();
    for formula in failed.iter().map(|formula| squash(formula)).filter(|formula| !formula.is_empty()) {
        for (block, _) in blocks.iter().filter(|(_, text)| text.contains(&formula)) {
            found.entry(block.id.clone()).or_default().mathjax = true;
        }
    }
    let mut by_page: BTreeMap<usize, Vec<&(&Placed, String)>> = BTreeMap::new();
    for block in &blocks {
        by_page.entry(block.0.page).or_default().push(block);
    }
    let ids = output.page_ids()?;
    let work: Vec<_> = by_page.into_iter().filter_map(|(page, blocks)| Some((*ids.get(page)?, blocks))).collect();
    // 每次只留一小批页的字形。按原始页序归并检查结果。
    for batch in work.chunks(8) {
        let runs = crate::parallel::map(batch, |(id, _)| output.text_runs(*id));
        for ((_, blocks), runs) in batch.iter().zip(runs) {
            for run in runs? {
                if run.mode & 3 == 3 || run.opacity == 0.0 || !has_latex(&run.text) {
                    continue;
                }
                let key = squash(&run.text);
                let mut named = blocks.iter().filter(|(_, text)| text.contains(&key)).peekable();
                if named.peek().is_some() {
                    named.for_each(|(block, _)| found.entry(block.id.clone()).or_default().visible = true);
                    continue;
                }
                // 按字找不到就看落在哪块的框里
                let shown = Rect::new(run.bbox[0], run.bbox[1], run.bbox[2], run.bbox[3]);
                let overlap = |block: &Placed| block.bbox.map_or(0.0, |bbox| bbox.intersect(&shown).area());
                let nearest = blocks.iter().map(|(block, _)| (overlap(block), block)).max_by(|a, b| a.0.total_cmp(&b.0));
                if let Some((_, block)) = nearest.filter(|(area, _)| *area > 0.0) {
                    found.entry(block.id.clone()).or_default().visible = true;
                }
            }
        }
    }
    Ok(found)
}

fn squash(text: &str) -> String {
    squeeze(text).replace(' ', "")
}

/// 反斜杠后面两个以上字母（`\,` 不算），或者带花括号的上下标。单独的 `$` 不算：价格里就有。
fn has_latex(text: &str) -> bool {
    let bytes = text.as_bytes();
    let command = bytes.windows(3).any(|three| three[0] == b'\\' && three[1].is_ascii_alphabetic() && three[2].is_ascii_alphabetic());
    command || text.contains("^{") || text.contains("_{")
}
