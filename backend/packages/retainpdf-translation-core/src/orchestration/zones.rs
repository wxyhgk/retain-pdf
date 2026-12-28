//! 一页是单栏还是双栏，每块在哪一栏、是栏里第几块。
use crate::value::{bbox, text};
use retainpdf_blocks::Block;
use retainpdf_json::{array, Value};
use retainpdf_py::{float, less, max, min, or_empty, round, strip, truthy, Py, Result};
use std::borrow::Cow;

/// 一页的分栏。
#[derive(Clone, Copy, Debug, Default, PartialEq)]
pub struct Layout {
    pub is_double: bool,
    /// 两栏之间的横坐标，单栏是 0。
    pub split_x: f64,
}

/// 一块里判断分栏用得到的。
struct Part {
    /// 左、上、右、下；没有是 `None`。
    bbox: Option<[f64; 4]>,
    /// 有字、有位置的块。
    is_flow: bool,
    /// OCR 说在哪一栏：`left`、`right`、`full`，没说是空串。
    column: &'static str,
    /// OCR 说这一页是双栏。
    is_double: bool,
}

impl Part {
    fn of(item: &Value) -> Result<Self> {
        let bbox = match bbox(item)? {
            Some(bbox) => Some([float(&bbox[0])?, float(&bbox[1])?, float(&bbox[2])?, float(&bbox[3])?]),
            None => None,
        };
        let is_flow = Block::of(item)?.is_textual() && !strip(text(item.field("source_text")?, "strip")?).is_empty() && bbox.is_some();
        Ok(Self {
            bbox,
            is_flow,
            column: match &*provider(item, "provider_column_index_guess", "column_index_guess")? {
                "left" => "left",
                "right" => "right",
                "full" => "full",
                _ => "",
            },
            is_double: provider(item, "provider_column_layout_mode", "column_layout_mode")? == "double",
        })
    }

    fn width(&self) -> f64 {
        self.bbox.map_or(0.0, |bbox| max(0.0, bbox[2] - bbox[0]))
    }

    fn center(&self) -> f64 {
        self.bbox.map_or(0.0, |bbox| (bbox[0] + bbox[2]) / 2.0)
    }
}

fn provider(item: &Value, name: &str, old: &str) -> Result<String> {
    let mut value = item.field(name)?;
    let metadata = or_empty(item.field("metadata")?);
    for key in [old, name] {
        if !truthy(value) {
            value = metadata.field(key)?;
        }
    }
    let value: Cow<str> = retainpdf_py::str_or_empty(value);
    Ok(strip(&value).to_lowercase())
}

/// 给一页的每块写上 `layout_*`。
pub fn annotate_payload_layout_zones(payload: &mut [Value]) -> Result<Layout> {
    let parts = payload.iter().map(Part::of).collect::<Result<Vec<_>>>()?;
    let flow: Vec<&Part> = parts.iter().filter(|part| part.is_flow).collect();
    let declared = declared_split(&flow);
    let split = declared.or_else(|| find_split(&flow));
    let layout = Layout { is_double: split.is_some(), split_x: split.unwrap_or(0.0) };
    // OCR 说了分栏时，通栏的块不参与算常见宽度。
    let widths = flow.iter().filter(|part| declared.is_none() || part.column != "full").map(|part| part.width()).collect();
    let page = page_width(&parts.iter().collect::<Vec<_>>());
    let full = if page > 0.0 { max(median(widths) * 1.45, page * 0.78) } else { 0.0 };

    let zone = |part: &Part| match part.column {
        _ if !part.is_flow => "non_flow",
        _ if !layout.is_double => "single_column",
        "full" => "full_width",
        "left" => "left_column",
        "right" => "right_column",
        _ if full > 0.0 && part.width() >= full => "full_width",
        _ if part.center() < layout.split_x => "left_column",
        _ => "right_column",
    };
    let zones: Vec<&str> = parts.iter().map(zone).collect();
    for (item, zone) in payload.iter_mut().zip(&zones) {
        item.set("layout_mode", if layout.is_double { "double" } else { "single" })?;
        item.set("layout_split_x", if layout.split_x == 0.0 { 0.0 } else { round(layout.split_x, 2) })?;
        item.set("layout_zone", *zone)?;
        item.set("layout_zone_rank", -1)?;
        item.set("layout_zone_size", 0)?;
        item.set("layout_boundary_role", "")?;
    }
    for zone in ["single_column", "full_width", "left_column", "right_column"] {
        let mut members = Vec::new();
        for (index, item) in payload.iter().enumerate().filter(|(index, _)| zones[*index] == zone) {
            let bbox = bbox(item)?.unwrap_or_default();
            members.push((array![bbox[1].clone(), bbox[0].clone()], index));
        }
        retainpdf_py::sort(&mut members, |(a, _), (b, _)| less(a, b))?;
        let last = members.len().saturating_sub(1);
        for (rank, (_, index)) in members.into_iter().enumerate() {
            let role = match rank {
                _ if last == 0 => "single",
                0 => "head",
                rank if rank == last => "tail",
                _ => "middle",
            };
            payload[index].set("layout_zone_rank", rank as i64)?;
            payload[index].set("layout_zone_size", last as i64 + 1)?;
            payload[index].set("layout_boundary_role", role)?;
        }
    }
    Ok(layout)
}

/// OCR 已经标好左右栏的，直接用。
fn declared_split(flow: &[&Part]) -> Option<f64> {
    let centers = |column: &str| -> Vec<f64> {
        flow.iter().filter(|part| part.is_double && part.column == column).map(|part| part.center()).collect()
    };
    let (left, right) = (centers("left"), centers("right"));
    if flow.iter().filter(|part| part.is_double).count() < 3 || left.len() < 2 || right.len() < 2 {
        return None;
    }
    let split = (left.into_iter().reduce(max)? + right.into_iter().reduce(min)?) / 2.0;
    (split > 0.0).then_some(split)
}

/// 按各块中心找最大的空隙，够宽、两边都有三块以上才算双栏。
fn find_split(flow: &[&Part]) -> Option<f64> {
    let width = page_width(flow);
    if flow.len() < 6 || width <= 0.0 {
        return None;
    }
    let mut centers: Vec<f64> = flow.iter().map(|part| part.center()).collect();
    centers.sort_by(f64::total_cmp);
    let mut widest = (0.0, 0.0);
    for pair in centers.windows(2) {
        if pair[1] - pair[0] > widest.0 {
            widest = (pair[1] - pair[0], (pair[0] + pair[1]) / 2.0);
        }
    }
    let (gap, split) = widest;
    let left = centers.iter().filter(|center| **center < split).count();
    (gap >= width * 0.18 && left >= 3 && centers.len() - left >= 3).then_some(split)
}

fn page_width(parts: &[&Part]) -> f64 {
    let boxes = || parts.iter().filter_map(|part| part.bbox);
    let left = boxes().map(|bbox| bbox[0]).reduce(min);
    let right = boxes().map(|bbox| bbox[2]).reduce(max);
    left.zip(right).map_or(0.0, |(left, right)| max(0.0, right - left))
}

fn median(mut values: Vec<f64>) -> f64 {
    values.sort_by(f64::total_cmp);
    let middle = values.len() / 2;
    match values.len() {
        0 => 0.0,
        length if length % 2 == 1 => values[middle],
        _ => (values[middle - 1] + values[middle]) / 2.0,
    }
}
