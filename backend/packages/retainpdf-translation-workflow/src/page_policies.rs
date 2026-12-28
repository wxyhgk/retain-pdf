//! 开翻前对全书每一块做的决定：翻不翻，哪几块连成一段。
use crate::pages::PagePaths;
use retainpdf_py::Result;
use retainpdf_stage_base::log;
use retainpdf_translation_core::orchestration::{
    annotate_abstract_translation_groups, annotate_payload_layout_zones, finalize_orchestration_metadata,
};
use retainpdf_translation_core::payload::flat;
use retainpdf_translation_core::Pages;
use retainpdf_translation_services::continuation::{
    annotate_continuations, review_continuations, ContinuationReview, ContinuationSummary, Decisions,
};
use retainpdf_translation_services::policy::{apply_translation_policies, PolicyConfig};
use retainpdf_translation_services::results::save_pages;

/// 复核的请求小、一批多对，再多路没有好处。
const REVIEW_WORKERS: usize = 8;

/// 逐页定策略。每页做完报一次：（第几页，一共几页，页码）。
pub fn apply_page_policies(
    book: &mut Pages, config: &PolicyConfig, on_progress: &mut dyn FnMut(usize, usize, i64),
) -> Result<()> {
    let total = book.len();
    for (at, (page, items)) in book.iter_mut().enumerate() {
        let (at, number) = (at + 1, page + 1);
        log!("book: page policy page {at}/{total} -> source page {number}");
        apply_translation_policies(items, config)?;
        log!("book: page policy done {at}/{total} -> source page {number} classified=0");
        on_progress(at, total, *page);
    }
    Ok(())
}

/// 不问模型就能定的连接：摘要合成一组，跨栏跨页的句子接上。有变化才落盘。
pub fn join_continuations(book: &mut Pages, paths: &PagePaths) -> Result<()> {
    for items in book.values_mut() {
        annotate_payload_layout_zones(items)?;
    }
    let abstracts = annotate_abstract_translation_groups(&mut flat(book))?;
    let continued = annotate_continuations(&mut flat(book))?;
    let summary = ContinuationSummary::of(book.values().flatten())?;
    if abstracts + continued + summary.candidates > 0 {
        finalize_orchestration_metadata(&mut flat(book))?;
        save_all(book, paths)?;
        let ContinuationSummary { provider_joined, candidates, .. } = summary;
        log!("book: continuation joined={} provider_joined={provider_joined} candidate_break={candidates}", summary.joined());
    }
    Ok(())
}

/// 拿不准的问模型，连上了就落盘；返回连上几块。
pub fn review_and_save(
    book: &mut Pages, paths: &PagePaths, known: &mut Decisions, review: ContinuationReview,
) -> Result<usize> {
    let workers = review.workers.clamp(1, REVIEW_WORKERS);
    review_continuations(book, known, ContinuationReview { workers, ..review }, |book| save_all(book, paths))
}

fn save_all(book: &mut Pages, paths: &PagePaths) -> Result<()> {
    let pages: Vec<_> = book.keys().copied().collect();
    save_pages(book, paths, pages)
}
