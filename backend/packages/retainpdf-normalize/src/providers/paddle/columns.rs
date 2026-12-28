//! 单栏还是双栏；双栏页里有没有一栏空着、文字被另一栏的块吞掉。
use super::geometry::{block_bbox, vertical_overlap, Bbox};
use crate::py::{float_or_zero, int_or, max, round, Py, Result};
use retainpdf_json::{object, Object, Value};
use std::collections::{BTreeMap, BTreeSet};

/// 有字、宽度合适时能说明分栏的标签。
const TEXT_LABELS: [&str; 11] = [
    "abstract",
    "aside_text",
    "doc_title",
    "figure_title",
    "footnote",
    "header",
    "number",
    "paragraph_title",
    "reference_content",
    "text",
    "vision_footnote",
];

const NON_BODY_LABELS: [&str; 8] =
    ["aside_text", "footnote", "footer", "footer_image", "header", "header_image", "number", "vision_footnote"];

#[derive(Default)]
pub(super) struct ColumnSignals {
    pub mode: &'static str,
    pub split_x: f64,
    pub suspected: BTreeSet<usize>,
    /// 每一块要并进元数据的内容。没有框的块没有。
    pub blocks: BTreeMap<usize, Object>,
}

struct Record {
    bbox: Bbox,
    label: String,
    has_text: bool,
    /// 不到两个字。
    is_empty: bool,
    column: &'static str,
}

impl Record {
    fn in_side_column(&self) -> bool {
        matches!(self.column, "left" | "right")
    }

    fn is_body(&self) -> bool {
        self.in_side_column() && !NON_BODY_LABELS.contains(&self.label.as_str())
    }

    /// 能说明分栏的块：宽度占页宽的 18% 到 48%。
    fn is_column_sized(&self, page_width: f64) -> bool {
        TEXT_LABELS.contains(&self.label.as_str())
            && page_width > 0.0
            && (0.18..=0.48).contains(&((self.bbox[2] - self.bbox[0]) / page_width))
    }
}

fn center_x(bbox: Bbox) -> f64 {
    (bbox[0] + bbox[2]) / 2.0
}

fn column(bbox: Bbox, page_width: f64) -> &'static str {
    if page_width <= 0.0 {
        "unknown"
    } else if max(0.0, bbox[2] - bbox[0]) >= page_width * 0.62 {
        "full"
    } else if center_x(bbox) <= page_width / 2.0 {
        "left"
    } else {
        "right"
    }
}

fn median(mut values: Vec<f64>) -> Option<f64> {
    values.sort_by(f64::total_cmp);
    let middle = values.len() / 2;
    let upper = *values.get(middle)?;
    Some(if values.len() % 2 == 1 { upper } else { (values[middle - 1] + upper) / 2.0 })
}

pub(super) fn analyze(blocks: &[Value], page_width: f64) -> Result<ColumnSignals> {
    let mut records: BTreeMap<usize, Record> = BTreeMap::new();
    for (order, block) in blocks.iter().enumerate() {
        if let Some(bbox) = block_bbox(block)? {
            let text = block.trimmed("block_content")?;
            records.insert(
                order,
                Record {
                    bbox,
                    label: block.label("block_label")?,
                    has_text: !text.is_empty(),
                    is_empty: text.chars().nth(1).is_none(),
                    column: column(bbox, page_width),
                },
            );
        }
    }
    let sized = |column: &'static str| {
        records.values().filter(move |record| record.column == column && record.is_column_sized(page_width))
    };
    let centers = |column| -> Vec<f64> {
        sized(column).filter(|record| record.has_text).map(|record| center_x(record.bbox)).collect()
    };
    let (left, right) = (centers("left"), centers("right"));
    let (left_slots, right_slots) = (sized("left").count(), sized("right").count());
    // 有字的不够两块时，算上空的；或者两边各有一块、又有空着的。
    let is_sparse_double = left_slots >= 2 && right_slots >= 2
        || left_slots >= 1
            && right_slots >= 1
            && records.values().any(|record| record.is_empty && record.in_side_column());
    // 宽度是 NaN 时 Python 的 `<= 0` 不成立，照样往下看。
    let is_double = (page_width.is_nan() || page_width > 0.0)
        && (left.len() >= 2 && right.len() >= 2 || is_sparse_double);
    let half = if page_width > 0.0 { page_width / 2.0 } else { 0.0 };
    let split_x = match (median(left), median(right)) {
        (Some(left), Some(right)) if is_double => (left + right) / 2.0,
        _ => half,
    };

    let (mut suspected, mut emptied, mut absorbers) = (BTreeSet::new(), BTreeSet::new(), BTreeSet::new());
    let mut peers = BTreeMap::new();
    if is_double {
        for (&order, current) in records.iter().filter(|(_, record)| !record.is_empty && record.is_body()) {
            for neighbor_order in [order.checked_sub(1), Some(order + 1)].into_iter().flatten() {
                let Some(neighbor) = records.get(&neighbor_order) else { continue };
                if neighbor.is_empty
                    && neighbor.is_body()
                    && neighbor.column != current.column
                    && vertical_overlap(current.bbox, neighbor.bbox)
                {
                    suspected.extend([order, neighbor_order]);
                    peers.insert(order, neighbor_order);
                    peers.insert(neighbor_order, order);
                    absorbers.insert(order);
                    emptied.insert(neighbor_order);
                }
            }
        }
    }
    let mode = match page_width > 0.0 {
        false => "unknown",
        true if is_double => "double",
        true => "single",
    };
    let signals = |(order, record): (&usize, &Record)| {
        let is_suspected = suspected.contains(order);
        let entries: [(&str, Value); 8] = [
            ("provider_cross_column_merge_suspected", is_suspected.into()),
            ("provider_reading_order_unreliable", is_suspected.into()),
            ("provider_structure_unreliable", is_suspected.into()),
            ("provider_text_missing_but_bbox_present", emptied.contains(order).into()),
            ("provider_peer_block_absorbed_text", absorbers.contains(order).into()),
            ("provider_suspected_peer_order", peers.get(order).copied().into()),
            ("provider_column_layout_mode", mode.into()),
            ("provider_column_index_guess", record.column.into()),
        ];
        (*order, Object::from_iter(entries))
    };
    let blocks = records.iter().map(signals).collect();
    Ok(ColumnSignals { mode, split_x: if split_x == 0.0 { 0.0 } else { round(split_x, 3) }, suspected, blocks })
}

/// 整份文档里哪几页有跨栏吞字的嫌疑。
pub(in crate::providers) fn summarize(pages: &[Value], provider: &str) -> Result<Value> {
    let (mut suspicious_pages, mut suspicious_blocks) = (0, 0);
    let mut summaries = Vec::new();
    for page in pages {
        let metadata = &page["metadata"];
        let count = metadata["suspected_cross_column_merge_block_count"].as_i64().unwrap_or(0);
        suspicious_pages += i64::from(count > 0);
        suspicious_blocks += count;
        let mut summary = object! {
            "page_index" => int_or(&page["page_index"], 0)?,
            "column_layout_mode" => metadata["column_layout_mode"].clone(),
        };
        for key in [
            "suspected_cross_column_merge_block_count",
            "suspected_block_ids",
            "text_missing_but_bbox_present_count",
            "text_missing_but_bbox_present_block_ids",
            "peer_block_absorbed_text_count",
            "peer_block_absorbed_text_block_ids",
        ] {
            summary.set(key, metadata[key].clone())?;
        }
        summaries.push(summary);
    }
    Ok(object! {
        "provider" => provider,
        "suspicious_cross_column_merge_pages" => suspicious_pages,
        "suspicious_cross_column_merge_blocks" => suspicious_blocks,
        "pages" => summaries,
    })
}

/// 页宽、页高：先看服务商的页信息，没有这个字段再看版面结果里的。
pub(super) fn page_side(page_meta: &Value, pruned: &Value, key: &str) -> Result<f64> {
    float_or_zero(match page_meta.find(key)? {
        Some(value) => value,
        None => pruned.field(key)?,
    })
}
