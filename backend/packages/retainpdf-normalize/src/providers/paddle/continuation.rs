//! 服务商给了分组号的块：同一组的连成一段。
use crate::providers::common::{assign_continuation, block_mut, sub_dict, BlockAt};
use crate::py::{int, is_digits, is_int, less, sort, str, strip, truthy, Py, Result};
use retainpdf_json::{array, Value};
use retainpdf_regex::regex;
use std::collections::HashMap;

/// 分组号变成能写进编号的字：别的字符换成 `-`。
fn token(value: &Value) -> Result<String> {
    if value.is_null() {
        return Ok(String::new());
    }
    Ok(regex!(r"[^A-Za-z0-9_.-]+").sub("-", strip(&str(value)))?.trim_matches('-').to_owned())
}

fn group_id(metadata: &Value, page_index: usize) -> Result<String> {
    let global = token(&metadata["raw_global_group_id"])?;
    if !global.is_empty() {
        return Ok(format!("provider-paddle-global-{global}"));
    }
    let local = token(&metadata["raw_group_id"])?;
    if local.is_empty() {
        return Ok(local);
    }
    Ok(format!("provider-paddle-page-{:03}-group-{local}", page_index + 1))
}

/// 服务商给的阅读顺序：整数，或者写成整数的字符串。没有是 null。
fn raw_order(metadata: &Value) -> Result<Value> {
    let order = &metadata["raw_block_order"];
    if let Some(text) = order.as_str().map(strip) {
        if is_digits(text.trim_start_matches('-')) {
            return int(&text.into());
        }
    }
    Ok(if is_int(order) && order.as_bool().is_none() { order.clone() } else { Value::Null })
}

/// 有跨栏吞字嫌疑的组不连，记下原因。
fn suppress(block: &mut Value) -> Result<()> {
    let metadata = sub_dict(block, "metadata")?;
    let is_repaired = metadata.get("provider_body_repair_applied").is_some_and(truthy);
    let reason = if is_repaired { "body_repair_applied" } else { "cross_column_merge_suspected" };
    for prefix in ["provider_", ""] {
        metadata.insert(format!("{prefix}continuation_suppressed"), true);
        metadata.insert(format!("{prefix}continuation_suppressed_reason"), reason);
    }
    Ok(())
}

pub(super) fn assign(pages: &mut [Value]) -> Result<()> {
    let mut groups: Vec<(String, Vec<BlockAt>)> = Vec::new();
    let mut index_of: HashMap<String, usize> = HashMap::new();
    for (page_index, page) in pages.iter().enumerate() {
        for (order, block) in page.children("blocks")?.iter().enumerate() {
            let id = group_id(&block["metadata"], page_index)?;
            if !id.is_empty() {
                let index = *index_of.entry(id.clone()).or_insert_with(|| {
                    groups.push((id, Vec::new()));
                    groups.len() - 1
                });
                groups[index].1.push((page_index, order));
            }
        }
    }
    for (id, blocks) in groups {
        let is_suspected = |(page, order): &BlockAt| {
            let metadata = &pages[*page]["blocks"][*order]["metadata"];
            truthy(&metadata["provider_cross_column_merge_suspected"])
                || truthy(&metadata["provider_body_repair_applied"])
        };
        if blocks.iter().any(is_suspected) {
            for at in blocks {
                block_mut(pages, at).map_or(Ok(()), suppress)?;
            }
            continue;
        }
        let mut ordered = Vec::new();
        for (page, order) in blocks.iter().copied() {
            let raw = raw_order(&pages[page]["blocks"][order]["metadata"])?;
            // 几块里有一块没有顺序，就不知道怎么连。
            if raw.is_null() && blocks.len() > 1 {
                ordered.clear();
                break;
            }
            ordered.push(((page, order), raw));
        }
        let key = |((page, order), raw): &(BlockAt, Value)| array![*page, raw.clone(), *order];
        sort(&mut ordered, |a, b| less(&key(a), &key(b)))?;
        if !ordered.is_empty() {
            assign_continuation(pages, &id, &ordered, 0.98)?;
        }
    }
    Ok(())
}
