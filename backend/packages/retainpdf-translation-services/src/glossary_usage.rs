//! 术语表用上了多少。
use retainpdf_json::{object, Value};
use retainpdf_py::{round, strip, unicode::casefold, Result, Py};
use retainpdf_translation_core::item::source_text;
use retainpdf_translation_core::terms::{GlossaryEntry, Level};
use retainpdf_translation_core::Pages;
use std::collections::HashSet;

/// 术语表从哪来，照抄进总结。
#[derive(Clone, Copy, Debug, Default)]
pub struct GlossarySource<'a> {
    pub id: &'a str,
    pub name: &'a str,
    pub resource_entries: i64,
    pub inline_entries: i64,
    pub overridden_entries: i64,
}

/// 原文里出现过几条、译文里用了几条，写进清单。
pub fn summarize_glossary_usage(entries: &[GlossaryEntry], book: &Pages, source: GlossarySource) -> Result<Value> {
    let mut texts = Vec::new();
    if !entries.is_empty() {
        for item in book.values().flatten() {
            texts.push((casefold(&source_text(item)?), casefold(&item.text("translated_text")?)));
        }
    }
    let (mut in_source, mut in_target, mut preferred) = (HashSet::new(), HashSet::new(), HashSet::new());
    let mut levels = [Level::Preserve, Level::Canonical, Level::Preferred].map(|level| (level, 0));
    for entry in entries {
        for (level, count) in &mut levels {
            *count += i64::from(*level == entry.level);
        }
        let (source, target) = (casefold(&entry.source), casefold(&entry.target));
        let is_used = texts.iter().any(|(_, text)| text.contains(&target));
        if texts.iter().any(|(text, _)| text.contains(&source)) {
            in_source.insert(source.clone());
        }
        if is_used && entry.level == Level::Preferred {
            preferred.insert(source.clone());
        }
        if is_used {
            in_target.insert(source);
        }
    }
    let count = entries.len() as i64;
    let is_inline = source.inline_entries <= 0 && source.id.is_empty();
    let preferred_count = levels[2].1;
    Ok(object! {
        "enabled" => count > 0,
        "glossary_id" => strip(source.id),
        "glossary_name" => strip(source.name),
        "entry_count" => count,
        "level_counts" => levels.iter().map(|(level, count)| (level.as_str(), *count)).collect::<retainpdf_json::Object>(),
        "resource_entry_count" => source.resource_entries.max(0),
        "inline_entry_count" => if is_inline { count } else { source.inline_entries.max(0) },
        "overridden_entry_count" => source.overridden_entries.max(0),
        "source_hit_entry_count" => in_source.len() as i64,
        "target_hit_entry_count" => in_target.len() as i64,
        "unused_entry_count" => (count - in_source.len() as i64).max(0),
        "unapplied_source_hit_entry_count" => in_source.difference(&in_target).count() as i64,
        "preferred_hit_entry_count" => preferred.len() as i64,
        "preferred_adoption_rate" => if preferred_count > 0 { round(preferred.len() as f64 / preferred_count as f64, 4) } else { 0.0 },
    })
}
