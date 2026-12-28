//! 图注紧挨着唯一一个图（或表）时，两边互相记上。两边都有、或者都没有就不猜。
use crate::providers::common::{append_unique, content_mut, keep_or_set, sub_dict, ASSET_METADATA_KEYS};
use crate::py::{Py, Result};
use crate::schema::contract_v1::{trimmed_strings, unique, with_page_prefix};
use retainpdf_json::Value;

pub(in crate::providers) fn attach_adjacent(pages: &mut [Value]) -> Result<()> {
    for (page_index, page) in pages.iter_mut().enumerate() {
        let blocks = page.get_mut("blocks").and_then(Value::as_array_mut).map_or(&mut [][..], |blocks| blocks);
        for index in 0..blocks.len() {
            let wanted = match blocks[index]["sub_type"].as_str() {
                Some("table_caption") => "table",
                Some("figure_caption") => "image",
                _ => continue,
            };
            let fits = |at: &usize| blocks.get(*at).is_some_and(|block| block["content"]["kind"].as_str() == Some(wanted));
            let previous = index.checked_sub(1).filter(fits);
            let next = Some(index + 1).filter(fits);
            let (target, direction) = match (previous, next) {
                (Some(previous), None) => (previous, "previous"),
                (None, Some(next)) => (next, "next"),
                _ => continue,
            };
            // 先拿出来，两边才能同时改。
            let mut caption = blocks[index].take();
            attach(&mut caption, &mut blocks[target], direction, page_index)?;
            blocks[index] = caption;
        }
    }
    Ok(())
}

fn attach(caption: &mut Value, target: &mut Value, direction: &str, page_index: usize) -> Result<()> {
    let caption_id = caption.trimmed("block_id")?;
    let target_id = target.trimmed("block_id")?;
    let text = caption.trimmed("text")?;
    if text.is_empty() {
        return Ok(());
    }
    let asset_ids = unique(with_page_prefix(trimmed_strings(&target["metadata"]["asset_keys"]), page_index));

    let content = content_mut(caption, "text")?;
    append_unique(content, "related_block_ids", &[&target_id]);
    if let Some(first) = asset_ids.first() {
        content.insert("asset_id", first.as_str());
        content.insert("asset_ids", asset_ids.clone());
    }
    let metadata = sub_dict(caption, "metadata")?;
    metadata.insert("caption_target_block_id", target_id);
    metadata.insert("caption_relation", "adjacent");
    metadata.insert("caption_target_direction", direction);
    if !asset_ids.is_empty() {
        metadata.insert("caption_asset_ids", asset_ids);
        for key in ASSET_METADATA_KEYS {
            if let Some(value) = target["metadata"].get(key) {
                metadata.insert(key, value.clone());
            }
        }
    } else {
        metadata.insert("caption_asset_ids", Vec::<Value>::new());
    }

    let content = content_mut(target, "unknown")?;
    keep_or_set(content, "caption", &text);
    append_unique(content, "captions", &[&text]);
    append_unique(content, "caption_block_ids", &[&caption_id]);
    let metadata = sub_dict(target, "metadata")?;
    keep_or_set(metadata, "caption_block_id", &caption_id);
    append_unique(metadata, "caption_block_ids", &[&caption_id]);
    keep_or_set(metadata, "caption_text", &text);
    append_unique(metadata, "caption_texts", &[&text]);
    metadata.insert("caption_relation", "adjacent");
    Ok(())
}
