//! MinerU 的图组、表组、代码组：组里的图注、脚注和主体互相记上。
use crate::providers::common::{append_unique, content_mut, keep_or_set, sub_dict, ASSET_METADATA_KEYS};
use crate::py::{Py, Result};
use retainpdf_json::Value;

/// `records` 是同一组的块。没有图、表、代码就什么都不做。
pub(super) fn attach_group(records: &mut [Value], group_type: &str) -> Result<()> {
    let kind = |record: &Value| record["content"].get("kind").unwrap_or(&record["type"]).as_str().map(str::to_owned);
    let is_target = |record: &Value| matches!(kind(record).as_deref(), Some("image" | "table" | "code"));
    let Some(index) = records.iter().position(is_target) else { return Ok(()) };
    let mut target = records[index].take();
    // 没有图注也写上类别。
    content_mut(&mut target, "unknown")?;
    for related in records.iter_mut().filter(|related| !related.is_null()) {
        attach(&mut target, related, group_type)?;
    }
    records[index] = target;
    Ok(())
}

fn attach(target: &mut Value, related: &mut Value, group_type: &str) -> Result<()> {
    let target_id = target.trimmed("block_id")?;
    let related_id = related.trimmed("block_id")?;
    let text = related.trimmed("text")?;
    let layout = related.trimmed("layout_role")?;
    let role = match layout.as_str() {
        "caption" | "footnote" => layout.as_str(),
        _ => return Ok(()),
    };
    append_unique(content_mut(related, "text")?, "related_block_ids", &[&target_id]);
    let metadata = sub_dict(related, "metadata")?;
    metadata.insert("relation_source", "provider_container");
    metadata.insert("relation_group_type", group_type);
    for key in ASSET_METADATA_KEYS {
        if let Some(value) = target["metadata"].get(key) {
            metadata.insert(key, value.clone());
        }
    }
    metadata.insert(format!("{role}_target_block_id"), target_id);
    metadata.insert(format!("{role}_relation"), "provider_container");

    let ids = format!("{role}_block_ids");
    let content = content_mut(target, "unknown")?;
    if !text.is_empty() {
        if role == "caption" {
            keep_or_set(content, "caption", &text);
        }
        append_unique(content, &format!("{role}s"), &[&text]);
    }
    append_unique(content, &ids, &[&related_id]);
    append_unique(sub_dict(target, "metadata")?, &ids, &[&related_id]);
    Ok(())
}
