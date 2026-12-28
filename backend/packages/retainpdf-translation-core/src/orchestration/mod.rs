//! 翻之前把块编成单元：分栏、摘要组、接续组收尾。接续组本身是谁和谁连，由上面的层决定。
mod abstracts;
mod units;
mod zones;

pub use abstracts::annotate_abstract_translation_groups;
pub use units::{finalize_orchestration_metadata, refresh_pages, refresh_pages_and_collect_changed};
pub use zones::{annotate_payload_layout_zones, Layout};
