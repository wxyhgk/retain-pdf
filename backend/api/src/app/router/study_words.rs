//! 学习版的英文词，跨书看点过、见过几次（2026-12-25，数据库 v54）。没有归属列，多用户模式下关闭。
//! 往里记的那条在 `documents.rs`（`/documents/:document_id/study-words/events`）。

use crate::app::AppState;
use crate::routes::study_words;

crate::endpoints! {
    state: AppState;
    owner: library;
    /// 每个词的汇总：点过几次、见过几次、替过哪些中文（可只看一本书，可按点击、见过、最近排）
    GET "/api/v1/study-words" => study_words::list_study_words_route, closed by(none);
    /// 点击记录，从新到旧（可只看一本书、一个词）：哪个词、哪本书、第几页、哪句话、什么时候
    GET "/api/v1/study-words/clicks" => study_words::list_study_word_clicks_route, closed by(none);
    /// 学习版的设置：翻完自动生成（没改过是开着）
    GET "/api/v1/study-settings" => study_words::get_study_settings_route, closed by(none);
    /// 改学习版的设置（给了的才改，马上生效）
    PATCH "/api/v1/study-settings" => study_words::patch_study_settings_route, closed by(none);
}
