//! OCR 漏在目录块外面的目录行：紧挨着、页码和目录的页码列对得上的，并进来。
use super::super::support::{self, lower, max, middle, min, Bbox};
use super::super::unicode::is_alpha;
use super::entries::{TocPageSplit, MIN_ENTRIES, PAGE_COLUMN_FRACTION};
use super::lines::{parse_line, Strength};
use super::spans::{boxes, visual_lines, Line, PageText};
use crate::py::{self, Error, Py, Result};
use retainpdf_json::Value;

/// 离目录块（或上一条并进来的行）最多这么多个行高。
const GAP_LINES: f64 = 2.5;
/// 页码和目录里的页码差这么多以内算对齐。
const PAGE_ALIGN: f64 = 4.0;
/// 左右各多看这么多。
const X_MARGIN: f64 = 30.0;

/// 能整块并进目录的：普通正文块（OCR 把几条目录框成一段正文）。
fn is_absorbable(block: &Value) -> Result<bool> {
    let mut plain = true;
    for key in ["structure_role", "layout_role", "sub_type"] {
        plain &= matches!(lower(block, key)?.as_str(), "body" | "paragraph" | "text" | "");
    }
    Ok(plain && matches!(block.text("type")?.as_ref(), "text" | ""))
}

/// 这一行有没有哪段字的中心落在这个框里。
fn covers(bbox: &[f64], line: &Line) -> Result<bool> {
    let edge = |at: usize| {
        bbox.get(at).copied().ok_or_else(|| Error { kind: "IndexError", message: "list index out of range".into() })
    };
    for span in &line.spans {
        let [x, y] = span.center();
        if edge(0)? - 1.0 <= x && x <= edge(2)? + 1.0 && edge(1)? - 1.0 <= y && y <= edge(3)? + 1.0 {
            return Ok(true);
        }
    }
    Ok(false)
}

/// 给出扩大后的框和要整块并进来的正文块；没有就是原来的框。`others` 是同一页上别的块（块在 `blocks` 里的位置）。
///
/// 压着别的块的行，那块得是普通正文，而且它的每一行都并得进来，不然并到这块前面为止。
pub fn adjacent_toc_lines(
    text: &PageText, region: &Bbox, result: &TocPageSplit, blocks: &[Value], others: &[usize],
) -> Result<(Bbox, Vec<usize>)> {
    let pages: Vec<&Vec<f64>> = result.entries.iter().filter_map(|entry| entry.page_box.as_ref()).collect();
    if pages.len() < MIN_ENTRIES {
        return Ok((*region, Vec::new()));
    }
    let line_height = max(middle(pages.iter().map(|page| page[3] - page[1])), 4.0);
    let page_height = text.size[1];
    let page_column_from = region[0] + (region[2] - region[0]) * PAGE_COLUMN_FRACTION;
    let spans = text.within(&[region[0] - X_MARGIN, 0.0, region[2] + X_MARGIN, page_height]);
    let mut lines = visual_lines(spans);
    lines.retain(|line| !(region[1] <= line.y() && line.y() <= region[3]));
    let others = others.iter().filter_map(|index| match blocks[*index].field("bbox") {
        Ok(bbox) => py::truthy(bbox).then_some(Ok((*index, bbox))),
        Err(error) => Some(Err(error)),
    });
    let others: Vec<(usize, &Value)> = others.collect::<Result<_>>()?;
    // 每一行压着哪几块。
    let mut covering: Vec<Vec<usize>> = Vec::with_capacity(lines.len());
    let mut known = vec![None; others.len()];
    for line in &lines {
        let mut found = Vec::new();
        for ((index, bbox), known) in others.iter().zip(&mut known) {
            if known.is_none() {
                *known = Some(support::floats(bbox)?);
            }
            if covers(known.as_deref().unwrap_or_default(), line)? {
                found.push(*index);
            }
        }
        covering.push(found);
    }
    let (mut accepted, mut absorbed) = (Vec::new(), Vec::new());
    for upward in [true, false] {
        // 从目录块往外走。`lines` 本来就从上到下。
        let mut order: Vec<usize> = (0..lines.len()).filter(|at| (lines[*at].y() < region[1]) == upward).collect();
        if upward {
            order.reverse();
        }
        let mut edge = if upward { region[1] } else { region[3] };
        let mut taken = Vec::new();
        for at in order {
            let line = &lines[at];
            let bbox = boxes(&line.spans).unwrap_or_default();
            let gap = if upward { edge - bbox[3] } else { bbox[1] - edge };
            if gap > GAP_LINES * line_height {
                break;
            }
            let mut all_absorbable = true;
            for index in &covering[at] {
                all_absorbable = all_absorbable && is_absorbable(&blocks[*index])?;
            }
            if !all_absorbable || !is_toc_line(line, &pages, page_column_from, page_height)? {
                break;
            }
            taken.push(at);
            edge = if upward { bbox[1] } else { bbox[3] };
        }
        let is_whole = |at: &usize| {
            covering[*at].iter().all(|index| (0..lines.len()).all(|line| taken.contains(&line) || !covering[line].contains(index)))
        };
        let count = taken.iter().position(|at| !is_whole(at)).unwrap_or(taken.len());
        for at in &taken[..count] {
            accepted.extend(boxes(&lines[*at].spans));
            for index in &covering[*at] {
                if !absorbed.contains(index) {
                    absorbed.push(*index);
                }
            }
        }
    }
    Ok((support::union(std::iter::once(*region).chain(accepted)).unwrap_or(*region), absorbed))
}

/// 读得出靠得住的页码（在右边一列、前面有点线，或者和目录里的页码对齐），还有标题。
fn is_toc_line(line: &Line, pages: &[&Vec<f64>], page_column_from: f64, page_height: f64) -> Result<bool> {
    let parsed = parse_line(line, page_column_from, page_height)?;
    let Some(page) = parsed.page else { return Ok(false) };
    let aligned = pages.iter().any(|other| {
        min((page.span.x1 - other[2]).abs(), (page.span.x0 - other[0]).abs()) <= PAGE_ALIGN
    });
    let letters = parsed.words.iter().flat_map(|span| span.text.chars()).filter(|char| is_alpha(*char)).count();
    Ok((page.strength == Strength::Strong || aligned) && letters >= 3)
}
