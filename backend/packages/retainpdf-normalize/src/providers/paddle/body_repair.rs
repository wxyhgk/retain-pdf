//! 双栏页里一栏空着、文字并进了另一栏的块：按面积比例把文字切开还回去。服务商设置里打开才做。
use super::columns::ColumnSignals;
use super::geometry::{block_bbox, vertical_overlap, Bbox};
use super::kinds::body_start;
use crate::py::{max, min, squeeze, strip, Py, Result};
use retainpdf_json::{object, Object, Value};
use std::collections::{BTreeMap, HashSet};

const MIN_SLOT_AREA: f64 = 8_000.0;
const MIN_SLOT_HEIGHT: f64 = 48.0;
const MIN_SAME_BAND_CHARS: usize = 12;
const MIN_CARRYOVER_CHARS: usize = 48;

/// 一个正文块。切过字以后 `chars` 跟着变，`is_empty` 不变。
struct Record {
    order: usize,
    bbox: Bbox,
    chars: usize,
    is_empty: bool,
    column: &'static str,
    area: f64,
}

#[derive(Default)]
pub(super) struct Repair {
    pub blocks: BTreeMap<usize, Object>,
    pub pairs: Vec<Value>,
    used: HashSet<usize>,
}

impl Repair {
    /// 改过的块有几个。
    pub fn applied_count(&self) -> usize {
        let applied = |block: &&Object| block.get("provider_body_repair_applied").and_then(Value::as_bool) == Some(true);
        self.blocks.values().filter(applied).count()
    }

    fn note(&mut self, order: usize, entries: impl IntoIterator<Item = (&'static str, Value)>) {
        let block = self.blocks.entry(order).or_default();
        for (key, value) in entries {
            block.insert(key, value);
        }
    }

    /// 把 `donor` 的字切一截给 `slot`。切不了就记一笔，返回 `None`；切了返回两边各剩几个字。
    fn apply(
        &mut self, blocks: &mut [Value], donor: &Record, slot: &Record, strategy: &'static str,
    ) -> Result<Option<(usize, usize)>> {
        let donor_text = blocks[donor.order].trimmed("block_content")?;
        if donor_text.is_empty() || !blocks[slot.order].trimmed("block_content")?.is_empty() {
            return Ok(None);
        }
        let orders = [(donor.order, slot.order), (slot.order, donor.order)];
        let Some((kept, moved, split_index)) = split_text(&donor_text, donor.area, slot.area) else {
            for (order, peer) in orders {
                self.note(
                    order,
                    [
                        ("provider_body_repair_attempted", true.into()),
                        ("provider_body_repair_applied", false.into()),
                        ("provider_body_repair_reason", "unsafe_split".into()),
                        ("provider_body_repair_strategy", strategy.into()),
                        ("provider_suspected_peer_order", peer.into()),
                    ],
                );
            }
            return Ok(None);
        };
        self.used.extend([donor.order, slot.order]);
        self.pairs.push(object! {
            "absorber_order" => donor.order,
            "peer_order" => slot.order,
            "split_index" => split_index,
            "strategy" => strategy,
        });
        let counts = (kept.chars().count(), moved.chars().count());
        let sides = [("absorber", donor_text.chars().count(), counts.0), ("peer", 0, counts.1)];
        for ((order, peer), (role, before, after)) in orders.into_iter().zip(sides) {
            self.note(
                order,
                [
                    ("provider_body_repair_attempted", true.into()),
                    ("provider_body_repair_applied", true.into()),
                    ("provider_body_repair_role", role.into()),
                    ("provider_body_repair_strategy", strategy.into()),
                    ("provider_body_repair_peer_order", peer.into()),
                    ("provider_suspected_peer_order", peer.into()),
                    ("provider_body_repair_split_index", split_index.into()),
                    ("provider_body_repair_original_text_length", before.into()),
                    ("provider_body_repair_final_text_length", after.into()),
                ],
            );
        }
        blocks[donor.order].set("block_content", kept)?;
        blocks[slot.order].set("block_content", moved)?;
        Ok(Some(counts))
    }
}

pub(super) fn repair(blocks: &mut [Value], signals: &ColumnSignals) -> Result<Repair> {
    let mut repair = Repair::default();
    let mut records = read_records(blocks, signals)?;
    if !looks_like_double_column(&records) {
        return Ok(repair);
    }
    let is_slot = |record: &Record| {
        record.is_empty
            && record.area >= MIN_SLOT_AREA
            && max(0.0, record.bbox[3] - record.bbox[1]) >= MIN_SLOT_HEIGHT
            && matches!(record.column, "left" | "right")
    };
    let slots: Vec<usize> = (0..records.len()).filter(|index| is_slot(&records[*index])).collect();
    // 先看"上一栏最后一段没说完"，再看"同一高度的另一栏"。
    for strategy in ["column_carryover", "same_band"] {
        for &slot in &slots {
            if repair.used.contains(&records[slot].order) {
                continue;
            }
            let carryover = carryover_donor(&records, slot, &repair.used);
            let donor = match strategy {
                "column_carryover" => carryover,
                _ if carryover.is_some() => None,
                _ => same_band_donor(&records, slot, &repair.used),
            };
            let Some(donor) = donor else { continue };
            if let Some((kept, moved)) = repair.apply(blocks, &records[donor], &records[slot], strategy)? {
                records[donor].chars = kept;
                records[slot].chars = moved;
            }
        }
    }
    Ok(repair)
}

fn read_records(blocks: &[Value], signals: &ColumnSignals) -> Result<Vec<Record>> {
    let start = body_start(blocks, |is_heading, text| {
        Ok(if is_heading { text == "abstract" } else { text.starts_with("keywords:") })
    })?;
    let mut records = Vec::new();
    for (order, block) in blocks.iter().enumerate().skip(start.unwrap_or(0)) {
        if !matches!(block.label("block_label")?.as_str(), "text" | "abstract") {
            continue;
        }
        let Some(bbox) = block_bbox(block)? else { continue };
        let chars = block.trimmed("block_content")?.chars().count();
        let guess = signals.blocks.get(&order).and_then(|block| block.get("provider_column_index_guess"));
        let column = match guess.and_then(Value::as_str) {
            Some("left") => "left",
            Some("right") => "right",
            Some("full") => "full",
            _ => "unknown",
        };
        let area = max(1.0, bbox[2] - bbox[0]) * max(1.0, bbox[3] - bbox[1]);
        records.push(Record { order, bbox, chars, is_empty: chars < 2, column, area });
    }
    Ok(records)
}

fn looks_like_double_column(records: &[Record]) -> bool {
    let count = |column: &str| records.iter().filter(|record| record.column == column).count();
    let (left, right) = (count("left"), count("right"));
    let any_empty = || records.iter().any(|record| record.is_empty && matches!(record.column, "left" | "right"));
    left > 0 && right > 0 && (left >= 2 && right >= 2 || any_empty())
}

/// 栏里最上面的一块空着：字多半在另一栏最后一段里。
fn carryover_donor(records: &[Record], slot: usize, used: &HashSet<usize>) -> Option<usize> {
    let slot = &records[slot];
    let same_column = || records.iter().filter(|record| record.column == slot.column);
    let first = same_column()
        .filter(|record| record.area >= MIN_SLOT_AREA || record.chars >= MIN_CARRYOVER_CHARS)
        .reduce(|first, record| if record.bbox[1] < first.bbox[1] { record } else { first })?;
    let has_context = same_column().any(|record| {
        record.order != slot.order
            && !record.is_empty
            && record.chars >= MIN_CARRYOVER_CHARS
            && vertical_gap(slot.bbox, record.bbox) <= 96.0
    });
    if first.order != slot.order || !has_context {
        return None;
    }
    let opposite = if slot.column == "left" { "right" } else { "left" };
    let donors = || {
        records
            .iter()
            .enumerate()
            .filter(|(_, record)| record.column == opposite && !record.is_empty && !used.contains(&record.order))
    };
    let is_long = |(_, record): &(usize, &Record)| record.chars >= MIN_CARRYOVER_CHARS;
    let prior = donors().rfind(|(_, record)| record.order < slot.order).filter(is_long);
    let lowest = || donors().reduce(|low, next| if next.1.bbox[3] >= low.1.bbox[3] { next } else { low }).filter(is_long);
    prior.or_else(lowest).map(|(index, _)| index)
}

/// 另一栏同一高度、面积最大的有字的块。
fn same_band_donor(records: &[Record], slot: usize, used: &HashSet<usize>) -> Option<usize> {
    let slot = &records[slot];
    let fits = |record: &Record| {
        !used.contains(&record.order)
            && record.order != slot.order
            && !record.is_empty
            && record.column != slot.column
            && record.chars >= MIN_SAME_BAND_CHARS
            && vertical_overlap(record.bbox, slot.bbox)
    };
    let donors = records.iter().enumerate().filter(|(_, record)| fits(record));
    donors.reduce(|best, next| if next.1.area > best.1.area { next } else { best }).map(|(index, _)| index)
}

fn vertical_gap(a: Bbox, b: Bbox) -> f64 {
    if vertical_overlap(a, b) {
        0.0
    } else if a[3] < b[1] {
        b[1] - a[3]
    } else if b[3] < a[1] {
        a[1] - b[3]
    } else {
        0.0
    }
}

/// 按两块的面积比找切点，切在最近的空格。返回（留下的，给出去的，切点）。
fn split_text(text: &str, area: f64, slot_area: f64) -> Option<(String, String, usize)> {
    let chars: Vec<char> = squeeze(text).chars().collect();
    let count = chars.len() as i64;
    if count < 16 {
        return None;
    }
    let slot_ratio = max(0.18, min(0.55, slot_area / (area + slot_area)));
    let target = (count as f64 * (1.0 - slot_ratio)).floor() as i64;
    let reach = (count / 6).max(8);
    let (lower, upper) = ((target - reach).max(4), (target + reach).min(count - 4));
    let spaces = (lower..=upper).filter(|index| chars[*index as usize] == ' ');
    let split = spaces.min_by_key(|index| (index - target).abs()).filter(|_| lower < upper)? as usize;
    let side = |chars: &[char]| strip(&chars.iter().collect::<String>()).to_owned();
    let (kept, moved) = (side(&chars[..split]), side(&chars[split..]));
    let is_enough = |text: &str| text.chars().count() >= 6;
    (is_enough(&kept) && is_enough(&moved)).then_some((kept, moved, split))
}
