//! 把译好的页整理成要核对的块和组。
use crate::validation::is_direct_math;
use retainpdf_blocks::Block;
use retainpdf_json::Value;
use retainpdf_py::{int, str, str_or_empty, strip, Error, Py, Result};
use retainpdf_translation_core::text_rules::{looks_like_code_literal, looks_like_reference_entry_text};
use retainpdf_translation_core::Pages;
use std::collections::HashMap;

/// 标成译好了、译文却是空的。
const EMPTY: &str = "empty_translation";

#[derive(Clone, Debug)]
pub struct Item {
    pub id: String,
    /// 从 1 数。
    pub page_number: i64,
    pub block_idx: i64,
    /// 组的单元编号；不成组的是块号。
    pub unit_id: String,
    member_ids: Vec<String>,
    /// 这一块自己的原文，不是整组的。
    pub source: String,
    /// 公式换成占位符的，没有就是 `source`；`protected_translated` 同。
    pub protected_source: String,
    pub translated: String,
    pub protected_translated: String,
    /// 为什么不查；空串是要查。
    pub skip_reason: String,
    pub is_reference: bool,
    pub is_code: bool,
    is_direct_math: bool,
}

impl Item {
    pub fn is_checked(&self) -> bool {
        self.skip_reason.is_empty()
    }
}

/// 没有块号的不要。
pub fn items_of(book: &Pages) -> Result<Vec<Item>> {
    let mut items = Vec::new();
    for (page, blocks) in book {
        for block in blocks {
            let id = block.text("item_id")?;
            if !id.is_empty() {
                items.push(read(block, id.into_owned(), *page)?);
            }
        }
    }
    Ok(items)
}

fn read(block: &Value, id: String, page: i64) -> Result<Item> {
    let source = block.text("source_text")?.into_owned();
    let translated = block.text("translated_text")?.into_owned();
    let or = |text: std::borrow::Cow<str>, other: &str| if text.is_empty() { other.to_owned() } else { text.into_owned() };
    let shape = Block::of(block)?;
    let status = block.text("final_status")?;
    let skip_reason = if shape.class() == "formula" || block.text("block_type")? == "formula" {
        "formula_block".into()
    } else if status != "translated" {
        format!("final_status:{}", if status.is_empty() { "unknown" } else { &status })
    } else if strip(&translated).is_empty() {
        EMPTY.into()
    } else {
        String::new()
    };
    let members = block.field("translation_unit_member_ids")?.as_array().unwrap_or_default();
    let unit_id = block.text("translation_unit_id")?;
    let is_group = block.text("translation_unit_kind")? == "group" && !unit_id.is_empty() && members.len() > 1;
    Ok(Item {
        page_number: number(block.field("page_idx")?, page)? + 1,
        block_idx: number(block.field("block_idx")?, -1)?,
        unit_id: if is_group { unit_id.into_owned() } else { id.clone() },
        id,
        member_ids: members.iter().filter(|id| !str_or_empty(id).is_empty()).map(|id| str(id).into_owned()).collect(),
        protected_source: or(block.text("protected_source_text")?, &source),
        protected_translated: or(block.text("protected_translated_text")?, &translated),
        skip_reason,
        is_reference: shape.is_reference_entry_or_legacy()? || looks_like_reference_entry_text(&source)?,
        is_code: shape.is_algorithm_like()? || looks_like_code_literal(&source)?,
        is_direct_math: is_direct_math(block)?,
        source,
        translated,
    })
}

fn number(value: &Value, default: i64) -> Result<i64> {
    if value.is_null() {
        return Ok(default);
    }
    int(value)?.as_i64().ok_or_else(|| Error::overflow("Python int too large to convert to C ssize_t"))
}

/// 一起核对的几块：接续组，或者单独一块。原文、译文是各块自己的按顺序拼起来的。
pub(super) struct Unit {
    pub id: String,
    pub is_group: bool,
    pub item_ids: Vec<String>,
    /// 头一块在哪。
    pub page_number: i64,
    pub block_idx: i64,
    pub source: String,
    pub translated: String,
    pub protected_source: String,
    pub protected_translated: String,
    pub is_direct_math: bool,
    pub is_reference: bool,
    /// 有要查的块。
    pub is_checked: bool,
}

impl Unit {
    pub fn first_id(&self) -> &str {
        &self.item_ids[0]
    }
}

/// 按阅读顺序。组里的顺序听 `translation_unit_member_ids` 的，跨页时比扫描顺序可靠。
pub(super) fn units_of(items: &[Item]) -> Vec<Unit> {
    let by_id: HashMap<&str, usize> = items.iter().enumerate().map(|(at, item)| (&*item.id, at)).collect();
    let mut place = HashMap::new();
    let mut units: Vec<Vec<usize>> = Vec::new();
    for (at, item) in items.iter().enumerate() {
        let unit = *place.entry(&*item.unit_id).or_insert_with(|| {
            // 不在这几页里的成员略过。
            let members = item.member_ids.iter().filter(|_| item.unit_id != item.id);
            let members = members.filter_map(|id| by_id.get(&**id).copied());
            units.push(members.filter(|member| items[*member].unit_id == item.unit_id).collect());
            units.len() - 1
        });
        if !units[unit].contains(&at) {
            units[unit].push(at);
        }
    }
    let mut firsts: Vec<(usize, usize)> = Vec::new();
    for (at, item) in items.iter().enumerate() {
        if firsts.len() == place[&*item.unit_id] {
            firsts.push((firsts.len(), at));
        }
    }
    firsts.into_iter().map(|(unit, at)| unit_of(&items[at], units[unit].iter().map(|at| &items[*at]).collect())).collect()
}

/// `opener` 是书里先碰到的那一块，不一定是组里的头一块。
fn unit_of(opener: &Item, members: Vec<&Item>) -> Unit {
    // 译文是空的也算进来，那正是漏译；保留原文的、公式不算，免得原文多出一截。
    let join = |part: fn(&Item) -> &str| {
        let compared = members.iter().filter(|item| item.is_checked() || item.skip_reason == EMPTY);
        compared.map(|item| strip(part(item))).filter(|part| !part.is_empty()).collect::<Vec<_>>().join(" ")
    };
    Unit {
        id: opener.unit_id.clone(),
        is_group: opener.unit_id != opener.id,
        item_ids: members.iter().map(|item| item.id.clone()).collect(),
        page_number: members[0].page_number,
        block_idx: members[0].block_idx,
        source: join(|item| &item.source),
        translated: join(|item| &item.translated),
        protected_source: join(|item| &item.protected_source),
        protected_translated: join(|item| &item.protected_translated),
        is_direct_math: members.iter().any(|item| item.is_direct_math),
        is_reference: members.iter().any(|item| item.is_reference),
        is_checked: members.iter().any(|item| item.is_checked()),
    }
}
