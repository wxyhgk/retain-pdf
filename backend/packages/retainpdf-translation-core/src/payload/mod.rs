//! 译文文件里的块怎么变：建模板、分单元、写回译文、落盘。
//!
//! 一页是 `Vec<Value>`。跨页的接续组要整本一起看，所以改动多块的函数收 `&mut [T]`，`T` 是 `Value` 或 `&mut Value`：
//! 一页直接传，整本用 [`flat`] 摊开。
mod apply;
mod files;
mod manifest;
mod pending;
mod policy;
mod protect;
mod results;
mod split;
mod template;
mod units;

pub use apply::{
    apply_detached_member_text, apply_group_translated_entry, apply_reconstructed_unit_text, apply_revised_member_text,
    apply_revised_unit_text, apply_single_translated_entry, apply_translated_text_map, join_unit_text,
};
pub use files::{ensure_translation_template, load_translations, save_translations};
pub use manifest::{
    load_translation_manifest, load_translation_manifest_file, translation_manifest_path, write_translation_manifest,
    TRANSLATION_MANIFEST_FILE_NAME,
};
pub use policy::{
    mark_keep_origin, mark_policy_skip, mark_translation_failed, mark_translation_required, preserve_source_as_translation,
    record_translation_diagnostics, set_final_status, translation_item_fingerprint, ENGINE_KEEP_ORIGIN_LABELS, KEEP_ORIGIN_LABEL,
    RESETTABLE_LABEL_PREFIXES,
};
pub use protect::{
    protect_glossary_terms, protected_map_from_formula_map, re_protect_restored_formulas, restore_protected_tokens,
};
pub use results::{normalize_result_entry, salvage_reasoning_leak, with_sanitized_translation};
pub use template::build_translation_record;
pub use split::{formulas_between, split_group_protected_translation};
pub use pending::{group_translation_complete, pending_translation_items, Pending};
pub(crate) use pending::{member_translation, unit_translation};
pub use units::{
    effective_translation_unit_id, existing_group_unit_id, is_aggregate_geometry_group_unit, refresh_translation_units,
    summarize_payload, translation_unit_member_ids,
};
pub(crate) use units::{has_group_translation, has_item_translation, seed_orchestration_metadata};

use crate::Pages;
use retainpdf_json::Value;

/// 整本的块按页的先后摊成一列。
pub fn flat(pages: &mut Pages) -> Vec<&mut Value> {
    pages.values_mut().flatten().collect()
}
