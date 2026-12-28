//! 双栏交错的接续块按栏读：左栏从上到下，再右栏。
use crate::value::{bbox, is_one_of};
use retainpdf_json::{array, Value};
use retainpdf_py::{eq, less, Py, Result};

/// 按阅读顺序排好的下标。通栏的块原地不动，把前后隔成几段，标题因此不会挪位。
pub fn continuation_reading_order(items: &[&Value]) -> Result<Vec<usize>> {
    let mut ordered = Vec::new();
    let mut run: Vec<(Value, usize)> = Vec::new();
    let flush = |run: &mut Vec<(Value, usize)>, ordered: &mut Vec<usize>| -> Result<()> {
        retainpdf_py::sort(run, |(a, _), (b, _)| less(a, b))?;
        ordered.extend(run.drain(..).map(|(_, index)| index));
        Ok(())
    };
    for (index, item) in items.iter().enumerate() {
        if let Some((_, first)) = run.first() {
            if !eq(item.field("page_idx")?, items[*first].field("page_idx")?) {
                flush(&mut run, &mut ordered)?;
            }
        }
        let zone = item.field("layout_zone")?;
        let in_column =
            item.field("layout_mode")?.as_str() == Some("double") && is_one_of(zone, &["left_column", "right_column"])?;
        match if in_column { bbox(item)? } else { None } {
            Some(bbox) => {
                let is_right = zone.as_str() == Some("right_column");
                run.push((array![is_right, bbox[1].clone(), bbox[0].clone()], index));
            }
            None => {
                flush(&mut run, &mut ordered)?;
                ordered.push(index);
            }
        }
    }
    flush(&mut run, &mut ordered)?;
    Ok(ordered)
}
